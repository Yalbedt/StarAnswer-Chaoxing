package cn.local.studyhelper;

import java.text.Normalizer;
import java.util.*;

/** Binds OCR text to a separately retained native question without reordering its inputs. */
public final class OcrBinding {
    /** Native English remains authoritative; OCR may lose blank underscores or add punctuation. */
    public static boolean sameEnglishStem(String nativeText,String ocrText){
        if(nativeText==null||ocrText==null||damaged(nativeText)||damaged(ocrText))return false;
        int latin=0;for(int at=0;at<nativeText.length();){int cp=nativeText.codePointAt(at);at+=Character.charCount(cp);if(Character.UnicodeScript.of(cp)==Character.UnicodeScript.HAN||Character.getType(cp)==Character.MATH_SYMBOL||Character.getType(cp)==Character.OTHER_NUMBER||cp>=0x2070&&cp<=0x209f)return false;if(cp>='A'&&cp<='Z'||cp>='a'&&cp<='z')latin++;}
        if(latin<12||!numbers(nativeText).equals(numbers(ocrText)))return false;
        return lettersAndDigits(nativeText).equals(lettersAndDigits(ocrText));
    }
    private static List<String> numbers(String text){List<String> out=new ArrayList<>();java.util.regex.Matcher m=java.util.regex.Pattern.compile("[0-9]+(?:[.,:/−-][0-9]+)*").matcher(text);while(m.find())out.add(m.group());return out;}
    private static String lettersAndDigits(String text){StringBuilder out=new StringBuilder();for(int at=0;at<text.length();){int cp=text.codePointAt(at);at+=Character.charCount(cp);if(Character.isLetterOrDigit(cp))out.appendCodePoint(Character.toLowerCase(cp));}return out.toString();}
    private static boolean damaged(String text){
        if(text==null)return false;
        for(int offset=0;offset<text.length();){int cp=text.codePointAt(offset);offset+=Character.charCount(cp);
            if(Character.getType(cp)==Character.PRIVATE_USE||cp==0xfffd||cp==0xfffc||cp>=0xd800&&cp<=0xdfff)return true;
        }
        return false;
    }
    public static boolean needed(Question raw){if(raw==null)return false;if(damaged(raw.title))return true;for(String option:raw.options)if(damaged(option))return true;return false;}
    private static String type(String raw) throws Exception {
        String type=Normalizer.normalize(raw==null?"":raw,Normalizer.Form.NFKC).replaceAll("\\s+","").replaceAll("^[\\[【(]+|[\\]】)]+$","");
        String canonical=QuestionParser.canonicalType(type);if(canonical!=null)type=canonical;
        if(!Arrays.asList("单选题","多选题","判断题","填空题","简答题").contains(type))throw new Exception("题型未能可靠识别，未绑定 OCR 或填答。");return type;
    }
    private static String readable(String value) throws Exception {
        String text=Question.clean(value);if(text.isEmpty()||damaged(text))throw new Exception("OCR 文字缺失或仍含乱码，未请求模型或填答。");
        for(int offset=0;offset<text.length();){int cp=text.codePointAt(offset);offset+=Character.charCount(cp);if(Character.isISOControl(cp))throw new Exception("OCR 文字含无效控制字符，未绑定或填答。");}
        return text;
    }
    private static String title(String value) throws Exception {
        String title=readable(value);boolean content=false;for(int offset=0;offset<title.length();){int cp=title.codePointAt(offset);offset+=Character.charCount(cp);int kind=Character.getType(cp);if(Character.isLetterOrDigit(cp)||kind==Character.MATH_SYMBOL||kind==Character.OTHER_SYMBOL)content=true;}
        String comparable=Normalizer.normalize(title,Normalizer.Form.NFKC);
        if(title.codePointCount(0,title.length())<2||!content||comparable.matches("^(?:[0-9]+[.、)]?|第?[0-9]+题|单选题|多选题|判断题|填空题|简答题|论述题|问答题)$"))throw new Exception("OCR 题干不完整，未绑定或填答。");return title;
    }
    public static Question bind(Question nativeQuestion,Question recognized) throws Exception {
        if(nativeQuestion==null||recognized==null)throw new Exception("原生题目或 OCR 结果缺失，未绑定或填答。");
        String nativeType=type(nativeQuestion.type),ocrType=type(recognized.type);if(!nativeType.equals(ocrType))throw new Exception("OCR 题型与当前题目不一致，未绑定或填答。");
        if(nativeQuestion.blanks<0)throw new Exception("原生输入框数量无效，未绑定或填答。");String stem=title(recognized.title);List<String> options=new ArrayList<>();
        if(Arrays.asList("单选题","多选题","判断题").contains(nativeType)){
            int count=nativeQuestion.options.size();if(count<2||count>8||recognized.options.size()!=count||"判断题".equals(nativeType)&&count!=2)throw new Exception("OCR 选项数量与原生页面不一致，未绑定或填答。");
            Set<String> distinct=new HashSet<>();for(String option:recognized.options){String text=readable(option);if(!distinct.add(text))throw new Exception("OCR 选项文字重复，无法可靠按原顺序绑定。");options.add(text);}
        }else{
            if(!nativeQuestion.options.isEmpty()||!recognized.options.isEmpty())throw new Exception("文字题包含不匹配的选择项，未绑定或填答。");
            if("填空题".equals(nativeType)&&nativeQuestion.blanks==0)throw new Exception("没有可确认的原生填空框，未绑定或填答。");
        }
        return new Question(stem,nativeType,options,nativeQuestion.blanks);
    }
    private OcrBinding(){}
}
