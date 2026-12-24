package cn.local.studyhelper;

import android.accessibilityservice.AccessibilityService;
import android.accessibilityservice.AccessibilityServiceInfo;
import android.media.AudioManager;
import android.accessibilityservice.GestureDescription;
import android.content.*;
import android.graphics.*;
import android.hardware.HardwareBuffer;
import android.os.*;
import android.view.*;
import android.view.accessibility.*;
import android.widget.*;
import android.graphics.drawable.GradientDrawable;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.*;
import com.google.mlkit.vision.text.chinese.ChineseTextRecognizerOptions;
import org.json.*;
import java.util.*;
import java.lang.ref.WeakReference;
import java.io.FileDescriptor;
import java.io.PrintWriter;

public final class StudyService extends AccessibilityService {
    private static WeakReference<StudyService> connected=new WeakReference<>(null);
    public static StudyService connected(){return connected.get();}
    private final Handler handler=new Handler(Looper.getMainLooper());
    private WindowManager windows;private LinearLayout panel,body;private TextView titleView,status,answerView,logText;private ScrollView logPane;private View statusDot;private Button run,stop,inspect,sequence,themePill,logsBtn,foldBtn,hideBtn,fillBtn,menuBtn;
    private AppThemePalette overlayPalette=AppThemePalette.LIGHT;private String overlayThemeMode=AppThemePalette.MODE_AUTO;
    private WindowManager.LayoutParams layout;private TextRecognizer recognizer;private StudyApp app;
    private Net.Cancel cancellation=new Net.Cancel();private long epoch;private boolean working,collapsed,takingScreenshot,takingGesture,inspectionOnly,currentFromBatch,batchRunning,batchFilling;
    private List<Question> batchQuestions=Collections.emptyList();private Map<String,String> batchAnswers=new HashMap<>();private final Set<String> batchCompleted=new HashSet<>();
    private String batchPageFingerprint="";private int batchCursor,batchSkipped,batchAvailable;
    private enum BatchMode {ONE_CLICK,SEARCH,CACHED,REFILL,OCR_PREVIEW}
    private BatchMode batchMode=BatchMode.ONE_CLICK;private int batchAnsweredSkipped,flowDelayMs=300;
    private final Map<String,Question> batchSources=new HashMap<>();private Question currentNativeSource;
    private String reviewFingerprint="";private List<ScreenReader.ReviewTarget> reviewTargets=Collections.emptyList();private final Map<String,PublishedAnswers.Item> reviewItems=new LinkedHashMap<>();private int reviewFailures,reviewFailedStreak,reviewBaseSkipped;
    private Question current;private String currentAnswer,namespace;private boolean currentFromNodes;
    private final ServiceBootstrap bootstrap=new ServiceBootstrap();
    private final VolumeShortcut volumeShortcut=new VolumeShortcut();
    private boolean volumeFiltering, docked;
    private LinearLayout content;
    private static final int EDGE_HIT_DP=32;
    private Button edgeTab;
    private int fullX,fullY;
    private String lastStateSource="",lastVisualStates="";private boolean preparingWork,menuVisible;
    private boolean sequential,sequentialAdvancing,nextUsedNativeClick,nextRetriedTap,nextTapFallbackTriggered,sessionPrefersTapForNext,sessionPrefersTapForOption;private long sequentialQuestionEpoch,sequentialInitialStatesEpoch;private int sequentialVerified,sequentialPreserved,foregroundMisses;private String sequentialPosition="",sequentialIdentity="",sequentialInitialSnapshot="";private List<Boolean> sequentialInitialStates;private SequentialGuard sequentialGuard;private SequentialViewport sequentialViewport;
    private boolean nativeViewportMode,searchOnly,explicitReplace;private long nativeViewportEpoch;private Question nativeViewportQuestion;private String nativeViewportPosition="";private int singleCacheHits;private final java.util.concurrent.atomic.AtomicInteger singleModelRequests=new java.util.concurrent.atomic.AtomicInteger();
    private ScreenReader.VisualTarget currentVisualTarget;private VisionInput currentVision;private String currentVisionQuestion="",currentVisionSource="";private final Set<String> focusedEditors=new HashSet<>();
    private List<QuestionParser.Line> lastOcrLines=Collections.emptyList();
    private ScreenReader.Frame ocrCandidate,currentOcrAnchor;
    private SequentialPacing.PageWait pageWait;
    private String ocrPosition = "";
    @Override protected void onServiceConnected(){
        super.onServiceConnected();connected=new WeakReference<>(this);app=(StudyApp)getApplication();initializeIfAllowed();
    }
    public boolean initializeIfAllowed(){
        boolean ready=bootstrap.start(app.store,()->{
            try{windows=(WindowManager)getSystemService(WINDOW_SERVICE);createPanel();handler.post(watchForeground);}
            catch(Exception|LinkageError error){ServiceHealth.failure(this,error);if(panel!=null&&windows!=null&&panel.isAttachedToWindow())windows.removeView(panel);panel=null;throw error;}
        });
        if(ready)configureVolumeKeys();
        ServiceHealth.state(this,bootstrap.state().name(),bootstrap.detail());return ready;
    }
    public String connectionDetail(){
        if(bootstrap.ready() && isOverlayHidden(this))return "浮窗已隐藏，无障碍仍已连接。打开下方开关即可恢复。";
        if(bootstrap.ready() && docked)return "浮窗已隐藏。轻点学习通右边缘原位置恢复，或将下方开关关掉再打开。";
        return bootstrap.detail();
    }
    boolean hasActiveWork(){return working || preparingWork;}
    private static SharedPreferences overlayPrefs(Context context){
        return context.getSharedPreferences("overlay",Context.MODE_PRIVATE);
    }
    static boolean isOverlayHidden(Context context){
        return overlayPrefs(context).getBoolean("off",false);
    }
    static void setOverlayHidden(Context context,boolean hidden){
        overlayPrefs(context).edit().putBoolean("off",hidden).putBoolean("docked",false).remove("hidden").apply();
        StudyService service=connected();
        if(service!=null && service.panel!=null){
            if(!hidden)service.setDocked(false);
            service.refreshPanelVisibility(!hidden && service.learningWindowPresent());
        }
    }
    static final String ACTION_OVERLAY_CHANGED=".OVERLAY_CHANGED";
    private void notifyOverlayChanged(){
        sendBroadcast(new Intent(getPackageName()+ACTION_OVERLAY_CHANGED).setPackage(getPackageName()));
    }
    private void hidePanel(){
        setDocked(true);
    }
    private int clampEdge(int y){
        return OverlayVisibilityPolicy.edgeY(y,getResources().getDisplayMetrics().heightPixels,dp(EDGE_HIT_DP),dp(36));
    }
    private void setDocked(boolean value){
        if(docked==value)return;
        docked=value;
        SharedPreferences prefs=overlayPrefs(this);
        prefs.edit().putBoolean("docked",value).remove("hidden").apply();
        if(value){
            fullX=layout.x;fullY=layout.y;
            layout.gravity=Gravity.TOP|Gravity.END;
            layout.width=dp(EDGE_HIT_DP);layout.x=0;
            layout.y=clampEdge(prefs.getInt("edgeY",Math.max(dp(130),fullY)));
        }else{
            layout.gravity=Gravity.TOP|Gravity.START;
            layout.width=Math.min(dp(320),getResources().getDisplayMetrics().widthPixels-dp(24));
            layout.x=Math.max(0,Math.min(fullX,getResources().getDisplayMetrics().widthPixels-layout.width));
            layout.y=Math.max(0,Math.min(fullY,getResources().getDisplayMetrics().heightPixels-dp(80)));
        }
        content.setVisibility(value?View.GONE:View.VISIBLE);
        edgeTab.setVisibility(value?View.VISIBLE:View.GONE);
        panel.setElevation(dp(value?0:12));
        applyOverlayTheme();
        if(panel.isAttachedToWindow())windows.updateViewLayout(panel,layout);
        notifyOverlayChanged();
    }
    private void createEdgeTab(){
        edgeTab=compactOverlayBtn("",13,true,()->setDocked(false));
        edgeTab.setPadding(0,0,0,0);
        // Keep the original touch target without drawing a fill, outline or pressed ripple.
        edgeTab.setBackgroundColor(Color.TRANSPARENT);
        edgeTab.setForeground(null);
        edgeTab.setDefaultFocusHighlightEnabled(false);
        edgeTab.setElevation(0f);
        edgeTab.setContentDescription("星答，点按恢复浮窗，上下拖动调整位置");
        edgeTab.setVisibility(View.GONE);
        edgeTab.setOnTouchListener(new View.OnTouchListener(){
            final int slop=ViewConfiguration.get(StudyService.this).getScaledTouchSlop();
            float startY;int origin;boolean dragged;
            @Override public boolean onTouch(View v,MotionEvent e){
                switch(e.getActionMasked()){
                    case MotionEvent.ACTION_DOWN:
                        startY=e.getRawY();origin=layout.y;dragged=false;v.setPressed(true);break;
                    case MotionEvent.ACTION_MOVE:
                        int dy=Math.round(e.getRawY()-startY);
                        if(Math.abs(dy)>slop)dragged=true;
                        if(dragged){
                            v.setPressed(false);layout.y=clampEdge(origin+dy);
                            windows.updateViewLayout(panel,layout);
                        }
                        break;
                    case MotionEvent.ACTION_UP:
                        v.setPressed(false);
                        if(dragged)overlayPrefs(StudyService.this).edit().putInt("edgeY",layout.y).apply();
                        else v.performClick();
                        break;
                    case MotionEvent.ACTION_CANCEL:v.setPressed(false);break;
                }
                return true;
            }
        });
        panel.addView(edgeTab,new LinearLayout.LayoutParams(-1,dp(EDGE_HIT_DP)));
    }
    private TextRecognizer recognizer(){if(recognizer==null)recognizer=TextRecognition.getClient(new ChineseTextRecognizerOptions.Builder().build());return recognizer;}
    private int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
    private TextView text(String value,int size){TextView v=new TextView(this);v.setText(value);v.setTextSize(size);v.setTextColor(Color.rgb(28,42,64));return v;}
    private Button button(String label,Runnable action){Button b=new Button(this);b.setText(label);b.setTextSize(12);b.setAllCaps(false);b.setOnClickListener(v->action.run());return b;}
    public void refreshTheme(){
        handler.post(()->{
            if(panel==null||app==null)return;
            overlayThemeMode=AppThemePalette.savedMode(app.store);
            overlayPalette=AppThemePalette.resolve(overlayThemeMode,AppThemePalette.isSystemDark(this));
            applyOverlayTheme();
        });
    }
    private void updateOverlayStatusDot(){
        if(statusDot==null)return;
        int color=(working||preparingWork)?overlayPalette.warn:overlayPalette.ok;
        statusDot.setBackground(UiKit.shape(color,0,0,dp(99)));
    }
    private void applyOverlayTheme(){
        AppThemePalette p=overlayPalette;
        if(panel==null)return;
        panel.setBackground(docked?null:UiKit.shape(p.overlayBg,p.border,dp(1),dp(collapsed?99:18)));
        if(titleView!=null)titleView.setTextColor(p.text);
        if(status!=null)status.setTextColor(p.muted);
        if(answerView!=null){
            answerView.setTextColor(p.ok);
            answerView.setBackground(UiKit.shape(p.surfaceBg,p.border,dp(1),dp(10)));
        }
        if(logPane!=null)logPane.setBackground(UiKit.shape(p.surfaceBg,p.border,dp(1),dp(10)));
        if(logText!=null)logText.setTextColor(p.subText);
        if(themePill!=null){
            themePill.setText(AppThemePalette.shortLabel(overlayThemeMode).substring(0,1));
            themePill.setTextColor(p.subText);
            themePill.setBackground(UiKit.ripple(p.subBg,p.border,dp(1),dp(8),p.ripple));
        }
        if(logsBtn!=null){
            logsBtn.setTextColor(p.subText);
            logsBtn.setBackground(UiKit.ripple(p.subBg,p.border,dp(1),dp(8),p.ripple));
        }
        if(hideBtn!=null){
            hideBtn.setTextColor(p.subText);
            hideBtn.setBackground(UiKit.ripple(p.subBg,p.border,dp(1),dp(8),p.ripple));
        }
        if(foldBtn!=null){
            foldBtn.setTextColor(p.badgeText);
            foldBtn.setBackground(UiKit.ripple(p.badgeBg,p.badgeBorder,dp(1),dp(8),p.ripple));
        }
        if(sequence!=null){
            sequence.setTextColor(p.primaryText);
            sequence.setBackground(UiKit.ripple(p.primary,p.primaryDark,0,dp(11),0x33FFFFFF));
        }
        for(Button b:new Button[]{run,inspect,fillBtn,menuBtn}){
            if(b==null)continue;
            b.setTextColor(p.subText);
            b.setBackground(UiKit.ripple(p.subBg,p.border,dp(1),dp(10),p.ripple));
        }
        if(stop!=null){
            stop.setTextColor(p.danger);
            stop.setBackground(UiKit.ripple(p.dangerBg,p.danger,dp(1),dp(10),0x22EF4444));
        }
        updateOverlayStatusDot();
    }
    private Button compactOverlayBtn(String label,float sp,boolean bold,Runnable action){
        Button b=new Button(this);b.setText(label);b.setTextSize(sp);b.setAllCaps(false);
        if(bold)b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setStateListAnimator(null);b.setPadding(dp(8),dp(4),dp(8),dp(4));
        b.setMinHeight(0);b.setMinimumHeight(0);b.setMinWidth(0);b.setMinimumWidth(0);
        if(action!=null)b.setOnClickListener(v->action.run());
        return b;
    }
    private void createPanel(){
        overlayThemeMode=AppThemePalette.savedMode(app.store);
        overlayPalette=AppThemePalette.resolve(overlayThemeMode,AppThemePalette.isSystemDark(this));
        panel=new LinearLayout(this);panel.setOrientation(LinearLayout.VERTICAL);
        docked=false;
        content=new LinearLayout(this);content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(dp(12),dp(10),dp(12),dp(11));
        panel.addView(content,new LinearLayout.LayoutParams(-1,-2));
        createEdgeTab();
        panel.setElevation(dp(12));

        LinearLayout top=new LinearLayout(this);top.setGravity(Gravity.CENTER_VERTICAL);
        statusDot=new View(this);
        LinearLayout.LayoutParams dotLp=new LinearLayout.LayoutParams(dp(8),dp(8));dotLp.rightMargin=dp(7);
        top.addView(statusDot,dotLp);
        titleView=UiKit.text(this,"星答 · "+UiKit.appVersionLabel(this),13.5f,overlayPalette.text,true);
        titleView.setSingleLine(true);
        titleView.setEllipsize(android.text.TextUtils.TruncateAt.END);
        top.addView(titleView,new LinearLayout.LayoutParams(0,dp(34),1));
        themePill=compactOverlayBtn("◐",12,true,()->{
            overlayThemeMode=AppThemePalette.nextMode(overlayThemeMode);
            try{app.store.change(r->r.put(AppThemePalette.PREF_KEY,overlayThemeMode));}catch(Exception ignored){}
            overlayPalette=AppThemePalette.resolve(overlayThemeMode,AppThemePalette.isSystemDark(this));
            applyOverlayTheme();
            message("外观已切换："+AppThemePalette.shortLabel(overlayThemeMode));
        });
        LinearLayout.LayoutParams tpLp=new LinearLayout.LayoutParams(dp(34),dp(32));tpLp.rightMargin=dp(4);
        top.addView(themePill,tpLp);
        logsBtn=compactOverlayBtn("日志",11.5f,false,this::toggleLogs);
        LinearLayout.LayoutParams lgLp=new LinearLayout.LayoutParams(dp(44),dp(32));lgLp.rightMargin=dp(4);
        top.addView(logsBtn,lgLp);
        foldBtn=compactOverlayBtn("收起",11.5f,true,null);
        foldBtn.setOnClickListener(v->{collapsed=!collapsed;body.setVisibility(collapsed?View.GONE:View.VISIBLE);foldBtn.setText(collapsed?"展开":"收起");applyOverlayTheme();});
        top.addView(foldBtn,new LinearLayout.LayoutParams(dp(48),dp(32)));
        hideBtn=compactOverlayBtn("隐藏",11.5f,false,this::hidePanel);
        hideBtn.setPadding(dp(3),0,dp(3),0);
        LinearLayout.LayoutParams hideLp=new LinearLayout.LayoutParams(dp(44),dp(32));
        hideLp.leftMargin=dp(4);
        top.addView(hideBtn,hideLp);
        content.addView(top);

        final float[] touch=new float[4];
        titleView.setOnTouchListener((v,event)->{if(event.getAction()==MotionEvent.ACTION_DOWN){touch[0]=layout.x;touch[1]=layout.y;touch[2]=event.getRawX();touch[3]=event.getRawY();return true;}if(event.getAction()==MotionEvent.ACTION_MOVE){layout.x=Math.max(0,Math.min(getResources().getDisplayMetrics().widthPixels-layout.width,(int)(touch[0]+event.getRawX()-touch[2])));layout.y=Math.max(0,Math.min(getResources().getDisplayMetrics().heightPixels-dp(80),(int)(touch[1]+event.getRawY()-touch[3])));windows.updateViewLayout(panel,layout);return true;}if(event.getAction()==MotionEvent.ACTION_UP){v.performClick();return true;}return false;});

        body=new LinearLayout(this);body.setOrientation(LinearLayout.VERTICAL);content.addView(body);
        status=UiKit.text(this,"请打开学习通单题作答页，点「逐题填写 → 下一题」。",11.5f,overlayPalette.muted,false);status.setMaxLines(4);
        LinearLayout.LayoutParams stLp=new LinearLayout.LayoutParams(-1,-2);stLp.topMargin=dp(4);body.addView(status,stLp);
        answerView=UiKit.text(this,"",13.5f,overlayPalette.ok,true);answerView.setMaxLines(5);answerView.setPadding(dp(9),dp(6),dp(9),dp(6));
        LinearLayout.LayoutParams avLp=new LinearLayout.LayoutParams(-1,-2);avLp.topMargin=dp(6);body.addView(answerView,avLp);

        sequence=compactOverlayBtn("逐题填写 → 下一题",13,true,this::startSequence);
        LinearLayout.LayoutParams sqLp=new LinearLayout.LayoutParams(-1,dp(40));sqLp.topMargin=dp(6);body.addView(sequence,sqLp);

        LinearLayout actions=new LinearLayout(this);
        run=compactOverlayBtn("单题识题",12,false,this::start);
        inspect=compactOverlayBtn("只识题",12,false,()->start(true));
        stop=compactOverlayBtn("停止",12,true,this::stopWork);stop.setEnabled(false);
        actions.addView(run,UiKit.weight(this,38,1.2f,0,3));
        actions.addView(inspect,UiKit.weight(this,38,1f,3,3));
        actions.addView(stop,UiKit.weight(this,38,0.85f,3,0));
        LinearLayout.LayoutParams acLp=new LinearLayout.LayoutParams(-1,-2);acLp.topMargin=dp(6);body.addView(actions,acLp);

        LinearLayout more=new LinearLayout(this);
        fillBtn=compactOverlayBtn("填写当前答案",12,false,()->{if(!working&&!preparingWork&&current!=null&&currentAnswer!=null){beginProtected(()->{working=true;sequential=false;searchOnly=false;explicitReplace=true;run.setEnabled(false);stop.setEnabled(true);long job=++epoch;if(nativeViewportMode)prepareNativeViewport(job,currentNativeSource,nativeViewportPosition);apply(job,0);});}else message(working||preparingWork?"正在处理，请先停止当前流程。":"请先识别并取得当前题目的答案。");});
        menuBtn=compactOverlayBtn("更多功能 ▾",12,false,null);menuBtn.setOnClickListener(v->showMore(menuBtn));
        more.addView(fillBtn,UiKit.weight(this,38,1.1f,0,3));
        more.addView(menuBtn,UiKit.weight(this,38,0.9f,3,0));
        LinearLayout.LayoutParams mrLp=new LinearLayout.LayoutParams(-1,-2);mrLp.topMargin=dp(6);body.addView(more,mrLp);

        logPane=new ScrollView(this);logPane.setPadding(dp(8),dp(6),dp(8),dp(6));
        logText=UiKit.text(this,"",11,overlayPalette.subText,false);logText.setTextIsSelectable(true);logPane.addView(logText);
        LinearLayout.LayoutParams lpLog=new LinearLayout.LayoutParams(-1,dp(156));lpLog.topMargin=dp(8);body.addView(logPane,lpLog);logPane.setVisibility(View.GONE);

        applyOverlayTheme();
        layout=new WindowManager.LayoutParams(Math.min(dp(320),getResources().getDisplayMetrics().widthPixels-dp(24)),WindowManager.LayoutParams.WRAP_CONTENT,WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE|WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL,PixelFormat.TRANSLUCENT);layout.gravity=Gravity.TOP|Gravity.START;layout.x=dp(12);layout.y=dp(90);panel.setVisibility(View.GONE);
        SharedPreferences prefs=overlayPrefs(this);
        // 0.3.16 had a single "hidden" state with no in-app way back.
        if(prefs.getBoolean("docked",prefs.getBoolean("hidden",false)))setDocked(true);
        windows.addView(panel,layout);
        try{if(app.store.read().optBoolean("taskInterrupted"))message("上次处理被中断，完整答案缓存已保留。核对页面后可再次开始逐题，已有缓存会继续使用。");}catch(Exception error){ServiceHealth.failure(this,error);}
    }
    private void refreshPanelVisibility(boolean learningVisible){
        if(panel==null)return;
        int visibility;
        OverlayVisibilityPolicy.PanelState state=OverlayVisibilityPolicy.panelState(
                isOverlayHidden(this),learningVisible,takingScreenshot&&!docked,takingGesture);
        // Accessibility overlays are trusted windows. Let injected touches through without
        // removing their surface, changing focus or replaying window animations.
        int mask=WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE;
        int flags=state==OverlayVisibilityPolicy.PanelState.PASS_THROUGH?layout.flags|mask:layout.flags&~mask;
        if(flags!=layout.flags){
            layout.flags=flags;
            if(panel.isAttachedToWindow())windows.updateViewLayout(panel,layout);
        }
        switch(state){
            case PASS_THROUGH:
            case VISIBLE: visibility=View.VISIBLE;break;
            case TEMPORARILY_INVISIBLE: visibility=View.INVISIBLE;break;
            default: visibility=View.GONE;
        }
        if(panel.getVisibility()!=visibility)panel.setVisibility(visibility);
    }
    private Rect panelBoundsOnScreen(){
        if(panel==null||panel.getVisibility()!=View.VISIBLE||panel.getWidth()<=0||panel.getHeight()<=0)return null;
        int[] loc=new int[2];panel.getLocationOnScreen(loc);
        return new Rect(loc[0],loc[1],loc[0]+panel.getWidth(),loc[1]+panel.getHeight());
    }
    private boolean panelOverlapsTap(float x,float y){
        Rect r=panelBoundsOnScreen();
        return r!=null&&OverlayVisibilityPolicy.needsHideForTap(r.left,r.top,r.right,r.bottom,x,y);
    }
    private boolean panelOverlapsSwipe(float x,float startY,float endY){
        Rect r=panelBoundsOnScreen();
        return r!=null&&OverlayVisibilityPolicy.needsHideForSwipe(r.left,r.top,r.right,r.bottom,x,startY,endY);
    }
    private boolean learningWindowPresent(){
        if(foreground()!=null)return true;
        try{
            List<AccessibilityWindowInfo> list=getWindows();
            if(list!=null){
                for(AccessibilityWindowInfo win:list){
                    if(win==null||win.getType()!=AccessibilityWindowInfo.TYPE_APPLICATION)continue;
                    AccessibilityNodeInfo root=win.getRoot();
                    if(root!=null&&ScreenReader.PACKAGE.contentEquals(root.getPackageName()==null?"":root.getPackageName()))return true;
                }
            }
        }catch(RuntimeException ignored){}
        return false;
    }
    private final Runnable watchForeground=new Runnable(){@Override public void run(){if(panel==null)return;try{if(menuVisible || (isOverlayHidden(StudyService.this) && !hasActiveWork()))return;boolean allowed=learningWindowPresent();if(allowed){foregroundMisses=0;refreshPanelVisibility(true);}else{foregroundMisses++;if(foregroundMisses>=2){refreshPanelVisibility(false);if(working||preparingWork)stopWork();}}}catch(RuntimeException error){ServiceHealth.failure(StudyService.this,error);stopWork();refreshPanelVisibility(false);}finally{handler.postDelayed(this,1000);}}};
    private AccessibilityNodeInfo foreground(){AccessibilityNodeInfo root=getRootInActiveWindow();return root!=null&&ScreenReader.PACKAGE.contentEquals(root.getPackageName()==null?"":root.getPackageName())?root:null;}
    private AccessibilityNodeInfo freshForeground(){if(Build.VERSION.SDK_INT>=33)clearCache();AccessibilityNodeInfo root=foreground();if(root!=null&&Build.VERSION.SDK_INT<33&&!root.refresh())return null;return root;}
    private ScreenReader.Frame frame() throws Exception {return ScreenReader.capture(freshForeground(),getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels);}
    private boolean active(long job){return job==epoch&&working;}
    private void message(String text){RunJournal.add(text);if(status!=null)status.setText(text);updateOverlayStatusDot();updateLogs();}
    private void updateLogs(){if(logPane==null||logPane.getVisibility()!=View.VISIBLE)return;logText.setText(String.join("\n",RunJournal.read()));handler.post(()->{if(logPane!=null)logPane.fullScroll(View.FOCUS_DOWN);});}
    private void toggleLogs(){if(logPane==null)return;logPane.setVisibility(logPane.getVisibility()==View.VISIBLE?View.GONE:View.VISIBLE);if(logPane.getVisibility()==View.VISIBLE){collapsed=false;body.setVisibility(View.VISIBLE);updateLogs();}}
    private void showMore(View anchor){
        if(working||preparingWork){message("请先停止当前流程，再使用其他功能。");return;}PopupMenu menu=new PopupMenu(this,anchor);String[] names={"预览当前页题目","仅获取当前题答案","当前页搜题并填写（试用）","当前页搜题（只显示答案）","填答当前页缓存","重填当前页","OCR 当前题（只识别）","OCR 当前页预览","预览本题裁图","答案与纠正库","设置与模型连接","运行日志","导入已公布答案"};int[] ids={0,10,14,1,2,3,4,9,13,5,6,7,8};for(int i=0;i<names.length;i++)menu.getMenu().add(0,ids[i],0,names[i]);menu.setOnMenuItemClickListener(item->{int selected=item.getItemId();long stamp=epoch;menu.dismiss();handler.postDelayed(()->dispatchMore(selected,stamp,0),150);return true;});menu.setOnDismissListener(m->menuVisible=false);try{menuVisible=true;menu.show();}catch(RuntimeException error){menuVisible=false;message(safeMessage(error));}
    }
    private void dispatchMore(int selected,long stamp,int attempts){
        if(stamp!=epoch||working||preparingWork||docked||isOverlayHidden(this))return;if(foreground()==null){if(attempts<6)handler.postDelayed(()->dispatchMore(selected,stamp,attempts+1),150);else message("请回到学习通后重新选择功能。");return;}try{switch(selected){
            case 0:ScreenReader.Page preview=ScreenReader.page(freshForeground());if(preview.entries.isEmpty()){startBatch(BatchMode.OCR_PREVIEW);break;}List<Question> questions=new ArrayList<>();for(ScreenReader.Entry entry:preview.entries)questions.add(entry.question);app.previewQuestions=Collections.unmodifiableList(questions);startActivity(new Intent(this,RuntimePanelActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));break;
            case 10:beginProtected(()->startSingleInternal(false,true));break;
            case 14:startBatch();break;
            case 1:startBatch(BatchMode.SEARCH);break;case 2:startBatch(BatchMode.CACHED);break;
            case 3:android.app.AlertDialog confirm=new android.app.AlertDialog.Builder(this).setTitle("重新填答作业").setMessage("将按缓存或新答案替换当前作业的已有填写。考试页仍保留已答内容。是否继续？").setNegativeButton("取消",null).setPositiveButton("重新填答",(d,w)->handler.postDelayed(()->startBatch(BatchMode.REFILL),250)).create();confirm.getWindow().setType(WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY);confirm.show();break;
            case 4:startOcrInspection();break;case 13:previewVisual();break;
            case 5:startActivity(new Intent(this,LibraryActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));break;case 6:startActivity(new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));break;
            case 7:toggleLogs();break;
            case 8:importPublishedPage();break;case 9:startBatch(BatchMode.OCR_PREVIEW);break;
        }}catch(Exception error){message(safeMessage(error));}
    }
    private void beginProtected(Runnable action){
        if(working||preparingWork)return;preparingWork=true;long requested=++epoch;run.setEnabled(false);inspect.setEnabled(false);sequence.setEnabled(false);stop.setEnabled(true);message("正在准备当前任务的运行通知…");
        try{WorkService.begin(this,()->{if(requested!=epoch||!preparingWork)return;preparingWork=false;try{app.store.change(r->r.put("taskInterrupted",true));action.run();if(!working)endProtection();}catch(Exception error){stopWork();message(safeMessage(error));}},error->{if(requested==epoch||preparingWork){stopWork();message(error);}else if(!working)message(error);});}catch(Exception error){preparingWork=false;run.setEnabled(true);inspect.setEnabled(true);sequence.setEnabled(true);stop.setEnabled(false);message(safeMessage(error));}
    }
    private void endProtection(){
        if(takingGesture||takingScreenshot){
            takingGesture=false;takingScreenshot=false;
            refreshPanelVisibility(learningWindowPresent());
        }
        WorkService.end(this);if(isOverlayHidden(this))notifyOverlayChanged();try{app.store.change(r->r.put("taskInterrupted",false));}catch(Exception error){ServiceHealth.failure(this,error);}}
    public void cancelCurrentWork(){stopWork();}
    private void done(long job,String text){if(!active(job))return;if(batchRunning&&batchFilling){finishBatchItem(job,false,text);return;}working=false;sequential=false;sequentialViewport=null;batchRunning=false;batchFilling=false;endProtection();run.setEnabled(true);inspect.setEnabled(true);sequence.setEnabled(true);stop.setEnabled(false);message(text);}
    private void filled(long job,String text){if(sequential){if(!sequentialAdvancing){sequentialVerified++;sequenceNext(job,text);}}else if(batchRunning&&batchFilling)finishBatchItem(job,true,text);else done(job,text);}
    private boolean limitNextRun,limitThisRun; private void startSequence(){limitThisRun=limitNextRun;limitNextRun=false;beginProtected(()->{
        sequentialAdvancing=false;
        pageWait=null;
        currentOcrAnchor=null;
        currentVisualTarget=null;
        ocrPosition="";
        sequentialPosition="";
        current=null;currentNativeSource=null;currentAnswer=null;currentVision=null;currentVisionQuestion="";currentVisionSource="";nextUsedNativeClick=false;nextRetriedTap=false;nextTapFallbackTriggered=false;sessionPrefersTapForNext=false;sessionPrefersTapForOption=false;sequentialInitialStates=null;sequentialInitialStatesEpoch=0L;sequentialInitialSnapshot="";answerView.setText("");focusedEditors.clear();working=true;sequential=true;searchOnly=false;explicitReplace=false;batchRunning=false;batchFilling=false;currentFromBatch=false;inspectionOnly=false;singleCacheHits=0;singleModelRequests.set(0);sequentialVerified=0;sequentialPreserved=0;sequentialGuard=new SequentialGuard();cancellation=new Net.Cancel();long job=++epoch;
        try{startSequenceFrame(job,ScreenReader.singleFrame(freshForeground(),null,getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels));}catch(ScreenReader.NoNativeQuestionText missing){RunJournal.add(safeMessage(missing));readOcrNative(job,frame->startSequenceFrame(job,frame),null,error->done(job,error));}catch(Exception error){done(job,safeMessage(error));}
    });}
    private boolean needsVisualCapture(ScreenReader.Frame frame) throws Exception {
        if(!frame.question.visual())return false;
        if(currentVision==null)return true;
        if(frame.question.snapshot().equals(currentVisionQuestion))return false;
        return frame.sourceQuestion==null||!frame.sourceQuestion.snapshot().equals(currentVisionSource);
    }
    private void startSequenceFrame(long job,ScreenReader.Frame frame){
        if(!active(job)||!sequential)return;
        try{
            if(needsVisualCapture(frame)){captureVisual(job,frame.question.type,next->startSequenceFrame(job,next),error->done(job,error));return;}
            String position=ocrPosition.isEmpty() ? ScreenReader.position(freshForeground(),
                    getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels) : ocrPosition;
            String identity=SequentialGuard.occurrence(frame.question.snapshot(),position,frame.lines);
            sequentialGuard.begin(identity,SequentialGuard.parsePosition(position));
            sequenceQuestion(job,frame,position,identity);
        }catch(Exception error){done(job,safeMessage(error));}
    }
    private ScreenReader.Frame sequenceFrame() throws Exception {
        return nativeFrame();
    }
    private ScreenReader.Frame nativeFrame() throws Exception {
        AccessibilityNodeInfo root=freshForeground();int width=getResources().getDisplayMetrics().widthPixels,height=getResources().getDisplayMetrics().heightPixels;ScreenReader.Frame frame=currentOcrAnchor!=null?ScreenReader.refreshOcrRows(root,currentOcrAnchor,width,height):refreshVisualFrame(root,width,height);String position=ScreenReader.position(root,width,height);if(!nativeViewportPosition.isEmpty()&&!position.isEmpty()&&!nativeViewportPosition.equals(position))throw new Exception("题号已变化，当前流程已暂停。");return frame;
    }
    private ScreenReader.Frame refreshVisualFrame(AccessibilityNodeInfo root,int width,int height) throws Exception {
        if(nativeViewportQuestion!=null&&nativeViewportQuestion.visual()&&currentVisualTarget!=null){ScreenReader.VisualTarget live=ScreenReader.visualTarget(root,nativeViewportQuestion.type,width,height,currentVisualTarget.headingProof);currentVisualTarget.verifyIdentity(live);if(!nativeViewportQuestion.snapshot().equals(live.frame.sourceQuestion.snapshot()))throw new Exception("图片题已变化，请重新识题。");return live.frame;}
        return ScreenReader.singleFrame(root,nativeViewportQuestion,width,height);
    }
    private void prepareNativeViewport(long job,Question source,String position){
        if(!source.visual()){currentVisualTarget=null;currentVision=null;currentVisionQuestion="";currentVisionSource="";}
        nativeViewportMode=true;nativeViewportQuestion=source;nativeViewportPosition=position;long token=++nativeViewportEpoch;sequentialViewport=new SequentialViewport(this,handler,source,()->{try{return nativeFrame();}catch(Exception error){throw new IllegalStateException(safeMessage(error),error);}},()->active(job)&&nativeViewportMode&&token==nativeViewportEpoch,busy->{if(active(job)&&nativeViewportMode&&token==nativeViewportEpoch){takingGesture=busy;refreshPanelVisibility(busy||learningWindowPresent());}},
                this::panelBoundsOnScreen,()->docked?null:panelBoundsOnScreen(),capturing->{
                    if(active(job)&&nativeViewportMode&&token==nativeViewportEpoch){
                        takingScreenshot=capturing;refreshPanelVisibility(capturing||learningWindowPresent());
                    }
                });
    }
    private void sequenceQuestion(long job,ScreenReader.Frame frame,String position,String identity){
        if (!active(job) || !sequential) return;
        if (limitThisRun && sequentialAdvancing) {
            current = null;
            currentAnswer = null;
            answerView.setText("");
            done(job, "已进入下一题，本次单题测试结束。");
            return;
        }
        long questionToken=++sequentialQuestionEpoch;sequentialAdvancing=false;sequentialInitialStates=null;sequentialInitialStatesEpoch=0L;sequentialInitialSnapshot="";current=frame.question;currentNativeSource=frame.sourceQuestion;currentOcrAnchor=frame.ocrMapped()?frame:null;currentAnswer=null;currentFromNodes=true;currentFromBatch=false;sequentialPosition=position;sequentialIdentity=identity;lastStateSource="";lastVisualStates="";answerView.setText("逐题模式 "+position);message("正在核对当前题目和已有作答…");
        prepareNativeViewport(job,currentNativeSource,position);
        if(!current.visual()&&OcrBinding.needed(current)){message("正在 OCR 读取本题并核对原生控件…");screenshot(job,"");return;}
        if(!current.choice()){sequenceText(job,questionToken);return;}
        useCachedAnswer(job,current,()->{if(!active(job)||!sequential||questionToken!=sequentialQuestionEpoch)return;sequentialViewport.readStates(states->{if(!active(job)||!sequential||questionToken!=sequentialQuestionEpoch)return;try{validateSequenceStates(states);lastStateSource="single-page-viewport";lastVisualStates=states.toString();sequentialInitialStates=states;sequentialInitialStatesEpoch=questionToken;sequentialInitialSnapshot=currentNativeSource==null?current.snapshot():currentNativeSource.snapshot();if(!"多选题".equals(current.type)&&states.contains(Boolean.TRUE)){sequentialPreserved++;sequenceNext(job,"已有作答已核对并保留。");}else recognized(job,current,true);}catch(Exception error){done(job,safeMessage(error));}},error->done(job,error));});
    }
    private void useCachedAnswer(long job,Question question,Runnable miss){
        useCachedAnswer(job,question,miss,false);
    }
    private void sequenceText(long job,long questionToken){
        if(!active(job)||!sequential||questionToken!=sequentialQuestionEpoch)return;
        try {
            ScreenReader.Frame frame=sequenceFrame();
            List<AccessibilityNodeInfo> inputs=ScreenReader.inputs(frame);
            for(int i=0;i<inputs.size();i++)if(focusPrompt(job,frame,i,()->sequenceText(job,questionToken)))return;
            if(inputs.stream().allMatch(input->!inputText(input).isEmpty())) {
                sequentialPreserved++;
                sequenceNext(job,"已有文字作答已核对并保留。");
            } else recognized(job,current,true);
        } catch(Exception error){done(job,safeMessage(error));}
    }
    private void useCachedAnswer(long job,Question question,Runnable miss,boolean forceFill){
        Net.Cancel token=cancellation;app.worker.execute(()->{try{token.check();JSONObject settings=app.store.read();String provider=settings.optString("provider","deepseek"),scope;if("chatgpt".equals(provider))scope="chatgpt:"+settings.optString("activeAccount")+":"+settings.optString("chatgptModel");else{JSONObject profiles=settings.optJSONObject("apiProfiles"),profile=profiles==null?null:profiles.optJSONObject(provider);scope=profile==null?"local":new ModelClient(new RetryTransport(Net.HTTP)).namespace(profile);}boolean fill=forceFill||explicitReplace||sequential||(!searchOnly&&settings.optBoolean("autoFill",true));String answer=question.repeatedOptions()?null:app.cache.get(question,scope);token.check();if(answer==null){handler.post(()->{if(active(job))miss.run();});return;}String checked=question.validateAnswer(answer);app.store.change(r->r.put("lastQuestion",question.json()).put("lastAnswer",checked).put("lastNamespace",scope));handler.post(()->{if(!active(job))return;try{matching();singleCacheHits++;currentAnswer=checked;namespace=scope;answerView.setText("缓存答案："+checked);if(fill){message("命中缓存，正在核对本题并填写…");apply(job,0);}else done(job,"缓存答案已就绪，可点“填写当前答案”。");}catch(Exception error){done(job,safeMessage(error));}});}catch(Exception error){handler.post(()->done(job,safeMessage(error)));}});
    }
    private void validateSequenceStates(List<Boolean> states) throws Exception {if(states==null||states.size()!=current.options.size()||states.contains(null))throw new Exception("选项状态未完整核对，已暂停；不会进入下一题。");}
    private void sequenceNext(long job,String detail){
        if(!active(job)||!sequential||sequentialAdvancing)return;sequentialAdvancing=true;long questionToken=sequentialQuestionEpoch;try{sequentialGuard.completeCurrent(sequentialIdentity);if(sequentialGuard.isLast()){done(job,"最后一题已核对。填写"+sequentialVerified+"题，保留已有作答"+sequentialPreserved+"题；未交卷。");return;}message(detail+" 准备进入下一题；已填写"+sequentialVerified+"题。");handler.postDelayed(()->clickNext(job,questionToken),SequentialPacing.NEXT_START_DELAY_MS);}catch(Exception error){done(job,safeMessage(error));}
    }
    private void clickNext(long job,long questionToken){nextUsedNativeClick=false;nextRetriedTap=false;nextTapFallbackTriggered=false;verifyVisualAction(job,()->clickNextVerified(job,questionToken,0,sessionPrefersTapForNext));}
    private void clickNextVerified(long job,long questionToken,int scrollAttempts,boolean forceGesture){
        if(!active(job)||!sequential||questionToken!=sequentialQuestionEpoch)return;
        try{
            ScreenReader.Frame currentFrame=sequenceFrame();AccessibilityNodeInfo root=foreground();int width=getResources().getDisplayMetrics().widthPixels,height=getResources().getDisplayMetrics().heightPixels;
            AccessibilityNodeInfo next=ScreenReader.nextButton(root,width,height,currentFrame);
            if(next==null){
                if(scrollAttempts<3&&ScreenReader.scrollQuestionDown(currentFrame)){
                    message("本题已核对，正在向下寻找「下一题」…");
                    handler.postDelayed(()->clickNextVerified(job,questionToken,scrollAttempts+1,forceGesture),300);
                }else done(job,"本题已核对。请手动进入下一题，再点「逐题填写」。");
                return;
            }
            Rect bounds=new Rect();next.getBoundsInScreen(bounds);if(bounds.isEmpty()||!new Rect(0,0,width,height).contains(bounds))throw new Exception("下一题按钮不在可操作范围，已暂停。");
            Runnable changed = () -> {
                if (!active(job) || !sequential || questionToken != sequentialQuestionEpoch) return;
                restoreGesture(job);
                if (!nextRetriedTap) pageWait = new SequentialPacing.PageWait(SystemClock.elapsedRealtime());
                handler.postDelayed(() -> pollNext(job, questionToken, "", 0, 0),
                        SequentialPacing.NEXT_FIRST_POLL_DELAY_MS);
            };
            if(!forceGesture&&next.isClickable()&&next.performAction(AccessibilityNodeInfo.ACTION_CLICK)){
                nextUsedNativeClick=true;
                RunJournal.add("已触发「下一题」原生点击，等待下一题加载…");
                changed.run();
                return;
            }
            boolean hide=panelOverlapsTap(bounds.exactCenterX(),bounds.exactCenterY());
            if(hide){takingGesture=true;refreshPanelVisibility(true);}
            Runnable dispatchTap=()->{
                if(!active(job)||!sequential||questionToken!=sequentialQuestionEpoch){restoreGesture(job);return;}
                try{
                    Path path=new Path();path.moveTo(bounds.exactCenterX(),bounds.exactCenterY());
                    GestureDescription gesture=new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(path,0,SequentialPacing.TAP_GESTURE_DURATION_MS)).build();
                    if(!dispatchGesture(gesture,new GestureResultCallback(){@Override public void onCompleted(GestureDescription g){RunJournal.add("已轻触「下一题」，等待下一题加载…");changed.run();}@Override public void onCancelled(GestureDescription g){restoreGesture(job);done(job,"下一题操作已取消，已暂停。");}},handler))
                        throw new Exception("系统未接受下一题操作，已暂停。");
                }catch(Exception error){restoreGesture(job);done(job,safeMessage(error));}
            };
            if(hide)handler.postDelayed(dispatchTap,150);else dispatchTap.run();
        }catch(Exception error){restoreGesture(job);done(job,safeMessage(error));}
    }
    private void pollNext(long job,long questionToken,String previous,int attempts,int missingNativeStreak){
        if (!active(job) || !sequential || !sequentialAdvancing || questionToken != sequentialQuestionEpoch) return;
        if (pageWait.expired(SystemClock.elapsedRealtime(), attempts)) {
            done(job, pageWait.reason());
            return;
        }
        try{
            AccessibilityNodeInfo root=freshForeground();int width=getResources().getDisplayMetrics().widthPixels,height=getResources().getDisplayMetrics().heightPixels;
            ScreenReader.Frame frame=ScreenReader.singleFrame(root,null,width,height);
            String position=ScreenReader.position(root,width,height);
            boolean counterStillShowingPreviousQuestion=!position.isEmpty()&&position.equals(sequentialPosition);
            boolean genericVisualPlaceholder=frame.question.visual()&&frame.question.title.startsWith("请解答图片中的")&&position.isEmpty();
            boolean sameRawAsCurrent=!genericVisualPlaceholder&&currentNativeSource!=null&&frame.sourceQuestion!=null&&frame.sourceQuestion.snapshot().equals(currentNativeSource.snapshot())&&(position.isEmpty()||counterStillShowingPreviousQuestion);
            if(sameRawAsCurrent){
                if(SequentialPacing.shouldFallbackToNextTap(nextUsedNativeClick,nextRetriedTap,attempts)){
                    nextRetriedTap=true;nextTapFallbackTriggered=true;
                    RunJournal.add("「下一题」原生点击后页面未切换，改用坐标轻触重试…");
                    clickNextVerified(job,questionToken,0,true);
                    return;
                }
                handler.postDelayed(()->pollNext(job,questionToken,previous,attempts+1,0),SequentialPacing.NEXT_POLL_INTERVAL_MS);
                return;
            }
            String rawObs=(frame.sourceQuestion==null?frame.question.snapshot():frame.sourceQuestion.snapshot())+"/"+position;
            if(!rawObs.equals(previous)||counterStillShowingPreviousQuestion){
                handler.postDelayed(()->pollNext(job,questionToken,rawObs,attempts+1,0),SequentialPacing.NEXT_POLL_INTERVAL_MS);
                return;
            }
            if(frame.question.visual()){
                captureVisual(job,frame.question.type,next->acceptNextFrame(job,questionToken,next,position),error->done(job,error));
                return;
            }
            acceptNextFrame(job,questionToken,frame,position);
        }
        catch(ScreenReader.NoNativeQuestionText missing){
            int nextMissing=missingNativeStreak+1;
            if(pageWait.waitForNative(SystemClock.elapsedRealtime()) ||
                    (currentOcrAnchor==null && currentVisualTarget==null && !SequentialPacing.shouldTriggerOcrOnMissingNative(nextMissing))){
                handler.postDelayed(()->pollNext(job,questionToken,"",attempts+1,nextMissing),SequentialPacing.NEXT_POLL_INTERVAL_MS);
            } else {
                // Once the WebView starts replacing its nodes, retries must not tap Next again.
                nextRetriedTap=true;
                readOcrNative(job, frame -> acceptNextOcrFrame(job, questionToken, frame, previous, attempts),
                        null, error -> {
                    if (!active(job) || questionToken != sequentialQuestionEpoch) return;
                    long now=SystemClock.elapsedRealtime();
                    pageWait.ocrFailure(error,now);
                    if (pageWait.expired(now, attempts)) {
                        done(job, pageWait.reason());
                        return;
                    }
                    RunJournal.add("翻页后重新核对：" + error);
                    handler.postDelayed(() -> pollNext(job, questionToken, previous, attempts + 1, nextMissing),
                            SequentialPacing.NEXT_POLL_INTERVAL_MS);
                });
            }
        }
        catch(IllegalStateException|IllegalArgumentException invalid){done(job,safeMessage(invalid));}
        catch(Exception loading){handler.postDelayed(()->pollNext(job,questionToken,previous,attempts+1,missingNativeStreak),SequentialPacing.NEXT_POLL_INTERVAL_MS);}
    }
    private void acceptNextFrame(long job,long questionToken,ScreenReader.Frame frame,String position){
        if(!active(job)||!sequential||questionToken!=sequentialQuestionEpoch)return;
        try{
            String snapshot=SequentialGuard.occurrence(frame.question.snapshot(),position,frame.lines);
            SequentialGuard.Position parsed=SequentialGuard.parsePosition(position);
            if(sequentialGuard.probe(snapshot,parsed)==SequentialGuard.Decision.READY){
                if(nextTapFallbackTriggered&&!sessionPrefersTapForNext){sessionPrefersTapForNext=true;RunJournal.add("后续「下一题」将直接使用坐标轻触以提速。");}
                nextTapFallbackTriggered=false;
                sequentialGuard.commit(snapshot,parsed);
                sequenceQuestion(job,frame,position,snapshot);
                return;
            }
            handler.postDelayed(()->pollNext(job,questionToken,"",1,0),SequentialPacing.NEXT_POLL_INTERVAL_MS);
        }catch(Exception invalid){done(job,safeMessage(invalid));}
    }
    private void acceptNextOcrFrame(long job,long questionToken,ScreenReader.Frame frame,String previous,int attempts){
        if(!active(job)||!sequential||questionToken!=sequentialQuestionEpoch)return;
        try{
            pageWait.observed();
            String position=ocrPosition.isEmpty() ? ScreenReader.position(freshForeground(),
                    getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels) : ocrPosition;
            String snapshot=SequentialGuard.occurrence(frame.question.snapshot(),position,frame.lines);
            String observation=snapshot+"/"+position;
            boolean counterStillShowingPreviousQuestion=!position.isEmpty()&&position.equals(sequentialPosition);
            if(frame.ocrMapped() && !counterStillShowingPreviousQuestion
                    && sequentialGuard.probe(snapshot,SequentialGuard.parsePosition(position))==SequentialGuard.Decision.READY){
                // Confirm the same native stem, rows and window after the render settles.
                // Only the OCR text needs decoding once per stable page.
                handler.postDelayed(()->{
                    if(!active(job)||!sequential||questionToken!=sequentialQuestionEpoch)return;
                    try{
                        AccessibilityNodeInfo root=freshForeground();
                        int width=getResources().getDisplayMetrics().widthPixels;
                        int height=getResources().getDisplayMetrics().heightPixels;
                        ScreenReader.Frame fresh=ScreenReader.refreshOcrRows(root,frame,width,height);
                        if(position.equals(ScreenReader.sequencePosition(root,width,height,frame.lines))){
                            acceptNextFrame(job,questionToken,fresh,position);
                            return;
                        }
                    }catch(Exception changed){ /* Layout still loading. Read the new page again. */ }
                    pollNext(job,questionToken,"",attempts+1,SequentialPacing.OCR_GRACE_POLLS);
                },SequentialPacing.NEXT_POLL_INTERVAL_MS);
                return;
            }
            if(observation.equals(previous)&&!counterStillShowingPreviousQuestion){
                SequentialGuard.Position parsed=SequentialGuard.parsePosition(position);
                if(sequentialGuard.probe(snapshot,parsed)==SequentialGuard.Decision.READY){
                    if(nextTapFallbackTriggered&&!sessionPrefersTapForNext){sessionPrefersTapForNext=true;RunJournal.add("后续「下一题」将直接使用坐标轻触以提速。");}
                    nextTapFallbackTriggered=false;
                    sequentialGuard.commit(snapshot,parsed);
                    sequenceQuestion(job,frame,position,snapshot);
                    return;
                }
            }
            handler.postDelayed(()->pollNext(job,questionToken,observation,attempts+1,SequentialPacing.OCR_GRACE_POLLS),SequentialPacing.NEXT_POLL_INTERVAL_MS);
        }catch(Exception invalid){done(job,safeMessage(invalid));}
    }
    private void start(){start(false);}
    private void start(boolean inspection){
        beginProtected(()->startSingleInternal(inspection));
    }
    private void startSingleInternal(boolean inspection){
        startSingleInternal(inspection,false);
    }
    private void startSingleInternal(boolean inspection,boolean answerOnly){
        if(working)return;currentVision=null;currentVisionQuestion="";currentVisionSource="";focusedEditors.clear();sequential=false;nativeViewportMode=false;searchOnly=answerOnly;explicitReplace=false;singleCacheHits=0;singleModelRequests.set(0);currentNativeSource=null;currentFromBatch=false;inspectionOnly=inspection;current=null;currentAnswer=null;lastStateSource="";lastVisualStates="";answerView.setText("");working=true;run.setEnabled(false);inspect.setEnabled(false);stop.setEnabled(true);cancellation=new Net.Cancel();long job=++epoch;message("正在读取学习通当前题目…");
        try{AccessibilityNodeInfo root=freshForeground();int width=getResources().getDisplayMetrics().widthPixels,height=getResources().getDisplayMetrics().heightPixels;ScreenReader.Frame f=ScreenReader.singleFrame(root,null,width,height);acceptSingle(job,f);}catch(ScreenReader.NoNativeQuestionText unreadable){RunJournal.add(safeMessage(unreadable));readOcrNative(job,frame->acceptSingle(job,frame),q->recognized(job,q,false),error->done(job,error));}catch(Exception unavailable){done(job,safeMessage(unavailable));}
    }
    private void acceptSingle(long job,ScreenReader.Frame frame){if(!active(job))return;try{if(needsVisualCapture(frame)){captureVisual(job,frame.question.type,next->acceptSingle(job,next),error->done(job,error));return;}currentNativeSource=frame.sourceQuestion;current=frame.question;currentOcrAnchor=frame.ocrMapped()?frame:null;currentFromNodes=true;prepareNativeViewport(job,currentNativeSource,ScreenReader.position(freshForeground(),getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels));if(!current.visual()&&OcrBinding.needed(current))screenshot(job,"");else if(inspectionOnly)recognized(job,current,true);else useCachedAnswer(job,current,()->recognized(job,current,true));}catch(Exception error){done(job,safeMessage(error));}}
    private void readOcrNative(long job,java.util.function.Consumer<ScreenReader.Frame> ready,java.util.function.Consumer<Question> unbound,java.util.function.Consumer<String> failed){
        if(!active(job))return;ocrPosition="";currentNativeSource=null;current=null;currentAnswer=null;currentVision=null;currentVisionQuestion="";currentVisionSource="";answerView.setText("");currentFromNodes=false;nativeViewportMode=false;message("正在本机 OCR 识题，并核对题干、选项和输入框…");recognizeOcr(job,null,q->{if(!active(job))return;try{ScreenReader.Frame bound=ocrCandidate!=null&&ocrCandidate.question.snapshot().equals(q.snapshot())?ScreenReader.refreshOcrRows(freshForeground(),ocrCandidate,getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels):ScreenReader.bindOcr(freshForeground(),q,getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels);RunJournal.add("OCR 题目已与原生控件对应，可继续搜题和填答。");ready.accept(bound);}catch(Exception missing){try{if(ScreenReader.hasQuestionImages(freshForeground())){captureVisual(job,q.type,null,ScreenReader.ocrHeading(lastOcrLines,q.type),ready,failed);return;}}catch(Exception imageError){failed.accept(safeMessage(imageError));return;}RunJournal.add(safeMessage(missing));if(unbound!=null)unbound.accept(q);else failed.accept(safeMessage(missing));}},failed,ready);
    }
    private void captureVisual(long job,String type,java.util.function.Consumer<ScreenReader.Frame> ready,java.util.function.Consumer<String> failed){
        captureVisual(job,type,null,ready,failed);
    }
    private ScreenReader.VisualTarget locateVisual(String type,Question raw,Rect headingProof,int width,int height) throws Exception {AccessibilityNodeInfo root=freshForeground();if(raw!=null){ScreenReader.Page page=ScreenReader.page(root);if(!page.fingerprint.equals(batchPageFingerprint))throw new Exception("题目列表已变化，未使用裁图。");root=page.target(raw.snapshot()).group;}return ScreenReader.visualTarget(root,type,width,height,headingProof);}
    private void captureVisual(long job,String type,Question raw,java.util.function.Consumer<ScreenReader.Frame> ready,java.util.function.Consumer<String> failed){
        captureVisual(job,type,raw,null,ready,failed);
    }
    private static List<String> visualDigests(Bitmap image, ScreenReader.VisualTarget target) throws Exception {
        List<String> digests = new ArrayList<>();
        int firstBody = target.imageBounds.size() - target.renderedBodyCount;
        for (int i = 0; i < target.imageBounds.size(); i++) {
            Rect bounds = target.imageBounds.get(i);
            Bitmap part = Bitmap.createBitmap(image, bounds.left, bounds.top, bounds.width(), bounds.height());
            try {
                if (i >= firstBody) {
                    int[] pixels = new int[part.getWidth() * part.getHeight()];
                    part.getPixels(pixels, 0, part.getWidth(), 0, 0, part.getWidth(), part.getHeight());
                    if (!VisionInput.hasVisibleBody(pixels, part.getWidth(), part.getHeight()))
                        throw new Exception("选项内容尚未显示完整，请等待公式加载后重试。");
                }
                java.io.ByteArrayOutputStream bytes = new java.io.ByteArrayOutputStream();
                if (!part.compress(Bitmap.CompressFormat.PNG, 100, bytes)) throw new Exception("公式图片未能复核。");
                digests.add(VisionInput.fingerprint(bytes.toByteArray()));
            } finally {
                if (part != image) part.recycle();
            }
        }
        return digests;
    }

    private void captureVisual(long job,String type,Question raw,Rect headingProof,java.util.function.Consumer<ScreenReader.Frame> ready,java.util.function.Consumer<String> failed){
        final ScreenReader.VisualTarget before;try{before=locateVisual(type,raw,headingProof,getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels);}catch(Exception error){failed.accept(safeMessage(error));return;}
        message("已定位公式或题目图片，正在保留原图并核对填写目标…");
        captureImage(job, image -> {
            try {
                ScreenReader.VisualTarget now = locateVisual(type, raw, headingProof, image.getWidth(), image.getHeight());
                before.verify(now);
                ready.accept(decodeVisual(image, now));
            } catch (Exception error) {
                if (active(job)) failed.accept(safeMessage(error));
            } finally {
                image.recycle();
            }
        });
    }

    private ScreenReader.Frame decodeVisual(Bitmap image, ScreenReader.VisualTarget target) throws Exception {
        List<String> digests = visualDigests(image, target);
        Rect bounds = target.crop;
        Bitmap crop = Bitmap.createBitmap(image, bounds.left, bounds.top, bounds.width(), bounds.height());
        try {
            java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
            if (!crop.compress(Bitmap.CompressFormat.PNG, 100, out)) throw new Exception("题目裁图未完成。");
            Question decoded = VisionInput.bindContent(target.frame.question, digests);
            currentVision = new VisionInput(out.toByteArray(), "image/png");
            currentVisionQuestion = decoded.snapshot();
            currentVisionSource = target.frame.sourceQuestion.snapshot();
            currentVisualTarget = target;
            RunJournal.add("图片题已定位：原图 " + crop.getWidth() + "×" + crop.getHeight()
                    + "，已核对 " + digests.size() + " 个图像区域，其中选项正文 " + target.renderedBodyCount + " 行。");
            return target.frame.decoded(decoded);
        } finally {
            if (crop != image) crop.recycle();
        }
    }

    private boolean focusPrompt(long job,ScreenReader.Frame frame,int index,Runnable after){try{List<AccessibilityNodeInfo> fields=ScreenReader.inputs(frame);AccessibilityNodeInfo field=fields.get(index);if(!QuestionParser.inputPrompt(ScreenReader.inputValue(field)))return false;String key=job+"/"+frame.sourceQuestion.snapshot()+"/"+index;if(!focusedEditors.add(key))return false;boolean focused=field.performAction(AccessibilityNodeInfo.ACTION_FOCUS),clicked=field.performAction(AccessibilityNodeInfo.ACTION_CLICK);if(focused||clicked){handler.postDelayed(()->{if(active(job))after.run();},300);return true;}return false;}catch(Exception unavailable){return false;}}
    private void startBatch(){startBatch(BatchMode.ONE_CLICK);}
    private void startBatch(BatchMode mode){
        beginProtected(()->startBatchInternal(mode));
    }
    private void startBatchInternal(BatchMode mode){
        if(working)return;currentVision=null;currentVisionQuestion="";currentVisionSource="";focusedEditors.clear();singleCacheHits=0;singleModelRequests.set(0);inspectionOnly=mode==BatchMode.OCR_PREVIEW;sequential=false;nativeViewportMode=false;searchOnly=false;batchMode=mode;long job=++epoch;cancellation=new Net.Cancel();working=true;batchRunning=true;batchFilling=false;currentFromBatch=true;currentNativeSource=null;batchSources.clear();current=null;currentAnswer=null;batchCursor=0;batchSkipped=0;batchAvailable=0;batchAnsweredSkipped=0;answerView.setText("");run.setEnabled(false);inspect.setEnabled(false);stop.setEnabled(true);message("正在读取当前页全部题目…");
        try{AccessibilityNodeInfo root=foreground();if(batchMode==BatchMode.REFILL&&ScreenReader.exam(root,getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels))batchMode=BatchMode.CACHED;ScreenReader.Page page=ScreenReader.page(root);if(page.entries.isEmpty()){if(page.headingCount==0){batchOcrSingle(job);return;}if(page.failure!=null)throw page.failure;throw new Exception("没有读到完整题目，请核对题目页后重试。");}batchCompleted.clear();batchPageFingerprint=page.fingerprint;batchQuestions=new ArrayList<>();for(ScreenReader.Entry e:page.entries){if(batchMode!=BatchMode.REFILL&&batchMode!=BatchMode.OCR_PREVIEW&&ScreenReader.answered(e))batchAnsweredSkipped++;else batchQuestions.add(e.question);}batchSkipped=page.skipped;batchAnswers=new HashMap<>();message("已读取"+page.entries.size()+"题，保留已答"+batchAnsweredSkipped+"题，正在获取其余答案…");prepareBatch(job,new ArrayList<>(batchQuestions),0,new ArrayList<>());}
        catch(Exception e){done(job,safeMessage(e));}
    }
    private void batchOcrSingle(long job){batchRunning=false;batchFilling=false;currentFromBatch=false;inspectionOnly=batchMode==BatchMode.OCR_PREVIEW;searchOnly=batchMode==BatchMode.SEARCH;explicitReplace=batchMode==BatchMode.REFILL;java.util.function.Consumer<Question> preview=q->{app.previewQuestions=Collections.singletonList(q);done(job,"OCR 预览已就绪，未请求模型或填写。");startActivity(new Intent(this,RuntimePanelActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));};readOcrNative(job,frame->{if(inspectionOnly){preview.accept(frame.question);return;}if(batchMode==BatchMode.CACHED){try{current=frame.question;currentNativeSource=frame.sourceQuestion;currentFromNodes=true;prepareNativeViewport(job,currentNativeSource,ScreenReader.position(freshForeground(),getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels));useCachedAnswer(job,current,()->done(job,"本题没有可用缓存，请先搜题。"),true);}catch(Exception error){done(job,safeMessage(error));}}else acceptSingle(job,frame);},q->{if(inspectionOnly)preview.accept(q);else if(batchMode==BatchMode.CACHED)done(job,"无法核对原生填写目标，已保留缓存。可先搜题查看答案。");else recognized(job,q,false);},error->done(job,error));}
    private void startOcrInspection(){beginProtected(this::startOcrInspectionInternal);}
    private void startOcrInspectionInternal() {
        if (working) return;
        try {
            if (ScreenReader.hasQuestionImages(freshForeground())) {
                startSingleInternal(true);
                return;
            }
        } catch (Exception unavailable) {
            // Let the normal text inspection report any foreground or capture error.
        }
        sequential=false;nativeViewportMode=false;searchOnly=false;inspectionOnly=true;
        currentNativeSource=null;currentFromBatch=false;current=null;currentAnswer=null;
        working=true;run.setEnabled(false);inspect.setEnabled(false);stop.setEnabled(true);
        cancellation=new Net.Cancel();
        long job=++epoch;
        try {
            currentNativeSource=frame().question;
        } catch(ScreenReader.IncompleteQuestion incomplete) {
            done(job,incomplete.getMessage());
            return;
        } catch(Exception ignored) {}
        screenshot(job,"");
    }
    private void addPrepared(Question question,Question source,List<Question> ready) throws Exception {String id=question.snapshot();if(batchSources.containsKey(id)){batchSkipped++;RunJournal.add("重复识别结果已跳过，保留待人工核对。");return;}batchSources.put(id,source);ready.add(question);}
    private void prepareBatch(long job,List<Question> raw,int offset,List<Question> ready){
        if(!active(job)||!batchRunning)return;try{for(int i=offset;i<raw.size();i++){Question source=raw.get(i);if(ScreenReader.hasQuestionImages(ScreenReader.page(freshForeground()).target(source.snapshot()).group)){prepareVisualBatch(job,source,i+1,raw,ready);return;}if(batchMode!=BatchMode.OCR_PREVIEW&&!OcrBinding.needed(source)){addPrepared(source,source,ready);continue;}final int next=i+1;current=source;currentNativeSource=source;currentFromBatch=true;currentFromNodes=true;message("正在本机 OCR："+next+" / "+raw.size()+"题…");ensureVisible(job,source,0,()->{try{ScreenReader.Frame frame=ScreenReader.visible(foreground(),source,getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels);recognizeOcr(job,frame,decoded->{if(!active(job))return;try{addPrepared(decoded,source,ready);}catch(Exception error){batchSkipped++;}prepareBatch(job,raw,next,ready);},error->{if(!active(job))return;batchSkipped++;RunJournal.add("本题 OCR 已跳过："+error);prepareBatch(job,raw,next,ready);});}catch(Exception error){batchSkipped++;prepareBatch(job,raw,next,ready);}},error->{if(!active(job))return;batchSkipped++;RunJournal.add("本题无法完整显示，OCR 已跳过。");prepareBatch(job,raw,next,ready);});return;}
            batchQuestions=new ArrayList<>(ready);current=null;currentNativeSource=null;if(batchMode==BatchMode.OCR_PREVIEW){app.previewQuestions=Collections.unmodifiableList(new ArrayList<>(ready));done(job,"整页 OCR 完成："+ready.size()+"题，跳过"+batchSkipped+"题；未请求模型或填写。");startActivity(new Intent(this,RuntimePanelActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));return;}resolveBatch(job,new ArrayList<>(ready),cancellation);
        }catch(Exception error){done(job,safeMessage(error));}
    }
    private void resolveBatch(long job,List<Question> questions,Net.Cancel token){
        app.worker.execute(()->{try{
            token.check();JSONObject settings=app.store.read();String provider=settings.optString("provider","deepseek"),scope;JSONObject profile=null;String account=settings.optString("activeAccount"),model=settings.optString("chatgptModel");ModelClient client=new ModelClient(new RetryTransport(Net.HTTP));boolean combine=settings.optBoolean("fastMode",true);int chunkSize=combine?BatchAnswers.MAX_QUESTIONS:1;flowDelayMs=combine?300:Math.max(300,Math.min(3000,settings.optInt("delay",800)));
            if("chatgpt".equals(provider))scope="chatgpt:"+account+":"+model;
            else {JSONObject profiles=settings.optJSONObject("apiProfiles");profile=profiles==null?null:profiles.optJSONObject(provider);if(profile==null)throw new Exception("请在助手设置中保存 API Key 和模型。");scope=client.namespace(profile);}
            Map<String,String> answers=new HashMap<>();
            List<Question> pending=new ArrayList<>();
            for(Question q:questions) {
                token.check();
                String cached=AnswerCache.fromSnapshot(settings,q,scope);
                if(cached==null)pending.add(q);
                else answers.put(q.snapshot(),q.validateAnswer(cached));
            }
            if(batchMode!=BatchMode.CACHED){final JSONObject selectedProfile=profile;final String selectedScope=scope;Map<String,Question> indexed=new HashMap<>();for(Question q:pending)indexed.put(q.snapshot(),q);int cap=profile==null?1000:profile.optInt("maxTokens",1000);int[] requestCount={0};
                BatchRunner.run(pending,combine,cap,"chatgpt".equals(provider),token,
                    (chunk,c)->{pauseRequests(c,combine,requestCount);singleModelRequests.incrementAndGet();return "chatgpt".equals(provider)?app.chatgpt.solveBatch(account,model,chunk,c):client.solveBatch(selectedProfile,chunk,c);},
                    (q,c)->{pauseRequests(c,combine,requestCount);singleModelRequests.incrementAndGet();return "chatgpt".equals(provider)?app.chatgpt.solve(account,model,q,c):client.solve(selectedProfile,q,c);},
                    result->{for(Map.Entry<String,String> entry:result.entrySet()){token.check();Question q=indexed.get(entry.getKey());if(q==null)throw new Exception("回答题目标识不匹配。");String answer=q.validateAnswer(entry.getValue());app.cache.put(q,selectedScope,answer,false);String latest=app.cache.get(q,selectedScope);answers.put(entry.getKey(),latest==null?answer:latest);}},
                    (count,total,detail)->handler.post(()->{if(active(job))message(detail);}));
            }
            token.check();String resolvedScope=scope;boolean autofill=batchMode!=BatchMode.SEARCH&&(batchMode==BatchMode.CACHED||batchMode==BatchMode.REFILL||settings.optBoolean("autoFill",true));handler.post(()->{if(!active(job))return;batchAnswers=answers;batchAvailable=answers.size();namespace=resolvedScope;answerView.setText("已取得答案："+answers.size()+" / "+questions.size()+"题");if(!autofill){done(job,"搜题完成，"+answers.size()+"题答案已缓存，已答保留"+batchAnsweredSkipped+"题。可在答案库查看或点填答缓存。");return;}nextBatch(job);});
        }catch(Exception e){handler.post(()->done(job,"一键搜题已暂停，完整答案已缓存；再次点击可重试。"+safeMessage(e)));}});
    }
    private void pauseRequests(Net.Cancel token,boolean combine,int[] count) throws Exception {if(count[0]++==0||combine)return;for(int remaining=flowDelayMs;remaining>0;remaining-=100){token.check();Thread.sleep(Math.min(100,remaining));}token.check();}
    private void importPublishedPage(){
        beginProtected(this::importPublishedPageInternal);
    }
    private void importPublishedPageInternal(){
        if(working)return;try{ScreenReader.ReviewPage review=ScreenReader.reviewPage(foreground());reviewTargets=new ArrayList<>();Set<Integer> unsupported=new HashSet<>();for(PublishedAnswers.Skipped skipped:review.scan.skipped)if(skipped.reason.contains("图片")||skipped.reason.contains("题型"))unsupported.add(skipped.index);for(ScreenReader.ReviewTarget target:review.targets)if(target.question.choice()&&!unsupported.contains(target.index))reviewTargets.add(target);if(reviewTargets.isEmpty()){message("没有找到可导入的公布答案。请打开已公布正确答案的详情页。");return;}reviewItems.clear();reviewFingerprint=review.fingerprint;reviewFailures=review.scan.total-reviewTargets.size();reviewBaseSkipped=reviewFailures;reviewFailedStreak=0;working=true;batchRunning=false;batchFilling=false;cancellation=new Net.Cancel();long job=++epoch;run.setEnabled(false);inspect.setEnabled(false);stop.setEnabled(true);message("正在滚动核对整页公布答案；不会填写或交卷…");collectPublished(job,0,0);}
        catch(Exception error){message(safeMessage(error));}
    }
    private void collectPublished(long job,int position,int attempts){
        if(!active(job))return;try{
            if(position>=reviewTargets.size()||reviewFailedStreak>=3){reviewFailures=reviewBaseSkipped;for(ScreenReader.ReviewTarget target:reviewTargets)if(!reviewItems.containsKey(target.question.identity()))reviewFailures++;List<PublishedAnswers.Item> collected=new ArrayList<>(reviewItems.values());done(job,"公布答案扫描完成：可导入"+collected.size()+"题，未读取"+reviewFailures+"题。");if(collected.isEmpty())return;showPublishedConfirm(collected,reviewFailures);return;}
            ScreenReader.ReviewTarget original=reviewTargets.get(position);String id=original.question.identity();ScreenReader.ReviewPage page=ScreenReader.reviewPage(foreground());if(!page.fingerprint.equals(reviewFingerprint)){done(job,"试卷详情已变化，未导入任何答案。请核对页面后重试。");return;}
            for(PublishedAnswers.Item item:page.scan.items){String key=item.question.identity();PublishedAnswers.Item old=reviewItems.get(key);if(old!=null){List<String> a=new ArrayList<>(old.question.selectedTexts(old.answer)),b=new ArrayList<>(item.question.selectedTexts(item.answer));Collections.sort(a);Collections.sort(b);if(!a.equals(b))throw new Exception("同题公布答案存在冲突，未导入任何答案。");}reviewItems.putIfAbsent(key,item);}
            if(reviewItems.containsKey(id)){reviewFailedStreak=0;handler.postDelayed(()->collectPublished(job,position+1,0),100);return;}
            if(attempts>=9){reviewFailures++;reviewFailedStreak++;handler.post(()->collectPublished(job,position+1,0));return;}
            ScreenReader.ReviewTarget target=null;for(ScreenReader.ReviewTarget candidate:page.targets)if(candidate.index==original.index&&candidate.question.snapshot().equals(original.question.snapshot())){target=candidate;break;}if(target==null){done(job,"原题目已不在详情页，未导入任何答案。");return;}
            message("核对公布答案 "+(position+1)+" / "+reviewTargets.size()+"；已读"+reviewItems.size()+"题");if(attempts==0&&target.label.performAction(AccessibilityNodeInfo.AccessibilityAction.ACTION_SHOW_ON_SCREEN.getId())){handler.postDelayed(()->collectPublished(job,position,attempts+1),400);return;}
            Rect r=new Rect();target.label.getBoundsInScreen(r);Rect viewport=ScreenReader.contentViewport(foreground(),getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels);if(viewport.height()<400)throw new Exception("内容区域太小，未导入答案。");boolean forward=r.bottom>viewport.bottom||r.top>=viewport.bottom;float x=viewport.left+viewport.width()*0.84f,from=forward?viewport.bottom-100:viewport.top+100,to=forward?viewport.top+viewport.height()*0.3f:viewport.top+viewport.height()*0.7f;
            boolean hide=panelOverlapsSwipe(x,from,to);
            if(hide){takingGesture=true;refreshPanelVisibility(true);}
            Runnable runScroll=()->{if(!active(job)){restoreGesture(job);return;}try{if(foreground()==null)throw new Exception("页面已切换。");Path path=new Path();path.moveTo(x,from);path.lineTo(x,to);GestureDescription scroll=new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(path,0,450)).build();if(!dispatchGesture(scroll,new GestureResultCallback(){@Override public void onCompleted(GestureDescription g){restoreGesture(job);if(active(job))handler.postDelayed(()->collectPublished(job,position,attempts+1),400);}@Override public void onCancelled(GestureDescription g){restoreGesture(job);done(job,"公布答案扫描已取消，未导入任何答案。");}},handler))throw new Exception("系统未允许滚动。");}catch(Exception error){restoreGesture(job);done(job,safeMessage(error));}};
            if(hide)handler.postDelayed(runScroll,150);else runScroll.run();
        }catch(Exception error){done(job,safeMessage(error));}
    }
    private void showPublishedConfirm(List<PublishedAnswers.Item> items,int skipped){android.app.AlertDialog dialog=new android.app.AlertDialog.Builder(this).setTitle("导入公布答案").setMessage("已核对"+items.size()+"条明确公布答案，未读取"+skipped+"题。导入会同步纠正库和实际模型缓存，不会填写页面或交卷。").setNegativeButton("取消",null).setPositiveButton("导入",(d,w)->app.worker.execute(()->{try{CorrectionLibrary.Result result=new CorrectionLibrary(app.store).importPublished(items,namespace==null?"published":namespace);handler.post(()->{onAnswerLibraryChanged();message(result.summary());});}catch(Exception error){handler.post(()->message(safeMessage(error)));}})).create();dialog.getWindow().setType(WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY);dialog.show();}
    private void nextBatch(long job){
        if(!active(job)||!batchRunning)return;
        try{while(batchCursor<batchQuestions.size()){
                Question target=batchQuestions.get(batchCursor);String id=target.snapshot();if(batchCompleted.contains(id)){batchCursor++;continue;}String answer=app.cache.get(target,namespace);if(answer==null)answer=batchAnswers.get(id);if(answer==null){batchSkipped++;batchCursor++;continue;}
                current=target;currentNativeSource=batchSources.get(id);currentAnswer=target.validateAnswer(answer);currentFromNodes=true;currentFromBatch=true;lastStateSource="";lastVisualStates="";String displayedAnswer=currentAnswer;app.store.change(r->r.put("lastQuestion",target.json()).put("lastAnswer",displayedAnswer).put("lastNamespace",namespace));answerView.setText("第"+(batchCursor+1)+" / "+batchQuestions.size()+"题　答案："+currentAnswer);message("正在定位第"+(batchCursor+1)+"题；已核对"+batchCompleted.size()+"题");locateBatch(job,0);return;
            }
            done(job,"一键处理完成：已核对"+batchCompleted.size()+"题，已答保留"+batchAnsweredSkipped+"题，待人工"+batchSkipped+"题。请检查学习通保存提示，再自行提交。");
        }catch(Exception e){done(job,safeMessage(e));}
    }
    private void locateBatch(long job,int attempts){Question source=currentNativeSource==null?current:currentNativeSource;ensureVisible(job,source,attempts,()->{if(!active(job))return;batchFilling=true;message("正在填写并核对第"+(batchCursor+1)+" / "+batchQuestions.size()+"题…");apply(job,0);},error->finishBatchItem(job,false,error));}
    private void ensureVisible(long job,Question source,int attempts,Runnable ready,java.util.function.Consumer<String> failed){
        if(!active(job)||!batchRunning)return;
        try{
            if(attempts>9){failed.accept("题目无法完整显示，已跳过。");return;}
            AccessibilityNodeInfo root=freshForeground();ScreenReader.Page page=ScreenReader.page(root);if(!batchPageFingerprint.equals(page.fingerprint)){batchFilling=false;done(job,"题目列表已变化，一键处理已停止。请核对页面后重新开始。");return;}
            ScreenReader.Entry target=page.target(source.snapshot());
            try{ScreenReader.visible(root,page,source,getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels);awaitVisibleStable(job,source,"",0,ready,failed);return;}catch(ScreenReader.IncompleteQuestion incomplete){}
            if(attempts==0&&target.group.performAction(AccessibilityNodeInfo.AccessibilityAction.ACTION_SHOW_ON_SCREEN.getId())){handler.postDelayed(()->ensureVisible(job,source,attempts+1,ready,failed),400);return;}
            Rect viewport=ScreenReader.contentViewport(root,getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels),r=new Rect();target.group.getBoundsInScreen(r);if(viewport.height()<400)throw new Exception("当前内容区域太小，请收起键盘后重试。");
            boolean moveDown=r.bottom>viewport.bottom||r.top>=viewport.bottom;int distance=r.isEmpty()?(int)(viewport.height()*0.6):Math.max(200,Math.min((int)(viewport.height()*0.6),moveDown?Math.max(200,r.bottom-viewport.bottom+40):Math.max(200,viewport.top-r.top+40)));float x=viewport.left+viewport.width()*0.84f;float start=moveDown?viewport.bottom-80:viewport.top+80,end=moveDown?Math.max(viewport.top+80,start-distance):Math.min(viewport.bottom-80,start+distance);
            boolean hide=panelOverlapsSwipe(x,start,end);
            if(hide){takingGesture=true;refreshPanelVisibility(true);}
            Runnable runScroll=()->{if(!active(job)){restoreGesture(job);return;}try{if(foreground()==null)throw new Exception("页面已切换，已暂停。");Path path=new Path();path.moveTo(x,start);path.lineTo(x,end);GestureDescription scroll=new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(path,0,450)).build();if(!dispatchGesture(scroll,new GestureResultCallback(){@Override public void onCompleted(GestureDescription g){restoreGesture(job);if(active(job))handler.postDelayed(()->ensureVisible(job,source,attempts+1,ready,failed),400);}@Override public void onCancelled(GestureDescription g){restoreGesture(job);if(active(job))failed.accept("滚动已取消。");}},handler))throw new Exception("系统未允许滚动。");}catch(Exception error){restoreGesture(job);if(active(job))failed.accept(safeMessage(error));}};
            if(hide)handler.postDelayed(runScroll,150);else runScroll.run();
        }catch(Exception e){failed.accept(safeMessage(e));}
    }
    private String geometryKey(ScreenReader.Frame frame) throws Exception {
        StringBuilder key=new StringBuilder(frame.sourceQuestion.snapshot());Rect rect=new Rect();frame.nodes.get(0).getBoundsInScreen(rect);key.append(rect.toShortString());key.append(ScreenReader.contentViewport(foreground(),getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels).toShortString());for(int i=0;i<frame.sourceQuestion.options.size();i++){ScreenReader.option(frame,i).getBoundsInScreen(rect);key.append(rect.toShortString());}return key.toString();
    }
    private void awaitVisibleStable(long job,Question source,String previous,int attempts,Runnable ready,java.util.function.Consumer<String> failed){
        if(!active(job)||!batchRunning)return;
        try{AccessibilityNodeInfo root=freshForeground();ScreenReader.Page page=ScreenReader.page(root);if(!batchPageFingerprint.equals(page.fingerprint)){done(job,"题目列表已变化，一键处理已停止。");return;}ScreenReader.Frame visible=ScreenReader.visible(root,page,source,getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels);String key=geometryKey(visible);if(key.equals(previous)){ready.run();return;}if(attempts>=6){failed.accept("页面滚动尚未稳定，已保留本题待重试。");return;}handler.postDelayed(()->awaitVisibleStable(job,source,key,attempts+1,ready,failed),300);}
        catch(ScreenReader.IncompleteQuestion incomplete){if(attempts>=6)failed.accept(incomplete.getMessage());else handler.postDelayed(()->ensureVisible(job,source,attempts+1,ready,failed),300);}
        catch(Exception error){failed.accept(safeMessage(error));}
    }
    private void finishBatchItem(long job,boolean success,String detail){
        if(!active(job)||!batchRunning)return;batchFilling=false;try{if(success)batchCompleted.add(current.snapshot());else batchSkipped++;}catch(Exception ignored){batchSkipped++;}batchCursor++;message((success?"已核对。":"本题跳过："+detail)+"进度 "+batchCursor+" / "+batchQuestions.size());handler.postDelayed(()->nextBatch(job),flowDelayMs);
    }
    private void screenshot(long job,String textError){
        ScreenReader.Frame source=null;try{if(currentNativeSource!=null)source=nativeViewportMode?nativeFrame():currentFromBatch?ScreenReader.visible(foreground(),currentNativeSource,getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels):frame();}catch(Exception unavailable){done(job,safeMessage(unavailable));return;}boolean mapped=source!=null;recognizeOcr(job,source,q->recognized(job,q,mapped),error->done(job,error));
    }
    private static OcrGeometry.Box box(Rect r){return new OcrGeometry.Box(r.left,r.top,r.right,r.bottom);}
    private static final class OcrCaptureSnapshot {
        final Question question;final String questionSnapshot,pageFingerprint,batchFingerprint;final boolean batch;final int width,height,windowId;final Rect crop,viewport;final List<Rect> rows;
        OcrCaptureSnapshot(Question question,String questionSnapshot,String pageFingerprint,String batchFingerprint,boolean batch,int width,int height,int windowId,Rect crop,Rect viewport,List<Rect> rows){
            this.question=question;this.questionSnapshot=questionSnapshot;this.pageFingerprint=pageFingerprint;this.batchFingerprint=batchFingerprint;this.batch=batch;this.width=width;this.height=height;this.windowId=windowId;this.crop=new Rect(crop);this.viewport=new Rect(viewport);List<Rect> copy=new ArrayList<>();for(Rect row:rows)copy.add(new Rect(row));this.rows=Collections.unmodifiableList(copy);
        }
    }
    private OcrCaptureSnapshot snapshotOcr(Question source,boolean batched,String expectedBatchFingerprint) throws Exception {
        AccessibilityNodeInfo root=foreground();if(root==null)throw new Exception("页面已切换，OCR 已停止。");int width=getResources().getDisplayMetrics().widthPixels,height=getResources().getDisplayMetrics().heightPixels;
        if(width<=0||height<=0)throw new Exception("屏幕尺寸无法确认，OCR 已停止。");
        boolean singleSource=source!=null&&!batched&&nativeViewportMode;
        String pageFingerprint;
        if(singleSource)pageFingerprint=ScreenReader.position(root,width,height);
        else try{pageFingerprint=ScreenReader.page(root).fingerprint;}catch(Exception unreadable){if(batched||source!=null)throw unreadable;pageFingerprint="";}
        if(source==null)pageFingerprint+="/"+ScreenReader.recognitionFingerprint(root);
        if(batched&&(expectedBatchFingerprint.isEmpty()||!expectedBatchFingerprint.equals(pageFingerprint)))throw new Exception("题目列表已变化，OCR 已停止。");
        Rect viewport=ScreenReader.contentViewport(root,width,height),crop=new Rect(0,0,width,height);List<Rect> rows=new ArrayList<>();String questionSnapshot="";
        if(source!=null){
            ScreenReader.Frame fresh=singleSource?nativeFrame():batched?ScreenReader.visible(root,source,width,height):ScreenReader.capture(root,width,height);questionSnapshot=source.snapshot();if(!questionSnapshot.equals(fresh.sourceQuestion.snapshot()))throw new Exception("题目已变化，OCR 已停止。");
            if(fresh.nodes.isEmpty())throw new Exception("题目位置无法确认，OCR 已停止。");fresh.nodes.get(0).getBoundsInScreen(crop);if(crop.isEmpty()||!viewport.contains(crop)||!new Rect(0,0,width,height).contains(crop))throw new ScreenReader.IncompleteQuestion();
            for(int i=0;i<source.options.size();i++){Rect row=new Rect();ScreenReader.option(fresh,i).getBoundsInScreen(row);if(row.isEmpty()||!crop.contains(row)||!viewport.contains(row))throw new ScreenReader.IncompleteQuestion();rows.add(row);}
        }
        return new OcrCaptureSnapshot(source,questionSnapshot,pageFingerprint,expectedBatchFingerprint,batched,width,height,root.getWindowId(),crop,viewport,rows);
    }
    private void verifyOcrSnapshot(long job,OcrCaptureSnapshot before) throws Exception {
        if(!active(job))throw new Exception("操作已停止。");if(before.batch!=currentFromBatch||before.batch&&(!batchRunning||!before.batchFingerprint.equals(batchPageFingerprint)))throw new Exception("OCR 所属流程已变化，未使用识别结果。");
        Question liveSource=currentNativeSource==null?current:currentNativeSource;if(before.question!=null&&liveSource!=null&&!before.questionSnapshot.equals(liveSource.snapshot()))throw new Exception("当前题目已变化，未使用识别结果。");
        OcrCaptureSnapshot latest=snapshotOcr(before.question,before.batch,before.batchFingerprint);
        if(before.width!=latest.width||before.height!=latest.height||before.windowId!=latest.windowId||!before.questionSnapshot.equals(latest.questionSnapshot)||!before.pageFingerprint.equals(latest.pageFingerprint)||!before.crop.equals(latest.crop)||!before.viewport.equals(latest.viewport)||before.rows.size()!=latest.rows.size())throw new Exception("OCR 期间页面或题目位置已变化，未使用识别结果。");
        for(int i=0;i<before.rows.size();i++)if(!before.rows.get(i).equals(latest.rows.get(i)))throw new Exception("OCR 期间选项位置已变化，未使用识别结果。");
        if(!active(job))throw new Exception("操作已停止。");
    }
    private void recognizeOcr(long job,ScreenReader.Frame source,java.util.function.Consumer<Question> ready,java.util.function.Consumer<String> failed){
        recognizeOcr(job,source,ready,failed,null);
    }
    private void recognizeOcr(long job,ScreenReader.Frame source,java.util.function.Consumer<Question> ready,java.util.function.Consumer<String> failed,java.util.function.Consumer<ScreenReader.Frame> visualReady){
        if(!active(job))return;lastOcrLines=Collections.emptyList();ocrCandidate=null;final OcrCaptureSnapshot before;
        try{if(source!=null&&source.sourceQuestion==null)throw new Exception("原生题目身份无法确认，OCR 已停止。");before=snapshotOcr(source==null?null:source.sourceQuestion,currentFromBatch,currentFromBatch?batchPageFingerprint:"");}
        catch(Exception error){if(active(job))failed.accept(safeMessage(error));return;}
        captureImage(job,image->{
            Bitmap cropped=image;try{
                verifyOcrSnapshot(job,before);if(image.getWidth()!=before.width||image.getHeight()!=before.height)throw new Exception("截图坐标与截图前屏幕不一致，OCR 已停止。");
                if(before.question!=null){Rect crop=before.crop;cropped=Bitmap.createBitmap(image,crop.left,crop.top,crop.width(),crop.height());if(cropped!=image)image.recycle();}
                boolean hasImages = visualReady != null && before.question == null && ScreenReader.hasQuestionImages(freshForeground());
                if(before.question==null && !hasImages){cropped=ScreenReader.isolateOptionBodies(image,freshForeground());if(cropped!=image)image.recycle();}
                final Bitmap work = cropped;
                readOcrLines(job, work, before, lines -> {
                    try {
                        lastOcrLines = Collections.unmodifiableList(new ArrayList<>(lines.subList(0, Math.min(160, lines.size()))));
                        verifyOcrSnapshot(job, before);
                        if (visualReady != null && before.question == null) {
                            ocrPosition = ScreenReader.sequencePosition(freshForeground(), before.width, before.height, lines);
                            if (!ocrPosition.isEmpty()) RunJournal.add("已核对题号 " + ocrPosition);
                            if (QuestionParser.visualHeading(lines) == null
                                    && ScreenReader.recoverJudgment(freshForeground(), lines, ocrPosition, before.viewport)) {
                                RunJournal.add("题型文字不清，已通过题号和两行相反的判断选项核对题型。");
                            }
                        }
                        if (hasImages) {
                            String type = QuestionParser.visualHeading(lines);
                            if (type == null) throw new Exception("未能核对图片题的题型，请完整显示题目上方的题型。");
                            ScreenReader.VisualTarget target = locateVisual(type, null, ScreenReader.ocrHeading(lines, type),
                                    before.width, before.height);
                            visualReady.accept(decodeVisual(work, target));
                            return;
                        }
                        Question result;
                        if (before.question == null) {
                            try {
                                ocrCandidate = ScreenReader.bindOcrRows(freshForeground(), lines, before.width, before.height);
                                result = ocrCandidate.question;
                            } catch (Exception noRows) {
                                RunJournal.add("OCR 选项行核对：" + safeMessage(noRows));
                                result = QuestionParser.parseOcr(lines);
                            }
                        } else {
                            result = OcrBinding.bind(before.question, QuestionParser.parse(lines, false));
                            if (result.choice()) {
                                List<OcrGeometry.Box> rows = new ArrayList<>();
                                for (Rect row : before.rows) rows.add(box(row));
                                OcrGeometry.verify(lines, rows, box(before.crop), box(before.viewport));
                            }
                        }
                        if (active(job)) ready.accept(result);
                    } catch (Exception error) {
                        if (active(job)) failed.accept(safeMessage(error));
                    }
                }, failed);
            }catch(Exception|LinkageError error){if(!cropped.isRecycled())cropped.recycle();if(cropped!=image&&!image.isRecycled())image.recycle();if(active(job)){ServiceHealth.failure(this,error);failed.accept(error instanceof Exception?safeMessage((Exception)error):"文字识别初始化失败，请查看诊断。");}}
        });
    }
    // Keep the source alive through the optional second pass. Only the original pixels
    // are used for image questions, never the contrast-adjusted header.
    private void readOcrLines(long job, Bitmap work, OcrCaptureSnapshot before,
            java.util.function.Consumer<List<QuestionParser.Line>> ready, java.util.function.Consumer<String> failed) {
        recognizer().process(InputImage.fromBitmap(work, 0)).addOnCompleteListener(task -> {
            Bitmap header = null;
            boolean readingHeader = false;
            try {
                if (!active(job)) return;
                if (!task.isSuccessful()) {
                    if (task.getException() != null) ServiceHealth.failure(this, task.getException());
                    failed.accept("截图文字识别失败，请查看诊断信息。");
                    return;
                }
                List<QuestionParser.Line> lines = ScreenReader.ocrLines(task.getResult());
                if (before.question != null || before.viewport.isEmpty() || QuestionParser.visualHeading(lines) != null) {
                    ready.accept(lines);
                    return;
                }
                Rect band = new Rect(before.viewport);
                band.bottom = Math.min(band.bottom, band.top + Math.max(1, band.width() / 5));
                band.right = band.left + Math.max(1, band.width() * 3 / 4);
                int scale = band.width() < 650 ? 2 : 1;
                header = Bitmap.createBitmap(band.width() * scale, band.height() * scale, Bitmap.Config.ARGB_8888);
                Paint paint = new Paint(Paint.FILTER_BITMAP_FLAG);
                paint.setColorFilter(new ColorMatrixColorFilter(new float[]{
                        2,0,0,0,-235, 0,2,0,0,-235, 0,0,2,0,-235, 0,0,0,1,0}));
                new Canvas(header).drawBitmap(work, band, new Rect(0, 0, header.getWidth(), header.getHeight()), paint);
                final Bitmap enlarged = header;
                RunJournal.add("正在放大并增强题型区域，重新核对题型。");
                recognizer().process(InputImage.fromBitmap(enlarged, 0)).addOnCompleteListener(second -> {
                    try {
                        if (!active(job)) return;
                        if (second.isSuccessful()) {
                            List<QuestionParser.Line> retry = ScreenReader.ocrLines(second.getResult());
                            QuestionParser.mergeHeading(lines, retry, band.left, band.top, scale);
                        }
                        ready.accept(lines);
                    } catch (Exception error) {
                        if (active(job)) failed.accept(safeMessage(error));
                    } finally {
                        enlarged.recycle();
                        work.recycle();
                    }
                });
                readingHeader = true;
            } catch (Exception error) {
                if (active(job)) failed.accept(safeMessage(error));
            } finally {
                if (!readingHeader) {
                    if (header != null) header.recycle();
                    work.recycle();
                }
            }
        });
    }

    private interface ImageCallback {void accept(Bitmap image);}
    private void captureImage(long job,ImageCallback callback){
        captureImage(job,callback,0);
    }
    private void captureImage(long job,ImageCallback callback,int retries){
        if(foreground()==null){done(job,"请打开学习通的一道完整题目。");return;}
        boolean windowCapture=Build.VERSION.SDK_INT>=34;
        boolean hideOverlay=!docked&&OverlayVisibilityPolicy.needsHideForCapture(Build.VERSION.SDK_INT,windowCapture);
        long throttleWaitMs=SequentialPacing.remainingScreenshotDelayMs(SystemClock.uptimeMillis());
        Runnable executeCapture=()->{
            if(!active(job))return;
            if(hideOverlay){takingScreenshot=true;refreshPanelVisibility(true);}
            Runnable runCapture=()->{if(!active(job)){restoreCapture(job);return;}
                AccessibilityNodeInfo root=foreground();
                if(root==null){restoreCapture(job);done(job,"页面已切换，请回到学习通后重试。");return;}
                int windowId=root.getWindowId();
                android.util.DisplayMetrics display=getResources().getDisplayMetrics();
                int width=display.widthPixels,height=display.heightPixels;
                Rect displayBounds=new Rect(0,0,width,height);
                final Rect capturedBounds;
                try{
                    capturedBounds=WindowScreenshot.bounds(root,width,height,windowCapture);
                    if(!displayBounds.contains(capturedBounds))throw new Exception("截图窗口未完整显示。");
                }catch(Exception error){restoreCapture(job);done(job,safeMessage(error));return;}
                TakeScreenshotCallback capture=new TakeScreenshotCallback(){
                    @Override public void onSuccess(ScreenshotResult result){
                        SequentialPacing.recordScreenshotSuccess(SystemClock.uptimeMillis());
                        Bitmap bitmap=null;
                        try(HardwareBuffer buffer=result.getHardwareBuffer()){
                            if(!active(job))return;
                            AccessibilityNodeInfo live=foreground();
                            android.util.DisplayMetrics latest=getResources().getDisplayMetrics();
                            if(live==null||live.getWindowId()!=windowId||width!=latest.widthPixels||height!=latest.heightPixels||
                                    !capturedBounds.equals(WindowScreenshot.bounds(live,width,height,windowCapture)))
                                throw new Exception("截图期间窗口位置已变化，请重试本题。");
                            Bitmap hardware=Bitmap.wrapHardwareBuffer(buffer,result.getColorSpace());
                            if(hardware!=null)try{bitmap=hardware.copy(Bitmap.Config.ARGB_8888,false);}finally{hardware.recycle();}
                            WindowScreenshot.verify(bitmap,capturedBounds);
                            if(!displayBounds.equals(capturedBounds)){
                                Bitmap aligned=Bitmap.createBitmap(width,height,Bitmap.Config.ARGB_8888);
                                new android.graphics.Canvas(aligned).drawBitmap(bitmap,capturedBounds.left,capturedBounds.top,null);
                                bitmap.recycle();
                                bitmap=aligned;
                            }
                        }catch(Exception error){if(bitmap!=null&&!bitmap.isRecycled())bitmap.recycle();done(job,safeMessage(error));return;}
                        finally{restoreCapture(job);}
                        callback.accept(bitmap);
                    }
                    @Override public void onFailure(int code){
                        restoreCapture(job);
                        if(!active(job))return;
                        if(code==ERROR_TAKE_SCREENSHOT_INTERVAL_TIME_SHORT&&retries<SequentialPacing.SCREENSHOT_MAX_RETRIES)
                            handler.postDelayed(()->{if(active(job))captureImage(job,callback,retries+1);},SequentialPacing.SCREENSHOT_RETRY_DELAY_MS);
                        else done(job,"当前页面无法截图（"+code+"），未执行填写。");
                    }
                };
                try{if(windowCapture)takeScreenshotOfWindow(windowId,getMainExecutor(),capture);else takeScreenshot(Display.DEFAULT_DISPLAY,getMainExecutor(),capture);}
                catch(RuntimeException error){restoreCapture(job);ServiceHealth.failure(this,error);done(job,"截图未完成，请查看服务诊断。");}
            };
            if(hideOverlay)handler.postDelayed(runCapture,180);else runCapture.run();
        };
        long preHideDelay=hideOverlay?Math.max(0L,throttleWaitMs-180L):throttleWaitMs;
        if(preHideDelay>0L)handler.postDelayed(executeCapture,preHideDelay);else executeCapture.run();
    }
    private void restoreCapture(long job){if(job==epoch&&takingScreenshot){takingScreenshot=false;refreshPanelVisibility(learningWindowPresent());}}
    private void recognized(long job,Question question,boolean nodes){
        if(!active(job))return;current=question;currentFromNodes=nodes;message("已识别"+question.type+"："+question.title+(inspectionOnly?"":"\n正在获取答案…"));
        if(inspectionOnly){StringBuilder detail=new StringBuilder(question.title);for(int i=0;i<question.options.size();i++)detail.append('\n').append((char)('A'+i)).append(". ").append(question.options.get(i));if(question.visual())detail.append("\n公式 / 图形已保留原图，可在更多功能中预览裁图。");answerView.setText(detail.toString());done(job,"已识别"+question.type+(question.visual()?"，图片与填写目标已定位。":"，"+question.options.size()+"个选项。")+"此次只识题，未请求模型或填写。");return;}
        final VisionInput picture=currentVision;
        final Runnable retryTruncated = sequential ? () -> {
            singleModelRequests.incrementAndGet();
            RunJournal.add("Gemini 输出被截断，已丢弃不完整结果，按原设置重试本题一次。");
        } : null;
        if(question.visual())try{VisionInput.requireImage(question,picture);if(!app.store.read().optBoolean("visionInput",false)){offerVision(job);return;}}catch(Exception error){done(job,safeMessage(error));return;}
        Net.Cancel token=cancellation;
        app.worker.execute(()->{try{
            token.check();JSONObject settings=app.store.read();ResolvedAnswer result=resolveAnswer(settings,question,picture,token,true,retryTruncated);String resolved=result.answer,ns=result.scope;boolean cached=result.cached;
            boolean autofill=settings.optBoolean("autoFill",true);
            handler.post(()->{if(!active(job))return;if(cached){singleCacheHits++;RunJournal.add("本题已使用缓存，未请求模型。");}currentAnswer=resolved;namespace=ns;answerView.setText("答案："+resolved);if(!searchOnly&&(autofill||sequential)&&nodes){message("答案已就绪，正在核对页面并填写…");apply(job,0);}else done(job,nodes?"答案已就绪，可点“填写当前答案”。":"已通过截图识题。当前页面未提供可靠的选项状态，请参考答案手动填写。");});
        }catch(Exception e){handler.post(()->done(job,safeMessage(e)));}});
    }
    private static final class VisionPermissionRequired extends Exception {}
    private void previewVisual() throws Exception {if(currentVision==null||current==null||!current.visual())throw new Exception("请先对当前图片题点“只识题”，再预览裁图。");matching();byte[] bytes=java.util.Base64.getDecoder().decode(currentVision.base64);Bitmap bitmap=BitmapFactory.decodeByteArray(bytes,0,bytes.length);ImageView image=new ImageView(this);image.setAdjustViewBounds(true);image.setPadding(dp(12),dp(12),dp(12),dp(12));image.setImageBitmap(bitmap);android.app.AlertDialog dialog=new android.app.AlertDialog.Builder(this).setTitle("本题裁图 · 本次预览不发送").setView(image).setPositiveButton("关闭",null).create();dialog.getWindow().setType(WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY);dialog.setOnDismissListener(d->{menuVisible=false;if(bitmap!=null&&!bitmap.isRecycled())bitmap.recycle();});menuVisible=true;dialog.show();}
    private static final class ResolvedAnswer {final String answer,scope;final boolean cached;ResolvedAnswer(String a,String s,boolean c){answer=a;scope=s;cached=c;}}
    private ResolvedAnswer resolveAnswer(JSONObject settings,Question question,VisionInput picture,Net.Cancel token) throws Exception {return resolveAnswer(settings,question,picture,token,false,null);}
    private ResolvedAnswer resolveAnswer(JSONObject settings,Question question,VisionInput picture,Net.Cancel token,boolean recordLast,Runnable retryTruncated) throws Exception {token.check();String provider=settings.optString("provider","deepseek"),scope,account=settings.optString("activeAccount"),model=settings.optString("chatgptModel");JSONObject profiles=settings.optJSONObject("apiProfiles"),profile=profiles==null?null:profiles.optJSONObject(provider);ModelClient client=new ModelClient(new RetryTransport(Net.HTTP));if("chatgpt".equals(provider))scope="chatgpt:"+account+":"+model;else{if(profile==null)throw new Exception("请在助手设置中保存 API Key 和模型。");scope=client.namespace(profile);}String answer=question.repeatedOptions()?null:app.cache.get(question,scope);boolean cached=answer!=null;if(!cached){VisionInput.requireImage(question,picture);if(question.visual()&&!settings.optBoolean("visionInput",false))throw new VisionPermissionRequired();singleModelRequests.incrementAndGet();answer="chatgpt".equals(provider)?app.chatgpt.solve(account,model,question,picture,token):client.solve(profile,question,picture,token,retryTruncated);}token.check();
        if(question.repeatedOptions()){
            // Only use the validated letters against this exact live snapshot. Never
            // try to infer a letter from a duplicate string in the answer cache.
            String checked=question.validateAnswer(answer);
            if(recordLast)app.store.change(r->r.put("lastQuestion",question.json()).put("lastAnswer",checked).put("lastNamespace",scope));
            return new ResolvedAnswer(checked,scope,false);
        }
        String latest;if(recordLast){latest=app.cache.putAndRecordLast(question,scope,answer);}else{app.cache.put(question,scope,answer,false);String readBack=app.cache.get(question,scope);latest=readBack==null?answer:readBack;}return new ResolvedAnswer(latest,scope,cached);}
    private void prepareVisualBatch(long job,Question source,int next,List<Question> raw,List<Question> ready){ensureVisible(job,source,0,()->captureVisual(job,source.type,source,frame->{Question q=frame.question;VisionInput picture=currentVision;if(batchMode==BatchMode.OCR_PREVIEW||batchMode==BatchMode.CACHED){try{addPrepared(q,source,ready);currentVision=null;prepareBatch(job,raw,next,ready);}catch(Exception error){done(job,safeMessage(error));}return;}Net.Cancel token=cancellation;app.worker.execute(()->{try{ResolvedAnswer result=resolveAnswer(app.store.read(),q,picture,token);handler.post(()->{if(!active(job))return;try{if(result.cached)singleCacheHits++;addPrepared(q,source,ready);currentVision=null;prepareBatch(job,raw,next,ready);}catch(Exception error){done(job,safeMessage(error));}});}catch(VisionPermissionRequired consent){handler.post(()->{if(active(job)){current=q;currentVision=picture;offerVision(job);}});}catch(Exception error){handler.post(()->{if(active(job)){batchSkipped++;RunJournal.add("图片题未取得完整答案："+safeMessage(error));currentVision=null;prepareBatch(job,raw,next,ready);}});}});},error->{if(active(job)){batchSkipped++;RunJournal.add(error);prepareBatch(job,raw,next,ready);}}),error->{if(active(job)){batchSkipped++;RunJournal.add(error);prepareBatch(job,raw,next,ready);}});}
    private void offerVision(long job){BatchMode continueBatch=batchRunning?batchMode:null;boolean continueSequence=sequential,answerOnly=searchOnly,limited=sequential&&limitThisRun;done(job,"图片题已定位。看图解题需将下方题目裁图发送给你选择的支持图像输入的模型。");LinearLayout content=new LinearLayout(this);content.setOrientation(LinearLayout.VERTICAL);content.setPadding(dp(16),dp(8),dp(16),dp(8));content.addView(text("仅发送本题裁图，不发送整屏、账号或其他题目；沿用当前模型配置。可在设置中关闭。模型需支持图像输入，图片会计入该服务用量。",13));Bitmap preview=null;try{byte[] bytes=java.util.Base64.getDecoder().decode(currentVision.base64);preview=BitmapFactory.decodeByteArray(bytes,0,bytes.length);ImageView view=new ImageView(this);view.setAdjustViewBounds(true);view.setImageBitmap(preview);content.addView(view,new LinearLayout.LayoutParams(-1,dp(180)));}catch(Exception ignored){}final Bitmap shown=preview;android.app.AlertDialog dialog=new android.app.AlertDialog.Builder(this).setTitle("启用图片 / 公式识题").setView(content).setNegativeButton("暂不启用",null).setPositiveButton("允许题目裁图并继续",(d,w)->{try{app.store.change(r->r.put("visionInput",true));handler.postDelayed(()->{if(epoch!=job||working||preparingWork)return;if(foreground()==null){message("图片识题已启用，请回到学习通后重新开始。");return;}if(continueBatch!=null)startBatch(continueBatch);else if(continueSequence){limitNextRun=limited;startSequence();}else beginProtected(()->startSingleInternal(false,answerOnly));},300);}catch(Exception error){message(safeMessage(error));}}).create();dialog.getWindow().setType(WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY);dialog.setOnDismissListener(d->{menuVisible=false;if(shown!=null&&!shown.isRecycled())shown.recycle();});menuVisible=true;dialog.show();}
    private String safeMessage(Exception e){String text=e.getMessage();return text==null||text.length()>500?"操作未完成，请检查网络和模型设置后重试。":text;}
    private ScreenReader.Frame matching() throws Exception {if(!currentFromNodes)throw new Exception("截图识题尚不能核对选中状态，请人工填写。");Question source=currentNativeSource==null?current:currentNativeSource;ScreenReader.Frame f=nativeViewportMode?nativeFrame():(currentFromBatch?ScreenReader.visible(freshForeground(),source,getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels):frame());if(!source.snapshot().equals(f.question.snapshot()))throw new Exception("题目或选项已变化，已停止填写。请重新识题。");return currentNativeSource==null?f:f.decoded(current);}
    private interface ChoiceCallback {void accept(ScreenReader.Frame frame,List<Boolean> states);}
    private void choiceStates(long job,ChoiceCallback callback){choiceStates(job,callback,0);}
    private void choiceStates(long job,ChoiceCallback callback,int stabilityRetries){
        if(nativeViewportMode){if(sequentialViewport==null){done(job,"单题读取尚未准备好，已暂停。");return;}sequentialViewport.readStates(states->{if(!active(job)||!nativeViewportMode)return;try{validateSequenceStates(states);lastStateSource="single-page-viewport";lastVisualStates=states.toString();callback.accept(null,states);}catch(Exception error){done(job,safeMessage(error));}},error->done(job,error));return;}
        try{
            ScreenReader.Frame f=matching();List<Boolean> states=new ArrayList<>();List<Rect> regions=new ArrayList<>();boolean missing=false;
            for(int i=0;i<current.options.size();i++){AccessibilityNodeInfo node=ScreenReader.option(f,i);Boolean state=ScreenReader.checked(node);states.add(state);missing|=state==null;Rect r=new Rect();node.getBoundsInScreen(r);regions.add(r);}
            if(!missing){lastStateSource="accessibility";lastVisualStates=states.toString();callback.accept(f,states);return;}
            captureImage(job,image->{try{
                int screenWidth=getResources().getDisplayMetrics().widthPixels,screenHeight=getResources().getDisplayMetrics().heightPixels;
                if(image.getWidth()!=screenWidth||image.getHeight()!=screenHeight)throw new Exception("截图坐标与当前屏幕不一致，未执行点选。");
                for(int i=0;i<regions.size();i++){Rect region=regions.get(i);if(region.isEmpty()||region.left<0||region.top<0||region.right>image.getWidth()||region.bottom>image.getHeight())throw new Exception("选项不在可核对的截图区域，未执行点选。");
                    if(states.get(i)==null){int[] pixels=new int[region.width()*region.height()];image.getPixels(pixels,0,region.width(),region.left,region.top,region.width(),region.height());states.set(i,ChoiceVisualState.classify(pixels,region.width(),region.height()));}
                }
                image.recycle();ScreenReader.Frame fresh=matching();boolean moved=false;for(int i=0;i<regions.size();i++){Rect latest=new Rect();ScreenReader.option(fresh,i).getBoundsInScreen(latest);moved|=!latest.equals(regions.get(i));}
                if(moved||states.contains(null)){if(stabilityRetries<2&&active(job)){message(moved?"选项仍在移动，等待稳定后重新核对…":"正在重新核对选项样式…");handler.postDelayed(()->choiceStates(job,callback,stabilityRetries+1),350);return;}throw new Exception(moved?"选项位置仍在变化，未执行点选。":"页面样式暂不能可靠核对选项，请人工确认。");}
                lastStateSource="window-outline";lastVisualStates=states.toString();if(active(job))callback.accept(fresh,states);
            }catch(Exception e){done(job,safeMessage(e));}finally{if(!image.isRecycled())image.recycle();}});
        }catch(Exception e){done(job,safeMessage(e));}
    }
    private List<Boolean> reusableInitialStates(int attempts) throws Exception {
        if(!sequential||!nativeViewportMode||attempts!=0||current==null)return null;
        String currentSnapshot=currentNativeSource==null?current.snapshot():currentNativeSource.snapshot();
        if(!SequentialPacing.canReuseInitialStates(sequential,nativeViewportMode,attempts,sequentialQuestionEpoch,sequentialInitialStatesEpoch,currentSnapshot,sequentialInitialSnapshot,sequentialInitialStates,current.options.size(),null))return null;
        ScreenReader.Frame live=matching();
        List<Boolean> liveNative=new ArrayList<>(current.options.size());
        for(int i=0;i<current.options.size();i++)liveNative.add(ScreenReader.checked(ScreenReader.rawOption(live,i)));
        if(!SequentialPacing.canReuseInitialStates(sequential,nativeViewportMode,attempts,sequentialQuestionEpoch,sequentialInitialStatesEpoch,currentSnapshot,sequentialInitialSnapshot,sequentialInitialStates,current.options.size(),liveNative))return null;
        List<Boolean> reused=sequentialInitialStates;
        sequentialInitialStates=null;sequentialInitialStatesEpoch=0L;sequentialInitialSnapshot="";
        return reused;
    }
    private void applyChoice(long job,String answer,int attempts,List<Integer> verifyIndices,int verifyPoll,boolean fallbackTapUsed){
        if(!active(job))return;if(attempts>current.options.size()+1){done(job,"点选次数超过预期，已停止。请人工核对。");return;}
        ChoiceCallback handleStates=(f,states)->{if(!active(job))return;try{
            if(sequential&&"多选题".equals(current.type)){
                FillPolicy.Choice completion=FillPolicy.completeMultiple(states,answer);
                if(completion==FillPolicy.Choice.UNKNOWN){done(job,"本题已选内容与答案冲突，已保留。核对后可点「填写当前答案」或手动修改。");return;}
                if(attempts==0&&completion==FillPolicy.Choice.KEEP){sequentialPreserved++;sequenceNext(job,"多选题已完整核对并保留。");return;}
            }else if(sequential&&attempts==0&&states.contains(Boolean.TRUE)){
                sequentialPreserved++;sequenceNext(job,"已有作答已核对并保留。");return;
            }
            if(nativeViewportMode&&!sequential&&!explicitReplace&&attempts==0&&states.contains(Boolean.TRUE)){boolean same=true;for(int i=0;i<states.size();i++)same&=states.get(i)==(answer.indexOf((char)('A'+i))>=0);if(!same){done(job,"已有作答已保留。核对答案后，如需替换可点“填写当前答案”。");return;}}
            if(batchRunning&&FillPolicy.choice(states,batchMode!=BatchMode.REFILL,attempts>0)==FillPolicy.Choice.KEEP){batchAnsweredSkipped++;batchFilling=false;batchCursor++;message("已有作答已保留，继续处理下一题。");handler.postDelayed(()->nextBatch(job),flowDelayMs);return;}
            List<Integer> unconfirmed=new ArrayList<>();
            if(verifyIndices!=null){
                for(int idx:verifyIndices){
                    boolean wanted=answer.indexOf((char)('A'+idx))>=0;
                    if(!Boolean.valueOf(wanted).equals(states.get(idx)))unconfirmed.add(idx);
                }
            }
            if(!unconfirmed.isEmpty()){
                if(!fallbackTapUsed&&!sessionPrefersTapForOption&&verifyPoll==1){
                    RunJournal.add("选项原生点击后未见状态变化，改用坐标轻触重试…");
                    clickOptions(unconfirmed,true,job,()->handler.postDelayed(()->applyChoice(job,answer,attempts,unconfirmed,verifyPoll+1,true),nativeViewportMode?SequentialPacing.OPTION_VERIFY_RECHECK_MS:SequentialPacing.OPTION_VERIFY_DELAY_BATCH_MS));
                    return;
                }
                if(verifyPoll<4){handler.postDelayed(()->applyChoice(job,answer,attempts,unconfirmed,verifyPoll+1,fallbackTapUsed),nativeViewportMode?SequentialPacing.OPTION_VERIFY_RECHECK_MS:400L);return;}
                throw new Exception("页面未确认选项变化，已停止。请人工核对。");
            }
            if(verifyIndices!=null&&!verifyIndices.isEmpty()&&fallbackTapUsed&&!sessionPrefersTapForOption){
                sessionPrefersTapForOption=true;
                RunJournal.add("后续选项将直接使用坐标轻触以提速。");
            }
            List<Integer> targets=SequentialPacing.plannedClicks(current.type,states,answer);
            if(!targets.isEmpty()){
                boolean forceTap=sequential&&sessionPrefersTapForOption;
                clickOptions(targets,forceTap,job,()->handler.postDelayed(()->applyChoice(job,answer,attempts+1,targets,0,forceTap),nativeViewportMode?SequentialPacing.OPTION_VERIFY_DELAY_NATIVE_MS:SequentialPacing.OPTION_VERIFY_DELAY_BATCH_MS));
                return;
            }
            for(int i=0;i<states.size();i++)if(states.get(i)!=(answer.indexOf((char)('A'+i))>=0))throw new Exception("选项状态与答案不一致，请人工核对。");
            verifyVisualAction(job,()->filled(job,"已核对页面选项。请查看学习通的已答和保存提示；助手不代替平台确认服务器保存。"));
        }catch(Exception e){done(job,safeMessage(e));}};
        try{
            List<Boolean> reused=reusableInitialStates(attempts);
            if(reused!=null){handleStates.accept(null,reused);return;}
        }catch(Exception error){done(job,safeMessage(error));return;}
        choiceStates(job,handleStates);
    }
    /** Recheck actual formula pixels after a slow model response and before each write. */
    private void verifyVisualAction(long job,Runnable ready){
        if(!active(job))return;if(current==null||!current.visual()){ready.run();return;}
        final Question expected=current;final Question raw=currentFromBatch?currentNativeSource:null;final ScreenReader.VisualTarget before;
        try{if(currentFromBatch&&(currentVision==null||!current.snapshot().equals(currentVisionQuestion))){captureVisual(job,current.type,raw,f->{try{if(!expected.snapshot().equals(f.question.snapshot()))throw new Exception("待填写的图片题内容已变化，请重新识题。");verifyVisualAction(job,ready);}catch(Exception error){done(job,safeMessage(error));}},error->done(job,error));return;}}catch(Exception error){done(job,safeMessage(error));return;}
        try{if(currentVisualTarget==null||currentVision==null||!current.snapshot().equals(currentVisionQuestion))throw new Exception("题目裁图已失效，请重新识题。");before=locateVisual(expected.type,raw,currentVisualTarget.headingProof,getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels);currentVisualTarget.verifyIdentity(before);}catch(Exception error){done(job,safeMessage(error));return;}
        captureImage(job, image -> {
            try {
                ScreenReader.VisualTarget now = locateVisual(expected.type, raw, before.headingProof,
                        image.getWidth(), image.getHeight());
                before.verify(now);
                VisionInput.verifyContent(expected, now.frame.sourceQuestion, visualDigests(image, now));
                if (active(job) && current == expected) ready.run();
            } catch (Exception error) {
                if (active(job)) done(job, safeMessage(error));
            } finally {
                if (!image.isRecycled()) image.recycle();
            }
        });
    }
    private void apply(long job,int index){if(current!=null&&current.choice())applyVerified(job,index);else verifyVisualAction(job,()->applyVerified(job,index));}
    private void applyVerified(long job,int index){
        if(!active(job))return;
        try{
            ScreenReader.Frame f=matching();String answer=current.validateAnswer(currentAnswer);
            if(current.choice()){
                applyChoice(job,answer,0,Collections.emptyList(),0,false);
            }else{
                List<AccessibilityNodeInfo> inputs=ScreenReader.inputs(f);String[] values="填空题".equals(current.type)?answer.split("\\|",-1):new String[]{answer};
                if(inputs.size()!=values.length)throw new Exception("输入框数量与答案不一致，已停止填写。");
                for(int i=0;i<values.length;i++){
                    String actual=inputText(inputs.get(i)),wanted=Question.clean(values[i]);
                    if(i<index&&!actual.equals(wanted))throw new Exception("已填写的文字发生变化，请核对本题后重试。");
                    if(sequential&&!FillPolicy.text(actual,wanted,false))throw new Exception("本题已有不同的文字，已保留。核对后可点「填写当前答案」或手动修改。");
                }
                if(index>=values.length){filled(job,"已核对所有输入框内容。");return;}
                if(focusPrompt(job,f,index,()->apply(job,index)))return;
                AccessibilityNodeInfo input=inputs.get(index);String existing=inputText(input);
                if(existing.equals(Question.clean(values[index]))){apply(job,index+1);return;}
                if(!FillPolicy.text(existing,Question.clean(values[index]),explicitReplace||batchRunning&&batchMode==BatchMode.REFILL))throw new Exception("输入框已有其他内容，已保留。核对后可点“填写当前答案”修改。");
                Bundle args=new Bundle();args.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE,values[index]);if(!input.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT,args))throw new Exception("学习通未允许写入这个输入框，请手动粘贴答案。");
                handler.postDelayed(()->verifyTextWrite(job,values,index,0),300);
            }
        }catch(Exception e){done(job,safeMessage(e));}
    }
    private static String inputText(AccessibilityNodeInfo input){
        String value=ScreenReader.inputValue(input);
        return QuestionParser.inputPrompt(value)?"":value;
    }
    private void verifyTextWrite(long job,String[] values,int index,int attempt){
        if(!active(job))return;
        try{
            List<AccessibilityNodeInfo> changed=ScreenReader.inputs(matching());
            if(changed.size()!=values.length)throw new Exception("输入框位置已变化，请核对本题。");
            if(Question.clean(values[index]).equals(inputText(changed.get(index))))apply(job,index+1);
            else if(attempt<3)handler.postDelayed(()->verifyTextWrite(job,values,index,attempt+1),300);
            else throw new Exception("页面未确认输入内容，请手动核对本题。");
        }catch(Exception error){done(job,safeMessage(error));}
    }
    private void clickOptions(List<Integer> targets,boolean forceGesture,long job,Runnable after){
        if(targets==null||targets.isEmpty()){after.run();return;}
        if(current!=null&&current.visual()){verifyVisualAction(job,()->clickOptionsVerified(targets,0,forceGesture,job,after));return;}
        clickOptionsVerified(targets,0,forceGesture,job,after);
    }
    private void clickOptionsVerified(List<Integer> targets,int offset,boolean forceGesture,long job,Runnable after){
        if(!active(job))return;
        try{
            clickVerified(targets.get(offset),forceGesture,job,()->{
                if(!active(job))return;
                if(offset+1<targets.size())handler.postDelayed(()->clickOptionsVerified(targets,offset+1,forceGesture,job,after),SequentialPacing.OPTION_MULTI_TAP_GAP_MS);
                else after.run();
            });
        }catch(Exception error){done(job,safeMessage(error));}
    }
    private void clickVerified(int index,boolean forceGesture,long job,Runnable after) throws Exception {
        if(nativeViewportMode){if(sequentialViewport==null)throw new Exception("单题控件尚未准备好。");sequentialViewport.clickOption(index,forceGesture,after,error->done(job,error));return;}
        if(!active(job))return;
        AccessibilityNodeInfo node=ScreenReader.option(matching(),index);Rect bounds=new Rect();node.getBoundsInScreen(bounds);Rect viewport=ScreenReader.contentViewport(foreground(),getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels);
        if(bounds.isEmpty()||!viewport.contains(bounds))throw new Exception("选项不在完整可见区域，请手动点选。");
        if(!forceGesture&&node.isClickable()&&node.performAction(AccessibilityNodeInfo.ACTION_CLICK)){after.run();return;}
        boolean hide=panelOverlapsTap(bounds.exactCenterX(),bounds.exactCenterY());
        if(hide){takingGesture=true;refreshPanelVisibility(true);}
        Runnable runTap=()->{if(!active(job)){restoreGesture(job);return;}try{
            Path path=new Path();path.moveTo(bounds.exactCenterX(),bounds.exactCenterY());GestureDescription gesture=new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(path,0,SequentialPacing.TAP_GESTURE_DURATION_MS)).build();
            if(!dispatchGesture(gesture,new GestureResultCallback(){@Override public void onCompleted(GestureDescription g){restoreGesture(job);if(active(job))after.run();}@Override public void onCancelled(GestureDescription g){restoreGesture(job);done(job,"点选已取消，请人工核对。");}},handler))throw new Exception("系统没有接受点选操作，请手动填写。");
        }catch(Exception error){restoreGesture(job);done(job,safeMessage(error));}};
        if(hide)handler.postDelayed(runTap,150);else runTap.run();
    }
    private void restoreGesture(long job){if(job==epoch&&takingGesture){takingGesture=false;refreshPanelVisibility(learningWindowPresent());}}
    private void stopWork(){epoch++;sequentialAdvancing=false;pageWait=null;cancellation.cancel();preparingWork=false;working=false;sequential=false;sequentialViewport=null;batchRunning=false;batchFilling=false;takingScreenshot=false;takingGesture=false;nextUsedNativeClick=false;nextRetriedTap=false;nextTapFallbackTriggered=false;sessionPrefersTapForNext=false;sessionPrefersTapForOption=false;sequentialInitialStates=null;sequentialInitialStatesEpoch=0L;sequentialInitialSnapshot="";endProtection();if(run!=null){run.setEnabled(true);inspect.setEnabled(true);sequence.setEnabled(true);stop.setEnabled(false);}refreshPanelVisibility(learningWindowPresent());message("已停止；答案和已填写内容保留。核对页面后可重新开始。");}
    public void correction(Question q,String answer){try{batchCompleted.remove(q.snapshot());batchAnswers.put(q.snapshot(),q.validateAnswer(answer));if(current!=null&&current.snapshot().equals(q.snapshot())){currentAnswer=answer;answerView.setText("纠正答案："+answer);}}catch(Exception ignored){}}
    public void onAnswerLibraryChanged(){if(working)stopWork();currentAnswer=null;sequentialInitialStates=null;sequentialInitialStatesEpoch=0L;sequentialInitialSnapshot="";batchAnswers.clear();batchCompleted.clear();if(answerView!=null)answerView.setText("答案库已更新，请重新读取缓存或搜题。");message("答案库已同步，旧的内存答案已失效。");}
    @Override protected void dump(FileDescriptor fd,PrintWriter writer,String[] args){
        if(args!=null && Arrays.asList(args).contains("limit-next-run") && !working){limitNextRun=true;writer.println("single-step armed");}writer.println("StudyHelper version="+UiKit.appVersionLabel(this));writer.println("state="+bootstrap.state()+" working="+working+" epoch="+epoch);writer.println("status="+(status==null?bootstrap.detail():status.getText()));writer.println("question="+(current==null?"none":current.type+" options="+current.options.size()+" "+current.title));writer.println("answer="+(currentAnswer==null?"none":currentAnswer));writer.println("selectionSource="+lastStateSource+" states="+lastVisualStates);writer.println("capture="+ScreenReader.captureDetail());writer.println("batchRunning="+batchRunning+" cursor="+batchCursor+" total="+batchQuestions.size()+" answers="+batchAvailable+" verified="+batchCompleted.size()+" skipped="+batchSkipped);
        if(args!=null&&Arrays.asList(args).contains("page-scan"))try{ScreenReader.Page page=ScreenReader.page(foreground());writer.println("pageScan questions="+page.entries.size()+" skipped="+page.skipped+" fingerprint="+page.fingerprint);}catch(Exception error){writer.println("pageScan error="+safeMessage(error));}
        if(args!=null&&Arrays.asList(args).contains("native-tree"))for(String line:ScreenReader.nativeTree(freshForeground()))writer.println(line);
        if(args!=null&&Arrays.asList(args).contains("ocr-lines"))for(QuestionParser.Line line:lastOcrLines)writer.println("ocr=["+line.left+","+line.top+"]["+line.right+","+line.bottom+"] text="+line.text);
        if(args!=null&&Arrays.asList(args).contains("next-target"))try{ScreenReader.Frame checked=matching();AccessibilityNodeInfo next=ScreenReader.nextButton(freshForeground(),getResources().getDisplayMetrics().widthPixels,getResources().getDisplayMetrics().heightPixels,checked);Rect bounds=new Rect();if(next!=null)next.getBoundsInScreen(bounds);writer.println("nextTarget="+(next==null?"none":"下一题")+" bounds="+bounds.toShortString());}catch(Exception error){writer.println("nextTarget error="+safeMessage(error));}
        if(args!=null&&Arrays.asList(args).contains("logs")){writer.println("preservedAnswers="+batchAnsweredSkipped);for(String line:RunJournal.read())writer.println(line);}
        writer.println("foregroundTask="+WorkService.isRunning()+" preparing="+preparingWork+" detail="+WorkService.status());
        writer.println("vision="+(currentVision!=null)+" imageKey="+(current==null?"":current.imageKey));writer.println("singleCacheHits="+singleCacheHits+" modelRequests="+singleModelRequests.get());writer.println("sequential="+sequential+" position="+sequentialPosition+" verified="+sequentialVerified+" preserved="+sequentialPreserved+" nextTap="+sessionPrefersTapForNext+" optTap="+sessionPrefersTapForOption);
    }
    static boolean volumeEnabled(Context context){
        return overlayPrefs(context).getBoolean("volumeKeys",false);
    }
    static void enableVolume(Context context,boolean enabled){
        overlayPrefs(context).edit().putBoolean("volumeKeys",enabled).apply();
        StudyService service=connected();
        if(service!=null)service.configureVolumeKeys();
    }
    private void configureVolumeKeys(){
        volumeShortcut.reset();
        volumeFiltering=false;
        try{
            AccessibilityServiceInfo info=getServiceInfo();
            if(info==null)return;
            boolean enable=bootstrap.ready() && volumeEnabled(this);
            int flag=AccessibilityServiceInfo.FLAG_REQUEST_FILTER_KEY_EVENTS;
            int flags=enable ? info.flags|flag : info.flags&~flag;
            if(info.flags!=flags){info.flags=flags;setServiceInfo(info);}
            volumeFiltering=enable;
        }catch(RuntimeException error){ServiceHealth.failure(this,error);}
    }
    private boolean volumeTarget(){
        if(!volumeFiltering||menuVisible||panel==null)return false;
        android.app.KeyguardManager lock=getSystemService(android.app.KeyguardManager.class);
        PowerManager power=getSystemService(PowerManager.class);
        return lock!=null&&!lock.isKeyguardLocked()&&power!=null&&power.isInteractive()&&foreground()!=null;
    }
    @Override protected boolean onKeyEvent(KeyEvent event){
        int code=event.getKeyCode();
        if(!volumeFiltering || (code!=KeyEvent.KEYCODE_VOLUME_UP && code!=KeyEvent.KEYCODE_VOLUME_DOWN))return false;
        int direction=code==KeyEvent.KEYCODE_VOLUME_UP?1:-1;
        try{
            VolumeShortcut.Action action;
            boolean eligible=volumeTarget() && event.hasNoModifiers();
            if(event.getAction()==KeyEvent.ACTION_DOWN){
                action=volumeShortcut.down(direction,event.getDownTime(),event.getRepeatCount()>0,eligible);
            }else if(event.getAction()==KeyEvent.ACTION_UP){
                action=volumeShortcut.up(direction,event.getDownTime(),event.getEventTime(),
                        ViewConfiguration.getLongPressTimeout(),eligible,event.isCanceled());
            }else return false;
            switch(action){
                case PASS:return false;
                case VOLUME_UP:case VOLUME_DOWN:
                    AudioManager audio=getSystemService(AudioManager.class);
                    if(audio!=null)audio.adjustSuggestedStreamVolume(
                            action==VolumeShortcut.Action.VOLUME_UP?AudioManager.ADJUST_RAISE:AudioManager.ADJUST_LOWER,
                            AudioManager.USE_DEFAULT_STREAM_TYPE,AudioManager.FLAG_SHOW_UI);
                    break;
                case START:
                    if(!hasActiveWork()){
                        if(isOverlayHidden(this)){
                            setOverlayHidden(this,false);
                            setDocked(true);
                        }
                        startSequence();
                    }
                    break;
                case STOP:
                    if(hasActiveWork()){
                        stopWork();
                        Toast.makeText(this,"已停止，已填内容保留",Toast.LENGTH_SHORT).show();
                    }
                    break;
                default:break;
            }
            return true;
        }catch(RuntimeException error){
            volumeShortcut.reset();ServiceHealth.failure(this,error);return false;
        }
    }
    @Override public void onAccessibilityEvent(AccessibilityEvent event){ /* No automatic actions. */ }
    @Override public void onInterrupt(){volumeShortcut.reset();stopWork();}
    @Override public void onDestroy(){stopWork();if(connected.get()==this)connected.clear();handler.removeCallbacksAndMessages(null);if(recognizer!=null)recognizer.close();if(panel!=null&&windows!=null)try{windows.removeView(panel);}catch(Exception ignored){}panel=null;super.onDestroy();}
}
