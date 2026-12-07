package cn.local.studyhelper;

import java.net.URI;
import java.util.Locale;

/** Resource identity only. This class never downloads a URL or sends it to a model. */
public final class VisualResource {
    public static String identity(String value){
        String text=Question.clean(value);if(text.isEmpty()||text.length()>4096)return null;
        if(text.matches("(?i)[a-f0-9]{16,64}"))return text.toLowerCase(Locale.ROOT);
        if(text.matches("(?i)[^\\s/]+\\.(?:png|jpg|jpeg|webp|gif)"))return text;
        if(text.matches("/ananas/latex/p/[0-9]+"))return "formula:"+text;
        try{URI url=new URI(text);String host=url.getHost();if(host==null||url.getUserInfo()!=null||url.getPort()!=-1||!("https".equalsIgnoreCase(url.getScheme())||"http".equalsIgnoreCase(url.getScheme())))return null;
            host=host.toLowerCase(Locale.ROOT);String path=url.getPath();boolean cdn=host.equals("p.ananas.chaoxing.com")&&path.matches("(?i)/(?:star3/origin/[a-f0-9]{16,64}(?:\\.(?:png|jpe?g|webp|gif))?|star4/[a-f0-9]{16,64}/origin\\.(?:png|jpe?g|webp|gif))");
            boolean formula=host.matches("mooc1(?:-api|-[12])?\\.chaoxing\\.com")&&path.matches("/ananas/latex/p/[0-9]+");
            return cdn||formula?"https://"+host+path+(url.getRawQuery()==null?"":"?"+url.getRawQuery()):null;
        }catch(Exception invalid){return null;}
    }
    private VisualResource(){}
}
