package cn.local.studyhelper;

import org.junit.Test;
import java.util.*;
import static org.junit.Assert.*;

public class OcrGeometryTest {
    private static final OcrGeometry.Box CROP=new OcrGeometry.Box(100,200,900,900),VIEWPORT=new OcrGeometry.Box(0,100,1000,1000);
    private static List<OcrGeometry.Box> rows(){return Arrays.asList(new OcrGeometry.Box(120,350,880,500),new OcrGeometry.Box(120,550,880,700));}
    private static QuestionParser.Line line(String text,int left,int top,int right,int bottom){return new QuestionParser.Line(text,left,top,right,bottom,false);}
    private static List<QuestionParser.Line> valid(){return Arrays.asList(line("单选题",20,20,200,60),line("请选择符合条件的项目。",20,80,650,120),line("A",40,180,70,220),line("第一项",120,180,650,220),line("B",40,380,70,420),line("第二项",120,380,650,420));}
    private static void rejects(List<QuestionParser.Line> lines,List<OcrGeometry.Box> rows,OcrGeometry.Box crop,OcrGeometry.Box viewport) throws Exception {try{OcrGeometry.verify(lines,rows,crop,viewport);fail("Uncertain or shifted OCR must not establish a click mapping");}catch(AssertionError error){throw error;}catch(Exception expected){}}

    @Test public void clippedLastRowNeedsScrollingEvenWhenInsideWebView() {
        OcrGeometry.Box web = new OcrGeometry.Box(0,312,1260,2482);
        OcrGeometry.Box panel = OcrGeometry.questionViewport(web, new OcrGeometry.Box(0,480,1261,2286));
        OcrGeometry.Box last = new OcrGeometry.Box(49,2230,1211,2408);
        assertTrue(web.contains(last));
        assertFalse(panel.contains(last));
        assertTrue(panel.contains(new OcrGeometry.Box(49,2041,1211,2219)));
        assertFalse(panel.contains(new OcrGeometry.Box(49,455,1211,600)));
        assertTrue(web.contains(panel));
    }
    @Test public void ignoreUnrelatedAndUndersizedPanelBounds() {
        assertSame(VIEWPORT, OcrGeometry.questionViewport(VIEWPORT, null));
        assertSame(VIEWPORT, OcrGeometry.questionViewport(VIEWPORT, new OcrGeometry.Box(0,120,300,900)));
        assertSame(VIEWPORT, OcrGeometry.questionViewport(VIEWPORT, new OcrGeometry.Box(0,820,1000,1100)));
        assertTrue(VIEWPORT.contains(OcrGeometry.questionViewport(VIEWPORT, new OcrGeometry.Box(0,0,1010,1300))));
    }

    @Test public void cropRelativeAnchorsBindToScreenRows() throws Exception {OcrGeometry.verify(valid(),rows(),CROP,VIEWPORT);}
    @Test public void fullwidthCombinedLettersAndMultilineBodyAreSupported() throws Exception {
        List<QuestionParser.Line> lines=Arrays.asList(line("单选题",20,20,200,60),line("题干正文。",20,80,600,120),line("Ａ． 第一项第一行",40,170,700,210),line("第一项第二行",120,230,650,270),line("Ｂ、 第二项第一行",40,370,700,410),line("第二项第二行",120,430,650,470));
        OcrGeometry.verify(lines,rows(),CROP,VIEWPORT);
    }
    @Test public void shiftedLettersAreRejectedEvenWithCorrectCounts() throws Exception {List<QuestionParser.Line> lines=new ArrayList<>(valid());lines.set(2,line("B",40,180,70,220));lines.set(4,line("A",40,380,70,420));rejects(lines,rows(),CROP,VIEWPORT);}
    @Test public void duplicateLetterInTheSameRowIsRejected() throws Exception {List<QuestionParser.Line> lines=new ArrayList<>(valid());lines.add(line("A.",45,230,80,270));rejects(lines,rows(),CROP,VIEWPORT);}
    @Test public void nearbyQuestionAnchorCannotBeMergedIntoThisQuestion() throws Exception {List<QuestionParser.Line> lines=new ArrayList<>(valid());lines.add(line("A. 下一道题选项",40,590,700,630));rejects(lines,rows(),CROP,VIEWPORT);}
    @Test public void missingLetterDoesNotInferAnIndexFromBodyText() throws Exception {List<QuestionParser.Line> lines=new ArrayList<>(valid());lines.remove(4);rejects(lines,rows(),CROP,VIEWPORT);}
    @Test public void bodyEnglishTextIsIgnoredOutsideTheOptionLetterGutter() throws Exception {List<QuestionParser.Line> lines=new ArrayList<>(valid());lines.add(line("A protein",300,230,680,270));OcrGeometry.verify(lines,rows(),CROP,VIEWPORT);}
    @Test public void nativeRowClippedByCropIsRejected() throws Exception {rejects(valid(),Arrays.asList(new OcrGeometry.Box(120,350,880,500),new OcrGeometry.Box(120,550,880,950)),CROP,VIEWPORT);}
    @Test public void cropOrRowBehindViewportBoundaryIsRejected() throws Exception {rejects(valid(),rows(),CROP,new OcrGeometry.Box(0,100,1000,650));}
    @Test public void overlappingNativeRowsAreAmbiguous() throws Exception {rejects(valid(),Arrays.asList(new OcrGeometry.Box(120,350,880,600),new OcrGeometry.Box(120,550,880,700)),CROP,VIEWPORT);}
    @Test public void absoluteCoordinatesCannotBeMistakenForCropCoordinates() throws Exception {List<QuestionParser.Line> lines=new ArrayList<>(valid());lines.set(2,line("A",140,380,170,420));rejects(lines,rows(),CROP,VIEWPORT);}
    @Test public void outOfCropOcrRectangleIsRejected() throws Exception {List<QuestionParser.Line> lines=new ArrayList<>(valid());lines.add(line("普通正文",20,680,700,720));rejects(lines,rows(),CROP,VIEWPORT);}
    @Test public void labelAtTheBodyPositionDoesNotCountAsTheMissingMarker() throws Exception {List<QuestionParser.Line> lines=new ArrayList<>(valid());lines.set(2,line("A 第一项",400,180,700,220));rejects(lines,rows(),CROP,VIEWPORT);}
}
