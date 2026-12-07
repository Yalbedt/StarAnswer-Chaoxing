package cn.local.studyhelper;

import org.junit.Test;
import static org.junit.Assert.*;

public final class AppThemePaletteTest {
    @Test public void normalizeAndCycleFourThemes() {
        assertEquals(AppThemePalette.MODE_AUTO, AppThemePalette.normalize(null));
        assertEquals(AppThemePalette.MODE_AUTO, AppThemePalette.normalize("unknown"));
        assertEquals(AppThemePalette.MODE_LIGHT, AppThemePalette.nextMode(AppThemePalette.MODE_AUTO));
        assertEquals(AppThemePalette.MODE_PAPER, AppThemePalette.nextMode(AppThemePalette.MODE_LIGHT));
        assertEquals(AppThemePalette.MODE_DARK, AppThemePalette.nextMode(AppThemePalette.MODE_PAPER));
        assertEquals(AppThemePalette.MODE_AUTO, AppThemePalette.nextMode(AppThemePalette.MODE_DARK));
    }

    @Test public void autoModeFollowsSystemAppearanceAndPalettesStayDistinct() {
        assertSame(AppThemePalette.LIGHT, AppThemePalette.resolve(AppThemePalette.MODE_AUTO, false));
        assertSame(AppThemePalette.DARK, AppThemePalette.resolve(AppThemePalette.MODE_AUTO, true));
        assertSame(AppThemePalette.PAPER, AppThemePalette.resolve(AppThemePalette.MODE_PAPER, true));
        assertFalse(AppThemePalette.LIGHT.dark);
        assertFalse(AppThemePalette.PAPER.dark);
        assertTrue(AppThemePalette.DARK.dark);
        assertNotEquals(AppThemePalette.LIGHT.primary, AppThemePalette.PAPER.primary);
        assertNotEquals(AppThemePalette.LIGHT.windowBg, AppThemePalette.DARK.windowBg);
    }
}
