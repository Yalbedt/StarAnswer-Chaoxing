package cn.local.studyhelper;

import org.json.*;
import org.junit.Test;
import java.util.*;
import static org.junit.Assert.*;

/** Synthetic in-memory payloads and transports only; no provider or private screenshot is contacted. */
public class VisionProtocolTest {
    @Test public void hiddenOptionBodiesNeedVisibleInkAndArePartOfTheAnswerKey() throws Exception {
        int[] body = new int[400 * 120];
        Arrays.fill(body, 0xffffffff);
        Arrays.fill(body, 0, 400, 0xff000000);
        assertFalse(VisionInput.hasVisibleBody(body, 400, 120));
        for (int y = 35; y < 80; y++) body[y * 400 + 56] = 0xff181818;
        assertTrue(VisionInput.hasVisibleBody(body, 400, 120));
        Question source = new Question("请解答图片中的单选题。", "单选题",
                Arrays.asList("参考 A 图", "参考 B 图"), 0, Question.digest("shared-stem"));
        String stem = Question.digest("formula"), a = Question.digest("0"), b = Question.digest("1");
        Question bound = VisionInput.bindContent(source, Arrays.asList(stem, a, b));
        VisionInput.verifyContent(bound, source, Arrays.asList(stem, a, b));
        assertNotEquals(bound.identity(), VisionInput.bindContent(source, Arrays.asList(stem, b, a)).identity());
        try {
            VisionInput.verifyContent(bound, source, Arrays.asList(stem, a, Question.digest("-1")));
            fail("An edited option must invalidate the prior image");
        } catch (Exception expected) {
            assertTrue(expected.getMessage().contains("图片内容已变化"));
        }
    }
    static VisionInput image() throws Exception {return new VisionInput(Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC"),"image/png");}
    static Question q(String id){return new Question("图片中的极限题","填空题",Collections.emptyList(),1,Question.digest(id));}
    @Test public void chatCarriesHighDetailImageWithText() throws Exception {JSONObject b=new JSONObject(ModelClient.build(CoreTest.settings("chat"),q("one"),image()).body);JSONArray c=b.getJSONArray("messages").getJSONObject(1).getJSONArray("content");assertEquals("text",c.getJSONObject(0).getString("type"));assertEquals(image().dataUrl,c.getJSONObject(1).getJSONObject("image_url").getString("url"));assertEquals(1000,b.getInt("max_tokens"));}
    @Test public void responsesCarriesInputImageAndDisablesStorage() throws Exception {JSONObject b=new JSONObject(ModelClient.build(CoreTest.settings("responses"),q("one"),image()).body);JSONArray c=b.getJSONArray("input").getJSONObject(0).getJSONArray("content");assertEquals("input_image",c.getJSONObject(1).getString("type"));assertEquals(image().dataUrl,c.getJSONObject(1).getString("image_url"));assertFalse(b.getBoolean("store"));assertEquals(1000,b.getInt("max_output_tokens"));}
    @Test public void anthropicUsesImageSourceBlock() throws Exception {JSONObject b=new JSONObject(ModelClient.build(CoreTest.settings("anthropic"),q("one"),image()).body),source=b.getJSONArray("messages").getJSONObject(0).getJSONArray("content").getJSONObject(0).getJSONObject("source");assertEquals("base64",source.getString("type"));assertEquals("image/png",source.getString("media_type"));assertEquals(image().base64,source.getString("data"));}
    @Test public void geminiUsesInlineImagePart() throws Exception {JSONObject b=new JSONObject(ModelClient.build(CoreTest.settings("gemini"),q("one"),image()).body),part=b.getJSONArray("contents").getJSONObject(0).getJSONArray("parts").getJSONObject(1).getJSONObject("inline_data");assertEquals("image/png",part.getString("mime_type"));assertEquals(image().base64,part.getString("data"));}
    @Test public void imageQuestionCannotSilentlyBecomeTextOnly() throws Exception {try{ModelClient.build(CoreTest.settings("chat"),q("one"));fail();}catch(Exception expected){assertTrue(expected.getMessage().contains("裁图"));}try{ModelClient.buildBatch(CoreTest.settings("chat"),Collections.singletonList(q("one")));fail();}catch(Exception expected){assertTrue(expected.getMessage().contains("裁图"));}}
    @Test public void pictureMetadataAndAnswerLibraryNeverIncludeBytes() throws Exception {CoreTest.Memory memory=new CoreTest.Memory();AnswerCache cache=new AnswerCache(memory);cache.put(q("one"),"model","1",false);String export=new CorrectionLibrary(memory).exportJson();assertTrue(export.contains("imageKey"));assertFalse(export.contains(image().base64));assertFalse(export.contains("data:image"));assertEquals(q("one").identity(),Question.fromJson(q("one").json()).identity());}
    @Test public void distinctFormulaResourcesCannotShareCachedAnswer() throws Exception {CoreTest.Memory memory=new CoreTest.Memory();AnswerCache cache=new AnswerCache(memory);cache.put(q("one"),"model","1",false);assertNull(cache.get(q("two"),"model"));assertNotEquals(q("one").identity(),q("two").identity());}
    @Test public void legacyTextIdentityStaysUnchanged() throws Exception {Question text=CoreTest.single();List<String> options=new ArrayList<>(text.options);Collections.sort(options);String prior=Question.digest(new JSONArray().put(text.type).put(text.title).put(new JSONArray(options)).put(text.blanks).toString());assertEquals(prior,text.identity());assertFalse(text.json().has("imageKey"));}
    @Test public void malformedOversizedOrMismatchedImagesAreRejected() throws Exception {for(String mime:Arrays.asList("image/svg+xml","text/plain","image/jpeg"))try{new VisionInput(Base64.getDecoder().decode(image().base64),mime);fail();}catch(Exception expected){}try{new VisionInput(new byte[4_000_001],"image/png");fail();}catch(Exception expected){}try{ModelClient.build(CoreTest.settings("chat"),CoreTest.single(),image());fail();}catch(Exception expected){}}
    @Test public void completeVisualResponseStillUsesNormalAnswerValidation() throws Exception {int[] requests={0};ModelClient client=new ModelClient((u,m,h,b,c)->{requests[0]++;assertTrue(b.contains("image_url"));return new Net.Reply(200,"{\"choices\":[{\"finish_reason\":\"stop\",\"message\":{\"content\":\"{\\\"answer\\\":\\\"1\\\"}\"}}]}");});assertEquals("1",client.solve(CoreTest.settings("chat"),q("one"),image(),new Net.Cancel()));assertEquals(1,requests[0]);}
    @Test public void subscriptionImageShapeMatchesResponsesProtocol() throws Exception {JSONArray content=image().content("responses",q("one").json().toString());assertEquals("input_text",content.getJSONObject(0).getString("type"));assertEquals("input_image",content.getJSONObject(1).getString("type"));assertEquals("high",content.getJSONObject(1).getString("detail"));}
    @Test public void infinityCanBeCorrectedAndImportedAsAMathAnswer() throws Exception {CoreTest.Memory memory=new CoreTest.Memory();CorrectionLibrary library=new CorrectionLibrary(memory);library.save(q("one"),"model","∞","manual");String exported=library.exportJson();CoreTest.Memory imported=new CoreTest.Memory();new CorrectionLibrary(imported).importJson(exported,"model");assertEquals("∞",new AnswerCache(imported).get(q("one"),"model"));}
    @Test public void visualQuestionUsesSingleImageFetchRatherThanTextBatch() throws Exception {Map<String,String> result=BatchRunner.run(Collections.singletonList(q("one")),true,1000,false,new Net.Cancel(),(qs,c)->{fail("Must not drop the picture in a text batch");return Collections.emptyMap();},(question,c)->"1",a->{},(a,b,c)->{});assertEquals("1",result.get(q("one").snapshot()));}
}
