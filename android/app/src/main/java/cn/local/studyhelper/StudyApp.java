package cn.local.studyhelper;

import android.app.Application;
import java.util.concurrent.*;

public final class StudyApp extends Application {
    public volatile java.util.List<Question> previewQuestions=java.util.Collections.emptyList();
    public SecureStore store;public AnswerCache cache;public ChatGptAuth chatgpt;public String startupError;
    public final ExecutorService worker=Executors.newSingleThreadExecutor();
    @Override public void onCreate(){super.onCreate();Thread.UncaughtExceptionHandler previous=Thread.getDefaultUncaughtExceptionHandler();Thread.setDefaultUncaughtExceptionHandler((thread,error)->{ServiceHealth.failure(this,error);if(previous!=null)previous.uncaughtException(thread,error);});try{store=new SecureStore(this);cache=new AnswerCache(store);chatgpt=new ChatGptAuth(store,new RetryTransport(Net.HTTP));}catch(Exception e){ServiceHealth.failure(this,e);startupError="无法读取本机加密设置。请保留应用并联系开发者，避免卸载后丢失配置。";}}
}
