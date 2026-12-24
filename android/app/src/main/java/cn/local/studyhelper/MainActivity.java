package cn.local.studyhelper;

import android.app.*;
import android.content.*;
import android.content.res.ColorStateList;
import android.graphics.*;
import android.graphics.drawable.ColorDrawable;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.text.InputType;
import android.view.*;
import android.widget.*;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.*;
import com.google.mlkit.vision.text.chinese.ChineseTextRecognizerOptions;
import org.json.*;
import java.io.*;
import java.util.*;

public final class MainActivity extends Activity {
    private static final String EDGE_PACKAGE = "com.microsoft.emmx";
    private static final String CHAOXING_WEB_URL = "https://i.chaoxing.com/";
    private static final String BRIDGE_SETUP_URL = "http://127.0.0.1:17361/setup";
    private static final String STATE_TAB = "selected_tab";
    private static final String STATE_GUIDE_CHECKED = "launch_guide_checked";

    private StudyApp app;
    private AppThemePalette palette = AppThemePalette.LIGHT;
    private String themeMode = AppThemePalette.MODE_AUTO;
    private int selectedTab = 0;
    private boolean launchGuideChecked;
    private AlertDialog launchGuideDialog;

    private final View[] tabPages = new View[4];
    private final LinearLayout[] navItems = new LinearLayout[4];
    private final TextView[] navIcons = new TextView[4];
    private final TextView[] navLabels = new TextView[4];

    private LinearLayout apiBox, subBox, delayBox, formatBox;
    private Button segApiBtn, segSubBtn, themeQuickBtn;
    private Spinner apiPlatform, format, accounts, models;
    private EditText base, key, apiModel, tokens, manualAnswer, requestDelay;
    private TextView connection, permission, lastQuestion, apiStatus, modelSummaryText;
    private TextView edgeStatusBadge, edgeInstallHint, appStatusBadge;
    private TextView libModelCount, libManualCount, libPlatformCount;
    private Switch autoFill, combineRequests, visionInput, showOverlay;
    private Button stopHiddenTask;
    private CompoundButton volumeControl;

    private JSONArray presets = new JSONArray(), accountRows = new JSONArray(), modelRows = new JSONArray();
    private String selectedProvider = "deepseek", selectedApiPlatform = "deepseek", loadedBase = "", loadedKey = "", selectedAccount = "";
    private boolean loading, preparingLogin;
    private Question last;
    private Net.Cancel taskCancel;
    private final Handler handler = new Handler(Looper.getMainLooper());

    private final BroadcastReceiver stateChanged = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            if (isFinishing() || isDestroyed()) return;
            String action = i.getAction();
            if ((getPackageName() + ".AUTH_CHANGED").equals(action)) {
                preparingLogin = false;
                refreshAccounts();
                if (connection != null && !AuthService.status.isEmpty()) connection.setText(AuthService.status);
            }
            refreshStatusIndicators();
        }
    };

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        if (saved != null) {
            selectedTab = Math.max(0, Math.min(3, saved.getInt(STATE_TAB, 0)));
            launchGuideChecked = saved.getBoolean(STATE_GUIDE_CHECKED, false);
        }
        app = (StudyApp) getApplication();
        if (app.store == null) {
            TextView error = new TextView(this);
            error.setPadding(32, 64, 32, 32);
            error.setText(app.startupError);
            setContentView(error);
            return;
        }
        try {
            presets = new JSONArray(readAsset("providers.json"));
            themeMode = AppThemePalette.savedMode(app.store);
            palette = AppThemePalette.resolve(themeMode, AppThemePalette.isSystemDark(this));
            build();
            scheduleLaunchGuideIfNeeded();
        } catch (Throwable e) {
            android.util.Log.e("StarAnswer", "MainActivity UI init failed", e);
            ServiceHealth.failure(this, e);
            String detail = e.getClass().getSimpleName() + (e.getMessage() == null ? "" : ": " + e.getMessage());
            new AlertDialog.Builder(this)
                    .setTitle("界面初始化失败")
                    .setMessage("请保留应用勿卸载。\n错误详情：" + detail)
                    .setPositiveButton("关闭", (d, w) -> finish())
                    .show();
        }
        IntentFilter filter = new IntentFilter();
        filter.addAction(getPackageName() + ".AUTH_CHANGED");
        filter.addAction(getPackageName() + BrowserBridgeService.ACTION_CHANGED);
        filter.addAction(getPackageName() + StudyService.ACTION_OVERLAY_CHANGED);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(stateChanged, filter, Context.RECEIVER_NOT_EXPORTED);
        else registerReceiver(stateChanged, filter);
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        out.putInt(STATE_TAB, selectedTab);
        out.putBoolean(STATE_GUIDE_CHECKED, launchGuideChecked);
    }

    private int dp(int value) { return UiKit.dp(this, value); }

    private void rebuildUi() {
        try {
            dismissLaunchGuideDialog();
            palette = AppThemePalette.resolve(themeMode, AppThemePalette.isSystemDark(this));
            build();
            refreshStatusIndicators();
            refreshLibraryStats();
        } catch (Exception e) {
            alert("主题切换未完成，请重试。");
        }
    }

    private void selectThemeMode(String nextMode) {
        themeMode = AppThemePalette.normalize(nextMode);
        try {
            app.store.change(r -> r.put(AppThemePalette.PREF_KEY, themeMode));
        } catch (Exception ignored) {}
        StudyService service = StudyService.connected();
        if (service != null) service.refreshTheme();
        rebuildUi();
    }

    private void build() throws Exception {
        LinearLayout shell = new LinearLayout(this);
        shell.setOrientation(LinearLayout.VERTICAL);
        shell.setBackgroundColor(palette.windowBg);

        // Top app bar
        LinearLayout topBar = new LinearLayout(this);
        topBar.setOrientation(LinearLayout.HORIZONTAL);
        topBar.setGravity(Gravity.CENTER_VERTICAL);
        topBar.setPadding(dp(18), dp(12), dp(16), dp(10));
        topBar.setBackgroundColor(palette.windowBg);

        LinearLayout titleWrap = new LinearLayout(this);
        titleWrap.setOrientation(LinearLayout.HORIZONTAL);
        titleWrap.setGravity(Gravity.CENTER_VERTICAL);
        ImageView brandIcon = new ImageView(this);
        brandIcon.setImageResource(R.drawable.ic_brand_mark);
        brandIcon.setScaleType(ImageView.ScaleType.FIT_CENTER);
        brandIcon.setContentDescription("星答图标");
        LinearLayout.LayoutParams iconLp = new LinearLayout.LayoutParams(dp(28), dp(28));
        iconLp.rightMargin = dp(9);
        titleWrap.addView(brandIcon, iconLp);
        titleWrap.addView(UiKit.text(this, "星答", 20, palette.text, true));
        TextView verBadge = UiKit.badge(this, UiKit.appVersionLabel(this), palette.badgeBg, palette.badgeText, palette.badgeBorder);
        LinearLayout.LayoutParams verLp = new LinearLayout.LayoutParams(-2, -2);
        verLp.leftMargin = dp(8);
        titleWrap.addView(verBadge, verLp);
        topBar.addView(titleWrap, new LinearLayout.LayoutParams(0, -2, 1));

        Button guideQuickBtn = UiKit.compactPill(this, palette, "说明", () -> showLaunchGuideDialog(true));
        LinearLayout.LayoutParams guideLp = new LinearLayout.LayoutParams(-2, dp(32));
        guideLp.rightMargin = dp(6);
        topBar.addView(guideQuickBtn, guideLp);

        themeQuickBtn = UiKit.compactPill(this, palette, AppThemePalette.shortLabel(themeMode),
                () -> selectThemeMode(AppThemePalette.nextMode(themeMode)));
        topBar.addView(themeQuickBtn, new LinearLayout.LayoutParams(-2, dp(32)));
        shell.addView(topBar, new LinearLayout.LayoutParams(-1, -2));

        // Tab content host
        FrameLayout contentHost = new FrameLayout(this);
        tabPages[0] = buildHomeTab();
        tabPages[1] = buildModelTab();
        tabPages[2] = buildLibraryTab();
        tabPages[3] = buildAppearanceTab();
        for (View page : tabPages) {
            contentHost.addView(page, new FrameLayout.LayoutParams(-1, -1));
        }
        shell.addView(contentHost, new LinearLayout.LayoutParams(-1, 0, 1));

        // Bottom divider + 4-tab bar
        View divider = new View(this);
        divider.setBackgroundColor(palette.border);
        shell.addView(divider, new LinearLayout.LayoutParams(-1, dp(1)));

        LinearLayout bottomNav = new LinearLayout(this);
        bottomNav.setOrientation(LinearLayout.HORIZONTAL);
        bottomNav.setBackgroundColor(palette.navBg);
        bottomNav.setPadding(dp(8), dp(6), dp(8), dp(8));
        String[][] tabs = {{"⌂", "首页"}, {"✦", "模型"}, {"▤", "题库"}, {"◐", "外观"}};
        for (int i = 0; i < tabs.length; i++) {
            final int tabIdx = i;
            LinearLayout item = new LinearLayout(this);
            item.setOrientation(LinearLayout.VERTICAL);
            item.setGravity(Gravity.CENTER);
            item.setPadding(dp(4), dp(6), dp(4), dp(6));
            item.setOnClickListener(v -> switchTab(tabIdx));
            TextView icon = UiKit.text(this, tabs[i][0], 16, palette.muted, true);
            icon.setGravity(Gravity.CENTER);
            TextView lbl = UiKit.text(this, tabs[i][1], 11.5f, palette.muted, false);
            lbl.setGravity(Gravity.CENTER);
            item.addView(icon);
            item.addView(lbl);
            navItems[i] = item;
            navIcons[i] = icon;
            navLabels[i] = lbl;
            bottomNav.addView(item, new LinearLayout.LayoutParams(0, -2, 1));
        }
        shell.addView(bottomNav, new LinearLayout.LayoutParams(-1, -2));

        shell.setOnApplyWindowInsetsListener((v, insets) -> {
            Insets bars = insets.getInsets(WindowInsets.Type.systemBars());
            topBar.setPadding(dp(18) + bars.left, dp(12) + bars.top, dp(16) + bars.right, dp(10));
            bottomNav.setPadding(dp(8) + bars.left, dp(6), dp(8) + bars.right, dp(8) + bars.bottom);
            return insets;
        });

        setContentView(shell);
        UiKit.applyWindowChrome(this, palette);
        shell.requestApplyInsets();

        loadSettingsIntoControls();
        switchTab(selectedTab);
        refreshAccounts();
        refreshLast();
        refreshStatusIndicators();
        refreshLibraryStats();
    }

    private ScrollView makeTabScroll(LinearLayout container) {
        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        scroll.setBackgroundColor(palette.windowBg);
        scroll.setClipToPadding(false);
        container.setOrientation(LinearLayout.VERTICAL);
        container.setPadding(dp(16), dp(4), dp(16), dp(20));
        scroll.addView(container);
        return scroll;
    }

    private View buildHomeTab() {
        LinearLayout body = new LinearLayout(this);

        // 1. Model readiness strip (tappable -> Model tab)
        LinearLayout modelBanner = UiKit.softPanel(this, palette);
        modelBanner.setOrientation(LinearLayout.HORIZONTAL);
        modelBanner.setGravity(Gravity.CENTER_VERTICAL);
        modelBanner.setOnClickListener(v -> switchTab(1));
        modelSummaryText = UiKit.text(this, "正在读取当前模型配置…", 13, palette.subText, true);
        modelBanner.addView(modelSummaryText, new LinearLayout.LayoutParams(0, -2, 1));
        TextView modelArrow = UiKit.text(this, "切换模型 ›", 12, palette.primary, true);
        modelBanner.addView(modelArrow, new LinearLayout.LayoutParams(-2, -2));
        body.addView(modelBanner, UiKit.fullWidth(this, -2, 4));

        // 2. Entry Card A: Edge Browser Entry
        LinearLayout edgeCard = UiKit.card(this, palette);
        LinearLayout edgeHead = new LinearLayout(this);
        edgeHead.setGravity(Gravity.CENTER_VERTICAL);
        edgeHead.addView(UiKit.text(this, "🌐 Edge 浏览器入口", 17, palette.text, true),
                new LinearLayout.LayoutParams(0, -2, 1));
        edgeStatusBadge = UiKit.badge(this, "未启动", palette.subBg, palette.muted, palette.border);
        edgeHead.addView(edgeStatusBadge, new LinearLayout.LayoutParams(-2, -2));
        edgeCard.addView(edgeHead);

        TextView edgeDesc = UiKit.text(this,
                "首次使用或升级应用后，先在 Edge 更新油猴脚本。更新页会显示手机脚本版本和桌面来源。",
                12.5f, palette.muted, false);
        edgeDesc.setLineSpacing(dp(2), 1.0f);
        edgeCard.addView(edgeDesc, UiKit.fullWidth(this, -2, 6));

        edgeInstallHint = UiKit.text(this, "", 12, palette.subText, false);
        edgeCard.addView(edgeInstallHint, UiKit.fullWidth(this, -2, 4));

        LinearLayout edgeSetupRow = new LinearLayout(this);
        edgeSetupRow.addView(UiKit.primaryButton(this, palette, "安装 / 更新 Edge 脚本", () -> startBrowserBridge(BRIDGE_SETUP_URL)),
                UiKit.weight(this, 48, 1.7f, 0, 4));
        edgeSetupRow.addView(UiKit.secondaryButton(this, palette, "复制连接码", () -> startBrowserBridge(null)),
                UiKit.weight(this, 48, 1, 4, 0));
        edgeCard.addView(edgeSetupRow, UiKit.fullWidth(this, -2, 12));

        LinearLayout edgeRow1 = new LinearLayout(this);
        edgeRow1.addView(UiKit.tintedButton(this, palette, Uri.parse(CHAOXING_WEB_URL).getHost(), () -> openInEdge(CHAOXING_WEB_URL)),
                UiKit.weight(this, 44, 1.7f, 0, 4));
        edgeRow1.addView(UiKit.secondaryButton(this, palette, "复制网址", () -> {
            getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("学习通网页版", CHAOXING_WEB_URL));
            toast("已复制学习通网页版网址。");
        }),
                UiKit.weight(this, 44, 1, 4, 0));
        edgeCard.addView(edgeRow1, UiKit.fullWidth(this, -2, 8));

        LinearLayout edgeRow2 = new LinearLayout(this);
        edgeRow2.addView(UiKit.secondaryButton(this, palette, "登录 / 切换 ChatGPT", () -> {
            selectProviderMode("chatgpt");
            switchTab(1);
        }), UiKit.weight(this, 42, 1, 0, 4));
        edgeRow2.addView(UiKit.dangerButton(this, palette, "停止浏览器连接", () -> {
            stopService(new Intent(this, BrowserBridgeService.class));
            refreshStatusIndicators();
            toast("已停止 Edge 本机连接。");
        }), UiKit.weight(this, 42, 1, 4, 0));
        edgeCard.addView(edgeRow2, UiKit.fullWidth(this, -2, 8));

        body.addView(edgeCard, UiKit.fullWidth(this, -2, 12));

        // 3. Entry Card B: Chaoxing App Entry
        LinearLayout appCard = UiKit.card(this, palette);
        LinearLayout appHead = new LinearLayout(this);
        appHead.setGravity(Gravity.CENTER_VERTICAL);
        appHead.addView(UiKit.text(this, "📱 学习通 App 入口", 17, palette.text, true),
                new LinearLayout.LayoutParams(0, -2, 1));
        appStatusBadge = UiKit.badge(this, "需开启无障碍", palette.warnBg, palette.warn, palette.warn);
        appHead.addView(appStatusBadge, new LinearLayout.LayoutParams(-2, -2));
        appCard.addView(appHead);

        TextView appDesc = UiKit.text(this,
                "打开学习通 App 的单题作答页，在浮窗点「逐题填写 → 下一题」。助手会回读本题填写结果，再进入下一题。",
                12.5f, palette.muted, false);
        appDesc.setLineSpacing(dp(2), 1.0f);
        appCard.addView(appDesc, UiKit.fullWidth(this, -2, 6));

        permission = UiKit.text(this, "", 12, palette.subText, false);
        appCard.addView(permission, UiKit.fullWidth(this, -2, 4));

        appCard.addView(UiKit.primaryButton(this, palette, "打开学习通 App", this::openLearning),
                UiKit.fullWidth(this, 48, 12));

        showOverlay = UiKit.toggle(this, palette, "显示悬浮窗");
        showOverlay.setOnCheckedChangeListener((button, checked) -> {
            if (checked == !StudyService.isOverlayHidden(this)) return;
            StudyService.setOverlayHidden(this, !checked);
            refreshStatusIndicators();
        });
        appCard.addView(showOverlay, UiKit.fullWidth(this, -2, 6));
        appCard.addView(UiKit.text(this, "点「隐藏」后，右侧触摸区完全透明。轻点原位置恢复，上下拖动可移位。关闭此开关会停用触摸区。",
                12, palette.subText, false), UiKit.fullWidth(this, -2, 0));
        volumeControl = UiKit.toggle(this, palette, "音量键控制逐题填写");
        volumeControl.setOnCheckedChangeListener((button, checked) -> {
            if (checked == StudyService.volumeEnabled(this)) return;
            StudyService.enableVolume(this, checked);
            if (checked) toast("仅在学习通内短按音量＋开始、音量－停止。长按调音量。");
        });
        appCard.addView(volumeControl, UiKit.fullWidth(this, -2, 6));
        appCard.addView(UiKit.text(this, "仅在学习通内生效。短按音量＋开始逐题填写，短按音量－停止。长按调音量。",
                12, palette.subText, false), UiKit.fullWidth(this, -2, 0));
        stopHiddenTask = UiKit.dangerButton(this, palette, "停止当前流程", () -> {
            StudyService service = StudyService.connected();
            if (service != null && service.hasActiveWork()) service.cancelCurrentWork();
            refreshStatusIndicators();
        });
        stopHiddenTask.setVisibility(View.GONE);
        appCard.addView(stopHiddenTask, UiKit.fullWidth(this, 44, 4));

        LinearLayout appRow1 = new LinearLayout(this);
        appRow1.addView(UiKit.tintedButton(this, palette, "开启无障碍与浮窗", this::accessibility),
                UiKit.weight(this, 44, 1, 0, 4));
        appRow1.addView(UiKit.secondaryButton(this, palette, "关闭无障碍服务", () -> {
            StudyService service = StudyService.connected();
            if (service != null) service.disableSelf();
            refreshStatusIndicators();
            toast("助手浮窗已关闭，可在系统无障碍设置重新开启。");
        }), UiKit.weight(this, 44, 1, 4, 0));
        appCard.addView(appRow1, UiKit.fullWidth(this, -2, 8));

        LinearLayout appRow2 = new LinearLayout(this);
        appRow2.addView(UiKit.secondaryButton(this, palette, "导入截图识题", this::importScreenshot),
                UiKit.weight(this, 42, 1, 0, 4));
        appRow2.addView(UiKit.secondaryButton(this, palette, "本地示例验证页", () -> startActivity(new Intent(this, DemoActivity.class))),
                UiKit.weight(this, 42, 1, 4, 0));
        appCard.addView(appRow2, UiKit.fullWidth(this, -2, 8));

        body.addView(appCard, UiKit.fullWidth(this, -2, 12));

        // 4. Last question & quick correction card
        LinearLayout corrCard = UiKit.card(this, palette);
        corrCard.addView(UiKit.text(this, "上一题与快速纠正", 15.5f, palette.text, true));
        lastQuestion = UiKit.text(this, "尚未识别题目。", 12.5f, palette.subText, false);
        lastQuestion.setMaxLines(6);
        lastQuestion.setPadding(dp(10), dp(8), dp(10), dp(8));
        lastQuestion.setBackground(UiKit.shape(palette.surfaceBg, palette.border, dp(1), dp(10)));
        corrCard.addView(lastQuestion, UiKit.fullWidth(this, -2, 8));

        manualAnswer = UiKit.field(this, palette, "填写正确答案（多选如 AC，填空用 | 分隔）", false);
        manualAnswer.setSingleLine(false);
        manualAnswer.setMinLines(2);
        manualAnswer.setMaxLines(5);
        manualAnswer.setGravity(Gravity.TOP | Gravity.START);
        corrCard.addView(manualAnswer, UiKit.fullWidth(this, 88, 8));

        LinearLayout corrRow = new LinearLayout(this);
        corrRow.addView(UiKit.primaryButton(this, palette, "保存为纠正答案", this::correct),
                UiKit.weight(this, 42, 1.2f, 0, 4));
        corrRow.addView(UiKit.secondaryButton(this, palette, "复制答案", () -> {
            ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE))
                    .setPrimaryClip(ClipData.newPlainText("学习辅助答案", manualAnswer.getText().toString()));
            toast("答案已复制，请在学习通核对后粘贴。");
        }), UiKit.weight(this, 42, 1f, 4, 0));
        corrCard.addView(corrRow, UiKit.fullWidth(this, -2, 8));
        body.addView(corrCard, UiKit.fullWidth(this, -2, 12));

        return makeTabScroll(body);
    }

    private View buildModelTab() throws Exception {
        LinearLayout body = new LinearLayout(this);

        // Provider segmented bar
        LinearLayout segWrap = new LinearLayout(this);
        segWrap.setOrientation(LinearLayout.HORIZONTAL);
        segWrap.setPadding(dp(4), dp(4), dp(4), dp(4));
        segWrap.setBackground(UiKit.shape(palette.subBg, palette.border, dp(1), dp(14)));
        segApiBtn = UiKit.secondaryButton(this, palette, "API 接口（17 家平台）", () -> selectProviderMode(selectedApiPlatform));
        segSubBtn = UiKit.secondaryButton(this, palette, "ChatGPT 订阅", () -> selectProviderMode("chatgpt"));
        segWrap.addView(segApiBtn, UiKit.weight(this, 40, 1, 0, 2));
        segWrap.addView(segSubBtn, UiKit.weight(this, 40, 1, 2, 0));
        body.addView(segWrap, UiKit.fullWidth(this, -2, 4));

        // ChatGPT Subscription Card
        subBox = UiKit.card(this, palette);
        subBox.addView(UiKit.text(this, "ChatGPT 订阅连接", 16, palette.text, true));
        connection = UiKit.text(this, "手机独立登录，无需电脑在线；同时服务于学习通 App 与手机 Edge。", 12.5f, palette.muted, false);
        subBox.addView(connection, UiKit.fullWidth(this, -2, 4));
        subBox.addView(UiKit.primaryButton(this, palette, "Continue with ChatGPT", () -> login(false)),
                UiKit.fullWidth(this, 46, 10));

        subBox.addView(UiKit.text(this, "ChatGPT 账号", 12, palette.muted, true), UiKit.fullWidth(this, -2, 10));
        accounts = UiKit.spinner(this, palette, Collections.singletonList("尚未登录"));
        subBox.addView(accounts, UiKit.fullWidth(this, 46, 4));

        subBox.addView(UiKit.text(this, "订阅模型", 12, palette.muted, true), UiKit.fullWidth(this, -2, 10));
        models = UiKit.spinner(this, palette, Collections.singletonList("先登录并读取模型"));
        subBox.addView(models, UiKit.fullWidth(this, 46, 4));

        LinearLayout subRow1 = new LinearLayout(this);
        subRow1.addView(UiKit.tintedButton(this, palette, "读取可用模型", this::loadModels), UiKit.weight(this, 42, 1, 0, 4));
        subRow1.addView(UiKit.secondaryButton(this, palette, "添加另一账号", () -> login(true)), UiKit.weight(this, 42, 1, 4, 0));
        subBox.addView(subRow1, UiKit.fullWidth(this, -2, 10));

        LinearLayout subRow2 = new LinearLayout(this);
        subRow2.addView(UiKit.secondaryButton(this, palette, "查看官方用量", () ->
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://chatgpt.com/settings/usage")))),
                UiKit.weight(this, 40, 1, 0, 4));
        subRow2.addView(UiKit.secondaryButton(this, palette, "取消登录", () -> {
            app.chatgpt.cancelLogin();
            preparingLogin = false;
            connection.setText("本次登录已取消，原有账号保留。");
        }), UiKit.weight(this, 40, 1, 4, 4));
        subRow2.addView(UiKit.dangerButton(this, palette, "退出账号", this::signOut), UiKit.weight(this, 40, 1, 4, 0));
        subBox.addView(subRow2, UiKit.fullWidth(this, -2, 8));
        body.addView(subBox, UiKit.fullWidth(this, -2, 12));

        // API Card
        apiBox = UiKit.card(this, palette);
        apiBox.addView(UiKit.text(this, "API 平台配置", 16, palette.text, true));
        List<String> apiLabels = new ArrayList<>();
        for (int i = 0; i < presets.length(); i++) apiLabels.add(presets.getJSONObject(i).getString("name"));
        apiBox.addView(UiKit.text(this, "选择平台", 12, palette.muted, true), UiKit.fullWidth(this, -2, 8));
        apiPlatform = UiKit.spinner(this, palette, apiLabels);
        apiBox.addView(apiPlatform, UiKit.fullWidth(this, 46, 4));

        apiBox.addView(UiKit.text(this, "API Key（加密保存在本机）", 12, palette.muted, true), UiKit.fullWidth(this, -2, 10));
        key = UiKit.field(this, palette, "填写该平台的 API Key", true);
        apiBox.addView(key, UiKit.fullWidth(this, 46, 4));

        LinearLayout modelHead = new LinearLayout(this);
        modelHead.setGravity(Gravity.CENTER_VERTICAL);
        modelHead.addView(UiKit.text(this, "模型 ID", 12, palette.muted, true), new LinearLayout.LayoutParams(0, -2, 1));
        modelHead.addView(UiKit.compactPill(this, palette, "读取可用模型", this::loadApiModels), new LinearLayout.LayoutParams(-2, dp(30)));
        apiBox.addView(modelHead, UiKit.fullWidth(this, -2, 10));
        apiModel = UiKit.field(this, palette, "填写平台提供的模型 ID", false);
        apiBox.addView(apiModel, UiKit.fullWidth(this, 46, 4));

        apiStatus = UiKit.text(this, "保存后即可点击「读取可用模型」自动拉取列表。", 11.5f, palette.muted, false);
        apiBox.addView(apiStatus, UiKit.fullWidth(this, -2, 4));

        apiBox.addView(UiKit.text(this, "接口地址", 12, palette.muted, true), UiKit.fullWidth(this, -2, 10));
        base = UiKit.field(this, palette, "https://…/v1", false);
        apiBox.addView(base, UiKit.fullWidth(this, 46, 4));

        formatBox = new LinearLayout(this);
        formatBox.setOrientation(LinearLayout.VERTICAL);
        formatBox.addView(UiKit.text(this, "接口格式（自定义平台可选）", 12, palette.muted, true), UiKit.fullWidth(this, -2, 10));
        format = UiKit.spinner(this, palette, Arrays.asList("OpenAI Chat Completions", "OpenAI Responses", "Anthropic Messages", "Google Gemini"));
        formatBox.addView(format, UiKit.fullWidth(this, 46, 4));
        apiBox.addView(formatBox, UiKit.fullWidth(this, -2, 0));

        apiBox.addView(UiKit.text(this, "最大输出长度（128～32768 token）", 12, palette.muted, true), UiKit.fullWidth(this, -2, 10));
        tokens = UiKit.field(this, palette, "1000", false);
        tokens.setInputType(InputType.TYPE_CLASS_NUMBER);
        apiBox.addView(tokens, UiKit.fullWidth(this, 46, 4));
        body.addView(apiBox, UiKit.fullWidth(this, -2, 12));

        // Behavior switches card
        LinearLayout behaviorCard = UiKit.card(this, palette);
        behaviorCard.addView(UiKit.text(this, "答题与识图选项", 15.5f, palette.text, true));
        autoFill = UiKit.toggle(this, palette, "单次识题后辅助点选 / 填写");
        combineRequests = UiKit.toggle(this, palette, "整页合并请求（API / 订阅）");
        visionInput = UiKit.toggle(this, palette, "图片 / 公式题发送本题裁图");
        behaviorCard.addView(autoFill, UiKit.fullWidth(this, -2, 6));
        behaviorCard.addView(combineRequests, UiKit.fullWidth(this, -2, 2));

        delayBox = new LinearLayout(this);
        delayBox.setOrientation(LinearLayout.VERTICAL);
        delayBox.addView(UiKit.text(this, "逐题请求间隔（毫秒，300～3000）", 12, palette.muted, true), UiKit.fullWidth(this, -2, 4));
        requestDelay = UiKit.field(this, palette, "800", false);
        requestDelay.setInputType(InputType.TYPE_CLASS_NUMBER);
        delayBox.addView(requestDelay, UiKit.fullWidth(this, 44, 4));
        behaviorCard.addView(delayBox, UiKit.fullWidth(this, -2, 0));

        behaviorCard.addView(visionInput, UiKit.fullWidth(this, -2, 4));
        behaviorCard.addView(UiKit.text(this, "普通文字 OCR 在本机完成；仅支持看图的模型开启裁图发送才生效。", 11.5f, palette.muted, false),
                UiKit.fullWidth(this, -2, 2));
        body.addView(behaviorCard, UiKit.fullWidth(this, -2, 12));

        // Save + Test actions
        LinearLayout actionRow = new LinearLayout(this);
        actionRow.addView(UiKit.primaryButton(this, palette, "保存设置", () -> {
            try {
                save();
                refreshStatusIndicators();
                toast("设置已保存。");
            } catch (Exception e) {
                alert(e.getMessage());
            }
        }), UiKit.weight(this, 48, 1.25f, 0, 4));
        actionRow.addView(UiKit.secondaryButton(this, palette, "测试连接", this::testSavedConnection),
                UiKit.weight(this, 48, 1f, 4, 0));
        body.addView(actionRow, UiKit.fullWidth(this, -2, 14));

        return makeTabScroll(body);
    }

    private View buildLibraryTab() {
        LinearLayout body = new LinearLayout(this);

        LinearLayout statsCard = UiKit.card(this, palette);
        statsCard.addView(UiKit.text(this, "本机答案与纠正库", 17, palette.text, true));
        statsCard.addView(UiKit.text(this, "人工纠正和平台公布答案优先级高于普通模型缓存，支持跨卷按选项内容匹配。", 12.5f, palette.muted, false),
                UiKit.fullWidth(this, -2, 4));

        LinearLayout statGrid = new LinearLayout(this);
        libModelCount = buildStatTile(statGrid, "模型缓存", palette.text, 0, 4);
        libManualCount = buildStatTile(statGrid, "纠正 / 公布", palette.ok, 4, 4);
        libPlatformCount = buildStatTile(statGrid, "旧版记录", palette.muted, 4, 0);
        statsCard.addView(statGrid, UiKit.fullWidth(this, -2, 12));

        statsCard.addView(UiKit.primaryButton(this, palette, "打开完整题库与纠正管理",
                () -> startActivity(new Intent(this, LibraryActivity.class))),
                UiKit.fullWidth(this, 48, 12));

        LinearLayout quickFilters = new LinearLayout(this);
        quickFilters.addView(UiKit.tintedButton(this, palette, "只看人工纠正", () ->
                startActivity(new Intent(this, LibraryActivity.class).putExtra("filter", "manual"))),
                UiKit.weight(this, 44, 1, 0, 4));
        quickFilters.addView(UiKit.secondaryButton(this, palette, "看公布答案不一致", () ->
                startActivity(new Intent(this, LibraryActivity.class).putExtra("filter", "wrong"))),
                UiKit.weight(this, 44, 1, 4, 0));
        statsCard.addView(quickFilters, UiKit.fullWidth(this, -2, 8));
        body.addView(statsCard, UiKit.fullWidth(this, -2, 4));

        LinearLayout tipCard = UiKit.card(this, palette);
        tipCard.addView(UiKit.text(this, "题库数据说明", 15, palette.text, true));
        tipCard.addView(UiKit.text(this,
                "• 导出 JSON 仅包含题目与答案，绝不含 API Key、ChatGPT 令牌或应用配置。\n"
                        + "• 清理模型缓存时会自动保留你的全部人工纠正和已公布答案，并支持一键撤销。\n"
                        + "• 手机 Edge 网页版的题库保存在 Edge 油猴/扩展本地存储中，与此处 App 题库相互独立。",
                12.5f, palette.subText, false), UiKit.fullWidth(this, -2, 6));
        body.addView(tipCard, UiKit.fullWidth(this, -2, 12));

        return makeTabScroll(body);
    }

    private TextView buildStatTile(LinearLayout parent, String label, int numColor, int leftDp, int rightDp) {
        LinearLayout tile = UiKit.softPanel(this, palette);
        tile.setGravity(Gravity.CENTER);
        TextView num = UiKit.text(this, "—", 20, numColor, true);
        num.setGravity(Gravity.CENTER);
        TextView cap = UiKit.text(this, label, 11.5f, palette.muted, false);
        cap.setGravity(Gravity.CENTER);
        tile.addView(num);
        tile.addView(cap, UiKit.fullWidth(this, -2, 2));
        parent.addView(tile, UiKit.weight(this, -2, 1, leftDp, rightDp));
        return num;
    }

    private View buildAppearanceTab() {
        LinearLayout body = new LinearLayout(this);

        // Theme 2x2 picker card
        LinearLayout themeCard = UiKit.card(this, palette);
        themeCard.addView(UiKit.text(this, "界面配色（App 与悬浮窗同步）", 16.5f, palette.text, true));
        themeCard.addView(UiKit.text(this, "与桌面端及手机 Edge 扩展保持同一套四色视觉系统。", 12.5f, palette.muted, false),
                UiKit.fullWidth(this, -2, 4));

        LinearLayout row1 = new LinearLayout(this);
        row1.addView(buildThemeOptionTile(AppThemePalette.MODE_AUTO, 0xFF2563EB, 0xFF18181B), UiKit.weight(this, -2, 1, 0, 5));
        row1.addView(buildThemeOptionTile(AppThemePalette.MODE_LIGHT, 0xFF2563EB, 0xFFF8FAFC), UiKit.weight(this, -2, 1, 5, 0));
        themeCard.addView(row1, UiKit.fullWidth(this, -2, 12));

        LinearLayout row2 = new LinearLayout(this);
        row2.addView(buildThemeOptionTile(AppThemePalette.MODE_PAPER, 0xFF059669, 0xFFF5F4EF), UiKit.weight(this, -2, 1, 0, 5));
        row2.addView(buildThemeOptionTile(AppThemePalette.MODE_DARK, 0xFF3B82F6, 0xFF18181B), UiKit.weight(this, -2, 1, 5, 0));
        themeCard.addView(row2, UiKit.fullWidth(this, -2, 10));
        body.addView(themeCard, UiKit.fullWidth(this, -2, 4));

        // Diagnostics card
        LinearLayout diagCard = UiKit.card(this, palette);
        diagCard.addView(UiKit.text(this, "诊断与调试工具", 16, palette.text, true));
        diagCard.addView(UiKit.tintedButton(this, palette, "查看服务诊断 / 重试初始化", () -> {
            StudyService service = StudyService.connected();
            if (service != null) {
                service.initializeIfAllowed();
                refreshStatusIndicators();
            }
            alert(ServiceHealth.summary(this));
        }), UiKit.fullWidth(this, 44, 10));

        LinearLayout diagRow = new LinearLayout(this);
        diagRow.addView(UiKit.secondaryButton(this, palette, "查看运行日志", () ->
                startActivity(new Intent(this, RuntimePanelActivity.class).putExtra("view", "log"))),
                UiKit.weight(this, 44, 1, 0, 4));
        diagRow.addView(UiKit.secondaryButton(this, palette, "本地示例验证页", () ->
                startActivity(new Intent(this, DemoActivity.class))),
                UiKit.weight(this, 44, 1, 4, 0));
        diagCard.addView(diagRow, UiKit.fullWidth(this, -2, 8));
        body.addView(diagCard, UiKit.fullWidth(this, -2, 12));

        // Permissions & safety card
        LinearLayout notesCard = UiKit.card(this, palette);
        notesCard.addView(UiKit.text(this, "权限与使用范围", 15.5f, palette.text, true));
        notesCard.addView(UiKit.text(this,
                "• 无障碍服务仅在你主动操作悬浮窗或使用音量键快捷操作时读取学习通窗口文字与选项状态；不自动交卷、不点击提交。\n"
                        + "• Edge 浏览器连接仅监听本机 127.0.0.1:17361 并校验 64 位连接码，随时可一键停止。\n"
                        + "• 如 vivo / 小米等机型限制后台保活，请在系统应用设置中允许后台运行。",
                12.5f, palette.subText, false), UiKit.fullWidth(this, -2, 6));
        body.addView(notesCard, UiKit.fullWidth(this, -2, 12));

        // Usage guide & community QQ group card
        LinearLayout communityCard = UiKit.card(this, palette);
        communityCard.addView(UiKit.text(this, "使用说明与学习交流群", 15.5f, palette.text, true));
        communityCard.addView(UiKit.text(this,
                "学习交流 QQ 群：" + LaunchGuide.QQ_GROUP + "（使用答疑、问题反馈与版本交流）",
                12.5f, palette.subText, false), UiKit.fullWidth(this, -2, 6));
        LinearLayout commRow = new LinearLayout(this);
        commRow.addView(UiKit.tintedButton(this, palette, "查看使用说明弹窗", () -> showLaunchGuideDialog(true)),
                UiKit.weight(this, 44, 1.15f, 0, 4));
        commRow.addView(UiKit.secondaryButton(this, palette, "复制 QQ 群号", this::copyQqGroup),
                UiKit.weight(this, 44, 1f, 4, 0));
        communityCard.addView(commRow, UiKit.fullWidth(this, -2, 10));
        body.addView(communityCard, UiKit.fullWidth(this, -2, 12));

        return makeTabScroll(body);
    }

    private View buildThemeOptionTile(String mode, int accentColor, int bgSwatch) {
        boolean active = mode.equals(themeMode);
        LinearLayout tile = new LinearLayout(this);
        tile.setOrientation(LinearLayout.VERTICAL);
        tile.setPadding(dp(12), dp(10), dp(12), dp(10));
        tile.setBackground(UiKit.ripple(
                active ? palette.badgeBg : palette.surfaceBg,
                active ? palette.primary : palette.border,
                dp(active ? 2 : 1),
                dp(13),
                palette.ripple));
        tile.setOnClickListener(v -> selectThemeMode(mode));

        LinearLayout top = new LinearLayout(this);
        top.setGravity(Gravity.CENTER_VERTICAL);
        View dot1 = new View(this);
        dot1.setBackground(UiKit.shape(bgSwatch, palette.border, dp(1), dp(99)));
        top.addView(dot1, new LinearLayout.LayoutParams(dp(16), dp(16)));
        View dot2 = new View(this);
        dot2.setBackground(UiKit.shape(accentColor, 0, 0, dp(99)));
        LinearLayout.LayoutParams d2Lp = new LinearLayout.LayoutParams(dp(16), dp(16));
        d2Lp.leftMargin = dp(-5);
        top.addView(dot2, d2Lp);
        TextView name = UiKit.text(this, AppThemePalette.shortLabel(mode), 13, active ? palette.badgeText : palette.text, true);
        LinearLayout.LayoutParams nLp = new LinearLayout.LayoutParams(0, -2, 1);
        nLp.leftMargin = dp(8);
        top.addView(name, nLp);
        tile.addView(top);

        TextView desc = UiKit.text(this, AppThemePalette.description(mode), 11, palette.muted, false);
        tile.addView(desc, UiKit.fullWidth(this, -2, 6));
        return tile;
    }

    private void switchTab(int index) {
        selectedTab = Math.max(0, Math.min(3, index));
        for (int i = 0; i < tabPages.length; i++) {
            boolean active = i == selectedTab;
            tabPages[i].setVisibility(active ? View.VISIBLE : View.GONE);
            navItems[i].setBackground(active
                    ? UiKit.shape(palette.badgeBg, 0, 0, dp(12))
                    : null);
            navIcons[i].setTextColor(active ? palette.primary : palette.muted);
            navLabels[i].setTextColor(active ? palette.primary : palette.muted);
            navLabels[i].setTypeface(active ? Typeface.DEFAULT_BOLD : Typeface.DEFAULT);
        }
        if (selectedTab == 2) refreshLibraryStats();
    }

    private void loadSettingsIntoControls() throws Exception {
        JSONObject saved = app.store.read();
        selectedProvider = saved.optString("provider", "deepseek");
        if (!"chatgpt".equals(selectedProvider)) selectedApiPlatform = selectedProvider;
        int apiIndex = 0;
        for (int i = 0; i < presets.length(); i++) {
            if (selectedApiPlatform.equals(presets.getJSONObject(i).getString("id"))) {
                apiIndex = i;
                break;
            }
        }
        autoFill.setChecked(saved.optBoolean("autoFill", true));
        combineRequests.setChecked(saved.optBoolean("fastMode", true));
        visionInput.setChecked(saved.optBoolean("visionInput", false));
        requestDelay.setText(String.valueOf(saved.optInt("delay", 800)));
        delayBox.setVisibility(combineRequests.isChecked() ? View.GONE : View.VISIBLE);
        combineRequests.setOnCheckedChangeListener((b, checked) ->
                delayBox.setVisibility(checked ? View.GONE : View.VISIBLE));

        apiPlatform.setSelection(apiIndex);
        applyApiPlatformFields(apiIndex);
        selectProviderMode(selectedProvider);

        apiPlatform.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            public void onNothingSelected(AdapterView<?> parent) {}
            public void onItemSelected(AdapterView<?> p, View v, int position, long id) {
                try {
                    selectedApiPlatform = presets.getJSONObject(position).getString("id");
                    if (!"chatgpt".equals(selectedProvider)) selectedProvider = selectedApiPlatform;
                    applyApiPlatformFields(position);
                } catch (Exception e) {
                    alert("无法读取这个平台的设置。");
                }
            }
        });
        accounts.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            public void onNothingSelected(AdapterView<?> p) {}
            public void onItemSelected(AdapterView<?> p, View v, int position, long id) {
                if (loading || position >= accountRows.length()) return;
                try {
                    String next = accountRows.getJSONObject(position).getString("id");
                    if (!next.equals(selectedAccount)) {
                        selectedAccount = next;
                        app.store.change(r -> { r.put("activeAccount", next); r.remove("chatgptModel"); });
                        refreshModels();
                    }
                } catch (Exception e) {
                    alert("账号切换未完成。");
                }
            }
        });
    }

    private void selectProviderMode(String providerId) {
        boolean isChatGpt = "chatgpt".equals(providerId);
        selectedProvider = isChatGpt ? "chatgpt" : selectedApiPlatform;
        subBox.setVisibility(isChatGpt ? View.VISIBLE : View.GONE);
        apiBox.setVisibility(isChatGpt ? View.GONE : View.VISIBLE);
        styleSegment(segApiBtn, !isChatGpt);
        styleSegment(segSubBtn, isChatGpt);
    }

    private void styleSegment(Button btn, boolean active) {
        btn.setBackground(active
                ? UiKit.shape(palette.cardBg, palette.border, dp(1), dp(10))
                : UiKit.shape(Color.TRANSPARENT, 0, 0, dp(10)));
        btn.setTextColor(active ? palette.text : palette.muted);
        btn.setTypeface(active ? Typeface.DEFAULT_BOLD : Typeface.DEFAULT);
    }

    private void applyApiPlatformFields(int position) throws Exception {
        JSONObject preset = presets.getJSONObject(position);
        String id = preset.getString("id");
        JSONObject root = app.store.read();
        JSONObject profiles = root.optJSONObject("apiProfiles");
        JSONObject saved = profiles == null ? null : profiles.optJSONObject(id);
        if (saved == null) saved = preset;
        loadedBase = saved.optString("base");
        loadedKey = saved.optString("key");
        base.setText(loadedBase);
        key.setText(loadedKey);
        apiModel.setText(saved.optString("model"));
        tokens.setText(String.valueOf(saved.optInt("maxTokens", 1000)));
        String fmt = saved.optString("format", "chat");
        int fmtIdx = Arrays.asList("chat", "responses", "anthropic", "gemini").indexOf(fmt);
        format.setSelection(Math.max(0, fmtIdx));
        formatBox.setVisibility("custom".equals(id) ? View.VISIBLE : View.GONE);
    }

    private void refreshStatusIndicators() {
        if (edgeStatusBadge == null || appStatusBadge == null) return;
        boolean bridgeUp = BrowserBridgeService.isRunning();
        edgeStatusBadge.setText(bridgeUp ? "连接运行中" : "未启动");
        edgeStatusBadge.setTextColor(bridgeUp ? palette.ok : palette.muted);
        edgeStatusBadge.setBackground(UiKit.shape(bridgeUp ? palette.okBg : palette.subBg,
                bridgeUp ? palette.ok : palette.border, dp(1), dp(99)));

        boolean edgeInstalled = getPackageManager().getLaunchIntentForPackage(EDGE_PACKAGE) != null;
        edgeInstallHint.setText(edgeInstalled
                ? "浏览器检测：已安装 Microsoft Edge（端口 127.0.0.1:17361）"
                : "浏览器检测：未找到正式版 Microsoft Edge，请先安装 Edge 浏览器");

        StudyService service = StudyService.connected();
        boolean appReady = service != null;
        boolean hidden = StudyService.isOverlayHidden(this);
        showOverlay.setChecked(!hidden);
        volumeControl.setChecked(StudyService.volumeEnabled(this));
        stopHiddenTask.setVisibility(hidden && appReady && service.hasActiveWork() ? View.VISIBLE : View.GONE);
        appStatusBadge.setText(appReady ? "无障碍已连接" : "需开启无障碍");
        appStatusBadge.setTextColor(appReady ? palette.ok : palette.warn);
        appStatusBadge.setBackground(UiKit.shape(appReady ? palette.okBg : palette.warnBg,
                appReady ? palette.ok : palette.warn, dp(1), dp(99)));
        if (permission != null) {
            permission.setText(appReady ? service.connectionDetail() : "无障碍未连接：点击下方「开启无障碍与浮窗」按提示启用。");
        }

        try {
            JSONObject saved = app.store.read();
            String prov = saved.optString("provider", "");
            if ("chatgpt".equals(prov)) {
                String model = saved.optString("chatgptModel", "");
                boolean hasAcc = !saved.optString("activeAccount", "").isEmpty();
                modelSummaryText.setText(hasAcc && !model.isEmpty()
                        ? "当前模型：ChatGPT 订阅 · " + model
                        : "当前服务：ChatGPT 订阅（尚未选择账号或模型）");
            } else {
                JSONObject profiles = saved.optJSONObject("apiProfiles");
                JSONObject profile = profiles == null ? null : profiles.optJSONObject(prov);
                if (profile != null && !profile.optString("key").isEmpty() && !profile.optString("model").isEmpty()) {
                    modelSummaryText.setText("当前模型：" + providerDisplayName(prov) + " · " + profile.optString("model"));
                } else {
                    modelSummaryText.setText("尚未配置模型 · 点右侧配置 API 或 ChatGPT 订阅");
                }
            }
        } catch (Exception ignored) {}
    }

    private String providerDisplayName(String id) {
        for (int i = 0; i < presets.length(); i++) {
            JSONObject item = presets.optJSONObject(i);
            if (item != null && id.equals(item.optString("id"))) return item.optString("name", id);
        }
        return id.isEmpty() ? "API" : id;
    }

    private void refreshLibraryStats() {
        if (libModelCount == null) return;
        app.worker.execute(() -> {
            try {
                JSONObject stats = new CorrectionLibrary(app.store).stats();
                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed() || libModelCount == null) return;
                    libModelCount.setText(String.valueOf(stats.optInt("modelCount")));
                    libManualCount.setText(String.valueOf(stats.optInt("correctionCount")));
                    libPlatformCount.setText(String.valueOf(stats.optInt("legacyCount")));
                });
            } catch (Exception ignored) {}
        });
    }

    private void loadApiModels() {
        String id = selectedApiPlatform;
        if ("chatgpt".equals(selectedProvider)) return;
        Net.Cancel cancel = new Net.Cancel();
        if (taskCancel != null) taskCancel.cancel();
        taskCancel = cancel;
        apiStatus.setText("正在读取已保存平台的模型…");
        app.worker.execute(() -> {
            try {
                JSONObject profiles = app.store.read().optJSONObject("apiProfiles");
                JSONObject profile = profiles == null ? null : profiles.optJSONObject(id);
                if (profile == null) throw new Exception("请先保存当前 API 平台设置。");
                JSONArray result = new ApiConnection(new RetryTransport(Net.HTTP)).list(profile, cancel);
                cancel.check();
                runOnUiThread(() -> {
                    if (!id.equals(selectedApiPlatform) || isFinishing()) return;
                    String[] names = new String[result.length()];
                    for (int i = 0; i < result.length(); i++) {
                        names[i] = result.optJSONObject(i).optString("name", result.optJSONObject(i).optString("id"));
                    }
                    apiStatus.setText("已读取 " + result.length() + " 个模型；选择后请保存。");
                    UiKit.dialog(this, palette)
                            .setTitle("此 Key 可用的模型")
                            .setItems(names, (d, which) -> apiModel.setText(result.optJSONObject(which).optString("id")))
                            .setNegativeButton("取消", null)
                            .show();
                });
            } catch (Exception error) {
                runOnUiThread(() -> apiStatus.setText(error.getMessage() == null ? "模型列表读取失败，可手动填写模型 ID。" : error.getMessage()));
            }
        });
    }

    private void testSavedConnection() {
        Net.Cancel cancel = new Net.Cancel();
        if (taskCancel != null) taskCancel.cancel();
        taskCancel = cancel;
        toast("正在测试已保存连接…");
        app.worker.execute(() -> {
            try {
                JSONObject saved = app.store.read();
                String result;
                if ("chatgpt".equals(saved.optString("provider"))) {
                    Question probe = new Question("请选择写着甲的选项。", "单选题", Arrays.asList("甲", "乙"), 0);
                    app.chatgpt.solve(saved.optString("activeAccount"), saved.optString("chatgptModel"), probe, cancel);
                    result = "ChatGPT 已返回完整有效答案，连接正常。";
                } else {
                    JSONObject profiles = saved.optJSONObject("apiProfiles");
                    JSONObject profile = profiles == null ? null : profiles.optJSONObject(saved.optString("provider", "deepseek"));
                    if (profile == null) throw new Exception("请先保存 API 连接。");
                    result = new ApiConnection(new RetryTransport(Net.HTTP)).test(profile, cancel);
                }
                cancel.check();
                String message = result;
                runOnUiThread(() -> alert(message));
            } catch (Exception error) {
                runOnUiThread(() -> alert(error.getMessage() == null ? "连接测试未完成，请重试。" : error.getMessage()));
            }
        });
    }

    private void save() throws Exception {
        int delay;
        try { delay = Integer.parseInt(requestDelay.getText().toString().trim()); }
        catch (Exception invalid) { throw new Exception("请填写有效的请求间隔。"); }
        if (delay < 300 || delay > 3000) throw new Exception("请求间隔须为 300～3000 毫秒。");
        final int savedDelay = delay;
        if ("chatgpt".equals(selectedProvider)) {
            if (selectedAccount.isEmpty() || models.getSelectedItemPosition() < 0 || models.getSelectedItemPosition() >= modelRows.length()) {
                throw new Exception("请先登录并选择订阅模型。");
            }
            String model = modelRows.getJSONObject(models.getSelectedItemPosition()).getString("id");
            app.store.change(r -> r.put("provider", "chatgpt")
                    .put("activeAccount", selectedAccount)
                    .put("chatgptModel", model)
                    .put("autoFill", autoFill.isChecked())
                    .put("fastMode", combineRequests.isChecked())
                    .put("delay", savedDelay)
                    .put("visionInput", visionInput.isChecked()));
        } else {
            String b = Net.https(base.getText().toString().trim());
            String k = key.getText().toString().trim();
            String m = apiModel.getText().toString().trim();
            if (k.isEmpty() || m.isEmpty()) throw new Exception("请填写 API Key 和模型名称。");
            if (k.contains("\n") || k.contains("\r")) throw new Exception("API Key 格式不正确。");
            if (!loadedKey.isEmpty() && !b.equals(loadedBase) && k.equals(loadedKey)) {
                throw new Exception("接口地址已改变，请重新填写对应平台的 API Key，避免把旧 Key 发给其他服务。");
            }
            int max;
            try { max = Integer.parseInt(tokens.getText().toString().trim()); }
            catch (Exception e) { throw new Exception("请填写有效的输出长度。"); }
            if (max < 128 || max > 32768) throw new Exception("输出长度须为 128～32768。");
            String id = selectedApiPlatform;
            JSONObject profile = new JSONObject()
                    .put("base", b)
                    .put("key", k)
                    .put("model", m)
                    .put("format", Arrays.asList("chat", "responses", "anthropic", "gemini").get(format.getSelectedItemPosition()))
                    .put("maxTokens", max);
            app.store.change(r -> {
                JSONObject p = r.optJSONObject("apiProfiles");
                if (p == null) { p = new JSONObject(); r.put("apiProfiles", p); }
                p.put(id, profile);
                r.put("provider", id)
                        .put("autoFill", autoFill.isChecked())
                        .put("fastMode", combineRequests.isChecked())
                        .put("delay", savedDelay)
                        .put("visionInput", visionInput.isChecked());
            });
            loadedBase = b;
            loadedKey = k;
        }
    }

    private void refreshAccounts() {
        if (accounts == null || app.chatgpt == null) return;
        loading = true;
        try {
            JSONObject root = app.store.read();
            selectedAccount = root.optString("activeAccount");
            accountRows = app.chatgpt.accounts();
            List<String> labels = new ArrayList<>();
            int selected = 0;
            for (int i = 0; i < accountRows.length(); i++) {
                JSONObject a = accountRows.getJSONObject(i);
                labels.add(a.optString("label") + " · " + a.optString("email") + (a.optString("accessToken").isEmpty() ? "（已断开）" : ""));
                if (selectedAccount.equals(a.getString("id"))) selected = i;
            }
            if (labels.isEmpty()) labels.add("尚未登录");
            UiKit.setSpinnerItems(this, accounts, palette, labels);
            accounts.setSelection(selected);
            connection.setText(AuthService.status.isEmpty()
                    ? (accountRows.length() == 0 ? "尚未连接 ChatGPT，点击上方按钮登录。" : "已保存本机账号，可读取模型并保存。")
                    : AuthService.status);
            refreshModels();
        } catch (Exception e) {
            connection.setText("账号状态暂时无法读取。");
        } finally {
            loading = false;
        }
    }

    private void refreshModels() throws Exception {
        JSONObject root = app.store.read();
        JSONObject catalogs = root.optJSONObject("catalogs");
        modelRows = catalogs == null ? null : catalogs.optJSONArray(selectedAccount);
        if (modelRows == null) modelRows = new JSONArray();
        List<String> labels = new ArrayList<>();
        int selected = 0;
        for (int i = 0; i < modelRows.length(); i++) {
            JSONObject m = modelRows.getJSONObject(i);
            labels.add(m.getString("name"));
            if (m.getString("id").equals(root.optString("chatgptModel"))) selected = i;
        }
        if (labels.isEmpty()) labels.add("先登录并读取模型");
        UiKit.setSpinnerItems(this, models, palette, labels);
        models.setSelection(selected);
    }

    private void startBrowserBridge(String targetEdgeUrl) {
        Intent intent = new Intent(this, BrowserBridgeService.class);
        intent.putExtra(BrowserBridgeService.RECEIVER, new ResultReceiver(handler) {
            @Override protected void onReceiveResult(int code, Bundle data) {
                if (isFinishing() || isDestroyed()) return;
                refreshStatusIndicators();
                if (code != 1) {
                    alert(data.getString("error"));
                    return;
                }
                ClipData clip = ClipData.newPlainText("Edge 手机连接码", data.getString(BrowserBridgeService.KEY));
                if (Build.VERSION.SDK_INT >= 33) {
                    PersistableBundle extras = new PersistableBundle();
                    extras.putBoolean(ClipDescription.EXTRA_IS_SENSITIVE, true);
                    clip.getDescription().setExtras(extras);
                }
                getSystemService(ClipboardManager.class).setPrimaryClip(clip);
                toast("Edge 连接已开启，连接码已复制到剪贴板。");
                if (targetEdgeUrl != null) openInEdge(targetEdgeUrl);
            }
        });
        try {
            startForegroundService(intent);
        } catch (RuntimeException failure) {
            alert("浏览器连接未启动，请保持「星答」在前台后重试。");
        }
    }

    private void openInEdge(String url) {
        Intent edge = new Intent(Intent.ACTION_VIEW, Uri.parse(url)).setPackage(EDGE_PACKAGE);
        try {
            startActivity(edge);
        } catch (ActivityNotFoundException failure) {
            alert("未找到 Microsoft Edge。可以复制学习通网址到浏览器打开。");
        }
    }

    private void login(boolean add) {
        if (preparingLogin) { toast("已有登录正在进行，可先取消再重试。"); return; }
        preparingLogin = true;
        String account = add || selectedAccount.isEmpty() ? null : selectedAccount;
        connection.setText("正在准备官方登录…");
        app.worker.execute(() -> {
            try {
                ChatGptAuth.Attempt attempt = app.chatgpt.begin(account);
                runOnUiThread(() -> {
                    try {
                        AuthService.start(this, attempt);
                        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(attempt.url)).addCategory(Intent.CATEGORY_BROWSABLE));
                        connection.setText("请在系统浏览器登录并授权，完成后返回助手。");
                    } catch (Exception e) {
                        app.chatgpt.cancelLogin();
                        preparingLogin = false;
                        connection.setText("无法打开登录浏览器，请检查手机浏览器设置。");
                    }
                });
            } catch (Exception e) {
                runOnUiThread(() -> {
                    preparingLogin = false;
                    connection.setText("登录未启动，请重试。");
                });
            }
        });
    }

    private void loadModels() {
        if (selectedAccount.isEmpty()) { alert("请先登录 ChatGPT。"); return; }
        String account = selectedAccount;
        connection.setText("正在读取当前账号可用模型…");
        Net.Cancel cancel = new Net.Cancel();
        app.worker.execute(() -> {
            try {
                JSONArray list = app.chatgpt.models(account, cancel);
                app.store.change(root -> {
                    JSONObject c = root.optJSONObject("catalogs");
                    if (c == null) { c = new JSONObject(); root.put("catalogs", c); }
                    c.put(account, list);
                });
                runOnUiThread(() -> {
                    try {
                        if (account.equals(selectedAccount)) refreshModels();
                        connection.setText("模型已读取，请选择模型后点「保存设置」。");
                    } catch (Exception ignored) {}
                });
            } catch (Exception e) {
                runOnUiThread(() -> connection.setText(e.getMessage() == null ? "模型读取失败，请检查网络。" : e.getMessage()));
            }
        });
    }

    private void signOut() {
        if (selectedAccount.isEmpty()) return;
        String account = selectedAccount;
        connection.setText("正在断开当前账号…");
        app.worker.execute(() -> {
            try {
                boolean remote = app.chatgpt.signOut(account, new Net.Cancel());
                runOnUiThread(() -> {
                    refreshAccounts();
                    refreshStatusIndicators();
                    connection.setText(remote ? "当前账号已断开。" : "本机凭据已清除；远端撤销未确认，可在 ChatGPT 设置中断开此应用。");
                });
            } catch (Exception e) {
                runOnUiThread(() -> connection.setText("断开未完成，请稍后重试。"));
            }
        });
    }

    private void accessibility() {
        UiKit.dialog(this, palette)
                .setTitle("开启读取与辅助操作权限")
                .setMessage("助手会在你点击浮窗或使用音量键快捷操作时读取学习通当前题目，必要时截屏并在本机识别；题目文字会发往你配置的模型服务；图片 / 公式识题另需允许发送本题裁图。开启辅助填写后，助手会检查并点选选项、写入输入框；主动开启逐题模式后，核对本题填写再进入下一题，可随时停止。服务只适配学习通，不会替你提交或交卷。\n\n同意后会打开系统无障碍设置，仍需你本人开启“星答”。")
                .setNegativeButton("暂不开启", null)
                .setPositiveButton("同意并打开设置", (d, w) -> {
                    try {
                        app.store.change(r -> r.put("accessibilityConsent", true));
                        StudyService service = StudyService.connected();
                        if (service != null) {
                            service.initializeIfAllowed();
                            refreshStatusIndicators();
                            toast(service.connectionDetail());
                        } else {
                            startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS));
                        }
                    } catch (Exception e) {
                        alert("无法打开系统设置，请手动进入无障碍设置。");
                    }
                })
                .show();
    }

    private void openLearning() {
        Intent intent = getPackageManager().getLaunchIntentForPackage(ScreenReader.PACKAGE);
        if (intent == null) {
            alert("没有找到学习通，请先安装官方学习通 App。");
            return;
        }
        startActivity(intent);
    }

    private void refreshLast() {
        if (lastQuestion == null || manualAnswer == null) return;
        try {
            JSONObject saved = app.store.read();
            JSONObject q = saved.optJSONObject("lastQuestion");
            if (q != null) {
                last = Question.fromJson(q);
                StringBuilder display = new StringBuilder(last.type + "\n" + last.title);
                for (int i = 0; i < last.options.size(); i++) {
                    display.append("\n").append((char) ('A' + i)).append(". ").append(last.options.get(i));
                }
                lastQuestion.setText(display.toString());
                manualAnswer.setText(saved.optString("lastAnswer"));
            }
        } catch (Exception ignored) {}
    }

    private void correct() {
        if (last == null) { alert("请先识别一道题。"); return; }
        try {
            String answer = last.validateAnswer(manualAnswer.getText().toString());
            String namespace = app.store.read().optString("lastNamespace");
            app.cache.put(last, namespace, answer, true);
            app.store.change(r -> r.put("lastAnswer", answer));
            StudyService service = StudyService.connected();
            if (service != null) service.correction(last, answer);
            refreshLibraryStats();
            toast("纠正答案已保存；下次优先使用，并按选项文字匹配。");
        } catch (Exception e) {
            alert(e.getMessage());
        }
    }

    private void importScreenshot() {
        UiKit.dialog(this, palette)
                .setTitle("导入截图识题")
                .setMessage("仅在手机本机识别所选截图。识别出一道完整题目后，题目文字会发送到你已保存的模型服务；导入图片不会触发自动点选。")
                .setNegativeButton("取消", null)
                .setPositiveButton("选择截图", (d, w) -> startActivityForResult(
                        new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE), 71))
                .show();
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != 71 || result != RESULT_OK || data == null || data.getData() == null) return;
        taskCancel = new Net.Cancel();
        Net.Cancel cancel = taskCancel;
        toast("正在本机识别截图…");
        app.worker.execute(() -> {
            try {
                byte[] bytes;
                try (InputStream in = getContentResolver().openInputStream(data.getData());
                     ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                    if (in == null) throw new IOException();
                    byte[] b = new byte[8192];
                    int n;
                    while ((n = in.read(b)) != -1) {
                        if (out.size() + n > 16000000) throw new IOException("截图文件过大，请换一张截图。");
                        out.write(b, 0, n);
                    }
                    bytes = out.toByteArray();
                }
                BitmapFactory.Options bounds = new BitmapFactory.Options();
                bounds.inJustDecodeBounds = true;
                BitmapFactory.decodeByteArray(bytes, 0, bytes.length, bounds);
                BitmapFactory.Options decode = new BitmapFactory.Options();
                int scale = 1;
                while (bounds.outWidth / scale > 3072 || bounds.outHeight / scale > 4096) scale *= 2;
                decode.inSampleSize = scale;
                Bitmap bitmap = BitmapFactory.decodeByteArray(bytes, 0, bytes.length, decode);
                if (bitmap == null) throw new IOException("图片无法读取。");
                runOnUiThread(() -> {
                    TextRecognizer reader = TextRecognition.getClient(new ChineseTextRecognizerOptions.Builder().build());
                    reader.process(InputImage.fromBitmap(bitmap, 0)).addOnSuccessListener(text -> {
                        try {
                            Question q = QuestionParser.parse(ScreenReader.ocrLines(text), false);
                            solveImported(q, cancel);
                        } catch (Exception e) {
                            alert(e.getMessage());
                        }
                    }).addOnFailureListener(e -> alert("图片文字识别失败，请换一张清晰完整的题目截图。"))
                            .addOnCompleteListener(t -> { reader.close(); bitmap.recycle(); });
                });
            } catch (Exception e) {
                runOnUiThread(() -> alert(e.getMessage() == null ? "图片无法读取。" : e.getMessage()));
            }
        });
    }

    private void solveImported(Question q, Net.Cancel cancel) {
        UiKit.dialog(this, palette)
                .setTitle("确认识别的题目")
                .setMessage(q.type + "\n" + q.title + "\n" + q.options)
                .setNegativeButton("取消", (d, w) -> cancel.cancel())
                .setPositiveButton("获取答案", (d, w) -> app.worker.execute(() -> {
                    try {
                        JSONObject root = app.store.read();
                        String provider = root.optString("provider", "deepseek");
                        String ns, answer;
                        if ("chatgpt".equals(provider)) {
                            String account = root.optString("activeAccount");
                            String model = root.optString("chatgptModel");
                            ns = "chatgpt:" + account + ":" + model;
                            answer = app.cache.get(q, ns);
                            if (answer == null) answer = app.chatgpt.solve(account, model, q, cancel);
                        } else {
                            JSONObject settings = root.getJSONObject("apiProfiles").getJSONObject(provider);
                            ModelClient client = new ModelClient(new RetryTransport(Net.HTTP));
                            ns = client.namespace(settings);
                            answer = app.cache.get(q, ns);
                            if (answer == null) answer = client.solve(settings, q, cancel);
                        }
                        cancel.check();
                        app.cache.put(q, ns, answer, false);
                        String latest = app.cache.get(q, ns);
                        String resolved = latest == null ? answer : latest;
                        String namespace = ns;
                        app.store.change(r -> r.put("lastQuestion", q.json())
                                .put("lastAnswer", resolved)
                                .put("lastNamespace", namespace));
                        runOnUiThread(() -> {
                            refreshLast();
                            refreshLibraryStats();
                            toast("答案已就绪。截图识题请手动核对和填写。");
                        });
                    } catch (Exception e) {
                        runOnUiThread(() -> alert(e.getMessage() == null ? "请求未完成，请重试。" : e.getMessage()));
                    }
                }))
                .show();
    }

    private String readAsset(String name) throws Exception {
        try (InputStream in = getAssets().open(name); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] b = new byte[4096];
            int n;
            while ((n = in.read(b)) != -1) out.write(b, 0, n);
            return out.toString("UTF-8");
        }
    }

    private void copyQqGroup() {
        ClipboardManager cm = getSystemService(ClipboardManager.class);
        if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("星答学习交流 QQ 群", LaunchGuide.QQ_GROUP));
        toast("已复制学习交流 QQ 群号：" + LaunchGuide.QQ_GROUP);
    }

    private void scheduleLaunchGuideIfNeeded() {
        if (launchGuideChecked) return;
        launchGuideChecked = true;
        if (!LaunchGuide.shouldAutoShow(app.store)) return;
        handler.post(() -> {
            if (!isFinishing() && !isDestroyed()) showLaunchGuideDialog(false);
        });
    }

    private void dismissLaunchGuideDialog() {
        if (launchGuideDialog != null) {
            try { if (launchGuideDialog.isShowing()) launchGuideDialog.dismiss(); } catch (Throwable ignored) {}
            launchGuideDialog = null;
        }
    }

    private void showLaunchGuideDialog(boolean manual) {
        if (isFinishing() || isDestroyed()) return;
        dismissLaunchGuideDialog();

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(18), dp(18), dp(18), dp(16));
        root.setBackground(UiKit.shape(palette.cardBg, palette.border, dp(1), dp(22)));

        // Header
        LinearLayout head = new LinearLayout(this);
        head.setOrientation(LinearLayout.HORIZONTAL);
        head.setGravity(Gravity.CENTER_VERTICAL);
        ImageView icon = new ImageView(this);
        icon.setImageResource(R.drawable.ic_brand_mark);
        icon.setScaleType(ImageView.ScaleType.FIT_CENTER);
        icon.setContentDescription("星答图标");
        LinearLayout.LayoutParams iconLp = new LinearLayout.LayoutParams(dp(34), dp(34));
        iconLp.rightMargin = dp(10);
        head.addView(icon, iconLp);

        LinearLayout titleCol = new LinearLayout(this);
        titleCol.setOrientation(LinearLayout.VERTICAL);
        LinearLayout titleLine = new LinearLayout(this);
        titleLine.setOrientation(LinearLayout.HORIZONTAL);
        titleLine.setGravity(Gravity.CENTER_VERTICAL);
        titleLine.addView(UiKit.text(this, LaunchGuide.TITLE, 17, palette.text, true));
        TextView ver = UiKit.badge(this, UiKit.appVersionLabel(this), palette.badgeBg, palette.badgeText, palette.badgeBorder);
        LinearLayout.LayoutParams verLp = new LinearLayout.LayoutParams(-2, -2);
        verLp.leftMargin = dp(8);
        titleLine.addView(ver, verLp);
        titleCol.addView(titleLine);
        titleCol.addView(UiKit.text(this, LaunchGuide.SUBTITLE, 11.5f, palette.muted, false), UiKit.fullWidth(this, -2, 2));
        head.addView(titleCol, new LinearLayout.LayoutParams(0, -2, 1));
        root.addView(head, new LinearLayout.LayoutParams(-1, -2));

        // Scrollable instructions & FAQ
        ScrollView scroll = new ScrollView(this);
        scroll.setVerticalScrollBarEnabled(true);
        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        body.setPadding(0, dp(2), dp(2), dp(2));
        for (LaunchGuide.Section section : LaunchGuide.sections()) {
            LinearLayout card = UiKit.softPanel(this, palette);
            card.addView(UiKit.text(this, section.heading, 13.5f, palette.text, true));
            for (String line : section.items) {
                TextView item = UiKit.text(this, line, 12.2f, palette.subText, false);
                item.setLineSpacing(dp(2), 1.05f);
                card.addView(item, UiKit.fullWidth(this, -2, 5));
            }
            body.addView(card, UiKit.fullWidth(this, -2, 8));
        }
        scroll.addView(body);
        int maxScrollHeight = Math.min(dp(300), Math.max(dp(180), (int) (getResources().getDisplayMetrics().heightPixels * 0.38f)));
        LinearLayout.LayoutParams scrollLp = new LinearLayout.LayoutParams(-1, maxScrollHeight);
        scrollLp.topMargin = dp(8);
        root.addView(scroll, scrollLp);

        // Pinned highlighted QQ Group card (always visible without scrolling)
        LinearLayout qqCard = new LinearLayout(this);
        qqCard.setOrientation(LinearLayout.HORIZONTAL);
        qqCard.setGravity(Gravity.CENTER_VERTICAL);
        qqCard.setPadding(dp(14), dp(11), dp(12), dp(11));
        qqCard.setBackground(UiKit.shape(palette.badgeBg, palette.badgeBorder, dp(1), dp(14)));

        LinearLayout qqLeft = new LinearLayout(this);
        qqLeft.setOrientation(LinearLayout.VERTICAL);
        qqLeft.addView(UiKit.text(this, "学习交流 QQ 群", 11.5f, palette.badgeText, true));
        TextView qqNum = UiKit.text(this, LaunchGuide.QQ_GROUP, 18.5f, palette.text, true);
        qqNum.setTextIsSelectable(true);
        qqLeft.addView(qqNum, UiKit.fullWidth(this, -2, 1));
        qqLeft.addView(UiKit.text(this, "使用答疑 · 问题反馈 · 开源更新交流", 11f, palette.muted, false), UiKit.fullWidth(this, -2, 1));
        qqCard.addView(qqLeft, new LinearLayout.LayoutParams(0, -2, 1));

        Button copyQqBtn = UiKit.primaryButton(this, palette, "复制群号", this::copyQqGroup);
        copyQqBtn.setTextSize(12.5f);
        copyQqBtn.setPadding(dp(13), dp(7), dp(13), dp(7));
        LinearLayout.LayoutParams copyLp = new LinearLayout.LayoutParams(-2, dp(38));
        copyLp.leftMargin = dp(10);
        qqCard.addView(copyQqBtn, copyLp);
        root.addView(qqCard, UiKit.fullWidth(this, -2, 10));

        // Do-not-auto-show preference checkbox
        CheckBox suppressBox = new CheckBox(this);
        suppressBox.setText("下次打开不再自动弹出（随时可在顶部「说明」查看）");
        suppressBox.setTextSize(12f);
        suppressBox.setTextColor(palette.subText);
        suppressBox.setButtonTintList(ColorStateList.valueOf(palette.primary));
        boolean initialSuppressed = !LaunchGuide.shouldAutoShow(app.store);
        suppressBox.setChecked(initialSuppressed);
        root.addView(suppressBox, UiKit.fullWidth(this, -2, 8));

        AlertDialog dialog = UiKit.dialog(this, palette)
                .setView(root)
                .setCancelable(true)
                .create();

        Runnable persistPreference = () -> {
            if (suppressBox.isChecked() == initialSuppressed) return;
            try {
                LaunchGuide.setAutoShowSuppressed(app.store, suppressBox.isChecked());
            } catch (Exception ignored) {}
        };
        dialog.setOnCancelListener(d -> persistPreference.run());
        dialog.setOnDismissListener(d -> {
            if (launchGuideDialog == dialog) launchGuideDialog = null;
        });

        Button okBtn = UiKit.primaryButton(this, palette, manual ? "关闭说明" : "我知道了，开始使用", () -> {
            persistPreference.run();
            dialog.dismiss();
        });
        root.addView(okBtn, UiKit.fullWidth(this, 44, 10));

        launchGuideDialog = dialog;
        dialog.show();
        Window window = dialog.getWindow();
        if (window != null) {
            window.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
            int dialogWidth = Math.min(dp(380), getResources().getDisplayMetrics().widthPixels - dp(28));
            window.setLayout(dialogWidth, ViewGroup.LayoutParams.WRAP_CONTENT);
        }
    }

    private void alert(String text) {
        if (!isFinishing() && !isDestroyed()) {
            UiKit.dialog(this, palette).setMessage(text).setPositiveButton("知道了", null).show();
        }
    }

    private void toast(String text) { Toast.makeText(this, text, Toast.LENGTH_LONG).show(); }

    @Override protected void onResume() {
        super.onResume();
        if (app.store != null) {
            String latestMode = AppThemePalette.savedMode(app.store);
            AppThemePalette latestPalette = AppThemePalette.resolve(latestMode, AppThemePalette.isSystemDark(this));
            if (!latestMode.equals(themeMode) || latestPalette != palette) {
                themeMode = latestMode;
                rebuildUi();
                return;
            }
            refreshAccounts();
            refreshLast();
            refreshStatusIndicators();
            refreshLibraryStats();
        }
    }

    @Override protected void onDestroy() {
        dismissLaunchGuideDialog();
        try { unregisterReceiver(stateChanged); } catch (Exception ignored) {}
        if (taskCancel != null) taskCancel.cancel();
        handler.removeCallbacksAndMessages(null);
        super.onDestroy();
    }
}
