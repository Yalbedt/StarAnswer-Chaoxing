package cn.local.studyhelper;

import static org.junit.Assert.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.json.*;
import org.junit.Test;

public class MobileBrowserBridgeTest {
    private static final String ORIGIN = "chrome-extension://aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
    private static final String KEY = "d".repeat(64);
    private final AtomicInteger inferences = new AtomicInteger();
    private final CountDownLatch entered = new CountDownLatch(1);

    private MobileBrowserBridge start() throws Exception {
        SettingsStore store = new SettingsStore() {
            private final JSONObject data = new JSONObject().put("accounts", new JSONArray().put(new JSONObject()
                    .put("id", "demo").put("label", "Demo").put("accessToken", "synthetic-access")
                    .put("refreshToken", "synthetic-refresh").put("expiresAt", Long.MAX_VALUE)
                    .put("scope", "chatgpt.tokens.use.direct resource.invoke")));
            public JSONObject read() throws Exception { return new JSONObject(data.toString()); }
            public void change(Editor editor) throws Exception { editor.edit(data); }
        };
        ChatGptAuth auth = new ChatGptAuth(store, (url, method, headers, body, cancel) -> {
            assertEquals("Bearer synthetic-access", headers.get("Authorization"));
            if (url.endsWith("/models")) return new Net.Reply(200,
                    "{\"models\":[{\"visibility\":\"list\",\"slug\":\"demo-model\"}]}");
            assertTrue(url.endsWith("/responses"));
            JSONObject request = new JSONObject(body);
            assertFalse(request.getBoolean("store"));
            inferences.incrementAndGet();
            if (body.contains("pause-demo")) {
                entered.countDown();
                while (true) { cancel.check(); Thread.sleep(20); }
            }
            return new Net.Reply(200, "data: {\"type\":\"response.output_text.delta\",\"delta\":\"B\"}\n\n"
                    + "data: {\"type\":\"response.completed\",\"response\":{\"status\":\"completed\"}}\n\n");
        });
        return new MobileBrowserBridge(store, auth, ORIGIN, KEY, 0);
    }

    private static String request(MobileBrowserBridge bridge, String method, String origin, String key, JSONObject body) throws Exception {
        return rawRequest(bridge, method + " /rpc", "Origin: " + origin + "\r\nAccess-Control-Request-Method: POST\r\n", key, body);
    }

    private static String rawRequest(MobileBrowserBridge bridge, String line, String metadata, String key, JSONObject body) throws Exception {
        byte[] bytes = body == null ? new byte[0] : body.toString().getBytes(StandardCharsets.UTF_8);
        try (Socket socket = new Socket("127.0.0.1", bridge.port())) {
            socket.setSoTimeout(3000);
            String headers = line + " HTTP/1.1\r\nHost: 127.0.0.1:" + bridge.port()
                    + "\r\n" + metadata + "X-Chaoxing-Client: " + key
                    + "\r\nContent-Type: application/json\r\nContent-Length: " + bytes.length
                    + "\r\nConnection: close\r\n\r\n";
            socket.getOutputStream().write(headers.getBytes(StandardCharsets.US_ASCII));
            socket.getOutputStream().write(bytes);
            return new String(socket.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    @Test public void userscriptNeedsPrivateKeyAndPrivilegedRequestMetadata() throws Exception {
        try (MobileBrowserBridge bridge = start()) {
            String request = "POST /userscript/rpc";
            String metadata = "Sec-Fetch-Site: none\r\nX-CQA-Channel: tampermonkey\r\n";
            JSONObject status = new JSONObject().put("action", "status");
            assertTrue(rawRequest(bridge, request, metadata, "wrong", status).startsWith("HTTP/1.1 403"));
            assertTrue(rawRequest(bridge, request, metadata + "Origin: https://example.org\r\n", KEY, status).startsWith("HTTP/1.1 403"));
            assertTrue(rawRequest(bridge, "POST /rpc", metadata, KEY, status).startsWith("HTTP/1.1 403"));
            String response = rawRequest(bridge, request, metadata, KEY, status);
            assertTrue(response.startsWith("HTTP/1.1 200"));
            assertFalse(response.contains("Access-Control-Allow-Origin"));
            assertFalse(response.contains("synthetic-"));
            assertTrue(response.contains("\"connected\":true"));
            String setup = rawRequest(bridge, "GET /settings", "", "", null);
            assertTrue(setup.startsWith("HTTP/1.1 200"));
            assertTrue(setup.contains("X-Frame-Options: DENY"));
        }
    }

    @Test public void setupOffersTheVersionActuallyPackagedWithoutCaching() throws Exception {
        String script = "// ==UserScript==\n// @version      2.4.7.1\n// @desktop-base 2.4.7\n// ==/UserScript==\n";
        try (MobileBrowserBridge bridge = new MobileBrowserBridge(null, null, ORIGIN, KEY, 0,
                script.getBytes(StandardCharsets.UTF_8))) {
            String setup = rawRequest(bridge, "GET /setup", "", "", null);
            assertTrue(setup.startsWith("HTTP/1.1 200"));
            assertTrue(setup.contains("安装包内脚本 v2.4.7.1 · 桌面基线 v2.4.7"));
            assertTrue(setup.contains("href=\"/install/chaoxing-edge.user.js\""));
            assertTrue(setup.contains("href=\"/settings\""));
            assertTrue(setup.contains("允许用户脚本"));
            assertTrue(setup.contains("查看桌面网站"));
            assertTrue(setup.contains(LaunchGuide.QQ_GROUP));
            String download = rawRequest(bridge, "GET /install/chaoxing-edge.user.js", "", "", null);
            assertTrue(download.contains("Cache-Control: no-store"));
            assertEquals(script, download.substring(download.indexOf("\r\n\r\n") + 4));
        }
    }

    private static JSONObject rpc(MobileBrowserBridge bridge, JSONObject body) throws Exception {
        String response = request(bridge, "POST", ORIGIN, KEY, body);
        assertTrue(response.startsWith("HTTP/1.1 200"));
        return new JSONObject(response.substring(response.indexOf("\r\n\r\n") + 4));
    }

    @Test public void requiresPairedOriginAndKeyAndKeepsTokensNative() throws Exception {
        try (MobileBrowserBridge bridge = start()) {
            JSONObject status = new JSONObject().put("action", "status");
            assertTrue(request(bridge, "POST", "https://example.org", KEY, status).startsWith("HTTP/1.1 403"));
            assertTrue(request(bridge, "POST", ORIGIN, "wrong", status).startsWith("HTTP/1.1 403"));
            assertTrue(request(bridge, "OPTIONS", ORIGIN, "", status).startsWith("HTTP/1.1 204"));
            JSONObject result = rpc(bridge, status);
            assertTrue(result.getBoolean("connected"));
            assertEquals("demo", result.getJSONArray("accounts").getJSONObject(0).getString("id"));
            assertFalse(result.toString().contains("synthetic-"));
            assertEquals("demo-model", rpc(bridge, new JSONObject().put("action", "models").put("accountId", "demo"))
                    .getJSONArray("models").getJSONObject(0).getString("id"));
        }
    }

    @Test public void cancelsRunningSolveAndAcceptsNextRequest() throws Exception {
        try (MobileBrowserBridge bridge = start()) {
            JSONObject start = new JSONObject().put("action", "solveStart").put("accountId", "demo")
                    .put("model", "demo-model").put("instructions", "Demo").put("input", "pause-demo");
            String id = rpc(bridge, start).getString("jobId");
            assertTrue(entered.await(3, TimeUnit.SECONDS));
            assertEquals("cancelled", rpc(bridge, new JSONObject().put("action", "solveCancel").put("jobId", id))
                    .getString("state"));
            String next = rpc(bridge, start.put("input", "next-demo")).getString("jobId");
            JSONObject poll = new JSONObject().put("action", "solvePoll").put("jobId", next);
            for (int attempt = 0; attempt < 80; attempt++) {
                JSONObject result = rpc(bridge, poll);
                if ("done".equals(result.getString("state"))) {
                    assertEquals("B", result.getString("text"));
                    assertEquals(2, inferences.get());
                    return;
                }
                assertEquals("running", result.getString("state"));
                Thread.sleep(25);
            }
            fail("Retry did not complete");
        }
    }

    @Test public void restrictsOriginalImageSourcesAndDisallowsRemoteModelImages() throws Exception {
        String image = "a".repeat(32);
        assertEquals(image, BrowserImages.resource(URI.create("https://p.ananas.chaoxing.com/star4/" + image + "/origin.png")));
        assertEquals("/ananas/latex/p/123", BrowserImages.resource(
                URI.create("https://mooc1-api.chaoxing.com/ananas/latex/p/123")));
        assertThrows(IllegalArgumentException.class, () -> BrowserImages.resource(URI.create(
                "https://mooc1-api.chaoxing.com/ananas/latex/p/123?token=demo")));
        JSONObject part = new JSONObject().put("type", "input_image").put("image_url", "https://example.org/remote.png");
        assertThrows(IllegalArgumentException.class, () -> MobileBrowserBridge.validatedInput(new JSONArray().put(part)));
    }
}
