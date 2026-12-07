package cn.local.studyhelper;

import java.io.*;
import java.net.URI;
import java.security.MessageDigest;
import java.util.*;
import java.util.regex.*;
import javax.net.ssl.HttpsURLConnection;
import org.json.*;

/** Reads only the current question image and formula routes used by the browser extension. */
final class BrowserImages {
    private static final int MAX_BYTES = 6 * 1024 * 1024;
    private static final String CDN = "p.ananas.chaoxing.com";
    private static final Pattern IMAGE = Pattern.compile(
            "/(?:star3/origin/([a-f0-9]{32,64})(?:\\.(?:png|jpe?g|gif|webp))?|"
            + "star4/([a-f0-9]{32,64})/origin\\.(?:png|jpe?g|gif|webp))", Pattern.CASE_INSENSITIVE);
    private static final Pattern FORMULA_HOST = Pattern.compile("mooc1(?:-api|-[12])?\\.chaoxing\\.com");

    static JSONObject read(JSONArray descriptors, Net.Cancel cancel) throws Exception {
        if (descriptors.length() == 0 || descriptors.length() > 16) throw new IllegalArgumentException();
        Map<URI, byte[]> downloaded = new HashMap<>();
        JSONArray result = new JSONArray();
        int total = 0;
        for (int i = 0; i < descriptors.length(); i++) {
            JSONObject descriptor = descriptors.getJSONObject(i);
            String label = descriptor.getString("label");
            if (label.trim().isEmpty() || label.length() > 100) throw new IllegalArgumentException();
            URI uri = new URI(descriptor.getString("url"));
            resource(uri);
            byte[] bytes = downloaded.get(uri);
            if (bytes == null) {
                bytes = fetch(uri, MAX_BYTES - total, cancel);
                downloaded.put(uri, bytes);
            }
            total += bytes.length;
            if (total > MAX_BYTES) throw new IOException("题目原图超过 6 MB。");
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(bytes);
            StringBuilder digest = new StringBuilder(64);
            for (byte part : hash) {
                digest.append(Character.forDigit((part & 0xff) >>> 4, 16));
                digest.append(Character.forDigit(part & 15, 16));
            }
            result.put(new JSONObject().put("label", label).put("digest", digest.toString())
                    .put("dataUrl", "data:" + mime(bytes) + ";base64," + Base64.getEncoder().encodeToString(bytes)));
        }
        return new JSONObject().put("images", result);
    }

    static String resource(URI uri) {
        String host = uri.getHost(), path = uri.getRawPath();
        if (!"https".equals(uri.getScheme()) || host == null || path == null || uri.getPort() != -1
                || uri.getRawUserInfo() != null || uri.getRawQuery() != null || uri.getRawFragment() != null) {
            throw new IllegalArgumentException();
        }
        if (CDN.equals(host)) {
            Matcher match = IMAGE.matcher(path);
            if (match.matches()) return (match.group(1) == null ? match.group(2) : match.group(1)).toLowerCase(Locale.ROOT);
        }
        if (FORMULA_HOST.matcher(host).matches() && path.matches("/ananas/latex/p/[0-9]+")) return path;
        throw new IllegalArgumentException();
    }

    private static byte[] fetch(URI origin, int limit, Net.Cancel cancel) throws Exception {
        URI current = origin;
        String resource = resource(origin);
        for (int hops = 0; hops <= 3; hops++) {
            cancel.check();
            HttpsURLConnection connection = (HttpsURLConnection) current.toURL().openConnection();
            try {
                cancel.attach(connection);
                connection.setInstanceFollowRedirects(false);
                connection.setConnectTimeout(5000);
                connection.setReadTimeout(5000);
                connection.setRequestProperty("Accept", "image/*");
                if (CDN.equals(origin.getHost())) {
                    connection.setRequestProperty("Referer", "https://mooc1.chaoxing.com/");
                    connection.setRequestProperty("User-Agent", "Mozilla/5.0");
                }
                int status = connection.getResponseCode();
                if (status == 301 || status == 302 || status == 303 || status == 307 || status == 308) {
                    String location = connection.getHeaderField("Location");
                    if (location == null) break;
                    URI next = current.resolve(location);
                    if (!origin.getHost().equals(next.getHost()) || !resource.equals(resource(next))) break;
                    current = next;
                    continue;
                }
                if (status != 200) throw new IOException("题目原图加载失败（HTTP " + status + "）。");
                if (connection.getContentLengthLong() > limit) throw new IOException("题目原图超过 6 MB。");
                try (InputStream stream = connection.getInputStream()) {
                    ByteArrayOutputStream bytes = new ByteArrayOutputStream();
                    byte[] buffer = new byte[8192];
                    for (int count; (count = stream.read(buffer)) != -1;) {
                        cancel.check();
                        if (bytes.size() + count > limit) throw new IOException("题目原图超过 6 MB。");
                        bytes.write(buffer, 0, count);
                    }
                    return bytes.toByteArray();
                }
            } finally {
                cancel.detach(connection);
                connection.disconnect();
            }
        }
        throw new IOException("题目原图跳转与当前资源不一致。");
    }

    private static String mime(byte[] bytes) throws IOException {
        String header = new String(bytes, 0, Math.min(12, bytes.length), java.nio.charset.StandardCharsets.ISO_8859_1);
        if (header.startsWith("\u0089PNG\r\n\u001a\n")) return "image/png";
        if (header.startsWith("\u00ff\u00d8\u00ff")) return "image/jpeg";
        if (header.startsWith("GIF87a") || header.startsWith("GIF89a")) return "image/gif";
        if (header.startsWith("RIFF") && header.endsWith("WEBP") && header.length() == 12) return "image/webp";
        throw new IOException("题目原图格式无法读取。");
    }
}
