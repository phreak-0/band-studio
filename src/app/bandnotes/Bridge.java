package app.bandnotes;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import com.xiaomi.fitness.baseui.common.FragmentParams;
import java.io.OutputStream;

/** The few things the page can ask the phone to do. */
class Bridge {
    private final MainActivity a;
    Bridge(MainActivity a) { this.a = a; }

    /** Writes a file to Downloads, replacing this app's previous one. Returns "" or an error. */
    @JavascriptInterface public String save(String name, String type, String base64) {
        try {
            byte[] bytes = Base64.decode(base64, 0);
            ContentResolver r = a.getContentResolver();
            Uri dir = MediaStore.Downloads.EXTERNAL_CONTENT_URI;
            try { r.delete(dir, "_display_name=?", new String[] { name }); } catch (RuntimeException e) { }
            ContentValues v = new ContentValues();
            v.put("_display_name", name);
            v.put("mime_type", type);
            v.put("relative_path", "Download");
            Uri file = r.insert(dir, v);
            OutputStream o = r.openOutputStream(file);
            try { o.write(bytes); } finally { o.close(); }
            return "";
        } catch (Exception e) {
            return String.valueOf(e);
        }
    }

    /** Opens Mi Fitness (the mod keeps the same package name). */
    @JavascriptInterface public boolean openMiFitness() {
        try {
            Intent i = a.getPackageManager().getLaunchIntentForPackage("com.xiaomi.wearable");
            if (i == null) return false;
            a.startActivity(i);
            return true;
        } catch (RuntimeException e) {
            return false;
        }
    }

    @JavascriptInterface public boolean dark() { return a.dark(); }

    @JavascriptInterface public String insets() { return a.insets; }

    @JavascriptInterface public void bars(final boolean light) {
        a.runOnUiThread(new Runnable() {
            @Override public void run() { a.bars(light); }
        });
    }

    @JavascriptInterface public void haptic() {
        a.runOnUiThread(new Runnable() {
            @Override public void run() { a.haptic(); }
        });
    }

    /** Opens the mod's "Local watchface uploader" page itself. */
    @JavascriptInterface public boolean uploader() {
        try {
            Intent i = new Intent();
            i.setClassName("com.xiaomi.wearable", "com.xiaomi.fitness.baseui.common.CommonBaseActivity");
            i.putExtra("fragment_param", new FragmentParams("com.xiaomi.fitness.watch.face.debug.designer.FaceDesignerFragment"));
            a.startActivity(i);
            return true;
        } catch (RuntimeException e) {
            return false;
        }
    }

    @JavascriptInterface public void web() {
        try {
            a.startActivity(new Intent("android.intent.action.VIEW", Uri.parse("https://watchfaces.ihassn.com")));
        } catch (RuntimeException e) { }
    }

    /** Text shared from another app, once. */
    @JavascriptInterface public String shared() {
        Intent i = a.getIntent();
        if (i == null || !"android.intent.action.SEND".equals(i.getAction())) return "";
        CharSequence t = i.getCharSequenceExtra("android.intent.extra.TEXT");
        a.setIntent(new Intent());
        return t == null ? "" : t.toString();
    }

    // ---- the band
    private boolean has(String p) { return a.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }

    private static boolean from(int api) { return Build.VERSION.SDK_INT >= api; }

    /** What the person has allowed so far. */
    @JavascriptInterface public String allowed() {
        int health = 0;
        if (from(34)) { health = 1; for (String p : Health.ASK) if (has(p)) health = 2; }
        return "{\"near\":" + (!from(31) || has(NEAR)) + ",\"health\":" + health + ",\"on\":" + a.link.on() + ",\"api\":" + Build.VERSION.SDK_INT + ",\"model\":" + org.json.JSONObject.quote(Build.MODEL) + "}";
    }

    private static final String NEAR = "android.permission.BLUETOOTH_CONNECT";

    @JavascriptInterface public void ask(final String what) {
        a.runOnUiThread(new Runnable() {
            @Override public void run() {
                if (what.equals("near") && !from(31) || what.equals("health") && !from(34)) { a.tell("asked", what, ""); return; }
                a.requestPermissions(what.equals("near") ? new String[] { NEAR } : Health.ASK, what.equals("near") ? 11 : 13);
            }
        });
    }

    @JavascriptInterface public String bands() { return a.link.bands(); }
    @JavascriptInterface public void link(String mac, String mode) { a.link.open(mac, mode); }
    @JavascriptInterface public void send(String base64, String to) { a.link.send(base64, to); }
    @JavascriptInterface public void unlink() { a.link.close(); }

    /** The band key lives in the app's private storage, not in backups. */
    @JavascriptInterface public String secret() { return a.getSharedPreferences("band", 0).getString("key", ""); }
    @JavascriptInterface public void setSecret(String s) { a.getSharedPreferences("band", 0).edit().putString("key", s).apply(); }

    /** Looks for the key in the folder where Mi Fitness saves its logs; asks for that folder the first time. */
    @JavascriptInterface public void logs(boolean again) { Logs.folder(a, again); }
    @JavascriptInterface public void logFile() {
        a.runOnUiThread(new Runnable() {
            @Override public void run() {
                try { a.startActivityForResult(new Intent("android.intent.action.OPEN_DOCUMENT").addCategory("android.intent.category.OPENABLE").setType("*/*"), 8); }
                catch (RuntimeException e) { a.tell("log", "none", ""); }
            }
        });
    }

    @JavascriptInterface public void health() {
        new Thread(new Runnable() {
            @Override public void run() {
                String s = "{}";
                if (from(34)) try { s = Health.all(a); } catch (Throwable e) { }
                a.tell("health", "data", s);
            }
        }).start();
    }

    /** System pages: Mi Fitness's own page (to stop it), Bluetooth, this app's permissions. */
    @JavascriptInterface public void settings(String what) {
        try {
            a.startActivity(what.equals("bluetooth") ? new Intent("android.settings.BLUETOOTH_SETTINGS")
                : new Intent("android.settings.APPLICATION_DETAILS_SETTINGS", Uri.parse("package:" + (what.equals("mi") ? "com.xiaomi.wearable" : a.getPackageName()))));
        } catch (RuntimeException e) { }
    }

    /** Keeps the screen on while a face is being sent. */
    @JavascriptInterface public void awake(final boolean on) {
        a.runOnUiThread(new Runnable() {
            @Override public void run() { if (on) a.getWindow().addFlags(128); else a.getWindow().clearFlags(128); }
        });
    }
}
