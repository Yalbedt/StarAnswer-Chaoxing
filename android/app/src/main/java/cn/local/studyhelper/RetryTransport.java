package cn.local.studyhelper;

import java.util.*;

/** Retries explicit transient HTTP failures; an uncertain network failure is not replayed. */
public final class RetryTransport implements Net.Transport {
    public interface Waiter {void wait(long milliseconds,Net.Cancel cancel) throws Exception;}
    public static final int MAX_ATTEMPTS=3;
    private final Net.Transport delegate;private final Waiter waiter;
    public RetryTransport(Net.Transport delegate){this(delegate,RetryTransport::pause);}
    public RetryTransport(Net.Transport delegate,Waiter waiter){this.delegate=Objects.requireNonNull(delegate);this.waiter=Objects.requireNonNull(waiter);}
    private static void pause(long milliseconds,Net.Cancel cancel) throws Exception {
        long remaining=milliseconds;
        while(remaining>0){cancel.check();long step=Math.min(100,remaining);try{Thread.sleep(step);}catch(InterruptedException interrupted){Thread.currentThread().interrupt();cancel.check();throw interrupted;}remaining-=step;}
        cancel.check();
    }
    private static boolean transientStatus(int status){return status==429||status==502||status==503||status==504;}
    @Override public Net.Reply send(String url,String method,Map<String,String> headers,String body,Net.Cancel cancel) throws Exception {
        Map<String,String> fixed=Collections.unmodifiableMap(new LinkedHashMap<>(headers));
        for(int attempt=1;attempt<=MAX_ATTEMPTS;attempt++){
            cancel.check();Net.Reply reply=delegate.send(url,method,fixed,body,cancel);cancel.check();
            if(!transientStatus(reply.status)||attempt==MAX_ATTEMPTS)return reply;
            waiter.wait(2000L<<(attempt-1),cancel);cancel.check();
        }
        throw new IllegalStateException("Retry limit exceeded");
    }
}
