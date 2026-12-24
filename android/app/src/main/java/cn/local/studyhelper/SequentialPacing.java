package cn.local.studyhelper;

import java.util.*;

/** Timing, screenshot-throttle and state-reuse policy for fast, verified sequential solving. */
public final class SequentialPacing {
    public static final long SCREENSHOT_MIN_INTERVAL_MS = 1050L;
    public static final int SCREENSHOT_MAX_RETRIES = 3;
    public static final long SCREENSHOT_RETRY_DELAY_MS = 550L;

    public static final long NEXT_START_DELAY_MS = 40L;
    public static final long NEXT_FIRST_POLL_DELAY_MS = 140L;
    public static final long NEXT_POLL_INTERVAL_MS = 120L;
    public static final int NEXT_POLL_MAX_ATTEMPTS = 70;
    static final long NEXT_TIMEOUT_MS = 12000L;

    static final class PageWait {
        private final long started;
        private String failure = "";
        private int repeats;
        private long retryOcrAt;

        PageWait(long now) { started = now; }

        boolean expired(long now, int attempts) {
            return now - started >= NEXT_TIMEOUT_MS || attempts >= NEXT_POLL_MAX_ATTEMPTS;
        }

        boolean repeatedFailure(String message) {
            repeats = failure.equals(message) ? repeats + 1 : 1;
            failure = message;
            return repeats >= 3;
        }

        // Three identical OCR failures can come from a single old frame during a WebView
        // transition. Keep polling native content until the existing page deadline.
        void ocrFailure(String message, long now) {
            boolean stalled = repeatedFailure(message);
            retryOcrAt = stalled ? started + NEXT_TIMEOUT_MS : now + SCREENSHOT_MIN_INTERVAL_MS;
        }

        boolean waitForNative(long now) { return now < retryOcrAt; }

        void observed() {
            retryOcrAt = 0;
            failure = "";
            repeats = 0;
        }

        String reason() {
            return failure.isEmpty() ? "未确认题目内容或题号发生变化，请核对当前页面。" : failure;
        }
    }
    public static final int NEXT_NATIVE_RETRY_ATTEMPTS = 3;
    // Wait for native content after Next before OCRing the previous animation frame.
    // Each poll still accepts usable native nodes immediately.
    public static final int OCR_GRACE_POLLS = 10;

    public static final long OPTION_MULTI_TAP_GAP_MS = 90L;
    public static final long OPTION_VERIFY_DELAY_NATIVE_MS = 160L;
    public static final long OPTION_VERIFY_DELAY_BATCH_MS = 350L;
    public static final long OPTION_VERIFY_RECHECK_MS = 220L;
    public static final long TAP_GESTURE_DURATION_MS = 50L;
    public static final long SCROLL_GESTURE_DURATION_MS = 260L;
    public static final long SCROLL_SETTLE_INTERVAL_MS = 200L;

    private static volatile long lastScreenshotSuccessAtMs = 0L;
    private static volatile boolean conservativeWindowPacing;

    static long optionScreenshotDelay(long now,boolean window) {
        return optionScreenshotDelay(now,lastScreenshotSuccessAtMs,window,conservativeWindowPacing);
    }

    static long optionScreenshotDelay(long now,long last,boolean window,boolean limited) {
        if(!window||limited)return remainingScreenshotDelayMs(now,last);
        if(last<=0L||now<last)return 0;
        return Math.max(0L,420L-(now-last));
    }

    static void windowRateLimited(){conservativeWindowPacing=true;}
    static final int MAX_STYLE_RETRIES=2;
    static boolean optionWindowCapture(int sdk,int failures){
        return sdk>=34 && failures<MAX_STYLE_RETRIES;
    }

    public static void recordScreenshotSuccess(long nowMs) {
        if (nowMs > 0L) lastScreenshotSuccessAtMs = nowMs;
    }

    public static long remainingScreenshotDelayMs(long nowMs) {
        return remainingScreenshotDelayMs(nowMs, lastScreenshotSuccessAtMs);
    }

    public static long remainingScreenshotDelayMs(long nowMs, long lastSuccessAtMs) {
        if (lastSuccessAtMs <= 0L || nowMs < lastSuccessAtMs) return 0L;
        long elapsed = nowMs - lastSuccessAtMs;
        return elapsed >= SCREENSHOT_MIN_INTERVAL_MS ? 0L : (SCREENSHOT_MIN_INTERVAL_MS - elapsed);
    }

    public static boolean shouldTriggerOcrOnMissingNative(int missingNativeStreak) {
        return missingNativeStreak >= OCR_GRACE_POLLS;
    }

    public static boolean shouldFallbackToNextTap(boolean usedNativeClick, boolean retriedTap, int attempts) {
        return usedNativeClick && !retriedTap && attempts >= NEXT_NATIVE_RETRY_ATTEMPTS;
    }

    public static boolean canReuseInitialStates(
            boolean sequential,
            boolean nativeViewportMode,
            int attempts,
            long questionEpoch,
            long cachedEpoch,
            String currentSnapshot,
            String cachedSnapshot,
            List<Boolean> cachedStates,
            int optionCount,
            List<Boolean> liveNativeStates) {
        if (!sequential || !nativeViewportMode || attempts != 0) return false;
        if (questionEpoch <= 0L || questionEpoch != cachedEpoch) return false;
        if (currentSnapshot == null || !currentSnapshot.equals(cachedSnapshot)) return false;
        if (cachedStates == null || cachedStates.size() != optionCount || cachedStates.contains(null)) return false;
        if (liveNativeStates != null) {
            if (liveNativeStates.size() != optionCount) return false;
            for (int i = 0; i < optionCount; i++) {
                Boolean nativeState = liveNativeStates.get(i);
                if (nativeState == null || !nativeState.equals(cachedStates.get(i))) return false;
            }
        }
        return true;
    }

    public static List<Integer> plannedClicks(String questionType, List<Boolean> states, String answer) {
        List<Integer> targets = new ArrayList<>();
        if (states == null || answer == null) return targets;
        boolean multiple = "多选题".equals(questionType);
        for (int i = 0; i < states.size(); i++) {
            boolean wanted = answer.indexOf((char) ('A' + i)) >= 0;
            if (Boolean.valueOf(wanted).equals(states.get(i))) continue;
            if (!multiple && !wanted) continue;
            targets.add(i);
            if (!multiple) break;
        }
        return targets;
    }

    private SequentialPacing() {}
}
