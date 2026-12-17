package cn.local.studyhelper;

import org.json.*;
import java.util.*;

/** Ephemeral cropped image. Neither its bytes nor its data URL are answer-library data. */
public final class VisionInput {
    public final String mime,base64,dataUrl;
    public static String fingerprint(byte[] bytes){try{byte[] hash=java.security.MessageDigest.getInstance("SHA-256").digest(bytes);StringBuilder out=new StringBuilder();for(byte b:hash)out.append(String.format(Locale.ROOT,"%02x",b&255));return out.toString();}catch(Exception unavailable){throw new IllegalStateException(unavailable);}}
    // Count contrast inside the body only. Ignore row borders and isolated antialiasing noise.
    static boolean hasVisibleBody(int[] pixels, int width, int height) {
        if (width < 8 || height < 8 || pixels.length != width * height) return false;
        int margin = Math.max(2, Math.min(width, height) / 30);
        int edges = 0;
        for (int y = margin; y < height - margin; y++) {
            for (int x = margin; x < width - margin; x++) {
                int index = y * width + x;
                int value = pixels[index];
                if (contrast(value, pixels[index - 1]) || contrast(value, pixels[index - width])) {
                    if (++edges >= 12) return true;
                }
            }
        }
        return false;
    }

    private static boolean contrast(int a, int b) {
        return Math.abs((a & 255) - (b & 255)) >= 48
                || Math.abs(((a >> 8) & 255) - ((b >> 8) & 255)) >= 48
                || Math.abs(((a >> 16) & 255) - ((b >> 16) & 255)) >= 48;
    }

    public static Question bindContent(Question source,List<String> imageDigests) throws Exception {
        if(source==null||!source.visual()||imageDigests==null||imageDigests.isEmpty()||imageDigests.size()>32)throw new Exception("原图内容尚未完整核对。");
        for(String digest:imageDigests)if(digest==null||!digest.matches("[a-f0-9]{64}"))throw new Exception("原图内容指纹无效。");
        return new Question(source.title,source.type,source.options,source.blanks,Question.digest(source.imageKey+new JSONArray(imageDigests)));
    }
    public static void verifyContent(Question expected,Question liveSource,List<String> digests) throws Exception {
        if(expected==null||!expected.visual()||!expected.snapshot().equals(bindContent(liveSource,digests).snapshot()))throw new Exception("题目图片内容已变化，答案已保留，请重新识题；未执行填写。");
    }
    public VisionInput(byte[] bytes,String mime) throws Exception {
        if(bytes==null||bytes.length<8||bytes.length>4_000_000)throw new Exception("题目裁图为空或超过 4 MB，请缩小范围。");
        boolean png=bytes[0]==(byte)137&&bytes[1]==80&&bytes[2]==78&&bytes[3]==71&&bytes[4]==13&&bytes[5]==10&&bytes[6]==26&&bytes[7]==10;
        boolean jpeg=bytes[0]==(byte)255&&bytes[1]==(byte)216&&bytes[2]==(byte)255;
        if(!("image/png".equals(mime)&&png||"image/jpeg".equals(mime)&&jpeg))throw new Exception("题目裁图格式无效。");
        this.mime=mime;base64=Base64.getEncoder().encodeToString(bytes);dataUrl="data:"+mime+";base64,"+base64;
    }
    public JSONArray content(String format,String text) throws Exception {
        JSONArray parts=new JSONArray();
        switch(format){
            case "chat":return parts.put(new JSONObject().put("type","text").put("text",text)).put(new JSONObject().put("type","image_url").put("image_url",new JSONObject().put("url",dataUrl).put("detail","high")));
            case "responses":return parts.put(new JSONObject().put("type","input_text").put("text",text)).put(new JSONObject().put("type","input_image").put("image_url",dataUrl).put("detail","high"));
            case "anthropic":return parts.put(new JSONObject().put("type","image").put("source",new JSONObject().put("type","base64").put("media_type",mime).put("data",base64))).put(new JSONObject().put("type","text").put("text",text));
            case "gemini":return parts.put(new JSONObject().put("text",text)).put(new JSONObject().put("inline_data",new JSONObject().put("mime_type",mime).put("data",base64)));
            default:throw new Exception("当前接口没有图像输入适配。");
        }
    }
    public static void requireImage(Question question,VisionInput image) throws Exception {if(question.visual()&&image==null)throw new Exception("图片题必须携带题目裁图，未降级为缺公式的文字请求。");if(!question.visual()&&image!=null)throw new Exception("题目与裁图标识不一致。");}
}
