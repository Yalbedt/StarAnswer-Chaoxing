package cn.local.studyhelper;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import org.junit.Test;

import static org.junit.Assert.*;

/** Exercises the shared parser, answer policy and page guard with synthetic native-page observations. */
public class SequentialPageFlowTest {
    private static Question page(String... text) throws Exception {
        List<QuestionParser.Line> lines = new ArrayList<>();
        for (int i = 0; i < text.length; i++) {
            lines.add(new QuestionParser.Line(text[i], 0, i * 40, 320, (i + 1) * 40, false));
        }
        return QuestionParser.parse(lines);
    }

    private static SequentialGuard.Position counter(String text) {
        return SequentialGuard.parsePosition(text);
    }

    @Test public void mixedQuestionPagesPreserveAnExistingAnswerAndStopAtTheLastQuestion() throws Exception {
        Question single = page("[单选题] 请选择称量质量的仪器", "A. 温度计", "B. 天平", "C. 量筒", "下一题");
        Question multiple = page("[多选题] 请选择两种蔬菜", "A. 菠菜", "B. 桃子", "C. 白菜", "下一题");
        Question judgment = page("[判断题] 冰属于水的固态", "A. 错误", "B. 正确", "交卷");
        SequentialGuard sequence = new SequentialGuard();
        sequence.begin(single.snapshot(), counter("1/3"));

        assertEquals(FillPolicy.Choice.APPLY, FillPolicy.choice(Arrays.asList(false, false, false), true, false));
        assertEquals(List.of("天平"), single.selectedTexts("b"));
        sequence.completeCurrent(single.snapshot());

        // The counter can briefly update while the first page remains on screen.
        assertEquals(SequentialGuard.Decision.WAIT, sequence.probe(single.snapshot(), counter("2/3")));
        sequence.commit(multiple.snapshot(), null);
        String vegetables = multiple.validateAnswer("A,C");
        assertEquals(FillPolicy.Choice.KEEP, FillPolicy.completeMultiple(Arrays.asList(true, false, true), vegetables));
        sequence.completeCurrent(multiple.snapshot());

        sequence.commit(judgment.snapshot(), counter("３／３"));
        assertEquals("B", judgment.validateAnswer("正确"));
        assertEquals(List.of("正确"), judgment.selectedTexts("正确"));
        sequence.completeCurrent(judgment.snapshot());

        assertEquals(3, sequence.completedCount());
        assertTrue(sequence.isLast());
        assertThrows(IllegalStateException.class, () -> sequence.probe("unexpected-after-last", null));
    }

    @Test public void incompleteReadbackAndMissingCurrentCompletionKeepTheNextPageBlocked() throws Exception {
        Question current = page("[多选题] 请选择两种水果", "A. 苹果", "B. 椅子", "C. 西瓜", "下一题");
        Question next = page("[单选题] 请选择圆形", "A. 圆", "B. 方形");
        SequentialGuard sequence = new SequentialGuard();
        sequence.begin(current.snapshot(), counter("1/2"));

        String answer = current.validateAnswer("A,C");
        assertEquals(List.of("苹果", "西瓜"), current.selectedTexts(answer));
        assertEquals(FillPolicy.Choice.UNKNOWN, FillPolicy.completeMultiple(Arrays.asList(true, false, null), answer));
        assertEquals(FillPolicy.Choice.UNKNOWN, FillPolicy.completeMultiple(Arrays.asList(true, true, false), answer));
        assertThrows(IllegalStateException.class, () -> sequence.commit(next.snapshot(), counter("2/2")));
        assertEquals(current.snapshot(), sequence.currentSnapshot());
        assertEquals(0, sequence.completedCount());

        // Fill the missing option while preserving a previously selected matching option.
        assertEquals(FillPolicy.Choice.APPLY, FillPolicy.completeMultiple(Arrays.asList(true, false, false), answer));
        assertEquals(FillPolicy.Choice.KEEP, FillPolicy.completeMultiple(Arrays.asList(true, false, true), answer));
        sequence.completeCurrent(current.snapshot());
        sequence.commit(next.snapshot(), counter("2/2"));
        assertTrue(sequence.isLast());
        assertFalse(sequence.isCompleted(next.snapshot()));
    }
}
