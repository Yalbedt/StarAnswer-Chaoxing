package cn.local.studyhelper;
import java.util.List;
/** Default batch flows preserve work entered before the helper's first change. */
public final class FillPolicy {
    public enum Choice {APPLY,KEEP,UNKNOWN}
    public static Choice choice(List<Boolean> states,boolean preserve,boolean helperAlreadyChanged){if(states==null||states.isEmpty()||states.contains(null))return Choice.UNKNOWN;if(preserve&&!helperAlreadyChanged&&states.contains(Boolean.TRUE))return Choice.KEEP;return Choice.APPLY;}
    public static Choice completeMultiple(List<Boolean> states, String wanted) {
        if (states == null || states.isEmpty() || states.contains(null)) return Choice.UNKNOWN;
        boolean incomplete = false;
        for (int i = 0; i < states.size(); i++) {
            boolean expected = wanted.indexOf('A' + i) >= 0;
            if (states.get(i) && !expected) return Choice.UNKNOWN;
            if (expected && !states.get(i)) incomplete = true;
        }
        return incomplete ? Choice.APPLY : Choice.KEEP;
    }
    public static boolean text(String existing,String wanted,boolean replace){return existing.isEmpty()||existing.equals(wanted)||replace;}
    private FillPolicy(){}
}
