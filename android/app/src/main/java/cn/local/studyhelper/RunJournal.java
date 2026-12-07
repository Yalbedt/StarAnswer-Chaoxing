package cn.local.studyhelper;
import java.util.*;
public final class RunJournal {
    private static final LinkedList<String> lines=new LinkedList<>();
    public static synchronized void add(String text){lines.addLast(String.format(Locale.ROOT,"%tT　%s",new Date(),text));while(lines.size()>160)lines.removeFirst();}
    public static synchronized List<String> read(){return new ArrayList<>(lines);}
    private RunJournal(){}
}
