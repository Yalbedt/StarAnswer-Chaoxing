package cn.local.studyhelper;

import org.json.*;
import org.junit.Test;
import static org.junit.Assert.*;
import java.util.*;
import java.net.URI;

public class ApiConnectionTest {
    interface Checked {void run() throws Exception;}
    static void rejects(Checked action) throws Exception {try{action.run();fail("Expected rejection");}catch(AssertionError error){throw error;}catch(Exception expected){}}
    static JSONObject settings(String format) throws Exception {return new JSONObject().put("base","https://example.test/v1").put("format",format).put("key","synthetic-connection-key").put("model","test-model").put("maxTokens",1000);}
    static String data(String... ids) throws Exception {JSONArray rows=new JSONArray();for(String id:ids)rows.put(new JSONObject().put("id",id));return new JSONObject().put("data",rows).toString();}
    @Test public void chatAndResponsesDiscoverWithoutModelAndKeepKeyOutOfUrl() throws Exception {
        for(String format:Arrays.asList("chat","responses")){
            JSONObject saved=settings(format);saved.remove("model");String before=saved.toString();int[] calls={0};
            ApiConnection api=new ApiConnection((url,method,headers,body,cancel)->{calls[0]++;assertEquals("https://example.test/v1/models",url);assertEquals("GET",method);assertNull(body);assertEquals("Bearer synthetic-connection-key",headers.get("Authorization"));assertFalse(url.contains("synthetic-connection-key"));return new Net.Reply(200,data("model-z","model-a","model-z","<script>"));});
            JSONArray models=api.list(saved,new Net.Cancel());assertEquals(1,calls[0]);assertEquals(2,models.length());assertEquals("model-a",models.getJSONObject(0).getString("id"));assertEquals(before,saved.toString());
        }
    }
    @Test public void fullInferenceEndpointIsNormalizedOnlyWithinSameOrigin() throws Exception {
        for(String suffix:Arrays.asList("/chat/completions","/responses","/messages")){
            JSONObject saved=settings("chat").put("base","https://example.test/v1"+suffix);
            ApiConnection api=new ApiConnection((url,method,headers,body,cancel)->{assertEquals("https://example.test/v1/models",url);assertEquals("example.test",new URI(url).getHost());return new Net.Reply(200,data("test-model"));});assertEquals(1,api.list(saved,new Net.Cancel()).length());
        }
    }
    @Test public void anthropicUsesVersionAndItsOwnBoundedCursor() throws Exception {
        int[] calls={0};ApiConnection api=new ApiConnection((url,method,headers,body,cancel)->{assertEquals("synthetic-connection-key",headers.get("x-api-key"));assertEquals("2023-06-01",headers.get("anthropic-version"));assertFalse(headers.containsKey("Authorization"));
            if(++calls[0]==1){assertEquals("https://example.test/v1/models?limit=100",url);return new Net.Reply(200,new JSONObject(data("claude-a")).put("has_more",true).put("last_id","claude-a").toString());}
            assertEquals("https://example.test/v1/models?limit=100&after_id=claude-a",url);return new Net.Reply(200,data("claude-b"));});
        JSONArray models=api.list(settings("anthropic"),new Net.Cancel());assertEquals(2,calls[0]);assertEquals(2,models.length());
    }
    @Test public void geminiFiltersUnsupportedGenerationAndEscapesPageToken() throws Exception {
        int[] calls={0};ApiConnection api=new ApiConnection((url,method,headers,body,cancel)->{assertEquals("synthetic-connection-key",headers.get("x-goog-api-key"));assertFalse(headers.containsKey("Authorization"));assertFalse(url.contains("synthetic-connection-key"));
            if(++calls[0]==1){JSONArray models=new JSONArray().put(new JSONObject().put("name","models/gemini-test").put("displayName","Test Gemini").put("supportedGenerationMethods",new JSONArray().put("generateContent"))).put(new JSONObject().put("name","models/embedding-test").put("supportedGenerationMethods",new JSONArray().put("embedContent")));return new Net.Reply(200,new JSONObject().put("models",models).put("nextPageToken","a +&next=https://elsewhere.test").toString());}
            assertTrue(url.startsWith("https://example.test/v1/models?pageSize=100&pageToken="));assertFalse(url.contains("&next="));return new Net.Reply(200,new JSONObject().put("models",new JSONArray().put(new JSONObject().put("name","models/gemini-other"))).toString());});
        JSONArray models=api.list(settings("gemini"),new Net.Cancel());assertEquals(2,calls[0]);assertEquals(2,models.length());assertEquals("gemini-other",models.getJSONObject(0).getString("id"));assertEquals("Test Gemini",models.getJSONObject(1).getString("name"));
    }
    @Test public void repeatingOrSecretPaginationTokensAreRejected() throws Exception {
        for(String cursor:Arrays.asList("same-cursor","synthetic-connection-key")){
            int[] calls={0};ApiConnection api=new ApiConnection((url,method,headers,body,cancel)->{calls[0]++;return new Net.Reply(200,new JSONObject().put("models",new JSONArray().put(new JSONObject().put("name","models/gemini-test"))).put("nextPageToken",cursor).toString());});
            rejects(()->api.list(settings("gemini"),new Net.Cancel()));assertTrue(calls[0]<=2);
        }
    }
    @Test public void modelListingIsBoundedAndInvalidRowsAreExcluded() throws Exception {
        int[] calls={0};ApiConnection api=new ApiConnection((url,method,headers,body,cancel)->{calls[0]++;JSONArray models=new JSONArray();for(int i=0;i<600;i++)models.put(new JSONObject().put("id","model-"+i));return new Net.Reply(200,new JSONObject().put("data",models).toString());});
        assertEquals(500,api.list(settings("chat"),new Net.Cancel()).length());assertEquals(1,calls[0]);
        ApiConnection empty=new ApiConnection((u,m,h,b,c)->new Net.Reply(200,data("bad model","<html>","synthetic-connection-key")));rejects(()->empty.list(settings("chat"),new Net.Cancel()));
    }
    @Test public void malformedEmptyOrUnsupportedListKeepsSavedConfigurationUntouched() throws Exception {
        for(String response:Arrays.asList("{}","{\"data\":{}}","{\"data\":[]}")){
            JSONObject saved=settings("chat");String before=saved.toString();ApiConnection api=new ApiConnection((u,m,h,b,c)->new Net.Reply(200,response));rejects(()->api.list(saved,new Net.Cancel()));assertEquals(before,saved.toString());
        }
        ApiConnection missingCursor=new ApiConnection((u,m,h,b,c)->new Net.Reply(200,new JSONObject(data("claude-test")).put("has_more",true).toString()));rejects(()->missingCursor.list(settings("anthropic"),new Net.Cancel()));
    }
    @Test public void errorsDoNotExposeKeyOrBearerToken() throws Exception {
        ApiConnection api=new ApiConnection((u,m,h,b,c)->{throw new Exception("synthetic-connection-key Bearer another-sensitive-token");});
        try{api.list(settings("chat"),new Net.Cancel());fail();}catch(Exception error){assertFalse(error.getMessage().contains("synthetic-connection-key"));assertFalse(error.getMessage().contains("another-sensitive-token"));}
    }
    @Test public void invalidSavedKeyUrlAndCancellationNeverSend() throws Exception {
        ApiConnection api=new ApiConnection((u,m,h,b,c)->{fail("Must not send");return null;});
        for(String url:Arrays.asList("http://example.test/v1","https://u@example.test/v1","https://example.test/v1?key=anything","https://example.test/synthetic-connection-key"))rejects(()->api.list(settings("chat").put("base",url),new Net.Cancel()));
        rejects(()->api.list(settings("chat").put("key","key\nextra"),new Net.Cancel()));Net.Cancel stopped=new Net.Cancel();stopped.cancel();rejects(()->api.list(settings("chat"),stopped));
    }
    @Test public void testProbeUsesSyntheticQuestionAndRequiresCompleteReplyForEveryProtocol() throws Exception {
        for(String format:Arrays.asList("chat","responses","anthropic","gemini")){
            JSONObject saved=settings(format).put("maxTokens",2200);String before=saved.toString();int[] calls={0};ApiConnection api=new ApiConnection((url,method,headers,body,cancel)->{calls[0]++;assertEquals("POST",method);assertTrue(body.contains("连接测试"));assertEquals(2200,BatchModelTest.tokens(format,new JSONObject(body)));assertFalse(body.contains("synthetic-connection-key"));return new Net.Reply(200,BatchModelTest.response(format,"{\"answer\":\"A\"}",true));});
            assertTrue(api.test(saved,new Net.Cancel()).contains("连接正常"));assertEquals(1,calls[0]);assertEquals(before,saved.toString());
            ApiConnection incomplete=new ApiConnection((u,m,h,b,c)->new Net.Reply(200,BatchModelTest.response(format,"{\"answer\":\"A\"}",false)));rejects(()->incomplete.test(saved,new Net.Cancel()));
        }
    }
    @Test public void cancellationAfterModelListOrProbeReplyDoesNotExposeSuccess() throws Exception {
        ApiConnection api=new ApiConnection((url,method,headers,body,cancel)->{cancel.cancel();return new Net.Reply(200,data("test-model"));});rejects(()->api.list(settings("chat"),new Net.Cancel()));
        ApiConnection probe=new ApiConnection((url,method,headers,body,cancel)->{cancel.cancel();return new Net.Reply(200,BatchModelTest.response("chat","{\"answer\":\"A\"}",true));});rejects(()->probe.test(settings("chat"),new Net.Cancel()));
    }
}
