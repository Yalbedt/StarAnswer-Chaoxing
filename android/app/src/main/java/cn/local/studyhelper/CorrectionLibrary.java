package cn.local.studyhelper;

import org.json.*;
import java.util.*;

/** Answer-only transactions: credentials and account settings are never exported or rolled back. */
public final class CorrectionLibrary {
    private static final String UNDO="answerLibraryUndo",SCHEMA="studyhelper.answer-library";
    static final int MAX_ANSWERS=10000,MAX_BYTES=4000000;
    // Backups may span several imports. Validate their full contents before
    // applying one atomic transaction. Keep the same per-file byte limit.
    static final int MAX_IMPORT=MAX_ANSWERS;
    private final SettingsStore store;
    public CorrectionLibrary(SettingsStore store){this.store=store;}
    public static final class Result {
        public int imported,unchanged,replaced,cacheChanged,removed;
        public String summary(){return "已保存 "+imported+" 条，已存在 "+unchanged+" 条，替换 "+replaced+" 条，同步缓存 "+cacheChanged+" 条，移除 "+removed+" 条。";}
    }
    public static final class Record {
        public final Question question;public final String answer,source,namespace,identity,mine;public final long at;public final int reviewIndex;public final boolean mineKnown,mismatched;
        Record(Question q,String answer,String source,String namespace,long at,String mine,boolean mineKnown,int reviewIndex) throws Exception {question=q;this.answer=q.validateAnswer(answer);this.source=source;this.namespace=namespace;this.at=at;identity=q.identity();this.mine=mine==null?"":mine;this.mineKnown=mineKnown;this.reviewIndex=reviewIndex;String normalized=this.mine;try{if(!normalized.isEmpty())normalized=q.validateAnswer(normalized);}catch(Exception unknown){}mismatched=mineKnown&&!this.answer.equals(normalized);}
        public JSONObject json() throws Exception {return new JSONObject().put("question",question.json()).put("answer",answer).put("source",source).put("at",at).put("mine",mine).put("mineKnown",mineKnown).put("mismatched",mismatched).put("reviewIndex",reviewIndex);}
    }
    private static final class Incoming {
        final Question question;final List<String> selected;final String source,mine;final boolean mineKnown,correction;final int reviewIndex;
        Incoming(Question question,String answer,String source,String mine,boolean mineKnown,int reviewIndex) throws Exception {
            if(question==null||question.title.isEmpty()||question.title.length()>50000||!Arrays.asList("单选题","多选题","判断题","填空题","简答题","论述题","问答题").contains(question.type))throw new Exception("题目类型或题干不完整。");
            if(!Arrays.asList("manual","platform","model").contains(source))throw new Exception("答案来源无效。");
            if(question.choice()&&(question.options.size()<2||question.options.size()>8))throw new Exception("选项数量不完整。");
            String checked=question.validateAnswer(answer);if(!question.choice()&&!checked.matches("(?s).*[\\p{L}\\p{N}∞∅].*"))throw new Exception("答案不能只有分隔符。");
            if("填空题".equals(question.type))for(String blank:checked.split("\\|",-1))if(blank.trim().isEmpty())throw new Exception("填空答案不能含空项。");
            selected=new ArrayList<>(question.selectedTexts(checked));if(question.choice())Collections.sort(selected);
            this.question=question;this.source=source;this.mine=mine==null?"":mine;this.mineKnown=mineKnown;this.reviewIndex=reviewIndex;correction=!"model".equals(source);
        }
    }
    private static JSONObject bucket(JSONObject root,String name) throws Exception {JSONObject bucket=root.optJSONObject(name);if(bucket==null){bucket=new JSONObject();root.put(name,bucket);}return bucket;}
    private static List<String> selected(JSONObject entry) throws Exception {JSONArray values=entry.getJSONArray("selected");List<String> text=new ArrayList<>();for(int i=0;i<values.length();i++)text.add(values.getString(i));return text;}
    private static boolean sameSelected(JSONObject entry,Incoming incoming){try{List<String> old=selected(entry);if(incoming.question.choice())Collections.sort(old);return old.equals(incoming.selected);}catch(Exception invalid){return false;}}
    private static JSONObject entry(Incoming incoming,long at) throws Exception {return new JSONObject().put("selected",new JSONArray(incoming.selected)).put("question",incoming.question.json()).put("source",incoming.source).put("at",at).put("mine",incoming.mine).put("mineKnown",incoming.mineKnown).put("reviewIndex",incoming.reviewIndex);}
    private static String canonical(Object value) throws Exception {
        if(value instanceof JSONObject){JSONObject object=(JSONObject)value;List<String> keys=new ArrayList<>();Iterator<String> it=object.keys();while(it.hasNext())keys.add(it.next());Collections.sort(keys);StringBuilder text=new StringBuilder("{");for(String key:keys)text.append(JSONObject.quote(key)).append(':').append(canonical(object.get(key))).append(',');return text.append('}').toString();}
        if(value instanceof JSONArray){StringBuilder text=new StringBuilder("[");JSONArray array=(JSONArray)value;for(int i=0;i<array.length();i++)text.append(canonical(array.get(i))).append(',');return text.append(']').toString();}
        return value instanceof String?JSONObject.quote((String)value):String.valueOf(value);
    }
    private static JSONObject answerState(JSONObject root) throws Exception {return new JSONObject().put("corrections",new JSONObject(bucket(root,"corrections").toString())).put("answers",new JSONObject(bucket(root,"answers").toString()));}
    private static String stateHash(JSONObject root) throws Exception {return Question.digest(canonical(answerState(root)));}
    private static void retainUndo(JSONObject root,JSONObject before) throws Exception {if(!canonical(before).equals(canonical(answerState(root))))root.put(UNDO,new JSONObject().put("before",before).put("afterHash",stateHash(root)).put("at",System.currentTimeMillis()));}
    private static boolean related(String key,String identity){return key.endsWith(":"+identity);}
    private static void syncLast(JSONObject root) throws Exception {
        JSONObject raw=root.optJSONObject("lastQuestion");if(raw==null)return;
        try{Question question=Question.fromJson(raw);JSONObject fixed=bucket(root,"corrections").optJSONObject(question.identity());if(fixed==null)fixed=bucket(root,"answers").optJSONObject(root.optString("lastNamespace")+":"+question.identity());if(fixed==null)root.remove("lastAnswer");else root.put("lastAnswer",question.remap(selected(fixed)));}catch(Exception invalid){root.remove("lastAnswer");}
    }
    private Result apply(List<Incoming> incoming,String namespace) throws Exception {
        if(incoming.isEmpty()||incoming.size()>MAX_IMPORT)throw new Exception("一次可导入 1 至 "+MAX_IMPORT+" 条答案。");
        String scope=namespace==null?"":namespace;if(scope.length()>2048||scope.contains("\r")||scope.contains("\n"))throw new Exception("缓存服务标识无效。");
        Map<String,Incoming> unique=new LinkedHashMap<>();for(Incoming item:incoming){String key=(item.correction?"correction:":"model:")+item.question.identity();Incoming previous=unique.put(key,item);if(previous!=null&&!previous.selected.equals(item.selected))throw new Exception("本次导入存在同题冲突，未写入任何答案。");}
        Result result=new Result();store.change(root->{JSONObject before=answerState(root),corrections=bucket(root,"corrections"),answers=bucket(root,"answers");long at=System.currentTimeMillis();
            Map<String,List<String>> keysByIdentity=new HashMap<>();
            for(Iterator<String> keys=answers.keys();keys.hasNext();) {
                String cacheKey=keys.next();
                int split=cacheKey.lastIndexOf(':');
                if(split>=0)keysByIdentity.computeIfAbsent(cacheKey.substring(split+1),ignored->new ArrayList<>()).add(cacheKey);
            }
            for(Incoming item:unique.values()){
                String identity=item.question.identity();if(!item.correction&&corrections.optJSONObject(identity)!=null)item=new Incoming(item.question,item.question.remap(selected(corrections.getJSONObject(identity))),"model",null,false,0);
                String key=item.correction?identity:scope+":"+identity;JSONObject target=item.correction?corrections:answers,existing=target.optJSONObject(key);boolean same=existing!=null&&sameSelected(existing,item);
                // Equal answers still refresh explicit manual/platform provenance and review metadata.
                if(same){result.unchanged++;target.put(key,entry(item,existing.optLong("at",at)));}
                else{if(existing!=null)result.replaced++;target.put(key,entry(item,at));result.imported++;}
                if(!item.correction && existing==null) keysByIdentity.computeIfAbsent(identity,ignored->new ArrayList<>()).add(key);
                if(item.correction){for(String cacheKey:keysByIdentity.getOrDefault(identity,Collections.emptyList())){JSONObject old=answers.optJSONObject(cacheKey);if(old==null||!sameSelected(old,item)||!old.has("question")){answers.put(cacheKey,entry(item,at));result.cacheChanged++;}}
                    if(!scope.isEmpty()){String seeded=scope+":"+identity;JSONObject old=answers.optJSONObject(seeded);if(old==null||!sameSelected(old,item)||!old.has("question")){answers.put(seeded,entry(item,at));result.cacheChanged++;}}
                }
            }
            if(corrections.length()>5000||answers.length()>MAX_ANSWERS)throw new Exception("本机答案库已达到容量限制，未替换旧数据。请先导出并整理。");
            syncLast(root);retainUndo(root,before);
        });return result;
    }
    public Result save(Question question,String namespace,String answer,String source) throws Exception {return apply(Collections.singletonList(new Incoming(question,answer,source,null,false,0)),namespace);}
    public Result importPublished(List<PublishedAnswers.Item> items,String namespace) throws Exception {if(items==null)throw new Exception("没有可导入的公布答案。");List<Incoming> incoming=new ArrayList<>();for(PublishedAnswers.Item item:items){if(item==null||!Arrays.asList("单选题","多选题","判断题").contains(item.question.type))throw new Exception("此题型的公布答案尚未适配，请人工纠正。");incoming.add(new Incoming(item.question,item.answer,"platform",item.mine,item.mineKnown,item.index));}return apply(incoming,namespace);}
    private Record record(String key,JSONObject value,boolean correction) throws Exception {
        Question question=Question.fromJson(value.getJSONObject("question"));String identity=question.identity();if(correction?!identity.equals(key):!related(key,identity))throw new Exception("答案记录标识不匹配。");
        String namespace=correction?"":key.substring(0,key.length()-identity.length()-1);String source=correction?value.optString("source","manual"):"model";if(!Arrays.asList("manual","platform","model").contains(source))source=correction?"manual":"model";
        return new Record(question,question.remap(selected(value)),source,namespace,value.optLong("at"),value.optString("mine"),value.optBoolean("mineKnown",false),value.optInt("reviewIndex",0));
    }
    public List<Record> list() throws Exception {
        JSONObject root=store.read();List<Record> records=new ArrayList<>();Set<String> corrected=new HashSet<>();JSONObject corrections=root.optJSONObject("corrections"),answers=root.optJSONObject("answers");
        if(corrections!=null){Iterator<String> keys=corrections.keys();while(keys.hasNext()){String key=keys.next();corrected.add(key);try{records.add(record(key,corrections.getJSONObject(key),true));}catch(Exception legacy){}}}
        if(answers!=null){Iterator<String> keys=answers.keys();while(keys.hasNext()){String key=keys.next();try{Record record=record(key,answers.getJSONObject(key),false);if(!corrected.contains(record.identity))records.add(record);}catch(Exception legacy){}}}
        records.sort((a,b)->Long.compare(b.at,a.at));return Collections.unmodifiableList(records);
    }
    public JSONObject stats() throws Exception {JSONObject root=store.read();int models=root.optJSONObject("answers")==null?0:root.getJSONObject("answers").length(),corrections=root.optJSONObject("corrections")==null?0:root.getJSONObject("corrections").length(),legacy=0;for(String name:Arrays.asList("answers","corrections")){JSONObject values=root.optJSONObject(name);if(values==null)continue;Iterator<String> keys=values.keys();while(keys.hasNext()){JSONObject value=values.optJSONObject(keys.next());if(value==null||!value.has("question"))legacy++;}}return new JSONObject().put("modelCount",models).put("correctionCount",corrections).put("legacyCount",legacy).put("listedCount",list().size());}
    public Result remove(String identity) throws Exception {if(identity==null||!identity.matches("[0-9a-f]{64}"))throw new Exception("题目标识无效。");Result result=new Result();store.change(root->{JSONObject before=answerState(root),corrections=bucket(root,"corrections"),answers=bucket(root,"answers");if(corrections.remove(identity)!=null)result.removed++;List<String> keys=new ArrayList<>();Iterator<String> it=answers.keys();while(it.hasNext())keys.add(it.next());for(String key:keys)if(related(key,identity)){answers.remove(key);result.cacheChanged++;}syncLast(root);retainUndo(root,before);});return result;}
    public Result clearModelCache() throws Exception {Result result=new Result();store.change(root->{JSONObject before=answerState(root);result.cacheChanged=bucket(root,"answers").length();root.put("answers",new JSONObject());syncLast(root);retainUndo(root,before);});return result;}
    public boolean canUndo() throws Exception {JSONObject root=store.read(),undo=root.optJSONObject(UNDO);return undo!=null&&undo.has("before")&&undo.optString("afterHash").equals(stateHash(root));}
    public Result undo() throws Exception {Result result=new Result();store.change(root->{JSONObject undo=root.optJSONObject(UNDO);if(undo==null||!undo.has("before"))throw new Exception("没有可撤销的答案库操作。");if(!undo.optString("afterHash").equals(stateHash(root)))throw new Exception("答案库之后已有新变化，未覆盖新数据。请重新核对。");JSONObject before=undo.getJSONObject("before");root.put("corrections",new JSONObject(before.getJSONObject("corrections").toString())).put("answers",new JSONObject(before.getJSONObject("answers").toString()));root.remove(UNDO);syncLast(root);});return result;}
    public String exportJson() throws Exception {
        Map<String,Record> unique=new LinkedHashMap<>();for(Record record:list()){Record old=unique.get(record.identity);if(old==null||"model".equals(old.source)&&!"model".equals(record.source))unique.put(record.identity,record);}
        JSONArray records=new JSONArray();
        for(Record record:unique.values())records.put(record.json());
        JSONObject file=new JSONObject().put("schema",SCHEMA).put("version",1).put("records",records).put("legacySkipped",stats().getInt("legacyCount"));
        String json=file.toString(2);
        return json.getBytes("UTF-8").length<=MAX_BYTES ? json : file.toString();
    }
    public Result importJson(String text,String namespace) throws Exception {
        if(text==null||text.getBytes("UTF-8").length>MAX_BYTES)throw new Exception("答案库文件过大，请使用 4 MB 以内的文件。");JSONTokener tokener=new JSONTokener(text);Object value=tokener.nextValue();if(!(value instanceof JSONObject)||tokener.nextClean()!=0)throw new Exception("答案库文件不是完整 JSON。");JSONObject root=(JSONObject)value;
        if(!SCHEMA.equals(root.optString("schema"))||root.optInt("version")!=1)throw new Exception("答案库格式或版本不受支持。");JSONArray records=root.getJSONArray("records");List<Incoming> incoming=new ArrayList<>();if(records.length()>MAX_IMPORT)throw new Exception("一次最多导入 "+MAX_IMPORT+" 条答案。");for(int i=0;i<records.length();i++){JSONObject record=records.getJSONObject(i);incoming.add(new Incoming(Question.fromJson(record.getJSONObject("question")),record.getString("answer"),record.optString("source","manual"),record.optString("mine"),record.optBoolean("mineKnown",false),record.optInt("reviewIndex",0)));}return apply(incoming,namespace);
    }
}
