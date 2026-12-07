package cn.local.studyhelper;

import org.json.JSONObject;

public final class ResponseStream {
    public static String read(String stream) throws Exception {
        StringBuilder delta=new StringBuilder();String finalText="";boolean complete=false;
        for(String block:stream.replace("\r\n","\n").split("\n\n")){
            StringBuilder data=new StringBuilder();for(String line:block.split("\n")){if(line.startsWith("data:")){if(data.length()>0)data.append('\n');data.append(line.substring(5).trim());}}
            if(data.length()==0||"[DONE]".equals(data.toString()))continue;
            JSONObject event=new JSONObject(data.toString());String type=event.optString("type");
            if("response.output_text.delta".equals(type))delta.append(event.optString("delta"));
            if("error".equals(type)||"response.failed".equals(type)){
                JSONObject error=event.optJSONObject("error"),response=event.optJSONObject("response");if(error==null&&response!=null)error=response.optJSONObject("error");
                String code=error==null?event.optString("code"):error.optString("code");code=code.replaceAll("[^A-Za-z0-9_-]","");
                throw new Exception("ChatGPT 请求失败"+(code.isEmpty()?"":"（"+code.substring(0,Math.min(100,code.length()))+"）")+"，未填答。");
            }
            if("response.incomplete".equals(type))throw new Exception("ChatGPT 回答未完成，未缓存或填答。");
            if("response.completed".equals(type)){
                JSONObject response=event.getJSONObject("response");
                if(!"completed".equals(response.optString("status","completed")))throw new Exception("ChatGPT 回答未完成。");
                if(!response.has("status"))response.put("status","completed");
                try{finalText=ModelClient.read("responses",response);}catch(Exception empty){finalText=delta.toString();}
                complete=true;
            }
            if(delta.length()>200000)throw new Exception("ChatGPT 回答过长，操作已停止。");
        }
        if(!complete||finalText.trim().isEmpty())throw new Exception("ChatGPT 连接中断或没有完整答案，未缓存或填答。");return finalText.trim();
    }
    private ResponseStream(){}
}
