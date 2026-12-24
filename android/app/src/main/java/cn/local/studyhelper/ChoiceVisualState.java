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
        return circle(pixels,width,height);
    }
    // The native letter occupies a square at the left of the option row.
    private static Boolean circle(int[] pixels,int width,int height){
        int size=Math.min(height,width/3);
        return circleAt(pixels,width,height,0,0,size);
    }
    static Boolean classifyMarker(int[] pixels, int width, int height, int left, int top, int w, int h) {
        if(width<=0||height<=0||pixels.length!=width*height||left<0||top<0||w<=0||h<=0
                ||w>width-left||h>height-top)return null;
        // The native marker can be a small rectangle inside a tall, wrapped choice.
        // Require both horizontal rules and the letter to agree on the same style.
        if(width>=100&&height>=45&&left+w<=width/4&&w>=6&&h>=10){
            Boolean outline=anchoredOutline(pixels,width,height,left,top,w,h);
            if(outline!=null)return outline;
        }
        // WebView rounds opposite edges independently, even for a circular marker.
        int size = Math.min(w, h);
        if (Math.abs(w - h) > size / 10) return null;
        return circleAt(pixels, width, height, left + (w - size) / 2, top + (h - size) / 2, size);
    }
    private static Boolean anchoredOutline(int[] pixels,int width,int height,int left,int top,int w,int h){
        int blueInk=0,darkInk=0,paper=0;
        for(int y=top;y<top+h;y++)for(int x=left;x<left+w;x++){
            int p=pixels[y*width+x];
            if(blue(p))blueInk++;
            else if(dark(p))darkInk++;
            else if(((p>>16)&255)>235&&((p>>8)&255)>235&&(p&255)>235)paper++;
        }
        boolean chosen=blueInk>=8&&darkInk==0;
        if(!chosen&&(blueInk!=0||darkInk<8||paper<w*h/2))return null;
        int depth=Math.min(12,Math.max(8,h/5));
        for(int edge=0;edge<2;edge++){
            boolean matched=false;
            for(int offset=0;offset<depth;offset++){
                int y=edge==0?offset:height-1-offset;
                int good=0;
                for(int x=width/8;x<width-width/8;x++){
                    int pixel=pixels[y*width+x];
                    if(!chosen&&blue(pixel))return null;
                    if(chosen?blue(pixel):gray(pixel))good++;
                }
                if(good>=width*0.60)matched=true;
            }
            if(!matched)return null;
        }
        return chosen;
    }
    static Boolean circleAt(int[] pixels,int width,int height,int left,int top,int size){
        if(size<40 || left<0 || top<0 || size>width-left || size>height-top || pixels.length!=width*height)return null;
        double radius=size/2.0;
        int rim=0,fill=0,white=0,total=0,quadrants=0;
        for(int y=0;y<size;y++)for(int x=0;x<size;x++){
            double dx=(x+0.5-radius)/radius,dy=(y+0.5-radius)/radius;
            double d=dx*dx+dy*dy;
            int p=pixels[(top+y)*width+left+x],r=(p>>16)&255,g=(p>>8)&255,b=p&255;
            boolean ink=b-r>35 && b>=g && g-r>12;
            if(d>.78 && d<1.06 && ink){rim++;quadrants|=1<<((x>=radius?1:0)+(y>=radius?2:0));}
            if(d<.58){total++;if(ink)fill++;if(r>235&&g>235&&b>235)white++;}
        }
        if(quadrants!=15||rim<size||total==0)return null;
        if(fill>total*.70 && white>total*.01)return true;
        if(white>total*.75 && fill>total*.005 && fill<total*.22)return false;
        return null;
    }
    private ChoiceVisualState(){}
}
