package cn.local.studyhelper;

import android.app.*;
import android.content.*;
import android.os.*;
import java.util.concurrent.*;

public final class AuthService extends Service {
    public static String status="";private static ChatGptAuth.Attempt next;
    private final ExecutorService login=Executors.newSingleThreadExecutor();
    public static void start(Context context,ChatGptAuth.Attempt attempt){next=attempt;context.startForegroundService(new Intent(context,AuthService.class));}
    @Override public int onStartCommand(Intent intent,int flags,int startId){
        NotificationManager notifications=getSystemService(NotificationManager.class);notifications.createNotificationChannel(new NotificationChannel("chatgpt-login","ChatGPT 登录",NotificationManager.IMPORTANCE_LOW));
        PendingIntent open=PendingIntent.getActivity(this,0,new Intent(this,MainActivity.class),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
        Notification notification=new Notification.Builder(this,"chatgpt-login").setSmallIcon(cn.local.studyhelper.R.drawable.ic_helper).setContentTitle("正在连接 ChatGPT").setContentText("请在系统浏览器完成 OpenAI 官方登录，然后返回助手。").setContentIntent(open).setOngoing(true).build();
        startForeground(11,notification);ChatGptAuth.Attempt attempt=next;next=null;if(attempt==null){stopSelf(startId);return START_NOT_STICKY;}
        status="正在等待浏览器登录…";StudyApp app=(StudyApp)getApplication();
        login.execute(()->{try{status=app.chatgpt.finish(attempt);}catch(Exception e){status="登录未完成，请重新连接。"+(e.getMessage()==null?"":e.getMessage());}finally{sendBroadcast(new Intent(getPackageName()+".AUTH_CHANGED").setPackage(getPackageName()));stopSelf(startId);}});return START_NOT_STICKY;
    }
    @Override public android.os.IBinder onBind(Intent intent){return null;}
    @Override public void onDestroy(){login.shutdownNow();stopForeground(STOP_FOREGROUND_REMOVE);super.onDestroy();}
    @Override public void onTimeout(int startId,int fgsType){((StudyApp)getApplication()).chatgpt.cancelLogin();stopSelf(startId);}
}
