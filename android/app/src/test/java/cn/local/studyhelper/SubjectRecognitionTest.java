package cn.local.studyhelper;

import org.junit.Test;
import java.util.*;
import static org.junit.Assert.*;

/** Synthetic subject fixtures, never course data or a real-device compatibility claim. */
public class SubjectRecognitionTest {
    static List<QuestionParser.Line> lines(String... values){List<QuestionParser.Line> out=new ArrayList<>();for(int i=0;i<values.length;i++)out.add(new QuestionParser.Line(values[i],0,i*50,1000,i*50+40,false));return out;}
    static Question textQuestion(String type,String title) throws Exception {List<QuestionParser.Line> data=lines(type,title);data.add(new QuestionParser.Line("",0,150,1000,200,true));return QuestionParser.parse(data);}
    static void rejects(List<QuestionParser.Line> data) throws Exception {try{QuestionParser.parse(data);fail("Incomplete or ambiguous content must not be accepted");}catch(AssertionError e){throw e;}catch(Exception expected){}}

    @Test public void mathematicalSingleChoiceAliasesRetainFormula() throws Exception {
        for(String label:Arrays.asList("单选题","单项选择题","单项选择")){
            Question q=QuestionParser.parse(lines("1.【"+label+"】（2分）","若 x² + y² = 1，求 x² − y² 的取值范围。","A. [−1, 1]","B. (−1, 1)"));
            assertEquals("单选题",q.type);assertEquals("若 x² + y² = 1，求 x² − y² 的取值范围。",q.title);assertEquals(Arrays.asList("[−1, 1]","(−1, 1)"),q.options);
        }
    }
    @Test public void multipleChoiceAliasesRemainMultipleChoice() throws Exception {
        for(String label:Arrays.asList("多项选择题","多项选择","不定项选择题")){
            Question q=QuestionParser.parse(lines(label,"以下哪些表达式恒为正？","A. x² + 1","B. eˣ","C. x"));assertEquals("多选题",q.type);assertEquals("AB",q.validateAnswer("AB"));
        }
    }
    @Test public void longChineseHeadingAndPassageAreNotDiscarded() throws Exception {
        String stem="请阅读以下文段并选择恰当的解释。"+"山川之美，古来共谈。高峰入云，清流见底。".repeat(14);
        assertTrue(stem.length()>180);assertTrue(QuestionParser.isHeading("单项选择题（2分）"+stem));
        Question q=QuestionParser.parse(lines("单项选择题（2分）"+stem,"A. 描写山水之美","B. 记述人物生平"));assertEquals(stem,q.title);
    }
    @Test public void longEnglishNativeNodeRetainsAllText() throws Exception {
        String stem="Read the passage and choose the best title. "+"The river flows through the village and supports the local farms. ".repeat(6).trim();
        String block="单选题\n"+stem+"\nA. A river and a village\nB. The history of a city";
        assertTrue(QuestionParser.isHeading(block));Question q=QuestionParser.parse(lines(block));assertEquals(stem,q.title);assertEquals(2,q.options.size());
    }
    @Test public void englishIndefiniteArticleIsNotAnOption() throws Exception {
        Question q=QuestionParser.parse(lines("单选题","A student walks to school every morning. Which tense is used?","A. Simple present","B. Present perfect"));
        assertEquals("A student walks to school every morning. Which tense is used?",q.title);assertEquals(Arrays.asList("Simple present","Present perfect"),q.options);
    }
    @Test public void englishArticleInWrappedOptionDoesNotStartAnotherOption() throws Exception {
        Question q=QuestionParser.parse(lines("单选题","Choose the complete description.","A. The first description:","A student is reading a book.","B. The second description."));
        assertEquals("The first description: A student is reading a book.",q.options.get(0));
    }
    @Test public void fullwidthLabelsDoNotNormalizeFormulaMeaning() throws Exception {
        Question q=QuestionParser.parse(lines("单选题","比较下列表达式。","Ａ． x² + y⁻¹","Ｂ： x₂ + ½"));
        assertEquals(Arrays.asList("x² + y⁻¹","x₂ + ½"),q.options);assertEquals("x² + y⁻¹",QuestionParser.optionBody("Ａ． x² + y⁻¹"));
    }
    @Test public void explicitMathematicalWrittenTypesUseTextInput() throws Exception {
        for(String type:Arrays.asList("计算题","解答题","证明题")){Question q=textQuestion(type,"求证：对任意实数 x，有 x² + 1 > 0。");assertEquals("简答题",q.type);assertFalse(q.choice());}
    }
    @Test public void chineseAndEnglishWrittenTypesUseTextInput() throws Exception {
        for(String type:Arrays.asList("名词解释","名词解释题","翻译题","作文题","写作题")){Question q=textQuestion(type,"请根据题意完成以下写作或翻译。The early bird catches the worm.");assertEquals("简答题",q.type);assertEquals(0,q.options.size());}
    }
    @Test public void englishInitialInWrittenStemIsNotAnOption() throws Exception {
        Question nativeQuestion=textQuestion("翻译题","B. Franklin wrote a letter about his experiments.");
        Question ocrQuestion=QuestionParser.parse(lines("翻译题","B. Franklin wrote a letter about his experiments."),false);
        for(Question question:Arrays.asList(nativeQuestion,ocrQuestion)){
            assertEquals("B. Franklin wrote a letter about his experiments.",question.title);
            assertTrue(question.options.isEmpty());
        }
    }
    @Test public void letteredPartsInAMathWrittenQuestionRemainInTheStem() throws Exception {
        List<QuestionParser.Line> input=lines("证明题","给定非零实数 x。","A. 证明 x² > 0。","B. 证明 x⁴ > 0。");
        input.add(new QuestionParser.Line("",0,200,1000,240,true));
        Question question=QuestionParser.parse(input);
        assertEquals("给定非零实数 x。 A. 证明 x² > 0。 B. 证明 x⁴ > 0。",question.title);
        assertTrue(question.options.isEmpty());
    }
    @Test public void writtenTypeWithoutNativeInputStillRejectsAutofill() throws Exception {for(String type:Arrays.asList("计算题","翻译题","作文题"))rejects(lines(type,"请完成题目的作答。"));}
    @Test public void readingComprehensionAndClozeAreNotGuessedAsOneQuestion() throws Exception {rejects(lines("阅读理解","Read the passage.","1. Choose a title.","A. First","B. Second"));rejects(lines("完形填空","There are several numbered blanks."));}
    @Test public void headingBoundariesDoNotMatchOrdinaryProse() {
        assertFalse(QuestionParser.isHeading("判断题材的方式有很多。"));assertFalse(QuestionParser.isHeading("请解释单项选择题的结构。"));assertFalse(QuestionParser.isHeading("单选题材的作品"));
        assertTrue(QuestionParser.isHeading("第 ３ 题【翻译题】 Translate the sentence."));assertTrue(QuestionParser.isHeading("【 单项选择题 】\u00a0请选择。"));
    }
    @Test public void sharedNativeMarkersRejectEnglishProse() {for(String t:Arrays.asList("A student","B cells","C language","D major"))assertNull(QuestionParser.optionLetter(t));for(String t:Arrays.asList("A","A.","Ａ． x²","A) a student"))assertEquals("A",QuestionParser.optionLetter(t));}
    @Test public void twoSubjectQuestionsAreStillRejected() throws Exception {rejects(lines("单项选择题","已知 x² = 4，求 x。","A. 2","B. −2","翻译题","Translate the sentence."));}
    @Test public void aliasOcrIsBoundToOriginalTypeAndInputCount() throws Exception {
        Question source=new Question("原始可识别题干","翻译题",Collections.emptyList(),0),ocr=new Question("Translate: 你好。","简答题",Collections.emptyList(),0);Question bound=OcrBinding.bind(source,ocr);assertEquals("简答题",bound.type);assertEquals(0,bound.blanks);
    }
    @Test public void missingOptionAndPublishedAnswerGuardsRemainActive() throws Exception {rejects(lines("单项选择题","请选择数学表达式。","A. x²","C. x³"));rejects(lines("单项选择题","请选择恰当译文。","A. Hello","B. Goodbye","正确答案：A"));}
    @Test public void emptyEditorPromptIsNotPartOfTheOcrQuestion() throws Exception {Question q=QuestionParser.parse(lines("1. 简答题","6分钟步行试验","请输入答案"),false);assertEquals("6分钟步行试验",q.title);}
    @Test public void aPlaceholderPhraseInsideARealQuestionOrOptionIsRetained() throws Exception {assertEquals("请翻译“请输入答案”。",QuestionParser.parse(lines("翻译题","请翻译“请输入答案”。"),false).title);assertEquals("请输入答案",QuestionParser.parse(lines("单选题","请选择页面提示。","A. 请输入答案","B. 下一步")).options.get(0));}
}
