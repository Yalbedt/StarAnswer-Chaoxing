package cn.local.studyhelper;

import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.os.*;
import android.widget.Toast;
import java.util.function.Consumer;

/** Foreground importance only for a currently user-started, visible helper task. */
public final class WorkService extends Service {
    private static final String CHANNEL="study-work-v1",START="cn.local.studyhelper.WORK_START",STOP="cn.local.studyhelper.WORK_STOP",TOKEN="session";
    private static final int NOTIFICATION_ID=12;
    private static final Handler MAIN=new Handler(Looper.getMainLooper());
    private static Session active;
    private static WorkService instance;
    private static long sequence;
    private static volatile String lastStatus="空闲，未启动任务前台服务。";
    private long instanceToken;
    private static final class Session {
        final long token;final Context context;final Runnable ready;final Consumer<String> failure;
        Runnable timeout;volatile boolean promoted;
        Session(long token,Context context,Runnable ready,Consumer<String> failure){this.token=token;this.context=context;this.ready=ready;this.failure=failure;}
    }
    /** Convenience form. Prefer the callback form so work starts after promotion is confirmed. */
    public static void begin(Context context) throws Exception {begin(context,null,null);}
    /** Call directly from the user's work-button action, never during bind/reboot or automatic retry. */
    public static void begin(Context context,Runnable onReady,Consumer<String> onFailure) throws Exception {
        if(Looper.myLooper()!=Looper.getMainLooper())throw new Exception("请从用户点击的工作入口启动当前任务。");
        Context app=context.getApplicationContext();final Session session;
        synchronized(WorkService.class){if(active!=null)throw new Exception("已有正在处理的前台任务，请先停止。");session=new Session(++sequence,app,onReady,onFailure);active=session;lastStatus="等待系统启动当前任务前台服务。";}
        session.timeout=()->{if(current(session)&&!session.promoted)fail(session,"任务前台服务未及时启动，本次处理已暂停。请返回助手后手动重试。");};MAIN.postDelayed(session.timeout,4000);
        try{ComponentName started=app.startForegroundService(new Intent(app,WorkService.class).setAction(START).putExtra(TOKEN,session.token));if(started==null)throw new IllegalStateException("Service did not start");}
        catch(RuntimeException error){ServiceHealth.failure(app,error);String message="系统未允许启动任务前台服务，本次处理已暂停。请返回助手后手动重试。";fail(session,message);throw new Exception(message);}
    }
    public static void end(Context context){
        Session session;WorkService running;
        synchronized(WorkService.class){session=active;active=null;running=instance;lastStatus="当前任务已结束，前台服务已停止。";}
        if(session!=null&&session.timeout!=null)MAIN.removeCallbacks(session.timeout);
        if(running!=null){MAIN.post(()->{synchronized(WorkService.class){if(active!=null)return;}running.stopNow();});}
        else try{context.getApplicationContext().stopService(new Intent(context.getApplicationContext(),WorkService.class));}catch(RuntimeException error){ServiceHealth.failure(context,error);}
    }
    public static boolean isRunning(){synchronized(WorkService.class){return active!=null&&active.promoted;}}
    public static String status(){return lastStatus;}
    public static boolean notificationsVisible(Context context){
        if(Build.VERSION.SDK_INT>=33&&context.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)return false;
        NotificationManager manager=context.getSystemService(NotificationManager.class);if(manager==null||!manager.areNotificationsEnabled())return false;NotificationChannel channel=manager.getNotificationChannel(CHANNEL);return channel==null||channel.getImportance()!=NotificationManager.IMPORTANCE_NONE;
    }
    private static boolean current(Session session){synchronized(WorkService.class){return active==session;}}
    private static void cancelCurrent(){StudyService helper=StudyService.connected();if(helper!=null)helper.cancelCurrentWork();}
    private static void fail(Session session,String message){
        synchronized(WorkService.class){if(active!=session)return;active=null;lastStatus=message;}
        if(session.timeout!=null)MAIN.removeCallbacks(session.timeout);
        MAIN.post(()->{WorkService running; synchronized(WorkService.class){if(sequence!=session.token)return;running=instance;}
            try{cancelCurrent();}catch(RuntimeException error){ServiceHealth.failure(session.context,error);}
            synchronized(WorkService.class){if(sequence!=session.token)return;lastStatus=message;running=instance;}
            if(running!=null&&running.instanceToken==session.token)running.stopNow();else try{session.context.stopService(new Intent(session.context,WorkService.class));}catch(RuntimeException error){ServiceHealth.failure(session.context,error);}
            Toast.makeText(session.context,message,Toast.LENGTH_LONG).show();if(session.failure!=null)try{session.failure.accept(message);}catch(RuntimeException error){ServiceHealth.failure(session.context,error);}
        });
    }
    @Override public void onCreate(){super.onCreate();synchronized(WorkService.class){instance=this;}NotificationManager notifications=getSystemService(NotificationManager.class);NotificationChannel channel=new NotificationChannel(CHANNEL,"识题与辅助填写任务",NotificationManager.IMPORTANCE_LOW);channel.setDescription("仅在你主动处理题目期间显示；任务完成或停止后关闭。");channel.setShowBadge(false);notifications.createNotificationChannel(channel);}
    private Notification notification(long token){
        PendingIntent open=PendingIntent.getActivity(this,12,new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
        PendingIntent stop=PendingIntent.getService(this,(int)(token&0x7fffffff),new Intent(this,WorkService.class).setAction(STOP).putExtra(TOKEN,token),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
        Notification.Builder builder=new Notification.Builder(this,CHANNEL).setSmallIcon(cn.local.studyhelper.R.drawable.ic_helper).setContentTitle("星答正在处理题目").setContentText("正在识题、获取答案或辅助填写；可随时停止。").setStyle(new Notification.BigTextStyle().bigText("仅处理你主动开始的当前题目任务。点“停止当前流程”可取消，已保存的答案保留。助手不会自动交卷。"))
                .setContentIntent(open).setOngoing(true).setOnlyAlertOnce(true).setVisibility(Notification.VISIBILITY_PRIVATE).setCategory(Notification.CATEGORY_SERVICE).addAction(cn.local.studyhelper.R.drawable.ic_helper,"停止当前流程",stop);
        if(Build.VERSION.SDK_INT>=31)builder.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);return builder.build();
    }
    @Override public int onStartCommand(Intent intent,int flags,int startId){
        String action=intent==null?"":intent.getAction();long token=intent==null?0:intent.getLongExtra(TOKEN,0);Session session;synchronized(WorkService.class){session=active;}
        if(STOP.equals(action)){
            if(session!=null&&session.token==token){try{cancelCurrent();}catch(RuntimeException error){ServiceHealth.failure(this,error);}end(this);Toast.makeText(this,"当前处理已停止，已保存的答案保留。",Toast.LENGTH_SHORT).show();}
            else if(session==null)stopNow();return START_NOT_STICKY;
        }
        if(!START.equals(action)||session==null||session.token!=token){if(session==null)stopNow();return START_NOT_STICKY;}
        instanceToken=token;
        try{
            if(Build.VERSION.SDK_INT>=34)startForeground(NOTIFICATION_ID,notification(token),ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);else startForeground(NOTIFICATION_ID,notification(token),0);
            if(!current(session)){stopNow();return START_NOT_STICKY;}session.promoted=true;if(session.timeout!=null)MAIN.removeCallbacks(session.timeout);lastStatus="当前任务前台服务已启动。"+(notificationsVisible(this)?"通知可见。":"系统通知未获授权或已关闭；可从浮窗或系统任务管理器停止。");
            if(session.ready!=null)session.ready.run();
        }catch(RuntimeException error){ServiceHealth.failure(this,error);fail(session,"系统未接受任务前台服务，本次处理已暂停。请返回助手后手动重试。");stopNow();}
        return START_NOT_STICKY;
    }
    private void stopNow(){try{stopForeground(STOP_FOREGROUND_REMOVE);}catch(RuntimeException error){ServiceHealth.failure(this,error);}stopSelf();}
    @Override public IBinder onBind(Intent intent){return null;}
    @Override public void onTimeout(int startId,int type){Session session;synchronized(WorkService.class){session=active;}if(session!=null&&session.token==instanceToken)fail(session,"系统已结束本次前台任务，处理已暂停，请手动重新开始。");stopNow();}
    @Override public void onTimeout(int startId){onTimeout(startId,0);}
    @Override public void onDestroy(){Session session;synchronized(WorkService.class){if(instance==this)instance=null;session=active;}if(session!=null&&session.token==instanceToken)fail(session,"任务前台服务已停止，本次处理已暂停，请手动重新开始。");try{stopForeground(STOP_FOREGROUND_REMOVE);}catch(RuntimeException ignored){}super.onDestroy();}
}
