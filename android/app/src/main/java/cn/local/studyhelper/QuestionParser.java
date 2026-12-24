package cn.local.studyhelper;

import java.util.*;
import java.util.regex.*;

public final class QuestionParser {
    private static final Map<String,String> TYPES=new LinkedHashMap<>();
    private static final Pattern HEADER;

    static final class IncompleteText extends Exception {
        IncompleteText(String message) { super(message); }
    }

    static {
        for(String name:Arrays.asList("单项选择题","单项选择","单选题"))TYPES.put(name,"单选题");
        for(String name:Arrays.asList("不定项选择题","多项选择题","多项选择","多选题"))TYPES.put(name,"多选题");
        for(String name:Arrays.asList("判断正误题","判断题"))TYPES.put(name,"判断题");
        TYPES.put("填空题","填空题");
        for(String name:Arrays.asList("简答题","论述题","问答题","计算题","解答题","证明题","翻译题","名词解释题","名词解释","作文题","写作题"))TYPES.put(name,"简答题");
        List<String> names = new ArrayList<>();

        TYPES.put("单选","单选题"); TYPES.put("多选","多选题");
        for (String name : TYPES.keySet()) {
            List<String> letters = new ArrayList<>();
            for (char c : name.toCharArray()) letters.add(Pattern.quote(String.valueOf(c)));
            names.add(String.join("\\s*", letters));
        }
        HEADER=Pattern.compile("^\\s*(?:(?:第\\s*)?\\p{Nd}+\\s*(?:[.,，、．。·:：)）]|题)?\\s*)?[（(【\\[]?\\s*("+String.join("|",names)+")(?:\\s*[,，]?\\s*\\p{Nd}+(?:[.．]\\p{Nd}+)?\\s*分(?=[\\s）)】\\]:：]|$))?(?:\\s*[）)】\\]]\\s*|(?=\\s|[:：（(]|$))\\s*[:：]?\\s*");
    }
    private static Matcher header(String text){return HEADER.matcher((text==null?"":text).replace('\u00a0',' ').replace('\u3000',' '));}
    private static String matchedType(Matcher match) {
        return TYPES.get(match.group(1).replaceAll("\\s+", ""));
    }

    // Join adjacent OCR fragments only when the entire result forms a known heading.
    static List<Line> joinHeadingFragments(List<Line> raw) {
        List<Line> lines = new ArrayList<>(raw);
        lines.sort(Comparator.comparingInt(l -> l.left));
        for (int i = 0; i < lines.size(); i++) {
            Line joined = lines.get(i);
            if (joined.editable || joined.text.length() > 15) continue;
            List<Line> fragments = new ArrayList<>();
            for (int j = i + 1; j < lines.size() && fragments.size() < 7; j++) {
                Line next = lines.get(j);
                int gap = next.left - joined.right;
                if (gap > joined.bottom - joined.top) break;
                if (gap < -4 || next.editable || !sameRow(joined, next)) continue;
                if (next.text.length() > 15 || isHeading(joined.text) && isHeading(next.text)) break;
                joined = new Line(joined.text + next.text, joined.left, Math.min(joined.top, next.top),
                        next.right, Math.max(joined.bottom, next.bottom), false);
                fragments.add(next);
                if (header(joined.text).matches()) {
                    lines.set(i, joined);
                    lines.removeAll(fragments);
                    i--;
                    break;
                }
            }
        }
        lines.sort(Comparator.comparingInt((Line l) -> l.top).thenComparingInt(l -> l.left));
        return lines;
    }

    static void mergeHeading(List<Line> original, List<Line> enlarged, int left, int top, int scale) throws Exception {
        String type = visualHeading(enlarged);
        if (type == null) return;
        for (Line line : enlarged) {
            if (!type.equals(headingType(line.text))) continue;
            Line heading = new Line(line.text, left + line.left / scale, top + line.top / scale,
                    left + line.right / scale, top + line.bottom / scale, false);
            original.removeIf(old -> !old.editable && sameRow(old, heading)
                    && old.left < heading.right && old.right > heading.left);
            original.add(heading);
            return;
        }
    }

    /** Share heading recognition with native tree discovery; do not limit long passages to 180 characters. */
    public static boolean isHeading(String text){return header(text).find();}
    public static String headingType(String text){Matcher m=header(text);return m.find()?matchedType(m):null;}
    public static String canonicalType(String type){if ("单选".equals(type)||"多选".equals(type))return null;return TYPES.get(java.text.Normalizer.normalize(type==null?"":type.trim(),java.text.Normalizer.Form.NFKC));}
    /** OCR may identify the heading even when a formula cannot be transcribed as text. */
    public static String visualHeading(List<Line> raw) throws Exception {
        String type=null;int count=0;
        for(Line line:ordered(raw)){String text=Question.clean(line.text);if(text.matches("^(我的答案|正确答案|参考答案|答案解析).*"))throw new Exception("这是答案或解析页面，未执行自动填答。");String found=headingType(text);if(found!=null){type=found;count++;}}
        if(count>1)throw new Exception("当前显示了多道题，请只显示一道完整题目后再试。");return count==1?type:null;
    }
    public static boolean inputPrompt(String text){return Question.clean(text).matches("^(?:请输入答案|请输入你的答案|请输入您的答案|点击输入答案)$");}
    /** A leading English article such as "A student" is content, not an option marker. */
    public static String optionLetter(String text){String t=Question.clean(text);if(t.isEmpty())return null;char first=t.charAt(0);if(first>='Ａ'&&first<='Ｈ')first=(char)('A'+first-'Ａ');if(first<'A'||first>'H')return null;return t.length()==1||".．、:：)）".indexOf(t.charAt(1))>=0?String.valueOf(first):null;}
    public static String optionBody(String text){String t=Question.clean(text);return optionLetter(t)==null?t:t.substring(1).replaceFirst("^[.．、:：)）]+\\s*","");}
    // WebView can expose individual subscript/superscript runs as separate nodes.
    // Join touching runs within one proven option body, never across option rows.
    static String inlineOption(List<Line> parts) {
        if(parts.size()<2)return null;
        StringBuilder text=new StringBuilder();
        Line prev=null;
        for(Line part:parts){
            if(part.editable||part.text.isEmpty()||part.right<=part.left||part.bottom<=part.top)return null;
            if(prev!=null){
                int height=Math.min(prev.bottom-prev.top,part.bottom-part.top);
                int overlap=Math.min(prev.bottom,part.bottom)-Math.max(prev.top,part.top);
                int gap=part.left-prev.right;
                if(overlap<height/3||part.left<=prev.left||gap < -height/3)return null;
                if(gap>height/4)text.append(' ');
            }
            text.append(part.text);
            prev=part;
        }
        return Question.clean(text.toString());
    }

    static boolean matchesSplitOption(int index,String expected,List<String> texts) {
        if(index<0||index>=8||texts.size()<3)return false;
        String letter=optionLetter(texts.get(0));
        if(letter==null||letter.charAt(0)!='A'+index||!optionBody(texts.get(0)).isEmpty())return false;
        for(int i=1;i<texts.size();i++){
            if(Question.clean(texts.get(i)).isEmpty()||optionLetter(texts.get(i))!=null)return false;
        }
        return Question.clean(String.join(" ",texts.subList(1,texts.size()))).equals(Question.clean(expected));
    }

    public static final class Line {
        public final String text; public final int left,top,right,bottom; public final boolean editable;
        public Line(String text,int left,int top,int right,int bottom,boolean editable){this.text=text==null?"":text.trim();this.left=left;this.top=top;this.right=right;this.bottom=bottom;this.editable=editable;}
    }
    private static String label(String text){String s=java.text.Normalizer.normalize(text.trim(),java.text.Normalizer.Form.NFKC);return s.matches("^[A-H][.、:：)）]?$")?s.substring(0,1):null;}
    private static boolean sameRow(Line a,Line b){int overlap=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);int smaller=Math.min(a.bottom-a.top,b.bottom-b.top);return smaller>0&&overlap>=smaller*0.55;}
    private static List<Line> ordered(List<Line> raw){
        List<Line> expanded=new ArrayList<>();
        for(Line line:raw){if(line.editable){expanded.add(line);continue;}String[] rows=line.text.split("\\R");int height=Math.max(1,(line.bottom-line.top)/Math.max(1,rows.length));for(int i=0;i<rows.length;i++)if(!rows[i].trim().isEmpty())expanded.add(new Line(rows[i],line.left,line.top+i*height,line.right,i==rows.length-1?line.bottom:line.top+(i+1)*height,false));}
        expanded.sort(Comparator.comparingInt((Line l)->l.top).thenComparingInt(l->l.left));
        List<Line> lines=new ArrayList<>();for(Line line:expanded){boolean duplicate=false;for(Line previous:lines)if(!line.editable&&!previous.editable&&Question.clean(line.text).equals(Question.clean(previous.text))&&sameRow(line,previous)){duplicate=true;break;}if(!duplicate)lines.add(line);}
        Set<Line> used=Collections.newSetFromMap(new IdentityHashMap<>());List<Line> combined=new ArrayList<>();
        // Vivo WebView exposes option text a few pixels above its separate letter.
        // Pair by row overlap and horizontal location before any vertical sort.
        for(Line letter:lines){String mark=label(letter.text);if(mark==null||letter.editable)continue;Line body=null;double best=Double.MAX_VALUE;
            for(Line candidate:lines){if(candidate==letter||candidate.editable||used.contains(candidate)||candidate.left<letter.right-3||label(candidate.text)!=null||!sameRow(letter,candidate))continue;
                double score=Math.abs((candidate.top+candidate.bottom)-(letter.top+letter.bottom))+(candidate.left-letter.right)*0.02;
                if(score<best){best=score;body=candidate;}
            }
            if(body!=null){used.add(letter);used.add(body);combined.add(new Line(mark+". "+Question.clean(body.text),Math.min(letter.left,body.left),Math.min(letter.top,body.top),Math.max(letter.right,body.right),Math.max(letter.bottom,body.bottom),false));}
        }
        for(Line line:lines)if(!used.contains(line))combined.add(line);combined.sort(Comparator.comparingInt((Line l)->l.top).thenComparingInt(l->l.left));return combined;
    }
    public static Question parse(List<Line> raw) throws Exception {return parse(raw,true);}
    // Only for OCR fallback. Do not reinterpret ordinary native strings like "A型血".
    static Question parseOcr(List<Line> raw) throws Exception {
        try{return parse(raw,false);}
        catch(IncompleteText initial){
            List<Line> ordered=new ArrayList<>(raw);
            ordered.sort(Comparator.comparingInt(l->l.top));
            List<Line> rebuilt=new ArrayList<>();
            int count=0, startX=0, firstHeight=0, bottom=0;
            boolean headingSeen=false, stemSeen=false, footer=false;
            for(Line line:ordered){
                String text=Question.clean(line.text);
                if(isHeading(text)){headingSeen=true;rebuilt.add(line);continue;}
                if(!headingSeen||text.isEmpty()){rebuilt.add(line);continue;}
                if(!stemSeen&&count==0&&text.matches("^[A-HＡ-Ｈ]?(?:取消)?标记[)）]?$"))continue;
                if(text.matches("^(上一题|下一题|交卷|提交|答题卡|保存).*"))footer=true;
                if(footer){rebuilt.add(line);continue;}
                if(text.matches("^[A-HＡ-Ｈ]\\p{IsHan}.*")){
                    int mark=text.charAt(0);
                    int index=mark>='Ａ'?mark-'Ａ':mark-'A';
                    if(!stemSeen||index!=count||line.bottom<=line.top||line.top<bottom||line.editable)throw initial;
                    if(count==0){startX=line.left;firstHeight=line.bottom-line.top;}
                    if(Math.abs(startX-line.left)>firstHeight)throw initial;
                    bottom=line.bottom;
                    rebuilt.add(new Line((char)('A'+count)+". "+text.substring(1),line.left,line.top,line.right,line.bottom,false));
                    count++;
                }else{
                    if(count>0)throw initial;
                    if(text.length()>1)stemSeen=true;
                    rebuilt.add(line);
                }
            }
            if(count<3)throw initial;
            Question q=parse(rebuilt,false);
            if(!q.choice()||q.options.size()!=count)throw initial;
            return q;
        }
    }
    public static Question parse(List<Line> raw,boolean requireInputs) throws Exception {
        List<Line> lines=ordered(raw);
        List<String> texts=new ArrayList<>();int inputs=0;for(Line line:lines){if(line.editable){inputs++;continue;}String text=Question.clean(line.text);if(text.isEmpty())continue;if(texts.isEmpty()||!texts.get(texts.size()-1).equals(text))texts.add(text);}
        int start=-1,headers=0;String type="";
        for(int i=0;i<texts.size();i++){Matcher m=header(texts.get(i));if(m.find()){headers++;if(start<0){start=i;type=matchedType(m);}}}
        if(headers>1)throw new Exception("当前显示了多道题，请只显示一道完整题目后再试。");
        if(start<0)throw new IncompleteText("没有识别到题型，请完整显示题目；也可导入截图并手动核对。");
        boolean choiceType="单选题".equals(type)||"多选题".equals(type)||"判断题".equals(type);
        List<String> stem=new ArrayList<>(),options=new ArrayList<>();StringBuilder current=null;int nextLetter=0;
        for(int i=start;i<texts.size();i++){
            String t=texts.get(i);
            if(!choiceType&&!stem.isEmpty()&&inputPrompt(t))continue;
            if(t.matches("^(标记|取消标记|收藏|取消收藏)$")||t.matches("^[（(]\\s*[0-9.]+\\s*分[）)]$")||t.matches("^\\d+[.、．]$"))continue;
            if(t.matches("^(上一题|下一题|提交|交卷|答题卡|返回|保存|题目纠错)(.*)$"))break;
            // A separate footer follows a completed option; the same text may itself be an option's first body.
            if(current!=null&&!Question.clean(current.toString()).isEmpty()&&t.matches("^(?:已经是最后一题了[。！]?|下一步)$"))break;
            if(t.matches("^(我的答案|正确答案|参考答案|答案解析).*"))throw new Exception("这是答案或解析页面，未执行自动填答。");
            if(type.equals("判断题") && Question.truthValue(t)!=null){if(current!=null){if(current.length()>0)current.append(' ');current.append(t);}else options.add(t);continue;}
            String letter=choiceType?optionLetter(t):null;
            if(letter!=null){
                int index=letter.charAt(0)-'A';if(index!=nextLetter)throw new IncompleteText("选项不完整或顺序不清，请完整显示选项。");
                if(current!=null)options.add(Question.clean(current.toString()));current=new StringBuilder(optionBody(t));nextLetter++;continue;
            }
            if(current!=null){if(current.length()>0)current.append(' ');current.append(t);}
            else {if(i==start){Matcher m=header(t);if(m.find())t=t.substring(m.end());t=t.replaceFirst("^\\s*[（(]共[^）)]*题[^）)]*[）)]", "").replaceFirst("^\\s*[（(][0-9.]+\\s*分[）)]", "").trim();}if(!t.isEmpty())stem.add(t);}
        }
        if(current!=null)options.add(Question.clean(current.toString()));
        String title=Question.clean(String.join(" ",stem));if(title.length()<2)throw new IncompleteText("题干不完整，请重新识别。");
        Question q=new Question(title,type,options,type.equals("填空题")?inputs:0);
        if(q.choice() && (options.size()<2||options.size()>8||options.stream().anyMatch(String::isEmpty)))throw new IncompleteText("选项没有完整识别，未请求模型或填答。");
        if(requireInputs && !q.choice() && inputs==0)throw new Exception("当前页面未提供可填写的输入框，请在正式答题页识别。");
        return q;
    }
}
