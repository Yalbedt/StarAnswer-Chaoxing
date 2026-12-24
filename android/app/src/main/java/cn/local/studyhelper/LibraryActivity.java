package cn.local.studyhelper;

import android.app.*;
import android.content.*;
import android.content.ClipboardManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.text.*;
import android.view.*;
import android.widget.*;
import org.json.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.*;

/** Local answer management. Document exchange contains answer records, never settings or credentials. */
public final class LibraryActivity extends Activity {
    private static final int IMPORT_FILE = 81, EXPORT_FILE = 82, MAX_FILE_BYTES = CorrectionLibrary.MAX_BYTES;
    private static final String[] FILTER_IDS = {"all", "model", "manual", "platform", "wrong"};
    private static final String[] FILTER_LABELS = {"全部答案", "模型缓存", "人工纠正", "公布答案", "公布答案不一致 / 未答"};

    private StudyApp app;
    private AppThemePalette palette = AppThemePalette.LIGHT;
    private CorrectionLibrary library;
    private EditText search;
    private Spinner filter;
    private TextView counts, status, empty;
    private ListView list;
    private Button export, importFile, clear, undo;
    private final List<CorrectionLibrary.Record> records = new ArrayList<>(), shown = new ArrayList<>();
    private AnswerAdapter adapter;
    private boolean busy, undoAvailable;
    private String pendingExport;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        app = (StudyApp) getApplication();
        if (app.store == null) {
            TextView error = new TextView(this);
            error.setPadding(32, 64, 32, 32);
            error.setText("本机答案库暂时无法读取，请保留应用和数据。");
            setContentView(error);
            return;
        }
        palette = AppThemePalette.current(this, app.store);
        library = new CorrectionLibrary(app.store);
        build();
        reload();
    }

    private int dp(int n) { return UiKit.dp(this, n); }

    private void build() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(palette.windowBg);
        root.setPadding(dp(16), dp(12), dp(16), dp(12));
        setContentView(root);
        UiKit.applyWindowChrome(this, palette);
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars());
            root.setPadding(dp(16) + bars.left, dp(12) + bars.top, dp(16) + bars.right, dp(12) + bars.bottom);
            return insets;
        });

        LinearLayout heading = new LinearLayout(this);
        heading.setGravity(Gravity.CENTER_VERTICAL);
        heading.addView(UiKit.text(this, "题库与纠正", 22, palette.text, true), new LinearLayout.LayoutParams(0, -2, 1));
        heading.addView(UiKit.compactPill(this, palette, "返回", this::finish), new LinearLayout.LayoutParams(-2, dp(34)));
        root.addView(heading, UiKit.fullWidth(this, -2, 0));

        counts = UiKit.text(this, "正在读取本机答案…", 12, palette.subText, false);
        counts.setPadding(dp(12), dp(8), dp(12), dp(8));
        counts.setBackground(UiKit.shape(palette.cardBg, palette.border, dp(1), dp(12)));
        root.addView(counts, UiKit.fullWidth(this, -2, 10));

        search = UiKit.field(this, palette, "搜索题干、选项或答案", false);
        search.setFilters(new InputFilter[]{new InputFilter.LengthFilter(1000)});
        root.addView(search, UiKit.fullWidth(this, 44, 10));

        filter = UiKit.spinner(this, palette, Arrays.asList(FILTER_LABELS));
        root.addView(filter, UiKit.fullWidth(this, 44, 8));

        String selected = getIntent().getStringExtra("filter");
        for (int i = 0; i < FILTER_IDS.length; i++) if (FILTER_IDS[i].equals(selected)) filter.setSelection(i);
        String query = getIntent().getStringExtra("search");
        if (query != null) search.setText(query.substring(0, Math.min(1000, query.length())));
        search.addTextChangedListener(new TextWatcher() {
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            public void onTextChanged(CharSequence s, int start, int before, int count) { filterRecords(); }
            public void afterTextChanged(Editable s) {}
        });
        filter.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            public void onNothingSelected(AdapterView<?> p) {}
            public void onItemSelected(AdapterView<?> p, View view, int position, long id) { filterRecords(); }
        });

        LinearLayout exchange = new LinearLayout(this);
        export = UiKit.tintedButton(this, palette, "导出题库 JSON", this::chooseExport);
        importFile = UiKit.secondaryButton(this, palette, "导入题库 JSON", this::chooseImport);
        exchange.addView(export, UiKit.weight(this, 42, 1, 0, 4));
        exchange.addView(importFile, UiKit.weight(this, 42, 1, 4, 0));
        root.addView(exchange, UiKit.fullWidth(this, -2, 8));

        LinearLayout management = new LinearLayout(this);
        clear = UiKit.dangerButton(this, palette, "清理模型缓存", this::confirmClear);
        undo = UiKit.secondaryButton(this, palette, "撤销上次操作", this::confirmUndo);
        management.addView(clear, UiKit.weight(this, 42, 1, 0, 4));
        management.addView(undo, UiKit.weight(this, 42, 1, 4, 0));
        root.addView(management, UiKit.fullWidth(this, -2, 6));

        status = UiKit.text(this, "点开一道题可查看、复制或修改答案。", 12, palette.muted, false);
        status.setMaxLines(4);
        root.addView(status, UiKit.fullWidth(this, -2, 8));

        FrameLayout results = new FrameLayout(this);
        empty = UiKit.text(this, "", 13.5f, palette.muted, false);
        empty.setGravity(Gravity.CENTER);
        empty.setPadding(dp(18), dp(24), dp(18), dp(24));
        results.addView(empty, new FrameLayout.LayoutParams(-1, -1));
        list = new ListView(this);
        list.setDivider(null);
        list.setDividerHeight(dp(8));
        list.setBackgroundColor(Color.TRANSPARENT);
        adapter = new AnswerAdapter();
        list.setAdapter(adapter);
        list.setEmptyView(empty);
        results.addView(list, new FrameLayout.LayoutParams(-1, -1));
        LinearLayout.LayoutParams listLp = new LinearLayout.LayoutParams(-1, 0, 1);
        listLp.topMargin = dp(8);
        root.addView(results, listLp);
        list.setOnItemClickListener((p, v, position, id) -> {
            if (position >= 0 && position < shown.size()) showRecord(shown.get(position));
        });
    }

    private boolean alive() { return !isFinishing() && !isDestroyed(); }
    private interface Work<T> { T run() throws Exception; }
    private interface Completed<T> { void accept(T result) throws Exception; }

    private <T> void background(String message, Work<T> work, Completed<T> complete) {
        if (busy || !alive()) return;
        busy = true;
        status.setText(message);
        updateButtons();
        app.worker.execute(() -> {
            try {
                T result = work.run();
                runOnUiThread(() -> {
                    if (!alive()) return;
                    busy = false;
                    updateButtons();
                    try { complete.accept(result); } catch (Exception error) { showFailure(error); }
                });
            } catch (Exception error) {
                runOnUiThread(() -> {
                    if (!alive()) return;
                    busy = false;
                    updateButtons();
                    showFailure(error);
                });
            }
        });
    }

    private void updateButtons() {
        if (export == null) return;
        export.setEnabled(!busy);
        importFile.setEnabled(!busy);
        clear.setEnabled(!busy);
        undo.setEnabled(!busy && undoAvailable);
        list.setEnabled(!busy);
    }

    private String safeError(Exception error) {
        String m = error.getMessage();
        return m != null && m.length() < 250 && m.matches("(?s).*[\u4e00-\u9fff].*")
                && !m.matches("(?is).*(?:access.?token|refresh.?token|api.?key|Bearer|client.?secret).*")
                ? m : "操作未完成，请检查文件格式和题目内容后重试。";
    }

    private void showFailure(Exception error) {
        status.setText(safeError(error));
        UiKit.dialog(this, palette).setMessage(safeError(error)).setPositiveButton("知道了", null).show();
    }

    private static final class Snapshot {
        final List<CorrectionLibrary.Record> records;
        final JSONObject stats;
        final boolean undo;
        Snapshot(List<CorrectionLibrary.Record> records, JSONObject stats, boolean undo) {
            this.records = records; this.stats = stats; this.undo = undo;
        }
    }

    private void reload() {
        background("正在读取本机答案…", () -> new Snapshot(library.list(), library.stats(), library.canUndo()), snapshot -> {
            records.clear();
            records.addAll(snapshot.records);
            undoAvailable = snapshot.undo;
            int legacy = snapshot.stats.optInt("legacyCount");
            counts.setText("模型缓存 " + snapshot.stats.optInt("modelCount") + " 条 · 纠正 / 公布答案 "
                    + snapshot.stats.optInt("correctionCount") + " 条"
                    + (legacy > 0 ? "\n另有 " + legacy + " 条旧记录缺少题干，已保留；列表和导出仅包含题目完整的记录。" : ""));
            filterRecords();
            updateButtons();
            status.setText("点开一道题可查看、复制或修改答案。");
        });
    }

    private void filterRecords() {
        if (adapter == null) return;
        String query = Question.clean(search.getText().toString()).toLowerCase(Locale.ROOT);
        int selected = Math.max(0, filter.getSelectedItemPosition());
        shown.clear();
        int reviewKnown = 0;
        for (CorrectionLibrary.Record record : records) {
            if (record.mineKnown && "platform".equals(record.source)) reviewKnown++;
            if (selected == 1 && !"model".equals(record.source)
                    || selected == 2 && !"manual".equals(record.source)
                    || selected == 3 && !"platform".equals(record.source)
                    || selected == 4 && !(record.mineKnown && record.mismatched && "platform".equals(record.source))) continue;
            String haystack = (record.question.title + " " + String.join(" ", record.question.options) + " " + record.answer).toLowerCase(Locale.ROOT);
            if (!query.isEmpty() && !haystack.contains(query)) continue;
            shown.add(record);
        }
        adapter.notifyDataSetChanged();
        empty.setText(selected == 4 && reviewKnown == 0
                ? "尚无可对比的已公布答案记录。\n请先从试卷详情导入明确公布的答案与原作答记录。"
                : records.isEmpty() ? "还没有题目完整的答案记录。\n识题获取答案或导入题库后，可在这里查看。" : "没有匹配的题目。");
    }

    private String source(String id) {
        return "platform".equals(id) ? "平台公布" : "manual".equals(id) ? "人工纠正" : "模型缓存";
    }

    private String date(long millis) {
        return millis <= 0 ? "时间未记录" : new SimpleDateFormat("MM-dd HH:mm", Locale.CHINA).format(new Date(millis));
    }

    private final class AnswerAdapter extends BaseAdapter {
        public int getCount() { return shown.size(); }
        public Object getItem(int position) { return shown.get(position); }
        public long getItemId(int position) { return position; }

        public View getView(int position, View convertView, ViewGroup parent) {
            LinearLayout row;
            TextView meta, badge, title, answer;
            if (convertView instanceof LinearLayout) {
                row = (LinearLayout) convertView;
                LinearLayout top = (LinearLayout) row.getChildAt(0);
                meta = (TextView) top.getChildAt(0);
                badge = (TextView) top.getChildAt(1);
                title = (TextView) row.getChildAt(1);
                answer = (TextView) row.getChildAt(2);
            } else {
                row = new LinearLayout(LibraryActivity.this);
                row.setOrientation(LinearLayout.VERTICAL);
                row.setPadding(dp(14), dp(10), dp(14), dp(12));
                row.setBackground(UiKit.shape(palette.cardBg, palette.border, dp(1), dp(14)));
                LinearLayout top = new LinearLayout(LibraryActivity.this);
                top.setGravity(Gravity.CENTER_VERTICAL);
                meta = UiKit.text(LibraryActivity.this, "", 11, palette.muted, false);
                badge = UiKit.badge(LibraryActivity.this, "", palette.badgeBg, palette.badgeText, palette.badgeBorder);
                top.addView(meta, new LinearLayout.LayoutParams(0, -2, 1));
                top.addView(badge, new LinearLayout.LayoutParams(-2, -2));
                title = UiKit.text(LibraryActivity.this, "", 14, palette.text, true);
                title.setMaxLines(3);
                title.setEllipsize(TextUtils.TruncateAt.END);
                answer = UiKit.text(LibraryActivity.this, "", 13.5f, palette.ok, true);
                answer.setMaxLines(2);
                answer.setEllipsize(TextUtils.TruncateAt.END);
                row.addView(top);
                row.addView(title, UiKit.fullWidth(LibraryActivity.this, -2, 6));
                row.addView(answer, UiKit.fullWidth(LibraryActivity.this, -2, 4));
            }
            CorrectionLibrary.Record r = shown.get(position);
            meta.setText(r.question.type + " · " + date(r.at)
                    + (r.mineKnown && "platform".equals(r.source) ? (r.mismatched ? " · 原答有出入" : " · 原答一致") : ""));
            badge.setText(source(r.source));
            boolean isCorrection = "platform".equals(r.source) || "manual".equals(r.source);
            badge.setTextColor(isCorrection ? palette.badgeText : palette.muted);
            badge.setBackground(UiKit.shape(isCorrection ? palette.badgeBg : palette.subBg,
                    isCorrection ? palette.badgeBorder : palette.border, dp(1), dp(99)));
            title.setText(r.question.title);
            answer.setText("答案：" + r.answer);
            return row;
        }
    }

    private String questionText(CorrectionLibrary.Record record) {
        StringBuilder value = new StringBuilder(record.question.type + "\n" + record.question.title);
        for (int i = 0; i < record.question.options.size(); i++) {
            value.append("\n").append((char) ('A' + i)).append(". ").append(record.question.options.get(i));
        }
        if (record.mineKnown) value.append("\n\n原作答：").append(record.mine.isEmpty() ? "未作答" : record.mine);
        value.append("\n\n来源：").append(source(record.source));
        return value.toString();
    }

    private void showRecord(CorrectionLibrary.Record record) {
        if (busy) return;
        ScrollView scroll = new ScrollView(this);
        LinearLayout box = new LinearLayout(this);
        box.setPadding(dp(20), dp(10), dp(20), dp(12));
        box.setOrientation(LinearLayout.VERTICAL);
        scroll.addView(box);
        box.addView(UiKit.text(this, questionText(record), 13.5f, palette.text, false));
        box.addView(UiKit.text(this, "当前答案 / 手动纠正", 12, palette.muted, true), UiKit.fullWidth(this, -2, 10));
        EditText answer = UiKit.field(this, palette, "输入正确答案", false);
        answer.setSingleLine(false);
        answer.setGravity(Gravity.TOP | Gravity.START);
        answer.setMinLines(3);
        answer.setMaxLines(8);
        answer.setText(record.answer);
        box.addView(answer, UiKit.fullWidth(this, 130, 6));
        Button remove = UiKit.dangerButton(this, palette, "撤销纠正并清除此题缓存", null);
        box.addView(remove, UiKit.fullWidth(this, 44, 10));

        AlertDialog dialog = UiKit.dialog(this, palette)
                .setTitle("查看与纠正")
                .setView(scroll)
                .setNegativeButton("关闭", null)
                .setNeutralButton("复制答案", null)
                .setPositiveButton("保存纠正", null)
                .create();
        dialog.setOnShowListener(d -> {
            dialog.getButton(AlertDialog.BUTTON_NEUTRAL).setOnClickListener(v -> {
                ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE))
                        .setPrimaryClip(ClipData.newPlainText("学习辅助答案", answer.getText().toString()));
                Toast.makeText(this, "答案已复制。", Toast.LENGTH_SHORT).show();
            });
            dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v -> {
                if (busy) return;
                String proposed = answer.getText().toString();
                try { record.question.validateAnswer(proposed); }
                catch (Exception error) { answer.setError(safeError(error)); return; }
                background("正在保存纠正…", () -> library.save(record.question,
                        record.namespace.isEmpty() ? activeNamespace() : record.namespace, proposed, "manual"), result -> {
                    dialog.dismiss();
                    libraryChanged();
                    Toast.makeText(this, result.summary(), Toast.LENGTH_LONG).show();
                    reload();
                });
            });
        });
        remove.setOnClickListener(v -> {
            if (busy) return;
            UiKit.dialog(this, palette)
                    .setTitle("撤销此题纠正与缓存")
                    .setMessage("会移除此题的纠正答案和对应模型缓存，避免旧答案再次出现。其他题目保持不变。可在题库中撤销本次操作。")
                    .setNegativeButton("取消", null)
                    .setPositiveButton("确认撤销", (d, w) -> background("正在撤销此题记录…",
                            () -> library.remove(record.identity), result -> {
                                dialog.dismiss();
                                libraryChanged();
                                Toast.makeText(this, result.summary(), Toast.LENGTH_LONG).show();
                                reload();
                            }))
                    .show();
        });
        dialog.show();
    }

    private void libraryChanged() {
        StudyService service = StudyService.connected();
        if (service != null) service.onAnswerLibraryChanged();
    }

    private String activeNamespace() throws Exception {
        JSONObject root = app.store.read();
        String provider = root.optString("provider", "deepseek");
        if ("chatgpt".equals(provider)) {
            String account = root.optString("activeAccount"), model = root.optString("chatgptModel");
            return account.isEmpty() || model.isEmpty() ? "" : "chatgpt:" + account + ":" + model;
        }
        JSONObject profiles = root.optJSONObject("apiProfiles");
        JSONObject profile = profiles == null ? null : profiles.optJSONObject(provider);
        return profile == null ? "" : new ModelClient(Net.HTTP).namespace(profile);
    }

    private void confirmClear() {
        if (busy) return;
        UiKit.dialog(this, palette)
                .setTitle("清理模型缓存")
                .setMessage("只移除模型缓存，保留人工纠正和平台公布答案。清理后可使用“撤销上次操作”恢复；不会更改学习通页面答案。")
                .setNegativeButton("取消", null)
                .setPositiveButton("确认清理", (d, w) -> background("正在清理模型缓存…", library::clearModelCache, result -> {
                    libraryChanged();
                    Toast.makeText(this, result.summary(), Toast.LENGTH_LONG).show();
                    reload();
                }))
                .show();
    }

    private void confirmUndo() {
        if (busy || !undoAvailable) return;
        UiKit.dialog(this, palette)
                .setTitle("撤销上次题库操作")
                .setMessage("恢复上次编辑、导入或清理前的答案库。如果之后已有新答案变化，将保留新数据并停止撤销。")
                .setNegativeButton("取消", null)
                .setPositiveButton("确认恢复", (d, w) -> background("正在恢复答案库…", library::undo, result -> {
                    libraryChanged();
                    Toast.makeText(this, "上次题库操作已撤销。", Toast.LENGTH_LONG).show();
                    reload();
                }))
                .show();
    }

    private void chooseExport() {
        background("正在准备只含题目与答案的文件…", library::exportJson, json -> {
            pendingExport = json;
            String filename = "学习助手题库-" + new SimpleDateFormat("yyyyMMdd-HHmmss", Locale.ROOT).format(new Date()) + ".json";
            try {
                startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                        .setType("application/json")
                        .addCategory(Intent.CATEGORY_OPENABLE)
                        .putExtra(Intent.EXTRA_TITLE, filename), EXPORT_FILE);
                status.setText("请选择保存位置。文件不含模型账号、Key 或登录凭据。");
            } catch (ActivityNotFoundException error) {
                pendingExport = null;
                throw new Exception("手机没有可用的文件保存程序。");
            }
        });
    }

    private void chooseImport() {
        if (busy) return;
        try {
            startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .setType("*/*")
                    .addCategory(Intent.CATEGORY_OPENABLE)
                    .putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/json", "text/plain", "application/octet-stream"}), IMPORT_FILE);
        } catch (ActivityNotFoundException error) {
            showFailure(new Exception("手机没有可用的文件选择程序。"));
        }
    }

    private String readFile(Uri uri) throws Exception {
        try (InputStream input = getContentResolver().openInputStream(uri);
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            if (input == null) throw new IOException("文件无法读取。");
            byte[] buffer = new byte[8192];
            int count;
            while ((count = input.read(buffer)) != -1) {
                if (out.size() + count > MAX_FILE_BYTES) throw new IOException("答案库文件过大，请选择 4 MB 以内的文件。");
                out.write(buffer, 0, count);
            }
            return out.toString("UTF-8");
        }
    }

    private static final class ImportPreview {
        final String text;
        final int count;
        ImportPreview(String text, int count) { this.text = text; this.count = count; }
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (result != RESULT_OK || data == null || data.getData() == null) {
            if (request == EXPORT_FILE) pendingExport = null;
            return;
        }
        Uri uri = data.getData();
        if (request == EXPORT_FILE) {
            String prepared = pendingExport;
            pendingExport = null;
            background("正在保存题库文件…", () -> {
                String json = prepared == null ? library.exportJson() : prepared;
                byte[] exportBytes = json.getBytes(StandardCharsets.UTF_8);
                try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                    if (out == null) throw new IOException("文件无法保存。");
                    out.write(exportBytes);
                }
                return exportBytes.length;
            }, saved -> {
                status.setText(saved > MAX_FILE_BYTES ? "题库已导出，文件超过 4 MB 的导入上限，请保留本机数据。" :
                        "题库已导出，不含账号、Key、登录凭据或应用设置。");
                Toast.makeText(this, "题库文件已保存。", Toast.LENGTH_LONG).show();
            });
        }
        if (request == IMPORT_FILE) {
            background("正在检查题库文件…", () -> {
                String json = readFile(uri);
                JSONObject value = new JSONObject(json);
                if (!"studyhelper.answer-library".equals(value.optString("schema")) || value.optInt("version") != 1) {
                    throw new Exception("请选择由助手导出的题库 JSON 文件。");
                }
                int count = value.getJSONArray("records").length();
                if (count < 1 || count > CorrectionLibrary.MAX_IMPORT) throw new Exception("一次可导入 1 至 " + CorrectionLibrary.MAX_IMPORT + " 条答案。");
                return new ImportPreview(json, count);
            }, preview -> UiKit.dialog(this, palette)
                    .setTitle("导入 " + preview.count + " 条答案记录")
                    .setMessage("导入会更新匹配题目的记录。人工纠正或公布答案会同步替换对应模型缓存；文件中无关设置不会导入。冲突或格式错误时不会写入答案。可撤销本次导入。")
                    .setNegativeButton("取消", null)
                    .setPositiveButton("确认导入", (d, w) -> background("正在导入并同步答案缓存…",
                            () -> library.importJson(preview.text, activeNamespace()), imported -> {
                                libraryChanged();
                                Toast.makeText(this, imported.summary(), Toast.LENGTH_LONG).show();
                                reload();
                            }))
                    .show());
        }
    }
}
