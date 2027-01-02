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
    private final Hub h;
    Bridge(Hub h) { this.h = h; }

    /** Writes a file to Downloads, replacing this app's previous one. Returns "" or an error. */
    @JavascriptInterface public String save(String name, String type, String base64) {
        try {
            byte[] bytes = Base64.decode(base64, 0);
            ContentResolver r = h.app.getContentResolver();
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

    /** Saves a picture to the gallery, and opens Android's share sheet when asked. Returns "" or an error. */
    @JavascriptInterface public String picture(String name, String base64, boolean share) {
        try {
            ContentResolver r = h.app.getContentResolver();
            ContentValues v = new ContentValues();
            v.put("_display_name", name);
            v.put("mime_type", "image/jpeg");
            v.put("relative_path", "Pictures/Band Studio");
            Uri file = r.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
            OutputStream o = r.openOutputStream(file);
            try { o.write(Base64.decode(base64, 0)); } finally { o.close(); }
            if (share) go(Intent.createChooser(new Intent("android.intent.action.SEND").setType("image/jpeg").putExtra("android.intent.extra.STREAM", file).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), null));
            return "";
        } catch (Exception e) {
            return String.valueOf(e);
        }
    }

    /** Watch faces opened from files, kept in the app's own folder. */
    private java.io.File held(String id) {
        if (id == null || !id.matches("im-[a-z0-9]{1,24}")) return null;
        java.io.File d = new java.io.File(h.app.getFilesDir(), "faces");
        d.mkdirs();
        return new java.io.File(d, id);
    }

    @JavascriptInterface public boolean keepFace(String id, String base64) {
        java.io.File f = held(id);
        if (f == null) return false;
        try {
            java.io.FileOutputStream o = new java.io.FileOutputStream(f);
            try { o.write(Base64.decode(base64, 0)); } finally { o.close(); }
            return true;
        } catch (Exception e) { f.delete(); return false; }
    }

    @JavascriptInterface public String kept(String id) {
        java.io.File f = held(id);
        if (f == null || !f.isFile()) return "";
        try {
            java.io.DataInputStream in = new java.io.DataInputStream(new java.io.FileInputStream(f));
            try { byte[] b = new byte[(int) f.length()]; in.readFully(b); return Base64.encodeToString(b, 2); } finally { in.close(); }
        } catch (java.io.IOException e) { return ""; }
    }

    @JavascriptInterface public void drop(String id) {
        java.io.File f = held(id);
        if (f != null) f.delete();
    }

    /** A file that ships inside the app, for the ready-made faces. */
    @JavascriptInterface public String asset(String name) {
        if (name == null || !name.matches("h/[a-z0-9-]+\\.(face|webp)")) return "";
        try {
            java.io.InputStream in = h.app.getAssets().open(name);
            try {
                java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
                byte[] b = new byte[65536];
                int n;
                while ((n = in.read(b)) > 0) o.write(b, 0, n);
                return Base64.encodeToString(o.toByteArray(), 2);
            } finally { in.close(); }
        } catch (java.io.IOException e) { return ""; }
    }

    /** Apps with an icon on the Home Screen, for choosing whose notifications go to the band. */
    @JavascriptInterface public String apps() {
        org.json.JSONArray l = new org.json.JSONArray();
        java.util.HashSet<String> seen = new java.util.HashSet<String>();
        PackageManager m = h.app.getPackageManager();
        for (android.content.pm.ResolveInfo r : m.queryIntentActivities(new Intent("android.intent.action.MAIN").addCategory("android.intent.category.LAUNCHER"), 0)) {
            String p = r.activityInfo.packageName;
            if (p.equals(h.app.getPackageName()) || !seen.add(p)) continue;
            try { l.put(new org.json.JSONObject().put("p", p).put("n", String.valueOf(r.activityInfo.applicationInfo.loadLabel(m)))); } catch (org.json.JSONException e) { }
        }
        return l.toString();
    }

    @JavascriptInterface public String appIcon(String pkg) {
        try {
            android.graphics.drawable.Drawable d = h.app.getPackageManager().getApplicationIcon(pkg);
            android.graphics.Bitmap b = android.graphics.Bitmap.createBitmap(96, 96, android.graphics.Bitmap.Config.ARGB_8888);
            d.setBounds(0, 0, 96, 96);
            d.draw(new android.graphics.Canvas(b));
            java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
            b.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, o);
            return Base64.encodeToString(o.toByteArray(), 2);
        } catch (Exception e) { return ""; }
    }

    /** Opens Mi Fitness (the mod keeps the same package name). */
    /** Updates of the app itself, from its GitHub releases. */
    @JavascriptInterface public String version() { return h.update.version(); }
    @JavascriptInterface public void lookForUpdate() { h.update.look(); }
    @JavascriptInterface public void getUpdate(String url, String sha) { h.update.fetch(url, sha == null ? "" : sha); }
    @JavascriptInterface public void stopUpdate() { h.update.cancel(); }
    @JavascriptInterface public void putWidgets(String json) { Widget.put(h.app, json); }
    @JavascriptInterface public String widgetLook() { return Widget.look(h.app); }
    @JavascriptInterface public void setWidgetLook(String k) { Widget.look(h.app, k); }
    @JavascriptInterface public void widgetWall(String jpeg) { Widget.wall(h.app, jpeg); }
    @JavascriptInterface public String widgetPicture(String k, String look) { return Widget.picture(h.app, k, look); }
    @JavascriptInterface public boolean pinWidget(String k) { return Widget.pin(h.app, k); }
    @JavascriptInterface public String widgetOpened() { return Widget.opened(); }
    @JavascriptInterface public String account() { return Safe.get(h.app); }
    @JavascriptInterface public void keepAccount(String s) { Safe.put(h.app, s); }
    /** True if the app is closed, so a notification does the telling. */
    @JavascriptInterface public boolean sayUpdate(String title, String text, boolean before) {
        if (h.shown) return false;
        if (!before) Wait.say(h.app, 10, "updates", title, text);
        return true;
    }
    @JavascriptInterface public void getSystem(String url, String md5) { h.update.system(url, md5); }
    @JavascriptInterface public String partOfSystem(double from, int most) { return h.update.part((long) from, most); }
    @JavascriptInterface public void dropSystem() { h.update.drop(); }
    @JavascriptInterface public boolean mayInstall() { return h.app.getPackageManager().canRequestPackageInstalls(); }
    @JavascriptInterface public void askInstall() {
        try { go(new Intent("android.settings.MANAGE_UNKNOWN_APP_SOURCES", Uri.parse("package:" + h.app.getPackageName()))); } catch (RuntimeException e) { }
    }

    /** Opens the maker's own app, or its store page. Returns "app", "store" or "". */
    @JavascriptInterface public String maker(boolean zepp) {
        String n = zepp ? "com.huami.watch.hmwatchmanager" : "com.xiaomi.wearable";
        try {
            Intent i = h.app.getPackageManager().getLaunchIntentForPackage(n);
            if (i != null) { go(i); return "app"; }
            go(new Intent("android.intent.action.VIEW", Uri.parse("https://play.google.com/store/apps/details?id=" + n)));
            return "store";
        } catch (RuntimeException e) { return ""; }
    }

    @JavascriptInterface public boolean openMiFitness() {
        try {
            Intent i = h.app.getPackageManager().getLaunchIntentForPackage("com.xiaomi.wearable");
            if (i == null) return false;
            go(i);
            return true;
        } catch (RuntimeException e) {
            return false;
        }
    }

    @JavascriptInterface public boolean dark() { return (h.from().getResources().getConfiguration().uiMode & 0x30) == 0x20; }

    @JavascriptInterface public String insets() { return h.insets; }

    @JavascriptInterface public void bars(final boolean light) {
        h.main.post(new Runnable() {
            @Override public void run() { final MainActivity a = h.act; if (a == null) return; a.bars(light); }
        });
    }

    @JavascriptInterface public void island(final boolean on) {
        h.main.post(new Runnable() { @Override public void run() { MainActivity a = h.act; if (a != null) a.island(on); } });
    }

    @JavascriptInterface public void haptic() {
        h.main.post(new Runnable() {
            @Override public void run() { final MainActivity a = h.act; if (a == null) return; a.haptic(); }
        });
    }

    /** Opens the mod's "Local watchface uploader" page itself. */
    @JavascriptInterface public boolean uploader() {
        try {
            Intent i = new Intent();
            i.setClassName("com.xiaomi.wearable", "com.xiaomi.fitness.baseui.common.CommonBaseActivity");
            i.putExtra("fragment_param", new FragmentParams("com.xiaomi.fitness.watch.face.debug.designer.FaceDesignerFragment"));
            go(i);
            return true;
        } catch (RuntimeException e) {
            return false;
        }
    }

    @JavascriptInterface public void web() {
        try {
            go(new Intent("android.intent.action.VIEW", Uri.parse("https://watchfaces.ihassn.com")));
        } catch (RuntimeException e) { }
    }

    /** Text shared from another app, once. */
    @JavascriptInterface public String shared() {
        MainActivity a = h.act;
        Intent i = a == null ? null : a.getIntent();
        if (i == null || !"android.intent.action.SEND".equals(i.getAction())) return "";
        CharSequence t = i.getCharSequenceExtra("android.intent.extra.TEXT");
        a.setIntent(new Intent());
        return t == null ? "" : t.toString();
    }

    // ---- the band
    private boolean has(String p) { return h.app.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }

    private static boolean from(int api) { return Build.VERSION.SDK_INT >= api; }

    /** What the person has allowed so far. */
    @JavascriptInterface public String allowed() {
        int health = 0;
        if (from(34)) { health = 1; for (String p : Health.ASK) if (has(p)) health = 2; }
        return "{\"camera\":" + has("android.permission.CAMERA") + ",\"near\":" + (!from(31) || has(NEAR)) + ",\"health\":" + health + ",\"on\":" + h.link.on() + ",\"api\":" + Build.VERSION.SDK_INT + ",\"model\":" + org.json.JSONObject.quote(Build.MODEL) + "}";
    }

    private static final String NEAR = "android.permission.BLUETOOTH_CONNECT";

    @JavascriptInterface public void ask(final String what) {
        h.main.post(new Runnable() {
            @Override public void run() { final MainActivity a = h.act; if (a == null) return;
                if (what.equals("near") && !from(31) || what.equals("health") && !from(34)) { h.tell("asked", what, ""); return; }
                String p = "android.permission.";
                if (what.equals("camera")) { a.requestPermissions(new String[] { p + "CAMERA" }, 11); return; }
                if (what.equals("post")) { if (from(33)) a.requestPermissions(new String[] { p + "POST_NOTIFICATIONS" }, 11); else h.tell("asked", what, ""); return; }
                a.requestPermissions(what.equals("near") ? new String[] { NEAR, p + "BLUETOOTH_SCAN" } : what.equals("calls") ? new String[] { p + "READ_PHONE_STATE", p + "ANSWER_PHONE_CALLS", p + "READ_CALL_LOG", p + "READ_CONTACTS" }
                    : what.equals("place") ? new String[] { p + "ACCESS_FINE_LOCATION", p + "ACCESS_COARSE_LOCATION" } : Health.ASK, 11);
            }
        });
    }

    /** Pairing without Mi Fitness: Xiaomi's servers, its sign-in page, and the watch nearby. */
    @JavascriptInterface public void net(String id, String json) { h.net.go(id, json); }
    /** A watch that was reset has forgotten this phone, so the phone's old pairing is of no use any more. */
    @JavascriptInterface public void unpair(String mac) { h.link.unpair(mac); }
    @JavascriptInterface public void netStop() { h.net.stop(); }
    @JavascriptInterface public void signIn(final String url) { h.main.post(new Runnable() { @Override public void run() { MainActivity a = h.act; if (a != null) a.sign.show(url, a.top, a.low); else h.tell("signin", "closed", ""); } }); }
    @JavascriptInterface public void signOut() { h.main.post(new Runnable() { @Override public void run() { MainActivity a = h.act; if (a != null) a.sign.done(); } }); }
    @JavascriptInterface public void look(final String mac) { h.main.post(new Runnable() { @Override public void run() { if (mac.matches("(?:[0-9A-F]{2}:){5}[0-9A-F]{2}")) h.look.start(mac); else h.look.stop(); } }); }

    /** Whether the watch's own app is on this phone. */
    @JavascriptInterface public boolean own(String what) {
        try { h.app.getPackageManager().getPackageInfo(what.equals("zepp") ? "com.huami.watch.hmwatchmanager" : "com.xiaomi.wearable", 0); return true; } catch (Exception e) { return false; }
    }

    @JavascriptInterface public boolean pair(String mac) { return h.link.pair(mac); }

    @JavascriptInterface public String bond(String mac) { return h.link.bond(mac); }

    /** What Health Connect has for the days before today. */
    @JavascriptInterface public void past(final int days) {
        new Thread(new Runnable() {
            @Override public void run() {
                String s = "[]";
                if (from(34)) try { s = Health.past(h.app, Math.min(30, days)); } catch (Throwable e) { }
                h.tell("health", "past", s);
            }
        }).start();
    }

    @JavascriptInterface public String bands() { return h.link.bands(); }
    @JavascriptInterface public void link(String mac, String mode) { h.link.open(mac, mode); }
    @JavascriptInterface public void send(String base64, String to) { h.link.send(base64, to); }
    @JavascriptInterface public void unlink() { h.link.close(); }

    /** The band key lives in the app's private storage, not in backups. */
    @JavascriptInterface public String secret() { return h.app.getSharedPreferences("band", 0).getString("key", ""); }
    @JavascriptInterface public void setSecret(String s) { h.app.getSharedPreferences("band", 0).edit().putString("key", s).apply(); }

    /** Keys of the other watches, for switching between them. */
    @JavascriptInterface public String keyOf(String mac) { return h.app.getSharedPreferences("keys", 0).getString(mac, ""); }
    @JavascriptInterface public void keepKey(String mac, String s) {
        android.content.SharedPreferences.Editor e = h.app.getSharedPreferences("keys", 0).edit();
        if (s == null || s.isEmpty()) e.remove(mac); else e.putString(mac, s);
        e.apply();
    }

    /** Looks for the key in the folder where Mi Fitness saves its logs; asks for that folder the first time. */
    @JavascriptInterface public void logs(boolean again) { final MainActivity a = h.act; if (a != null) Logs.folder(a, again); }
    @JavascriptInterface public void logFile() {
        h.main.post(new Runnable() {
            @Override public void run() { final MainActivity a = h.act; if (a == null) return;
                try { a.startActivityForResult(new Intent("android.intent.action.OPEN_DOCUMENT").addCategory("android.intent.category.OPENABLE").setType("*/*"), 8); }
                catch (RuntimeException e) { a.tell("log", "none", ""); }
            }
        });
    }

    @JavascriptInterface public void health() {
        new Thread(new Runnable() {
            @Override public void run() {
                String s = "{}";
                if (from(34)) try { s = Health.all(h.app); } catch (Throwable e) { }
                h.tell("health", "data", s);
            }
        }).start();
    }

    /** System pages: Mi Fitness's own page (to stop it), Bluetooth, this app's permissions. */
    @JavascriptInterface public void settings(String what) {
        try {
            if (what.equals("notes")) {
                Intent i = from(30) ? new Intent("android.settings.NOTIFICATION_LISTENER_DETAIL_SETTINGS").putExtra("android.provider.extra.NOTIFICATION_LISTENER_COMPONENT_NAME", Notes.me(h.app).flattenToString()) : new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS");
                try { go(i); } catch (RuntimeException e) { go(new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS")); }
                return;
            }
            if (what.equals("battery")) { go(new Intent("android.settings.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS", Uri.parse("package:" + h.app.getPackageName()))); return; }
            if (what.equals("zeppkey")) { go(new Intent(Intent.ACTION_VIEW, Uri.parse("https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/"))); return; }
            go(what.equals("bluetooth") ? new Intent("android.settings.BLUETOOTH_SETTINGS")
                : new Intent("android.settings.APPLICATION_DETAILS_SETTINGS", Uri.parse("package:" + (what.equals("mi") ? "com.xiaomi.wearable" : what.equals("zepp") ? "com.huami.watch.hmwatchmanager" : h.app.getPackageName()))));
        } catch (RuntimeException e) { }
    }

    /** Keeps the screen on while a face is being sent. */
    @JavascriptInterface public void awake(final boolean on) {
        h.main.post(new Runnable() {
            @Override public void run() { final MainActivity a = h.act; if (a == null) return; if (on) a.getWindow().addFlags(128); else a.getWindow().clearFlags(128); }
        });
    }

    private void go(Intent i) {
        MainActivity a = h.act;
        if (a != null) a.startActivity(i); else h.app.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    }

    // ---- while the app is closed
    @JavascriptInterface public boolean shown() { return h.shown; }

    /** What the background parts may do right now. */
    @JavascriptInterface public String phone() {
        boolean free = ((android.os.PowerManager) h.app.getSystemService("power")).isIgnoringBatteryOptimizations(h.app.getPackageName());
        return "{\"notes\":" + Notes.allowed(h.app) + ",\"calls\":" + h.rings.allowed() + ",\"place\":" + h.where.may() + ",\"exact\":" + h.where.exact() + ",\"free\":" + free + ",\"post\":" + ((android.app.NotificationManager) h.app.getSystemService("notification")).areNotificationsEnabled() + ",\"h12\":" + !android.text.format.DateFormat.is24HourFormat(h.app) + "}";
    }

    @JavascriptInterface public void keep(final boolean on) {
        h.app.getSharedPreferences("band", 0).edit().putBoolean("keep", on).apply();
        h.main.post(new Runnable() { @Override public void run() { if (on) Keep.start(h.app); else Keep.stop(h.app); } });
    }

    /** Rings this phone, or stops: "start", "off" when the band stopped it, "found" when the person did. */
    @JavascriptInterface public void ringMe(final String what) {
        h.main.post(new Runnable() { @Override public void run() { if ("start".equals(what)) h.finder.start(); else h.finder.stop("found".equals(what)); } });
    }

    @JavascriptInterface public String sounds() { return h.finder.list(); }

    /** The sound Find phone plays: "" for the phone's alarm sound, "own" for the kept file, or one from sounds(). It plays once to try it. */
    @JavascriptInterface public void sound(final String uri) {
        h.main.post(new Runnable() { @Override public void run() { h.finder.choose(uri); if (!h.finder.taste()) h.tell("find", "bad", ""); } });
    }

    @JavascriptInterface public boolean keepSound(String base64) { return h.finder.keep(base64); }

    @JavascriptInterface public void hush() { h.main.post(new Runnable() { @Override public void run() { h.finder.hush(); } }); }

    @JavascriptInterface public boolean ringing() { return h.finder.on; }

    @JavascriptInterface public void status(final String title, final String text) { h.main.post(new Runnable() { @Override public void run() { Keep.say(title, text); } }); }

    @JavascriptInterface public void ready() { h.main.post(new Runnable() { @Override public void run() { h.ready(); } }); }

    @JavascriptInterface public void dismiss(String key) { Notes.clear(key); }

    @JavascriptInterface public String icon(String pkg, int size, int kind) { try { return Notes.icon(h.app, pkg, size, kind); } catch (RuntimeException e) { return ""; } }

    @JavascriptInterface public void answer(final boolean reject) { h.main.post(new Runnable() { @Override public void run() { h.rings.answer(reject); } }); }

    @JavascriptInterface public void media(final int key, final int volume) { h.main.post(new Runnable() { @Override public void run() { if (key < 0) h.tune.now(true); else h.tune.key(key, volume); } }); }

    @JavascriptInterface public void gps(final boolean on) { h.main.post(new Runnable() { @Override public void run() { h.where.gps(on); } }); }

    @JavascriptInterface public void weather(String city, String old) { h.where.weather(city, old); }

    /** Cities whose name starts with what was typed; the answer comes back as an event. */
    @JavascriptInterface public void cities(String q) { h.where.cities(q); }
}
