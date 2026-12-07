package cn.local.studyhelper;

import org.json.JSONObject;
import java.util.*;

/** Startup usage guide, FAQ copy, community QQ group metadata and display preference. */
public final class LaunchGuide {
    public static final String QQ_GROUP = "1105863464";
    public static final String PREF_SUPPRESS_KEY = "hideLaunchGuide";
    public static final String TITLE = "欢迎使用「星答」";
    public static final String SUBTITLE = "使用说明 · 常见问题 · 开源学习交流";

    public static final class Section {
        public final String heading;
        public final List<String> items;

        Section(String heading, List<String> items) {
            this.heading = heading;
            this.items = Collections.unmodifiableList(items);
        }
    }

    public static List<Section> sections() {
        return Collections.unmodifiableList(Arrays.asList(
                new Section("方式一 · 学习通 App 逐题（推荐）", Arrays.asList(
                        "1. 先配模型：切到底部「模型」页，选 17 家 API 平台填 Key 并保存，或登录 ChatGPT 订阅账号并读取模型。",
                        "2. 授权限：回「首页」点「开启无障碍与浮窗」，按提示在系统无障碍中开启「星答」。",
                        "3. 开始使用：打开学习通 App 进入单题作答页，点浮窗「逐题填写 → 下一题」，软件会先核对选中状态再翻页。"
                )),
                new Section("方式二 · 手机 Edge 网页版（整页搜题）", Arrays.asList(
                        "1. 准备环境：安装正式版 Microsoft Edge 和 Tampermonkey（篡改猴）扩展，并在 Edge 扩展设置中开启「允许用户脚本」。",
                        "2. 安装脚本：在「首页」点「安装 / 更新 Edge 脚本」，在跳转页面确认安装脚本（连接码会自动复制）；如油猴弹出域名权限提示请点「始终允许」。",
                        "3. 单独配模型：点引导页「打开已安装脚本的设置」，API 用户直接填 Key 保存；ChatGPT 订阅用户请粘贴 64 位连接码并保持星答本机连接运行。",
                        "4. 进入做题：在 Edge 打开学习通网页版（建议切「查看桌面网站」），进入具体作业或考试页即可看到浮窗。"
                )),
                new Section("常见问题与安全说明", Arrays.asList(
                        "• 浮窗不显示 / 后台断连：回「首页」重新开启无障碍或 Edge 连接；vivo / 小米 / 华为等机型请在系统设置允许后台运行。",
                        "• 点 Edge 安装脚本只显示源码：请检查正式版 Edge 中 Tampermonkey 是否已启用并打开「允许用户脚本」。",
                        "• 图片或公式题：在「模型」页开启「图片 / 公式题发送本题裁图」，并选用支持看图的模型。",
                        "• 答题速度优化：本地等待已极致压缩，速度主要取决于所选模型响应，可优先选择低延迟或非深度思考模型。",
                        "• 开源与边界：本软件开源免费，仅作学习辅助与技术交流；绝不自动提交或交卷，所有凭据仅加密存于本机，请核对后再自行提交。"
                ))
        ));
    }

    public static boolean shouldAutoShow(SettingsStore store) {
        if (store == null) return true;
        try {
            JSONObject root = store.read();
            return !root.optBoolean(PREF_SUPPRESS_KEY, false);
        } catch (Exception ignored) {
            return true;
        }
    }

    public static void setAutoShowSuppressed(SettingsStore store, boolean suppressed) throws Exception {
        if (store == null) return;
        store.change(root -> root.put(PREF_SUPPRESS_KEY, suppressed));
    }

    private LaunchGuide() {}
}
