package cn.local.studyhelper;

import org.junit.Test;

import static cn.local.studyhelper.ScreenReader.Selection.CHECKED;
import static cn.local.studyhelper.ScreenReader.Selection.CONFLICT;
import static cn.local.studyhelper.ScreenReader.Selection.UNCHECKED;
import static cn.local.studyhelper.ScreenReader.Selection.UNKNOWN;
import static org.junit.Assert.*;

public class NativeSingleQuestionTest {
    @Test public void offscreenPagerSiblingsDoNotObscureTheCurrentColumn(){
        assertTrue(ScreenReader.outsideQuestionColumn(-360,0,360));
        assertTrue(ScreenReader.outsideQuestionColumn(360,720,360));
        assertFalse(ScreenReader.outsideQuestionColumn(-6,330,360));
        assertFalse(ScreenReader.outsideQuestionColumn(0,0,360));
    }

    @Test public void footerDoesNotUseOffscreenOrCoveredAnswerGeometry(){
        assertEquals(0,ScreenReader.visibleAnswerBottom(false,720,840,60,674));
        assertEquals(0,ScreenReader.visibleAnswerBottom(true,680,820,60,674));
        assertEquals(674,ScreenReader.visibleAnswerBottom(true,620,710,60,674));
        assertEquals(370,ScreenReader.visibleAnswerBottom(true,300,370,60,674));
    }

    @Test public void onlyTheNextQuestionLabelCanBeUsedForNavigation(){
        assertTrue(ScreenReader.nextLabel("下一题"));
        assertTrue(ScreenReader.nextLabel("下一题 ＞"));
        assertTrue(ScreenReader.nextLabel("下一题→"));
        assertFalse(ScreenReader.nextLabel("下一步"));
        assertFalse(ScreenReader.nextLabel("下一题 / 交卷"));
        assertFalse(ScreenReader.nextLabel("提交并进入下一题"));
    }

    @Test public void trustsOnlyExplicitSelectionStatesAndRejectsConflicts(){
        assertEquals(CHECKED,ScreenReader.describedSelection(" 已选中 "));
        assertEquals(UNCHECKED,ScreenReader.describedSelection("未选中"));
        assertEquals(UNCHECKED,ScreenReader.describedSelection("Not selected"));
        assertEquals(UNKNOWN,ScreenReader.describedSelection("选中本项后再查看"));
        assertEquals(CONFLICT,CHECKED.merge(UNCHECKED).merge(CHECKED));
        assertEquals(CHECKED,UNKNOWN.merge(CHECKED));
    }

    @Test public void distinguishesUiControlIconsFromRealQuestionContent(){
        assertTrue(ScreenReader.uiControlText("标记"));
        assertTrue(ScreenReader.uiControlText(" 取消标记 "));
        assertTrue(ScreenReader.uiControlText("收藏"));
        assertTrue(ScreenReader.uiControlText("下一题"));
        assertFalse(ScreenReader.uiControlText("请看图中标记的三角形"));
        assertFalse(ScreenReader.uiControlText("以下哪句话不能体现快思考"));
        assertTrue(ScreenReader.isSmallUiIconBounds(900, 320, 964, 384));
        assertFalse(ScreenReader.isSmallUiIconBounds(40, 320, 900, 720));
    }
}
