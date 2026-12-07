package cn.local.studyhelper;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.*;

/** Narrow, user-started RPC interface for the signed mobile browser extension. */
final class MobileBrowserBridge implements Closeable {
    static final int PORT = 17361;
    static final Pattern KEY = Pattern.compile("[a-f0-9]{64}");
    private static final int MAX_BODY = 12 * 1024 * 1024;
    private static final int MAX_TEXT = 256 * 1024;
    private static final long JOB_LIFETIME = TimeUnit.MINUTES.toNanos(4);
    private static final Pattern DATA_URL = Pattern.compile("data:image/(?:png|jpeg|gif|webp);base64,");
    private static final Pattern SCRIPT_VERSION = Pattern.compile("(?m)^// @version +([0-9]+(?:\\.[0-9]+){2,3})$");
    private static final Pattern DESKTOP_VERSION = Pattern.compile("(?m)^// @desktop-base +([0-9]+(?:\\.[0-9]+){2})$");
    private final SettingsStore store;
    private final ChatGptAuth auth;
    private final String origin;
    private final byte[] key;
    private final byte[] userscript;
    private final byte[] setupHtml;
    private final ServerSocket server = new ServerSocket();
    private final Set<Socket> clients = ConcurrentHashMap.newKeySet();
    private final Set<Net.Cancel> activeReads = ConcurrentHashMap.newKeySet();
    private final ThreadPoolExecutor requests = new ThreadPoolExecutor(
            4, 4, 0, TimeUnit.SECONDS, new ArrayBlockingQueue<>(8));
    private final ScheduledThreadPoolExecutor solves = new ScheduledThreadPoolExecutor(1);
    private final ScheduledThreadPoolExecutor deadlines = new ScheduledThreadPoolExecutor(1);
    private final Map<String, Job> jobs = new LinkedHashMap<>();

    MobileBrowserBridge(SettingsStore store, ChatGptAuth auth, String origin, String key, int port) throws IOException {
        this(store, auth, origin, key, port, new byte[0]);
    }

    MobileBrowserBridge(SettingsStore store, ChatGptAuth auth, String origin, String key, int port, byte[] userscript) throws IOException {
        this.store = store;
        this.auth = auth;
        this.origin = origin;
        this.key = key.getBytes(StandardCharsets.US_ASCII);
        this.userscript = userscript;
        this.setupHtml = setupHtml(userscript);
        solves.setRemoveOnCancelPolicy(true);
        deadlines.setRemoveOnCancelPolicy(true);
        try {
            server.setReuseAddress(true);
            server.bind(new InetSocketAddress(InetAddress.getByName("127.0.0.1"), port), 8);
        } catch (IOException error) {
            server.close();
            throw error;
        }
        new Thread(this::accept, "browser-loopback").start();
    }

    int port() { return server.getLocalPort(); }

    private void accept() {
        while (!server.isClosed()) {
            try {
                Socket client = server.accept();
                clients.add(client);
                try {
                    requests.execute(() -> serve(client));
                } catch (RejectedExecutionException busy) {
                    clients.remove(client);
                    client.close();
                }
            } catch (IOException error) {
                close();
                return;
            }
        }
    }

    private static String headerLine(InputStream input, int[] remaining) throws IOException {
        ByteArrayOutputStream line = new ByteArrayOutputStream();
        while (remaining[0]-- > 0) {
            int value = input.read();
            if (value == -1) throw new EOFException();
            if (value == '\r' && input.read() == '\n') return line.toString("US-ASCII");
            if (value < 32 || value > 126) throw new IOException("Invalid header");
            line.write(value);
        }
        throw new IOException("Header too large");
    }

    private void serve(Socket client) {
        try (Socket socket = client) {
            socket.setSoTimeout(5000);
            InputStream input = new BufferedInputStream(socket.getInputStream());
            OutputStream output = socket.getOutputStream();
            int[] remaining = {8192};
            String request = headerLine(input, remaining);
            Map<String, String> headers = new HashMap<>();
            for (String line = headerLine(input, remaining); !line.isEmpty(); line = headerLine(input, remaining)) {
                int colon = line.indexOf(':');
                if (colon < 1) throw new IOException("Invalid header");
                String name = line.substring(0, colon).toLowerCase(Locale.ROOT);
                if (headers.putIfAbsent(name, line.substring(colon + 1).trim()) != null) {
                    throw new IOException("Duplicate header");
                }
            }
            if (!("127.0.0.1:" + port()).equals(headers.get("host"))) {
                reply(output, 403, false, error("访问来源不符合预期。"));
                return;
            }
            if ("GET /setup HTTP/1.1".equals(request) || "GET /settings HTTP/1.1".equals(request)) {
                page(output, "text/html; charset=utf-8", setupHtml);
                return;
            }
            if ("GET /install/chaoxing-edge.user.js HTTP/1.1".equals(request) && userscript.length != 0) {
                page(output, "application/javascript; charset=utf-8", userscript);
                return;
            }
            boolean authorizedOrigin = origin.equals(headers.get("origin"));
            boolean tampermonkey = "POST /userscript/rpc HTTP/1.1".equals(request)
                    && !headers.containsKey("origin")
                    && "none".equals(headers.get("sec-fetch-site"))
                    && "tampermonkey".equals(headers.get("x-cqa-channel"));
            if (!authorizedOrigin && !tampermonkey) {
                reply(output, 403, false, error("访问来源不符合预期。"));
                return;
            }
            if ("OPTIONS /rpc HTTP/1.1".equals(request)
                    && "POST".equals(headers.get("access-control-request-method"))) {
                reply(output, 204, true, null);
                return;
            }
            if ((!tampermonkey && !"POST /rpc HTTP/1.1".equals(request))
                    || !MessageDigest.isEqual(key, headers.getOrDefault("x-chaoxing-client", "")
                    .getBytes(StandardCharsets.US_ASCII))) {
                reply(output, 403, authorizedOrigin, error("手机连接码不匹配。"));
                return;
            }
            String length = headers.getOrDefault("content-length", "");
            if (headers.containsKey("transfer-encoding") || !length.matches("[0-9]{1,8}")
                    || !"application/json".equals(headers.get("content-type"))) {
                reply(output, 400, authorizedOrigin, error("手机连接请求格式无效。"));
                return;
            }
            int size = Integer.parseInt(length);
            if (size > MAX_BODY) {
                reply(output, 413, authorizedOrigin, error("本次题目内容过大，请分开处理。"));
                return;
            }
            byte[] body = new byte[size];
            new DataInputStream(input).readFully(body);
            JSONObject result;
            try {
                result = dispatch(new JSONObject(new String(body, StandardCharsets.UTF_8)));
            } catch (Exception failure) {
                result = error(publicError(failure));
            }
            reply(output, 200, authorizedOrigin, result);
        } catch (IOException | JSONException ignored) {
            // A dropped request can be retried by the paired extension.
        } finally {
            clients.remove(client);
        }
    }

    private static String versionLabel(String metadata, Pattern pattern) {
        Matcher match = pattern.matcher(metadata);
        return match.find() ? "v" + match.group(1) : "未标注";
    }

    private static byte[] setupHtml(byte[] script) {
        String metadata = new String(script, 0, Math.min(script.length, 4096), StandardCharsets.UTF_8);
        String scriptVersion = versionLabel(metadata, SCRIPT_VERSION);
        String desktopVersion = versionLabel(metadata, DESKTOP_VERSION);
        String install = script.length == 0 ? "<p>此安装包内没有 Edge 脚本。</p>"
                : "<a class=\"btn\" href=\"/install/chaoxing-edge.user.js\">在油猴中安装 / 更新 " + scriptVersion + "</a>";
        return String.format(Locale.ROOT, """
                <!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1">
                <title>星答 · Edge 脚本安装与更新</title>
                <style>
                body{margin:0;padding:20px 14px;background:#f4f6fa;color:#0f172a;font-family:system-ui,sans-serif}
                main{max-width:460px;margin:auto;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:18px}
                h1{margin:0 0 8px;font-size:20px}p,li{font-size:14px;color:#475569;line-height:1.65}
                ol{padding-left:20px;margin:12px 0 16px}li{margin-bottom:6px}
                .btn{display:block;padding:12px;text-align:center;border-radius:10px;background:#2563eb;color:#fff;text-decoration:none;font-weight:600}
                .sub{display:block;margin-top:10px;padding:10px;text-align:center;border-radius:10px;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;text-decoration:none;font-weight:600}
                .note{margin-top:14px;padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12.5px;color:#64748b}
                </style></head><body><main><h1>Edge 脚本安装与更新</h1>
                <p>安装包内脚本 %s · 桌面基线 %s</p>
                <ol>
                <li>先在正式版 Microsoft Edge 安装 <strong>Tampermonkey（篡改猴）</strong>，并在扩展详情中开启<strong>「允许用户脚本」</strong>。</li>
                <li>点击下方蓝色按钮，在油猴页面确认安装或更新；如弹出 <code>127.0.0.1</code> 或接口域名跨域提示，请点<strong>「始终允许」</strong>。</li>
                <li>点击<strong>「打开已安装脚本的设置」</strong>完成模型配置（与星答 App 配置独立）：API 用户直接填 Key 保存；ChatGPT 订阅用户请先在星答登录，再粘贴星答自动复制的 64 位连接码，并保持星答本机连接运行。</li>
                <li>打开学习通网页版（建议在 Edge 菜单开启<strong>「查看桌面网站」</strong>），进入具体作业或考试页面即可使用浮窗。</li>
                </ol>
                %s
                <a class="sub" href="/settings">打开已安装脚本的设置</a>
                <div class="note">使用答疑与反馈交流 · 星答学习交流 QQ 群：<strong>1105863464</strong>（本工具绝不自动交卷，请核对后自行提交）</div>
                </main></body></html>
                """, scriptVersion, desktopVersion, install).getBytes(StandardCharsets.UTF_8);
    }

    private JSONObject dispatch(JSONObject request) throws Exception {
        switch (request.optString("action")) {
            case "status": return status();
            case "models":
            case "readImages":
                boolean models = "models".equals(request.optString("action"));
                Net.Cancel cancel = new Net.Cancel();
                Future<?> timeout;
                synchronized (this) {
                    timeout = deadlines.schedule(cancel::cancel, 16, TimeUnit.SECONDS);
                    activeReads.add(cancel);
                }
                try {
                    if (models) return new JSONObject().put("models", auth.models(request.getString("accountId"), cancel));
                    return BrowserImages.read(request.getJSONArray("images"), cancel);
                } finally {
                    timeout.cancel(false);
                    activeReads.remove(cancel);
                }
            case "solveStart": return start(request);
            case "solvePoll": return jobStatus(request.getString("jobId"), false);
            case "solveCancel": return jobStatus(request.getString("jobId"), true);
            default: return error("手机连接不支持这项请求。");
        }
    }

    private JSONObject status() throws Exception {
        JSONArray saved = store.read().optJSONArray("accounts");
        JSONArray accounts = new JSONArray();
        boolean connected = false;
        for (int i = 0; saved != null && i < saved.length(); i++) {
            JSONObject account = saved.getJSONObject(i);
            boolean enabled = !account.optString("accessToken").isEmpty()
                    && ChatGptAuth.allowed(account.optString("scope"));
            connected |= enabled;
            accounts.put(new JSONObject()
                    .put("id", account.getString("id"))
                    .put("label", account.optString("label"))
                    .put("email", account.optString("email"))
                    .put("enabled", enabled));
        }
        return new JSONObject().put("connected", connected).put("accounts", accounts);
    }

    private static String boundedText(Object value, int limit) {
        if (!(value instanceof String) || ((String) value).isEmpty() || ((String) value).length() > limit) {
            throw new IllegalArgumentException("输入过长或格式无效");
        }
        return (String) value;
    }

    static Object validatedInput(Object value) throws JSONException {
        if (value instanceof String) return boundedText(value, MAX_TEXT);
        if (!(value instanceof JSONArray)) throw new IllegalArgumentException("图片题格式无效");
        JSONArray input = (JSONArray) value;
        if (input.length() == 0 || input.length() > 33) throw new IllegalArgumentException("图片题格式无效");
        JSONArray result = new JSONArray();
        int imageCount = 0, imageSize = 0, textSize = 0;
        for (int i = 0; i < input.length(); i++) {
            JSONObject part = input.getJSONObject(i);
            String type = part.getString("type");
            if ("input_text".equals(type)) {
                String text = boundedText(part.get("text"), MAX_TEXT);
                textSize += text.length();
                if (textSize > MAX_TEXT) throw new IllegalArgumentException("题目内容过长");
                result.put(new JSONObject().put("type", type).put("text", text));
            } else if ("input_image".equals(type)) {
                String url = boundedText(part.get("image_url"), MAX_BODY);
                java.util.regex.Matcher header = DATA_URL.matcher(url);
                if (!header.lookingAt()) throw new IllegalArgumentException("需要已读取的题目原图");
                imageSize += url.length() - header.end();
                if (++imageCount > 16 || imageSize > 8 * 1024 * 1024 + 64) {
                    throw new IllegalArgumentException("题目原图数量或大小超限");
                }
                Base64.getDecoder().decode(url.substring(header.end()));
                result.put(new JSONObject().put("type", type).put("image_url", url).put("detail", "high"));
            } else {
                throw new IllegalArgumentException("题目内容类型无效");
            }
        }
        return result;
    }

    private synchronized JSONObject start(JSONObject request) throws Exception {
        long now = System.nanoTime();
        jobs.values().removeIf(job -> now - job.created > JOB_LIFETIME && !"running".equals(job.state));
        if (jobs.values().stream().anyMatch(job -> "running".equals(job.state))) {
            return error("已有一道或一批题目正在请求，请等它完成或先停止。");
        }
        String account = boundedText(request.get("accountId"), 128);
        String model = boundedText(request.get("model"), 256);
        String instructions = boundedText(request.get("instructions"), MAX_TEXT);
        Object input = validatedInput(request.get("input"));
        if (jobs.size() >= 8) jobs.remove(jobs.keySet().iterator().next());
        String id = UUID.randomUUID().toString();
        Job job = new Job(now);
        jobs.put(id, job);
        job.timeout = deadlines.schedule(() -> cancel(job), 165, TimeUnit.SECONDS);
        job.future = solves.submit(() -> {
            String text = null;
            String failure = null;
            try {
                text = auth.infer(account, model, instructions, input, 0, job.cancel);
            } catch (Exception e) {
                failure = publicError(e);
            }
            synchronized (MobileBrowserBridge.this) {
                job.timeout.cancel(false);
                if ("running".equals(job.state)) {
                    job.state = failure == null ? "done" : "failed";
                    job.text = text;
                    job.error = failure;
                }
            }
        });
        return new JSONObject().put("jobId", id);
    }

    private synchronized void cancel(Job job) {
        if (!"running".equals(job.state)) return;
        job.state = "cancelled";
        job.timeout.cancel(false);
        job.future.cancel(true);
        job.cancel.cancel();
    }

    private synchronized JSONObject jobStatus(String id, boolean cancel) throws JSONException {
        Job job = jobs.get(id);
        if (job == null) return error("此请求已结束，请重新搜题。");
        if (cancel) cancel(job);
        return new JSONObject().put("state", job.state).put("text", job.text).put("error", job.error);
    }

    private static final class Job {
        final long created;
        final Net.Cancel cancel = new Net.Cancel();
        String state = "running", text, error;
        Future<?> timeout, future;
        Job(long created) { this.created = created; }
    }

    private static String publicError(Exception failure) {
        String message = failure.getMessage();
        if (message != null && message.length() < 220 && (message.startsWith("请求失败（HTTP ")
                || message.startsWith("请先选择 ChatGPT") || message.startsWith("请先使用 ChatGPT 登录")
                || message.startsWith("所选模型不在") || message.startsWith("当前 ChatGPT 账号")
                || message.startsWith("题目原图") || message.startsWith("ChatGPT 登录已过期")
                || message.startsWith("ChatGPT 回答") || message.startsWith("ChatGPT 请求失败")
                || message.startsWith("ChatGPT 连接中断"))) return message;
        if (failure instanceof IllegalArgumentException || failure instanceof JSONException) return "题目内容或模型选择无效。";
        return "请求未完成，请检查手机网络、订阅登录和模型设置。";
    }

    private static JSONObject error(String message) throws JSONException {
        return new JSONObject().put("error", message);
    }

    private static void page(OutputStream out, String type, byte[] bytes) throws IOException {
        String headers = "HTTP/1.1 200 OK\r\nConnection: close\r\nCache-Control: no-store\r\n"
                + "Content-Type: " + type + "\r\nContent-Length: " + bytes.length + "\r\n"
                + "X-Content-Type-Options: nosniff\r\nX-Frame-Options: DENY\r\n"
                + "Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; frame-ancestors 'none'\r\n\r\n";
        out.write(headers.getBytes(StandardCharsets.US_ASCII));
        out.write(bytes);
        out.flush();
    }

    private void reply(OutputStream out, int status, boolean cors, JSONObject value) throws IOException {
        byte[] bytes = value == null ? new byte[0] : value.toString().getBytes(StandardCharsets.UTF_8);
        String reason = switch (status) {
            case 200 -> "OK";
            case 204 -> "No Content";
            case 400 -> "Bad Request";
            case 403 -> "Forbidden";
            default -> "Payload Too Large";
        };
        String headers = "HTTP/1.1 " + status + " " + reason + "\r\nConnection: close\r\nCache-Control: no-store\r\n"
                + "X-Content-Type-Options: nosniff\r\n";
        if (status != 204) headers += "Content-Type: application/json; charset=utf-8\r\nContent-Length: " + bytes.length + "\r\n";
        if (cors) headers += "Access-Control-Allow-Origin: " + origin + "\r\nVary: Origin\r\n"
                + "Access-Control-Allow-Methods: POST, OPTIONS\r\nAccess-Control-Allow-Headers: Content-Type, X-Chaoxing-Client\r\n"
                + "Access-Control-Allow-Private-Network: true\r\n";
        out.write((headers + "\r\n").getBytes(StandardCharsets.US_ASCII));
        out.write(bytes);
        out.flush();
    }

    @Override public synchronized void close() {
        try { server.close(); } catch (IOException ignored) {}
        for (Socket client : clients) {
            try { client.close(); } catch (IOException ignored) {}
        }
        clients.clear();
        for (Net.Cancel read : activeReads) read.cancel();
        for (Job job : jobs.values()) cancel(job);
        jobs.clear();
        solves.shutdownNow();
        deadlines.shutdownNow();
        requests.shutdownNow();
    }
}
