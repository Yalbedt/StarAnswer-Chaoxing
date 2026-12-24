package cn.local.studyhelper;

import org.json.*;
import org.junit.Test;
import static org.junit.Assert.*;
import java.util.*;

public class BatchModelTest {
    private static Net.Reply geminiReply(String reason, String letter, boolean blocked) throws Exception {
        JSONObject part = new JSONObject().put("text", new JSONObject().put("answer",letter).toString());
        JSONObject candidate = new JSONObject().put("finishReason",reason)
                .put("safetyRatings", new JSONArray().put(new JSONObject().put("blocked",blocked)))
                .put("content",new JSONObject().put("parts",new JSONArray().put(part)));
        return new Net.Reply(200,new JSONObject().put("candidates",new JSONArray().put(candidate)).toString());
    }
    @Test public void onlyCompleteRetryCanBecomeAnAnswer() throws Exception {
        List<String> bodies = new ArrayList<>();
        int[] retries = {0};
        ModelClient client = new ModelClient((u,m,h,b,c)->{
            bodies.add(b);
            return bodies.size()==1 ? geminiReply("MAX_TOKENS","A",false) : geminiReply("STOP","B",false);
        });
        assertEquals("B", client.solve(settings("gemini"),pair().get(0),null,new Net.Cancel(),()->retries[0]++));
        assertEquals(1,retries[0]);
        assertEquals(2,bodies.size());
        assertEquals(bodies.get(0),bodies.get(1));
    }
    @Test public void repeatedTruncationStopsAndSingleSearchDoesNotRetry() throws Exception {
        int[] calls = {0};
        ModelClient client = new ModelClient((u,m,h,b,c)->{calls[0]++;return geminiReply("MAX_TOKENS","A",false);});
        rejects(()->client.solve(settings("gemini"),pair().get(0),null,new Net.Cancel(),()->{}));
        assertEquals(2,calls[0]);
        rejects(()->client.solve(settings("gemini"),pair().get(0),new Net.Cancel()));
        assertEquals(3,calls[0]);
    }
    @Test public void blockedOrUnknownFinishNeverRetries() throws Exception {
        for (Net.Reply reply : Arrays.asList(geminiReply("SAFETY","C",false),geminiReply("OTHER","A",false),
                geminiReply("MAX_TOKENS","A",true),geminiReply("STOP","A",true),
                new Net.Reply(200,new JSONObject().put("promptFeedback",new JSONObject().put("blockReason","SAFETY")).toString()))) {
            int[] calls = {0};
            ModelClient client = new ModelClient((u,m,h,b,c)->{calls[0]++;return reply;});
            rejects(()->client.solve(settings("gemini"),pair().get(0),null,new Net.Cancel(),()->fail("blocked retry")));
            assertEquals(1,calls[0]);
        }
    }
    @Test public void cancelledTruncationDoesNotSendSecondRequest() throws Exception {
        Net.Cancel cancel = new Net.Cancel();
        int[] calls = {0};
        ModelClient client = new ModelClient((u,m,h,b,c)->{calls[0]++;return geminiReply("MAX_TOKENS","A",false);});
        rejects(()->client.solve(settings("gemini"),pair().get(0),null,cancel,cancel::cancel));
        assertEquals(1,calls[0]);
    }
    interface Checked {void run() throws Exception;}
    static void rejects(Checked code) throws Exception {try{code.run();fail("Expected rejection");}catch(AssertionError error){throw error;}catch(Exception expected){}}
    static Question q(String title){return new Question(title,"单选题",Arrays.asList("候选甲","候选乙","候选丙"),0);}
    static List<Question> pair(){return Arrays.asList(q("测试问题一。"),q("测试问题二。"));}
    static JSONObject settings(String format) throws Exception {return new JSONObject().put("base","https://example.test/v1").put("format",format).put("model","test-model").put("key","synthetic-batch-key").put("maxTokens",1000);}
    static JSONObject item(Question question,String answer) throws Exception {return new JSONObject().put("id",BatchAnswers.id(question)).put("answer",answer);}
    static String result(JSONObject... items) throws Exception {JSONArray array=new JSONArray();for(JSONObject item:items)array.put(item);return new JSONObject().put("answers",array).toString();}
    static String input(String format,JSONObject body) throws Exception {
        if("chat".equals(format))return body.getJSONArray("messages").getJSONObject(1).getString("content");
        if("responses".equals(format))return body.getJSONArray("input").getJSONObject(0).getString("content");
        if("anthropic".equals(format))return body.getJSONArray("messages").getJSONObject(0).getString("content");
        return body.getJSONArray("contents").getJSONObject(0).getJSONArray("parts").getJSONObject(0).getString("text");
    }
    static int tokens(String format,JSONObject body) throws Exception {
        if("responses".equals(format))return body.getInt("max_output_tokens");
        if("gemini".equals(format))return body.getJSONObject("generationConfig").getInt("maxOutputTokens");
        return body.getInt("max_tokens");
    }
    static String response(String format,String text,boolean completed) throws Exception {
        if("chat".equals(format))return new JSONObject().put("choices",new JSONArray().put(new JSONObject().put("finish_reason",completed?"stop":"length").put("message",new JSONObject().put("content",text)))).toString();
        if("responses".equals(format))return new JSONObject().put("status",completed?"completed":"incomplete").put("output",new JSONArray().put(new JSONObject().put("type","message").put("content",new JSONArray().put(new JSONObject().put("type","output_text").put("text",text))))).toString();
        if("anthropic".equals(format))return new JSONObject().put("stop_reason",completed?"end_turn":"max_tokens").put("content",new JSONArray().put(new JSONObject().put("type","text").put("text",text))).toString();
        return new JSONObject().put("candidates",new JSONArray().put(new JSONObject().put("finishReason",completed?"STOP":"MAX_TOKENS").put("content",new JSONObject().put("parts",new JSONArray().put(new JSONObject().put("text",text)))))).toString();
    }
    @Test public void everyApiProtocolCombinesQuestionsAndPreservesSingleLimit() throws Exception {
        List<Question> questions=pair();
        for(String format:Arrays.asList("chat","responses","anthropic","gemini")){
            JSONObject profile=settings(format);ModelClient.Request batch=ModelClient.buildBatch(profile,questions);JSONObject body=new JSONObject(batch.body);
            JSONArray sent=new JSONObject(input(format,body)).getJSONArray("questions");assertEquals(2,sent.length());
            assertEquals(BatchAnswers.id(questions.get(0)),sent.getJSONObject(0).getString("id"));assertEquals(questions.get(1).title,sent.getJSONObject(1).getString("title"));
            assertEquals(1000,tokens(format,body));assertEquals(1000,tokens(format,new JSONObject(ModelClient.build(profile,questions.get(0)).body)));assertEquals(1000,profile.getInt("maxTokens"));
            assertFalse(batch.url.contains("synthetic-batch-key"));assertFalse(batch.body.contains("synthetic-batch-key"));assertTrue(batch.headers.values().stream().anyMatch(value->value.contains("synthetic-batch-key")));
        }
    }
    @Test public void outOfOrderAndMissingRepliesNeverShiftAnswers() throws Exception {
        List<Question> questions=Arrays.asList(q("第一题。"),q("第二题。"),q("第三题。"));
        Map<String,String> answers=BatchAnswers.parse(questions,result(item(questions.get(2),"B"),item(questions.get(0),"A")));
        assertEquals("A",answers.get(questions.get(0).snapshot()));assertFalse(answers.containsKey(questions.get(1).snapshot()));assertEquals("B",answers.get(questions.get(2).snapshot()));
    }
    @Test public void shuffledOptionsUseNewIdAndRejectOldLetterMapping() throws Exception {
        Question original=q("相同题干。"),shuffled=new Question(original.title,original.type,Arrays.asList("候选丙","候选甲","候选乙"),0);
        assertEquals(original.identity(),shuffled.identity());assertNotEquals(BatchAnswers.id(original),BatchAnswers.id(shuffled));
        rejects(()->BatchAnswers.parse(Collections.singletonList(shuffled),result(item(original,"A"))));
        assertEquals("B",BatchAnswers.parse(Collections.singletonList(shuffled),result(item(shuffled,"B"))).get(shuffled.snapshot()));
    }
    @Test public void missingDuplicateAndUnknownIdsRejectEntireEnvelope() throws Exception {
        List<Question> questions=pair();
        rejects(()->BatchAnswers.parse(questions,result(item(questions.get(0),"A"),item(questions.get(0),"B"))));
        rejects(()->BatchAnswers.parse(questions,result(item(questions.get(0),"A"),new JSONObject().put("id","q_unrelated").put("answer","B"))));
        rejects(()->BatchAnswers.parse(questions,result(new JSONObject().put("answer","A"))));
        rejects(()->BatchAnswers.parse(questions,"{\"answers\":[\"A\"]}"));
    }
    @Test public void emptyOrInvalidAnswerLeavesOnlyItsOwnQuestionUnanswered() throws Exception {
        List<Question> questions=Arrays.asList(q("第一题。"),q("第二题。"),q("第三题。"),q("第四题。"));
        Map<String,String> answers=BatchAnswers.parse(questions,result(item(questions.get(0),""),item(questions.get(1),"AB"),item(questions.get(2),"D"),item(questions.get(3),"C")));
        assertEquals(1,answers.size());assertEquals("C",answers.get(questions.get(3).snapshot()));
    }
    @Test public void incompleteJsonAndTrailingCommentaryAreRejected() throws Exception {
        List<Question> questions=pair();String complete=result(item(questions.get(0),"A"));
        rejects(()->BatchAnswers.parse(questions,complete.substring(0,complete.length()-2)));
        rejects(()->BatchAnswers.parse(questions,complete+" 说明文字"));
        rejects(()->BatchAnswers.parse(questions,"{\"answer\":\"A\"}"));
        assertEquals("A",BatchAnswers.parse(questions,"```json\n"+complete+"\n```").get(questions.get(0).snapshot()));
    }
    @Test public void allApiPathsUseOneInferenceAndRejectTruncation() throws Exception {
        List<Question> questions=pair();String text=result(item(questions.get(0),"B"),item(questions.get(1),"C"));
        for(String format:Arrays.asList("chat","responses","anthropic","gemini")){
            int[] calls={0};ModelClient client=new ModelClient((url,method,headers,body,cancel)->{calls[0]++;assertEquals("POST",method);assertEquals(2,new JSONObject(input(format,new JSONObject(body))).getJSONArray("questions").length());return new Net.Reply(200,response(format,text,true));});
            assertEquals(2,client.solveBatch(settings(format),questions,new Net.Cancel()).size());assertEquals(1,calls[0]);
            ModelClient truncated=new ModelClient((url,method,headers,body,cancel)->new Net.Reply(200,response(format,text,false)));
            rejects(()->truncated.solveBatch(settings(format),questions,new Net.Cancel()));
        }
    }
    @Test public void invalidBatchSizeDuplicatesAndCancellationNeverSend() throws Exception {
        List<Question> many=new ArrayList<>();for(int i=0;i<9;i++)many.add(q("题目"+i));
        ModelClient client=new ModelClient((url,method,headers,body,cancel)->{fail("Must not send invalid or cancelled request");return null;});
        rejects(()->client.solveBatch(settings("chat"),many,new Net.Cancel()));
        rejects(()->client.solveBatch(settings("chat"),Collections.emptyList(),new Net.Cancel()));
        Question same=q("相同题目。");rejects(()->client.solveBatch(settings("chat"),Arrays.asList(same,same),new Net.Cancel()));
        Net.Cancel cancelled=new Net.Cancel();cancelled.cancel();rejects(()->client.solveBatch(settings("chat"),pair(),cancelled));
    }
    @Test public void cancellationAfterReplyDoesNotExposeResults() throws Exception {
        List<Question> questions=pair();ModelClient client=new ModelClient((url,method,headers,body,cancel)->{cancel.cancel();return new Net.Reply(200,response("chat",result(item(questions.get(0),"A")),true));});
        rejects(()->client.solveBatch(settings("chat"),questions,new Net.Cancel()));
    }
    static class Memory implements SettingsStore {
        JSONObject data;Memory() throws Exception {data=new JSONObject().put("accounts",new JSONArray().put(new JSONObject().put("id","test-account").put("accessToken","synthetic-access-token").put("expiresAt",System.currentTimeMillis()+3600000).put("scope","resource.invoke chatgpt.tokens.use.direct")));}
        public JSONObject read() throws Exception{return new JSONObject(data.toString());}
        public void change(Editor editor) throws Exception{JSONObject copy=read();editor.edit(copy);data=copy;}
    }
    static String sse(String type,JSONObject payload) throws Exception{return "data: "+payload.put("type",type)+"\n\n";}
    @Test public void subscriptionCombinesAndMatchesAnswersThroughCompletedStream() throws Exception {
        List<Question> questions=pair();int[] posts={0},gets={0};Memory memory=new Memory();
        ChatGptAuth auth=new ChatGptAuth(memory,(url,method,headers,body,cancel)->{
            if(url.endsWith("/models")){gets[0]++;return new Net.Reply(200,"{\"models\":[{\"slug\":\"test-model\",\"visibility\":\"list\"}]}");}
            posts[0]++;assertTrue(url.endsWith("/responses"));JSONObject request=new JSONObject(body);assertEquals(2000,request.getInt("max_output_tokens"));assertFalse(request.getBoolean("store"));assertTrue(request.getBoolean("stream"));assertEquals(2,new JSONObject(request.getJSONArray("input").getJSONObject(0).getString("content")).getJSONArray("questions").length());assertFalse(body.contains("synthetic-access-token"));
            String text=result(item(questions.get(1),"C"),item(questions.get(0),"B"));return new Net.Reply(200,sse("response.output_text.delta",new JSONObject().put("delta",text))+sse("response.completed",new JSONObject().put("response",new JSONObject().put("status","completed"))));
        });
        Map<String,String> answers=auth.solveBatch("test-account","test-model",questions,new Net.Cancel());assertEquals("B",answers.get(questions.get(0).snapshot()));assertEquals("C",answers.get(questions.get(1).snapshot()));assertEquals(1,gets[0]);assertEquals(1,posts[0]);assertFalse(memory.read().has("lastAnswer"));
    }
    @Test public void subscriptionBatchNeverAcceptsDeltaWithoutCompletion() throws Exception {
        List<Question> questions=pair();ChatGptAuth auth=new ChatGptAuth(new Memory(),(url,method,headers,body,cancel)->{
            if(url.endsWith("/models"))return new Net.Reply(200,"{\"models\":[{\"slug\":\"test-model\",\"visibility\":\"list\"}]}");
            return new Net.Reply(200,sse("response.output_text.delta",new JSONObject().put("delta",result(item(questions.get(0),"A")))));
        });
        rejects(()->auth.solveBatch("test-account","test-model",questions,new Net.Cancel()));
    }
    @Test public void outputBudgetIsBoundedAndInvalidConfigurationRejected() throws Exception {
        assertEquals(2000,BatchAnswers.outputTokens(1000,pair()));assertEquals(32768,BatchAnswers.outputTokens(32768,pair()));
        rejects(()->BatchAnswers.outputTokens(127,pair()));rejects(()->BatchAnswers.outputTokens(32769,pair()));
    }
}
