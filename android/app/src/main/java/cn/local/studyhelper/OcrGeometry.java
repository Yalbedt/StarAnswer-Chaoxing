package cn.local.studyhelper;

import java.text.Normalizer;
import java.util.*;
import java.util.regex.*;

/** Binds crop-local OCR option letters to already verified, screen-coordinate native rows. */
public final class OcrGeometry {
    public static final class Box {
        public final int left,top,right,bottom;
        public Box(int left,int top,int right,int bottom){this.left=left;this.top=top;this.right=right;this.bottom=bottom;}
        public int width(){return right-left;}public int height(){return bottom-top;}
        private boolean valid(){return left>=0&&top>=0&&right>left&&bottom>top;}
        boolean contains(Box other){return valid()&&other.valid()&&other.left>=left&&other.top>=top&&other.right<=right&&other.bottom<=bottom;}
        private boolean overlaps(Box other){return Math.min(right,other.right)>Math.max(left,other.left)&&Math.min(bottom,other.bottom)>Math.max(top,other.top);}
        private boolean gutter(int x){return x>=left&&(long)(x-left)*4<=width();}
    }
    // WebView can mark a row visible even when the question panel clips its marker.
    static Box questionViewport(Box web, Box panel) {
        if (panel == null || !web.valid()) return web;
        int top = Math.max(web.top, panel.top), bottom = Math.min(web.bottom, panel.bottom);
        int width = Math.min(web.right, panel.right) - Math.max(web.left, panel.left);
        if (bottom - top < 300 || width < web.width() * 0.6) return web;
        // Only trim vertically. Some WebView panels round their X bounds by a pixel.
        return new Box(web.left, top, web.right, bottom);
    }

    private static final Pattern LETTER=Pattern.compile("^([A-H])(?:(?:[.、:)])\\s*.*|\\s+.*)?$",Pattern.CASE_INSENSITIVE);
    private static Exception reject(){return new Exception("OCR 选项位置与原页面不一致，未执行自动填写。请完整显示一道题后重新识别。");}
    public static void verify(List<QuestionParser.Line> cropOcrLines,List<Box> screenNativeRows,Box screenCrop,Box screenViewport) throws Exception {
        if(cropOcrLines==null||screenNativeRows==null||screenNativeRows.size()<2||screenNativeRows.size()>8||screenCrop==null||screenViewport==null||!screenViewport.contains(screenCrop))throw reject();
        for(int i=0;i<screenNativeRows.size();i++){Box row=screenNativeRows.get(i);if(row==null||!screenCrop.contains(row)||!screenViewport.contains(row))throw reject();for(int j=0;j<i;j++)if(row.overlaps(screenNativeRows.get(j)))throw reject();}
        boolean[] seen=new boolean[screenNativeRows.size()];
        for(QuestionParser.Line line:cropOcrLines){
            if(line==null)throw reject();if(line.editable||line.text.trim().isEmpty())continue;
            if(line.left<0||line.top<0||line.right<=line.left||line.bottom<=line.top||line.right>screenCrop.width()||line.bottom>screenCrop.height())throw reject();
            String value=Normalizer.normalize(line.text.trim(),Normalizer.Form.NFKC);Matcher marker=LETTER.matcher(value);if(!marker.matches())continue;
            int left=screenCrop.left+line.left,top=screenCrop.top+line.top,bottom=screenCrop.top+line.bottom;double centerY=(top+(double)bottom)/2;
            int located=-1;boolean inAnyGutter=false;
            for(int i=0;i<screenNativeRows.size();i++){Box row=screenNativeRows.get(i);if(!row.gutter(left))continue;inAnyGutter=true;if(centerY>=row.top&&centerY<row.bottom){if(located!=-1)throw reject();located=i;}}
            // A phrase such as "A protein" in an option body is not its option letter.
            if(!inAnyGutter)continue;
            if(located<0)throw reject();Box row=screenNativeRows.get(located);if(top<row.top||bottom>row.bottom)throw reject();
            int expected=Character.toUpperCase(marker.group(1).charAt(0))-'A';if(expected!=located||expected>=seen.length||seen[expected])throw reject();seen[expected]=true;
        }
        for(boolean present:seen)if(!present)throw reject();
    }
    // Use the two native body areas, excluding the selectable letters. Extra or
    // conflicting text must not turn an arbitrary two-option question into a judgment.
    static boolean oppositeTruthRows(List<QuestionParser.Line> lines, List<Box> bodies) {
        if (bodies.size() != 2 || bodies.get(0).bottom > bodies.get(1).top) return false;
        Boolean[] values = new Boolean[2];
        for (int i = 0; i < 2; i++) {
            Box body = bodies.get(i);
            for (QuestionParser.Line line : lines) {
                Box text = new Box(line.left, line.top, line.right, line.bottom);
                if (!body.overlaps(text) || line.text.isEmpty()) continue;
                if (!body.contains(text) || line.editable || values[i] != null) return false;
                values[i] = Question.truthValue(line.text);
                if (values[i] == null) return false;
            }
        }
        return values[0] != null && values[1] != null && !values[0].equals(values[1]);
    }

    static QuestionParser.Line numberedHeading(List<QuestionParser.Line> lines, String position, Box viewport) {
        SequentialGuard.Position counter = SequentialGuard.parsePosition(position);
        if (counter == null) return null;
        Pattern number = Pattern.compile("^(?:第\\s*)?" + counter.index + "\\s*(?:[.,、。·:)]|题).*");
        QuestionParser.Line found = null;
        for (QuestionParser.Line line : lines) {
            if (line.editable || line.top < viewport.top || line.left < viewport.left
                    || line.left > viewport.left + viewport.width() / 5
                    || line.bottom > viewport.top + viewport.width() / 5 || line.text.length() > 18) continue;
            String text = Normalizer.normalize(line.text, Normalizer.Form.NFKC);
            if (!number.matcher(text).matches()) continue;
            if (found != null) return null;
            found = line;
        }
        return found;
    }
    private OcrGeometry(){}
}
