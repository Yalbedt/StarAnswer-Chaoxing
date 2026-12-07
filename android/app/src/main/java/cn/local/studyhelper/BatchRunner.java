package cn.local.studyhelper;

import org.json.JSONException;
import java.util.*;

/** Pure request orchestration; platform navigation and durable caching stay with the caller. */
public final class BatchRunner {
    public interface BatchFetch {Map<String,String> fetch(List<Question> questions,Net.Cancel cancel) throws Exception;}
    public interface SingleFetch {String fetch(Question question,Net.Cancel cancel) throws Exception;}
    public interface OnAnswers {void accept(Map<String,String> answers) throws Exception;}
    public interface Progress {void update(int answered,int total,String message) throws Exception;}
    private static final int MAX_INPUT_CHARS=28000;
    private static boolean essay(Question question){return question.visual()||"简答题".equals(question.type)||"论述题".equals(question.type)||"问答题".equals(question.type);}
    private static int outputEstimate(Question question){return question.choice()?96:Math.max(128,64+Math.max(1,question.blanks)*64);}
    private static boolean fits(List<Question> questions,int cap,boolean subscription) throws Exception {
        if(questions.isEmpty()||questions.size()>BatchAnswers.MAX_QUESTIONS)return false;int estimate=64,chars=0;
        for(Question question:questions){if(essay(question))return false;estimate+=outputEstimate(question);chars+=question.json().toString().length()+90;}
        return chars<=MAX_INPUT_CHARS&&(subscription||estimate<=cap);
    }
    public static Map<String,String> run(List<Question> pending,boolean combine,int apiMaxTokens,boolean subscription,Net.Cancel cancel,BatchFetch batches,SingleFetch singles,OnAnswers onAnswers,Progress progress) throws Exception {
        cancel.check();if(apiMaxTokens<128||apiMaxTokens>32768)throw new Exception("输出长度须为 128～32768。");if(pending==null||pending.size()>200)throw new Exception("批量题目数量无效，请分段处理。");
        Set<String> snapshots=new HashSet<>();for(Question question:pending){if(question==null||!snapshots.add(question.snapshot()))throw new Exception("批量题目缺失或重复，未请求模型。");}
        Runner runner=new Runner(new ArrayList<>(pending),cancel,Objects.requireNonNull(batches),Objects.requireNonNull(singles),onAnswers,progress);
        List<Question> chunk=new ArrayList<>();
        for(Question question:pending){cancel.check();List<Question> next=new ArrayList<>(chunk);next.add(question);
            if(!combine||essay(question)){runner.fetch(chunk,0);chunk.clear();runner.single(question,false);continue;}
            if(!chunk.isEmpty()&&!fits(next,apiMaxTokens,subscription)){runner.fetch(chunk,0);chunk.clear();}
            chunk.add(question);
        }
        runner.fetch(chunk,0);cancel.check();return Collections.unmodifiableMap(new LinkedHashMap<>(runner.answers));
    }
    private static final class Runner {
        final List<Question> questions;final Net.Cancel cancel;final BatchFetch batches;final SingleFetch singles;final OnAnswers listener;final Progress progress;
        final Map<String,String> answers=new LinkedHashMap<>();final Set<String> singleAttempts=new HashSet<>();
        Runner(List<Question> questions,Net.Cancel cancel,BatchFetch batches,SingleFetch singles,OnAnswers listener,Progress progress){this.questions=questions;this.cancel=cancel;this.batches=batches;this.singles=singles;this.listener=listener;this.progress=progress;}
        void report(String message) throws Exception {cancel.check();if(progress!=null)progress.update(answers.size(),questions.size(),message);cancel.check();}
        void emit(Map<String,String> result) throws Exception {
            cancel.check();if(result.isEmpty())return;Map<String,String> immutable=Collections.unmodifiableMap(new LinkedHashMap<>(result));if(listener!=null)listener.accept(immutable);cancel.check();answers.putAll(immutable);report("已取得完整答案："+answers.size()+" / "+questions.size()+"题");
        }
        Map<String,String> validate(List<Question> chunk,Map<String,String> raw) throws Exception {
            if(raw==null)throw new Exception("批量回答为空，未缓存或填答。");Map<String,Question> expected=new HashMap<>();for(Question q:chunk)expected.put(q.snapshot(),q);
            for(String id:raw.keySet())if(!expected.containsKey(id))throw new Exception("批量回答的题目标识不匹配，未缓存或填答。");
            Map<String,String> valid=new LinkedHashMap<>();for(Question q:chunk){String id=q.snapshot(),answer=raw.get(id);if(answer==null)continue;try{valid.put(id,q.validateAnswer(answer));}catch(Exception invalid){}}
            return valid;
        }
        void fetch(List<Question> source,int depth) throws Exception {
            cancel.check();if(source.isEmpty())return;List<Question> chunk=Collections.unmodifiableList(new ArrayList<>(source));if(chunk.size()==1){single(chunk.get(0),false);return;}
            report("合并请求 "+chunk.size()+"题，保持每次请求输出上限。");Map<String,String> valid;
            try{Map<String,String> received=batches.fetch(chunk,cancel);cancel.check();valid=validate(chunk,received);}
            catch(Exception failure){cancel.check();if(!repairable(failure))throw failure;if(depth>=3){for(Question q:chunk)single(q,true);return;}report("批量回答未完整通过校验，拆分后重试。");int middle=(chunk.size()+1)/2;fetch(chunk.subList(0,middle),depth+1);fetch(chunk.subList(middle,chunk.size()),depth+1);return;}
            emit(valid);for(Question q:chunk){cancel.check();if(!valid.containsKey(q.snapshot()))single(q,true);}
        }
        void single(Question question,boolean repair) throws Exception {
            cancel.check();String id=question.snapshot();if(!singleAttempts.add(id))return;report(repair?"正在单独补查一道漏题…":essay(question)?"正在单独获取简答题答案…":"正在获取单题答案…");String answer;
            try{answer=singles.fetch(question,cancel);cancel.check();answer=question.validateAnswer(answer);}
            catch(Exception failure){cancel.check();if(!repairable(failure))throw failure;report("本题未取得完整答案，保留待重试。");return;}
            emit(Collections.singletonMap(id,answer));
        }
    }
    private static boolean repairable(Exception failure){
        String message=failure.getMessage()==null?"":failure.getMessage();
        if(message.matches("(?is).*\\bHTTP\\s*[:(]?\\s*[1-5][0-9]{2}\\b.*"))return false;
        if(failure instanceof JSONException)return true;
        return message.matches("(?is).*(截断|未完整|不完整|未完成|完整.*(?:JSON|answer|答案)|没有返回.*(?:正文|答案)|没有.*answer|批量回答|题目标识|答案.*(?:格式|数量|包含|过长)|truncat|incomplete|malformed|invalid.*(?:id|answer)|empty.*(?:response|answer)).*");
    }
    private BatchRunner(){}
}
