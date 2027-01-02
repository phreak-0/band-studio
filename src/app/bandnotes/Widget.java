package app.bandnotes;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Point;
import android.graphics.Typeface;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.Display;
import android.widget.RemoteViews;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/** The widgets on the home screen. The page leaves its numbers here, so they can be drawn while the app is closed. */
public class Widget extends AppWidgetProvider {
    public static class Steps extends Widget { }
    public static class Heart extends Widget { }
    public static class Batt extends Widget { }
    public static class Today extends Widget { }
    public static class Sleep extends Widget { }
    public static class Week extends Widget { }
    public static class Day extends Widget { }

    // the same seven for Xiaomi's home screen: only widgets that carry its own marks get its blur, and marked ones leave the normal list of widgets
    public static class GlassSteps extends Widget { }
    public static class GlassHeart extends Widget { }
    public static class GlassBatt extends Widget { }
    public static class GlassToday extends Widget { }
    public static class GlassSleep extends Widget { }
    public static class GlassWeek extends Widget { }
    public static class GlassDay extends Widget { }

    private static final Class<?>[] ALL = { Steps.class, Heart.class, Batt.class, Today.class, Sleep.class, Week.class, Day.class, GlassSteps.class, GlassHeart.class, GlassBatt.class, GlassToday.class, GlassSleep.class, GlassWeek.class, GlassDay.class };
    private static final ExecutorService work = Executors.newSingleThreadExecutor();
    private static Draw draw;
    private static String open = "";

    private static String kind(Class<?> k) { return k.getSimpleName().replace("Glass", "").toLowerCase(java.util.Locale.US); }
    private static SharedPreferences box(Context c) { return c.getSharedPreferences("widgets", 0); }
    private static boolean made(String by) { return (" " + Build.MANUFACTURER + " " + Build.BRAND + " ").toLowerCase(java.util.Locale.US).contains(" " + by + " "); }
    private static boolean xiaomi() { return made("xiaomi") || made("redmi") || made("poco"); }
    private static boolean samsung() { return made("samsung") && Build.VERSION.SDK_INT >= 35; }

    /** Once per start: switches the Xiaomi ones on where they mean something, and clears what older versions kept. */
    static void ready(final Context c) {
        work.execute(new Runnable() { @Override public void run() {
            new File(c.getFilesDir(), "wall.png").delete();
            if (xiaomi()) for (Class<?> k : ALL) if (k.getSimpleName().startsWith("Glass"))
                try { c.getPackageManager().setComponentEnabledSetting(new ComponentName(c, k), android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED, android.content.pm.PackageManager.DONT_KILL_APP); } catch (RuntimeException e) { }
        } });
    }

    private static Point screen(Context c) { Point p = new Point(); ((android.view.WindowManager) c.getSystemService("window")).getDefaultDisplay().getRealSize(p); return p.x > p.y ? new Point(p.y, p.x) : p; }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { later(c, ids, goAsync()); }

    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { later(c, new int[] { id }, goAsync()); }

    /** Xiaomi's home screen asks in its own words when a page with the widget comes into view, or when the person changes the material. */
    @Override public void onReceive(Context c, Intent i) {
        int[] ids = i.getIntArrayExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS);
        if ("miui.appwidget.action.APPWIDGET_UPDATE".equals(i.getAction())) { if (ids != null) later(c, ids, goAsync()); } else super.onReceive(c, i);
    }

    private void later(final Context c, final int[] ids, final PendingResult r) {
        final Context app = c.getApplicationContext();
        final String k = kind(getClass());
        work.execute(new Runnable() { @Override public void run() {
            try { for (int id : ids) one(app, id, k); } catch (RuntimeException e) { } finally { if (r != null) r.finish(); }
        } });
    }

    static void all(Context c) {
        final Context app = c.getApplicationContext();
        work.execute(new Runnable() { @Override public void run() {
            try {
                AppWidgetManager m = AppWidgetManager.getInstance(app);
                for (Class<?> k : ALL) for (int id : m.getAppWidgetIds(new ComponentName(app, k))) one(app, id, kind(k));
            } catch (RuntimeException e) { } // a launcher without widgets
        } });
    }

    private static synchronized Draw draw(Context c) {
        if (draw != null) return draw;
        Map<String, Bitmap> icons = new HashMap<String, Bitmap>();
        for (String k : new String[] { "steps", "sleep", "heart", "spo2", "stress", "stand", "watch" })
            try { icons.put(k, BitmapFactory.decodeStream(c.getAssets().open("wi/" + k + ".png"))); } catch (java.io.IOException e) { }
        return draw = new Draw(Typeface.createFromAsset(c.getAssets(), "wf6.ttf"), Typeface.createFromAsset(c.getAssets(), "wf7.ttf"), icons);
    }

    private static boolean night(Context c) { return (c.getResources().getConfiguration().uiMode & 0x30) == 0x20; }

    private static void one(Context c, int id, String k) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        Bundle o = m.getAppWidgetOptions(id);
        float d = c.getResources().getDisplayMetrics().density;
        int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH), h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
        if (w < 40) w = Draw.wide(k) ? 338 : 160;
        if (h < 40) h = k.equals("day") ? 338 : 160;
        Point s = screen(c);
        int pw = Math.min(s.x, Math.round(w * d)), ph = Math.min(s.y * 2 / 3, Math.round(h * d));
        String look = box(c).getString("look", "auto");
        JSONObject x = data(c);
        RemoteViews v = new RemoteViews(c.getPackageName(), 0x7f020000);
        v.setInt(android.R.id.background, "setBackgroundResource", look.equals("glass") ? pane(c, o.getBoolean("background_blur_enable")) : 0);
        if (look.equals("glass")) {
            v.setImageViewBitmap(android.R.id.icon, draw(c).make(k, pw, ph, Draw.GLASS, x));
        } else if (look.equals("auto") && Build.VERSION.SDK_INT >= 31)
            v.setIcon(android.R.id.icon, "setImageIcon", Icon.createWithBitmap(draw(c).make(k, pw, ph, Draw.LIGHT, x)), Icon.createWithBitmap(draw(c).make(k, pw, ph, Draw.DARK, x)));
        else v.setImageViewBitmap(android.R.id.icon, draw(c).make(k, pw, ph, look.equals("dark") || look.equals("auto") && night(c) ? Draw.DARK : Draw.LIGHT, x));
        v.setContentDescription(android.R.id.icon, "Band Studio " + k);
        v.setOnClickPendingIntent(android.R.id.icon, PendingIntent.getActivity(c, 1000 + id, new Intent(c, MainActivity.class).setAction("widget").putExtra("open", k), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        m.updateAppWidget(id, v);
    }

    /** The tint of the glass. It is thinner where the home screen blurs, and thicker over a bright wallpaper, so white text stays readable. Android tells every app whether the wallpaper is bright, without showing it. */
    private static int pane(Context c, boolean blurred) {
        boolean bright = false;
        try { android.app.WallpaperColors w = android.app.WallpaperManager.getInstance(c).getWallpaperColors(android.app.WallpaperManager.FLAG_SYSTEM); bright = w != null && w.getPrimaryColor().luminance() > .35f; } catch (RuntimeException e) { }
        int n = blurred ? 1 : samsung() ? bright ? 1 : 0 : bright ? 2 : 1;
        return 0x7f01000b + n;
    }

    /** What the page knew last. On a later day yesterday's steps and heart rate no longer count. */
    private static JSONObject data(Context c) {
        try {
            JSONObject o = new JSONObject(box(c).getString("data", "{}"));
            java.text.SimpleDateFormat f = new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US);
            String now = f.format(new java.util.Date()), was = o.optString("day", now);
            if (was.equals(now)) return o;
            int n = (int) Math.max(1, Math.min(7, Math.round((f.parse(now).getTime() - f.parse(was).getTime()) / 864e5)));
            for (String k : new String[] { "steps", "metres", "heart", "lo", "hi", "hours", "spo2", "stress", "stand" }) o.remove(k);
            JSONArray a = o.optJSONArray("week"), b = new JSONArray();
            for (int i = 0; i < 7; i++) b.put(a == null || i + n > 6 ? JSONObject.NULL : a.opt(i + n));
            return o.put("week", b);
        } catch (Exception e) { return new JSONObject(); }
    }

    // ---- from the page

    static void put(Context c, String json) { box(c).edit().putString("data", json).apply(); all(c); }

    static String look(Context c) { return box(c).getString("look", "auto") + "," + (samsung() ? "s" : xiaomi() ? "x" : ""); }

    static void look(Context c, String k) { box(c).edit().putString("look", k).apply(); all(c); }

    static String picture(Context c, String k, String look) {
        float w = Draw.wide(k) ? 338 : 160, h = k.equals("day") ? 338 : 160, n = 2;
        Bitmap b = draw(c).make(k, (int) (w * n), (int) (h * n), look.equals("glass") ? Draw.GLASS : look.equals("dark") || look.equals("auto") && night(c) ? Draw.DARK : Draw.LIGHT, data(c));
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        b.compress(Bitmap.CompressFormat.PNG, 100, o);
        return Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
    }

    static boolean pin(Context c, String k) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (!m.isRequestPinAppWidgetSupported()) return false;
        boolean g = xiaomi() && box(c).getString("look", "").equals("glass");
        for (int t = 0; t < 2; t++, g = false)
            for (Class<?> q : ALL) if (kind(q).equals(k) && q.getSimpleName().startsWith("Glass") == g)
                try { if (m.requestPinAppWidget(new ComponentName(c, q), null, null)) return true; } catch (RuntimeException e) { } // not known to the system yet: the normal one then
        return false;
    }

    /** A widget was touched: which page to open. */
    static void touched(Intent i) {
        if (i == null || !"widget".equals(i.getAction())) return;
        open = String.valueOf(i.getStringExtra("open"));
        i.setAction(Intent.ACTION_MAIN);
    }

    static synchronized String opened() { String s = open; open = ""; return s; }
}
