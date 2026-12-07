package cn.local.studyhelper;
import org.junit.Test;import static org.junit.Assert.*;import java.util.*;
public class FillPolicyTest {
    @Test public void defaultBatchKeepsAnExistingDifferentChoice(){assertEquals(FillPolicy.Choice.KEEP,FillPolicy.choice(Arrays.asList(true,false,false),true,false));}
    @Test public void defaultBatchKeepsPartialManualMultiSelection(){assertEquals(FillPolicy.Choice.KEEP,FillPolicy.choice(Arrays.asList(false,true,false,true),true,false));}
    @Test public void emptyChoiceCanBeFilled(){assertEquals(FillPolicy.Choice.APPLY,FillPolicy.choice(Arrays.asList(false,false),true,false));}
    @Test public void helperCanFinishItsOwnMultiSelection(){assertEquals(FillPolicy.Choice.APPLY,FillPolicy.choice(Arrays.asList(true,false,false),true,true));}
    @Test public void explicitRefillCanChangeExistingChoice(){assertEquals(FillPolicy.Choice.APPLY,FillPolicy.choice(Arrays.asList(true,false),false,false));}
    @Test public void unknownStatesNeverAuthorizeClick(){assertEquals(FillPolicy.Choice.UNKNOWN,FillPolicy.choice(Arrays.asList(true,null),false,false));assertEquals(FillPolicy.Choice.UNKNOWN,FillPolicy.choice(Collections.emptyList(),false,false));}
    @Test public void existingTextNeedsExplicitReplacement(){assertFalse(FillPolicy.text("手写内容","模型答案",false));assertTrue(FillPolicy.text("手写内容","模型答案",true));assertTrue(FillPolicy.text("相同","相同",false));assertTrue(FillPolicy.text("","新内容",false));}
    @Test public void sequentialMultiSelectCompletesCompatiblePartialAnswers(){
        assertEquals(FillPolicy.Choice.APPLY,FillPolicy.completeMultiple(Arrays.asList(true,false,false),"AC"));
        assertEquals(FillPolicy.Choice.KEEP,FillPolicy.completeMultiple(Arrays.asList(true,false,true),"AC"));
        assertEquals(FillPolicy.Choice.UNKNOWN,FillPolicy.completeMultiple(Arrays.asList(true,true,false),"AC"));
        assertEquals(FillPolicy.Choice.UNKNOWN,FillPolicy.completeMultiple(Arrays.asList(true,null,false),"AC"));
    }
}
