package cn.local.studyhelper;

/** Consent gates capture; a missing consent never changes the system accessibility switch. */
public final class ServiceBootstrap {
    public enum State { WAITING_CONSENT, SETTINGS_ERROR, STARTUP_ERROR, READY }
    public interface Initializer { void initialize() throws Exception; }
    private State state=State.WAITING_CONSENT;
    private String detail="请先在助手内确认无障碍用途；系统连接已保留，尚未读取题目。";
    public State state(){return state;}
    public String detail(){return detail;}
    public boolean ready(){return state==State.READY;}
    public boolean start(SettingsStore store,Initializer initializer){
        if(ready())return true;
        if(store==null){state=State.SETTINGS_ERROR;detail="本机加密配置读取失败，已保留原数据。请打开诊断信息。";return false;}
        try{
            if(!store.read().optBoolean("accessibilityConsent")){state=State.WAITING_CONSENT;detail="服务已连接，请在助手内点击“开启无障碍与浮窗”确认用途后使用。";return false;}
        }catch(Exception error){state=State.SETTINGS_ERROR;detail="本机配置读取失败（"+error.getClass().getSimpleName()+"），已保留原数据。";return false;}
        try{initializer.initialize();state=State.READY;detail="服务已连接，可以回到学习通识题。";return true;}
        catch(Exception|LinkageError error){state=State.STARTUP_ERROR;detail="浮窗初始化未完成（"+error.getClass().getSimpleName()+"），系统连接已保留。请打开诊断信息并重试。";return false;}
    }
}
