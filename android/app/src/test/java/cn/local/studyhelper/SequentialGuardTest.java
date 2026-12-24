package cn.local.studyhelper;

import org.junit.Test;
import static org.junit.Assert.*;

public class SequentialGuardTest {
    interface Checked {void run() throws Exception;}
    static void rejects(Checked action) throws Exception {try{action.run();fail("Expected fail-closed rejection");}catch(AssertionError error){throw error;}catch(Exception expected){}}
    static SequentialGuard.Position p(int n,int total){return new SequentialGuard.Position(n,total);}
    static SequentialGuard first(int n,int total){SequentialGuard guard=new SequentialGuard();guard.begin("question-"+n,p(n,total));return guard;}
    @Test public void headerScoreAndOrdinalIdentifyLargeExam() throws Exception {
        QuestionParser.Line title=new QuestionParser.Line("单选题 （共261题，100.0分）",49,529,1211,634,false);
        QuestionParser.Line number=new QuestionParser.Line("63.",49,644,129,711,false);
        QuestionParser.Line score=new QuestionParser.Line("（0.4分）",126,644,367,711,false);
        assertEquals("63/261",SequentialGuard.headingPosition(java.util.Arrays.asList(title,number,score)));
        assertEquals("",SequentialGuard.headingPosition(java.util.Arrays.asList(title,number,
                new QuestionParser.Line("1/4",126,644,367,711,false))));
        assertEquals("",SequentialGuard.headingPosition(java.util.Arrays.asList(title,
                new QuestionParser.Line("262.",49,644,129,711,false),score)));
        assertEquals("",SequentialGuard.headingPosition(java.util.Arrays.asList(title,number,score,title,number,score)));
    }

    private static String anchored(String body,int ordinal,int counter) {
        return SequentialGuard.occurrence(body,counter+"/261",java.util.Arrays.asList(
                new QuestionParser.Line("单选题 （共261题，100.0分）",0,0,1000,40,false),
                new QuestionParser.Line(ordinal+".",0,50,1000,90,false),
                new QuestionParser.Line("（0.4分）",0,100,1000,140,false)));
    }
    @Test public void repeatedTextAt137RequiresAnOrdinalInsideTheQuestion() throws Exception {
        SequentialGuard guard=new SequentialGuard();
        String a=anchored("same",50,50);
        guard.begin(a,p(50,261));guard.completeCurrent(a);
        for(int i=51;i<=136;i++){
            String item=anchored("body-"+i,i,i);
            guard.commit(item,p(i,261));guard.completeCurrent(item);
        }
        rejects(()->guard.probe(a,p(137,261)));
        rejects(()->anchored("same",50,137));
        String repeat=anchored("same",137,137);
        assertNotEquals(a,repeat);
        guard.commit(repeat,p(137,261));
        assertFalse(guard.isCompleted(repeat));
        guard.completeCurrent(repeat);
        assertEquals(88,guard.completedCount());
        rejects(()->guard.commit(anchored("same",139,139),p(139,261)));
    }
    @Test public void full261QuestionSessionStopsAtLastAndRejectsJumps() throws Exception {
        SequentialGuard guard=new SequentialGuard();
        guard.begin("q1",SequentialGuard.parsePosition("1/261"));
        for(int i=1;i<=261;i++){
            if(i>1)guard.commit("q"+i,p(i,261));
            guard.completeCurrent("q"+i);
            assertEquals(i==261,guard.isLast());
            if(i==200)rejects(()->guard.probe("q202",p(202,261)));
        }
        assertEquals(261,guard.completedCount());
        rejects(()->guard.probe("q262",null));
    }

    @Test public void topCounterRequiresWholePositiveBoundedNumberPair() throws Exception {
        assertEquals(p(1,60),SequentialGuard.parsePosition(" 1 / 60 "));assertEquals(p(2,60),SequentialGuard.parsePosition("２／６０"));assertEquals(p(200,200),SequentialGuard.parsePosition("200/200"));
        for(String invalid:new String[]{"题号1/60","1/60题","1/60 2/60","0/60","1/0","2/1","1/1000","1000/1000","01/60","1.0/60","-1/60","1 of 60","/60","1/"})rejects(()->SequentialGuard.parsePosition(invalid));
    }
    @Test public void absentCounterIsAllowedAndInvalidPositionsAreNot() throws Exception {
        assertNull(SequentialGuard.parsePosition(null));assertNull(SequentialGuard.parsePosition(" \t\n"));assertNull(SequentialGuard.parsePosition("\u00a0\u3000"));rejects(()->new SequentialGuard.Position(0,60));rejects(()->new SequentialGuard.Position(61,60));rejects(()->new SequentialGuard.Position(1,1000));
    }
    @Test public void unchangedQuestionAlwaysWaitsEvenWhenCounterRendersFirst() throws Exception {
        SequentialGuard guard=first(1,60);
        assertEquals(SequentialGuard.Decision.WAIT,guard.probe("question-1",p(1,60)));
        assertEquals(SequentialGuard.Decision.WAIT,guard.probe("question-1",p(2,60)));
        assertEquals(SequentialGuard.Decision.WAIT,guard.probe("question-1",p(4,70)));
        assertEquals(SequentialGuard.Decision.WAIT,guard.probe("question-1",null));
        assertEquals(1,guard.seenCount());assertEquals(0,guard.completedCount());assertEquals(p(1,60),guard.currentPosition());
    }
    @Test public void validNextQuestionRequiresVerifiedCurrentCompletionAndCommit() throws Exception {
        SequentialGuard guard=first(1,3);rejects(()->guard.probe("question-2",p(2,3)));rejects(()->guard.completeCurrent("question-2"));guard.completeCurrent("question-1");guard.completeCurrent("question-1");assertEquals(1,guard.completedCount());
        assertEquals(SequentialGuard.Decision.READY,guard.probe("question-2",p(2,3)));assertEquals(1,guard.seenCount());assertEquals("question-1",guard.currentSnapshot());
        guard.commit("question-2",p(2,3));assertEquals(2,guard.seenCount());assertEquals("question-2",guard.currentSnapshot());assertFalse(guard.isCompleted("question-2"));rejects(()->guard.probe("question-3",p(3,3)));
        guard.completeCurrent("question-2");guard.commit("question-3",p(3,3));assertTrue(guard.isLast());guard.completeCurrent("question-3");assertEquals(3,guard.completedCount());
    }
    @Test public void unchangedContentCannotBeCommittedAsNewPage() throws Exception {
        SequentialGuard guard=first(1,60);guard.completeCurrent("question-1");rejects(()->guard.commit("question-1",p(2,60)));assertEquals(1,guard.seenCount());assertEquals(p(1,60),guard.currentPosition());assertEquals(1,guard.completedCount());
    }
    @Test public void reverseSkippedRepeatedCounterAndChangedTotalRejectWithoutMutation() throws Exception {
        SequentialGuard guard=first(3,60);guard.completeCurrent("question-3");
        for(SequentialGuard.Position invalid:new SequentialGuard.Position[]{p(2,60),p(3,60),p(5,60),p(4,61),p(4,59)})rejects(()->guard.probe("new-content",invalid));
        assertEquals("question-3",guard.currentSnapshot());assertEquals(1,guard.seenCount());assertEquals(SequentialGuard.Decision.READY,guard.probe("question-4",p(4,60)));
    }
    @Test public void aKnownQuestionCannotReappearWithAnApparentlyValidNewCounter() throws Exception {
        SequentialGuard guard=first(1,60);guard.completeCurrent("question-1");guard.commit("question-2",p(2,60));guard.completeCurrent("question-2");rejects(()->guard.probe("question-1",p(3,60)));rejects(()->guard.commit("question-1",null));assertEquals(2,guard.seenCount());
    }
    @Test public void unknownCountersStillRequireNewUnseenQuestionIdentity() throws Exception {
        SequentialGuard guard=new SequentialGuard();guard.begin("a",null);guard.completeCurrent("a");assertEquals(SequentialGuard.Decision.WAIT,guard.probe("a",null));assertEquals(SequentialGuard.Decision.READY,guard.probe("b",null));guard.commit("b",null);guard.completeCurrent("b");rejects(()->guard.probe("a",null));assertEquals(SequentialGuard.Decision.READY,guard.probe("c",null));assertFalse(guard.isLast());
    }
    @Test public void knownPositionCanDisappearAndRecoverWithoutLosingItsAnchor() throws Exception {
        SequentialGuard guard=first(5,60);guard.completeCurrent("question-5");guard.commit("question-6",null);guard.completeCurrent("question-6");
        rejects(()->guard.probe("new-content",p(5,60)));rejects(()->guard.probe("new-content",p(8,60)));rejects(()->guard.probe("new-content",p(7,61)));assertEquals(SequentialGuard.Decision.READY,guard.probe("question-7",p(7,60)));guard.commit("question-7",p(7,60));assertEquals(p(7,60),guard.currentPosition());
    }
    @Test public void firstKnownCounterBecomesAnchorAfterUnknownStart() throws Exception {
        SequentialGuard guard=new SequentialGuard();guard.begin("first",null);guard.completeCurrent("first");guard.commit("second",p(20,60));guard.completeCurrent("second");rejects(()->guard.probe("third",p(22,60)));guard.commit("third",p(21,60));assertEquals(p(21,60),guard.currentPosition());
    }
    @Test public void knownLastQuestionCannotAdvanceEvenWhenNextCounterMissing() throws Exception {
        SequentialGuard guard=first(60,60);assertTrue(guard.isLast());guard.completeCurrent("question-60");assertEquals(SequentialGuard.Decision.WAIT,guard.probe("question-60",null));rejects(()->guard.probe("unexpected",null));
        SequentialGuard inferred=first(59,60);inferred.completeCurrent("question-59");inferred.commit("question-60",null);inferred.completeCurrent("question-60");assertTrue(inferred.isLast());rejects(()->inferred.probe("unexpected",null));
    }
    @Test public void unknownCounterRunCannotExceedTwoHundredDistinctQuestions() throws Exception {
        SequentialGuard guard=new SequentialGuard();guard.begin("q1",null);
        for(int i=1;i<=200;i++){String current="q"+i;guard.completeCurrent(current);if(i<200)guard.commit("q"+(i+1),null);}
        assertEquals(200,guard.seenCount());assertEquals(200,guard.completedCount());assertEquals(SequentialGuard.Decision.WAIT,guard.probe("q200",null));rejects(()->guard.probe("q201",null));assertEquals("q200",guard.currentSnapshot());
    }
    @Test public void initializationAndIdentityFailuresNeverResetProgress() throws Exception {
        SequentialGuard guard=new SequentialGuard();rejects(()->guard.probe("a",null));rejects(()->guard.begin(" ",null));guard.begin("a",null);rejects(()->guard.begin("reset",null));rejects(()->guard.completeCurrent(null));guard.completeCurrent("a");rejects(()->guard.probe("",null));rejects(()->guard.probe(null,null));assertEquals(1,guard.seenCount());assertEquals(1,guard.completedCount());
    }
}
