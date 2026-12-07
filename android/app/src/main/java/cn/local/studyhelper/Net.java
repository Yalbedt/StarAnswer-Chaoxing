package cn.local.studyhelper;

import org.json.JSONObject;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

public final class Net {
    public static final class Cancel {
        private volatile boolean cancelled;
        private volatile HttpURLConnection connection;
        public void cancel(){cancelled=true;HttpURLConnection c=connection;if(c!=null)c.disconnect();}
        public void check() throws IOException {if(cancelled||Thread.currentThread().isInterrupted())throw new IOException("操作已停止。");}
        void attach(HttpURLConnection c) throws IOException {connection=c;check();}
        void detach(HttpURLConnection c){if(connection==c)connection=null;}
    }
    public static String https(String value) throws Exception {
        URI u=new URI(value);
        if(!"https".equalsIgnoreCase(u.getScheme())||u.getHost()==null||u.getRawUserInfo()!=null||u.getRawQuery()!=null||u.getRawFragment()!=null)
            throw new IOException("接口地址必须为 HTTPS，且不能包含账号、查询参数或片段。");
        return value.replaceAll("/+$", "");
    }
    public static String form(Map<String,String> values) throws Exception {
        StringJoiner out=new StringJoiner("&");for(Map.Entry<String,String> e:values.entrySet())out.add(URLEncoder.encode(e.getKey(),"UTF-8")+"="+URLEncoder.encode(e.getValue(),"UTF-8"));return out.toString();
    }
    public static final class Reply {
        public final int status;public final String text;
        public Reply(int status,String text){this.status=status;this.text=text;}
        public JSONObject json() throws Exception{return new JSONObject(text);}
        public void ok() throws IOException {
            if(status>=200&&status<300)return;
            String code="";
            try{JSONObject j=json();JSONObject error=j.optJSONObject("error");code=error==null?"":error.optString("code",error.optString("type",""));}catch(Exception ignored){}
            code=code.replaceAll("[^A-Za-z0-9_-]","");if(code.length()>100)code=code.substring(0,100);
            String hint=status==401?"登录或 API Key 无效。":status==429?"服务繁忙或额度受限，请稍后重试。":status==403?"该账号、地区或模型没有访问权限。":"请检查网络和模型设置。";
            throw new IOException("请求失败（HTTP "+status+(code.isEmpty()?"":"，"+code)+"）。"+hint);
        }
    }
    public interface Transport { Reply send(String url,String method,Map<String,String> headers,String body,Cancel cancel) throws Exception; }
    public static final Transport HTTP=(url,method,headers,body,cancel)->{
        cancel.check(); URI uri=new URI(url);
        if(!"https".equalsIgnoreCase(uri.getScheme())||uri.getHost()==null||uri.getRawUserInfo()!=null)throw new IOException("不允许不安全的模型连接。");
        HttpURLConnection c=(HttpURLConnection)uri.toURL().openConnection();cancel.attach(c);
        boolean keepAlive=false;
        try{
            c.setInstanceFollowRedirects(false);c.setConnectTimeout(20000);c.setReadTimeout(150000);c.setRequestMethod(method);
            for(Map.Entry<String,String> h:headers.entrySet())c.setRequestProperty(h.getKey(),h.getValue());
            if(body!=null){c.setDoOutput(true);byte[] bytes=body.getBytes(StandardCharsets.UTF_8);c.setFixedLengthStreamingMode(bytes.length);try(OutputStream out=c.getOutputStream()){cancel.check();out.write(bytes);}}
            int status=c.getResponseCode();InputStream stream=status>=400?c.getErrorStream():c.getInputStream();
            String text=stream==null?"":read(stream,cancel,4000000);cancel.check();keepAlive=stream!=null;return new Reply(status,text);
        }finally{cancel.detach(c);if(!keepAlive)c.disconnect();}
    };
    static String read(InputStream stream,Cancel cancel,int limit) throws Exception {
        try(InputStream in=stream;ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] buffer=new byte[8192];int n;while((n=in.read(buffer))!=-1){cancel.check();if(out.size()+n>limit)throw new IOException("响应过大，操作已停止。");out.write(buffer,0,n);}return out.toString("UTF-8");}
    }
    private Net(){}
}
