package cn.local.studyhelper;

import java.text.Normalizer;
import java.util.*;
import java.util.regex.*;

/** Sequence identity only. The caller must verify filling, navigate, and read fresh native content. */
public final class SequentialGuard {
    public static final int MAX_QUESTIONS=200;
    public enum Decision {WAIT,READY}
    public static final class Position {
        public final int index,total;
        public Position(int index,int total){if(index<1||total<1||index>total||total>MAX_QUESTIONS)throw new IllegalArgumentException("题号或总题数无效，已停止连续处理。");this.index=index;this.total=total;}
        @Override public boolean equals(Object value){if(!(value instanceof Position))return false;Position other=(Position)value;return index==other.index&&total==other.total;}
        @Override public int hashCode(){return index*257+total;}
        @Override public String toString(){return index+"/"+total;}
    }
    private static final Pattern POSITION=Pattern.compile("^([1-9][0-9]{0,2})\\s*/\\s*([1-9][0-9]{0,2})$");
    public static Position parsePosition(String topText){
        if(topText==null||topText.trim().isEmpty())return null;
        String text=Normalizer.normalize(topText,Normalizer.Form.NFKC).trim();if(text.isEmpty())return null;Matcher match=POSITION.matcher(text);
        if(!match.matches())throw new IllegalArgumentException("顶部题号不是完整的 n/total，已停止连续处理。");
        return new Position(Integer.parseInt(match.group(1)),Integer.parseInt(match.group(2)));
    }
    // A fraction in the question is never a progress counter. Require the answer-card anchor.
    static String footerPosition(List<QuestionParser.Line> lines, int center, int top, int height) {
        String found = "";
        for (QuestionParser.Line line : lines) {
            if (line.editable || Math.abs((line.left + line.right) / 2 - center) > height
                    || line.bottom > top + height / 4 || line.top < top - 2 * height) continue;
            String text = Normalizer.normalize(line.text, Normalizer.Form.NFKC).trim();
            if (!POSITION.matcher(text).matches()) continue;
            Position position;
            try {
                position = parsePosition(text);
            } catch (IllegalArgumentException invalid) {
                return "";
            }
            if (!found.isEmpty() && !found.equals(position.toString())) return "";
            found = position.toString();
        }
        return found;
    }

    private final Set<String> seen=new LinkedHashSet<>(),completed=new LinkedHashSet<>();
    private String current;
    private Position currentPosition;
    // Keep a known counter anchor even if an intermediate page temporarily omits its counter.
    private Integer inferredIndex,knownTotal;
    private static void validSnapshot(String snapshot){if(snapshot==null||snapshot.trim().isEmpty()||snapshot.length()>256)throw new IllegalArgumentException("题目身份缺失或无效，已停止连续处理。");}
    private void started(){if(current==null)throw new IllegalStateException("尚未开始连续处理。");}
    public synchronized void begin(String snapshot,Position position){
        if(current!=null)throw new IllegalStateException("连续处理已开始，不能重置当前守卫。");validSnapshot(snapshot);current=snapshot;currentPosition=position;seen.add(snapshot);
        if(position!=null){inferredIndex=position.index;knownTotal=position.total;}
    }
    public synchronized void completeCurrent(String snapshot){
        started();validSnapshot(snapshot);if(!current.equals(snapshot))throw new IllegalStateException("完成标记与当前题目不一致，已停止连续处理。");
        if(completed.contains(snapshot))return;if(completed.size()>=MAX_QUESTIONS)throw new IllegalStateException("连续处理已达到200题上限。");completed.add(snapshot);
    }
    public synchronized Decision probe(String nextSnapshot,Position nextPosition){
        started();validSnapshot(nextSnapshot);
        // The counter may render before question content. Never advance on an unchanged identity.
        if(current.equals(nextSnapshot))return Decision.WAIT;
        if(!completed.contains(current))throw new IllegalStateException("当前题尚未核对完成，不能进入下一题。");
        if(seen.contains(nextSnapshot))throw new IllegalStateException("出现已见题目或循环页面，已停止连续处理。");
        if(seen.size()>=MAX_QUESTIONS)throw new IllegalStateException("连续处理已达到200题上限。");
        if(isLast())throw new IllegalStateException("已到已知末题，拒绝继续进入其他题目。");
        if(nextPosition!=null){
            if(knownTotal!=null&&nextPosition.total!=knownTotal)throw new IllegalStateException("总题数发生变化，已停止连续处理。");
            if(currentPosition!=null&&(nextPosition.total!=currentPosition.total||nextPosition.index!=currentPosition.index+1))throw new IllegalStateException("下一题题号出现反向或跳题，已停止连续处理。");
            if(inferredIndex!=null&&nextPosition.index!=inferredIndex+1)throw new IllegalStateException("恢复的题号与连续进度不一致，已停止连续处理。");
        }
        return Decision.READY;
    }
    public synchronized void commit(String nextSnapshot,Position nextPosition){
        if(probe(nextSnapshot,nextPosition)!=Decision.READY)throw new IllegalStateException("题目内容尚未更新，不能记录为下一题。");
        if(nextPosition!=null){inferredIndex=nextPosition.index;knownTotal=nextPosition.total;}else if(inferredIndex!=null)inferredIndex++;
        current=nextSnapshot;currentPosition=nextPosition;seen.add(nextSnapshot);
    }
    public synchronized boolean isLast(){return inferredIndex!=null&&knownTotal!=null&&inferredIndex.equals(knownTotal);}
    public synchronized int completedCount(){return completed.size();}
    public synchronized int seenCount(){return seen.size();}
    public synchronized boolean isCompleted(String snapshot){return completed.contains(snapshot);}
    public synchronized String currentSnapshot(){return current;}
    public synchronized Position currentPosition(){return currentPosition;}
}
