package cn.local.studyhelper;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsetsController;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.Spinner;
import android.widget.Switch;
import android.widget.TextView;
import java.util.List;

/** Shared native Material-inspired UI builders styled by AppThemePalette (zero external dependencies). */
final class UiKit {
    private UiKit() {}

    static int dp(Context context, int value) {
        return Math.round(value * context.getResources().getDisplayMetrics().density);
    }

    @SuppressWarnings("deprecation")
    static void applyWindowChrome(Activity activity, AppThemePalette palette) {
        try {
            Window window = activity.getWindow();
            if (window == null) return;
            window.setStatusBarColor(palette.windowBg);
            window.setNavigationBarColor(palette.navBg);
            View decor = window.peekDecorView();
            if (decor != null) {
                WindowInsetsController controller = decor.getWindowInsetsController();
                if (controller != null) {
                    int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                            | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                    controller.setSystemBarsAppearance(palette.dark ? 0 : mask, mask);
                }
            }
        } catch (Throwable ignored) {}
    }

    static AlertDialog.Builder dialog(Context context, AppThemePalette palette) {
        int themeRes = palette.dark
                ? android.R.style.Theme_Material_Dialog_Alert
                : android.R.style.Theme_Material_Light_Dialog_Alert;
        return new AlertDialog.Builder(context, themeRes);
    }

    static GradientDrawable shape(int fill, int strokeColor, int strokePx, int radiusPx) {
        GradientDrawable drawable = new GradientDrawable();
        drawable.setColor(fill);
        drawable.setCornerRadius(radiusPx);
        if (strokePx > 0) drawable.setStroke(strokePx, strokeColor);
        return drawable;
    }

    static Drawable ripple(int fill, int strokeColor, int strokePx, int radiusPx, int rippleColor) {
        GradientDrawable content = shape(fill, strokeColor, strokePx, radiusPx);
        GradientDrawable mask = shape(0xFFFFFFFF, 0, 0, radiusPx);
        return new RippleDrawable(ColorStateList.valueOf(rippleColor), content, mask);
    }

    static LinearLayout card(Context context, AppThemePalette p) {
        LinearLayout box = new LinearLayout(context);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(context, 16), dp(context, 14), dp(context, 16), dp(context, 16));
        box.setBackground(shape(p.cardBg, p.border, dp(context, 1), dp(context, 18)));
        box.setElevation(dp(context, p.dark ? 1 : 2));
        return box;
    }

    static LinearLayout softPanel(Context context, AppThemePalette p) {
        LinearLayout box = new LinearLayout(context);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(context, 12), dp(context, 10), dp(context, 12), dp(context, 10));
        box.setBackground(shape(p.surfaceBg, p.border, dp(context, 1), dp(context, 12)));
        return box;
    }

    static TextView text(Context context, String value, float sp, int color, boolean bold) {
        TextView view = new TextView(context);
        view.setText(value);
        view.setTextSize(sp);
        view.setTextColor(color);
        if (bold) view.setTypeface(Typeface.DEFAULT_BOLD);
        return view;
    }

    static TextView badge(Context context, String label, int bg, int fg, int border) {
        TextView view = new TextView(context);
        view.setText(label);
        view.setTextSize(11);
        view.setTextColor(fg);
        view.setTypeface(Typeface.DEFAULT_BOLD);
        view.setGravity(Gravity.CENTER);
        view.setPadding(dp(context, 9), dp(context, 3), dp(context, 9), dp(context, 3));
        view.setBackground(shape(bg, border, dp(context, 1), dp(context, 99)));
        return view;
    }

    static Button primaryButton(Context context, AppThemePalette p, String label, Runnable onClick) {
        return styledButton(context, label, p.primary, p.primaryDark, 0, p.primaryText, 0x33FFFFFF, 14, true, onClick);
    }

    static Button secondaryButton(Context context, AppThemePalette p, String label, Runnable onClick) {
        return styledButton(context, label, p.subBg, p.border, dp(context, 1), p.subText, p.ripple, 13, false, onClick);
    }

    static Button tintedButton(Context context, AppThemePalette p, String label, Runnable onClick) {
        return styledButton(context, label, p.badgeBg, p.badgeBorder, dp(context, 1), p.badgeText, p.ripple, 13, true, onClick);
    }

    static Button dangerButton(Context context, AppThemePalette p, String label, Runnable onClick) {
        return styledButton(context, label, p.dangerBg, p.danger, dp(context, 1), p.danger, 0x22EF4444, 13, true, onClick);
    }

    static Button compactPill(Context context, AppThemePalette p, String label, Runnable onClick) {
        Button b = styledButton(context, label, p.subBg, p.border, dp(context, 1), p.subText, p.ripple, 11.5f, true, onClick);
        b.setPadding(dp(context, 11), dp(context, 4), dp(context, 11), dp(context, 4));
        b.setMinHeight(dp(context, 32));
        b.setMinimumHeight(dp(context, 32));
        b.setMinWidth(0);
        b.setMinimumWidth(0);
        return b;
    }

    private static Button styledButton(
            Context context, String label, int bg, int borderColor, int borderPx,
            int textColor, int rippleColor, float sp, boolean bold, Runnable onClick) {
        Button button = new Button(context);
        button.setText(label);
        button.setAllCaps(false);
        button.setTextSize(sp);
        button.setTextColor(textColor);
        if (bold) button.setTypeface(Typeface.DEFAULT_BOLD);
        button.setStateListAnimator(null);
        button.setGravity(Gravity.CENTER);
        button.setPadding(dp(context, 14), dp(context, 8), dp(context, 14), dp(context, 8));
        button.setBackground(ripple(bg, borderColor, borderPx, dp(context, 12), rippleColor));
        if (onClick != null) button.setOnClickListener(v -> onClick.run());
        return button;
    }

    static EditText field(Context context, AppThemePalette p, String hint, boolean secret) {
        EditText edit = new EditText(context);
        edit.setTextSize(14);
        edit.setHint(hint);
        edit.setTextColor(p.text);
        edit.setHintTextColor(p.muted);
        edit.setSingleLine(true);
        edit.setPadding(dp(context, 12), dp(context, 10), dp(context, 12), dp(context, 10));
        edit.setBackground(shape(p.inputBg, p.inputBorder, dp(context, 1), dp(context, 11)));
        if (secret) edit.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        else edit.setInputType(InputType.TYPE_CLASS_TEXT);
        edit.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
        return edit;
    }

    static Spinner spinner(Context context, AppThemePalette p, List<String> values) {
        Spinner spinner = new Spinner(context);
        spinner.setBackground(shape(p.inputBg, p.inputBorder, dp(context, 1), dp(context, 11)));
        spinner.setPadding(dp(context, 8), dp(context, 4), dp(context, 8), dp(context, 4));
        setSpinnerItems(context, spinner, p, values);
        return spinner;
    }

    static void setSpinnerItems(Context context, Spinner spinner, AppThemePalette p, List<String> values) {
        ArrayAdapter<String> adapter = new ArrayAdapter<>(context, android.R.layout.simple_spinner_item, values) {
            @Override public View getView(int position, View convertView, ViewGroup parent) {
                View view = super.getView(position, convertView, parent);
                if (view instanceof TextView tv) {
                    tv.setTextColor(p.text);
                    tv.setTextSize(14);
                    tv.setPadding(dp(context, 6), dp(context, 6), dp(context, 6), dp(context, 6));
                }
                return view;
            }

            @Override public View getDropDownView(int position, View convertView, ViewGroup parent) {
                View view = super.getDropDownView(position, convertView, parent);
                view.setBackgroundColor(p.cardBg);
                if (view instanceof TextView tv) {
                    tv.setTextColor(p.text);
                    tv.setTextSize(14);
                    tv.setPadding(dp(context, 14), dp(context, 12), dp(context, 14), dp(context, 12));
                }
                return view;
            }
        };
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinner.setAdapter(adapter);
    }

    static Switch toggle(Context context, AppThemePalette p, String label) {
        Switch sw = new Switch(context);
        sw.setText(label);
        sw.setTextSize(14);
        sw.setTextColor(p.text);
        sw.setPadding(0, dp(context, 8), 0, dp(context, 8));
        int[][] states = {{android.R.attr.state_checked}, {-android.R.attr.state_checked}};
        sw.setThumbTintList(new ColorStateList(states, new int[]{p.primary, p.muted}));
        sw.setTrackTintList(new ColorStateList(states, new int[]{p.badgeBorder, p.border}));
        return sw;
    }

    static LinearLayout.LayoutParams fullWidth(Context context, int heightDp, int topMarginDp) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                heightDp > 0 ? dp(context, heightDp) : heightDp);
        lp.topMargin = dp(context, topMarginDp);
        return lp;
    }

    static LinearLayout.LayoutParams weight(Context context, int heightDp, float weight, int leftDp, int rightDp) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                0, heightDp > 0 ? dp(context, heightDp) : heightDp, weight);
        lp.leftMargin = dp(context, leftDp);
        lp.rightMargin = dp(context, rightDp);
        return lp;
    }

    static String appVersionLabel(Context context) {
        try {
            String name = context.getPackageManager().getPackageInfo(context.getPackageName(), 0).versionName;
            if (name != null && !name.isEmpty()) return "v" + name.replace("-preview", "");
        } catch (Exception ignored) {}
        return "";
    }
}
