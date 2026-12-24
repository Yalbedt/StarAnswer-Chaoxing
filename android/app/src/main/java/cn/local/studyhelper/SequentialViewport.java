package cn.local.studyhelper;

import android.accessibilityservice.AccessibilityService;
import android.accessibilityservice.GestureDescription;
import android.graphics.Bitmap;
import android.graphics.Path;
import android.graphics.Rect;
import android.hardware.HardwareBuffer;
import android.os.Build;
import android.os.Handler;
import android.os.SystemClock;
import android.view.Display;
import android.view.accessibility.AccessibilityNodeInfo;
import java.util.*;
import java.util.function.*;

/** Bounded viewport operations for one exact native question; never navigates to another question. */
public final class SequentialViewport {
    private final AccessibilityService service;private final Handler handler;private final Question question;
    private final Supplier<ScreenReader.Frame> frames;private final BooleanSupplier active;private final Consumer<Boolean> busy;
    private final Supplier<Rect> overlayBounds, opaqueBounds;
    private final Consumer<Boolean> captureBusy;
    private long generation;
    public SequentialViewport(AccessibilityService service,Handler handler,Question question,Supplier<ScreenReader.Frame> frameSupplier,BooleanSupplier active,Consumer<Boolean> busy){
        this(service,handler,question,frameSupplier,active,busy,()->null);
    }
    public SequentialViewport(AccessibilityService service,Handler handler,Question question,Supplier<ScreenReader.Frame> frameSupplier,BooleanSupplier active,Consumer<Boolean> busy,Supplier<Rect> overlayBounds){
        this(service,handler,question,frameSupplier,active,busy,overlayBounds,overlayBounds,busy);
    }
    SequentialViewport(AccessibilityService service,Handler handler,Question question,
                       Supplier<ScreenReader.Frame> frameSupplier,BooleanSupplier active,Consumer<Boolean> busy,
                       Supplier<Rect> overlayBounds,Supplier<Rect> opaqueBounds,Consumer<Boolean> captureBusy){
        this.opaqueBounds=opaqueBounds==null?()->null:opaqueBounds;
        this.captureBusy=Objects.requireNonNull(captureBusy);
        this.service=Objects.requireNonNull(service);this.handler=Objects.requireNonNull(handler);this.question=Objects.requireNonNull(question);
        this.frames=Objects.requireNonNull(frameSupplier);this.active=Objects.requireNonNull(active);this.busy=Objects.requireNonNull(busy);
        this.overlayBounds=overlayBounds==null?()->null:overlayBounds;
    }
    private boolean running(){try{return active.getAsBoolean();}catch(RuntimeException stopped){return false;}}
    private boolean overlapsTap(float x,float y){
        Rect panel=overlayBounds.get();
        if(panel==null||panel.isEmpty())return false;
        return OverlayVisibilityPolicy.needsHideForTap(panel.left,panel.top,panel.right,panel.bottom,x,y);
    }
    private boolean overlapsSwipe(float x,float startY,float endY){
        Rect panel=overlayBounds.get();
        if(panel==null||panel.isEmpty())return false;
        return OverlayVisibilityPolicy.needsHideForSwipe(panel.left,panel.top,panel.right,panel.bottom,x,startY,endY);
    }
    private final class Op {
        final long id=++generation;final Consumer<String> failed;final Set<Integer> shown=new HashSet<>();boolean ended,hidden;int window=-1,moves,stalls,shotRetries,layoutRetries,styleRetries;
        Op(Consumer<String> failed){this.failed=Objects.requireNonNull(failed);}
        boolean live(){return !ended&&id==generation&&running();}
        Consumer<Boolean> currentOverlay=busy;
        void visibility(boolean value){
            if(!live()||hidden==value)return;
            if(value)currentOverlay=busy;
            hidden=value;currentOverlay.accept(value);
        }
        void hideForCapture(){
            if(!live()||hidden)return;
            hidden=true;currentOverlay=captureBusy;captureBusy.accept(true);
        }
        void error(String message){finish(()->failed.accept(message));}
        void finish(Runnable result){if(!live())return;ended=true;if(hidden&&id==generation&&running()){hidden=false;currentOverlay.accept(false);}if(id==generation&&running())result.run();}
    }
    private static final class Viewport {
        final ScreenReader.Frame frame;final AccessibilityNodeInfo root;final Rect area;final int width,height,window;final List<AccessibilityNodeInfo> rows;final List<Rect> rects;
        Viewport(ScreenReader.Frame frame,AccessibilityNodeInfo root,Rect area,int width,int height,List<AccessibilityNodeInfo> rows,List<Rect> rects){this.frame=frame;this.root=root;this.area=area;this.width=width;this.height=height;this.window=root.getWindowId();this.rows=rows;this.rects=rects;}
        String layout(){StringBuilder value=new StringBuilder(window+":"+width+":"+height+":"+area.toShortString());for(Rect r:rects)value.append('|').append(r.toShortString());return value.toString();}
        boolean visible(int index){Rect r=rects.get(index);return rows.get(index).isVisibleToUser()&&!r.isEmpty()&&area.contains(r);}
        boolean nativeClickAvailable(int index) {
            AccessibilityNodeInfo row = rows.get(index);
            Rect bounds = rects.get(index);
            return row.isEnabled() && row.isVisibleToUser() && !bounds.isEmpty() && area.contains(bounds)
                    && (row.isClickable() || row.getActionList().contains(AccessibilityNodeInfo.AccessibilityAction.ACTION_CLICK));
        }
    }
    private static final class Plan {
        final int width,height,window;final Rect area;final String layout;final Map<Integer,Rect> regions=new LinkedHashMap<>();
        Plan(Viewport viewport,List<Integer> indices){width=viewport.width;height=viewport.height;window=viewport.window;area=new Rect(viewport.area);layout=viewport.layout();for(int i:indices)regions.put(i,new Rect(viewport.rects.get(i)));}
    }
    private static final class UnknownChoice extends Exception {
        UnknownChoice(int index){super("选项 "+(char)('A'+index)+" 的选中状态仍不清楚，已保留作答。");}
    }
    private static final class LayoutChanged extends Exception {LayoutChanged(){super("选项布局正在变化，请稍候重新核对。");}}
    private static void clipToQuestionPanel(Rect area, List<AccessibilityNodeInfo> rows, List<Rect> rects) {
        if (rows.size() < 2) return;
        AccessibilityNodeInfo panel = rows.get(0).getParent();
        if (panel == null || panel.getWindowId() != rows.get(0).getWindowId()
                || panel.getChildCount() <= rows.size() || !panel.isVisibleToUser()) return;
        Rect bounds = new Rect();
        panel.getBoundsInScreen(bounds);
        OcrGeometry.Box clipped = OcrGeometry.questionViewport(
                new OcrGeometry.Box(area.left, area.top, area.right, area.bottom),
                new OcrGeometry.Box(bounds.left, bounds.top, bounds.right, bounds.bottom));
        if (clipped.top == area.top && clipped.bottom == area.bottom) return;
        for (int i = 0; i < rows.size(); i++) {
            Rect row = rects.get(i);
            if (!row.isEmpty() && (row.left < bounds.left || row.right > bounds.right)) return;
            if (i > 0 && !panel.equals(rows.get(i).getParent())) return;
        }
        area.set(clipped.left, clipped.top, clipped.right, clipped.bottom);
    }

    private Viewport fresh(Op op) throws Exception {
        if(!op.live())throw new Exception("操作已停止。");ScreenReader.Frame frame=frames.get();if(frame==null)throw new Exception("当前题目无法可靠读取。");Question source=frame.sourceQuestion==null?frame.question:frame.sourceQuestion;
        if(!question.snapshot().equals(source.snapshot())||source.options.size()!=question.options.size())throw new Exception("题目或选项已变化，已停止本题操作。");
        AccessibilityNodeInfo root=service.getRootInActiveWindow();if(root==null||!ScreenReader.PACKAGE.contentEquals(root.getPackageName()==null?"":root.getPackageName()))throw new Exception("页面已切换，已停止本题操作。");
        int width=service.getResources().getDisplayMetrics().widthPixels,height=service.getResources().getDisplayMetrics().heightPixels;Rect area=ScreenReader.contentViewport(root,width,height);
        if(width<=0||height<=0||area.width()<100||area.height()<300||!new Rect(0,0,width,height).contains(area))throw new Exception("题目可见区域无法可靠确认。");
        if(op.window<0)op.window=root.getWindowId();if(op.window!=root.getWindowId())throw new Exception("题目窗口已变化，已停止本题操作。");
        List<AccessibilityNodeInfo> rows=new ArrayList<>();List<Rect> rects=new ArrayList<>();for(int i=0;i<question.options.size();i++){AccessibilityNodeInfo row=ScreenReader.rawOption(frame,i);if(row==null||row.getWindowId()!=root.getWindowId()||!ScreenReader.PACKAGE.contentEquals(row.getPackageName()==null?"":row.getPackageName()))throw new Exception("选项身份或窗口无法确认。");Rect r=new Rect();row.getBoundsInScreen(r);rows.add(row);rects.add(r);}
        clipToQuestionPanel(area, rows, rects);
        if(!op.live())throw new Exception("操作已停止。");return new Viewport(frame,root,area,width,height,rows,rects);
    }
    private Viewport unchanged(Op op,Plan plan) throws Exception {Viewport now=fresh(op);if(plan.width!=now.width||plan.height!=now.height||plan.window!=now.window)throw new Exception("窗口或屏幕尺寸已变化，已停止本题操作。");if(!plan.layout.equals(now.layout()))throw new LayoutChanged();return now;}
    private void later(Op op,long milliseconds,Runnable next){handler.postDelayed(()->{if(op.live())next.run();},milliseconds);}
    private String message(Throwable error){String value=error.getMessage();return value==null||value.length()>300?"本题状态暂不能可靠核对，请人工确认。":value;}
    private void retryLayout(Op op,Exception error,Runnable retry){if(!op.live())return;if(error instanceof LayoutChanged&&op.layoutRetries++<3){op.visibility(false);later(op,350,retry);}else op.error(message(error));}
    public void readStates(Consumer<List<Boolean>> done,Consumer<String> fail){
        Op op=new Op(fail);if(!op.live())return;if(!question.choice()||question.options.size()<2||question.options.size()>8){op.error("当前题型或选项数量不支持自动核对。");return;}
        List<Boolean> states=new ArrayList<>(Collections.nCopies(question.options.size(),null));read(op,states,Objects.requireNonNull(done));
    }
    private void updateNativeStates(Viewport now,List<Boolean> states) throws Exception {
        if(states.size()!=question.options.size()||now.rows.size()!=states.size())throw new Exception("选项状态数量不一致，已停止本题操作。");
        for(int i=0;i<states.size();i++){Boolean nativeState=ScreenReader.checked(now.rows.get(i));if(nativeState!=null)states.set(i,nativeState);}
    }
    private boolean finishIfComplete(Op op,List<Boolean> states,Consumer<List<Boolean>> done) throws Exception {
        if(states.size()!=question.options.size())throw new Exception("选项状态数量不一致，已停止本题操作。");int selected=0;for(Boolean state:states){if(state==null)return false;if(state)selected++;}
        if(!"多选题".equals(question.type)&&selected>1)throw new Exception("单选状态不一致，已停止本题操作。");List<Boolean> result=Collections.unmodifiableList(new ArrayList<>(states));op.finish(()->done.accept(result));return true;
    }
    private void read(Op op,List<Boolean> states,Consumer<List<Boolean>> done){
        if(!op.live())return;try{Viewport now=fresh(op);updateNativeStates(now,states);if(finishIfComplete(op,states,done))return;int missing=-1;List<Integer> visible=new ArrayList<>();
            for(int i=0;i<states.size();i++)if(states.get(i)==null){if(missing<0)missing=i;if(now.visible(i))visible.add(i);}
            if(!visible.isEmpty()){Plan plan=new Plan(now,visible);for(Rect a:plan.regions.values())for(Rect b:plan.regions.values())if(a!=b&&Rect.intersects(a,b))throw new Exception("选项位置重叠，无法可靠核对。");capture(op,now,plan,states,done);return;}
            move(op,missing,()->read(op,states,done));
        }catch(Exception error){op.error(message(error));}
    }
    private boolean obscured(Plan plan){
        Rect panel=opaqueBounds.get();
        return panel!=null&&plan.regions.values().stream().anyMatch(row->Rect.intersects(row,panel));
    }
    private void capture(Op op,Viewport initial,Plan plan,List<Boolean> states,Consumer<List<Boolean>> done){
        if(!op.live())return;
        boolean overlap=obscured(plan);
        boolean windowCapture=OverlayVisibilityPolicy.useOptionWindow(Build.VERSION.SDK_INT,op.styleRetries,overlap);
        boolean hideOverlay=!windowCapture&&overlap;
        long throttleWaitMs=SequentialPacing.optionScreenshotDelay(SystemClock.uptimeMillis(),windowCapture);
        Runnable executeCapture=()->{
            boolean immediate=!hideOverlay&&throttleWaitMs==0L;
            Runnable runCapture=()->{try{
                if(!windowCapture&&!hideOverlay&&obscured(plan))throw new LayoutChanged();
                Viewport target=immediate?initial:unchanged(op,plan);
                Rect capturedBounds=WindowScreenshot.bounds(target.root,plan.width,plan.height,windowCapture);
                AccessibilityService.TakeScreenshotCallback callback=new AccessibilityService.TakeScreenshotCallback(){
                    @Override public void onSuccess(AccessibilityService.ScreenshotResult result){
                        SequentialPacing.recordScreenshotSuccess(SystemClock.uptimeMillis());
                        HardwareBuffer buffer=result.getHardwareBuffer();Bitmap whole=null;Map<Integer,Bitmap> crops=new LinkedHashMap<>();Exception failure=null;
                        try{if(!op.live())return;whole=Bitmap.wrapHardwareBuffer(buffer,result.getColorSpace());WindowScreenshot.verify(whole,capturedBounds);long total=0;for(Rect r:plan.regions.values())total+=(long)r.width()*r.height();if(total>8000000L)throw new Exception("选项截图过大，请人工核对。");
                            for(Map.Entry<Integer,Rect> entry:plan.regions.entrySet()){Bitmap portion=null;try{portion=WindowScreenshot.crop(whole,capturedBounds,entry.getValue());Bitmap software=portion.copy(Bitmap.Config.ARGB_8888,false);if(software==null)throw new Exception("选项截图无法读取。");crops.put(entry.getKey(),software);}finally{if(portion!=null&&portion!=whole&&!portion.isRecycled())portion.recycle();}}
                        }catch(Exception error){failure=error;}catch(OutOfMemoryError error){failure=new Exception("截图内存不足，已停止本题操作，请稍后重试。");}finally{if(whole!=null&&!whole.isRecycled())whole.recycle();buffer.close();}
                        try{if(!op.live())return;if(failure!=null){retryLayout(op,failure,()->read(op,states,done));return;}Map<Integer,Boolean> found=new HashMap<>();
                            for(Map.Entry<Integer,Bitmap> entry:crops.entrySet()){Bitmap crop=entry.getValue();int[] pixels=new int[crop.getWidth()*crop.getHeight()];crop.getPixels(pixels,0,crop.getWidth(),0,0,crop.getWidth(),crop.getHeight());Rect row=plan.regions.get(entry.getKey());
                                Rect marker=target.frame.optionMarker(entry.getKey(),target.rows.get(entry.getKey()));
                                Boolean state=null;
                                if (marker != null && row.contains(marker)) {
                                    state = ChoiceVisualState.classifyMarker(pixels, crop.getWidth(), crop.getHeight(),
                                            marker.left - row.left, marker.top - row.top, marker.width(), marker.height());
                                }
                                if(state==null)state=ChoiceVisualState.classify(pixels,crop.getWidth(),crop.getHeight());
                                if(state==null)throw new UnknownChoice(entry.getKey());
                                found.put(entry.getKey(),state);crop.recycle();}
                            if(!windowCapture&&!hideOverlay&&obscured(plan))throw new LayoutChanged();
                            Viewport accepted=unchanged(op,plan);
                            if(!capturedBounds.equals(WindowScreenshot.bounds(accepted.root,plan.width,plan.height,windowCapture)))throw new LayoutChanged();
                            for(Map.Entry<Integer,Boolean> entry:found.entrySet())states.set(entry.getKey(),entry.getValue());updateNativeStates(accepted,states);if(finishIfComplete(op,states,done))return;op.visibility(false);later(op,120,()->read(op,states,done));
                        }catch(UnknownChoice unknown){
                            if(!op.live())return;
                            if(op.styleRetries>=SequentialPacing.MAX_STYLE_RETRIES){op.error(unknown.getMessage());return;}
                            op.styleRetries++;
                            // No taps on an ambiguous sample. Revalidate question/window, resample
                            // every visible row, then fall back to an unobstructed display capture.
                            RunJournal.add("选项状态重读 "+op.styleRetries+"："+unknown.getMessage().split("，")[0]);
                            op.visibility(false);
                            later(op,180,()->read(op,states,done));
                        }catch(Exception error){retryLayout(op,error,()->read(op,states,done));}catch(OutOfMemoryError error){op.error("选项读取内存不足，已停止本题操作。");}finally{for(Bitmap crop:crops.values())if(!crop.isRecycled())crop.recycle();}
                    }
                    @Override public void onFailure(int code){if(!op.live())return;if(windowCapture&&code==AccessibilityService.ERROR_TAKE_SCREENSHOT_INTERVAL_TIME_SHORT)SequentialPacing.windowRateLimited();if(code==AccessibilityService.ERROR_TAKE_SCREENSHOT_INTERVAL_TIME_SHORT&&op.shotRetries++<SequentialPacing.SCREENSHOT_MAX_RETRIES){op.visibility(false);later(op,SequentialPacing.SCREENSHOT_RETRY_DELAY_MS,()->read(op,states,done));}else op.error("当前题目截图未成功（"+code+"），未猜测选中状态。");}
                };
                if(Build.VERSION.SDK_INT>=34&&windowCapture)service.takeScreenshotOfWindow(plan.window,service.getMainExecutor(),callback);else service.takeScreenshot(Display.DEFAULT_DISPLAY,service.getMainExecutor(),callback);
            }catch(Exception error){retryLayout(op,error,()->read(op,states,done));}catch(LinkageError error){op.error(message(error));}};
            if(hideOverlay){op.hideForCapture();later(op,180,runCapture);}else runCapture.run();
        };
        long preHideDelay=hideOverlay?Math.max(0L,throttleWaitMs-180L):throttleWaitMs;
        if(preHideDelay>0L)later(op,preHideDelay,executeCapture);else executeCapture.run();
    }
    private void move(Op op,int index,Runnable next){
        if(!op.live())return;try{if(op.moves++>=12)throw new Exception("本题滚动次数超过上限，请人工核对。");Viewport before=fresh(op);Plan plan=new Plan(before,Collections.singletonList(index));
            AccessibilityNodeInfo nativeTarget=before.rows.get(index);
            Rect targetBounds = before.rects.get(index);
            boolean clipped = nativeTarget.isVisibleToUser() && Rect.intersects(before.area, targetBounds)
                    && !before.area.contains(targetBounds);
            if(!clipped&&op.shown.add(index)&&nativeTarget.performAction(AccessibilityNodeInfo.AccessibilityAction.ACTION_SHOW_ON_SCREEN.getId())){afterMove(op,plan,next);return;}
            Rect r=before.rects.get(index);boolean down=r.top>=before.area.bottom||r.bottom>before.area.bottom;int low=Integer.MAX_VALUE,high=-1;for(int i=0;i<before.rects.size();i++)if(!before.rects.get(i).isEmpty()&&Rect.intersects(before.area,before.rects.get(i))){low=Math.min(low,i);high=Math.max(high,i);}if(high>=0){if(index>high)down=true;else if(index<low)down=false;}
            if(!r.isEmpty()&&r.height()>before.area.height())throw new Exception("单个选项超出可见区域，请人工核对。");int distance=r.isEmpty()?(int)(before.area.height()*0.6):Math.max(140,Math.min((int)(before.area.height()*0.6),down?Math.max(140,r.bottom-before.area.bottom+35):Math.max(140,before.area.top-r.top+35)));
            float x=before.area.left+before.area.width()*0.84f,start=down?before.area.bottom-80:before.area.top+80,end=down?Math.max(before.area.top+80,start-distance):Math.min(before.area.bottom-80,start+distance);if(Math.abs(start-end)<100)throw new Exception("可滚动区域不足，已停止本题操作。");
            boolean hideOverlay=overlapsSwipe(x,start,end);
            if(hideOverlay)op.visibility(true);
            Runnable runSwipe=()->{try{unchanged(op,plan);
                Path path=new Path();path.moveTo(x,start);path.lineTo(x,end);GestureDescription gesture=new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(path,0,SequentialPacing.SCROLL_GESTURE_DURATION_MS)).build();
                if(!service.dispatchGesture(gesture,new AccessibilityService.GestureResultCallback(){@Override public void onCompleted(GestureDescription gesture){if(!op.live())return;op.visibility(false);afterMove(op,plan,next);}@Override public void onCancelled(GestureDescription gesture){op.error("本题滚动已取消，请人工核对。");}},handler))throw new Exception("系统没有接受本题滚动。");
            }catch(Exception error){retryLayout(op,error,()->move(op,index,next));}};
            if(hideOverlay)later(op,150,runSwipe);else runSwipe.run();
        }catch(Exception error){op.error(message(error));}
    }
    private void afterMove(Op op,Plan before,Runnable next){settle(op,before,next,null,0,0);}
    private void settle(Op op,Plan before,Runnable next,String previous,int identical,int round){later(op,SequentialPacing.SCROLL_SETTLE_INTERVAL_MS,()->{try{Viewport now=fresh(op);if(before.width!=now.width||before.height!=now.height||before.window!=now.window)throw new Exception("滚动期间窗口或屏幕尺寸已变化。");String layout=now.layout();int stable=layout.equals(previous)?identical+1:1;if(stable>=2){op.stalls=before.layout.equals(layout)?op.stalls+1:0;if(op.stalls>=3)throw new Exception("页面未响应滚动，已停止本题操作。");next.run();return;}if(round>=6)throw new Exception("滚动后的选项位置尚未稳定，请稍后重试。");settle(op,before,next,layout,stable,round+1);}catch(Exception error){op.error(message(error));}});}
    public void clickOption(int index,Runnable done,Consumer<String> fail){clickOption(index,false,done,fail);}
    public void clickOption(int index,boolean forceGesture,Runnable done,Consumer<String> fail){Op op=new Op(fail);if(!op.live())return;if(index<0||index>=question.options.size()){op.error("目标选项不存在，未执行点选。");return;}locateClick(op,index,forceGesture,Objects.requireNonNull(done));}
    private void locateClick(Op op,int index,boolean forceGesture,Runnable done){
        if(!op.live())return;try{Viewport now=fresh(op);
            if(!forceGesture&&now.nativeClickAvailable(index)){
                AccessibilityNodeInfo target=now.rows.get(index);
                if(!target.isEnabled())throw new Exception("目标选项暂不可点选，请核对本题。");
                if(target.performAction(AccessibilityNodeInfo.ACTION_CLICK)){fresh(op);op.finish(done);return;}
            }
            if(!now.visible(index)){move(op,index,()->locateClick(op,index,forceGesture,done));return;}
            Plan plan=new Plan(now,Collections.singletonList(index));
            Rect r=now.rects.get(index);
            boolean hideOverlay=overlapsTap(r.exactCenterX(),r.exactCenterY());
            if(hideOverlay)op.visibility(true);
            Runnable runTap=()->{try{Viewport stable=hideOverlay?unchanged(op,plan):now;AccessibilityNodeInfo target=stable.rows.get(index);
                if(!target.isEnabled())throw new Exception("目标选项暂不可点选，请核对本题。");
                if(!stable.visible(index)){move(op,index,()->locateClick(op,index,forceGesture,done));return;}
                Rect targetRect=stable.rects.get(index);Path path=new Path();path.moveTo(targetRect.exactCenterX(),targetRect.exactCenterY());GestureDescription click=new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(path,0,SequentialPacing.TAP_GESTURE_DURATION_MS)).build();
                if(!service.dispatchGesture(click,new AccessibilityService.GestureResultCallback(){@Override public void onCompleted(GestureDescription gesture){if(!op.live())return;try{fresh(op);op.finish(done);}catch(Exception error){op.error(message(error));}}@Override public void onCancelled(GestureDescription gesture){op.error("本题点选已取消，请人工核对。");}},handler))throw new Exception("系统没有接受本题点选。");
            }catch(Exception error){retryLayout(op,error,()->locateClick(op,index,forceGesture,done));}};
            if(hideOverlay)later(op,150,runTap);else runTap.run();
        }catch(Exception error){op.error(message(error));}
    }
}
