package cn.local.studyhelper;

import org.junit.Test;
import cn.local.studyhelper.OverlayVisibilityPolicy.PanelState;

import static org.junit.Assert.*;

public class OverlayVisibilityPolicyTest {
    @Test public void edgeTabStaysReachableAfterDraggingOrRotating() {
        assertEquals(36, OverlayVisibilityPolicy.edgeY(-500, 800, 64, 36));
        assertEquals(370, OverlayVisibilityPolicy.edgeY(370, 800, 64, 36));
        assertEquals(700, OverlayVisibilityPolicy.edgeY(900, 800, 64, 36));
        assertEquals(260, OverlayVisibilityPolicy.edgeY(700, 360, 64, 36));
        assertEquals(0, OverlayVisibilityPolicy.edgeY(10, 55, 64, 36));
    }

    @Test public void manualHideSurvivesForegroundAndCaptureOrGestureRestoration() {
        for (int flags = 0; flags < 8; flags++) {
            assertEquals(PanelState.HIDDEN, OverlayVisibilityPolicy.panelState(true,
                    (flags & 1) != 0, (flags & 2) != 0, (flags & 4) != 0));
        }
    }

    @Test public void showingAgainStillRequiresLearningWindow() {
        assertEquals(PanelState.HIDDEN, OverlayVisibilityPolicy.panelState(false, false, false, false));
        assertEquals(PanelState.VISIBLE, OverlayVisibilityPolicy.panelState(false, true, false, false));
    }

    @Test public void gesturesPassThroughWithoutHidingWhileDisplayCapturesStayProtected() {
        assertEquals(PanelState.TEMPORARILY_INVISIBLE, OverlayVisibilityPolicy.panelState(false, true, true, true));
        assertEquals(PanelState.PASS_THROUGH, OverlayVisibilityPolicy.panelState(false, true, false, true));
        assertEquals(PanelState.TEMPORARILY_INVISIBLE, OverlayVisibilityPolicy.panelState(false, true, true, false));
        assertEquals(PanelState.VISIBLE, OverlayVisibilityPolicy.panelState(false, true, false, false));
    }

    @Test public void opaquePanelStaysVisibleDuringWindowRetries() {
        for(int failures=0;failures<=2;failures++){
            assertTrue(OverlayVisibilityPolicy.useOptionWindow(37,failures,true));
            assertFalse(OverlayVisibilityPolicy.useOptionWindow(33,failures,true));
        }
        assertFalse(OverlayVisibilityPolicy.useOptionWindow(37,2,false));
    }

    @Test public void windowCaptureOnApi34PlusNeverHidesOverlay() {
        assertFalse(OverlayVisibilityPolicy.needsHideForCapture(34, true));
        assertFalse(OverlayVisibilityPolicy.needsHideForCapture(35, true));
        assertFalse(OverlayVisibilityPolicy.needsHideForCapture(36, true));
    }

    @Test public void displayCaptureOrPreApi34StillHidesOverlay() {
        assertTrue(OverlayVisibilityPolicy.needsHideForCapture(33, true));
        assertTrue(OverlayVisibilityPolicy.needsHideForCapture(33, false));
        assertTrue(OverlayVisibilityPolicy.needsHideForCapture(36, false));
    }

    @Test public void nativeAccessibilityActionsNeverHideOverlay() {
        assertFalse(OverlayVisibilityPolicy.needsHideForNativeAction());
    }

    @Test public void tapOnlyHidesWhenPanelOverlapsTarget() {
        // Panel at top-left [24, 180, 740, 560]
        assertFalse(OverlayVisibilityPolicy.needsHideForTap(24, 180, 740, 560, 540f, 1200f));
        assertFalse(OverlayVisibilityPolicy.needsHideForTap(24, 180, 740, 560, 900f, 300f));
        assertTrue(OverlayVisibilityPolicy.needsHideForTap(24, 180, 740, 560, 300f, 350f));
        assertTrue(OverlayVisibilityPolicy.needsHideForTap(24, 180, 740, 560, 300f, 570f)); // inside slop margin
    }

    @Test public void swipeOnlyHidesWhenPanelOverlapsSwipeColumnAndRange() {
        // Panel at top-left [24, 180, 740, 560]; swipe along right edge x=960
        assertFalse(OverlayVisibilityPolicy.needsHideForSwipe(24, 180, 740, 560, 960f, 1800f, 600f));
        // Swipe directly through panel column x=500 from y=900 up to y=300
        assertTrue(OverlayVisibilityPolicy.needsHideForSwipe(24, 180, 740, 560, 500f, 900f, 300f));
        // Swipe below panel completely
        assertFalse(OverlayVisibilityPolicy.needsHideForSwipe(24, 180, 740, 560, 500f, 1800f, 900f));
    }

    @Test public void emptyPanelNeverTriggersHide() {
        assertFalse(OverlayVisibilityPolicy.needsHideForTap(0, 0, 0, 0, 100f, 100f));
        assertFalse(OverlayVisibilityPolicy.needsHideForSwipe(0, 0, 0, 0, 100f, 200f, 800f));
    }
}
