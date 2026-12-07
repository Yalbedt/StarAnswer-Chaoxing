package cn.local.studyhelper;

import org.junit.Test;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertThrows;

public class WindowScreenshotTest {
    @Test public void translatesScreenCoordinatesToWindowPixels() throws Exception {
        OcrGeometry.Box window = new OcrGeometry.Box(36, 112, 1116, 2200);
        OcrGeometry.Box row = new OcrGeometry.Box(120, 280, 1060, 390);
        OcrGeometry.Box local = WindowScreenshot.relativeRegion(1080, 2088, window, row);
        assertEquals(84, local.left);
        assertEquals(168, local.top);
        assertEquals(940, local.width());
        assertEquals(110, local.height());
    }

    @Test public void fullDisplayCropKeepsScreenCoordinates() throws Exception {
        OcrGeometry.Box display = new OcrGeometry.Box(0, 0, 1080, 2400);
        OcrGeometry.Box region = new OcrGeometry.Box(100, 500, 1000, 740);
        OcrGeometry.Box local = WindowScreenshot.relativeRegion(1080, 2400, display, region);
        assertEquals(100, local.left);
        assertEquals(500, local.top);
        assertEquals(1000, local.right);
        assertEquals(740, local.bottom);
    }

    @Test public void rejectsMismatchedSizeAndPartiallyOutsideRegion() {
        OcrGeometry.Box window = new OcrGeometry.Box(0, 80, 1080, 2300);
        OcrGeometry.Box validRow = new OcrGeometry.Box(100, 100, 900, 200);
        OcrGeometry.Box clippedRow = new OcrGeometry.Box(100, 60, 900, 200);
        assertThrows(Exception.class, () -> WindowScreenshot.relativeRegion(1080, 2400, window, validRow));
        assertThrows(Exception.class, () -> WindowScreenshot.relativeRegion(1080, 2220, window, clippedRow));
    }
}
