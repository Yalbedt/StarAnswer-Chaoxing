package cn.local.studyhelper;

import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;

/** Public OAuth client, native loopback callback, PKCE, signed identity and protected rotating tokens. */
public final class ChatGptAuth {
    private static final String AUTH="https://auth.openai.com",API="https://api.openai.com/v1";
    private static final String SCOPES="openid profile email offline_access resource.invoke chatgpt.tokens.use.direct";
    static final long MODEL_CACHE_TTL_MS=10L*60L*1000L;
    private static final class CachedModels {
        final String accessToken;final Set<String> ids;final long cachedAtMs;
        CachedModels(String accessToken,Set<String> ids,long cachedAtMs){this.accessToken=accessToken;this.ids=ids;this.cachedAtMs=cachedAtMs;}
        boolean valid(String token,long nowMs){return accessToken.equals(token)&&nowMs>=cachedAtMs&&(nowMs-cachedAtMs)<MODEL_CACHE_TTL_MS;}
    }
    private final SettingsStore store;private final Net.Transport transport;private final java.util.function.LongSupplier clock;private final Map<String,CachedModels> modelCache=new HashMap<>();private Attempt pending;
    public ChatGptAuth(SettingsStore store,Net.Transport transport){this(store,transport,System::currentTimeMillis);}
    ChatGptAuth(SettingsStore store,Net.Transport transport,java.util.function.LongSupplier clock){this.store=store;this.transport=transport;this.clock=clock;}
    void invalidateModelCache(String account){if(account==null)return;synchronized(modelCache){modelCache.remove(account);}}
    static String random(){byte[] b=new byte[32];new SecureRandom().nextBytes(b);return Base64.getUrlEncoder().withoutPadding().encodeToString(b);}
    static String challenge(String verifier) throws Exception{return Base64.getUrlEncoder().withoutPadding().encodeToString(MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(StandardCharsets.US_ASCII)));}
    public static boolean allowed(String scope){Set<String>s=new HashSet<>(Arrays.asList(scope.split("\\s+")));return s.contains("chatgpt.tokens.use.direct")&&s.contains("resource.invoke");}
    public static final class Attempt implements Closeable {
        public final String url;final ServerSocket server;final String state,nonce,verifier,redirect,profileId,clientId;final long expires;
        final Net.Cancel cancel=new Net.Cancel();
        Attempt(String url,ServerSocket server,String state,String nonce,String verifier,String redirect,String profileId,String clientId){this.url=url;this.server=server;this.state=state;this.nonce=nonce;this.verifier=verifier;this.redirect=redirect;this.profileId=profileId;this.clientId=clientId;expires=System.currentTimeMillis()+600000;}
        @Override public void close(){cancel.cancel();try{server.close();}catch(Exception ignored){}}
    }
    public synchronized Attempt begin(String profileId) throws Exception {
        cancelLogin();JSONObject root=store.read();String host=root.optString("hostId");
        if(host.isEmpty()){host="urn:uuid:"+UUID.randomUUID();String id=host;store.change(r->r.put("hostId",id));}
        JSONObject old=profileId==null?null:profile(profileId);String client=old==null?null:old.optString("clientId");
        ServerSocket server=new ServerSocket(0,1,InetAddress.getByName("127.0.0.1"));server.setSoTimeout(1000);
        try{
            String redirect="http://127.0.0.1:"+server.getLocalPort()+"/auth/callback",state=random(),nonce=random(),verifier=random();
            Map<String,String> p=new LinkedHashMap<>();p.put("client_id",client==null?"dynamic_agent_client":client);p.put("ext_agent_host_id",host);p.put("response_type","code");p.put("redirect_uri",redirect);p.put("scope",SCOPES);p.put("resource",API);p.put("state",state);p.put("nonce",nonce);p.put("code_challenge_method","S256");p.put("code_challenge",challenge(verifier));
            if(client==null)p.put("agent_name_hint","星答");else if(old.has("idToken"))p.put("id_token_hint",old.getString("idToken"));
            if(old!=null&&!old.optString("email").isEmpty())p.put("login_hint",old.getString("email"));
            return pending=new Attempt(AUTH+"/api/accounts/authorize?"+Net.form(p),server,state,nonce,verifier,redirect,profileId,client);
        }catch(Exception e){server.close();throw e;}
    }
    public synchronized void cancelLogin(){if(pending!=null){pending.close();pending=null;}}
    private boolean isPending(Attempt attempt){synchronized(this){return pending==attempt;}}
    public String finish(Attempt attempt) throws Exception {
        try{
            while(System.currentTimeMillis()<attempt.expires&&isPending(attempt)){
                attempt.cancel.check();Socket socket;
                try{socket=attempt.server.accept();}catch(SocketTimeoutException retry){continue;}
                try(Socket client=socket){
                    client.setSoTimeout(3000);String head=readHead(client.getInputStream());String[] lines=head.split("\r\n"),first=lines[0].split(" ");
                    String host="";for(String line:lines)if(line.toLowerCase(Locale.ROOT).startsWith("host:"))host=line.substring(5).trim();
                    if(first.length!=3||!"GET".equals(first[0])||!("127.0.0.1:"+attempt.server.getLocalPort()).equals(host)){reply(client,400,"无效的登录回调。");continue;}
                    URI request=new URI(first[1]);if(request.isAbsolute()||!"/auth/callback".equals(request.getPath())){reply(client,404,"请返回助手继续登录。");continue;}
                    Map<String,String> query=query(request.getRawQuery());String state=query.get("state");
                    if(state==null||!MessageDigest.isEqual(state.getBytes(StandardCharsets.UTF_8),attempt.state.getBytes(StandardCharsets.UTF_8))){reply(client,400,"登录校验失败，请回到助手重试。");continue;}
                    if(query.containsKey("error")){reply(client,200,"你已取消授权，请返回星答。");throw new Exception("你取消了登录授权，原有账号未更改。");}
                    String issued=query.getOrDefault("client_id",attempt.clientId),code=query.get("code");
                    if(issued==null||!issued.matches("oaiapp_[A-Za-z0-9_-]+")||code==null||code.isEmpty()||(attempt.clientId!=null&&!issued.equals(attempt.clientId))){reply(client,400,"注册信息不完整，请重新登录。");throw new Exception("OpenAI 注册信息不完整，未保存登录。");}
                    reply(client,200,"正在验证登录，请返回星答查看结果。");
                    JSONObject tokens=token(map("grant_type","authorization_code","client_id",issued,"code",code,"code_verifier",attempt.verifier,"redirect_uri",attempt.redirect,"resource",API),attempt.cancel);
                    JSONObject old=attempt.profileId==null?null:profile(attempt.profileId);JSONObject claims=identity(tokens.getString("id_token"),issued,attempt.nonce,old==null?null:old.getString("subject"),attempt.cancel);
                    String id=old==null?UUID.randomUUID().toString():old.getString("id");JSONObject account=old==null?new JSONObject():new JSONObject(old.toString());
                    account.put("id",id).put("clientId",issued).put("subject",claims.getString("sub")).put("email",claims.optString("email")).put("label",old==null?"账号 "+(accounts().length()+1):old.getString("label"));
                    mergeTokens(account,tokens);
                    synchronized(this){attempt.cancel.check();if(!isPending(attempt))throw new Exception("登录已取消，原有账号未更改。");
                        store.change(root->{JSONArray all=root.optJSONArray("accounts");if(all==null)all=new JSONArray();boolean found=false;for(int i=0;i<all.length();i++)if(id.equals(all.getJSONObject(i).getString("id"))){all.put(i,account);found=true;break;}if(!found)all.put(account);root.put("accounts",all).put("activeAccount",id);});
                    }
                    invalidateModelCache(id);
                    return allowed(account.optString("scope"))?"ChatGPT 已连接，请读取并选择可用模型。":"已登录，但未授权订阅额度；请重新登录并允许使用额度，或使用 API Key。";
                }
            }
            throw new Exception("登录已取消或超时，请重新连接。");
        }finally{attempt.close();synchronized(this){if(pending==attempt)pending=null;}}
    }
    private static String readHead(InputStream input) throws Exception {ByteArrayOutputStream out=new ByteArrayOutputStream();int value;while((value=input.read())!=-1){out.write(value);if(out.size()>16384)throw new IOException("回调过大。");byte[] b=out.toByteArray();int n=b.length;if(n>=4&&b[n-4]==13&&b[n-3]==10&&b[n-2]==13&&b[n-1]==10)return new String(b,StandardCharsets.US_ASCII);}throw new IOException("登录回调不完整。");}
    private static void reply(Socket socket,int code,String text) throws Exception {byte[] body=("<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><title>星答</title><p>"+text+"</p>").getBytes(StandardCharsets.UTF_8);OutputStream out=socket.getOutputStream();out.write(("HTTP/1.1 "+code+" Result\r\nContent-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nConnection: close\r\nContent-Length: "+body.length+"\r\n\r\n").getBytes(StandardCharsets.US_ASCII));out.write(body);out.flush();}
    static Map<String,String> query(String value) throws Exception {Map<String,String> out=new LinkedHashMap<>();if(value==null)return out;for(String part:value.split("&")){String[] pair=part.split("=",2);String key=URLDecoder.decode(pair[0],"UTF-8");if(out.containsKey(key))throw new Exception("重复的登录回调字段。");out.put(key,pair.length==2?URLDecoder.decode(pair[1],"UTF-8"):"");}return out;}
    static Map<String,String> map(String... values){Map<String,String> map=new LinkedHashMap<>();for(int i=0;i<values.length;i+=2)map.put(values[i],values[i+1]);return map;}
    private JSONObject token(Map<String,String> parameters,Net.Cancel cancel) throws Exception {Net.Reply r=transport.send(AUTH+"/api/accounts/oauth/token","POST",map("Content-Type","application/x-www-form-urlencoded"),Net.form(parameters),cancel);r.ok();return r.json();}
    private JSONObject metadata(Net.Cancel cancel) throws Exception {Net.Reply r=transport.send(AUTH+"/.well-known/openid-configuration","GET",Collections.emptyMap(),null,cancel);r.ok();JSONObject j=r.json();if(!AUTH.equals(j.getString("issuer")))throw new Exception("OpenAI 身份服务地址无效。");authEndpoint(j.getString("jwks_uri"));return j;}
    private String authEndpoint(String url) throws Exception {URI u=new URI(url);if(!"https".equals(u.getScheme())||!"auth.openai.com".equals(u.getHost())||u.getRawUserInfo()!=null||(u.getPort()!=-1&&u.getPort()!=443))throw new Exception("OpenAI 授权地址无效。");return url;}
    private JSONObject identity(String jwt,String client,String nonce,String subject,Net.Cancel cancel) throws Exception {JSONObject metadata=metadata(cancel);Net.Reply r=transport.send(authEndpoint(metadata.getString("jwks_uri")),"GET",Collections.emptyMap(),null,cancel);r.ok();return JwtVerifier.verify(jwt,r.json(),client,nonce,subject,System.currentTimeMillis());}
    private void mergeTokens(JSONObject account,JSONObject tokens) throws Exception {
        if(tokens.optString("access_token").isEmpty()||tokens.optLong("expires_in")<=0)throw new Exception("OpenAI 没有返回完整凭据，原有连接未更改。");
        account.put("accessToken",tokens.getString("access_token")).put("expiresAt",System.currentTimeMillis()+tokens.getLong("expires_in")*1000);
        for(String[] pair:new String[][]{{"refresh_token","refreshToken"},{"id_token","idToken"},{"scope","scope"}})if(tokens.has(pair[0]))account.put(pair[1],tokens.getString(pair[0]));
    }
    public JSONArray accounts() throws Exception {JSONArray all=store.read().optJSONArray("accounts");return all==null?new JSONArray():all;}
    public JSONObject profile(String id) throws Exception {JSONArray all=accounts();for(int i=0;i<all.length();i++){JSONObject a=all.getJSONObject(i);if(id.equals(a.getString("id")))return a;}throw new Exception("请先选择 ChatGPT 账号。");}
    public synchronized JSONObject ready(String id,Net.Cancel cancel) throws Exception {
        JSONObject a=profile(id);if(a.optString("accessToken").isEmpty())throw new Exception("请先使用 ChatGPT 登录。");
        if(a.optLong("expiresAt")<=System.currentTimeMillis()+60000){
            if(a.optString("refreshToken").isEmpty())throw new Exception("ChatGPT 登录已过期，请重新登录。");
            JSONObject tokens=token(map("grant_type","refresh_token","client_id",a.getString("clientId"),"refresh_token",a.getString("refreshToken"),"resource",API),cancel);
            if(tokens.has("id_token"))identity(tokens.getString("id_token"),a.getString("clientId"),null,a.getString("subject"),cancel);
            mergeTokens(a,tokens);cancel.check();store.change(root->{JSONArray all=root.getJSONArray("accounts");for(int i=0;i<all.length();i++)if(id.equals(all.getJSONObject(i).getString("id")))all.put(i,a);});
        }
        if(!allowed(a.optString("scope")))throw new Exception("当前账号未授权使用 ChatGPT 订阅额度，请重新连接并授权。");return a;
    }
    public JSONArray models(String account,Net.Cancel cancel) throws Exception {
        JSONObject a=ready(account,cancel);Net.Reply r=transport.send(API+"/models","GET",map("Authorization","Bearer "+a.getString("accessToken")),null,cancel);r.ok();JSONArray all=r.json().getJSONArray("models"),visible=new JSONArray();Set<String> ids=new HashSet<>();
        for(int i=0;i<all.length();i++){JSONObject m=all.getJSONObject(i);if("list".equals(m.optString("visibility"))&&!m.optString("slug").isEmpty()){String slug=m.getString("slug");ids.add(slug);visible.put(new JSONObject().put("id",slug).put("name",m.optString("display_name",slug)));}}
        if(visible.length()==0)throw new Exception("当前 ChatGPT 账号没有可用模型。");
        synchronized(modelCache){modelCache.put(account,new CachedModels(a.getString("accessToken"),Collections.unmodifiableSet(ids),clock.getAsLong()));}
        return visible;
    }
    private JSONObject ensureModelAllowed(String account,String model,Net.Cancel cancel) throws Exception {
        JSONObject a=ready(account,cancel);String token=a.getString("accessToken");long now=clock.getAsLong();
        CachedModels cached;synchronized(modelCache){cached=modelCache.get(account);}
        if(cached!=null&&cached.valid(token,now)&&cached.ids.contains(model))return a;
        JSONArray models=models(account,cancel);boolean found=false;
        for(int i=0;i<models.length();i++)if(model.equals(models.getJSONObject(i).getString("id"))){found=true;break;}
        if(!found)throw new Exception("所选模型不在当前账号的可用列表中，请重新读取模型。");
        return ready(account,cancel);
    }
    public String solve(String account,String model,Question question,Net.Cancel cancel) throws Exception {
        return solve(account,model,question,null,cancel);
    }
    public String solve(String account,String model,Question question,VisionInput image,Net.Cancel cancel) throws Exception {
        VisionInput.requireImage(question,image);return question.validateAnswer(Question.parseAnswer(infer(account,model,ModelClient.INSTRUCTIONS,image==null?question.json().toString():image.content("responses",question.json().toString()),0,cancel)));
    }
    public Map<String,String> solveBatch(String account,String model,List<Question> questions,Net.Cancel cancel) throws Exception {
        for(Question q:questions)if(q.visual())throw new Exception("图片题需携带对应裁图单独请求。");
        String input=BatchAnswers.input(questions);int tokens=BatchAnswers.outputTokens(1000,questions);String text=infer(account,model,BatchAnswers.INSTRUCTIONS,input,tokens,cancel);Map<String,String> answers=BatchAnswers.parse(questions,text);cancel.check();return answers;
    }
    String infer(String account,String model,String instructions,Object input,int tokens,Net.Cancel cancel) throws Exception {
        cancel.check();
        JSONObject a=ensureModelAllowed(account,model,cancel);JSONObject body=new JSONObject().put("model",model).put("instructions",instructions).put("input",new JSONArray().put(new JSONObject().put("role","user").put("content",input))).put("store",false).put("stream",true);if(tokens>0)body.put("max_output_tokens",tokens);
        Net.Reply r=transport.send(API+"/responses","POST",map("Authorization","Bearer "+a.getString("accessToken"),"Content-Type","application/json"),body.toString(),cancel);
        if(r.status==400||r.status==403||r.status==404)invalidateModelCache(account);
        r.ok();String text=ResponseStream.read(r.text);cancel.check();return text;
    }
    public synchronized boolean signOut(String id,Net.Cancel cancel) throws Exception {
        if(pending!=null&&id.equals(pending.profileId))cancelLogin();
        invalidateModelCache(id);
        JSONObject a=profile(id);boolean revoked=a.optString("refreshToken").isEmpty();
        if(!revoked)try{JSONObject meta=metadata(cancel);Net.Reply r=transport.send(authEndpoint(meta.getString("revocation_endpoint")),"POST",map("Content-Type","application/x-www-form-urlencoded"),Net.form(map("token",a.getString("refreshToken"),"token_type_hint","refresh_token","client_id",a.getString("clientId"))),cancel);revoked=r.status==200;}catch(Exception ignored){}
        store.change(root->{JSONArray all=root.getJSONArray("accounts");for(int i=0;i<all.length();i++){JSONObject p=all.getJSONObject(i);if(id.equals(p.getString("id")))for(String field:new String[]{"accessToken","refreshToken","idToken","scope","expiresAt"})p.remove(field);}});return revoked;
    }
}
