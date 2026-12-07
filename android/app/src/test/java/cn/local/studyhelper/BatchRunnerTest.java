package cn.local.studyhelper;

import org.json.*;
import org.junit.Test;
import static org.junit.Assert.*;
import java.util.*;

public class BatchRunnerTest {
    interface Checked {void run() throws Exception;}
    static void rejects(Checked action) throws Exception {try{action.run();fail("Expected rejection");}catch(AssertionError error){throw error;}catch(Exception expected){}}
    static Question choice(int n){return new Question("测试题目"+n,"单选题",Arrays.asList("甲","乙","丙"),0);}
    static List<Question> choices(int n){List<Question> result=new ArrayList<>();for(int i=0;i<n;i++)result.add(choice(i));return result;}
    static Map<String,String> answers(List<Question> questions,String answer) throws Exception {Map<String,String> result=new LinkedHashMap<>();for(Question q:questions)result.put(q.snapshot(),answer);return result;}
    static JSONObject settings(String format) throws Exception {return new JSONObject().put("base","https://example.test/v1").put("format",format).put("model","test-model").put("key","synthetic-runner-key").put("maxTokens",1000);}
    @Test public void eightChoicesShareOneRequestUnderUnchangedThousandTokenCap() throws Exception {
        int[] batch={0},single={0};List<Map<String,String>> saved=new ArrayList<>();List<Question> questions=choices(8);
        Map<String,String> result=BatchRunner.run(questions,true,1000,false,new Net.Cancel(),(group,cancel)->{batch[0]++;assertEquals(8,group.size());assertEquals(1000,new JSONObject(ModelClient.buildBatch(settings("chat"),group).body).getInt("max_tokens"));return answers(group,"B");},(q,c)->{single[0]++;return "A";},saved::add,null);
        assertEquals(8,result.size());assertEquals(1,batch[0]);assertEquals(0,single[0]);assertEquals(1,saved.size());assertEquals(8,saved.get(0).size());
    }
    @Test public void smallCapSplitsGroupsWithoutIncreasingSavedLimit() throws Exception {
        List<Integer> sizes=new ArrayList<>();int[] singles={0};
        Map<String,String> result=BatchRunner.run(choices(5),true,256,false,new Net.Cancel(),(group,cancel)->{sizes.add(group.size());assertTrue(group.size()<=2);JSONObject settings=settings("responses").put("maxTokens",256);assertEquals(256,new JSONObject(ModelClient.buildBatch(settings,group).body).getInt("max_output_tokens"));return answers(group,"A");},(q,c)->{singles[0]++;return "A";},null,null);
        assertEquals(5,result.size());assertEquals(Arrays.asList(2,2),sizes);assertEquals(1,singles[0]);
    }
    @Test public void subscriptionGroupingDoesNotUseApiCapAndSequentialModeUsesSingles() throws Exception {
        int[] batches={0},singles={0};BatchRunner.BatchFetch fetch=(g,c)->{batches[0]++;return answers(g,"A");};BatchRunner.SingleFetch single=(q,c)->{singles[0]++;return "B";};
        assertEquals(8,BatchRunner.run(choices(8),true,128,true,new Net.Cancel(),fetch,single,null,null).size());assertEquals(1,batches[0]);assertEquals(0,singles[0]);
        assertEquals(3,BatchRunner.run(choices(3),false,1000,false,new Net.Cancel(),fetch,single,null,null).size());assertEquals(1,batches[0]);assertEquals(3,singles[0]);
    }
    @Test public void essaysKeepTheirWholeSingleRequestAndDoNotJoinChoiceBatches() throws Exception {
        Question essay=new Question("请完整解释测试现象。","简答题",Collections.emptyList(),0);List<Question> pending=Arrays.asList(choice(1),essay,choice(2),choice(3));List<String> seen=new ArrayList<>();
        Map<String,String> result=BatchRunner.run(pending,true,1000,false,new Net.Cancel(),(group,cancel)->{assertEquals(2,group.size());for(Question q:group)assertTrue(q.choice());seen.add("batch");return answers(group,"A");},(q,cancel)->{seen.add(q.type);assertEquals(1000,new JSONObject(ModelClient.build(settings("chat"),q).body).getInt("max_tokens"));return q.choice()?"C":"完整解释测试答案。";},null,null);
        assertEquals(4,result.size());assertEquals(Arrays.asList("单选题","简答题","batch"),seen);assertEquals("完整解释测试答案。",result.get(essay.snapshot()));
    }
    @Test public void missingOrInvalidAnswersAreRepairedOnceAfterValidAnswersAreEmitted() throws Exception {
        List<Question> questions=choices(3);List<String> events=new ArrayList<>();Map<String,Integer> singles=new HashMap<>();
        Map<String,String> result=BatchRunner.run(questions,true,1000,false,new Net.Cancel(),(group,cancel)->{Map<String,String> partial=new LinkedHashMap<>();partial.put(questions.get(0).snapshot(),"B");partial.put(questions.get(1).snapshot(),"AB");return partial;},(q,cancel)->{assertEquals("save:1",events.get(0));singles.merge(q.snapshot(),1,Integer::sum);events.add("repair");return "C";},received->events.add("save:"+received.size()),null);
        assertEquals(3,result.size());assertEquals("B",result.get(questions.get(0).snapshot()));assertEquals("C",result.get(questions.get(1).snapshot()));assertEquals(2,singles.size());for(int calls:singles.values())assertEquals(1,calls);assertEquals("save:1",events.get(0));
    }
    @Test public void failedSingleRepairDoesNotReplayAndKeepsOtherCompletedAnswers() throws Exception {
        List<Question> questions=choices(2);int[] single={0};List<Map<String,String>> saved=new ArrayList<>();
        Map<String,String> result=BatchRunner.run(questions,true,1000,false,new Net.Cancel(),(g,c)->Collections.singletonMap(questions.get(0).snapshot(),"A"),(q,c)->{single[0]++;return "";},saved::add,null);
        assertEquals(1,result.size());assertEquals(1,single[0]);assertEquals(1,saved.size());assertTrue(result.containsKey(questions.get(0).snapshot()));
    }
    @Test public void truncatedBatchesSplitInBoundedHalvesThenUseEachSingleOnce() throws Exception {
        int[] batches={0},singles={0};Map<String,Integer> perQuestion=new HashMap<>();
        Map<String,String> result=BatchRunner.run(choices(8),true,1000,false,new Net.Cancel(),(g,c)->{batches[0]++;throw new Exception("回答未完整结束，未填答。");},(q,c)->{singles[0]++;perQuestion.merge(q.snapshot(),1,Integer::sum);return "B";},null,null);
        assertEquals(8,result.size());assertEquals(7,batches[0]);assertEquals(8,singles[0]);for(int calls:perQuestion.values())assertEquals(1,calls);
    }
    @Test public void unknownBatchIdCannotCacheAnyPartOfItsEnvelope() throws Exception {
        List<Question> questions=choices(2);List<String> saved=new ArrayList<>();int[] singles={0};
        Map<String,String> result=BatchRunner.run(questions,true,1000,false,new Net.Cancel(),(g,c)->{Map<String,String> bad=new HashMap<>();bad.put(questions.get(0).snapshot(),"C");bad.put("unrelated-id","A");return bad;},(q,c)->{singles[0]++;return "B";},received->{for(String value:received.values())saved.add(value);},null);
        assertEquals(2,singles[0]);assertEquals(2,result.size());assertEquals(Arrays.asList("B","B"),saved);
    }
    @Test public void authenticationRateLimitAndTransportFailuresDoNotSplitOrRepair() throws Exception {
        for(String message:Arrays.asList("请求失败（HTTP 401）。登录或 API Key 无效。","请求失败（HTTP 403）。没有访问权限。","请求失败（HTTP 429）。服务繁忙。","请求失败（HTTP 503）。","连接超时。")){
            int[] batches={0},singles={0};rejects(()->BatchRunner.run(choices(3),true,1000,false,new Net.Cancel(),(g,c)->{batches[0]++;throw new Exception(message);},(q,c)->{singles[0]++;return "A";},null,null));assertEquals(1,batches[0]);assertEquals(0,singles[0]);
        }
    }
    @Test public void completedBatchIsSavedBeforeLaterAuthenticationFailure() throws Exception {
        int[] batches={0},singles={0};Map<String,String> saved=new HashMap<>();
        rejects(()->BatchRunner.run(choices(4),true,256,false,new Net.Cancel(),(g,c)->{if(++batches[0]==2)throw new Exception("请求失败（HTTP 401）。");return answers(g,"B");},(q,c)->{singles[0]++;return "A";},saved::putAll,null));
        assertEquals(2,saved.size());assertEquals(2,batches[0]);assertEquals(0,singles[0]);
    }
    @Test public void cacheCallbackFailureIsNeverTreatedAsModelFailure() throws Exception {
        int[] batches={0},singles={0},saves={0};
        rejects(()->BatchRunner.run(choices(2),true,1000,false,new Net.Cancel(),(g,c)->{batches[0]++;return answers(g,"B");},(q,c)->{singles[0]++;return "A";},received->{saves[0]++;throw new Exception("批量缓存写入失败");},null));assertEquals(1,batches[0]);assertEquals(0,singles[0]);assertEquals(1,saves[0]);
    }
    @Test public void cancellationAtEveryBoundaryPreventsFurtherRequestsOrCallbacks() throws Exception {
        Net.Cancel before=new Net.Cancel();before.cancel();rejects(()->BatchRunner.run(choices(2),true,1000,false,before,(g,c)->{fail();return null;},(q,c)->{fail();return "A";},null,null));
        int[] saves={0},singles={0};rejects(()->BatchRunner.run(choices(2),true,1000,false,new Net.Cancel(),(g,c)->{c.cancel();return answers(g,"A");},(q,c)->{singles[0]++;return "A";},received->saves[0]++,null));assertEquals(0,saves[0]);assertEquals(0,singles[0]);
        Net.Cancel duringSave=new Net.Cancel();int[] batches={0};rejects(()->BatchRunner.run(choices(4),true,256,false,duringSave,(g,c)->{batches[0]++;return answers(g,"A");},(q,c)->"A",received->duringSave.cancel(),null));assertEquals(1,batches[0]);
    }
    @Test public void duplicateInputsAndInvalidCapsAreRejectedBeforeFetching() throws Exception {
        Question q=choice(1);BatchRunner.BatchFetch batch=(g,c)->{fail();return null;};BatchRunner.SingleFetch single=(question,c)->{fail();return "A";};
        rejects(()->BatchRunner.run(Arrays.asList(q,q),true,1000,false,new Net.Cancel(),batch,single,null,null));rejects(()->BatchRunner.run(choices(2),true,127,false,new Net.Cancel(),batch,single,null,null));
        assertTrue(BatchRunner.run(Collections.emptyList(),true,1000,false,new Net.Cancel(),batch,single,null,null).isEmpty());
    }
    @Test public void returnedAnswersAndCallbackMapsCannotBeMutated() throws Exception {
        Map<String,String> result=BatchRunner.run(choices(2),true,1000,false,new Net.Cancel(),(g,c)->answers(g,"A"),(q,c)->"A",received->{try{received.put("bad","A");fail();}catch(UnsupportedOperationException expected){}},null);
        try{result.clear();fail();}catch(UnsupportedOperationException expected){}
    }
    @Test public void fullEndpointSuffixesProduceOneNormalizedRouteAndNamespace() throws Exception {
        Question q=choice(1);ModelClient client=new ModelClient((u,m,h,b,c)->null);JSONObject root=settings("chat");String canonical=client.namespace(root);
        for(String suffix:Arrays.asList("/chat/completions","/responses","/messages")){JSONObject saved=settings("chat").put("base","https://example.test/v1"+suffix);assertEquals("https://example.test/v1/chat/completions",ModelClient.build(saved,q).url);assertEquals(canonical,client.namespace(saved));}
        JSONObject gemini=settings("gemini").put("base","https://example.test/v1/models/old:generateContent").put("model","models/gemini-test");assertEquals("https://example.test/v1/models/gemini-test:generateContent",ModelClient.build(gemini,q).url);
    }
    @Test public void officialOpenAIReasoningAndModernGptUseCompletionCapOnlyOnOfficialHost() throws Exception {
        for(String model:Arrays.asList("gpt-5","gpt-5-mini","gpt-6.1","o1","o3","o4-mini")){
            JSONObject saved=settings("chat").put("base","https://api.openai.com/v1").put("model",model);JSONObject body=new JSONObject(ModelClient.build(saved,choice(1)).body);assertEquals(1000,body.getInt("max_completion_tokens"));assertFalse(body.has("max_tokens"));
            JSONObject compatible=new JSONObject(ModelClient.build(new JSONObject(saved.toString()).put("base","https://example.test/v1"),choice(1)).body);assertEquals(1000,compatible.getInt("max_tokens"));assertFalse(compatible.has("max_completion_tokens"));
        }
        JSONObject legacy=new JSONObject(ModelClient.build(settings("chat").put("base","https://api.openai.com/v1").put("model","gpt-4.1"),choice(1)).body);assertEquals(1000,legacy.getInt("max_tokens"));
    }
}
