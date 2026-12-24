package cn.local.studyhelper;

import android.graphics.*;
import android.view.accessibility.AccessibilityNodeInfo;
import com.google.mlkit.vision.text.Text;
import java.util.*;

public final class ScreenReader {
    public static final String PACKAGE="com.chaoxing.mobile";
    public static final class IncompleteQuestion extends Exception {IncompleteQuestion(){super("题目或选项未完整显示。请滚动到一道完整题目，再点识题；此次未请求模型或填答。");}}
    public static final class NoNativeQuestionText extends Exception {
        NoNativeQuestionText(Exception cause) {
            super(cause == null ? "学习通未提供可解析的题型和题目文字。" : cause.getMessage(), cause);
        }
    }
    private static String captureDetail="none";
    public static String captureDetail(){return captureDetail;}
    /** Explicit local debugging only; no automatic collection or credential-window traversal. */
    public static List<String> nativeTree(AccessibilityNodeInfo root){List<String> out=new ArrayList<>();if(root!=null&&PACKAGE.contentEquals(root.getPackageName()==null?"":root.getPackageName()))tree(root,out,0,new int[]{400});return out;}
    private static void tree(AccessibilityNodeInfo node,List<String> out,int depth,int[] budget){if(depth>35||--budget[0]<0||node.isPassword())return;Rect r=new Rect();node.getBoundsInScreen(r);String text=Question.clean(node.getText()==null?"":node.getText().toString()),desc=Question.clean(node.getContentDescription()==null?"":node.getContentDescription().toString());out.add("d="+depth+" pkg="+node.getPackageName()+" class="+node.getClassName()+" children="+node.getChildCount()+" visible="+node.isVisibleToUser()+" editable="+node.isEditable()+" hint="+node.isShowingHintText()+" bounds="+r.toShortString()+" text="+(text.length()>180?text.substring(0,180)+"…":text)+" desc="+(desc.length()>180?desc.substring(0,180)+"…":desc));for(int i=0;i<node.getChildCount();i++){AccessibilityNodeInfo child=node.getChild(i);if(child!=null)tree(child,out,depth+1,budget);}}
    public static final class Frame {
        public final Question question,sourceQuestion;public final List<AccessibilityNodeInfo> nodes;public final List<QuestionParser.Line> lines;
        private final OcrRows ocrRows;private final List<AccessibilityNodeInfo> visualOptions;
        Frame(Question q,List<AccessibilityNodeInfo> nodes,List<QuestionParser.Line> lines){this(q,q,nodes,lines);}
        Frame(Question q,Question source,List<AccessibilityNodeInfo> nodes,List<QuestionParser.Line> lines){this(q,source,nodes,lines,null);}
        private Frame(Question q,Question source,List<AccessibilityNodeInfo> nodes,List<QuestionParser.Line> lines,OcrRows rows){this(q,source,nodes,lines,rows,Collections.emptyList());}
        private Frame(Question q,Question source,List<AccessibilityNodeInfo> nodes,List<QuestionParser.Line> lines,OcrRows rows,List<AccessibilityNodeInfo> targets){question=q;sourceQuestion=source;this.nodes=nodes;this.lines=lines;ocrRows=rows;visualOptions=Collections.unmodifiableList(new ArrayList<>(targets));}
        public Frame decoded(Question q){return new Frame(q,sourceQuestion,nodes,lines,ocrRows,visualOptions);}
        Rect optionMarker(int index,AccessibilityNodeInfo liveRow) {
            Rect bounds = new Rect();
            if (ocrRows != null) {
                ocrRows.letters.get(index).getBoundsInScreen(bounds);
                return bounds;
            }
            if (visualOptions.isEmpty() && liveRow==null) return null;
            AccessibilityNodeInfo row = visualOptions.isEmpty()?liveRow:visualOptions.get(index);
            String expected = String.valueOf((char) ('A' + index));
            for (AccessibilityNodeInfo node : nodes) {
                if (expected.equals(optionLabel(node)) && (row.equals(node) || nativeAncestor(row, node))) {
                    node.getBoundsInScreen(bounds);
                    return bounds;
                }
            }
            return null;
        }
        public boolean ocrMapped(){return ocrRows!=null;}
    }
    public static final class Entry {public final Question question;public final AccessibilityNodeInfo group;final Frame frame;Entry(Frame f,AccessibilityNodeInfo n){question=f.question;group=n;frame=f;}}
    public static final class Page {
        public final List<Entry> entries;public final int skipped,headingCount;public final String fingerprint;final Exception failure;
        Page(List<Entry> entries,int skipped,int headingCount,Exception failure) throws Exception {this.entries=Collections.unmodifiableList(entries);this.skipped=skipped;this.headingCount=headingCount;this.failure=failure;List<String> ids=new ArrayList<>();for(Entry entry:entries)ids.add(entry.question.snapshot());fingerprint=Question.digest(String.join("|",ids)+"/"+skipped);}
        public Entry target(String snapshot) throws Exception {Entry match=null;for(Entry e:entries)if(e.question.snapshot().equals(snapshot)){if(match!=null)throw new Exception("存在重复题目，未自动定位。");match=e;}if(match==null)throw new Exception("当前页面找不到待填写题目，已停止本题。");return match;}
    }
    public static boolean answered(Entry entry){for(AccessibilityNodeInfo node:entry.frame.nodes){if(node.isCheckable()&&node.isChecked())return true;if(node.isSelected()&&optionLabel(node)!=null)return true;if(node.isEditable()&&!inputValue(node).isEmpty()&&!QuestionParser.inputPrompt(inputValue(node)))return true;}return false;}
    private static boolean heading(AccessibilityNodeInfo node){return QuestionParser.isHeading(nodeText(node));}
    private static void allNodes(AccessibilityNodeInfo node,List<AccessibilityNodeInfo> nodes,int[] budget,int depth) throws Exception {
        if(depth>50||--budget[0]<0)throw new Exception("页面过大，批量读取已停止，请分段处理。");if(node.isPassword()||!PACKAGE.contentEquals(node.getPackageName()==null?"":node.getPackageName()))return;nodes.add(node);for(int i=0;i<node.getChildCount();i++){AccessibilityNodeInfo child=node.getChild(i);if(child!=null)allNodes(child,nodes,budget,depth+1);}
    }
    private static Frame logicalFrame(AccessibilityNodeInfo group) throws Exception {
        List<AccessibilityNodeInfo> nodes=new ArrayList<>();allNodes(group,nodes,new int[]{700},0);List<QuestionParser.Line> lines=new ArrayList<>();int y=0;
        Set<AccessibilityNodeInfo> consumed=new HashSet<>();
        for(AccessibilityNodeInfo node:nodes){
            if(consumed.contains(node))continue;
            String text=nodeText(node);
            if(text.isEmpty()&&!node.isEditable())continue;
            if(QuestionParser.optionLetter(text)!=null&&QuestionParser.optionBody(text).isEmpty()){
                String body=inlineBody(node,consumed);
                if(body!=null)text=QuestionParser.optionLetter(text)+". "+body;
            }
            lines.add(new QuestionParser.Line(text,0,y,1000,y+40,node.isEditable()));y+=50;
        }
        Question question=QuestionParser.parse(lines);List<String> marks=new ArrayList<>();labels(group,marks,new int[]{700},0);
        if(question.choice()&&!marks.isEmpty()){if(marks.size()!=question.options.size())throw new IncompleteQuestion();for(int i=0;i<marks.size();i++)if(!marks.get(i).equals(String.valueOf((char)('A'+i))))throw new IncompleteQuestion();}
        if(question.choice()&&marks.isEmpty()&&!"判断题".equals(question.type))throw new IncompleteQuestion();
        return new Frame(question,nodes,lines);
    }
    public static Page page(AccessibilityNodeInfo root) throws Exception {
        if(root==null||!PACKAGE.contentEquals(root.getPackageName()==null?"":root.getPackageName()))throw new Exception("请在学习通打开整卷预览或多题页面。");
        List<AccessibilityNodeInfo> nodes=new ArrayList<>();allNodes(root,nodes,new int[]{12000},0);
        return readPage(nodes);
    }
    private static Page readPage(List<AccessibilityNodeInfo> headingCandidates) throws Exception {
        List<Entry> entries=new ArrayList<>();Set<AccessibilityNodeInfo> considered=new HashSet<>();int skipped=0,headings=0;Exception failure=null;
        for(AccessibilityNodeInfo h:headingCandidates){if(!heading(h))continue;if(++headings>200)throw new Exception("当前页面超过200道题，请分段处理。");boolean found=false;AccessibilityNodeInfo candidate=h;
            for(int depth=0;depth<7&&candidate!=null;depth++,candidate=candidate.getParent()){if(!considered.add(candidate))continue;try{Frame f=logicalFrame(candidate);entries.add(new Entry(f,candidate));found=true;break;}catch(Exception unsupported){String detail=unsupported.getMessage();if(detail!=null&&detail.length()<=300)failure=unsupported;}}
            if(!found)skipped++;
        }
        Map<String,Integer> occurrences=new HashMap<>();for(Entry e:entries)occurrences.merge(e.question.snapshot(),1,Integer::sum);List<Entry> unique=new ArrayList<>();for(Entry e:entries)if(occurrences.get(e.question.snapshot())==1)unique.add(e);else skipped++;
        return new Page(unique,skipped,headings,failure);
    }
    // A horizontal pager can publish its adjacent pages. Vertically off-screen rows can still belong
    // to the current question, so only exclude nodes with bounds definitively outside its column.
    static boolean outsideQuestionColumn(int left,int right,int width){return left<right&&(right<=0||left>=width);}
    private static boolean outsideQuestionColumn(AccessibilityNodeInfo node,int width){
        Rect bounds=new Rect();node.getBoundsInScreen(bounds);
        return outsideQuestionColumn(bounds.left,bounds.right,width);
    }
    private static List<AccessibilityNodeInfo> singleHeadings(List<AccessibilityNodeInfo> nodes,int width){
        List<AccessibilityNodeInfo> headings=new ArrayList<>();
        for(AccessibilityNodeInfo node:nodes){
            if(!heading(node)||outsideQuestionColumn(node,width))continue;
            String text=nodeText(node);
            for(int i=headings.size()-1;i>=0;i--){
                AccessibilityNodeInfo previous=headings.get(i);
                if(text.equals(nodeText(previous))&&nativeAncestor(previous,node))headings.remove(i);
            }
            headings.add(node);
        }
        return headings;
    }
    /** Native single-question flow only: logical content may extend beyond the current viewport. */
    public static Frame singleFrame(AccessibilityNodeInfo root,Question expectedOrNull,int width,int height) throws Exception {
        if(expectedOrNull!=null&&expectedOrNull.visual()){Frame live=visualTarget(root,expectedOrNull.type,width,height).frame;if(!expectedOrNull.snapshot().equals(live.sourceQuestion.snapshot()))throw new Exception("图片或填写目标已变化，已停止填写。");return live;}
        if(width<=0||height<=0)throw new Exception("屏幕尺寸无法确认，请重新打开题目。");
        if(root==null||!PACKAGE.contentEquals(root.getPackageName()==null?"":root.getPackageName()))throw new Exception("请先打开学习通的一道完整题目。");
        List<AccessibilityNodeInfo> nodes=new ArrayList<>();allNodes(root,nodes,new int[]{12000},0);
        List<AccessibilityNodeInfo> headings=singleHeadings(nodes,width);
        if(headings.size()>1)throw new Exception("当前不是唯一完整的单题页面，请切到正式单题答题页后重试。");
        boolean hasImage=false;
        for(AccessibilityNodeInfo node:nodes){
            if(outsideQuestionColumn(node,width))continue;
            if(nodeText(node).matches("^(我的答案|正确答案|参考答案|答案解析).*"))throw new Exception("这是答案或解析页面，未执行自动填答。");
            if(questionImage(node))hasImage=true;
        }
        if(hasImage&&headings.size()==1){
            Frame picture=visualTarget(root,QuestionParser.headingType(nodeText(headings.get(0))),width,height).frame;
            if(expectedOrNull!=null&&!expectedOrNull.snapshot().equals(picture.sourceQuestion.snapshot()))throw new Exception("图片或填写目标已变化，已停止填写。");
            return picture;
        }
        Page current=readPage(headings);
        if (current.entries.isEmpty()) {
            // A single heading can be readable while WebView omits or misorders the question text.
            Exception failure = current.failure;
            if (current.headingCount == 0 || failure instanceof QuestionParser.IncompleteText
                    || failure instanceof IncompleteQuestion) {
                if (expectedOrNull != null) return bindOcr(root, expectedOrNull, width, height);
                throw new NoNativeQuestionText(failure);
            }
            if (failure != null) throw failure;
        }
        if(current.entries.size()!=1||current.skipped!=0)throw new Exception("当前不是唯一完整的单题页面，请切到正式单题答题页后重试。");
        Entry entry=current.entries.get(0);if(entry.group.getWindowId()!=root.getWindowId())throw new Exception("题目窗口已变化，未执行填写。");
        Frame frame=entry.frame;Question question=frame.sourceQuestion;if(expectedOrNull!=null&&!expectedOrNull.snapshot().equals(question.snapshot()))throw new Exception("题目或选项已变化，已停止当前题目。");
        if(question.choice()){
            List<String> marks=new ArrayList<>();labels(entry.group,marks,new int[]{700},0);
            if(marks.isEmpty()){if(!"判断题".equals(question.type)||question.options.size()!=2)throw new IncompleteQuestion();}
            else{if(marks.size()!=question.options.size())throw new IncompleteQuestion();for(int i=0;i<marks.size();i++)if(!marks.get(i).equals(String.valueOf((char)('A'+i))))throw new IncompleteQuestion();}
            if(question.repeatedOptions())return bindLabeledRows(frame,root.getWindowId());
        }
        return frame;
    }
    // Equal text in two choices is not a unique target. Rebuild exact ordered row
    // bindings on each fresh read and reuse the existing label-checked click path.
    private static Frame bindLabeledRows(Frame frame,int windowId) throws Exception {
        Question q=frame.sourceQuestion;
        List<AccessibilityNodeInfo> targets=new ArrayList<>();
        int bottom=-1;
        for(AccessibilityNodeInfo marker:frame.nodes){
            if(optionLabel(marker)==null)continue;
            AccessibilityNodeInfo row=marker.getParent();
            if(row==null||row.getWindowId()!=windowId||!frame.nodes.contains(row)
                    ||!row.isEnabled()||row.getChildCount()!=2||!marker.equals(row.getChild(0))
                    ||targets.contains(row))throw new IncompleteQuestion();
            AccessibilityNodeInfo body=row.getChild(1);
            if(body==null||body.isEditable()||body.getWindowId()!=windowId||!frame.nodes.contains(body))throw new IncompleteQuestion();
            String text=body.getChildCount()==0?nodeText(body):inlineBody(marker,null);
            Rect box=new Rect(),letter=new Rect(),value=new Rect();
            row.getBoundsInScreen(box);marker.getBoundsInScreen(letter);body.getBoundsInScreen(value);
            if(letter.isEmpty()||value.isEmpty()||!box.contains(letter)||!box.contains(value)
                    ||box.top<bottom||letter.right>value.left||letter.top>=value.bottom||value.top>=letter.bottom
                    ||!q.matchesLabeledRow(targets.size(),nodeText(marker),text))throw new IncompleteQuestion();
            targets.add(row);bottom=box.bottom;
        }
        if(targets.size()!=q.options.size())throw new IncompleteQuestion();
        return new Frame(frame.question,q,frame.nodes,frame.lines,null,targets);
    }
    private static boolean insideWeb(AccessibilityNodeInfo node){for(AccessibilityNodeInfo n=node;n!=null;n=n.getParent()){String type=String.valueOf(n.getClassName());if(type.contains("WebView")||type.toLowerCase(Locale.ROOT).contains("webview"))return true;}return false;}
    private static boolean editorControl(String text){return nextLabel(text)||text.matches("^(?:请输入答案|请输入你的答案|请输入您的答案|点击输入答案|上传附件|拍照按钮|录音按钮|提交|保存|上一题|已经是最后一题了[。！]?|下一步)$");}
    /** OCR can supply missing text, but the native stem, option order and editor identities must agree. */
    public static Frame bindOcr(AccessibilityNodeInfo root,Question decoded,int width,int height) throws Exception {
        if(root==null||decoded==null||!PACKAGE.contentEquals(root.getPackageName()==null?"":root.getPackageName()))throw new Exception("请回到原学习通题目后重试。");
        List<AccessibilityNodeInfo> all=new ArrayList<>();allNodes(root,all,new int[]{12000},0);List<AccessibilityNodeInfo> titles=new ArrayList<>();
        for(AccessibilityNodeInfo n:all){if(!n.isEditable()&&n.isVisibleToUser()&&!outsideQuestionColumn(n,width)&&insideWeb(n)&&decoded.title.equals(nodeText(n)))titles.add(n);}
        List<AccessibilityNodeInfo> headings = singleHeadings(all, width);
        if (headings.size() > 1 || titles.size() != 1)
            throw new Exception("OCR 题干无法与唯一原生题目对应，已保留答案供核对。");
        if (headings.size() == 1 && !decoded.type.equals(QuestionParser.headingType(nodeText(headings.get(0)))))
            throw new Exception("OCR 题型与学习通页面不一致，需人工核对。");
        Rect screen=new Rect(0,0,width,height);AccessibilityNodeInfo candidate=titles.get(0);
        for(int depth=0;depth<12&&candidate!=null;depth++,candidate=candidate.getParent()){
            if(!insideWeb(candidate))break;List<AccessibilityNodeInfo> nodes=new ArrayList<>();try{allNodes(candidate,nodes,new int[]{700},0);}catch(Exception tooLarge){continue;}
            List<AccessibilityNodeInfo> editors=new ArrayList<>();boolean unexplained=false;
            for(AccessibilityNodeInfo n:nodes){if(n.isEditable()){editors.add(n);continue;}String text=nodeText(n);if(text.isEmpty()||text.equals(decoded.title)||heading(n)||visualMetadata(text)||QuestionParser.optionLetter(text)!=null||decoded.options.contains(QuestionParser.optionBody(text)))continue;unexplained=true;}
            if(unexplained)continue;
            if(decoded.choice()){
                if(!editors.isEmpty()||decoded.options.size()<2||new HashSet<>(decoded.options).size()!=decoded.options.size())continue;
                List<String> marks=new ArrayList<>();labels(candidate,marks,new int[]{700},0);if(marks.size()!=decoded.options.size())continue;boolean ordered=true;for(int i=0;i<marks.size();i++)ordered&=marks.get(i).equals(String.valueOf((char)('A'+i)));if(!ordered)continue;
                Frame frame=new Frame(decoded,nodes,Collections.emptyList());try{for(int i=0;i<decoded.options.size();i++)rawOption(frame,i);return frame;}catch(Exception unavailable){continue;}
            }
            if(editors.isEmpty()||editors.size()>20||!"填空题".equals(decoded.type)&&editors.size()!=1)continue;
            boolean valid=true;for(AccessibilityNodeInfo input:editors){Rect bounds=new Rect();input.getBoundsInScreen(bounds);valid&=input.getWindowId()==root.getWindowId()&&input.isVisibleToUser()&&input.isEnabled()&&!bounds.isEmpty()&&screen.contains(bounds);}
            if(!valid)continue;Question nativeQuestion=new Question(decoded.title,decoded.type,Collections.emptyList(),"填空题".equals(decoded.type)?editors.size():0);return new Frame(nativeQuestion,nodes,Collections.emptyList());
        }
        throw new Exception("OCR 结果已保留，但原生选项或输入框未能唯一对应，未执行自动填写。");
    }
    public static String inputValue(AccessibilityNodeInfo node){if(node==null||node.isShowingHintText())return "";return Question.clean(node.getText()==null?"":node.getText().toString());}
    static boolean recoverJudgment(AccessibilityNodeInfo root, List<QuestionParser.Line> lines,
            String position, Rect viewport) throws Exception {
        QuestionParser.Line header = OcrGeometry.numberedHeading(lines, position,
                new OcrGeometry.Box(viewport.left, viewport.top, viewport.right, viewport.bottom));
        if (header == null) return false;
        List<AccessibilityNodeInfo> nodes = new ArrayList<>();
        allNodes(root, nodes, new int[]{12000}, 0);
        List<OcrGeometry.Box> bodies = new ArrayList<>();
        for (AccessibilityNodeInfo node : nodes) {
            if (!insideWeb(node) || !node.isVisibleToUser() || !nodeText(node).matches("[A-HＡ-Ｈ]")) continue;
            if (bodies.size() >= 2 || !String.valueOf((char) ('A' + bodies.size())).equals(optionLabel(node)))
                return false;
            AccessibilityNodeInfo row = node.getParent();
            if (row == null || !row.isVisibleToUser() || !row.isEnabled()) return false;
            Rect marker = new Rect(), bounds = new Rect();
            node.getBoundsInScreen(marker);
            row.getBoundsInScreen(bounds);
            if (!viewport.contains(bounds) || !bounds.contains(marker) || bounds.top <= header.bottom
                    || bounds.right - marker.right < marker.width()) return false;
            bodies.add(new OcrGeometry.Box(marker.right, bounds.top, bounds.right, bounds.bottom));
        }
        if (!OcrGeometry.oppositeTruthRows(lines, bodies)) return false;
        int index = lines.indexOf(header);
        lines.set(index, new QuestionParser.Line("判断题", header.left, header.top, header.right, header.bottom, false));
        return true;
    }

    /** Local OCR can supply option bodies hidden by WebView. Native letters and complete row geometry anchor them. */
    private static final class OcrRows {
        final List<AccessibilityNodeInfo> nodes,rows,letters;final List<Rect> bounds;final String stem,signature,type;final int window;
        OcrRows(List<AccessibilityNodeInfo> nodes,List<AccessibilityNodeInfo> rows,List<AccessibilityNodeInfo> letters,List<Rect> bounds,String stem,String signature,String type,int window){this.nodes=nodes;this.rows=rows;this.letters=letters;this.bounds=bounds;this.stem=stem;this.signature=signature;this.type=type;this.window=window;}
    }
    private static String compact(String text){return Question.clean(text).replaceAll("\\s+","");}
    private static OcrRows ocrRows(AccessibilityNodeInfo root,int width,int height) throws Exception {
        if(root==null||width<=0||height<=0||!PACKAGE.contentEquals(root.getPackageName()==null?"":root.getPackageName()))throw new IncompleteQuestion();
        List<AccessibilityNodeInfo> all = new ArrayList<>();
        allNodes(root, all, new int[]{12000}, 0);
        List<AccessibilityNodeInfo> headings = singleHeadings(all, width);
        if (headings.size() > 1) throw new IncompleteQuestion();
        String type = headings.isEmpty() ? null : QuestionParser.headingType(nodeText(headings.get(0)));
        List<AccessibilityNodeInfo> letters = new ArrayList<>();
        for (AccessibilityNodeInfo node : all) {
            if (!outsideQuestionColumn(node, width) && insideWeb(node) && !node.isEditable()
                    && nodeText(node).matches("^[A-HＡ-Ｈ][.．、:：)）]?$") && optionLabel(node)!=null) letters.add(node);
        }
        if(letters.size()<2||letters.size()>8)throw new IncompleteQuestion();Rect viewport=contentViewport(root,width,height);List<AccessibilityNodeInfo> rows=new ArrayList<>();List<Rect> bounds=new ArrayList<>();
        for(int i=0;i<letters.size();i++){
            AccessibilityNodeInfo letter=letters.get(i),row=letter.getParent();if(!String.valueOf((char)('A'+i)).equals(optionLabel(letter))||row==null||!insideWeb(row))throw new IncompleteQuestion();
            List<String> marks=new ArrayList<>();labels(row,marks,new int[]{300},0);Rect b=new Rect(),l=new Rect();row.getBoundsInScreen(b);letter.getBoundsInScreen(l);
            if(marks.size()!=1||!row.isVisibleToUser()||!row.isEnabled()||!letter.isVisibleToUser()||!letter.isEnabled()||row.getWindowId()!=root.getWindowId()||b.isEmpty()||!viewport.contains(b)||!b.contains(l)||b.width()<l.width()*2||i>0&&bounds.get(i-1).bottom>b.top)throw new IncompleteQuestion();rows.add(row);bounds.add(b);
        }
        AccessibilityNodeInfo group=rows.get(0);for(int depth=0;group!=null&&depth<12&&insideWeb(group);depth++,group=group.getParent()){
            List<AccessibilityNodeInfo> nodes=new ArrayList<>();allNodes(group,nodes,new int[]{700},0);if(!nodes.containsAll(rows))continue;List<String> parts=new ArrayList<>();StringBuilder proof=new StringBuilder();boolean invalid=false;
            for(AccessibilityNodeInfo n:nodes){Rect b=new Rect();n.getBoundsInScreen(b);String t=nodeText(n);proof.append(n.getClassName()).append('|').append(b.toShortString()).append('|').append(t).append('\n');
                if(n.isEditable()||n.isPassword()||questionImage(n)){invalid=true;break;}if(t.isEmpty()||heading(n)||visualMetadata(t)||optionLabel(n)!=null)continue;
                if(t.matches("^(?:我的答案|正确答案|参考答案|答案解析).*")){invalid=true;break;}
                if(b.bottom<=bounds.get(0).top&&n.isVisibleToUser()&&viewport.contains(b)){if(parts.isEmpty()||!parts.get(parts.size()-1).equals(t))parts.add(t);}
                else {boolean inRow=false;for(Rect row:bounds)if(row.contains(b))inRow=true;if(!inRow)invalid=true;}
            }
            if(!invalid&&!parts.isEmpty())return new OcrRows(nodes,rows,letters,bounds,Question.clean(String.join(" ",parts)),Question.digest(proof.toString()),type,root.getWindowId());
        }throw new IncompleteQuestion();
    }
    // Keep option markers and text in separate OCR segments. The native row anchors
    // already provide each letter, including a selected letter inside a blue circle.
    static android.graphics.Bitmap isolateOptionBodies(android.graphics.Bitmap image, AccessibilityNodeInfo root) {
        OcrRows rows;
        try { rows = ocrRows(root, image.getWidth(), image.getHeight()); }
        catch (Exception unavailable) { return image; }
        android.graphics.Bitmap copy = image.copy(android.graphics.Bitmap.Config.ARGB_8888, true);
        android.graphics.Canvas canvas = new android.graphics.Canvas(copy);
        android.graphics.Paint blank = new android.graphics.Paint();
        blank.setColor(android.graphics.Color.WHITE);
        for (AccessibilityNodeInfo letter : rows.letters) {
            Rect bounds = new Rect();
            letter.getBoundsInScreen(bounds);
            canvas.drawRect(bounds, blank);
        }
        return copy;
    }
    public static Frame bindOcrRows(AccessibilityNodeInfo root,List<QuestionParser.Line> lines,int width,int height) throws Exception {
        OcrRows nativeRows=ocrRows(root,width,height);int first=nativeRows.bounds.get(0).top,last=nativeRows.bounds.get(nativeRows.bounds.size()-1).bottom;List<QuestionParser.Line> stemLines=new ArrayList<>();List<List<QuestionParser.Line>> bodies=new ArrayList<>();for(Rect ignored:nativeRows.bounds)bodies.add(new ArrayList<>());int headers=0;String type=null;Rect viewport=contentViewport(root,width,height);
        for(QuestionParser.Line line:lines){if(line.editable||line.text.trim().isEmpty())continue;int center=(line.top+line.bottom)/2;String heading=QuestionParser.headingType(line.text);if(heading!=null){headers++;type=heading;if(center>=first)throw new IncompleteQuestion();}
            if(center<first){if(line.top>=viewport.top&&line.bottom<=first)stemLines.add(line);continue;}if(center>=last)continue;
            int index=-1;for(int i=0;i<nativeRows.bounds.size();i++){Rect row=nativeRows.bounds.get(i);if(center>=row.top&&center<row.bottom){if(index!=-1)throw new IncompleteQuestion();index=i;}}
            if(index<0)throw new IncompleteQuestion();Rect row=nativeRows.bounds.get(index),label=new Rect();nativeRows.letters.get(index).getBoundsInScreen(label);if(line.top<row.top||line.bottom>row.bottom||line.right>row.right||line.left<row.left-label.width()/4)throw new IncompleteQuestion();if(line.right<=label.right+4)continue;
            String body=line.text;if(line.left<label.right){String expected=String.valueOf((char)('A'+index));String normalized=java.text.Normalizer.normalize(body,java.text.Normalizer.Form.NFKC).trim().replaceFirst("^[(]","");if(!normalized.startsWith(expected))throw new IncompleteQuestion();body=normalized.substring(1).replaceFirst("^[.．、:：)）]*\\s*","");}
            if(!body.trim().isEmpty())bodies.get(index).add(new QuestionParser.Line(body,line.left,line.top,line.right,line.bottom,false));
        }
        if (headers != 1 || !Arrays.asList("单选题","多选题","判断题").contains(type)) throw new IncompleteQuestion();
        if ("判断题".equals(type) && nativeRows.rows.size() != 2) throw new IncompleteQuestion();
        if (nativeRows.type != null && !nativeRows.type.equals(type))
            throw new Exception("OCR 题型与学习通页面不一致，需人工核对。");
        List<String> options=new ArrayList<>();
        for(int i=0;i<bodies.size();i++){List<QuestionParser.Line> body=bodies.get(i);body.sort(Comparator.comparingInt((QuestionParser.Line l)->l.top).thenComparingInt(l->l.left));List<String> parts=new ArrayList<>();for(QuestionParser.Line l:body)parts.add(l.text);String option=Question.clean(String.join(" ",parts));if(option.isEmpty())throw new IncompleteQuestion();options.add(option);
            List<AccessibilityNodeInfo> contents=new ArrayList<>();allNodes(nativeRows.rows.get(i),contents,new int[]{300},0);for(AccessibilityNodeInfo n:contents){String t=nodeText(n);if(!t.isEmpty()&&optionLabel(n)==null&&!compact(option).contains(compact(t)))throw new IncompleteQuestion();}
        }
        if(new HashSet<>(options).size()!=options.size())throw new IncompleteQuestion();List<QuestionParser.Line> rebuilt=new ArrayList<>(stemLines);for(int i=0;i<options.size();i++){Rect r=nativeRows.bounds.get(i);rebuilt.add(new QuestionParser.Line((char)('A'+i)+". "+options.get(i),r.left,r.top,r.right,r.bottom,false));}Question decoded=QuestionParser.parse(rebuilt,false);
        if(!compact(decoded.title).equals(compact(nativeRows.stem))&&!OcrBinding.sameEnglishStem(nativeRows.stem,decoded.title)&&!OcrBinding.matchesPrintedChineseStem(nativeRows.stem,android.icu.text.Transliterator.getInstance("Traditional-Simplified").transliterate(decoded.title.replaceFirst("^[|丨]","")))&&!stemBlocksCovered(nativeRows,stemLines))throw new Exception("OCR 题干与原生分段文字不一致，请完整显示题目后重试。");Question q=new Question(nativeRows.stem,decoded.type,decoded.options,0);return new Frame(q,q,nativeRows.nodes,lines,nativeRows);
    }
    // A stable native stem is authoritative even when OCR misreads a medical name.
    // Require screenshot text at both ends of each visible native stem block.
    private static boolean stemBlocksCovered(OcrRows source, List<QuestionParser.Line> lines) {
        List<String> parts = new ArrayList<>();
        int firstRow = source.bounds.get(0).top;
        for (AccessibilityNodeInfo node : source.nodes) {
            String text = nodeText(node);
            Rect bounds = new Rect();
            node.getBoundsInScreen(bounds);
            if (text.isEmpty() || heading(node) || visualMetadata(text) || optionLabel(node) != null
                    || !node.isVisibleToUser() || bounds.isEmpty() || bounds.bottom > firstRow) continue;
            int top = bounds.bottom, bottom = bounds.top;
            for (QuestionParser.Line line : lines) {
                int x = (line.left + line.right) / 2, y = (line.top + line.bottom) / 2;
                if (line.editable || !bounds.contains(x, y) || QuestionParser.isHeading(line.text)) continue;
                top = Math.min(top, line.top);
                bottom = Math.max(bottom, line.bottom);
            }
            if (bottom <= top || top > bounds.top + bounds.height() * 0.25
                    || bottom < bounds.bottom - bounds.height() * 0.25) return false;
            if (parts.isEmpty() || !parts.get(parts.size()-1).equals(text)) parts.add(text);
        }
        return !parts.isEmpty() && compact(String.join(" ", parts)).equals(compact(source.stem));
    }
    public static Frame refreshOcrRows(AccessibilityNodeInfo root,Frame previous,int width,int height) throws Exception {
        if(previous==null||previous.ocrRows==null)throw new IncompleteQuestion();OcrRows now=ocrRows(root,width,height);if(previous.ocrRows.window!=now.window||!Objects.equals(previous.ocrRows.type,now.type)||!previous.ocrRows.signature.equals(now.signature))throw new Exception("OCR 对应的题干、选项或位置已变化，请重新识题。");return new Frame(previous.question,previous.sourceQuestion,now.nodes,previous.lines,now);
    }
    public static final class VisualTarget {
        public final Frame frame;public final Rect crop;public final int windowId;public final List<Rect> imageBounds;public final Rect headingProof;
        final int renderedBodyCount;
        VisualTarget(Frame frame,Rect crop,int windowId,List<Rect> images){this(frame,crop,windowId,images,null,0);}
        VisualTarget(Frame frame,Rect crop,int windowId,List<Rect> images,Rect proof,int renderedBodyCount){this.renderedBodyCount=renderedBodyCount;this.frame=frame;this.crop=new Rect(crop);this.windowId=windowId;headingProof=proof==null?null:new Rect(proof);List<Rect> copy=new ArrayList<>();for(Rect image:images)copy.add(new Rect(image));imageBounds=Collections.unmodifiableList(copy);}
        public void verifyIdentity(VisualTarget now) throws Exception {if(now==null||windowId!=now.windowId||!frame.sourceQuestion.snapshot().equals(now.frame.sourceQuestion.snapshot())||imageBounds.size()!=now.imageBounds.size())throw new Exception("图片题身份已变化，请重新识题。");}
        public void verify(VisualTarget now) throws Exception {verifyIdentity(now);if(!crop.equals(now.crop))throw new Exception("裁图期间题目或位置已变化，请重新识题。");for(int i=0;i<imageBounds.size();i++)if(!imageBounds.get(i).equals(now.imageBounds.get(i)))throw new Exception("裁图期间公式图片位置已变化，请重新识题。");}
    }
    static boolean uiControlText(String value){
        String text=Question.clean(value);
        return text.matches("^(?:标记|取消标记|收藏|取消收藏|题目纠错|纠错|上一题|下一题|答题卡|提交|交卷|返回|关闭|语音播报|朗读|播放)$");
    }
    static boolean isSmallUiIconBounds(int left,int top,int right,int bottom){
        int w=right-left,h=bottom-top;
        return w>0&&h>0&&w<=160&&h<=160;
    }
    private static boolean uiControlImage(AccessibilityNodeInfo n){
        String own=nodeText(n);
        String resource=VisualResource.identity(own);
        if(resource!=null&&(resource.startsWith("formula:")||resource.startsWith("https://")))return false;
        if(uiControlText(own))return true;
        AccessibilityNodeInfo parent=n.getParent();
        for(int depth=0;depth<2&&parent!=null&&insideWeb(parent);depth++,parent=parent.getParent()){
            List<AccessibilityNodeInfo> group=new ArrayList<>();
            try{allNodes(parent,group,new int[]{10},0);}catch(Exception tooLarge){continue;}
            if(group.size()>8)continue;
            boolean hasControl=false,hasOther=false;int images=0;
            for(AccessibilityNodeInfo item:group){
                if(item.isEditable()){hasOther=true;break;}
                if(String.valueOf(item.getClassName()).contains("Image")){images++;continue;}
                String t=nodeText(item);
                if(t.isEmpty())continue;
                if(uiControlText(t))hasControl=true;
                else{hasOther=true;break;}
            }
            if(hasControl&&!hasOther&&images<=2)return true;
        }
        AccessibilityNodeInfo directParent=n.getParent();
        if(directParent!=null){
            Rect b=new Rect();n.getBoundsInScreen(b);
            if(isSmallUiIconBounds(b.left,b.top,b.right,b.bottom)){
                int count=directParent.getChildCount();
                for(int i=0;i<count;i++){
                    AccessibilityNodeInfo child=directParent.getChild(i);
                    if(!n.equals(child))continue;
                    if(i>0){AccessibilityNodeInfo prev=directParent.getChild(i-1);if(prev!=null&&uiControlText(nodeText(prev)))return true;}
                    if(i+1<count){AccessibilityNodeInfo next=directParent.getChild(i+1);if(next!=null&&uiControlText(nodeText(next)))return true;}
                    break;
                }
            }
        }
        return false;
    }
    private static boolean questionImage(AccessibilityNodeInfo n){return String.valueOf(n.getClassName()).contains("Image")&&insideWeb(n)&&!uiControlImage(n);}
    /** A filename is optional on Android. An unnamed image additionally requires a confirmed heading in this same group. */
    private static String imageIdentity(AccessibilityNodeInfo n){String id=VisualResource.identity(nodeText(n));if(id!=null)return id;return "rendered-image:"+String.valueOf(n.getClassName())+":"+nodeText(n);}
    public static Rect ocrHeading(List<QuestionParser.Line> lines,String type) throws Exception {
        if(!type.equals(QuestionParser.visualHeading(lines)))throw new IncompleteQuestion();Rect result=null;
        for(QuestionParser.Line line:lines)if(type.equals(QuestionParser.headingType(line.text))){if(result!=null)throw new IncompleteQuestion();result=new Rect(line.left,line.top,line.right,line.bottom);}
        if(result==null||result.isEmpty())throw new IncompleteQuestion();return result;
    }
    private static Rect expand(Rect a,Rect b){return a==null?new Rect(b):new Rect(Math.min(a.left,b.left),Math.min(a.top,b.top),Math.max(a.right,b.right),Math.max(a.bottom,b.bottom));}
    private static boolean visualMetadata(String text){return editorControl(text)||uiControlText(text)||text.matches("^(?:第\\s*\\d+\\s*空\\s*[:：]?|\\d+[.、．]|[（(][0-9.]+\\s*分[）)])$");}
    private static AccessibilityNodeInfo visualOptionTarget(AccessibilityNodeInfo label,AccessibilityNodeInfo group) throws Exception {
        AccessibilityNodeInfo target=label;for(int depth=0;depth<5&&!target.isClickable()&&!target.isCheckable();depth++){AccessibilityNodeInfo parent=target.getParent();if(parent==null)break;List<String> marks=new ArrayList<>();labels(parent,marks,new int[]{180},0);if(marks.size()!=1)break;target=parent;if(target==group)break;}return target;
    }
    private static List<String> nativeChoiceBodies(AccessibilityNodeInfo group, List<AccessibilityNodeInfo> nodes,
            Set<AccessibilityNodeInfo> optionContent, List<AccessibilityNodeInfo> targets,
            List<Rect> renderedBodies, Rect viewport) throws Exception {
        List<String> marks = new ArrayList<>();
        labels(group, marks, new int[]{700}, 0);
        if (marks.size() < 2 || marks.size() > 8) throw new IncompleteQuestion();
        List<String> result = new ArrayList<>();
        int previousBottom = viewport.top;
        for (int i = 0; i < marks.size(); i++) {
            String mark = String.valueOf((char) ('A' + i));
            if (!mark.equals(marks.get(i))) throw new IncompleteQuestion();
            AccessibilityNodeInfo label = null;
            for (AccessibilityNodeInfo node : nodes) {
                if (mark.equals(optionLabel(node))) {
                    label = node;
                    break;
                }
            }
            if (label == null) throw new IncompleteQuestion();
            AccessibilityNodeInfo row = visualOptionTarget(label, group);
            List<AccessibilityNodeInfo> content = new ArrayList<>();
            allNodes(row, content, new int[]{180}, 0);
            content.sort((a,b) -> {
                Rect x = new Rect(), y = new Rect();
                a.getBoundsInScreen(x);
                b.getBoundsInScreen(y);
                int vertical = Integer.compare(x.top, y.top);
                return vertical != 0 ? vertical : Integer.compare(x.left, y.left);
            });
            List<String> parts = new ArrayList<>();
            String own = QuestionParser.optionBody(nodeText(label));
            if (!own.isEmpty()) parts.add(own);
            boolean picture = false;
            for (AccessibilityNodeInfo n : content) {
                if (questionImage(n)) {
                    picture = true;
                    continue;
                }
                String text = nodeText(n);
                if (!n.isEditable() && !text.isEmpty() && optionLabel(n) == null
                        && !visualMetadata(text) && !parts.contains(text)) parts.add(text);
            }
            // Some WebViews draw the entire body but expose only the letter as a child.
            // Keep the letter for selection and fingerprint the pixels to its right.
            if (!picture && parts.isEmpty()) {
                if (row.equals(label)) row = label.getParent();
                if (row == null || row.equals(group) || !nodes.contains(row) || !row.isEnabled()
                        || !row.isVisibleToUser() || !label.isVisibleToUser()
                        || row.getWindowId() != group.getWindowId()) throw new IncompleteQuestion();
                Rect bounds = new Rect(), marker = new Rect();
                row.getBoundsInScreen(bounds);
                label.getBoundsInScreen(marker);
                if (marker.isEmpty() || !bounds.contains(marker) || !viewport.contains(bounds)
                        || bounds.top < previousBottom || bounds.right - marker.right < marker.width()
                        || marker.left - bounds.left > marker.width()) throw new IncompleteQuestion();
                renderedBodies.add(new Rect(marker.right, bounds.top, bounds.right, bounds.bottom));
                picture = true;
            }
            Rect bounds = new Rect();
            row.getBoundsInScreen(bounds);
            if (!renderedBodies.isEmpty() && bounds.top < previousBottom) throw new IncompleteQuestion();
            previousBottom = bounds.bottom;
            result.add(Question.clean((picture ? "请看裁图中的选项 " + mark + " 原图。 " : "") + String.join(" ", parts)));
            optionContent.addAll(content);
            targets.add(row);
        }
        return result;
    }
    /** A resource identity anchors picture questions even when no formula text is exposed. */
    public static VisualTarget visualTarget(AccessibilityNodeInfo root,String type,int width,int height) throws Exception {
        return visualTarget(root,type,width,height,null);
    }
    public static VisualTarget visualTarget(AccessibilityNodeInfo root,String type,int width,int height,Rect confirmedOcrHeading) throws Exception {
        if(root==null||!PACKAGE.contentEquals(root.getPackageName()==null?"":root.getPackageName()))throw new Exception("请回到学习通图片题。");type=QuestionParser.canonicalType(type);if(type==null)throw new Exception("图片题题型尚未确认。");
        List<AccessibilityNodeInfo> all=new ArrayList<>();allNodes(root,all,new int[]{12000},0);Rect screen=viewport(all,width,height);Set<AccessibilityNodeInfo> considered=new HashSet<>();List<VisualTarget> matches=new ArrayList<>();
        for(AccessibilityNodeInfo node:all){if(!outsideQuestionColumn(node,width)&&nodeText(node).matches("^(我的答案|正确答案|参考答案|答案解析).*"))throw new Exception("这是答案或解析页面，未执行自动填答。");}
        if(singleHeadings(all,width).size()>1)throw new Exception("当前显示了多道题，请只显示一道完整题目后再试。");
        if(confirmedOcrHeading!=null&&(confirmedOcrHeading.isEmpty()||!screen.contains(confirmedOcrHeading)))throw new IncompleteQuestion();
        for(AccessibilityNodeInfo image:all){boolean covered=false;for(VisualTarget target:matches)if(target.frame.nodes.contains(image))covered=true;if(covered)continue;Rect imageBounds=new Rect();image.getBoundsInScreen(imageBounds);if(!questionImage(image)||!image.isVisibleToUser()||!screen.contains(imageBounds))continue;
            for(AccessibilityNodeInfo group=image;group!=null&&insideWeb(group);group=group.getParent()){
                if(!considered.add(group))continue;List<AccessibilityNodeInfo> nodes=new ArrayList<>();try{allNodes(group,nodes,new int[]{700},0);}catch(Exception tooLarge){continue;}List<AccessibilityNodeInfo> editors=new ArrayList<>();List<String> ids=new ArrayList<>(),stem=new ArrayList<>();List<Rect> images=new ArrayList<>();Rect crop=null;boolean complete=true,unnamed=false;int headers=0;
                List<AccessibilityNodeInfo> questionHeadings=singleHeadings(nodes,width);
                for(AccessibilityNodeInfo node:questionHeadings){headers++;if(!type.equals(QuestionParser.headingType(nodeText(node))))complete=false;}
                for(AccessibilityNodeInfo n:nodes){Rect b=new Rect();n.getBoundsInScreen(b);if(n.isEditable()){editors.add(n);complete&=n.isVisibleToUser()&&n.isEnabled()&&n.getWindowId()==root.getWindowId()&&screen.contains(b);continue;}if(questionImage(n)){unnamed|=VisualResource.identity(nodeText(n))==null;ids.add(imageIdentity(n));images.add(new Rect(b));complete&=n.isVisibleToUser()&&!b.isEmpty()&&n.getWindowId()==root.getWindowId()&&screen.contains(b);crop=expand(crop,b);continue;}String text=nodeText(n);if(!text.isEmpty()&&!heading(n)&&!visualMetadata(text)&&optionLabel(n)==null){if(!stem.contains(text))stem.add(text);if(n.isVisibleToUser()&&!b.isEmpty())crop=expand(crop,b);}}
                Rect groupBounds=new Rect();group.getBoundsInScreen(groupBounds);
                if(unnamed&&headers!=1&&(confirmedOcrHeading==null||!groupBounds.contains(confirmedOcrHeading)))continue;
                if(ids.isEmpty()||images.size()>32||headers>1||!complete)continue;boolean choice=Arrays.asList("单选题","多选题","判断题").contains(type);List<String> options=new ArrayList<>();List<AccessibilityNodeInfo> targets=new ArrayList<>();
                List<Rect> renderedBodies = new ArrayList<>();
                if (choice) {
                    if (!editors.isEmpty()) continue;
                    Set<AccessibilityNodeInfo> optionContent = new HashSet<>();
                    try {
                        options = nativeChoiceBodies(group, nodes, optionContent, targets, renderedBodies, screen);
                    } catch (IncompleteQuestion invalid) {
                        continue;
                    }
                    if (new HashSet<>(options).size() != options.size()
                            || "判断题".equals(type) && options.size() != 2) continue;
                    stem.clear();
                    for (AccessibilityNodeInfo n : nodes) {
                        String text = nodeText(n);
                        if (!optionContent.contains(n) && !questionImage(n) && !n.isEditable()
                                && !text.isEmpty() && !heading(n) && !visualMetadata(text)
                                && optionLabel(n) == null && !stem.contains(text)) stem.add(text);
                    }
                }
                else if(editors.isEmpty()||editors.size()>20||!"填空题".equals(type)&&editors.size()!=1)continue;
                if(crop==null||crop.isEmpty()||!screen.contains(crop))continue;String title=Question.clean(String.join(" ",stem));if(title.isEmpty())title="请解答图片中的"+type+"。";
                String key = Question.digest(new org.json.JSONArray().put(type).put(new org.json.JSONArray(ids))
                        .put(new org.json.JSONArray(stem)).put(new org.json.JSONArray(options)).put(editors.size()).toString());
                Question q = new Question(title, type, options, "填空题".equals(type) ? editors.size() : 0, key);
                Frame frame = new Frame(q, q, nodes, Collections.emptyList(), null, targets);
                try {
                    for (int i = 0; i < options.size(); i++) {
                        Rect bounds = new Rect();
                        option(frame, i).getBoundsInScreen(bounds);
                        if (bounds.isEmpty() || !screen.contains(bounds)) throw new IncompleteQuestion();
                        crop = expand(crop, bounds);
                    }
                    images.addAll(renderedBodies);
                    if (images.size() > 32) continue;
                    matches.add(new VisualTarget(frame, crop, root.getWindowId(), images,
                            confirmedOcrHeading, renderedBodies.size()));
                    break;
                } catch (IncompleteQuestion invalid) {
                    // A nested image group may omit other choices. Try the enclosing group.
                }
            }
        }
        if(matches.size()!=1)throw new Exception("当前图片题或原生填写目标无法唯一对应，请完整显示一道题后重试。");return matches.get(0);
    }
    public static boolean hasQuestionImages(AccessibilityNodeInfo root) throws Exception {if(root==null)return false;List<AccessibilityNodeInfo> nodes=new ArrayList<>();allNodes(root,nodes,new int[]{12000},0);for(AccessibilityNodeInfo n:nodes)if(questionImage(n))return true;return false;}
    public static String recognitionFingerprint(AccessibilityNodeInfo root) throws Exception {
        if(root==null)throw new Exception("题目窗口不可用。");List<AccessibilityNodeInfo> nodes=new ArrayList<>();allNodes(root,nodes,new int[]{12000},0);org.json.JSONArray values=new org.json.JSONArray();
        for(AccessibilityNodeInfo node:nodes)if(node.isVisibleToUser()&&insideWeb(node)){String text=nodeText(node);if(!text.isEmpty()||node.isEditable()||questionImage(node)||node.getChildCount()>0){Rect bounds=new Rect();node.getBoundsInScreen(bounds);values.put(new org.json.JSONArray().put(String.valueOf(node.getClassName())).put(text).put(bounds.left).put(bounds.top).put(bounds.right).put(bounds.bottom).put(node.getWindowId()).put(node.isEditable()));}}
        return Question.digest(values.toString());
    }
    public static Frame visible(AccessibilityNodeInfo root,Question wanted,int width,int height) throws Exception {
        return visible(root,page(root),wanted,width,height);
    }
    /** Reuse only a Page read in this same UI step; no native node cache survives an event or scroll. */
    public static Frame visible(AccessibilityNodeInfo root,Page readPage,Question wanted,int width,int height) throws Exception {
        if(root==null||readPage==null||wanted==null||!PACKAGE.contentEquals(root.getPackageName()==null?"":root.getPackageName()))throw new Exception("请回到学习通原题目后重试。");
        Entry entry=readPage.target(wanted.snapshot());if(entry.group.getWindowId()!=root.getWindowId())throw new Exception("题目窗口已变化，未执行填写。");
        Frame current=logicalFrame(entry.group);if(!wanted.snapshot().equals(current.question.snapshot())||!entry.question.snapshot().equals(current.question.snapshot()))throw new Exception("题目或选项已变化，未执行填写。");
        List<AccessibilityNodeInfo> visibleNodes=new ArrayList<>();List<QuestionParser.Line> visibleLines=new ArrayList<>();walk(entry.group,width,height,visibleNodes,visibleLines,new HashSet<>(),0);Frame frame=new Frame(current.question,visibleNodes,visibleLines);requireComplete(entry.group,frame,contentViewport(root,width,height));return frame;
    }
    public static Rect contentViewport(AccessibilityNodeInfo root,int width,int height) throws Exception {List<AccessibilityNodeInfo> nodes=new ArrayList<>();List<QuestionParser.Line> lines=new ArrayList<>();walk(root,width,height,nodes,lines,new HashSet<>(),0);return viewport(nodes,width,height);}
    public static boolean exam(AccessibilityNodeInfo root,int width,int height) throws Exception {List<AccessibilityNodeInfo> nodes=new ArrayList<>();List<QuestionParser.Line> lines=new ArrayList<>();walk(root,width,height,nodes,lines,new HashSet<>(),0);for(QuestionParser.Line line:lines)if("交卷".equals(Question.clean(line.text))&&line.top>height*0.65)return true;return false;}
    private static List<AccessibilityNodeInfo> visibleNativeNodes(AccessibilityNodeInfo root,int width,int height) throws Exception {
        List<AccessibilityNodeInfo> nodes=new ArrayList<>();if(root==null||width<=0||height<=0||!PACKAGE.contentEquals(root.getPackageName()==null?"":root.getPackageName()))return nodes;walk(root,width,height,nodes,new ArrayList<>(),new HashSet<>(),0);return nodes;
    }
    private static boolean nativeAncestor(AccessibilityNodeInfo ancestor,AccessibilityNodeInfo node){AccessibilityNodeInfo parent=node.getParent();for(int depth=0;parent!=null&&depth<12;depth++,parent=parent.getParent())if(ancestor.equals(parent))return true;return false;}
    private static boolean enabledAncestors(AccessibilityNodeInfo node){AccessibilityNodeInfo current=node;for(int depth=0;current!=null&&depth<8;depth++,current=current.getParent())if(!current.isEnabled())return false;return true;}
    static boolean nextLabel(String value){
        String text=java.text.Normalizer.normalize(Question.clean(value),java.text.Normalizer.Form.NFKC);
        return text.matches("^下一题(?:\\s*[>›→])?$");
    }
    private static boolean nextDecoration(String value){
        String text=java.text.Normalizer.normalize(Question.clean(value),java.text.Normalizer.Form.NFKC);
        return text.matches("^[>›→]$");
    }
    static int visibleAnswerBottom(boolean visible,int rowTop,int rowBottom,int viewportTop,int viewportBottom){
        if(!visible||rowTop>=rowBottom||viewportTop>=viewportBottom||rowBottom<=viewportTop||rowTop>=viewportBottom)return 0;
        return Math.min(rowBottom,viewportBottom);
    }
    /** Returns the exact bottom label/control, never a wide ancestor containing previous/submit actions. */
    public static AccessibilityNodeInfo nextButton(AccessibilityNodeInfo root,int width,int height) throws Exception {
        return nextButtonBelow(visibleNativeNodes(root,width,height),width,height,(int)(height*0.65),Collections.emptyList());
    }
    public static AccessibilityNodeInfo nextButton(AccessibilityNodeInfo root,int width,int height,Frame question) throws Exception {
        if(question==null)throw new Exception("尚未核对当前题目，未定位下一题。");
        List<AccessibilityNodeInfo> answerControls=new ArrayList<>();
        if(question.sourceQuestion.choice()){
            for(int i=0;i<question.sourceQuestion.options.size();i++)answerControls.add(rawOption(question,i));
        }else answerControls.addAll(inputs(question));
        if(answerControls.isEmpty())throw new Exception("没有可核对的答题区域，未定位下一题。");
        List<AccessibilityNodeInfo> visible=visibleNativeNodes(root,width,height);
        Rect viewport=viewport(visible,width,height);int answerBottom=0;
        for(AccessibilityNodeInfo field:answerControls){
            Rect bounds=new Rect();field.getBoundsInScreen(bounds);
            if(!bounds.isEmpty()&&bounds.right>viewport.left&&bounds.left<viewport.right){
                answerBottom=Math.max(answerBottom,visibleAnswerBottom(field.isVisibleToUser(),bounds.top,bounds.bottom,viewport.top,viewport.bottom));
            }
        }
        // A verified answer may have scrolled out underneath fixed navigation. In that case use
        // the stricter footer-only boundary, and continue to exclude all known answer controls.
        int minimumTop=answerBottom>0?answerBottom:(int)(height*0.65);
        return nextButtonBelow(visible,width,height,minimumTop,answerControls);
    }
    /** Reveal a lower footer through the current question's own vertical scroll container. */
    static boolean scrollQuestionDown(Frame frame){
        if(frame==null||frame.nodes.isEmpty())return false;
        AccessibilityNodeInfo anchor=frame.nodes.get(0);
        int window=anchor.getWindowId();
        int scrollDown=AccessibilityNodeInfo.AccessibilityAction.ACTION_SCROLL_DOWN.getId();
        int scrollForward=AccessibilityNodeInfo.AccessibilityAction.ACTION_SCROLL_FORWARD.getId();
        AccessibilityNodeInfo candidate=anchor;
        for(int depth=0;candidate!=null&&depth<10;depth++){
            if(candidate.getWindowId()!=window||!PACKAGE.contentEquals(String.valueOf(candidate.getPackageName())))break;
            AccessibilityNodeInfo parent=candidate.getParent();
            if(parent==null)break;
            if(candidate.isVisibleToUser()&&candidate.isEnabled()&&candidate.isScrollable()&&!candidate.isEditable()){
                String className=String.valueOf(candidate.getClassName());
                boolean verticalClass="android.widget.ScrollView".equals(className)||"androidx.core.widget.NestedScrollView".equals(className);
                boolean canScrollDown=false,canScrollForward=false;
                for(AccessibilityNodeInfo.AccessibilityAction action:candidate.getActionList()){
                    if(action.getId()==scrollDown)canScrollDown=true;
                    if(action.getId()==scrollForward)canScrollForward=true;
                }
                if(canScrollDown){if(candidate.performAction(scrollDown))return true;}
                else if(verticalClass&&canScrollForward&&candidate.performAction(scrollForward))return true;
            }
            candidate=parent;
        }
        return false;
    }
    private static AccessibilityNodeInfo nextButtonBelow(List<AccessibilityNodeInfo> visible,int width,int height,int minimumTop,List<AccessibilityNodeInfo> answerControls) throws Exception {
        List<AccessibilityNodeInfo> matches=new ArrayList<>();Rect screen=new Rect(0,0,width,height);
        for(AccessibilityNodeInfo node:visible){
            if(nextLabel(nodeText(node))&&!matches.contains(node)&&safeNextControl(node,screen,minimumTop,answerControls))matches.add(node);
        }
        List<AccessibilityNodeInfo> controls=new ArrayList<>();for(AccessibilityNodeInfo candidate:matches){boolean broad=false;for(AccessibilityNodeInfo child:matches)if(!candidate.equals(child)&&nativeAncestor(candidate,child)){broad=true;break;}if(!broad)controls.add(candidate);}
        if(controls.size()!=1)return null;
        AccessibilityNodeInfo label=controls.get(0);
        // Prefer an unambiguous clickable wrapper over a gesture on its non-clickable child label.
        int depth=0;
        for(AccessibilityNodeInfo node=label;node!=null&&depth<4;node=node.getParent(),depth++){
            if(!safeNextControl(node,screen,minimumTop,answerControls))break;
            if(node.isClickable())return node;
        }
        return label;
    }
    private static boolean safeNextControl(AccessibilityNodeInfo node,Rect screen,int minimumTop,List<AccessibilityNodeInfo> answerControls){
        if(node.isEditable()||!node.isVisibleToUser()||!enabledAncestors(node))return false;
        Rect bounds=new Rect();node.getBoundsInScreen(bounds);
        if(bounds.isEmpty()||!screen.contains(bounds)||bounds.top<minimumTop)return false;
        CharSequence rawDescription=node.getContentDescription();
        String description=Question.clean(rawDescription==null?null:rawDescription.toString());
        if(!description.isEmpty()&&!nextLabel(description))return false;
        for(AccessibilityNodeInfo answer:answerControls){
            if(node.equals(answer)||nativeAncestor(answer,node)||nativeAncestor(node,answer))return false;
        }
        List<AccessibilityNodeInfo> content=new ArrayList<>();
        try{allNodes(node,content,new int[]{80},0);}catch(Exception ambiguous){return false;}
        List<AccessibilityNodeInfo> nextLabels=new ArrayList<>();
        for(AccessibilityNodeInfo child:content){
            String text=nodeText(child);
            if(nextLabel(text))nextLabels.add(child);
            else if(child.isEditable()||!text.isEmpty()&&!nextDecoration(text))return false;
        }
        if(nextLabels.isEmpty())return false;
        for(AccessibilityNodeInfo child:content){
            if(child.equals(node)||!child.isClickable())continue;
            boolean ownsNext=false;
            for(AccessibilityNodeInfo label:nextLabels){if(child.equals(label)||nativeAncestor(child,label)){ownsNext=true;break;}}
            if(!ownsNext)return false;
        }
        return true;
    }
    static String sequencePosition(AccessibilityNodeInfo root, int width, int height,
            List<QuestionParser.Line> ocr) throws Exception {
        String nativePosition = position(root, width, height);
        if (ocr.isEmpty()) return nativePosition;
        Rect card = new Rect();
        for (AccessibilityNodeInfo node : visibleNativeNodes(root, width, height)) {
            if (!"答题卡".equals(nodeText(node))) continue;
            if (!card.isEmpty()) return nativePosition;
            node.getBoundsInScreen(card);
        }
        if (card.isEmpty()) return nativePosition;
        String printed = SequentialGuard.footerPosition(ocr, card.centerX(), card.top, card.height());
        if (!nativePosition.isEmpty() && !printed.isEmpty() && !nativePosition.equals(printed))
            throw new IncompleteQuestion();
        return printed.isEmpty() ? nativePosition : printed;
    }

    /** Returns only a unique numeric progress marker; personal/header text is never returned. */
    public static String position(AccessibilityNodeInfo root,int width,int height) throws Exception {
        Set<String> positions=new HashSet<>();Rect top=new Rect(0,0,width,(int)(height*0.35));java.util.regex.Pattern pattern=java.util.regex.Pattern.compile("^([1-9][0-9]{0,3})\\s*/\\s*([1-9][0-9]{0,3})$");
        List<QuestionParser.Line> header=new ArrayList<>();
        for(AccessibilityNodeInfo node:visibleNativeNodes(root,width,height)){
            Rect b=new Rect();node.getBoundsInScreen(b);
            if(b.isEmpty()||!top.contains(b))continue;
            String text=java.text.Normalizer.normalize(nodeText(node),java.text.Normalizer.Form.NFKC);
            if(text.isEmpty())continue;
            header.add(new QuestionParser.Line(text,b.left,b.top,b.right,b.bottom,node.isEditable()));
            java.util.regex.Matcher match=pattern.matcher(text);
            if(!match.matches())continue;
            int index=Integer.parseInt(match.group(1)),total=Integer.parseInt(match.group(2));
            if(index<=total)positions.add(index+"/"+total);
        }
        if(positions.isEmpty())return SequentialGuard.headingPosition(header);
        return positions.size()==1?positions.iterator().next():"";
    }
    private static String nodeText(AccessibilityNodeInfo node){CharSequence value=node.getText();if(value==null||value.length()==0)value=node.getContentDescription();return Question.clean(value==null?"":value.toString());}
    private static boolean inOption(AccessibilityNodeInfo node,Set<AccessibilityNodeInfo> rows){AccessibilityNodeInfo current=node;for(int depth=0;current!=null&&depth<8;depth++,current=current.getParent())if(rows.contains(current))return true;return false;}
    public static final class ReviewTarget {
        public final Question question;public final int index;public final AccessibilityNodeInfo label;
        ReviewTarget(Question question,int index,AccessibilityNodeInfo label){this.question=question;this.index=index;this.label=label;}
    }
    public static final class ReviewPage {
        public final PublishedAnswers.Scan scan;public final List<ReviewTarget> targets;public final String fingerprint;
        ReviewPage(PublishedAnswers.Scan scan,List<ReviewTarget> targets,String fingerprint){this.scan=scan;this.targets=Collections.unmodifiableList(new ArrayList<>(targets));this.fingerprint=fingerprint;}
    }
    private static boolean reviewMetadata(String text){return text.matches("^(?:正确答案|我的答案|你的答案|学生答案|参考答案|答案解析|解析|得分|教师评语)\\s*[:：].*");}
    private static boolean correctLabel(String text){return text.matches("^正确答案\\s*[:：].*");}
    private static boolean reviewFieldVisible(AccessibilityNodeInfo node){Rect bounds=new Rect();node.getBoundsInScreen(bounds);return node.isVisibleToUser()&&!bounds.isEmpty();}
    private static boolean reviewIcon(AccessibilityNodeInfo node,Set<AccessibilityNodeInfo> rows){
        String own=nodeText(node);if(own.matches("^(?:取消标记|标记)$"))return true;
        if(!inOption(node,rows)&&own.matches("^(?:正确|错误|答对|答错|已答|未答|已作答|未作答|√|×|✓|✗)$"))return true;
        AccessibilityNodeInfo parent=node.getParent();if(parent!=null)for(int i=0;i<parent.getChildCount();i++){AccessibilityNodeInfo sibling=parent.getChild(i);if(sibling!=null&&nodeText(sibling).matches("^(?:取消标记|标记)$"))return true;}return false;
    }
    private static void signaturePart(StringBuilder signature,String value){signature.append(value.length()).append(':').append(value).append(';');}
    public static ReviewPage reviewPage(AccessibilityNodeInfo root) throws Exception {
        if(root==null||!PACKAGE.contentEquals(root.getPackageName()==null?"":root.getPackageName()))throw new Exception("请先打开学习通已公布正确答案的详情页。");
        List<AccessibilityNodeInfo> nodes=new ArrayList<>();allNodes(root,nodes,new int[]{12000},0);Set<AccessibilityNodeInfo> considered=new HashSet<>();List<PublishedAnswers.Block> blocks=new ArrayList<>();List<ReviewTarget> targets=new ArrayList<>();StringBuilder signature=new StringBuilder();int index=0;
        for(AccessibilityNodeInfo h:nodes){
            if(!heading(h))continue;if(++index>300)throw new Exception("详情页题目过多，请分段导入。");boolean found=false;AccessibilityNodeInfo candidate=h;
            for(int depth=0;candidate!=null&&depth<7;depth++,candidate=candidate.getParent()){
                if(!considered.add(candidate))continue;
                try{
                    List<AccessibilityNodeInfo> group=new ArrayList<>();allNodes(candidate,group,new int[]{700},0);int headers=0;boolean explicit=false;
                    for(AccessibilityNodeInfo n:group){if(heading(n))headers++;if(correctLabel(nodeText(n)))explicit=true;}if(headers!=1||!explicit)continue;
                    List<QuestionParser.Line> questionLines=new ArrayList<>();Set<AccessibilityNodeInfo> rows=new HashSet<>(),questionContent=new HashSet<>();int y=0;boolean metadata=false;
                    for(AccessibilityNodeInfo n:group){
                        String text=nodeText(n);if(reviewMetadata(text)&&!inOption(n,rows))metadata=true;if(metadata)continue;questionContent.add(n);
                        if(optionLabel(n)!=null){if(text.matches("^[A-HＡ-Ｈ][.．、:：)）]?$")){AccessibilityNodeInfo parent=n.getParent();if(parent!=null)rows.add(parent);}else rows.add(n);}
                        if(!text.isEmpty()){questionLines.add(new QuestionParser.Line(text,0,y,1000,y+40,false));y+=50;}
                    }
                    Question question=QuestionParser.parse(questionLines,false);boolean unsupported=false;List<AccessibilityNodeInfo> evidence=new ArrayList<>();
                    for(AccessibilityNodeInfo n:group){
                        // Inspect images BEFORE option-text exclusion, but never review/status content after the first metadata field.
                        CharSequence cls=n.getClassName();if(questionContent.contains(n)&&cls!=null&&cls.toString().contains("Image")&&!reviewIcon(n,rows))unsupported=true;
                        if(!inOption(n,rows)&&!nodeText(n).isEmpty())evidence.add(n);
                    }
                    List<PublishedAnswers.Field> fields=new ArrayList<>();AccessibilityNodeInfo label=null;StringBuilder correctSignature=new StringBuilder();
                    for(int i=0;i<evidence.size();i++){
                        AccessibilityNodeInfo n=evidence.get(i);String text=nodeText(n);boolean visible=reviewFieldVisible(n);
                        if(correctLabel(text)){
                            if(label==null)label=n;signaturePart(correctSignature,text);
                            if(text.matches("^正确答案\\s*[:：]\\s*$")){
                                AccessibilityNodeInfo value=i+1<evidence.size()?evidence.get(i+1):null;String raw=value==null?"":nodeText(value);
                                if(!reviewMetadata(raw)){signaturePart(correctSignature,raw);visible&=value!=null&&reviewFieldVisible(value);}else{signaturePart(correctSignature,"");visible=false;}
                            }
                        }
                        fields.add(new PublishedAnswers.Field(text,visible));
                    }
                    if(label==null)continue;
                    blocks.add(new PublishedAnswers.Block(question,fields,index,unsupported));targets.add(new ReviewTarget(question,index,label));signaturePart(signature,String.valueOf(index));signaturePart(signature,question.snapshot());signaturePart(signature,correctSignature.toString());signaturePart(signature,String.valueOf(unsupported));found=true;break;
                }catch(Exception ambiguous){/* Unverified layouts remain skipped, never guessed from my-answer or analysis fields. */}
            }
            if(!found){blocks.add(new PublishedAnswers.Block(null,Collections.emptyList(),index,false));signaturePart(signature,"unparsed:"+index);signaturePart(signature,nodeText(h));}
        }
        return new ReviewPage(PublishedAnswers.scan(blocks),targets,Question.digest(signature.toString()));
    }
    public static PublishedAnswers.Scan published(AccessibilityNodeInfo root) throws Exception {return reviewPage(root).scan;}
    public static Frame capture(AccessibilityNodeInfo root,int width,int height) throws Exception {
        if(root==null||!PACKAGE.contentEquals(root.getPackageName()==null?"":root.getPackageName()))throw new Exception("请先打开学习通的一道完整题目。");
        List<AccessibilityNodeInfo> nodes=new ArrayList<>();List<QuestionParser.Line> lines=new ArrayList<>();Set<String> seen=new HashSet<>();
        walk(root,width,height,nodes,lines,seen,0);
        Exception original;Question whole=null;try{whole=QuestionParser.parse(lines);original=new IncompleteQuestion();}catch(Exception error){original=error;}
        {
            List<Frame> candidates=new ArrayList<>();Set<AccessibilityNodeInfo> considered=new HashSet<>();
            boolean incomplete=false;Rect viewport=viewport(nodes,width,height);
            for(AccessibilityNodeInfo heading:nodes){if(!heading(heading))continue;
                AccessibilityNodeInfo candidate=heading;for(int depth=0;depth<7&&candidate!=null;depth++,candidate=candidate.getParent()){
                    if(!considered.add(candidate))continue;
                    List<AccessibilityNodeInfo> groupNodes=new ArrayList<>();List<QuestionParser.Line> groupLines=new ArrayList<>();walk(candidate,width,height,groupNodes,groupLines,new HashSet<>(),0);
                    try{Question question=QuestionParser.parse(groupLines);Frame frame=new Frame(question,groupNodes,groupLines);requireComplete(candidate,frame,viewport);candidates.add(frame);break;}catch(IncompleteQuestion missing){incomplete=true;}catch(Exception notQuestion){}
                }
            }
            if(candidates.isEmpty()){if(incomplete||(whole!=null&&whole.choice()))throw new IncompleteQuestion();throw original;}
            candidates.sort(Comparator.comparingInt(f->f.lines.stream().mapToInt(l->l.top).min().orElse(Integer.MAX_VALUE)));
            return candidates.get(0);
        }
    }
    private static Rect viewport(List<AccessibilityNodeInfo> nodes,int width,int height){
        Rect viewport=new Rect(0,0,width,height);
        for(AccessibilityNodeInfo node:nodes){Rect r=new Rect();node.getBoundsInScreen(r);if("android.webkit.WebView".contentEquals(node.getClassName()==null?"":node.getClassName())&&!viewport.intersect(r)){viewport.setEmpty();break;}}
        // Fixed bottom navigation can cover otherwise 'visible' WebView nodes.
        for(AccessibilityNodeInfo node:nodes){String text=nodeText(node);if(!nextLabel(text)&&!text.matches("^(交卷|提交)$"))continue;Rect r=new Rect();node.getBoundsInScreen(r);if(r.top<height*0.65)continue;AccessibilityNodeInfo parent=node.getParent();if(parent!=null){Rect outer=new Rect();parent.getBoundsInScreen(outer);if(outer.top>=height*0.65&&outer.height()<height*0.25)r=outer;}viewport.bottom=Math.min(viewport.bottom,r.top);}
        return viewport;
    }
    // Only a sibling to the right of a standalone marker can contain inline option runs.
    private static boolean isRowBody(AccessibilityNodeInfo marker,AccessibilityNodeInfo body){
        if(marker==null||body==null||marker.getChildCount()!=0||body.getChildCount()<2
                ||marker.getWindowId()!=body.getWindowId()||!nodeText(body).isEmpty())return false;
        String mark=nodeText(marker);
        if(QuestionParser.optionLetter(mark)==null||!QuestionParser.optionBody(mark).isEmpty())return false;
        Rect left=new Rect(),right=new Rect();
        marker.getBoundsInScreen(left);body.getBoundsInScreen(right);
        return !left.isEmpty()&&!right.isEmpty()&&left.right<=right.left
                && left.top<right.bottom&&right.top<left.bottom;
    }
    private static String inlineBody(AccessibilityNodeInfo label,Set<AccessibilityNodeInfo> consumed) throws Exception {
        AccessibilityNodeInfo row=label.getParent();
        if(row==null||row.getChildCount()!=2||!label.equals(row.getChild(0)))return null;
        AccessibilityNodeInfo body=row.getChild(1);
        if(!isRowBody(label,body))return null;
        List<AccessibilityNodeInfo> nodes=new ArrayList<>();
        allNodes(body,nodes,new int[]{150},0);
        List<QuestionParser.Line> runs=new ArrayList<>();
        for(AccessibilityNodeInfo n:nodes){
            if(n.isEditable()||n.isPassword()||questionImage(n)||heading(n)||n.getWindowId()!=row.getWindowId())return null;
            String part=nodeText(n);
            if(part.isEmpty())continue;
            if(n.getChildCount()!=0)return null;
            Rect b=new Rect();n.getBoundsInScreen(b);
            runs.add(new QuestionParser.Line(part,b.left,b.top,b.right,b.bottom,false));
        }
        String joined=QuestionParser.inlineOption(runs);
        if(joined!=null&&consumed!=null)consumed.addAll(nodes);
        return joined;
    }
    private static String optionLabel(AccessibilityNodeInfo node){
        String mark=QuestionParser.optionLetter(nodeText(node));
        if(mark==null||questionImage(node))return null;
        AccessibilityNodeInfo body=node.getParent();
        if(body!=null&&body.getChildCount()>=2){
            AccessibilityNodeInfo row=body.getParent();
            if(row!=null&&row.getChildCount()==2&&body.equals(row.getChild(1))&&isRowBody(row.getChild(0),body))return null;
        }
        return mark;
    }
    private static void labels(AccessibilityNodeInfo node,List<String> labels,int[] budget,int depth) throws IncompleteQuestion {
        if(depth>40||--budget[0]<0)throw new IncompleteQuestion();if(node.isPassword()||!PACKAGE.contentEquals(node.getPackageName()==null?"":node.getPackageName()))throw new IncompleteQuestion();String label=optionLabel(node);if(label!=null)labels.add(label);
        // Include offscreen children: a visible A/B/C prefix does not prove that D/E are absent.
        for(int i=0;i<node.getChildCount();i++){AccessibilityNodeInfo child=node.getChild(i);if(child!=null)labels(child,labels,budget,depth+1);}
    }
    private static void requireComplete(AccessibilityNodeInfo group,Frame frame,Rect viewport) throws Exception {
        Rect bounds=new Rect();group.getBoundsInScreen(bounds);captureDetail="group="+bounds.toShortString()+" viewport="+viewport.toShortString()+" parsedOptions="+frame.question.options.size();
        if(bounds.isEmpty()||!viewport.contains(bounds))throw new IncompleteQuestion();
        if(!frame.question.choice())return;
        List<String> labels=new ArrayList<>();labels(group,labels,new int[]{500},0);captureDetail+=" nativeLabels="+labels;
        if(!labels.isEmpty()){
            if(labels.size()!=frame.question.options.size())throw new IncompleteQuestion();
            for(int i=0;i<labels.size();i++)if(!labels.get(i).equals(String.valueOf((char)('A'+i))))throw new IncompleteQuestion();
        }else if(!"判断题".equals(frame.question.type))throw new IncompleteQuestion();
        for(int i=0;i<frame.question.options.size();i++){AccessibilityNodeInfo row=option(frame,i);Rect r=new Rect();row.getBoundsInScreen(r);if(!row.isVisibleToUser()||r.isEmpty()||!viewport.contains(r))throw new IncompleteQuestion();}
    }
    private static void walk(AccessibilityNodeInfo node,int width,int height,List<AccessibilityNodeInfo> nodes,List<QuestionParser.Line> lines,Set<String> seen,int depth) throws Exception {
        if(depth>50||nodes.size()>2500)throw new Exception("当前页面结构过大，未读取完整题目，请只显示一道题后重试。");
        if(node.isPassword())return;
        if(!node.isVisibleToUser()||!PACKAGE.contentEquals(node.getPackageName()==null?"":node.getPackageName()))return;
        Rect r=new Rect();node.getBoundsInScreen(r);if(r.isEmpty()||!r.intersect(0,0,width,height))return;
        nodes.add(node);CharSequence value=node.getText();if(value==null||value.length()==0)value=node.getContentDescription();
        String text=value==null?"":value.toString().trim();String key=text+"|"+r.toShortString();
        if((!text.isEmpty()||node.isEditable())&&seen.add(key))lines.add(new QuestionParser.Line(text,r.left,r.top,r.right,r.bottom,node.isEditable()));
        for(int i=0;i<node.getChildCount();i++){AccessibilityNodeInfo child=node.getChild(i);if(child!=null)walk(child,width,height,nodes,lines,seen,depth+1);}
    }
    public static List<QuestionParser.Line> ocrLines(Text text){List<QuestionParser.Line> result=new ArrayList<>();for(Text.TextBlock block:text.getTextBlocks())for(Text.Line line:block.getLines()){Point[] corners=line.getCornerPoints();if(corners!=null&&corners.length>=2){double angle=Math.abs(Math.toDegrees(Math.atan2(corners[1].y-corners[0].y,corners[1].x-corners[0].x)));if(angle>12&&angle<168)continue;}Rect r=line.getBoundingBox();if(r!=null)result.add(new QuestionParser.Line(line.getText(),r.left,r.top,r.right,r.bottom,false));}return QuestionParser.joinHeadingFragments(result);}
    public static AccessibilityNodeInfo option(Frame frame,int index) throws Exception {
        return locateOption(frame,index,true);
    }
    /** Returns a unique native option identity; the caller must scroll and re-read before any gesture. */
    public static AccessibilityNodeInfo rawOption(Frame frame,int index) throws Exception {return locateOption(frame,index,false);}
    private static AccessibilityNodeInfo locateOption(Frame frame,int index,boolean requireVisible) throws Exception {
        if(frame==null||frame.sourceQuestion==null||index<0||index>=frame.sourceQuestion.options.size()||frame.nodes.isEmpty())throw new Exception("题目或选项身份无法确认，请重新识题。");String wanted=frame.sourceQuestion.options.get(index);List<AccessibilityNodeInfo> found=new ArrayList<>();int windowId=frame.nodes.get(0).getWindowId();
        if(frame.ocrRows!=null){AccessibilityNodeInfo row=frame.ocrRows.rows.get(index);if(!row.isEnabled()||requireVisible&&!row.isVisibleToUser()||row.getWindowId()!=windowId)throw new IncompleteQuestion();return row;}
        if(!frame.visualOptions.isEmpty()){if(frame.visualOptions.size()!=frame.sourceQuestion.options.size())throw new IncompleteQuestion();AccessibilityNodeInfo row=frame.visualOptions.get(index);List<String> marks=new ArrayList<>();labels(row,marks,new int[]{180},0);if(!row.isEnabled()||row.getWindowId()!=windowId||requireVisible&&!row.isVisibleToUser()||marks.size()!=1||!String.valueOf((char)('A'+index)).equals(marks.get(0)))throw new IncompleteQuestion();return row;}
        for(AccessibilityNodeInfo node:frame.nodes){
            if(node.getWindowId()!=windowId||!PACKAGE.contentEquals(node.getPackageName()==null?"":node.getPackageName()))continue;
            String text=QuestionParser.optionBody(nodeText(node));
            if(!wanted.equals(text))continue;
            AccessibilityNodeInfo target=node;
            for(int depth=0;depth<4&&!target.isClickable()&&!target.isCheckable();depth++){AccessibilityNodeInfo parent=target.getParent();if(parent==null)break;List<String> marks=new ArrayList<>();labels(parent,marks,new int[]{150},0);if(marks.size()>1)break;List<AccessibilityNodeInfo> contents=new ArrayList<>();allNodes(parent,contents,new int[]{150},0);boolean another=false;for(AccessibilityNodeInfo item:contents){String body=QuestionParser.optionBody(nodeText(item));if(!body.equals(wanted)&&(frame.sourceQuestion.options.contains(body)||heading(item))){another=true;break;}}if(another)break;target=parent;}
            if((requireVisible&&!target.isVisibleToUser())||target.getWindowId()!=windowId||!PACKAGE.contentEquals(target.getPackageName()==null?"":target.getPackageName()))continue;
            if(!found.contains(target))found.add(target);
        }
        if(found.isEmpty()){
            // WebView can split a formula, subscript or styled text across multiple children.
            // Bind only the enclosing row whose letter and complete text both match.
            for(AccessibilityNodeInfo label:frame.nodes){
                if(!String.valueOf((char)('A'+index)).equals(optionLabel(label)))continue;
                AccessibilityNodeInfo row=label.getParent();
                if(row==null||!frame.nodes.contains(row)||!row.isEnabled()||row.getWindowId()!=windowId
                        ||(requireVisible&&!row.isVisibleToUser()))continue;
                if(wanted.equals(inlineBody(label,null))){
                    if(!found.contains(row))found.add(row);
                    continue;
                }
                List<AccessibilityNodeInfo> descendants=new ArrayList<>();
                allNodes(row,descendants,new int[]{150},0);
                List<String> parts=new ArrayList<>();
                boolean valid=true;
                for(AccessibilityNodeInfo child:descendants){
                    if(child.getWindowId()!=windowId||child.isEditable()||heading(child)||questionImage(child)){
                        valid=false;break;
                    }
                    String part=nodeText(child);
                    if(!part.isEmpty())parts.add(part);
                }
                if(valid&&QuestionParser.matchesSplitOption(index,wanted,parts)&&!found.contains(row))found.add(row);
            }
        }
        if(found.size()!=1)throw new Exception("无法唯一定位选项 "+(char)('A'+index)+"，请人工点选。");return found.get(0);
    }
    enum Selection {
        UNKNOWN, CHECKED, UNCHECKED, CONFLICT;
        Selection merge(Selection other){
            if(other==UNKNOWN)return this;
            if(this==UNKNOWN||this==other)return other;
            return CONFLICT;
        }
    }
    static Selection describedSelection(String description){
        switch(Question.clean(description).toLowerCase(Locale.ROOT)){
            case "选中":case "已选中":case "已选择":case "已勾选":case "selected":case "checked":return Selection.CHECKED;
            case "未选中":case "未选择":case "未勾选":case "not selected":case "unchecked":case "not checked":return Selection.UNCHECKED;
            default:return Selection.UNKNOWN;
        }
    }
    private static Selection selection(AccessibilityNodeInfo node){
        CharSequence description=node.getStateDescription();
        Selection state=describedSelection(description==null?null:description.toString());
        if(node.isCheckable())state=state.merge(node.isChecked()?Selection.CHECKED:Selection.UNCHECKED);
        if(node.isSelected())state=state.merge(Selection.CHECKED);
        for(int i=0;i<node.getChildCount()&&state!=Selection.CONFLICT;i++){
            AccessibilityNodeInfo child=node.getChild(i);
            if(child!=null)state=state.merge(selection(child));
        }
        return state;
    }
    public static Boolean checked(AccessibilityNodeInfo node){
        Selection state=selection(node);
        if(state==Selection.CHECKED)return true;
        if(state==Selection.UNCHECKED)return false;
        return null;
    }
    public static List<AccessibilityNodeInfo> inputs(Frame frame){List<AccessibilityNodeInfo> result=new ArrayList<>();for(AccessibilityNodeInfo node:frame.nodes)if(node.isEditable())result.add(node);result.sort(Comparator.comparingInt(n->{Rect r=new Rect();n.getBoundsInScreen(r);return r.top;}));return result;}
    private ScreenReader(){}
}
