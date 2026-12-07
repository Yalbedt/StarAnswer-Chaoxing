package cn.local.studyhelper;

/** Strict light-theme blue-outline pattern; unknown styles remain unverified. */
public final class ChoiceVisualState {
    private static boolean blue(int p){int r=(p>>16)&255,g=(p>>8)&255,b=p&255;return b>=130&&g>=70&&r<=110&&b-r>=70&&g-r>=30&&b>=g-20;}
    private static boolean gray(int p){int r=(p>>16)&255,g=(p>>8)&255,b=p&255;return r>=180&&r<=248&&Math.abs(r-g)<12&&Math.abs(g-b)<12;}
    private static boolean dark(int p){return ((p>>16)&255)<135&&((p>>8)&255)<135&&(p&255)<135;}
    public static Boolean classify(int[] pixels,int width,int height){
        if(width<100||height<45||pixels.length!=width*height)return null;
        int edgeBlue=0,edgeGray=0,edgeTotal=0,textBlue=0,textDark=0,white=0,inside=0;
        int band=Math.max(3,Math.min(7,height/30)),corner=Math.min(30,height/4);
        for(int y=0;y<height;y++)for(int x=0;x<width;x++){
            boolean edge=((y<band||y>=height-band)&&x>=corner&&x<width-corner)||((x<band||x>=width-band)&&y>=corner&&y<height-corner);
            int pixel=pixels[y*width+x];if(edge){edgeTotal++;if(blue(pixel))edgeBlue++;if(gray(pixel))edgeGray++;}
            if(x>=width*0.025&&x<=width*0.12&&y>=height*0.18&&y<=height*0.82){if(blue(pixel))textBlue++;if(dark(pixel))textDark++;}
            if(x>width/3&&x<width*2/3&&y>height/4&&y<height*3/4){inside++;if(((pixel>>16)&255)>235&&((pixel>>8)&255)>235&&(pixel&255)>235)white++;}
        }
        if(edgeTotal<100)return null;
        if(edgeBlue>=30&&edgeBlue*1.0/edgeTotal>=0.05&&textBlue>=8)return true;
        if(edgeBlue==0&&textBlue==0&&edgeGray>=30&&edgeGray*1.0/edgeTotal>=0.05&&textDark>=8&&inside>0&&white*1.0/inside>0.7)return false;
        return null;
    }
    private ChoiceVisualState(){}
}
