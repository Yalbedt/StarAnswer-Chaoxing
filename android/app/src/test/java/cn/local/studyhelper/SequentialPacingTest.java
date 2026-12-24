package cn.local.studyhelper;

import org.json.*;
import org.junit.Test;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;
import static org.junit.Assert.*;

public class SequentialPacingTest {
    private static final class CountingStore implements SettingsStore {
        JSONObject data;
        final AtomicInteger writes = new AtomicInteger();

        CountingStore(JSONObject initial) {
            this.data = initial;
        }

        @Override public synchronized JSONObject read() throws Exception {
            return new JSONObject(data.toString());
        }

        @Override public synchronized void change(Editor editor) throws Exception {
            JSONObject next = read();
            editor.edit(next);
            data = next;
            writes.incrementAndGet();
        }
    }

    private static CountingStore chatGptStore(String token) throws Exception {
        JSONObject account = new JSONObject()
                .put("id", "acct-1")
                .put("accessToken", token)
                .put("expiresAt", System.currentTimeMillis() + 3600_000L)
                .put("scope", "resource.invoke chatgpt.tokens.use.direct");
        return new CountingStore(new JSONObject().put("accounts", new JSONArray().put(account)));
    }

    private static String completedSse(String answerJson) throws Exception {
        return "data: " + new JSONObject()
                .put("type", "response.output_text.delta")
                .put("delta", answerJson)
                + "\n\n"
                + "data: " + new JSONObject()
                .put("type", "response.completed")
                .put("response", new JSONObject().put("status", "completed"))
                + "\n\n";
    }

    @Test public void screenshotThrottleComputesExactRemainingCooldown() {
        assertEquals(0L, SequentialPacing.remainingScreenshotDelayMs(5000L, 0L));
        assertEquals(0L, SequentialPacing.remainingScreenshotDelayMs(4000L, 5000L));
        assertEquals(850L, SequentialPacing.remainingScreenshotDelayMs(5200L, 5000L));
        assertEquals(1L, SequentialPacing.remainingScreenshotDelayMs(6049L, 5000L));
        assertEquals(0L, SequentialPacing.remainingScreenshotDelayMs(6050L, 5000L));
        assertEquals(0L, SequentialPacing.remainingScreenshotDelayMs(9000L, 5000L));
    }

    @Test public void ocrGraceAndNextTapFallbackThresholdsAreBounded() {
        for (int i = 0; i < SequentialPacing.OCR_GRACE_POLLS; i++) {
            assertFalse(SequentialPacing.shouldTriggerOcrOnMissingNative(i));
        }
        assertTrue(SequentialPacing.shouldTriggerOcrOnMissingNative(SequentialPacing.OCR_GRACE_POLLS));

        assertFalse(SequentialPacing.shouldFallbackToNextTap(false, false, 10));
        assertFalse(SequentialPacing.shouldFallbackToNextTap(true, true, 10));
        assertFalse(SequentialPacing.shouldFallbackToNextTap(true, false, SequentialPacing.NEXT_NATIVE_RETRY_ATTEMPTS - 1));
        assertTrue(SequentialPacing.shouldFallbackToNextTap(true, false, SequentialPacing.NEXT_NATIVE_RETRY_ATTEMPTS));
    }

    @Test public void initialStatesReuseRequiresExactEpochSnapshotAndLiveNativeAgreement() {
        List<Boolean> initial = Arrays.asList(false, false, false, false);
        List<Boolean> unknownNative = Arrays.asList(null, null, null, null);
        assertFalse(SequentialPacing.canReuseInitialStates(
                true, true, 0, 7L, 7L, "snap-1", "snap-1", initial, 4, unknownNative));
        assertFalse(SequentialPacing.canReuseInitialStates(
                true, true, 1, 7L, 7L, "snap-1", "snap-1", initial, 4, unknownNative));
        assertFalse(SequentialPacing.canReuseInitialStates(
                true, true, 0, 8L, 7L, "snap-1", "snap-1", initial, 4, unknownNative));
        assertFalse(SequentialPacing.canReuseInitialStates(
                true, true, 0, 7L, 7L, "snap-2", "snap-1", initial, 4, unknownNative));
        assertFalse(SequentialPacing.canReuseInitialStates(
                false, true, 0, 7L, 7L, "snap-1", "snap-1", initial, 4, unknownNative));
        assertFalse(SequentialPacing.canReuseInitialStates(
                true, true, 0, 7L, 7L, "snap-1", "snap-1", Arrays.asList(false, null, false, false), 4, unknownNative));
        assertFalse(SequentialPacing.canReuseInitialStates(
                true, true, 0, 7L, 7L, "snap-1", "snap-1", initial, 4, Arrays.asList(null, true, null, null)));
        assertFalse(SequentialPacing.canReuseInitialStates(
                true, true, 0, 7L, 7L, "snap-1", "snap-1", initial, 4, Arrays.asList(false, null, false, null)));
        assertTrue(SequentialPacing.canReuseInitialStates(
                true, true, 0, 7L, 7L, "snap-1", "snap-1", initial, 4, initial));
    }

    @Test public void pageWaitBoundsSlowOcrAndResetsAfterAValidObservation() {
        SequentialPacing.PageWait page = new SequentialPacing.PageWait(1000);
        assertFalse(page.expired(1100, 1));
        assertFalse(page.repeatedFailure("未显示题型"));
        assertFalse(page.repeatedFailure("未显示题型"));
        page.observed();
        assertFalse(page.repeatedFailure("未显示题型"));
        assertFalse(page.repeatedFailure("页面加载中"));
        assertFalse(page.repeatedFailure("页面加载中"));
        assertTrue(page.repeatedFailure("页面加载中"));
        assertEquals("页面加载中", page.reason());
        assertTrue(page.expired(1000 + SequentialPacing.NEXT_TIMEOUT_MS, 2));
        assertTrue(page.expired(1100, SequentialPacing.NEXT_POLL_MAX_ATTEMPTS));
    }

    @Test public void onlyUnthrottledWindowCapturesUseTheFastInterval(){
        assertEquals(220,SequentialPacing.optionScreenshotDelay(1200,1000,true,false));
        assertEquals(0,SequentialPacing.optionScreenshotDelay(1420,1000,true,false));
        assertEquals(850,SequentialPacing.optionScreenshotDelay(1200,1000,true,true));
        assertEquals(850,SequentialPacing.optionScreenshotDelay(1200,1000,false,false));
    }
    @Test public void unknownVisualStateFallsBackToDisplayWithoutUnlimitedRetries(){
        assertFalse(SequentialPacing.optionWindowCapture(33,0));
        assertTrue(SequentialPacing.optionWindowCapture(35,0));
        assertTrue(SequentialPacing.optionWindowCapture(36,1));
        assertFalse(SequentialPacing.optionWindowCapture(37,2));
        assertEquals(2,SequentialPacing.MAX_STYLE_RETRIES);
    }
    @Test public void repeatedOldScreenshotsDoNotEndANativePageTransition() {
        SequentialPacing.PageWait page = new SequentialPacing.PageWait(0);
        page.ocrFailure("选项未完整识别", 3000);
        assertTrue(page.waitForNative(3100));
        assertFalse(page.waitForNative(4200));
        page.ocrFailure("选项未完整识别", 4300);
        page.ocrFailure("选项未完整识别", 5800);
        assertTrue(page.waitForNative(7100));
        assertFalse(page.expired(7100, 31));
        assertTrue(page.expired(12000, 55));
        page.observed();
        assertFalse(page.waitForNative(7600));
    }

    @Test public void plannedClicksBatchesMultiChoiceAndKeepsSingleChoiceSingular() {
        assertEquals(Arrays.asList(0, 2, 3), SequentialPacing.plannedClicks(
                "多选题", Arrays.asList(false, false, false, false), "ACD"));
        assertEquals(Collections.singletonList(2), SequentialPacing.plannedClicks(
                "多选题", Arrays.asList(true, false, false, true), "ACD"));
        assertEquals(Collections.emptyList(), SequentialPacing.plannedClicks(
                "多选题", Arrays.asList(true, false, true, true), "ACD"));
        assertEquals(Collections.singletonList(1), SequentialPacing.plannedClicks(
                "单选题", Arrays.asList(false, false, false, false), "B"));
        assertEquals(Collections.singletonList(1), SequentialPacing.plannedClicks(
                "单选题", Arrays.asList(true, false, false, false), "B"));
        assertEquals(Collections.emptyList(), SequentialPacing.plannedClicks(
                "单选题", Arrays.asList(false, true, false, false), "B"));
    }

    @Test public void chatGptModelCatalogCachesWithinTtlAndRefreshesOnMissExpiryOrSignOut() throws Exception {
        CountingStore store = chatGptStore("token-1");
        AtomicLong now = new AtomicLong(100_000L);
        AtomicInteger modelGets = new AtomicInteger();
        AtomicInteger responsePosts = new AtomicInteger();
        String[] modelPayload = {"{\"models\":[{\"slug\":\"fast-model\",\"visibility\":\"list\"}]}"};
        int[] responseStatus = {200};

        ChatGptAuth auth = new ChatGptAuth(store, (url, method, headers, body, cancel) -> {
            if (url.endsWith("/models")) {
                modelGets.incrementAndGet();
                return new Net.Reply(200, modelPayload[0]);
            }
            responsePosts.incrementAndGet();
            if (responseStatus[0] != 200) return new Net.Reply(responseStatus[0], "{\"error\":{\"code\":\"model_not_found\"}}");
            return new Net.Reply(200, completedSse("{\"answer\":\"A\"}"));
        }, now::get);

        Question q = CoreTest.single();
        assertEquals("A", auth.solve("acct-1", "fast-model", q, new Net.Cancel()));
        assertEquals("A", auth.solve("acct-1", "fast-model", q, new Net.Cancel()));
        assertEquals("A", auth.solve("acct-1", "fast-model", q, new Net.Cancel()));
        assertEquals(1, modelGets.get());
        assertEquals(3, responsePosts.get());

        // Missing model triggers a live refresh once.
        modelPayload[0] = "{\"models\":[{\"slug\":\"fast-model\",\"visibility\":\"list\"},{\"slug\":\"new-model\",\"visibility\":\"list\"}]}";
        assertEquals("A", auth.solve("acct-1", "new-model", q, new Net.Cancel()));
        assertEquals(2, modelGets.get());
        assertEquals("A", auth.solve("acct-1", "new-model", q, new Net.Cancel()));
        assertEquals(2, modelGets.get());

        // Expiring TTL forces a fresh catalog check.
        now.addAndGet(ChatGptAuth.MODEL_CACHE_TTL_MS);
        assertEquals("A", auth.solve("acct-1", "new-model", q, new Net.Cancel()));
        assertEquals(3, modelGets.get());

        // Token rotation invalidates cached models automatically.
        store.change(root -> root.getJSONArray("accounts").getJSONObject(0).put("accessToken", "token-2"));
        assertEquals("A", auth.solve("acct-1", "new-model", q, new Net.Cancel()));
        assertEquals(4, modelGets.get());

        // 404 from /responses invalidates cache for the next call.
        responseStatus[0] = 404;
        try {
            auth.solve("acct-1", "new-model", q, new Net.Cancel());
            fail("Expected HTTP 404 failure");
        } catch (Exception expected) {
            assertTrue(expected.getMessage().contains("404"));
        }
        responseStatus[0] = 200;
        assertEquals("A", auth.solve("acct-1", "new-model", q, new Net.Cancel()));
        assertEquals(5, modelGets.get());

        // Explicit models() warms cache so subsequent solve skips /models.
        auth.signOut("acct-1", new Net.Cancel());
        store.change(root -> root.getJSONArray("accounts").getJSONObject(0)
                .put("accessToken", "token-3")
                .put("expiresAt", System.currentTimeMillis() + 3600_000L)
                .put("scope", "resource.invoke chatgpt.tokens.use.direct"));
        assertEquals(2, auth.models("acct-1", new Net.Cancel()).length());
        assertEquals(6, modelGets.get());
        assertEquals("A", auth.solve("acct-1", "fast-model", q, new Net.Cancel()));
        assertEquals(6, modelGets.get());
    }

    @Test public void putAndRecordLastUsesSingleStoreWriteAndRespectsCorrections() throws Exception {
        CountingStore store = new CountingStore(new JSONObject());
        AnswerCache cache = new AnswerCache(store);
        Question q = CoreTest.multi();

        String saved = cache.putAndRecordLast(q, "ns-1", "AC");
        assertEquals("AC", saved);
        assertEquals(1, store.writes.get());
        assertEquals("AC", store.read().getString("lastAnswer"));
        assertEquals("ns-1", store.read().getString("lastNamespace"));
        assertEquals("AC", cache.get(q, "ns-1"));

        cache.put(q, "ns-1", "AB", true);
        int writesBefore = store.writes.get();
        String overridden = cache.putAndRecordLast(q, "ns-1", "AC");
        assertEquals("AB", overridden);
        assertEquals(writesBefore + 1, store.writes.get());
        assertEquals("AB", store.read().getString("lastAnswer"));
    }
}
