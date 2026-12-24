package cn.local.studyhelper;

import org.json.*;
import org.junit.Test;
import static org.junit.Assert.*;
import java.util.*;

public class CorrectionLibraryTest {
    static class Memory implements SettingsStore {
        JSONObject data=new JSONObject();int changes;
        public synchronized JSONObject read() throws Exception{return new JSONObject(data.toString());}
        public synchronized void change(Editor editor) throws Exception {JSONObject next=read();editor.edit(next);data=next;changes++;}
    }
    interface Checked {void run() throws Exception;}
    static void rejects(Checked code) throws Exception {try{code.run();fail("Expected rejection");}catch(AssertionError error){throw error;}catch(Exception expected){}}
    static Question q(String title){return new Question(title,"单选题",Arrays.asList("候选甲","候选乙","候选丙"),0);}
    static Question multi(){return new Question("选择全部符合条件的项目。","多选题",Arrays.asList("候选甲","候选乙","候选丙"),0);}
    static PublishedAnswers.Block block(Question q,PublishedAnswers.Field... fields){return new PublishedAnswers.Block(q,Arrays.asList(fields),7,false);}
    static PublishedAnswers.Field visible(String value){return new PublishedAnswers.Field(value,true);}
    static List<String> selected(JSONObject entry) throws Exception {List<String> values=new ArrayList<>();JSONArray array=entry.getJSONArray("selected");for(int i=0;i<array.length();i++)values.add(array.getString(i));return values;}
    @Test public void restoreAcrossImportBoundaryAndCacheHitsPreserveRecordsAndUndo() throws Exception {
        Memory source=new Memory();
        CorrectionLibrary library=new CorrectionLibrary(source);
        for(int batch=0;batch<2;batch++){
            JSONArray records=new JSONArray();
            for(int i=0;i<600;i++) records.put(new JSONObject().put("source","model").put("answer","A")
                .put("question",q("测试题"+(batch*600+i)).json()));
            String input=new JSONObject().put("schema","studyhelper.answer-library").put("version",1).put("records",records).toString();
            assertEquals(600,library.importJson(input,"api").imported);
        }
        Memory restored=new Memory();
        CorrectionLibrary fresh=new CorrectionLibrary(restored);
        assertEquals(1200,fresh.importJson(library.exportJson(),"api").imported);
        AnswerCache cache=new AnswerCache(restored);
        JSONObject snapshot=restored.read();
        int changes=restored.changes;
        for(int i=0;i<1200;i++)assertEquals("A",AnswerCache.fromSnapshot(snapshot,q("测试题"+i),"api"));
        assertEquals(changes,restored.changes);
        assertTrue(fresh.canUndo());
        cache.putAndRecordLast(q("测试题0"),"api","A");
        assertEquals(1200,fresh.stats().getInt("modelCount"));
        assertTrue(fresh.canUndo());
        cache.put(q("新题"),"api","B",false);
        assertEquals(1201,fresh.stats().getInt("modelCount"));
        assertFalse(fresh.canUndo());
    }
    @Test public void scanUsesOnlyUniqueVisibleExplicitCorrectAnswer() throws Exception {
        Question question=q("可见答案字段测试。");PublishedAnswers.Scan scan=PublishedAnswers.scan(Collections.singletonList(block(question,visible("我的答案：A"),visible("答案解析：这里的 B 只是解释。"),new PublishedAnswers.Field("正确答案：C",false),visible("正确答案：B"))));
        assertEquals(1,scan.total);assertEquals(1,scan.items.size());assertTrue(scan.skipped.isEmpty());assertEquals("B",scan.items.get(0).answer);assertEquals("A",scan.items.get(0).mine);assertTrue(scan.items.get(0).mineKnown);
    }
    @Test public void scanSupportsSeparateLabelValueAndJudgmentMeaning() throws Exception {
        Question judgment=new Question("判断测试陈述。","判断题",Arrays.asList("错误","正确"),0);
        PublishedAnswers.Scan scan=PublishedAnswers.scan(Arrays.asList(block(q("标签分离测试。"),visible("正确答案："),visible("C")),block(judgment,visible("正确答案：正确"),visible("我的答案："))));
        assertEquals(2,scan.items.size());assertEquals("C",scan.items.get(0).answer);assertFalse(scan.items.get(0).mineKnown);assertEquals("B",scan.items.get(1).answer);assertTrue(scan.items.get(1).mineKnown);assertEquals("",scan.items.get(1).mine);
    }
    @Test public void scanRejectsAnalysisDuplicatesImagesAndUnadaptedReviewTypes() throws Exception {
        Question question=q("不能猜答案的测试。"),essay=new Question("解释测试原因。","简答题",Collections.emptyList(),0);
        List<PublishedAnswers.Block> blocks=Arrays.asList(block(question,visible("我的答案：A"),visible("参考答案：B"),visible("答案解析：正确答案为 C")),block(question,visible("正确答案：A"),visible("正确答案：A")),new PublishedAnswers.Block(question,Collections.singletonList(visible("正确答案：A")),3,true),block(essay,visible("正确答案：完整说明。")),block(question,visible("正确答案：D")));
        PublishedAnswers.Scan scan=PublishedAnswers.scan(blocks);assertEquals(5,scan.total);assertTrue(scan.items.isEmpty());assertEquals(5,scan.skipped.size());
    }
    @Test public void manualCorrectionReconcilesActualCachesAndRemapsByText() throws Exception {
        Memory store=new Memory();AnswerCache cache=new AnswerCache(store);Question original=multi(),shuffled=new Question(original.title,original.type,Arrays.asList("候选丙","候选甲","候选乙"),0);
        cache.put(original,"one","A",false);cache.put(original,"two","B",false);store.change(root->root.put("lastQuestion",original.json()).put("lastNamespace","one").put("lastAnswer","A"));
        CorrectionLibrary library=new CorrectionLibrary(store);CorrectionLibrary.Result result=library.save(shuffled,"one","AC","manual");
        assertEquals(1,result.imported);assertEquals(2,result.cacheChanged);assertEquals("BC",cache.get(original,"two"));assertEquals("AC",cache.get(shuffled,"one"));assertEquals("BC",store.read().getString("lastAnswer"));
        JSONObject entries=store.read().getJSONObject("answers");for(String scope:Arrays.asList("one","two"))assertEquals("BC",original.remap(selected(entries.getJSONObject(scope+":"+original.identity()))));
        assertEquals("manual",library.list().get(0).source);assertEquals(1,library.list().size());
    }
    @Test public void publishedImportIsIdempotentAndRetainsRealReviewMetadata() throws Exception {
        Memory store=new Memory();Question question=q("公布答案导入测试。");CorrectionLibrary library=new CorrectionLibrary(store);List<PublishedAnswers.Item> items=Collections.singletonList(new PublishedAnswers.Item(question,"B","A",12));
        CorrectionLibrary.Result first=library.importPublished(items,"current");assertEquals(1,first.imported);assertEquals(1,first.cacheChanged);String after=store.read().toString();
        CorrectionLibrary.Result second=library.importPublished(items,"current");assertEquals(0,second.imported);assertEquals(1,second.unchanged);assertEquals(0,second.cacheChanged);assertEquals(after,store.read().toString());
        CorrectionLibrary.Record record=library.list().get(0);assertEquals("platform",record.source);assertTrue(record.mineKnown);assertTrue(record.mismatched);assertEquals(12,record.reviewIndex);assertEquals("A",record.mine);
    }
    @Test public void equalAnswerRefreshesPlatformAndManualProvenance() throws Exception {
        Memory store=new Memory();Question question=q("来源更新测试。");CorrectionLibrary library=new CorrectionLibrary(store);library.save(question,"current","A","manual");long at=library.list().get(0).at;
        CorrectionLibrary.Result imported=library.importPublished(Collections.singletonList(new PublishedAnswers.Item(question,"A","B",2)),"current");assertEquals(1,imported.unchanged);CorrectionLibrary.Record platform=library.list().get(0);assertEquals("platform",platform.source);assertEquals(at,platform.at);assertTrue(platform.mismatched);
        library.save(question,"current","A","manual");CorrectionLibrary.Record manual=library.list().get(0);assertEquals("manual",manual.source);assertFalse(manual.mineKnown);assertFalse(manual.mismatched);
    }
    @Test public void conflictingOrInvalidImportDoesNotWriteAnyEntry() throws Exception {
        Memory store=new Memory();Question question=q("冲突测试。");CorrectionLibrary library=new CorrectionLibrary(store);String before=store.read().toString();
        rejects(()->library.importPublished(Arrays.asList(new PublishedAnswers.Item(question,"A",null,1),new PublishedAnswers.Item(question,"B",null,2)),"current"));assertEquals(before,store.read().toString());assertEquals(0,store.changes);
        Question essay=new Question("尚未适配的详情页题型。","简答题",Collections.emptyList(),0);rejects(()->library.importPublished(Collections.singletonList(new PublishedAnswers.Item(essay,"测试说明。",null,1)),"current"));assertEquals(0,store.changes);
    }
    @Test public void removingCorrectionAlsoClearsMatchingModelCaches() throws Exception {
        Memory store=new Memory();Question question=q("撤销纠正测试。"),other=q("无关题目。");AnswerCache cache=new AnswerCache(store);cache.put(question,"two","B",false);cache.put(other,"two","C",false);CorrectionLibrary library=new CorrectionLibrary(store);library.save(question,"one","A","manual");
        CorrectionLibrary.Result result=library.remove(question.identity());assertEquals(1,result.removed);assertEquals(2,result.cacheChanged);assertNull(cache.get(question,"one"));assertNull(cache.get(question,"two"));assertEquals("C",cache.get(other,"two"));assertTrue(library.canUndo());
        library.undo();assertEquals("A",cache.get(question,"one"));assertEquals("A",cache.get(question,"two"));assertEquals("C",cache.get(other,"two"));
    }
    @Test public void clearModelCachePreservesCorrectionsAndCredentials() throws Exception {
        Memory store=new Memory();Question question=q("保留纠正测试。");store.change(root->root.put("accessToken","synthetic-preserved-token").put("apiProfiles",new JSONObject().put("service",new JSONObject().put("key","synthetic-preserved-key"))));CorrectionLibrary library=new CorrectionLibrary(store);library.save(question,"one","B","manual");
        assertEquals(1,library.clearModelCache().cacheChanged);assertEquals(0,store.read().getJSONObject("answers").length());assertEquals(1,store.read().getJSONObject("corrections").length());assertEquals("B",new AnswerCache(store).get(question,"one"));assertEquals("synthetic-preserved-token",store.read().getString("accessToken"));
        library.undo();assertEquals(1,store.read().getJSONObject("answers").length());assertEquals("synthetic-preserved-key",store.read().getJSONObject("apiProfiles").getJSONObject("service").getString("key"));
    }
    @Test public void rollbackRefusesLaterAnswerChangesButPreservesNewAccountSettings() throws Exception {
        Memory store=new Memory();CorrectionLibrary library=new CorrectionLibrary(store);Question question=q("撤销条件测试。");library.save(question,"one","A","manual");store.change(root->root.put("accessToken","new-synthetic-login"));library.undo();assertEquals("new-synthetic-login",store.read().getString("accessToken"));assertEquals(0,store.read().getJSONObject("corrections").length());
        library.save(question,"one","A","manual");new AnswerCache(store).put(q("后来搜索的题。"),"one","B",false);String after=store.read().toString();assertFalse(library.canUndo());rejects(library::undo);assertEquals(after,store.read().toString());
    }
    @Test public void exportContainsOnlyAnswerDataAndImportCannotChangeCredentials() throws Exception {
        Memory source=new Memory();source.change(root->root.put("accounts",new JSONArray().put(new JSONObject().put("accessToken","synthetic-private-login"))).put("apiProfiles",new JSONObject().put("custom",new JSONObject().put("key","synthetic-private-key"))));CorrectionLibrary original=new CorrectionLibrary(source);Question question=q("导出测试。");original.save(question,"chatgpt:private-account-id:private-model-id","C","manual");String exported=original.exportJson();
        for(String secret:Arrays.asList("synthetic-private-login","synthetic-private-key","private-account-id","private-model-id","accounts","apiProfiles","answerLibraryUndo"))assertFalse(exported.contains(secret));
        JSONObject altered=new JSONObject(exported).put("accounts",new JSONArray().put(new JSONObject().put("accessToken","attacker-value")));Memory target=new Memory();target.change(root->root.put("accessToken","existing-login"));CorrectionLibrary destination=new CorrectionLibrary(target);assertEquals(1,destination.importJson(altered.toString(),"new-service").imported);assertEquals("existing-login",target.read().getString("accessToken"));assertFalse(target.read().has("accounts"));assertEquals("C",new AnswerCache(target).get(question,"new-service"));
    }
    @Test public void modelFileCannotPolluteAnExistingCorrectionOrItsActualCache() throws Exception {
        Memory source=new Memory();Question question=q("模型导入优先级测试。");CorrectionLibrary modelLibrary=new CorrectionLibrary(source);modelLibrary.save(question,"old-service","B","model");String exported=modelLibrary.exportJson();Memory target=new Memory();CorrectionLibrary destination=new CorrectionLibrary(target);destination.save(question,"new-service","A","manual");destination.importJson(exported,"new-service");
        JSONObject raw=target.read().getJSONObject("answers").getJSONObject("new-service:"+question.identity());assertEquals("A",question.remap(selected(raw)));assertEquals("A",new AnswerCache(target).get(question,"new-service"));
    }
    @Test public void metadataMissingLegacyEntriesRemainIntactAndCounted() throws Exception {
        Memory store=new Memory();Question question=q("旧记录测试。");JSONObject legacy=new JSONObject().put("selected",new JSONArray().put("候选甲")).put("at",1);store.change(root->root.put("corrections",new JSONObject().put(question.identity(),legacy)).put("answers",new JSONObject().put("old:"+question.identity(),new JSONObject(legacy.toString()))));CorrectionLibrary library=new CorrectionLibrary(store);
        assertEquals(2,library.stats().getInt("legacyCount"));assertTrue(library.list().isEmpty());assertEquals("A",new AnswerCache(store).get(question,"old"));String exported=library.exportJson();assertEquals(2,new JSONObject(exported).getInt("legacySkipped"));
        library.save(question,"old","A","manual");assertEquals(0,library.stats().getInt("legacyCount"));assertEquals(1,library.list().size());
    }
    @Test public void malformedImportAndDividerOnlyTextNeverMutateStore() throws Exception {
        Memory store=new Memory();CorrectionLibrary library=new CorrectionLibrary(store);String before=store.read().toString();rejects(()->library.importJson("{\"schema\":\"studyhelper.answer-library\",\"version\":1,\"records\":[]}","one"));rejects(()->library.importJson("{} trailing", "one"));rejects(()->library.importJson("{\"schema\":\"wrong\"}","one"));
        Question essay=new Question("解释测试。","简答题",Collections.emptyList(),0),blank=new Question("填写三项。","填空题",Collections.emptyList(),3);rejects(()->library.save(essay,"one","|||","manual"));rejects(()->library.save(blank,"one","甲||乙","manual"));assertEquals(before,store.read().toString());assertEquals(0,store.changes);
    }
    @Test public void lateModelWriteKeepsActualNamespaceCachesManuallyCorrected() throws Exception {
        Memory store=new Memory();Question question=q("模型晚到不能覆盖人工纠正。"),other=q("无关题目保留。");AnswerCache cache=new AnswerCache(store);cache.put(other,"unrelated","B",false);new CorrectionLibrary(store).save(question,"first","A","manual");
        cache.put(question,"first","B",false);cache.put(question,"second","C",false);
        JSONObject raw=store.read().getJSONObject("answers");for(String namespace:Arrays.asList("first","second")){JSONObject entry=raw.getJSONObject(namespace+":"+question.identity());assertEquals("A",question.remap(selected(entry)));assertEquals(question.snapshot(),Question.fromJson(entry.getJSONObject("question")).snapshot());assertEquals("A",cache.get(question,namespace));}
        assertEquals("B",cache.get(other,"unrelated"));assertEquals(3,raw.length());assertEquals("manual",new CorrectionLibrary(store).list().get(0).source);
    }
    @Test public void lateModelWriteAfterPlatformImportUsesCorrectTextForShuffledOptions() throws Exception {
        Memory store=new Memory();Question original=multi(),shuffled=new Question(original.title,original.type,Arrays.asList("候选丙","候选甲","候选乙"),0);CorrectionLibrary library=new CorrectionLibrary(store);library.importPublished(Collections.singletonList(new PublishedAnswers.Item(original,"AC","B",3)),"old");
        AnswerCache cache=new AnswerCache(store);cache.put(shuffled,"new","B",false);JSONObject raw=store.read().getJSONObject("answers");assertEquals("AC",original.remap(selected(raw.getJSONObject("old:"+original.identity()))));assertEquals("AB",shuffled.remap(selected(raw.getJSONObject("new:"+original.identity()))));assertEquals("AB",cache.get(shuffled,"new"));assertEquals("platform",library.list().get(0).source);assertEquals(3,library.list().get(0).reviewIndex);
    }
    @Test public void cacheCorrectionWriteDelegatesLibraryMetadataAndReconcilesExistingCache() throws Exception {
        Memory store=new Memory();Question question=q("缓存纠正入口走完整事务。");AnswerCache cache=new AnswerCache(store);cache.put(question,"other","B",false);cache.put(question,"current","C",true);
        JSONObject raw=store.read(),correction=raw.getJSONObject("corrections").getJSONObject(question.identity());assertEquals("manual",correction.getString("source"));assertEquals(question.snapshot(),Question.fromJson(correction.getJSONObject("question")).snapshot());assertEquals("C",question.remap(selected(raw.getJSONObject("answers").getJSONObject("other:"+question.identity()))));assertEquals("C",question.remap(selected(raw.getJSONObject("answers").getJSONObject("current:"+question.identity()))));assertEquals(1,new CorrectionLibrary(store).list().size());assertTrue(new CorrectionLibrary(store).canUndo());
    }
}
