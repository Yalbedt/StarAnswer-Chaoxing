package cn.local.studyhelper;

import org.json.JSONArray;
import org.json.JSONObject;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.text.Normalizer;
import java.util.*;

public final class Question {
    public final String title, type,imageKey;
    public final List<String> options;
    public final int blanks;
    public Question(String title, String type, List<String> options, int blanks) {
        this(title,type,options,blanks,"");
    }
    public Question(String title,String type,List<String> options,int blanks,String imageKey){
        this.title = clean(title); this.type = type;
        this.imageKey=imageKey==null?"":imageKey;if(!this.imageKey.isEmpty()&&!this.imageKey.matches("[0-9a-f]{64}"))throw new IllegalArgumentException("图片题标识无效。");
        List<String> copy = new ArrayList<>(); for (String option : options) copy.add(clean(option));
        this.options = Collections.unmodifiableList(copy); this.blanks = blanks;
    }
    public static String clean(String s) { return Normalizer.normalize(s == null ? "" : s, Normalizer.Form.NFC).replaceAll("\\s+", " ").trim(); }
    public static String digest(String s) {
        try { byte[] hash=MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8)); StringBuilder b=new StringBuilder(); for(byte v:hash)b.append(String.format(Locale.ROOT,"%02x",v&255)); return b.toString(); }
        catch(Exception e){throw new IllegalStateException(e);}
    }
    public String identity() throws Exception {
        List<String> sorted=new ArrayList<>(options); Collections.sort(sorted);
        JSONArray fields=new JSONArray().put(type).put(title).put(new JSONArray(sorted)).put(blanks);if(visual())fields.put(imageKey);return digest(fields.toString());
    }
    public String snapshot() throws Exception { return digest(identity()+new JSONArray(options)); }
    public JSONObject json() throws Exception {JSONObject result=new JSONObject().put("title",title).put("type",type).put("options",new JSONArray(options)).put("blankCount",blanks);if(visual())result.put("imageKey",imageKey);return result;}
    public static Question fromJson(JSONObject value) throws Exception {List<String> options=new ArrayList<>();JSONArray a=value.getJSONArray("options");for(int i=0;i<a.length();i++)options.add(a.getString(i));return new Question(value.getString("title"),value.getString("type"),options,value.optInt("blankCount"),value.optString("imageKey"));}
    public boolean visual(){return !imageKey.isEmpty();}
    boolean repeatedOptions(){return choice()&&new HashSet<>(options).size()!=options.size();}
    boolean matchesLabeledRow(int index,String marker,String body){
        return index>=0&&index<options.size()&&String.valueOf((char)('A'+index)).equals(QuestionParser.optionLetter(marker))
                &&QuestionParser.optionBody(marker).isEmpty()&&!clean(body).isEmpty()&&options.get(index).equals(clean(body));
    }
    public boolean choice() { return type.equals("单选题") || type.equals("多选题") || type.equals("判断题"); }
    public String validateAnswer(String raw) throws Exception {
        String answer=(raw==null?"":raw).trim();
        if(answer.isEmpty())throw new Exception("模型没有返回答案。");
        if(answer.length()>40000)throw new Exception("答案过长，请手动核对。");
        if(choice()){
            if(type.equals("判断题") && options.size()==2) {
                Boolean truth=truthValue(answer);if(truth!=null)answer=truthLetter(truth);
            }
            answer=answer.toUpperCase(Locale.ROOT).replaceAll("[\\s,，、;；|]", "");
            if(!answer.matches("[A-H]+") || (type.equals("单选题")||type.equals("判断题")) && answer.length()!=1)throw new Exception("选项答案格式不完整，未执行点选。");
            TreeSet<Character> letters=new TreeSet<>(); for(char ch:answer.toCharArray()){if(ch-'A'>=options.size())throw new Exception("答案包含页面上没有的选项。");letters.add(ch);}
            StringBuilder b=new StringBuilder();for(char ch:letters)b.append(ch);return b.toString();
        }
        if(type.equals("填空题")) {
            String[] parts=answer.split("\\|",-1);
            if(blanks>0 && parts.length!=blanks)throw new Exception("答案数量与页面填空数量不一致，未执行填写。");
            for(String part:parts)if(part.replaceAll("[\\s\\p{Z}\\u200B-\\u200D\\u2060\\uFEFF]","").isEmpty())
                throw new Exception("填空答案有空项，未执行填写。");
        }
        return answer;
    }
    public static Boolean truthValue(String text){String value=clean(text).toLowerCase(Locale.ROOT);if(Arrays.asList("对","正确","是","true","t","yes","√","✓").contains(value))return true;if(Arrays.asList("错","错误","否","false","f","no","×","✗").contains(value))return false;return null;}
    private String truthLetter(boolean value) throws Exception {
        String found=null;for(int i=0;i<options.size();i++)if(Boolean.valueOf(value).equals(truthValue(options.get(i)))){if(found!=null)throw new Exception("判断题选项含义重复，请人工确认。");found=String.valueOf((char)('A'+i));}
        if(found==null)throw new Exception("无法确定判断题选项，请人工确认。");return found;
    }
    public List<String> selectedTexts(String answer) throws Exception {
        String checked=validateAnswer(answer);List<String> selected=new ArrayList<>();
        if(choice()){if(new HashSet<>(options).size()!=options.size())throw new Exception("选项文字重复，无法可靠缓存或自动填答。");for(char ch:checked.toCharArray())selected.add(options.get(ch-'A'));}
        else selected.add(checked);
        return selected;
    }
    public String remap(List<String> selected) throws Exception {
        if(!choice())return validateAnswer(selected.isEmpty()?"":selected.get(0));
        if(new HashSet<>(options).size()!=options.size())throw new Exception("选项文字重复。");
        StringBuilder b=new StringBuilder(); for(String text:selected){int n=options.indexOf(text);if(n<0)throw new Exception("缓存选项与当前题目不匹配。");b.append((char)('A'+n));}return validateAnswer(b.toString());
    }
    public static String parseAnswer(String text) throws Exception {
        String value=text.trim(); if(value.startsWith("```"))value=value.replaceFirst("^```(?:json)?\\s*", "").replaceFirst("\\s*```$", "");
        try { JSONObject o=new JSONObject(value); Object answer=o.opt("answer"); if(answer instanceof JSONArray){JSONArray a=(JSONArray)answer;List<String> strings=new ArrayList<>();for(int i=0;i<a.length();i++)strings.add(a.getString(i));return String.join("|",strings);} if(answer instanceof String)return (String)answer; }
        catch(Exception ignored) { }
        if(value.matches("[A-Ha-h](?:[\\s,，、;；|]*[A-Ha-h])*"))return value;
        throw new Exception("模型没有返回完整的 answer 字段，未缓存或填答。");
    }
}
