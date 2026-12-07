package cn.local.studyhelper;

import java.util.*;
import java.util.regex.*;

/** Only a unique, visible, explicit correct-answer field can establish a published answer. */
public final class PublishedAnswers {
    public static final class Field {
        public final String text;public final boolean visible;
        public Field(String text,boolean visible){this.text=text==null?"":text;this.visible=visible;}
    }
    public static final class Block {
        public final Question question;public final List<Field> fields;public final int index;public final boolean unsupportedVisuals;
        public Block(Question question,List<Field> fields,int index,boolean unsupportedVisuals){this.question=question;this.fields=fields==null?Collections.emptyList():new ArrayList<>(fields);this.index=index;this.unsupportedVisuals=unsupportedVisuals;}
    }
    public static final class Item {
        public final Question question;public final String answer,mine;public final int index;public final boolean mineKnown;
        public Item(Question question,String answer,String mine,int index) throws Exception {if(question==null)throw new Exception("题目信息缺失。");this.question=question;this.answer=question.validateAnswer(answer);question.selectedTexts(this.answer);this.mineKnown=mine!=null;this.mine=mine==null?"":Question.clean(mine);this.index=index;}
    }
    public static final class Skipped {public final int index;public final String reason;Skipped(int index,String reason){this.index=index;this.reason=reason;}}
    public static final class Scan {
        public final int total;public final List<Item> items;public final List<Skipped> skipped;
        Scan(int total,List<Item> items,List<Skipped> skipped){this.total=total;this.items=Collections.unmodifiableList(items);this.skipped=Collections.unmodifiableList(skipped);}
    }
    private static final Pattern CORRECT=Pattern.compile("^正确答案\\s*[:：]\\s*(.*)$");
    private static final Pattern MINE=Pattern.compile("^(?:我的答案|学生答案|你的答案)\\s*[:：]\\s*(.*)$");
    private static String fieldValue(List<String> fields,int index,String inline){
        if(!inline.isEmpty())return inline;
        if(index+1>=fields.size())return "";String next=fields.get(index+1);
        return next.matches("^(?:正确答案|我的答案|学生答案|你的答案|答案解析|参考答案|解析|得分|教师评语).*" )?"":next;
    }
    public static Scan scan(List<Block> blocks){
        List<Item> items=new ArrayList<>();List<Skipped> skipped=new ArrayList<>();if(blocks==null)return new Scan(0,items,skipped);
        for(Block block:blocks){int index=block==null?0:block.index;try{
            if(block==null||block.question==null)throw new Exception("题目结构不完整。");
            if(block.unsupportedVisuals)throw new Exception("图片或公式题需人工核对，暂不自动导入。");
            if(!Arrays.asList("单选题","多选题","判断题").contains(block.question.type))throw new Exception("此详情页题型暂不支持自动导入，请人工纠正。");
            List<String> visible=new ArrayList<>();for(Field field:block.fields)if(field!=null&&field.visible){String value=Question.clean(field.text);if(!value.isEmpty())visible.add(value);}
            int count=0;String answer="",mine=null;
            for(int i=0;i<visible.size();i++){Matcher correct=CORRECT.matcher(visible.get(i));if(correct.matches()){count++;answer=fieldValue(visible,i,correct.group(1));}Matcher submitted=MINE.matcher(visible.get(i));if(submitted.matches())mine=fieldValue(visible,i,submitted.group(1));}
            if(count!=1)throw new Exception("未公布唯一且可见的正确答案。");
            items.add(new Item(block.question,answer,mine,index));
        }catch(Exception error){skipped.add(new Skipped(index,error.getMessage()==null?"答案字段无法可靠读取。":error.getMessage()));}}
        return new Scan(blocks.size(),items,skipped);
    }
    private PublishedAnswers(){}
}
