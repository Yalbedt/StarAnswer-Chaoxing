package cn.local.studyhelper;
import org.json.JSONObject;
public interface SettingsStore {
    JSONObject read() throws Exception;
    void change(Editor editor) throws Exception;
    interface Editor {void edit(JSONObject object) throws Exception;}
}
