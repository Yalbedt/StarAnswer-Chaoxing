package cn.local.studyhelper;

import android.content.Context;
import android.content.SharedPreferences;

/** Health records contain error types and code locations, never credentials or exception messages. */
public final class ServiceHealth {
    private static SharedPreferences prefs(Context context){return context.getSharedPreferences("service_health",Context.MODE_PRIVATE);}
    public static void state(Context context,String state,String detail){try{prefs(context).edit().putString("state",state).putString("detail",detail).putLong("at",System.currentTimeMillis()).apply();}catch(RuntimeException ignored){}}
    public static void failure(Context context,Throwable error){
        try{
            StringBuilder details=new StringBuilder(error.getClass().getSimpleName());int count=0;
            for(StackTraceElement frame:error.getStackTrace())if(frame.getClassName().startsWith("cn.local.studyhelper.")&&count++<8)details.append('\n').append(frame.getClassName()).append('.').append(frame.getMethodName()).append(':').append(frame.getLineNumber());
            prefs(context).edit().putString("lastFailure",details.toString()).putLong("failureAt",System.currentTimeMillis()).commit();
        }catch(RuntimeException ignored){}
    }
    public static String summary(Context context){try{SharedPreferences p=prefs(context);return "无障碍状态："+p.getString("state","尚未连接")+"\n"+p.getString("detail","")+"\n最近错误：\n"+p.getString("lastFailure","尚无错误记录");}catch(RuntimeException e){return "诊断信息暂时无法读取。";}}
    private ServiceHealth(){}
}
