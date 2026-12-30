package app.bandnotes;

import android.content.Context;
import android.security.keystore.KeyGenParameterSpec;
import android.util.Base64;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/** Keeps the Xiaomi sign-in for watch updates. It is locked with a key that Android holds and that can't leave the phone. */
class Safe {
    private static SecretKey key() throws Exception {
        KeyStore s = KeyStore.getInstance("AndroidKeyStore");
        s.load(null);
        SecretKey k = (SecretKey) s.getKey("account", null);
        if (k != null) return k;
        KeyGenerator g = KeyGenerator.getInstance("AES", "AndroidKeyStore");
        g.init(new KeyGenParameterSpec.Builder("account", 3).setBlockModes("GCM").setEncryptionPaddings("NoPadding").build()); // 3: lock and unlock
        return g.generateKey();
    }

    static void put(Context c, String text) {
        try {
            String out = "";
            if (!text.isEmpty()) {
                Cipher x = Cipher.getInstance("AES/GCM/NoPadding");
                x.init(Cipher.ENCRYPT_MODE, key());
                out = Base64.encodeToString(x.getIV(), 2) + " " + Base64.encodeToString(x.doFinal(text.getBytes("utf-8")), 2);
            }
            c.getSharedPreferences("account", 0).edit().putString("x", out).apply();
        } catch (Exception e) { c.getSharedPreferences("account", 0).edit().clear().apply(); } // never kept in the open
    }

    static String get(Context c) {
        try {
            String[] p = c.getSharedPreferences("account", 0).getString("x", "").split(" ");
            if (p.length < 2) return "";
            Cipher x = Cipher.getInstance("AES/GCM/NoPadding");
            x.init(Cipher.DECRYPT_MODE, key(), new GCMParameterSpec(128, Base64.decode(p[0], 2)));
            return new String(x.doFinal(Base64.decode(p[1], 2)), "utf-8");
        } catch (Exception e) { return ""; }
    }
}
