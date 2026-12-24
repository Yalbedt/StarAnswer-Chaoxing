package cn.local.studyhelper;

import org.junit.Test;
import java.util.*;
import static org.junit.Assert.*;

/** Contract tests for one container's DFS text after native screen bounds are discarded. */
public class BatchPageParserTest {
    private static List<QuestionParser.Line> logical(String... texts) {
        List<QuestionParser.Line> out=new ArrayList<>();
        for(int i=0;i<texts.length;i++)out.add(new QuestionParser.Line(texts[i],0,i*50,1000,i*50+40,false));
        return out;
    }
    @Test public void mergedOcrLettersNeedACompleteAlignedSequence() throws Exception {
        List<QuestionParser.Line> lines=logical("单选题","请选择营养素。","A糖类","B多糖类","C单糖类","D寡糖类","E纤维","下一题");
        assertEquals(Arrays.asList("糖类","多糖类","单糖类","寡糖类","纤维"),QuestionParser.parseOcr(lines).options);
        lines.remove(3);
        assertThrows(QuestionParser.IncompleteText.class,()->QuestionParser.parseOcr(lines));
        assertThrows(QuestionParser.IncompleteText.class,()->QuestionParser.parseOcr(
                logical("单选题","请选择血型。","A型血","B型血")));
    }
    private static void rejects(String... texts) throws Exception {
        try{QuestionParser.parse(logical(texts));fail("An ambiguous or incomplete question must not become a batch item");}
        catch(AssertionError e){throw e;}catch(Exception expected){}
    }

    @Test public void repeatedTextAt168RequiresBothOrderedLetterAndBody() throws Exception {
        Question q=QuestionParser.parse(logical("单选题 （共261题，100.0分）","168.","（0.4分）","请选择人群。",
                "A","乳母","B","青少年","C","成年男子","D","婴幼儿","E","婴幼儿"));
        assertTrue(q.repeatedOptions());
        assertTrue(q.matchesLabeledRow(3,"D","婴幼儿"));
        assertTrue(q.matchesLabeledRow(4,"E","婴幼儿"));
        assertFalse(q.matchesLabeledRow(3,"E","婴幼儿"));
        assertFalse(q.matchesLabeledRow(2,"C","婴幼儿"));
        assertFalse(q.matchesLabeledRow(4,"E",null));
        assertThrows(Exception.class,()->q.remap(Arrays.asList("婴幼儿")));
    }
    @Test public void question63InlineBIsNotAnotherMarker() throws Exception {
        String b=QuestionParser.inlineOption(Arrays.asList(
                new QuestionParser.Line("维生素B",185,1159,374,1222,false),
                new QuestionParser.Line("1",371,1176,392,1229,false)));
        String c=QuestionParser.inlineOption(Arrays.asList(
                new QuestionParser.Line("维生素",185,1379,343,1442,false),
                new QuestionParser.Line("B",336,1397,367,1449,false),
                new QuestionParser.Line("2",364,1379,395,1442,false)));
        String d=QuestionParser.inlineOption(Arrays.asList(
                new QuestionParser.Line("维生素B",185,1600,374,1663,false),
                new QuestionParser.Line("6",371,1617,399,1673,false)));
        Question q=QuestionParser.parse(logical("单选题 （共261题，100.0分）","63.","（0.4分）","请选择营养素。",
                "A","维生素A","B. "+b,"C. "+c,"D. "+d,"E","维生素C"));
        assertEquals(Arrays.asList("维生素A","维生素B1","维生素B2","维生素B6","维生素C"),q.options);
    }
    @Test public void doNotMergeDistinctRowsAsInlineFragments(){
        assertNull(QuestionParser.inlineOption(Arrays.asList(
                new QuestionParser.Line("第一行",185,1159,374,1222,false),
                new QuestionParser.Line("B",98,1379,136,1446,false))));
    }
    @Test public void flagIconAtTopRightDoesNotBecomeOptionF() throws Exception {
        Question q=QuestionParser.parseOcr(logical("单选题(共261题,100.0分)","F标记)","请选择营养素。",
                "A维生素A","B维生素B1","C维生素B2","D维生素B6","E维生素C","下一题"));
        assertEquals(5,q.options.size());
        assertEquals("请选择营养素。",q.title);
    }
    @Test public void subscriptInsideNestedOptionBindsAsOneFullRow() throws Exception {
        Question q=QuestionParser.parse(logical("单选题 （共261题，100.0分）","7.","（0.3分）",
                "请选择营养素。","A","蛋白质","B","钙","C","维生素D","D","锌","E","维生素B","1"));
        assertEquals(5,q.options.size());
        assertEquals("维生素B 1",q.options.get(4));
        assertTrue(QuestionParser.matchesSplitOption(4,q.options.get(4),Arrays.asList("E","维生素B","1")));
        assertFalse(QuestionParser.matchesSplitOption(4,q.options.get(4),Arrays.asList("E","维生素B","2")));
        assertFalse(QuestionParser.matchesSplitOption(4,q.options.get(4),Arrays.asList("D","维生素B","1")));
    }

    @Test public void splitRowCannotSpanAnotherOptionOrUseOnlyAPrefix() {
        assertFalse(QuestionParser.matchesSplitOption(0,"甲 B 乙",Arrays.asList("A","甲","B","乙")));
        assertFalse(QuestionParser.matchesSplitOption(0,"维生素B",Arrays.asList("A","维生素B","1")));
        assertTrue(QuestionParser.matchesSplitOption(0,"第一行 第二行",Arrays.asList("A","第一行","第二行")));
    }

    @Test public void separateContainerLabelsKeepAllFiveOptionsInSourceOrder() throws Exception {
        Question q=QuestionParser.parse(logical("单选题 （1.7分）","标记","1.","（1.7分）","选择符合条件的项目。",
                "A","第一项","B","第二项","C","第三项","D","第四项","E","第五项"));
        assertEquals("单选题",q.type);
        assertEquals("选择符合条件的项目。",q.title);
        assertEquals(Arrays.asList("第一项","第二项","第三项","第四项","第五项"),q.options);
    }

    @Test public void multilineStemAndOptionRemainInTheirOwnFields() throws Exception {
        Question q=QuestionParser.parse(logical("多选题","先阅读第一行。\n再阅读第二行。","A","甲项第一行\n甲项第二行",
                "B","乙项第一行","乙项第二行","C","丙项"));
        assertEquals("先阅读第一行。 再阅读第二行。",q.title);
        assertEquals(Arrays.asList("甲项第一行 甲项第二行","乙项第一行 乙项第二行","丙项"),q.options);
    }

    @Test public void lastQuestionFooterDoesNotBecomePartOfOptionE() throws Exception {
        List<String> expected=Arrays.asList("窦房结","房室结","房室束","浦肯野纤维","结间束");
        for(String suffix:Arrays.asList("","。","！")){
            Question q=QuestionParser.parse(logical("单选题","请选择符合条件的传导结构。",
                    "A","窦房结","B","房室结","C","房室束","D","浦肯野纤维","E","结间束",
                    "已经是最后一题了"+suffix,"下一步"));
            assertEquals(expected,q.options);
            assertEquals("请选择符合条件的传导结构。",q.title);
        }
    }

    @Test public void nextStepFooterAloneDoesNotBecomePartOfOptionE() throws Exception {
        Question q=QuestionParser.parse(logical("单选题","请选择符合条件的传导结构。",
                "A","窦房结","B","房室结","C","房室束","D","浦肯野纤维","E","结间束",
                "下一步","后续页面提示"));
        assertEquals(Arrays.asList("窦房结","房室结","房室束","浦肯野纤维","结间束"),q.options);
        Question withoutFooter=QuestionParser.parse(logical("单选题","请选择符合条件的传导结构。",
                "A","窦房结","B","房室结","C","房室束","D","浦肯野纤维","E","结间束"));
        assertEquals(withoutFooter.snapshot(),q.snapshot());
    }

    @Test public void footerTextAsFirstOptionBodyRemainsALegalAnswer() throws Exception {
        for(String suffix:Arrays.asList("","。","！")){
            String first="已经是最后一题了"+suffix;
            Question q=QuestionParser.parse(logical("多选题","请选择页面中可能出现的完整提示。",
                    "A",first,"B","下一步","C","其他提示"));
            assertEquals(Arrays.asList(first,"下一步","其他提示"),q.options);
            assertEquals("AB",q.validateAnswer("AB"));
        }
    }

    @Test public void superscriptFragmentsRetainDfsSequenceInStem() throws Exception {
        Question q=QuestionParser.parse(logical("单选题","已知数量为12.0×10","9","/L，请选择相应项目。",
                "A","候选甲","B","候选乙","C","候选丙"));
        assertEquals("已知数量为12.0×10 9 /L，请选择相应项目。",q.title);
        assertEquals(Arrays.asList("候选甲","候选乙","候选丙"),q.options);
        assertFalse(q.options.stream().anyMatch(s->s.contains("/L")));
    }

    @Test public void aNewContainerDoesNotInheritPreviousOptionsOrStem() throws Exception {
        Question first=QuestionParser.parse(logical("单选题","第一道独立题。","A","甲","B","乙"));
        Question second=QuestionParser.parse(logical("多选题","第二道独立题。","A","丙","B","丁","C","戊"));
        assertEquals("第一道独立题。",first.title);
        assertEquals(Arrays.asList("甲","乙"),first.options);
        assertEquals("第二道独立题。",second.title);
        assertEquals(Arrays.asList("丙","丁","戊"),second.options);
        assertNotEquals(first.snapshot(),second.snapshot());
    }

    @Test public void aVisibleHeadingWithMissingStemOrOptionsCanFallBackToOcr() throws Exception {
        assertThrows(QuestionParser.IncompleteText.class,
                () -> QuestionParser.parse(logical("1.（单选题）", "A. 甲", "B. 乙", "下一题")));
        assertThrows(QuestionParser.IncompleteText.class,
                () -> QuestionParser.parse(logical("1.（单选题）", "请选择一项。", "A. 甲", "B", "下一题")));
    }

    @Test public void multipleQuestionsAndPublishedAnswersAreNotMissingText() {
        Exception multiple = assertThrows(Exception.class, () -> QuestionParser.parse(logical(
                "单选题", "请选择一项。", "A. 甲", "B. 乙", "判断题", "下一题")));
        Exception review = assertThrows(Exception.class, () -> QuestionParser.parse(logical(
                "单选题", "请选择一项。", "A. 甲", "B. 乙", "正确答案：A")));
        assertFalse(multiple instanceof QuestionParser.IncompleteText);
        assertFalse(review instanceof QuestionParser.IncompleteText);
    }

    @Test public void concatenatedQuestionContainersAreRejected() throws Exception {
        rejects("单选题","第一道独立题。","A","甲","B","乙",
                "单选题","第二道独立题。","A","丙","B","丁");
    }

    @Test public void duplicateAndMissingNativeLabelSequencesAreRejected() throws Exception {
        rejects("单选题","请选择符合条件的项目。","A","甲","B","乙","B","重复的乙","C","丙");
        rejects("单选题","请选择符合条件的项目。","A","甲","C","丙");
        rejects("单选题","请选择符合条件的项目。","B","乙","C","丙");
    }

    @Test public void aFinalLabelWithNoBodyCannotBecomeACompleteBatchItem() throws Exception {
        rejects("单选题","请选择符合条件的项目。","A","甲","B","乙","C");
    }

    @Test public void geometryIndependentLogicalReadHasStableSnapshotAndOrderedAnswerMapping() throws Exception {
        String[] source={"多选题","请选择所有符合条件的项目。","A","甲","B","乙","C","丙"};
        Question original=QuestionParser.parse(logical(source));
        Question reread=QuestionParser.parse(logical(source));
        assertEquals(original.snapshot(),reread.snapshot());
        Question reordered=QuestionParser.parse(logical("多选题","请选择所有符合条件的项目。","A","丙","B","甲","C","乙"));
        assertEquals(original.identity(),reordered.identity());
        assertNotEquals(original.snapshot(),reordered.snapshot());
        assertEquals("AB",reordered.remap(original.selectedTexts("AC")));
    }

    @Test public void publishedAnswerContainerCannotEnterTheBatchQueue() throws Exception {
        rejects("单选题","请选择符合条件的项目。","A","甲","B","乙","正确答案：A");
    }
}
