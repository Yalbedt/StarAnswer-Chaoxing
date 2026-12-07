package cn.local.studyhelper;

import android.app.Activity;
import android.content.res.ColorStateList;
import android.graphics.Insets;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.widget.*;

/** Standalone synthetic widgets; this activity does not access another app or a model. */
public final class DemoActivity extends Activity {
    private AppThemePalette palette = AppThemePalette.LIGHT;
    private LinearLayout content;
    private RadioGroup singleGroup, judgmentGroup;
    private final RadioButton[] singleChoices = new RadioButton[3], judgmentChoices = new RadioButton[2];
    private final CheckBox[] multipleChoices = new CheckBox[3];
    private final EditText[] blankInputs = new EditText[2];
    private TextView result;
    private boolean settingValues;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        StudyApp app = (StudyApp) getApplication();
        palette = AppThemePalette.current(this, app.store);

        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        scroll.setBackgroundColor(palette.windowBg);
        scroll.setClipToPadding(false);
        content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(dp(18), dp(14), dp(18), dp(24));
        scroll.addView(content);
        scroll.setOnApplyWindowInsetsListener((view, insets) -> {
            Insets bars = insets.getInsets(WindowInsets.Type.systemBars());
            Insets keyboard = insets.getInsets(WindowInsets.Type.ime());
            view.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, keyboard.bottom));
            return insets;
        });
        setContentView(scroll);
        UiKit.applyWindowChrome(this, palette);
        scroll.requestApplyInsets();

        LinearLayout header = new LinearLayout(this);
        header.setGravity(Gravity.CENTER_VERTICAL);
        header.addView(UiKit.text(this, "本地示例验证", 22, palette.text, true), new LinearLayout.LayoutParams(0, -2, 1));
        header.addView(UiKit.compactPill(this, palette, "返回", this::finish), new LinearLayout.LayoutParams(-2, dp(34)));
        content.addView(header);
        content.addView(UiKit.text(this, "本页都是虚构题目。示例按钮只填写本页，不读取学习通，也不调用模型。", 13, palette.muted, false),
                UiKit.fullWidth(this, -2, 4));

        result = UiKit.text(this, "尚未运行。点击下方按钮可填入本页预设答案。", 13, palette.subText, false);
        result.setPadding(dp(12), dp(10), dp(12), dp(10));
        result.setBackground(UiKit.shape(palette.cardBg, palette.border, dp(1), dp(12)));
        content.addView(result, UiKit.fullWidth(this, -2, 10));

        content.addView(UiKit.primaryButton(this, palette, "本地填答示例", this::fillExample), UiKit.fullWidth(this, 46, 10));

        LinearLayout single = card("1. 单选示例：请选择“蓝色”。");
        singleGroup = new RadioGroup(this);
        singleGroup.setOrientation(LinearLayout.VERTICAL);
        single.addView(singleGroup);
        String[] colors = {"红色", "蓝色", "绿色"};
        for (int i = 0; i < colors.length; i++) {
            RadioButton choice = radio(colors[i]);
            singleChoices[i] = choice;
            singleGroup.addView(choice, new RadioGroup.LayoutParams(-1, dp(44)));
        }
        singleGroup.setOnCheckedChangeListener((group, id) -> changed());

        LinearLayout multiple = card("2. 多选示例：请选择两种水果。");
        String[] items = {"苹果", "梨", "桌子"};
        for (int i = 0; i < items.length; i++) {
            CheckBox choice = new CheckBox(this);
            choice.setId(View.generateViewId());
            choice.setText(items[i]);
            choice.setTextSize(15);
            choice.setTextColor(palette.text);
            choice.setButtonTintList(ColorStateList.valueOf(palette.primary));
            multipleChoices[i] = choice;
            multiple.addView(choice, new LinearLayout.LayoutParams(-1, dp(44)));
            choice.setOnCheckedChangeListener((button, checked) -> changed());
        }

        LinearLayout judgment = card("3. 判断示例：“2 + 2 = 4”。");
        judgmentGroup = new RadioGroup(this);
        judgmentGroup.setOrientation(LinearLayout.VERTICAL);
        judgment.addView(judgmentGroup);
        String[] judgments = {"正确", "错误"};
        for (int i = 0; i < judgments.length; i++) {
            RadioButton choice = radio(judgments[i]);
            judgmentChoices[i] = choice;
            judgmentGroup.addView(choice, new RadioGroup.LayoutParams(-1, dp(44)));
        }
        judgmentGroup.setOnCheckedChangeListener((group, id) -> changed());

        LinearLayout blanks = card("4. 填空示例：按顺序填写“甲”和“乙”。");
        for (int i = 0; i < blankInputs.length; i++) {
            EditText input = UiKit.field(this, palette, "第 " + (i + 1) + " 空", false);
            input.setId(View.generateViewId());
            blankInputs[i] = input;
            blanks.addView(input, UiKit.fullWidth(this, 44, 6));
            input.addTextChangedListener(new TextWatcher() {
                public void beforeTextChanged(CharSequence value, int start, int count, int after) {}
                public void onTextChanged(CharSequence value, int start, int before, int count) {}
                public void afterTextChanged(Editable value) { changed(); }
            });
        }

        LinearLayout row = new LinearLayout(this);
        row.addView(UiKit.tintedButton(this, palette, "核对示例控件", this::verifyExample), UiKit.weight(this, 44, 1, 0, 4));
        row.addView(UiKit.secondaryButton(this, palette, "清空本页示例", this::clearExample), UiKit.weight(this, 44, 1, 4, 0));
        content.addView(row, UiKit.fullWidth(this, -2, 12));

        content.addView(UiKit.text(this, "此页通过只说明示例控件能被填写并读回，不能确认学习通页面适配或答案已保存。", 12, palette.muted, false),
                UiKit.fullWidth(this, -2, 8));
        if (saved != null) restoreExample(saved);
    }

    private int dp(int value) { return UiKit.dp(this, value); }

    private LinearLayout card(String title) {
        LinearLayout card = UiKit.card(this, palette);
        card.addView(UiKit.text(this, title, 15, palette.text, true));
        content.addView(card, UiKit.fullWidth(this, -2, 10));
        return card;
    }

    private RadioButton radio(String title) {
        RadioButton button = new RadioButton(this);
        button.setId(View.generateViewId());
        button.setText(title);
        button.setTextSize(15);
        button.setTextColor(palette.text);
        button.setButtonTintList(ColorStateList.valueOf(palette.primary));
        return button;
    }

    private void changed() {
        if (!settingValues && result != null) {
            result.setTextColor(palette.muted);
            result.setText("示例内容已更改，请点击“核对示例控件”重新检查。");
        }
    }

    private void fillExample() {
        settingValues = true;
        try {
            singleGroup.check(singleChoices[1].getId());
            multipleChoices[0].setChecked(true);
            multipleChoices[1].setChecked(true);
            multipleChoices[2].setChecked(false);
            judgmentGroup.check(judgmentChoices[0].getId());
            blankInputs[0].setText("甲");
            blankInputs[1].setText("乙");
        } finally {
            settingValues = false;
        }
        verifyExample();
    }

    private void verifyExample() {
        boolean single = singleGroup.getCheckedRadioButtonId() == singleChoices[1].getId();
        boolean multiple = multipleChoices[0].isChecked() && multipleChoices[1].isChecked() && !multipleChoices[2].isChecked();
        boolean judgment = judgmentGroup.getCheckedRadioButtonId() == judgmentChoices[0].getId();
        boolean blanks = "甲".contentEquals(blankInputs[0].getText()) && "乙".contentEquals(blankInputs[1].getText());
        boolean passed = single && multiple && judgment && blanks;
        result.setTextColor(passed ? palette.ok : palette.warn);
        result.setText((passed ? "本页示例通过。" : "本页示例尚未全部通过。")
                + "\n单选：" + state(single) + "；多选：" + state(multiple)
                + "；判断：" + state(judgment) + "；填空：" + state(blanks)
                + "。\n此结果仅针对本页示例。");
    }

    private String state(boolean passed) { return passed ? "通过" : "待核对"; }

    private void clearExample() {
        settingValues = true;
        try {
            singleGroup.clearCheck();
            for (CheckBox choice : multipleChoices) choice.setChecked(false);
            judgmentGroup.clearCheck();
            for (EditText input : blankInputs) input.setText("");
        } finally {
            settingValues = false;
        }
        result.setTextColor(palette.muted);
        result.setText("本页示例已清空，可重新运行。其他页面和数据未更改。");
    }

    private int selectedIndex(RadioGroup group, RadioButton[] choices) {
        int id = group.getCheckedRadioButtonId();
        for (int i = 0; i < choices.length; i++) if (choices[i].getId() == id) return i;
        return -1;
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        out.putInt("single", selectedIndex(singleGroup, singleChoices));
        out.putInt("judgment", selectedIndex(judgmentGroup, judgmentChoices));
        boolean[] multiple = new boolean[multipleChoices.length];
        for (int i = 0; i < multiple.length; i++) multiple[i] = multipleChoices[i].isChecked();
        out.putBooleanArray("multiple", multiple);
        String[] blanks = new String[blankInputs.length];
        for (int i = 0; i < blanks.length; i++) blanks[i] = blankInputs[i].getText().toString();
        out.putStringArray("blanks", blanks);
    }

    private void restoreExample(Bundle saved) {
        settingValues = true;
        try {
            int single = saved.getInt("single", -1), judgment = saved.getInt("judgment", -1);
            if (single >= 0 && single < singleChoices.length) singleGroup.check(singleChoices[single].getId());
            if (judgment >= 0 && judgment < judgmentChoices.length) judgmentGroup.check(judgmentChoices[judgment].getId());
            boolean[] multiple = saved.getBooleanArray("multiple");
            if (multiple != null) {
                for (int i = 0; i < Math.min(multiple.length, multipleChoices.length); i++) multipleChoices[i].setChecked(multiple[i]);
            }
            String[] blanks = saved.getStringArray("blanks");
            if (blanks != null) {
                for (int i = 0; i < Math.min(blanks.length, blankInputs.length); i++) blankInputs[i].setText(blanks[i]);
            }
        } finally {
            settingValues = false;
        }
        result.setTextColor(palette.muted);
        result.setText("已恢复本页示例内容，请点击“核对示例控件”检查。");
    }
}
