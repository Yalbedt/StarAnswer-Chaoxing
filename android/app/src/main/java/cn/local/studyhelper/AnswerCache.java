package cn.local.studyhelper;

import org.json.*;
import java.util.*;

public final class AnswerCache {
    private final SettingsStore store;
    public AnswerCache(SettingsStore store){this.store=store;}
    public String get(Question question,String namespace) throws Exception {
        JSONObject root=store.read();JSONObject corrections=root.optJSONObject("corrections"),cache=root.optJSONObject("answers");
        JSONObject entry=corrections==null?null:corrections.optJSONObject(question.identity());
        if(entry==null)entry=cache==null?null:cache.optJSONObject(namespace+":"+question.identity());
        if(entry==null)return null;JSONArray saved=entry.getJSONArray("selected");List<String> texts=new ArrayList<>();for(int i=0;i<saved.length();i++)texts.add(saved.getString(i));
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
            if(fix!=null){
                JSONArray corrected=fix.optJSONArray("selected");
                if(corrected!=null){
                    entry.put("selected",new JSONArray(corrected.toString()));
                    List<String> texts=new ArrayList<>();for(int i=0;i<corrected.length();i++)texts.add(corrected.getString(i));
                    try{effective[0]=question.remap(texts);}catch(Exception ignored){}
                }
            }
            String bucket="answers";JSONObject entries=root.optJSONObject(bucket);if(entries==null){entries=new JSONObject();root.put(bucket,entries);}
            entries.put(namespace+":"+identity,entry);
            while(entries.length()>1000){String oldest=null;long at=Long.MAX_VALUE;Iterator<String> keys=entries.keys();while(keys.hasNext()){String k=keys.next();long t=entries.getJSONObject(k).optLong("at");if(t<at){at=t;oldest=k;}}if(oldest==null)break;entries.remove(oldest);}
            if(recordLast)root.put("lastQuestion",question.json()).put("lastAnswer",effective[0]).put("lastNamespace",namespace);
        });
        return effective[0];
    }
}
