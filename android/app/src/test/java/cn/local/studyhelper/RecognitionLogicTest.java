package cn.local.studyhelper;

import java.util.*;
import org.junit.Test;
import static org.junit.Assert.*;

public class RecognitionLogicTest {
    private List<QuestionParser.Line> lines(String... values){List<QuestionParser.Line> out=new ArrayList<>();for(int i=0;i<values.length;i++)out.add(new QuestionParser.Line(values[i],30,100+i*60,900,140+i*60,false));return out;}
    private void rejects(Checked call) throws Exception {try{call.run();fail();}catch(AssertionError e){throw e;}catch(Exception expected){}}
    private interface Checked {void run() throws Exception;}
    @Test public void scoredHeadingsKeepMathChineseAndEnglishContent() throws Exception {
        for(String heading:Arrays.asList("1. (单选题, 5.0 分)","第３题【单选题，2分】","(单选题， 1.5分)","第３题【单选题，２．０分】","1. 单选题 5分","单选题5分")){
            Question q=QuestionParser.parse(lines(heading,"比较 x² 与 x₂；A student reads 山川之美。","A. x²","B. x₂"));assertEquals("单选题",q.type);assertEquals("比较 x² 与 x₂；A student reads 山川之美。",q.title);assertEquals(Arrays.asList("x²","x₂"),q.options);
        }
    }
    @Test public void headingOnlyRecognitionDoesNotRequireOcrToTranscribeFormula() throws Exception {List<QuestionParser.Line> raw=lines("8. (单选题，5分)","A","B");rejects(()->QuestionParser.parse(raw,false));assertEquals("单选题",QuestionParser.visualHeading(raw));}
    @Test public void headingOnlyRecognitionRejectsMultipleQuestionsAndReviewPages() throws Exception {rejects(()->QuestionParser.visualHeading(lines("单选题","多选题")));rejects(()->QuestionParser.visualHeading(lines("单选题","正确答案：A")));assertNull(QuestionParser.visualHeading(lines("判断题材的表达方法。","A student is reading.")));}
    @Test public void nativeSeparatedJudgmentLettersDoNotCreateEmptyOptions() throws Exception {Question q=QuestionParser.parse(lines("判断题","此命题是否成立。","A","对","B","错"));assertEquals(Arrays.asList("对","错"),q.options);assertEquals("B",q.validateAnswer("false"));}
    @Test public void englishJudgmentsSupportLabelledAndUnlabelledWords() throws Exception {Question labelled=QuestionParser.parse(lines("判断题，5分","Is the statement true?","A. False","B. True"));assertEquals("B",labelled.validateAnswer("正确"));Question unlabelled=QuestionParser.parse(lines("判断题","Is the statement true?","True","False"));assertEquals(Arrays.asList("True","False"),unlabelled.options);assertEquals("B",unlabelled.validateAnswer("no"));}
    @Test public void ambiguousTruthOptionsCannotBeResolvedByFirstMatch() throws Exception {Question q=new Question("判断测试。","判断题",Arrays.asList("对","正确"),0);rejects(()->q.validateAnswer("true"));}
    @Test public void publicCdnAndNumericFormulaIdentifiersAreRecognizedWithoutFetching() {
        for(String value:Arrays.asList("https://p.ananas.chaoxing.com/star3/origin/fac3ce58b47f1c989f4761a691da73a3","https://p.ananas.chaoxing.com/star4/fac3ce58b47f1c989f4761a691da73a3/origin.png","http://mooc1-api.chaoxing.com/ananas/latex/p/15705","https://mooc1.chaoxing.com/ananas/latex/p/15705","/ananas/latex/p/15705"))assertNotNull(value,VisualResource.identity(value));
        for(String value:Arrays.asList("图片","15705","https://other.invalid/image","https://user:secret@mooc1.chaoxing.com/ananas/latex/p/1","file:///private/image.png"))assertNull(value,VisualResource.identity(value));
    }
    @Test public void pictureCacheIdentityDependsOnImageContentNotResourceNameAlone() throws Exception {Question source=new Question("请根据原图回答。","单选题",Arrays.asList("图A","图B"),0,"1".repeat(64));String a=VisionInput.fingerprint(new byte[]{1,2,3}),b=VisionInput.fingerprint(new byte[]{1,2,4});Question first=VisionInput.bindContent(source,Arrays.asList(a,b)),same=VisionInput.bindContent(source,Arrays.asList(a,b)),changed=VisionInput.bindContent(source,Arrays.asList(a,a));assertEquals(first.snapshot(),same.snapshot());assertNotEquals(first.snapshot(),changed.snapshot());assertNotEquals(first.snapshot(),source.snapshot());assertFalse(first.json().toString().contains("base64"));}
    @Test public void reorderedPicturesDoNotReuseAnOldCorrectionIdentity() throws Exception {Question source=new Question("请根据原图回答。","单选题",Arrays.asList("图A","图B"),0,"1".repeat(64));assertNotEquals(VisionInput.bindContent(source,Arrays.asList("2".repeat(64),"3".repeat(64))).snapshot(),VisionInput.bindContent(source,Arrays.asList("3".repeat(64),"2".repeat(64))).snapshot());}
    @Test public void incompletePictureFingerprintsAreRejected() throws Exception {Question source=new Question("请根据原图回答。","单选题",Arrays.asList("图A","图B"),0,"1".repeat(64));rejects(()->VisionInput.bindContent(source,Collections.emptyList()));rejects(()->VisionInput.bindContent(source,Arrays.asList("bad")));rejects(()->VisionInput.bindContent(new Question("普通文字题。","单选题",Arrays.asList("A","B"),0),Arrays.asList("2".repeat(64))));}
}
