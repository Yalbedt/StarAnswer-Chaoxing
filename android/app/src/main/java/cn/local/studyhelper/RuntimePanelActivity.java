package cn.local.studyhelper;

import android.app.*;
import android.graphics.Insets;
import android.os.Bundle;
import android.text.*;
import android.view.*;
import android.widget.*;
import java.util.*;

public final class RuntimePanelActivity extends Activity {
    private AppThemePalette palette = AppThemePalette.LIGHT;
    private LinearLayout list;
    private EditText search;
    private List<Question> questions;
    private List<String> logs;
    private boolean journal;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        journal = "log".equals(getIntent().getStringExtra("view"));
        StudyApp app = (StudyApp) getApplication();
        palette = AppThemePalette.current(this, app.store);
        questions = new ArrayList<>(app.previewQuestions);
        logs = RunJournal.read();

        int pad = UiKit.dp(this, 16);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(pad, pad, pad, pad);
        root.setBackgroundColor(palette.windowBg);

        LinearLayout header = new LinearLayout(this);
        header.setGravity(Gravity.CENTER_VERTICAL);
        header.addView(UiKit.text(this, journal ? "运行日志" : "当前页题目预览 · " + questions.size() + " 题", 20, palette.text, true),
                new LinearLayout.LayoutParams(0, -2, 1));
        header.addView(UiKit.compactPill(this, palette, "返回", this::finish), new LinearLayout.LayoutParams(-2, UiKit.dp(this, 34)));
        root.addView(header);

        search = UiKit.field(this, palette, journal ? "筛选日志关键词" : "搜索题目或选项", false);
        root.addView(search, UiKit.fullWidth(this, 44, 10));

        ScrollView scroll = new ScrollView(this);
        list = new LinearLayout(this);
        list.setOrientation(LinearLayout.VERTICAL);
        scroll.addView(list);
        LinearLayout.LayoutParams scrollLp = new LinearLayout.LayoutParams(-1, 0, 1);
        scrollLp.topMargin = UiKit.dp(this, 10);
        root.addView(scroll, scrollLp);

        root.addView(UiKit.primaryButton(this, palette, "返回", this::finish), UiKit.fullWidth(this, 46, 10));
        setContentView(root);
        UiKit.applyWindowChrome(this, palette);
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.ime());
            root.setPadding(pad + bars.left, pad + bars.top, pad + bars.right, pad + bars.bottom);
            return insets;
        });
        search.addTextChangedListener(new TextWatcher() {
            public void beforeTextChanged(CharSequence s, int a, int c, int f) {}
            public void onTextChanged(CharSequence s, int a, int b, int c) { render(); }
            public void afterTextChanged(Editable s) {}
        });
        render();
    }

    private void render() {
        list.removeAllViews();
        String filter = search.getText().toString().trim();
        if (journal) {
            int shown = 0;
            for (String line : logs) {
                if (line.contains(filter)) {
                    row(line);
                    shown++;
                }
            }
            if (shown == 0) row("暂无匹配的运行日志。");
            return;
        }
        int n = 0;
        for (Question q : questions) {
            n++;
            StringBuilder text = new StringBuilder(n + ". " + q.type + "\n" + q.title);
            for (int i = 0; i < q.options.size(); i++) {
                text.append("\n").append((char) ('A' + i)).append(". ").append(q.options.get(i));
            }
            String value = text.toString();
            if (value.contains(filter)) row(value);
        }
        if (questions.isEmpty()) row("请先在学习通悬浮窗中选择「预览当前页题目」。");
    }

    private void row(String text) {
        TextView item = UiKit.text(this, text, journal ? 12.5f : 14f, palette.text, false);
        item.setTextIsSelectable(true);
        item.setPadding(UiKit.dp(this, 12), UiKit.dp(this, 10), UiKit.dp(this, 12), UiKit.dp(this, 10));
        item.setBackground(UiKit.shape(palette.cardBg, palette.border, UiKit.dp(this, 1), UiKit.dp(this, 12)));
        list.addView(item, UiKit.fullWidth(this, -2, 8));
    }
}
