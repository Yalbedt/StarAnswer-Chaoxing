package cn.local.studyhelper;

import android.content.Context;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.AtomicFile;
import org.json.JSONObject;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.util.Arrays;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/** Secrets, account registrations and answer records stay in app-private encrypted storage. */
public final class SecureStore implements SettingsStore {
    private final AtomicFile file;
    private final String alias = "studyhelper.local.v1";
    private JSONObject data;
    private SecretKey cachedKey;
    public SecureStore(Context context) throws Exception {
        file = new AtomicFile(new File(context.getNoBackupFilesDir(), "settings.enc"));
        if (!file.getBaseFile().exists()) { data = new JSONObject(); return; }
        byte[] bytes = file.readFully();
        if (bytes.length < 30 || bytes[0] != 1) throw new IOException("本机设置文件无法读取，请勿卸载应用；可先联系开发者排查。");
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.DECRYPT_MODE, key(), new GCMParameterSpec(128, Arrays.copyOfRange(bytes, 1, 13)));
        data = new JSONObject(new String(cipher.doFinal(Arrays.copyOfRange(bytes, 13, bytes.length)), StandardCharsets.UTF_8));
    }
    private SecretKey key() throws Exception {
        if (cachedKey != null) return cachedKey;
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore"); ks.load(null);
        if (ks.containsAlias(alias)) return cachedKey = ((KeyStore.SecretKeyEntry)ks.getEntry(alias, null)).getSecretKey();
        KeyGenerator g = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        g.init(new KeyGenParameterSpec.Builder(alias, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());
        return cachedKey = g.generateKey();
    }
    public synchronized JSONObject read() throws Exception { return new JSONObject(data.toString()); }
    public synchronized void change(Editor editor) throws Exception {
        JSONObject next = new JSONObject(data.toString()); editor.edit(next);
        byte[] plain = next.toString().getBytes(StandardCharsets.UTF_8);
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        try { cipher.init(Cipher.ENCRYPT_MODE, key()); }
        catch (Exception reload) { cachedKey = null; cipher.init(Cipher.ENCRYPT_MODE, key()); }
        byte[] encrypted = cipher.doFinal(plain);
        FileOutputStream out = null;
        try { out=file.startWrite();out.write(1);out.write(cipher.getIV());out.write(encrypted);file.finishWrite(out);data=next; }
        catch(Exception e){if(out!=null)file.failWrite(out);throw e;}
    }
}
