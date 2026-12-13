package cn.local.studyhelper;

import org.junit.Test;
import static org.junit.Assert.*;
import java.util.*;

public class OcrBindingTest {
    @Test public void croppedChineseStemUsesTheNativeTextForTheMatchedRows() {
        String stem = "房性期前收缩心电图特征中，下列描述正确的是";
        assertTrue(OcrBinding.matchesPrintedChineseStem(stem, "房性期前收编心电图特征中,下列描述正确的"));
        assertFalse(OcrBinding.matchesPrintedChineseStem(stem, "房性期前收缩心电图特征中，下列描述不确的是"));
        assertFalse(OcrBinding.matchesPrintedChineseStem(stem, "房性期前收缩"));
        assertFalse(OcrBinding.matchesPrintedChineseStem(stem, "室性心动过速心电图特征中，下列描述正确的是"));
    }
    @Test public void numberedShortHeadingAndClinicalStem() {
        assertEquals("单选题", QuestionParser.headingType("5.单选"));
        assertNull(QuestionParser.headingType("单选药物"));
        String stem = "王女士，32岁，胸闷反复发作，室间隔与左心室后壁厚度为1.7:1，诊断为肥厚型心肌病（梗阻性）";
        String printed = stem.replace("（梗阻性）", "(模阻性)");
        assertTrue(OcrBinding.matchesPrintedChineseStem(stem, printed));
        assertFalse(OcrBinding.matchesPrintedChineseStem(stem, printed.replace("1.7", "1.1")));
    }
    interface Checked {void run() throws Exception;}
    static void rejects(Checked action) throws Exception {try{action.run();fail("Expected rejection");}catch(AssertionError error){throw error;}catch(Exception expected){}}
    static Question nativeChoice(){return new Question("\ue001\ue002\ue003","单选题",Arrays.asList("\ue010","\ue011","\ue012","\ue013","\ue014"),0);}
    static Question ocrChoice(){return new Question("请按题干选择对应项目。","单选题",Arrays.asList("项目甲","项目乙","项目丙","项目丁","项目戊"),0);}
    @Test public void detectsPrivateUseInTitleAndAnyOptionAcrossUnicodePlanes(){
        assertTrue(OcrBinding.needed(nativeChoice()));
        for(String value:Arrays.asList("\ue000","\uf8ff",new String(Character.toChars(0xf0000)),new String(Character.toChars(0x100000))))assertTrue(OcrBinding.needed(new Question("完整的中文题干。","多选题",Arrays.asList("甲",value),0)));
    }
    @Test public void detectsReplacementObjectsAndBrokenSurrogates(){
        for(String value:Arrays.asList("\ufffd","\ufffc","\ud800","\udfff"))assertTrue(OcrBinding.needed(new Question("题干"+value,"简答题",Collections.emptyList(),0)));
    }
    @Test public void normalChineseMathAndValidSupplementarySymbolsDoNotTriggerOcr(){
        String text="已知 𝑥²＋α≤∞，求 √2 的近似值？😀";
        assertFalse(OcrBinding.needed(new Question(text,"单选题",Arrays.asList("π","½","≥","−","×"),0)));assertFalse(OcrBinding.needed(null));
    }
    @Test public void fiveOptionBindingKeepsExactRecognizedOrderAndNativeObjectUnchanged() throws Exception {
        Question raw=nativeChoice(),recognized=ocrChoice();String snapshot=raw.snapshot();Question bound=OcrBinding.bind(raw,recognized);
        assertEquals(recognized.title,bound.title);assertEquals(recognized.options,bound.options);assertEquals("单选题",bound.type);assertEquals(snapshot,raw.snapshot());assertNotEquals(raw.snapshot(),bound.snapshot());assertEquals(Arrays.asList("项目乙","项目丁"),new Question(bound.title,"多选题",bound.options,0).selectedTexts("BD"));
    }
    @Test public void normalizationIsLimitedToKnownTypeWrappersWhitespaceAndAliases() throws Exception {
        Question raw=new Question("\ue001\ue002"," （ 单选题 ） ",nativeChoice().options,0);Question read=new Question(ocrChoice().title,"【单选题】",ocrChoice().options,0);assertEquals("单选题",OcrBinding.bind(raw,read).type);
        Question essay=new Question("\ue001\ue002","论述题",Collections.emptyList(),0);Question answer=new Question("请解释这个完整测试问题。","问答题",Collections.emptyList(),0);assertEquals("简答题",OcrBinding.bind(essay,answer).type);
    }
    @Test public void unknownAndMismatchedTypesAreRejected() throws Exception {
        for(String type:Arrays.asList("选择题","单选","其他题","", "单选题（2分）"))rejects(()->OcrBinding.bind(nativeChoice(),new Question(ocrChoice().title,type,ocrChoice().options,0)));
        rejects(()->OcrBinding.bind(nativeChoice(),new Question(ocrChoice().title,"多选题",ocrChoice().options,0)));rejects(()->OcrBinding.bind(null,ocrChoice()));rejects(()->OcrBinding.bind(nativeChoice(),null));
    }
    @Test public void missingTooManyAndMismatchedChoiceCountsAreRejected() throws Exception {
        for(List<String> options:Arrays.asList(Collections.<String>emptyList(),Collections.singletonList("甲"),Arrays.asList("甲","乙"),Arrays.asList("一","二","三","四","五","六","七","八","九")))rejects(()->OcrBinding.bind(nativeChoice(),new Question(ocrChoice().title,"单选题",options,0)));
        rejects(()->OcrBinding.bind(new Question("\ue001\ue002","单选题",Collections.singletonList("\ue010"),0),new Question("完整题干。","单选题",Collections.singletonList("甲"),0)));
    }
    @Test public void emptyDuplicateAndGarbledOcrOptionsCannotBind() throws Exception {
        for(String replacement:Arrays.asList("","  ","项目甲","\ue000","\ufffd","\ud800","含\u0000控制")){
            List<String> options=new ArrayList<>(ocrChoice().options);options.set(4,replacement);rejects(()->OcrBinding.bind(nativeChoice(),new Question(ocrChoice().title,"单选题",options,0)));
        }
    }
    @Test public void missingMetadataOnlyAndGarbledTitlesAreRejected() throws Exception {
        for(String title:Arrays.asList("","  ","?","？？？","1.","单选题","\ue001\ue002","文字\ufffd","文字\ud800"))rejects(()->OcrBinding.bind(nativeChoice(),new Question(title,"单选题",ocrChoice().options,0)));
    }
    @Test public void fillBlankBindingRetainsNativeCountRatherThanOcrGuess() throws Exception {
        Question raw=new Question("\ue001\ue002","填空题",Collections.emptyList(),3),recognized=new Question("请按顺序填写三个测试项目。","填空题",Collections.emptyList(),0);Question bound=OcrBinding.bind(raw,recognized);assertEquals(3,bound.blanks);assertTrue(bound.options.isEmpty());assertEquals("甲|乙|丙",bound.validateAnswer("甲|乙|丙"));rejects(()->bound.validateAnswer("甲|乙"));
        rejects(()->OcrBinding.bind(new Question(raw.title,"填空题",Collections.emptyList(),0),recognized));rejects(()->OcrBinding.bind(new Question(raw.title,"填空题",Collections.emptyList(),-1),recognized));
    }
    @Test public void essayBindingKeepsNativeCountAndDoesNotInventChoiceOptions() throws Exception {
        Question raw=new Question("\ue001\ue002","简答题",Collections.emptyList(),0),recognized=new Question("请完整说明这个测试现象的原因。","简答题",Collections.emptyList(),9);Question bound=OcrBinding.bind(raw,recognized);assertEquals(0,bound.blanks);assertTrue(bound.options.isEmpty());assertEquals(recognized.title,bound.title);
        rejects(()->OcrBinding.bind(raw,new Question(recognized.title,"简答题",Arrays.asList("甲","乙"),0)));
    }
    @Test public void judgmentRequiresExactlyTwoIndexedOptions() throws Exception {
        Question raw=new Question("\ue001\ue002","判断题",Arrays.asList("\ue010","\ue011"),0),recognized=new Question("请判断测试说法是否成立。","判断题",Arrays.asList("错误","正确"),0);Question bound=OcrBinding.bind(raw,recognized);assertEquals("B",bound.validateAnswer("正确"));
        rejects(()->OcrBinding.bind(new Question(raw.title,"判断题",Arrays.asList("一","二","三"),0),new Question(recognized.title,"判断题",Arrays.asList("正确","错误","未知"),0)));
    }
}
