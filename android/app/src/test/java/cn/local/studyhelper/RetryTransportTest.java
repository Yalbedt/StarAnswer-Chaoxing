package cn.local.studyhelper;

import org.junit.Test;
import static org.junit.Assert.*;
import java.io.IOException;
import java.util.*;

public class RetryTransportTest {
    static Map<String,String> headers(){return Collections.singletonMap("Authorization","Bearer synthetic-retry-key");}
    @Test public void transientFailureRetriesSameRequestAndStopsAfterSuccess() throws Exception {
        List<Long> delays=new ArrayList<>();int[] calls={0};RetryTransport retry=new RetryTransport((url,method,headers,body,cancel)->{calls[0]++;assertEquals("https://example.test/v1/messages",url);assertEquals("POST",method);assertEquals("Bearer synthetic-retry-key",headers.get("Authorization"));assertEquals("synthetic-body",body);return new Net.Reply(calls[0]<3?503:200,"{}");},(ms,cancel)->delays.add(ms));
        assertEquals(200,retry.send("https://example.test/v1/messages","POST",headers(),"synthetic-body",new Net.Cancel()).status);assertEquals(3,calls[0]);assertEquals(Arrays.asList(2000L,4000L),delays);
    }
    @Test public void rateLimitAndGatewayStatusesAreBoundedToThreeAttempts() throws Exception {
        for(int status:new int[]{429,502,503,504}){
            int[] calls={0},waits={0};RetryTransport retry=new RetryTransport((u,m,h,b,c)->{calls[0]++;return new Net.Reply(status,"{}");},(ms,cancel)->waits[0]++);
            assertEquals(status,retry.send("https://example.test","GET",headers(),null,new Net.Cancel()).status);assertEquals(3,calls[0]);assertEquals(2,waits[0]);
        }
    }
    @Test public void authFailuresBadRequestsAndRedirectsAreNeverReplayed() throws Exception {
        for(int status:new int[]{200,302,400,401,403,404,422,500}){
            int[] calls={0};RetryTransport retry=new RetryTransport((u,m,h,b,c)->{calls[0]++;return new Net.Reply(status,"{}");},(ms,cancel)->fail("Must not wait"));
            assertEquals(status,retry.send("https://example.test","POST",headers(),"{}",new Net.Cancel()).status);assertEquals(1,calls[0]);
        }
    }
    @Test public void uncertainNetworkFailuresAreNotReplayed() throws Exception {
        int[] calls={0};RetryTransport retry=new RetryTransport((u,m,h,b,c)->{calls[0]++;throw new IOException("synthetic connection failure");},(ms,cancel)->fail("Must not wait"));
        try{retry.send("https://example.test","POST",headers(),"{}",new Net.Cancel());fail();}catch(IOException expected){}assertEquals(1,calls[0]);
    }
    @Test public void cancellationBeforeDuringWaitAndAfterReplyStopsRetry() throws Exception {
        int[] calls={0};RetryTransport retry=new RetryTransport((u,m,h,b,c)->{calls[0]++;return new Net.Reply(503,"{}");},(ms,cancel)->cancel.cancel());
        Net.Cancel stopped=new Net.Cancel();stopped.cancel();try{retry.send("https://example.test","POST",headers(),"{}",stopped);fail();}catch(IOException expected){}assertEquals(0,calls[0]);
        try{retry.send("https://example.test","POST",headers(),"{}",new Net.Cancel());fail();}catch(IOException expected){}assertEquals(1,calls[0]);
        RetryTransport cancelledReply=new RetryTransport((u,m,h,b,c)->{c.cancel();return new Net.Reply(200,"{}");},(ms,c)->fail("Must not wait"));try{cancelledReply.send("https://example.test","POST",headers(),"{}",new Net.Cancel());fail();}catch(IOException expected){}
    }
    @Test public void realBackoffWaitRespondsPromptlyToCancellation() throws Exception {
        Net.Cancel cancel=new Net.Cancel();int[] calls={0};Thread stopper=new Thread(()->{try{Thread.sleep(100);}catch(InterruptedException ignored){}cancel.cancel();});
        RetryTransport retry=new RetryTransport((u,m,h,b,c)->{calls[0]++;return new Net.Reply(429,"{}");});long began=System.nanoTime();stopper.start();
        try{retry.send("https://example.test","POST",headers(),"{}",cancel);fail();}catch(IOException expected){}finally{stopper.join(2000);}
        assertEquals(1,calls[0]);assertTrue((System.nanoTime()-began)/1000000<1500);
    }
}
