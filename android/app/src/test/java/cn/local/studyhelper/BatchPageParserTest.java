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
    private static void rejects(String... texts) throws Exception {
        try{QuestionParser.parse(logical(texts));fail("An ambiguous or incomplete question must not become a batch item");}
        catch(AssertionError e){throw e;}catch(Exception expected){}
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
