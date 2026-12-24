package cn.local.studyhelper;

import org.junit.Test;
import static org.junit.Assert.assertEquals;
import static cn.local.studyhelper.VolumeShortcut.Action.*;

public class VolumeShortcutTest {
    private final VolumeShortcut keys = new VolumeShortcut();

    @Test public void shortPressRunsOnceOnRelease() {
        assertEquals(CONSUME, keys.down(1, 100, false, true));
        assertEquals(START, keys.up(1, 100, 199, 500, true, false));
        assertEquals(PASS, keys.up(1, 100, 199, 500, true, false));
        assertEquals(CONSUME, keys.down(-1, 200, false, true));
        assertEquals(STOP, keys.up(-1, 200, 320, 500, true, false));
    }

    @Test public void normalVolumeOutsideTargetOrDisabled() {
        assertEquals(PASS, keys.down(1, 20, false, false));
        assertEquals(PASS, keys.up(1, 20, 99, 500, true, false));
        assertEquals(PASS, keys.down(-1, 30, true, true));
    }

    @Test public void longPressWithOrWithoutRepeatNeverStarts() {
        keys.down(1, 30, false, true);
        assertEquals(VOLUME_UP, keys.up(1, 30, 530, 500, true, false));
        keys.down(-1, 900, false, true);
        assertEquals(VOLUME_DOWN, keys.down(-1, 900, true, true));
        assertEquals(CONSUME, keys.up(-1, 900, 1220, 500, true, false));
    }

    @Test public void cancelledLostFocusOrUnmatchedPressNeverStarts() {
        keys.down(1, 0, false, true);
        assertEquals(CONSUME, keys.up(1, 0, 50, 500, true, true));
        keys.down(1, 200, false, true);
        assertEquals(CONSUME, keys.up(1, 200, 280, 500, false, false));
        keys.down(1, 300, false, true);
        assertEquals(CONSUME, keys.up(1, 301, 330, 500, true, false));
        keys.down(1, 500, false, true);
        keys.reset();
        assertEquals(PASS, keys.up(1, 500, 600, 500, true, false));
    }

    @Test public void pressingBothKeysCancelsShortcut() {
        keys.down(1, 40, false, true);
        assertEquals(PASS, keys.down(-1, 60, false, true));
        assertEquals(PASS, keys.up(-1, 60, 80, 500, true, false));
        assertEquals(CONSUME, keys.up(1, 40, 90, 500, true, false));
    }
}
