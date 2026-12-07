package cn.local.studyhelper;

import android.content.Context;
import android.content.res.Configuration;

/**
 * Unified four-mode theme system matching the desktop/mobile Edge extension palettes:
 * auto (follow system) / light (学院蓝) / paper (暖纸翡翠绿) / dark (石墨暗夜冰川蓝).
 */
final class AppThemePalette {
    static final String PREF_KEY = "uiTheme";
    static final String MODE_AUTO = "auto";
    static final String MODE_LIGHT = "light";
    static final String MODE_PAPER = "paper";
    static final String MODE_DARK = "dark";
    static final String[] MODES = {MODE_AUTO, MODE_LIGHT, MODE_PAPER, MODE_DARK};

    final String id;
    final boolean dark;
    final int windowBg;
    final int cardBg;
    final int surfaceBg;
    final int subBg;
    final int border;
    final int inputBg;
    final int inputBorder;
    final int text;
    final int subText;
    final int muted;
    final int primary;
    final int primaryDark;
    final int primaryText;
    final int badgeBg;
    final int badgeText;
    final int badgeBorder;
    final int ok;
    final int okBg;
    final int warn;
    final int warnBg;
    final int danger;
    final int dangerBg;
    final int overlayBg;
    final int navBg;
    final int ripple;

    private AppThemePalette(
            String id, boolean dark,
            int windowBg, int cardBg, int surfaceBg, int subBg, int border,
            int inputBg, int inputBorder, int text, int subText, int muted,
            int primary, int primaryDark, int primaryText,
            int badgeBg, int badgeText, int badgeBorder,
            int ok, int okBg, int warn, int warnBg, int danger, int dangerBg,
            int overlayBg, int navBg, int ripple) {
        this.id = id;
        this.dark = dark;
        this.windowBg = windowBg;
        this.cardBg = cardBg;
        this.surfaceBg = surfaceBg;
        this.subBg = subBg;
        this.border = border;
        this.inputBg = inputBg;
        this.inputBorder = inputBorder;
        this.text = text;
        this.subText = subText;
        this.muted = muted;
        this.primary = primary;
        this.primaryDark = primaryDark;
        this.primaryText = primaryText;
        this.badgeBg = badgeBg;
        this.badgeText = badgeText;
        this.badgeBorder = badgeBorder;
        this.ok = ok;
        this.okBg = okBg;
        this.warn = warn;
        this.warnBg = warnBg;
        this.danger = danger;
        this.dangerBg = dangerBg;
        this.overlayBg = overlayBg;
        this.navBg = navBg;
        this.ripple = ripple;
    }

    static final AppThemePalette LIGHT = new AppThemePalette(
            MODE_LIGHT, false,
            0xFFF4F6FA, 0xFFFFFFFF, 0xFFF8FAFC, 0xFFF1F5F9, 0xFFE2E8F0,
            0xFFFFFFFF, 0xFFCBD5E1, 0xFF0F172A, 0xFF334155, 0xFF64748B,
            0xFF2563EB, 0xFF1D4ED8, 0xFFFFFFFF,
            0xFFEFF6FF, 0xFF1D4ED8, 0xFFBFDBFE,
            0xFF059669, 0xFFECFDF5, 0xFFD97706, 0xFFFFFBEB, 0xFFEF4444, 0xFFFEF2F2,
            0xF5FFFFFF, 0xFFFFFFFF, 0x222563EB);

    static final AppThemePalette PAPER = new AppThemePalette(
            MODE_PAPER, false,
            0xFFF5F4EF, 0xFFFAFAF7, 0xFFF3F2EC, 0xFFEBE9E1, 0xFFE5E2D9,
            0xFFFFFFFF, 0xFFD6D3C9, 0xFF1C1917, 0xFF44403C, 0xFF78716C,
            0xFF059669, 0xFF047857, 0xFFFFFFFF,
            0xFFECFDF5, 0xFF047857, 0xFFA7F3D0,
            0xFF059669, 0xFFECFDF5, 0xFFD97706, 0xFFFFFBEB, 0xFFDC2626, 0xFFFEF2F2,
            0xF5FAFAF7, 0xFFFAFAF7, 0x22059669);

    static final AppThemePalette DARK = new AppThemePalette(
            MODE_DARK, true,
            0xFF09090B, 0xFF18181B, 0xFF111114, 0xFF27272A, 0xFF3F3F46,
            0xFF09090B, 0xFF3F3F46, 0xFFF4F4F5, 0xFFE4E4E7, 0xFFA1A1AA,
            0xFF3B82F6, 0xFF2563EB, 0xFFFFFFFF,
            0x293B82F6, 0xFF93C5FD, 0x593B82F6,
            0xFF34D399, 0x2410B981, 0xFFFBBF24, 0x24F59E0B, 0xFFF87171, 0x24EF4444,
            0xF218181B, 0xFF18181B, 0x33FFFFFF);

    static String normalize(String mode) {
        if (MODE_LIGHT.equals(mode) || MODE_PAPER.equals(mode) || MODE_DARK.equals(mode)) {
            return mode;
        }
        return MODE_AUTO;
    }

    static String nextMode(String mode) {
        String current = normalize(mode);
        for (int i = 0; i < MODES.length; i++) {
            if (MODES[i].equals(current)) {
                return MODES[(i + 1) % MODES.length];
            }
        }
        return MODE_AUTO;
    }

    static AppThemePalette resolve(String mode, boolean systemDark) {
        String normalized = normalize(mode);
        if (MODE_PAPER.equals(normalized)) return PAPER;
        if (MODE_DARK.equals(normalized)) return DARK;
        if (MODE_LIGHT.equals(normalized)) return LIGHT;
        return systemDark ? DARK : LIGHT;
    }

    static AppThemePalette current(Context context, SettingsStore store) {
        return resolve(savedMode(store), isSystemDark(context));
    }

    static String savedMode(SettingsStore store) {
        if (store == null) return MODE_AUTO;
        try {
            return normalize(store.read().optString(PREF_KEY, MODE_AUTO));
        } catch (Exception ignored) {
            return MODE_AUTO;
        }
    }

    static boolean isSystemDark(Context context) {
        if (context == null || context.getResources() == null) return false;
        int mask = context.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        return mask == Configuration.UI_MODE_NIGHT_YES;
    }

    static String shortLabel(String mode) {
        return switch (normalize(mode)) {
            case MODE_LIGHT -> "☀ 浅色";
            case MODE_PAPER -> "✿ 暖纸";
            case MODE_DARK -> "☾ 暗夜";
            default -> "◐ 跟随系统";
        };
    }

    static String description(String mode) {
        return switch (normalize(mode)) {
            case MODE_LIGHT -> "浅色毛玻璃 · 学院蓝";
            case MODE_PAPER -> "暖纸护眼 · 翡翠绿";
            case MODE_DARK -> "石墨暗夜 · 冰川蓝";
            default -> "随系统深浅外观自动切换";
        };
    }
}
