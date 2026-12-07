package cn.local.studyhelper;

import android.app.*;
import android.content.Intent;
import android.os.*;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.security.SecureRandom;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class BrowserBridgeService extends Service {
    static final String RECEIVER = "result";
    static final String KEY = "browserBridgeKey";
    static final String ACTION_CHANGED = ".BRIDGE_CHANGED";
    private static final String CHANNEL = "edge_browser_connection";
    private static volatile boolean running;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private MobileBrowserBridge bridge;
    private boolean closed;

    static boolean isRunning() { return running; }

    private void notifyChanged() {
        Intent changed = new Intent(getPackageName() + ACTION_CHANGED);
        changed.setPackage(getPackageName());
        sendBroadcast(changed);
    }

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null || "stop".equals(intent.getAction())) {
            stopSelf();
            return START_NOT_STICKY;
        }
        startForeground(31, notification());
        ResultReceiver result = Build.VERSION.SDK_INT >= 33
                ? intent.getParcelableExtra(RECEIVER, ResultReceiver.class)
                : intent.getParcelableExtra(RECEIVER);
        worker.execute(() -> {
            Bundle data = new Bundle();
            try {
                String key = startBridge();
                data.putString(KEY, key);
                if (result != null) result.send(1, data);
            } catch (Exception failure) {
                data.putString("error", failure instanceof IOException
                        ? "手机本机端口未能启动，请停止连接后重试。"
                        : "无法启动浏览器连接，请重新打开手机助手。");
                if (result != null) result.send(0, data);
                stopSelf(startId);
            }
        });
        return START_NOT_STICKY;
    }

    private synchronized String startBridge() throws Exception {
        if (closed) throw new IOException("Closed");
        StudyApp app = (StudyApp) getApplication();
        String key = app.store.read().optString(KEY);
        if (!MobileBrowserBridge.KEY.matcher(key).matches()) {
            byte[] bytes = new byte[32];
            new SecureRandom().nextBytes(bytes);
            StringBuilder encoded = new StringBuilder(64);
            for (byte value : bytes) {
                encoded.append(Character.forDigit((value & 0xff) >>> 4, 16));
                encoded.append(Character.forDigit(value & 15, 16));
            }
            String created = encoded.toString();
            app.store.change(settings -> settings.put(KEY, created));
            key = created;
        }
        if (bridge == null) {
            try (InputStream source = getAssets().open("chaoxing-edge.user.js")) {
                ByteArrayOutputStream script = new ByteArrayOutputStream();
                byte[] buffer = new byte[8192];
                for (int size; (size = source.read(buffer)) != -1;) script.write(buffer, 0, size);
                bridge = new MobileBrowserBridge(app.store, app.chatgpt, BrowserPackage.ORIGIN, key,
                        MobileBrowserBridge.PORT, script.toByteArray());
                running = true;
                notifyChanged();
            }
        }
        return key;
    }

    private Notification notification() {
        NotificationManager manager = getSystemService(NotificationManager.class);
        manager.createNotificationChannel(new NotificationChannel(CHANNEL, "Edge 网页订阅连接",
                NotificationManager.IMPORTANCE_LOW));
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent open = PendingIntent.getActivity(this, 31, new Intent(this, MainActivity.class), flags);
        PendingIntent stop = PendingIntent.getService(this, 32,
                new Intent(this, BrowserBridgeService.class).setAction("stop"), flags);
        return new Notification.Builder(this, CHANNEL)
                .setSmallIcon(R.drawable.ic_helper)
                .setContentTitle("Edge 网页订阅连接已开启")
                .setContentText("在此手机上为学习通扩展提供订阅连接")
                .setContentIntent(open)
                .setOngoing(true)
                .addAction(new Notification.Action.Builder(null, "停止", stop).build())
                .build();
    }

    @Override public synchronized void onDestroy() {
        closed = true;
        running = false;
        if (bridge != null) bridge.close();
        worker.shutdownNow();
        notifyChanged();
        super.onDestroy();
    }
}
