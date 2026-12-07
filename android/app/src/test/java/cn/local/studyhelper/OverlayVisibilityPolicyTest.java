package cn.local.studyhelper;

import org.junit.Test;

import static org.junit.Assert.*;

public class OverlayVisibilityPolicyTest {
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
