package app.bandnotes;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import android.util.Base64;
import java.util.HashMap;
import org.json.JSONObject;

/** Sees the phone's notifications, once the person allows it in Android's settings. They only go to the band. */
public class Notes extends NotificationListenerService {
    static volatile Notes it;
    private final HashMap<String, String> last = new HashMap<String, String>();

    static ComponentName me(Context c) { return new ComponentName(c, Notes.class); }

    static boolean allowed(Context c) {
        try { return ((NotificationManager) c.getSystemService("notification")).isNotificationListenerAccessGranted(me(c)); } catch (RuntimeException e) { return false; }
    }

    @Override public void onListenerConnected() {
        it = this;
        Hub h = Hub.get(this);
        if (!Keep.running) Keep.start(getApplicationContext());
        h.tune.start();
        h.tell("app", "notes", "");
    }

    @Override public void onListenerDisconnected() {
        it = null;
        Hub.get(this).tune.stop();
        try { requestRebind(me(this)); } catch (RuntimeException e) { }
    }

    private static String text(Bundle x, String... keys) {
        for (String k : keys) { CharSequence s = x.getCharSequence(k); if (s != null && s.toString().trim().length() > 0) return s.toString().trim(); }
        return "";
    }

    private String app(StatusBarNotification s) {
        PackageManager m = getPackageManager();
        try { return String.valueOf(m.getApplicationLabel(m.getApplicationInfo(s.getPackageName(), 0))); } catch (PackageManager.NameNotFoundException e) { return s.getPackageName(); }
    }

    @Override public void onNotificationPosted(StatusBarNotification s, RankingMap ranks) {
        Hub h = Hub.now();
        if (h == null || h.web == null || !Keep.running) return;
        try {
            Notification n = s.getNotification();
            Bundle x = n.extras;
            String pkg = s.getPackageName();
            if (pkg.equals(getPackageName())) return;
            if (h.rings.posted(s, text(x, "android.title", "android.title.big"), app(s))) return;
            if (Notification.CATEGORY_CALL.equals(n.category) || Notification.CATEGORY_TRANSPORT.equals(n.category) || Notification.CATEGORY_PROGRESS.equals(n.category) || Notification.CATEGORY_SERVICE.equals(n.category)) return;
            if (s.isOngoing() || (n.flags & Notification.FLAG_GROUP_SUMMARY) != 0 || x.containsKey("android.mediaSession") || x.getInt("android.progressMax", 0) > 0) return;
            Ranking r = new Ranking();
            if (ranks != null && ranks.getRanking(s.getKey(), r) && r.getImportance() < NotificationManager.IMPORTANCE_DEFAULT) return; // apps the person has set to silent
            String title = text(x, "android.title.big", "android.title"), body = text(x, "android.bigText", "android.text", "android.subText");
            if (title.length() == 0 && body.length() == 0) return;
            String same = title + "\n" + body;
            if (same.equals(last.get(s.getKey()))) return;
            if (last.size() > 200) last.clear();
            last.put(s.getKey(), same);
            h.tell("note", "new", new JSONObject().put("key", s.getKey()).put("pkg", pkg).put("app", app(s)).put("title", title).put("text", body).put("when", s.getPostTime()).toString());
        } catch (Exception e) { }
    }

    @Override public void onNotificationRemoved(StatusBarNotification s) {
        last.remove(s.getKey());
        Hub h = Hub.now();
        if (h == null || h.web == null || !Keep.running) return;
        if (!h.rings.removed(s.getKey())) h.tell("note", "gone", s.getKey());
    }

    static void clear(String key) {
        Notes n = it;
        if (n != null) try { n.cancelNotification(key); } catch (RuntimeException e) { }
    }

    /** An app's icon in one of the pixel layouts the band asks for. */
    static String icon(Context c, String pkg, int size, int kind) {
        if (size < 8 || size > 200) return "";
        Drawable d;
        try { d = c.getPackageManager().getApplicationIcon(pkg); } catch (PackageManager.NameNotFoundException e) { return ""; }
        Bitmap b = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        d.setBounds(0, 0, size, size);
        d.draw(new Canvas(b));
        int[] p = new int[size * size];
        b.getPixels(p, 0, size, 0, 0, size, size);
        int per = kind <= 1 ? 2 : kind <= 3 ? 4 : 3, k = 0;
        byte[] o = new byte[p.length * per];
        for (int v : p) {
            int a = v >>> 24, r = v >> 16 & 255, g = v >> 8 & 255, l = v & 255;
            if (per == 4) { o[k++] = (byte) l; o[k++] = (byte) g; o[k++] = (byte) r; o[k++] = (byte) (kind == 2 ? 255 : a); continue; }
            if (per == 2) { r = r * a / 255; g = g * a / 255; l = l * a / 255; } // no transparency: on black
            int hi = kind == 8 ? l : r, lo = kind == 8 ? r : l, w = hi >> 3 << 11 | g >> 2 << 5 | lo >> 3;
            if (kind == 1) { o[k++] = (byte) (w >> 8); o[k++] = (byte) w; } else { o[k++] = (byte) w; o[k++] = (byte) (w >> 8); }
            if (per == 3) o[k++] = (byte) a;
        }
        return Base64.encodeToString(o, 2);
    }
}
