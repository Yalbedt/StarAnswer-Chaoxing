package cn.local.studyhelper;

import org.junit.Test;
import static org.junit.Assert.*;
import org.json.*;
import java.util.*;
import java.net.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.security.interfaces.RSAPublicKey;
import java.util.concurrent.*;

public class CoreTest {
    static class Memory implements SettingsStore {
        JSONObject data=new JSONObject();public synchronized JSONObject read() throws Exception{return new JSONObject(data.toString());}
        public synchronized void change(Editor editor) throws Exception{JSONObject next=read();editor.edit(next);data=next;}
    }
    interface Checked {void run() throws Exception;}
    static void rejects(Checked code) throws Exception {try{code.run();fail("Expected rejection");}catch(AssertionError e){throw e;}catch(Exception expected){}}
    static Question single(){return new Question("下面哪项符合条件？","单选题",Arrays.asList("甲","乙","丙"),0);}
    @Test public void damagedSavedSelectionDoesNotBlockNewResults() throws Exception {
        Memory memory = new Memory();
        AnswerCache cache = new AnswerCache(memory);
        String key = single().identity();
        memory.change(root -> {
            root.put("corrections", new JSONObject().put(key,
                    new JSONObject().put("selected", new JSONArray().put(42))));
            root.put("answers", new JSONObject().put("model:" + key, new JSONObject()));
        });
        assertNull(cache.get(single(), "model"));
        assertEquals("B", cache.putAndRecordLast(single(), "model", "B"));
        assertEquals("B", cache.get(single(), "model"));
    }
    static Question multi(){return new Question("请选择所有符合条件的项目。","多选题",Arrays.asList("甲","乙","丙"),0);}
    static List<QuestionParser.Line> lines(String... texts){List<QuestionParser.Line> out=new ArrayList<>();for(int i=0;i<texts.length;i++)out.add(new QuestionParser.Line(texts[i],0,i*50,100,i*50+40,false));return out;}
    static JSONObject settings(String format) throws Exception{return new JSONObject().put("base","https://example.test/v1").put("format",format).put("model","test-model").put("key","synthetic-test-key").put("maxTokens",1000);}

    @Test public void choicesRejectInvalidAndOutOfRange() throws Exception {assertEquals("AC",multi().validateAnswer("c， A，A"));rejects(()->single().validateAnswer("AB"));rejects(()->multi().validateAnswer("D"));rejects(()->multi().validateAnswer("答案是A"));}
    @Test public void judgmentUsesOptionMeaning() throws Exception {Question q=new Question("核对题干。","判断题",Arrays.asList("错误","正确"),0);assertEquals("B",q.validateAnswer("true"));assertEquals("A",q.validateAnswer("错误"));}
    @Test public void blankCountMustMatch() throws Exception {Question q=new Question("写出三项。","填空题",Collections.emptyList(),3);assertEquals("一|二|三",q.validateAnswer("一|二|三"));rejects(()->q.validateAnswer("一|二"));}
    @Test public void blanksRejectSilentEmptySlots() throws Exception {
        Question q=new Question("写出两项。","填空题",Collections.emptyList(),2);
        for(String value:Arrays.asList("甲|","|乙","甲|\u200B","甲|　","甲||乙"))rejects(()->q.validateAnswer(value));
        assertEquals("甲|乙",q.validateAnswer("甲|乙"));
    }
    @Test public void essaysAreNotForcedShort() throws Exception {String text=String.join("",Collections.nCopies(300,"完整解释。"));Question q=new Question("解释原因。","简答题",Collections.emptyList(),0);assertEquals(text,q.validateAnswer(text));}
    @Test public void reorderedOptionsKeepCorrectMeaning() throws Exception {Question a=multi(),b=new Question(a.title,a.type,Arrays.asList("丙","甲","乙"),0);assertEquals(a.identity(),b.identity());assertNotEquals(a.snapshot(),b.snapshot());assertEquals("AB",b.remap(a.selectedTexts("AC")));}
    @Test public void duplicateOptionTextCannotBeCached() throws Exception {Question q=new Question("请选择。","多选题",Arrays.asList("甲","甲"),0);rejects(()->q.selectedTexts("A"));}
    @Test public void incompleteJsonCannotBecomeAnswer() throws Exception {rejects(()->Question.parseAnswer("{\"answer\":\"A"));rejects(()->Question.parseAnswer("我觉得是A"));assertEquals("甲|乙",Question.parseAnswer("{\"answer\":[\"甲\",\"乙\"]}"));}
    @Test public void parserReadsSeparateLettersAndMultilineOptions() throws Exception {Question q=QuestionParser.parse(lines("1.（多选题）","请选择所有项目。","A","第一个","B. 第二个","C、第三个","下一题"));assertEquals("多选题",q.type);assertEquals(Arrays.asList("第一个","第二个","第三个"),q.options);assertEquals("请选择所有项目。",q.title);}
    @Test public void parserDoesNotTreatOptionTextAsNewQuestion() throws Exception {Question q=QuestionParser.parse(lines("单选题","请选择题型。","A. 多选题","B. 判断题","下一题"));assertEquals(2,q.options.size());}
    @Test public void parserRejectsSeveralQuestions() throws Exception {rejects(()->QuestionParser.parse(lines("单选题","第一个题干。","A. 一","B. 二","多选题","第二个题干。","A. 三","B. 四")));}
    @Test public void parserRejectsMissingOptionAndPublishedAnswers() throws Exception {rejects(()->QuestionParser.parse(lines("单选题","题目正文。","A. 甲","C. 丙")));rejects(()->QuestionParser.parse(lines("单选题","题目正文。","A. 甲","B. 乙","正确答案：A")));}
    @Test public void parserHandlesJudgmentWithoutLetters() throws Exception {Question q=QuestionParser.parse(lines("判断题","请判断此说法。","正确","错误","下一题"));assertEquals("请判断此说法。",q.title);assertEquals(Arrays.asList("正确","错误"),q.options);}
    @Test public void vivoWebviewPairsOptionTextAboveLetter() throws Exception {
        List<QuestionParser.Line> data=new ArrayList<>();data.add(new QuestionParser.Line("单选题 （共60题，100.0分）",49,529,1211,634,false));data.add(new QuestionParser.Line("标记",1071,560,1165,616,false));data.add(new QuestionParser.Line("1.",49,644,91,711,false));data.add(new QuestionParser.Line("（1.7分）",87,644,318,711,false));data.add(new QuestionParser.Line("根据分类，请选择测试项目。",49,644,931,805,false));
        int[] top={938,1159,1376,1593,1813};int[] bodyTop={931,1148,1369,1586,1806};for(int i=0;i<5;i++){data.add(new QuestionParser.Line(String.valueOf((char)('A'+i)),98,top[i],143,top[i]+70,false));data.add(new QuestionParser.Line("候选项目"+(i+1),185,bodyTop[i],1113,bodyTop[i]+81,false));}data.add(new QuestionParser.Line("下一题",728,2520,885,2583,false));
        Question q=QuestionParser.parse(data);assertEquals("根据分类，请选择测试项目。",q.title);assertEquals(Arrays.asList("候选项目1","候选项目2","候选项目3","候选项目4","候选项目5"),q.options);
    }
    @Test public void multilineAccessibilityNodeKeepsQuestionBoundaries() throws Exception {Question q=QuestionParser.parse(Collections.singletonList(new QuestionParser.Line("单选题\n当前完整题干。\nA. 第一项\nB. 第二项\n下一题",0,100,500,700,false)));assertEquals("当前完整题干。",q.title);assertEquals(Arrays.asList("第一项","第二项"),q.options);}
    @Test public void fullwidthStandaloneOptionLabelsAreSupported() throws Exception {List<QuestionParser.Line> data=new ArrayList<>(lines("单选题","当前完整题干。"));data.add(new QuestionParser.Line("Ａ．",10,210,40,245,false));data.add(new QuestionParser.Line("第一项",70,205,300,250,false));data.add(new QuestionParser.Line("Ｂ",10,310,40,345,false));data.add(new QuestionParser.Line("第二项",70,305,300,350,false));assertEquals(Arrays.asList("第一项","第二项"),QuestionParser.parse(data).options);}
    @Test public void missingLastOptionBodyStillFailsClosed() throws Exception {List<QuestionParser.Line> data=new ArrayList<>(lines("单选题","当前完整题干。","A. 第一项","B. 第二项","C"));rejects(()->QuestionParser.parse(data));}
    @Test public void essayOcrCanDisplayButNodeModeNeedsInput() throws Exception {rejects(()->QuestionParser.parse(lines("简答题","请解释这个现象。")));assertEquals("简答题",QuestionParser.parse(lines("简答题","请解释这个现象。"),false).type);}
    @Test public void correctionsOverrideCacheAcrossProviders() throws Exception {Memory s=new Memory();AnswerCache c=new AnswerCache(s);c.put(multi(),"provider-a","A",false);c.put(multi(),"provider-b","B",false);c.put(multi(),"provider-a","AC",true);assertEquals("AC",c.get(multi(),"provider-b"));}
    @Test public void serviceWithoutConsentDoesNotReadOrStartCapture() throws Exception {Memory s=new Memory();ServiceBootstrap startup=new ServiceBootstrap();int[] starts={0};assertFalse(startup.start(s,()->starts[0]++));assertEquals(0,starts[0]);assertEquals(ServiceBootstrap.State.WAITING_CONSENT,startup.state());assertFalse(s.read().has("accessibilityConsent"));}
    @Test public void serviceCanStartAfterConsentWithoutAnotherSystemToggle() throws Exception {Memory s=new Memory();ServiceBootstrap startup=new ServiceBootstrap();int[] starts={0};assertFalse(startup.start(s,()->starts[0]++));s.change(r->r.put("accessibilityConsent",true));assertTrue(startup.start(s,()->starts[0]++));assertEquals(1,starts[0]);assertTrue(startup.start(s,()->starts[0]++));assertEquals(1,starts[0]);}
    @Test public void startupFailureRetainsConsentAndCanBeRetried() throws Exception {Memory s=new Memory();s.change(r->r.put("accessibilityConsent",true).put("lastAnswer","existing answer"));ServiceBootstrap startup=new ServiceBootstrap();assertFalse(startup.start(s,()->{throw new IllegalStateException("synthetic failure");}));assertEquals(ServiceBootstrap.State.STARTUP_ERROR,startup.state());assertTrue(s.read().getBoolean("accessibilityConsent"));assertEquals("existing answer",s.read().getString("lastAnswer"));assertTrue(startup.start(s,()->{}));}
    @Test public void unavailableSettingsDoNotInitializeUiOrDestroyData() throws Exception {ServiceBootstrap startup=new ServiceBootstrap();assertFalse(startup.start(null,()->fail("must not initialize")));assertEquals(ServiceBootstrap.State.SETTINGS_ERROR,startup.state());}
    @Test public void nativeLibraryFailureIsReportedWithoutClosingService() throws Exception {Memory s=new Memory();s.change(r->r.put("accessibilityConsent",true));ServiceBootstrap startup=new ServiceBootstrap();assertFalse(startup.start(s,()->{throw new UnsatisfiedLinkError("synthetic native failure");}));assertEquals(ServiceBootstrap.State.STARTUP_ERROR,startup.state());assertFalse(startup.detail().contains("synthetic native failure"));assertTrue(startup.start(s,()->{}));}
    static int[] optionPixels(boolean selected){int w=400,h=100;int[] p=new int[w*h];Arrays.fill(p,selected?0xfff2fbff:0xffffffff);int border=selected?0xff0099ff:0xffeeeeee;for(int y=0;y<h;y++)for(int x=0;x<w;x++)if(x<2||x>=w-2||y<2||y>=h-2)p[y*w+x]=border;for(int y=35;y<65;y++)for(int x=20;x<30;x++)p[y*w+x]=selected?0xff0099ff:0xff333333;return p;}
    @Test public void strictVisualStateDistinguishesSelectedAndUnselected(){assertEquals(Boolean.TRUE,ChoiceVisualState.classify(optionPixels(true),400,100));assertEquals(Boolean.FALSE,ChoiceVisualState.classify(optionPixels(false),400,100));}
    @Test public void wrappedRectangularRowUsesLetterAndBothRules(){
        int w=600,h=360;
        for(boolean selected:new boolean[]{false,true}){
            int[] p=new int[w*h];Arrays.fill(p,0xfffcfcfc);
            for(int x=10;x<w-10;x++)p[6*w+x]=p[(h-7)*w+x]=selected?0xff0099ff:0xffebebeb;
            for(int y=23;y<37;y++)for(int x=29;x<34;x++)p[y*w+x]=selected?0xff0099ff:0xff333333;
            assertEquals(selected,ChoiceVisualState.classifyMarker(p,w,h,24,18,18,26));
            Arrays.fill(p,(h-7)*w,(h-6)*w,0xffffffff);
            assertNull(ChoiceVisualState.classifyMarker(p,w,h,24,18,18,26));
        }
    }
    @Test public void contradictoryLetterOrOverlayIsNotAssumedUnselected(){
        int[] p=optionPixels(false);
        for(int y=0;y<8;y++)Arrays.fill(p,y*400,y*400+400,0xff0099ff);
        assertNull(ChoiceVisualState.classifyMarker(p,400,100,15,30,25,40));
        assertNull(ChoiceVisualState.classifyMarker(p,400,100,-5,30,25,40));
    }
    @Test public void wrappedOptionUsesItsOwnCircleBounds(){
        int width=400,height=160,size=80,top=40;
        for(boolean selected:new boolean[]{false,true}){
            int[] pixels=new int[width*height];
            Arrays.fill(pixels,0xffffffff);
            for(int y=0;y<size;y++)for(int x=0;x<size;x++){
                double radius=Math.hypot(x+0.5-40,y+0.5-40);
                boolean letter=x>=37&&x<43&&y>=29&&y<51;
                if(radius<40&&(radius>37||(selected!=letter)))pixels[(top+y)*width+x]=0xff149afa;
            }
            assertEquals(Boolean.valueOf(selected),ChoiceVisualState.circleAt(pixels,width,height,0,top,size));
            assertEquals(Boolean.valueOf(selected),ChoiceVisualState.classifyMarker(pixels,width,height,0,top-1,size,size+3));
            assertNull(ChoiceVisualState.circleAt(pixels,width,height,0,0,size));
        }
    }
    @Test public void visualStateRejectsBlankOrCoveredRegion(){int[] covered=new int[40000];Arrays.fill(covered,0xfff7faff);assertNull(ChoiceVisualState.classify(covered,400,100));Arrays.fill(covered,0xffffffff);assertNull(ChoiceVisualState.classify(covered,400,100));}
    @Test public void visualStateRejectsBlueBorderWithoutMatchingOptionText(){int[] p=optionPixels(true);for(int y=35;y<65;y++)for(int x=20;x<30;x++)p[y*400+x]=0xff333333;assertNull(ChoiceVisualState.classify(p,400,100));}
    @Test public void cacheSeparatesProviderAndExactStem() throws Exception {Memory s=new Memory();AnswerCache c=new AnswerCache(s);c.put(single(),"one","A",false);assertNull(c.get(single(),"two"));Question other=new Question(single().title+"另一个条件",single().type,single().options,0);assertNull(c.get(other,"one"));}
    @Test public void cachedChoiceIsRemappedByText() throws Exception {Memory s=new Memory();AnswerCache c=new AnswerCache(s);c.put(multi(),"one","AC",false);Question changed=new Question(multi().title,multi().type,Arrays.asList("丙","乙","甲"),0);assertEquals("AC",c.get(changed,"one"));Question changed2=new Question(multi().title,multi().type,Arrays.asList("丙","甲","乙"),0);assertEquals("AB",c.get(changed2,"one"));}
    @Test public void unsafeUrlsAreRejected() throws Exception {for(String url:Arrays.asList("http://example.test/v1","https://key@example.test/v1","https://example.test/v1?key=secret","https://example.test/v1#secret"))rejects(()->Net.https(url));assertEquals("https://example.test/v1",Net.https("https://example.test/v1/"));}
    @Test public void apiFormatsUseHeadersAndOutputCap() throws Exception {for(String format:Arrays.asList("chat","responses","anthropic","gemini")){ModelClient.Request r=ModelClient.build(settings(format),single());assertFalse(r.url.contains("synthetic-test-key"));assertTrue(r.headers.values().stream().anyMatch(s->s.contains("synthetic-test-key")));assertTrue(r.body.contains("1000"));assertFalse(r.body.contains("synthetic-test-key"));}}
    @Test public void apiModelRequestRetainsQuestionText() throws Exception {ModelClient.Request r=ModelClient.build(settings("chat"),single());JSONObject body=new JSONObject(r.body);assertEquals(single().title,new JSONObject(body.getJSONArray("messages").getJSONObject(1).getString("content")).getString("title"));assertEquals(1000,body.getInt("max_tokens"));}
    @Test public void apiRejectsUnfinishedOutputAllFormats() throws Exception {rejects(()->ModelClient.read("chat",new JSONObject("{\"choices\":[{\"finish_reason\":\"length\",\"message\":{\"content\":\"A\"}}]}")));rejects(()->ModelClient.read("responses",new JSONObject("{\"status\":\"incomplete\"}")));rejects(()->ModelClient.read("anthropic",new JSONObject("{\"stop_reason\":\"max_tokens\",\"content\":[]}")));rejects(()->ModelClient.read("gemini",new JSONObject("{\"candidates\":[{\"finishReason\":\"MAX_TOKENS\"}]}")));}
    @Test public void completedChatResponseIsValidated() throws Exception {ModelClient c=new ModelClient((u,m,h,b,t)->new Net.Reply(200,"{\"choices\":[{\"finish_reason\":\"stop\",\"message\":{\"content\":\"{\\\"answer\\\":\\\"AC\\\"}\"}}]}"));assertEquals("AC",c.solve(settings("chat"),multi(),new Net.Cancel()));}
    @Test public void cancelBeforeSendDoesNotReturnAnswer() throws Exception {Net.Cancel cancel=new Net.Cancel();cancel.cancel();rejects(cancel::check);ModelClient c=new ModelClient((u,m,h,b,t)->new Net.Reply(200,"{}"));rejects(()->c.solve(settings("chat"),multi(),cancel));}
    static String sse(String type,JSONObject more) throws Exception {more.put("type",type);return "data: "+more+"\n\n";}
    @Test public void subscriptionNeedsTerminalCompletion() throws Exception {String partial=sse("response.output_text.delta",new JSONObject().put("delta","{\"answer\":\"A\"}"));rejects(()->ResponseStream.read(partial));String full=partial+sse("response.completed",new JSONObject().put("response",new JSONObject().put("status","completed")));assertEquals("{\"answer\":\"A\"}",ResponseStream.read(full));}
    @Test public void laterSubscriptionFailureOverridesDeltas() throws Exception {String input=sse("response.output_text.delta",new JSONObject().put("delta","A"))+sse("response.failed",new JSONObject().put("response",new JSONObject().put("error",new JSONObject().put("code","subscription_sharing_usage_limit_exceeded"))));rejects(()->ResponseStream.read(input));}
    @Test public void subscriptionIncompleteAndMalformedStreamRejected() throws Exception {rejects(()->ResponseStream.read(sse("response.incomplete",new JSONObject())));rejects(()->ResponseStream.read("data: {broken}\n\n"));}
    @Test public void planScopesMustIncludeBothPermissions(){assertTrue(ChatGptAuth.allowed("openid resource.invoke chatgpt.tokens.use.direct"));assertFalse(ChatGptAuth.allowed("openid profile email"));assertFalse(ChatGptAuth.allowed("chatgpt.tokens.use.direct"));}
    @Test public void duplicateOauthParametersRejected() throws Exception {rejects(()->ChatGptAuth.query("state=one&state=two"));assertEquals("a+b",ChatGptAuth.query("code=a%2Bb").get("code"));}
    static byte[] unsigned(java.math.BigInteger n){byte[] b=n.toByteArray();return b[0]==0?Arrays.copyOfRange(b,1,b.length):b;}
    static String enc(byte[] b){return Base64.getUrlEncoder().withoutPadding().encodeToString(b);}
    static class Identity {
        KeyPair pair;JSONObject jwks;Identity() throws Exception {KeyPairGenerator g=KeyPairGenerator.getInstance("RSA");g.initialize(2048);pair=g.generateKeyPair();RSAPublicKey p=(RSAPublicKey)pair.getPublic();jwks=new JSONObject().put("keys",new JSONArray().put(new JSONObject().put("kid","test-key").put("kty","RSA").put("alg","RS256").put("n",enc(unsigned(p.getModulus()))).put("e",enc(unsigned(p.getPublicExponent())))));}
        JSONObject claims(String client,String nonce) throws Exception{return new JSONObject().put("iss","https://auth.openai.com").put("aud",client).put("sub","synthetic-user").put("email","test@example.invalid").put("exp",System.currentTimeMillis()/1000+3600).put("nonce",nonce);}
        String sign(JSONObject claims) throws Exception {String input=enc(new JSONObject().put("alg","RS256").put("kid","test-key").toString().getBytes(StandardCharsets.UTF_8))+"."+enc(claims.toString().getBytes(StandardCharsets.UTF_8));Signature s=Signature.getInstance("SHA256withRSA");s.initSign(pair.getPrivate());s.update(input.getBytes(StandardCharsets.US_ASCII));return input+"."+enc(s.sign());}
    }
    @Test public void signedIdentityChecksNonceAudienceAndSubject() throws Exception {Identity i=new Identity();String jwt=i.sign(i.claims("oaiapp_test","nonce"));assertEquals("synthetic-user",JwtVerifier.verify(jwt,i.jwks,"oaiapp_test","nonce",null,System.currentTimeMillis()).getString("sub"));rejects(()->JwtVerifier.verify(jwt,i.jwks,"oaiapp_wrong","nonce",null,System.currentTimeMillis()));rejects(()->JwtVerifier.verify(jwt,i.jwks,"oaiapp_test","wrong",null,System.currentTimeMillis()));rejects(()->JwtVerifier.verify(jwt,i.jwks,"oaiapp_test","nonce","another-user",System.currentTimeMillis()));}
    @Test public void expiredUnsignedAndAlteredIdentitiesRejected() throws Exception {Identity i=new Identity();String expired=i.sign(i.claims("oaiapp_test","n").put("exp",1));rejects(()->JwtVerifier.verify(expired,i.jwks,"oaiapp_test","n",null,System.currentTimeMillis()));String jwt=i.sign(i.claims("oaiapp_test","n"));String[] p=jwt.split("\\.");String altered=p[0]+"."+enc(i.claims("oaiapp_test","n").put("sub","other").toString().getBytes(StandardCharsets.UTF_8))+"."+p[2];rejects(()->JwtVerifier.verify(altered,i.jwks,"oaiapp_test","n",null,System.currentTimeMillis()));rejects(()->JwtVerifier.verify(enc("{\"alg\":\"none\",\"kid\":\"test-key\"}".getBytes(StandardCharsets.UTF_8))+"."+p[1]+".",i.jwks,"oaiapp_test","n",null,System.currentTimeMillis()));}
    @Test public void oauthHostStableAndAttemptsUseFreshPkce() throws Exception {Memory store=new Memory();ChatGptAuth a=new ChatGptAuth(store,(u,m,h,b,c)->{throw new IOException();});ChatGptAuth.Attempt one=a.begin(null);Map<String,String> q1=ChatGptAuth.query(new URI(one.url).getRawQuery());String host=q1.get("ext_agent_host_id");ChatGptAuth.Attempt two=a.begin(null);try{Map<String,String> q2=ChatGptAuth.query(new URI(two.url).getRawQuery());assertEquals(host,q2.get("ext_agent_host_id"));assertNotEquals(q1.get("state"),q2.get("state"));assertNotEquals(q1.get("code_challenge"),q2.get("code_challenge"));assertEquals(ChatGptAuth.challenge(two.verifier),q2.get("code_challenge"));assertEquals("127.0.0.1",two.server.getInetAddress().getHostAddress());assertTrue(one.server.isClosed());}finally{a.cancelLogin();}}
    @Test public void oauthCompleteUsesIssuedClientAndPreservesRegistrations() throws Exception {
        Memory store=new Memory();Identity signer=new Identity();final ChatGptAuth.Attempt[] attempt={null};List<String> exchanged=new ArrayList<>();
        ChatGptAuth auth=new ChatGptAuth(store,(u,m,h,b,c)->{
            if(u.endsWith("openid-configuration"))return new Net.Reply(200,"{\"issuer\":\"https://auth.openai.com\",\"jwks_uri\":\"https://auth.openai.com/jwks\"}");
            if(u.endsWith("/jwks"))return new Net.Reply(200,signer.jwks.toString());
            if(u.endsWith("/token")){Map<String,String> form=ChatGptAuth.query(b);exchanged.add(form.get("client_id"));assertEquals(attempt[0].redirect,form.get("redirect_uri"));assertEquals(attempt[0].verifier,form.get("code_verifier"));return new Net.Reply(200,new JSONObject().put("id_token",signer.sign(signer.claims("oaiapp_test",attempt[0].nonce))).put("access_token","synthetic-access").put("refresh_token","synthetic-refresh").put("expires_in",3600).put("scope","resource.invoke chatgpt.tokens.use.direct").toString());}
            throw new IOException("unexpected endpoint");
        });
        attempt[0]=auth.begin(null);ExecutorService executor=Executors.newSingleThreadExecutor();Future<String> result=executor.submit(()->auth.finish(attempt[0]));
        try{URI redirect=new URI(attempt[0].redirect);try(Socket s=new Socket("127.0.0.1",redirect.getPort())){s.setSoTimeout(5000);String path=redirect.getPath()+"?"+Net.form(ChatGptAuth.map("state",attempt[0].state,"code","synthetic-code","client_id","oaiapp_test"));s.getOutputStream().write(("GET "+path+" HTTP/1.1\r\nHost: 127.0.0.1:"+redirect.getPort()+"\r\n\r\n").getBytes(StandardCharsets.US_ASCII));while(s.getInputStream().read()!=-1){}}
            assertTrue(result.get(10,TimeUnit.SECONDS).contains("已连接"));assertEquals(Collections.singletonList("oaiapp_test"),exchanged);assertEquals(1,auth.accounts().length());assertEquals("oaiapp_test",auth.accounts().getJSONObject(0).getString("clientId"));assertFalse(auth.accounts().getJSONObject(0).getString("clientId").equals("dynamic_agent_client"));
        }finally{auth.cancelLogin();executor.shutdownNow();}
    }
}
