package cn.local.studyhelper;

import org.json.JSONObject;
import org.junit.Test;
import java.util.List;
import static org.junit.Assert.*;

public class LaunchGuideTest {
    @Test public void launchGuideContainsQqGroupUsageAndFaqSections() {
        assertEquals("1105863464", LaunchGuide.QQ_GROUP);
        List<LaunchGuide.Section> sections = LaunchGuide.sections();
        assertEquals(3, sections.size());
        StringBuilder combined = new StringBuilder();
        for (LaunchGuide.Section section : sections) {
            assertFalse(section.items.isEmpty());
            combined.append(section.heading).append(section.items);
        }
        String text = combined.toString();
        assertTrue(text.contains("无障碍"));
        assertTrue(text.contains("Tampermonkey"));
        assertTrue(text.contains("允许用户脚本"));
        assertTrue(text.contains("查看桌面网站"));
        assertTrue(text.contains("交卷"));
    }

    @Test public void autoShowDefaultsTrueAndPersistsSuppressionPreference() throws Exception {
        CoreTest.Memory store = new CoreTest.Memory();
        assertTrue(LaunchGuide.shouldAutoShow(null));
        assertTrue(LaunchGuide.shouldAutoShow(store));

        LaunchGuide.setAutoShowSuppressed(store, true);
        assertFalse(LaunchGuide.shouldAutoShow(store));
        assertTrue(store.read().getBoolean(LaunchGuide.PREF_SUPPRESS_KEY));

        LaunchGuide.setAutoShowSuppressed(store, false);
        assertTrue(LaunchGuide.shouldAutoShow(store));
        assertFalse(store.read().getBoolean(LaunchGuide.PREF_SUPPRESS_KEY));
    }

    @Test public void unreadableStoreFailsSafeToShowingGuide() {
        SettingsStore broken = new SettingsStore() {
            @Override public JSONObject read() throws Exception { throw new Exception("synthetic failure"); }
            @Override public void change(Editor editor) throws Exception { throw new Exception("synthetic failure"); }
        };
        assertTrue(LaunchGuide.shouldAutoShow(broken));
    }
}
