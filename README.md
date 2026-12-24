<div align="center">

<img src="assets/icon.png" alt="星答 StarAnswer 图标" width="96" height="96" />

# 星答 · StarAnswer-Chaoxing

**跨端 AI 学习辅助工具｜桌面浏览器扩展 · Android 原生 App · 手机 Edge 脚本 · iOS Safari 独立脚本**

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Chrome%20%7C%20Edge%20%7C%20Android%20%7C%20iOS%20Safari-10b981.svg)](#支持平台与能力对比)
[![QQ 交流群](https://img.shields.io/badge/学习交流%20QQ%20群-1105863464-2563eb.svg)](#学习交流与反馈)

</div>

---

> [!IMPORTANT]
> **安全与使用边界声明**
> - 本项目基于 **GPL-3.0** 协议开源免费，仅用于个人学习复习辅助与技术交流。
> - **绝不自动提交、绝不自动交卷**：所有题目填答后均由用户本人核对并手动确认提交。
> - **本机凭据隔离**：API Key、ChatGPT 订阅令牌与本地题库仅加密保存在用户自己的设备或浏览器扩展存储中，不经过任何第三方中转服务器。

---

## 支持平台与能力对比

| 平台 | 形态 | 17 家 API 接口 | ChatGPT 订阅 | 原图 / 公式识题 | 本地纠正库 | 四套同步主题 |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Windows / macOS / Linux** | Chrome / Edge Manifest V3 扩展 | ✅ | ✅（可选本机桥接） | ✅ | ✅ | ✅ |
| **Android 11+** | 原生 App「星答」无障碍逐题浮窗 | ✅ | ✅（手机独立登录） | ✅ | ✅ | ✅ |
| **Android + Edge** | 手机 Edge + Tampermonkey 脚本 | ✅ | ✅（经星答本机连接） | ✅ | ✅ | ✅ |
| **iOS / iPadOS** | Safari + Stay / Tampermonkey 独立脚本 | ✅ | ❌（系统限制） | ✅ | ✅ | ✅ |

- **内置 17 家主流模型预设**：DeepSeek、OpenAI、Google Gemini、Anthropic Claude、阿里百炼（通义千问）、智谱 GLM、月之暗面 Kimi、字节火山方舟（豆包）、腾讯混元 / TokenHub、硅基流动、OpenRouter、Groq、Mistral 等，另支持自定义 OpenAI Chat / Responses / Claude / Gemini 四种协议。
- **四套统一视觉主题**：`跟随系统` / `浅色学院蓝` / `暖纸翡翠绿` / `石墨暗夜冰川蓝`。

---

## 快速开始

> 成品安装包（Android APK、桌面扩展 ZIP）请前往本仓库右侧 **Releases** 页面下载；油猴脚本也可直接从 `userscripts/` 目录获取。

### 1. Android 手机端 · 「星答」App（推荐）

支持在**官方学习通 App** 中逐题自动识别、点选、回读核对并翻页（已针对 Android 14/15/16 做零闪烁与多级提速优化）。

1. 从 **Releases** 下载并安装 `StarAnswer-Android-v0.3.24-arm64.apk`。
2. 打开「星答」，切到底部 **「模型」** 页：
   - 选择 17 家 API 平台之一填写 API Key 与模型并保存；或
   - 切换 **「ChatGPT 订阅」** 直接在手机上登录并读取可用模型。
3. 回到 **「首页」**，点击 **「开启无障碍与浮窗」**，在系统无障碍设置中启用「星答」。
4. 打开学习通 App 进入单题作答页，点击浮窗 **「逐题填写 → 下一题」**（过程中随时可点「停止」，绝不自动交卷）。

可选操作：在星答首页启用「音量键控制逐题填写」后，在学习通内短按音量＋开始，短按音量－停止，长按调节音量。点「隐藏」后任务继续运行。轻点屏幕边缘原来的悬浮窗位置可恢复显示。如果找不到触摸区，可在星答首页关闭再打开「显示悬浮窗」。

> **国产机型提示**：vivo / 小米 / 华为 / OPPO 等机型如遇后台断连或浮窗消失，请在系统应用设置中为「星答」开启**允许后台运行 / 自启动**。

---

### 2. Android 手机端 · Edge 网页版整页搜题

适合需要在手机浏览器中一次整页批量搜题、核对已公布答案与导入纠正库的场景。

1. 手机安装正式版 **Microsoft Edge**，并在 Edge 扩展商店安装 **Tampermonkey（篡改猴）**。
2. **关键步骤**：在 Edge 扩展管理 → Tampermonkey 详情中，开启 **「允许用户脚本」**。
3. 打开「星答」首页 → 点击 **「安装 / 更新 Edge 脚本」**（会自动启动本机连接并复制 64 位连接码），在跳转的 Edge 引导页点击安装并确认；若油猴弹出 `127.0.0.1` 或接口域名权限提示，请选择 **「始终允许」**。
4. 点击引导页 **「打开已安装脚本的设置」**（油猴配置与星答 App 独立）：
   - **API 模式**：直接选择平台、填 API Key 与模型保存；
   - **ChatGPT 订阅模式**：先在星答「模型」页登录，再在此处粘贴 64 位连接码，并保持星答本机连接运行。
5. 在 Edge 打开 `https://i.chaoxing.com/`，建议在菜单中开启 **「查看桌面网站」**，进入具体作业/考试页后浮窗自动出现。

---

### 3. iOS / iPadOS · Safari 独立脚本版

完全脱离本地服务端，页内 Closed Shadow DOM 隔离弹窗配置，支持 iOS 15–18+。

1. 在 App Store 安装 **Stay**（推荐）或 **Tampermonkey** / **Userscripts**，并在 iPhone「设置 → Safari 浏览器 → 扩展」中启用并允许访问学习通网站。
2. 导入本仓库中的 [userscripts/chaoxing-ios.user.js](userscripts/chaoxing-ios.user.js)（支持直接通过 Raw 链接订阅或本地文件导入）。
3. 用 Safari 打开 `https://i.chaoxing.com/`，首次进入会自动弹出设置与说明窗（后续可随时点右下角 **「✦ 星答设置」** 打开），填写任一平台的 HTTPS API Key 与模型，点 **「保存设置」** 与 **「测试连接」**。
4. 在 Safari 地址栏菜单切换 **「请求桌面网站」**，进入作业或考试页即可使用浮窗一键搜题填答。

---

### 4. 桌面端 · Chrome / Edge 扩展

1. 从 **Releases** 下载 `StarAnswer-Desktop-Extension-v1.2.40.zip` 并解压（或直接使用本仓库 `desktop/extension/` 目录）。
2. 在 Chrome / Edge 地址栏打开 `chrome://extensions` 或 `edge://extensions`，开启右上角 **开发者模式**。
3. 点击 **「加载已解压的扩展程序」**，选择解压后的扩展目录。
4. 点击浏览器工具栏扩展图标配置 API Key 与模型，打开学习通网页版做题页即可使用。

---

## 仓库目录结构

```text
StarAnswer-Chaoxing/
├── assets/                     # 品牌图标素材
├── desktop/
│   ├── extension/              # 桌面端 Chrome / Edge Manifest V3 扩展源码
│   └── bridge/                 # 桌面端可选 ChatGPT 订阅本机桥接源码（不含运行时数据）
├── android/                    # Android 原生应用「星答」源码（Gradle + Java 17）
├── userscripts/
│   ├── build-edge-userscript.cjs   # 手机 Edge 油猴脚本构建脚本
│   ├── build-ios-userscript.cjs    # iOS Safari 独立版构建脚本
│   ├── chaoxing-edge.user.js       # 手机 Edge 油猴脚本成品
│   ├── chaoxing-ios.user.js        # iOS Safari 独立脚本成品
│   ├── ios-userscript.test.cjs     # iOS 独立版自动化测试
│   └── popup/                      # 移动端脚本设置界面源码
├── LICENSE                     # GNU GPL-3.0 开源协议
└── README.md
```

---

## 本地构建与开发

### 重新生成手机端油猴脚本（需要 Node.js 18+）

```bash
# 重新生成手机 Edge 油猴脚本（自动同步至 android/app/src/main/assets/）
node userscripts/build-edge-userscript.cjs

# 重新生成 iOS Safari 独立版油猴脚本
node userscripts/build-ios-userscript.cjs

# 语法校验
node --check userscripts/chaoxing-edge.user.js
node --check userscripts/chaoxing-ios.user.js
```

### 编译 Android 应用（需要 JDK 17 + Android SDK 35）

```bash
cd android
# 运行全部单元测试（255 项）与 Debug 构建
./gradlew :app:testDebugUnitTest :app:assembleDebug
```

如需构建自签名 Release 包，可在 `android/` 根目录新建本地 `signing.properties`（已被 `.gitignore` 忽略，不会提交到 Git）或设置环境变量 `STARANSWER_SIGNING_PROPS`，格式如下：

```properties
storeFile=your-release-key.jks
storePassword=your-store-password
keyAlias=your-key-alias
keyPassword=your-key-password
```

---

## 学习交流与反馈

- **学习交流 QQ 群**：**`1105863464`**（使用答疑、问题反馈、版本更新同步）
- 遇到页面结构更新或识别问题，欢迎提交 Issue 或进群交流。

---

## 开源协议

本项目采用 [GNU General Public License v3.0 (GPL-3.0)](LICENSE) 协议开源。二次修改或分发必须遵循相同协议并公开对应源代码。
