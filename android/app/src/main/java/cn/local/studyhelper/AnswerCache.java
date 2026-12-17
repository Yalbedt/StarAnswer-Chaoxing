package cn.local.studyhelper;

import org.json.*;
import java.util.*;

public final class AnswerCache {
    private final SettingsStore store;
    public AnswerCache(SettingsStore store){this.store=store;}
    public String get(Question question,String namespace) throws Exception {
        JSONObject root=store.read();JSONObject corrections=root.optJSONObject("corrections"),cache=root.optJSONObject("answers");
        String key = question.identity();
        String correction = readEntry(question, corrections == null ? null : corrections.optJSONObject(key));
        if (correction != null) return correction;
        return readEntry(question, cache == null ? null : cache.optJSONObject(namespace + ":" + key));
    }

    private static String readEntry(Question question, JSONObject entry) {
        if (entry == null) return null;
        JSONArray saved = entry.optJSONArray("selected");
        if (saved == null || saved.length() == 0) return null;
        List<String> texts = new ArrayList<>();
        for (int i = 0; i < saved.length(); i++) {
            Object value = saved.opt(i);
            if (!(value instanceof String)) return null;
            texts.add((String) value);
        }
        try{return question.remap(texts);}catch(Exception ambiguous){return null;}
    }
    public void put(Question question,String namespace,String answer,boolean correction) throws Exception {
        if(correction){new CorrectionLibrary(store).save(question,namespace,answer,"manual");return;}
        putAndRecordLast(question,namespace,answer,false);
    }
    public String putAndRecordLast(Question question,String namespace,String answer) throws Exception {
        return putAndRecordLast(question,namespace,answer,true);
    }
    private String putAndRecordLast(Question question,String namespace,String answer,boolean recordLast) throws Exception {
        List<String> selected=question.selectedTexts(answer);String identity=question.identity();
        JSONObject entry=new JSONObject().put("selected",new JSONArray(selected)).put("question",question.json()).put("at",System.currentTimeMillis());
        final String[] effective={answer};
        store.change(root->{
            JSONObject fixes=root.optJSONObject("corrections"),fix=fixes==null?null:fixes.optJSONObject(identity);
            String correction = readEntry(question, fix);
            if (correction != null) {
                effective[0] = correction;
                entry.put("selected", new JSONArray(question.selectedTexts(correction)));
            }
            String bucket="answers";JSONObject entries=root.optJSONObject(bucket);if(entries==null){entries=new JSONObject();root.put(bucket,entries);}
            entries.put(namespace+":"+identity,entry);
            while(entries.length()>1000){String oldest=null;long at=Long.MAX_VALUE;Iterator<String> keys=entries.keys();while(keys.hasNext()){String k=keys.next();JSONObject stored=entries.optJSONObject(k);long t=stored==null?0L:stored.optLong("at");if(t<at){at=t;oldest=k;}}if(oldest==null)break;entries.remove(oldest);}
            if(recordLast)root.put("lastQuestion",question.json()).put("lastAnswer",effective[0]).put("lastNamespace",namespace);
        });
        return effective[0];
    }
}
