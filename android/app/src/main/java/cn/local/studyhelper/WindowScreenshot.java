package cn.local.studyhelper;

import android.graphics.Bitmap;
import android.graphics.Rect;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.accessibility.AccessibilityWindowInfo;

/** Maps screen-coordinate accessibility bounds onto an exact window or display capture. */
final class WindowScreenshot {
    static Rect bounds(AccessibilityNodeInfo root, int displayWidth, int displayHeight, boolean windowCapture) throws Exception {
        Rect display = new Rect(0, 0, displayWidth, displayHeight);
        if (display.isEmpty()) throw new Exception("截图显示区域无效。");
        if (!windowCapture) return display;
        AccessibilityWindowInfo window = root == null ? null : root.getWindow();
        if (window == null || window.getId() != root.getWindowId()) throw new Exception("无法确认截图窗口位置。");
        Rect bounds = new Rect();
        window.getBoundsInScreen(bounds);
        if (bounds.isEmpty() || bounds.left < 0 || bounds.top < 0) throw new Exception("截图窗口未完整显示。");
        return bounds;
    }

    static void verify(Bitmap image, Rect capturedBounds) throws Exception {
        if (image == null) throw new Exception("系统没有返回有效截图。");
        verifyDimensions(image.getWidth(), image.getHeight(), box(capturedBounds));
    }

    static Bitmap crop(Bitmap image, Rect capturedBounds, Rect screenRegion) throws Exception {
        if (image == null) throw new Exception("系统没有返回有效截图。");
        OcrGeometry.Box region = relativeRegion(image.getWidth(), image.getHeight(), box(capturedBounds), box(screenRegion));
        return Bitmap.createBitmap(image, region.left, region.top, region.width(), region.height());
    }

    private static OcrGeometry.Box box(Rect rect) {
        return new OcrGeometry.Box(rect.left, rect.top, rect.right, rect.bottom);
    }

    private static void verifyDimensions(int width, int height, OcrGeometry.Box bounds) throws Exception {
        if (width <= 0 || height <= 0 || bounds.left < 0 || bounds.top < 0 ||
                bounds.width() != width || bounds.height() != height) {
            throw new Exception("截图尺寸与窗口坐标不一致，未使用截图。");
        }
    }

    static OcrGeometry.Box relativeRegion(int width, int height, OcrGeometry.Box capturedBounds, OcrGeometry.Box screenRegion) throws Exception {
        verifyDimensions(width, height, capturedBounds);
        if (screenRegion.right <= screenRegion.left || screenRegion.bottom <= screenRegion.top ||
                screenRegion.left < capturedBounds.left || screenRegion.top < capturedBounds.top ||
                screenRegion.right > capturedBounds.right || screenRegion.bottom > capturedBounds.bottom) {
            throw new Exception("题目区域超出本次截图，未使用截图。");
        }
        return new OcrGeometry.Box(screenRegion.left - capturedBounds.left, screenRegion.top - capturedBounds.top,
                screenRegion.right - capturedBounds.left, screenRegion.bottom - capturedBounds.top);
    }

    private WindowScreenshot() {}
}
