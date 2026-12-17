package cn.local.studyhelper;

import java.util.*;
import org.junit.Test;
import static org.junit.Assert.*;

public class RecognitionLogicTest {
    @Test public void judgmentRecoveryNeedsMatchingCounterAndUnambiguousOppositeRows() {
        OcrGeometry.Box viewport = new OcrGeometry.Box(0,312,1260,2653);
        List<OcrGeometry.Box> rows = Arrays.asList(new OcrGeometry.Box(168,907,1211,1029),
                new OcrGeometry.Box(168,1110,1211,1229));
        QuestionParser.Line heading = new QuestionParser.Line("14. 4WA",54,385,293,434,false);
        List<QuestionParser.Line> lines = new ArrayList<>(Arrays.asList(heading,
                new QuestionParser.Line("A",91,950,123,988,false),
                new QuestionParser.Line("对",218,933,265,979,false),
                new QuestionParser.Line("B",95,1151,120,1189,false),
                new QuestionParser.Line("错",218,1134,265,1182,false)));
        assertSame(heading, OcrGeometry.numberedHeading(lines, "14/20", viewport));
        assertNull(OcrGeometry.numberedHeading(lines, "13/20", viewport));
        assertNull(OcrGeometry.numberedHeading(lines, "", viewport));
        assertTrue(OcrGeometry.oppositeTruthRows(lines, rows));
        lines.set(4, new QuestionParser.Line("对",218,1134,265,1182,false));
        assertFalse(OcrGeometry.oppositeTruthRows(lines, rows));
        lines.set(4, new QuestionParser.Line("对照组",218,1134,395,1182,false));
        assertFalse(OcrGeometry.oppositeTruthRows(lines, rows));
        lines.set(4, new QuestionParser.Line("错误",218,1134,330,1182,false));
        lines.add(new QuestionParser.Line("附加文字",400,1134,600,1182,false));
        assertFalse(OcrGeometry.oppositeTruthRows(lines, rows));
    }
    @Test public void numberedHeadingsSurvivePunctuationAndSpacingAcrossQuestionTypes() throws Exception {
        for (String separator : Arrays.asList(",", "，", "。", "·", ".", "、", "：", "）", "")) {
            assertEquals("单选题", QuestionParser.visualHeading(lines("6" + separator + "单选题")));
            assertEquals("多选题", QuestionParser.headingType("第１２" + separator + " 多 选 题"));
            Question q = QuestionParser.parse(lines("6" + separator + "判 断 题", "这是完整题干", "对", "错"));
            assertEquals("判断题", q.type);
            assertEquals("这是完整题干", q.title);
        }
        assertNull(QuestionParser.headingType("6,单选药物"));
        rejects(() -> QuestionParser.visualHeading(lines("6,单选题", "7.多选题")));
    }

    @Test public void splitAndMagnifiedHeadingsKeepTheirScreenCoordinates() throws Exception {
        List<QuestionParser.Line> pieces = Arrays.asList(
                new QuestionParser.Line("选题", 174, 382, 265, 433, false),
                new QuestionParser.Line("6,单", 51, 380, 170, 434, false));
        List<QuestionParser.Line> joined = QuestionParser.joinHeadingFragments(pieces);
        assertEquals("单选题", QuestionParser.visualHeading(joined));
        assertEquals(51, joined.get(0).left);
        assertEquals(265, joined.get(0).right);
        List<QuestionParser.Line> original = new ArrayList<>();
        original.add(new QuestionParser.Line("6,单迭", 51, 380, 265, 433, false));
        original.add(new QuestionParser.Line("导数等于 −sin x 的函数是", 84, 615, 854, 678, false));
        QuestionParser.mergeHeading(original, Collections.singletonList(
                new QuestionParser.Line("6.单选题",102,136,530,242,false)), 0, 312, 2);
        assertEquals(2, original.size());
        assertEquals(380, original.get(1).top);
        assertEquals("单选题", QuestionParser.visualHeading(original));
        rejects(() -> QuestionParser.mergeHeading(original, lines("单选题", "参考答案"), 0, 0, 1));
    }

    @Test public void footerCounterIsTiedToAnswerCardAndRejectsAmbiguousFractions() {
        List<QuestionParser.Line> raw = new ArrayList<>();
        raw.add(new QuestionParser.Line("1/2", 578, 500, 680, 552, false));
        assertEquals("", SequentialGuard.footerPosition(raw, 629, 1971, 56));
        raw.add(new QuestionParser.Line("６／２０", 579, 1913, 680, 1956, false));
        assertEquals("6/20", SequentialGuard.footerPosition(raw, 629, 1971, 56));
        raw.add(new QuestionParser.Line("7/20", 579, 1913, 680, 1956, false));
        assertEquals("", SequentialGuard.footerPosition(raw, 629, 1971, 56));
    }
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
