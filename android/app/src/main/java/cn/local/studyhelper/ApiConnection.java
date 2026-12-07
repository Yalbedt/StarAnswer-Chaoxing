package cn.local.studyhelper;

import org.json.*;
import java.net.URLEncoder;
import java.util.*;

/** Model discovery and a synthetic probe use only the saved provider connection. */
public final class ApiConnection {
    private static final int MAX_MODELS=500,MAX_PAGES=5;
    private final Net.Transport transport;
    public ApiConnection(Net.Transport transport){this.transport=Objects.requireNonNull(transport);}
    private static final class Config {
        final String base,format,key;final Map<String,String> headers;
        Config(JSONObject settings) throws Exception {
            base=Net.https(settings.getString("base").trim()).replaceFirst("/(?:chat/completions|responses|messages)$","").replaceFirst("/models/[^/]+:generateContent$","");
            format=settings.getString("format");key=settings.getString("key").trim();if(key.isEmpty()||key.contains("\r")||key.contains("\n"))throw new Exception("请先保存有效的 API Key。");if(base.contains(key))throw new Exception("接口地址不能包含 API Key。");
            Map<String,String> values=new LinkedHashMap<>();values.put("Accept","application/json");
            if("chat".equals(format)||"responses".equals(format))values.put("Authorization","Bearer "+key);
            else if("anthropic".equals(format)){values.put("x-api-key",key);values.put("anthropic-version","2023-06-01");}
            else if("gemini".equals(format))values.put("x-goog-api-key",key);
            else throw new Exception("接口格式不受支持。");
            headers=Collections.unmodifiableMap(values);
        }
        String url(String cursor) throws Exception {
            if("gemini".equals(format))return base+"/models?pageSize=100"+(cursor.isEmpty()?"":"&pageToken="+URLEncoder.encode(cursor,"UTF-8"));
            if("anthropic".equals(format))return base+"/models?limit=100"+(cursor.isEmpty()?"":"&after_id="+URLEncoder.encode(cursor,"UTF-8"));
            return base+"/models";
        }
    }
    public JSONArray list(JSONObject settings,Net.Cancel cancel) throws Exception {
        cancel.check();Config config=new Config(settings);try{return list(config,cancel);}catch(Exception error){cancel.check();throw safe(error,config.key);}
    }
    private JSONArray list(Config config,Net.Cancel cancel) throws Exception {
        Map<String,JSONObject> found=new TreeMap<>();Set<String> cursors=new HashSet<>();String cursor="";
        for(int page=0;page<MAX_PAGES&&found.size()<MAX_MODELS;page++){
            cancel.check();Net.Reply reply=transport.send(config.url(cursor),"GET",config.headers,null,cancel);cancel.check();reply.ok();JSONObject data=reply.json();JSONArray rows=data.optJSONArray("gemini".equals(config.format)?"models":"data");
            if(rows==null)throw new Exception("平台未返回兼容的模型列表，可保留当前设置并手动填写模型 ID。");
            for(int i=0;i<rows.length()&&found.size()<MAX_MODELS;i++){
                JSONObject model=rows.optJSONObject(i);if(model==null)continue;
                if("gemini".equals(config.format)&&model.has("supportedGenerationMethods")){
                    JSONArray methods=model.optJSONArray("supportedGenerationMethods");boolean supports=false;if(methods!=null)for(int n=0;n<methods.length();n++)if("generateContent".equals(methods.optString(n)))supports=true;if(!supports)continue;
                }
                String id=model.optString("id",model.optString("name")).replaceFirst("^models/","");
                if(!id.matches("[A-Za-z0-9_./:@+\\-]{1,200}")||id.contains(config.key))continue;
                String name=model.optString("display_name",model.optString("displayName",id)).replace(config.key,"[已隐藏]").replaceAll("[\\p{Cntrl}]","").trim();if(name.isEmpty())name=id;if(name.length()>200)name=name.substring(0,200);
                found.putIfAbsent(id,new JSONObject().put("id",id).put("name",name));
            }
            String next="";
            if("gemini".equals(config.format))next=data.optString("nextPageToken","");
            else if("anthropic".equals(config.format)&&data.optBoolean("has_more")){next=data.optString("last_id","");if(next.isEmpty())throw new Exception("平台模型分页信息不完整，可手动填写模型 ID。");}
            if(next.isEmpty())break;if(next.length()>2048||next.contains(config.key)||!cursors.add(next))throw new Exception("平台模型分页信息重复或异常，可手动填写模型 ID。");cursor=next;
        }
        cancel.check();JSONArray result=new JSONArray();for(JSONObject model:found.values())result.put(model);
        if(result.length()==0)throw new Exception("该接口未返回可选的文字生成模型，可手动填写已开通的模型 ID。");return result;
    }
    public String test(JSONObject settings,Net.Cancel cancel) throws Exception {
        cancel.check();Config config=new Config(settings);try{JSONObject probe=new JSONObject(settings.toString());probe.put("base",config.base);
            Question question=new Question("这是连接测试。请选择“连接正常”。","单选题",Arrays.asList("连接正常","连接失败"),0);
            String answer=new ModelClient(transport).solve(probe,question,cancel);cancel.check();
            return "A".equals(answer)?"连接正常，模型已返回完整答案。":"连接已接通，模型已返回完整答案；请另行核对模型质量。";
        }catch(Exception error){cancel.check();throw safe(error,config.key);}
    }
    private static Exception safe(Exception error,String key){String message=error.getMessage();if(message==null)message="连接未完成，请重试。";message=message.replace(key,"[Key已隐藏]").replaceAll("(?i)Bearer\\s+[^\\s\"<>]+","Bearer [已隐藏]");if(message.length()>500)message=message.substring(0,500);return new Exception(message);}
}
