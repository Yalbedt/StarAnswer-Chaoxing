package cn.local.studyhelper;

/**
 * Decides when the accessibility overlay actually needs to hide.
 *
 * <ul>
 *   <li>On API 34+, {@code takeScreenshotOfWindow(windowId)} captures only the target app window,
 *       so the overlay never appears in the screenshot and does not need to hide.</li>
 *   <li>Native accessibility actions ({@code ACTION_CLICK}, {@code ACTION_SHOW_ON_SCREEN},
 *       {@code ACTION_SCROLL_DOWN}) do not inject screen touch events and never require hiding.</li>
 *   <li>Injected touch gestures need touch passthrough only when the overlay bounds
 *       actually intersect the gesture target area (with a small touch-slop margin).</li>
 * </ul>
 */
final class OverlayVisibilityPolicy {
    static final int GESTURE_MARGIN_PX = 12;

    static int edgeY(int requested, int height, int tabHeight, int margin) {
        int last = Math.max(0, height - tabHeight - margin);
        return Math.min(last, Math.max(margin, requested));
    }

    enum PanelState { HIDDEN, TEMPORARILY_INVISIBLE, VISIBLE, PASS_THROUGH }

    // Restoring a screenshot or gesture must never undo a manual hide.
    static PanelState panelState(boolean hiddenByUser, boolean learningVisible,
                                 boolean capturing, boolean gesturing) {
        if (hiddenByUser || !learningVisible) return PanelState.HIDDEN;
        if (capturing) return PanelState.TEMPORARILY_INVISIBLE;
        return gesturing ? PanelState.PASS_THROUGH : PanelState.VISIBLE;
    }

    // Keep an opaque panel visible over choices by capturing the app window alone.
    static boolean useOptionWindow(int sdkInt,int retries,boolean obscured) {
        return (sdkInt >= 34 && obscured) || SequentialPacing.optionWindowCapture(sdkInt,retries);
    }

    static boolean needsHideForCapture(int sdkInt, boolean windowCapture) {
        return !(sdkInt >= 34 && windowCapture);
    }

    static boolean needsHideForNativeAction() {
        return false;
    }

    static boolean needsHideForGesture(
            int panelLeft, int panelTop, int panelRight, int panelBottom,
            int targetLeft, int targetTop, int targetRight, int targetBottom) {
        if (panelRight <= panelLeft || panelBottom <= panelTop) return false;
        if (targetRight <= targetLeft || targetBottom <= targetTop) return true;
        int left = Math.max(0, targetLeft - GESTURE_MARGIN_PX);
        int top = Math.max(0, targetTop - GESTURE_MARGIN_PX);
        int right = targetRight + GESTURE_MARGIN_PX;
        int bottom = targetBottom + GESTURE_MARGIN_PX;
        return panelLeft < right && panelRight > left && panelTop < bottom && panelBottom > top;
    }

    static boolean needsHideForTap(
            int panelLeft, int panelTop, int panelRight, int panelBottom,
            float x, float y) {
        int ix = Math.round(x);
        int iy = Math.round(y);
        return needsHideForGesture(panelLeft, panelTop, panelRight, panelBottom, ix - 4, iy - 4, ix + 4, iy + 4);
    }

    static boolean needsHideForSwipe(
            int panelLeft, int panelTop, int panelRight, int panelBottom,
            float x, float startY, float endY) {
        int ix = Math.round(x);
        int top = Math.round(Math.min(startY, endY));
        int bottom = Math.round(Math.max(startY, endY));
        return needsHideForGesture(panelLeft, panelTop, panelRight, panelBottom, ix - 8, top, ix + 8, bottom);
    }

    private OverlayVisibilityPolicy() {}
}
