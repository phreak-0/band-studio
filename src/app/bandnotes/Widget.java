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
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.Display;
import android.widget.RemoteViews;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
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

    private static final Class<?>[] ALL = { Steps.class, Heart.class, Batt.class, Today.class, Sleep.class, Week.class, Day.class };
    private static final ExecutorService work = Executors.newSingleThreadExecutor();
    private static Draw draw;
    private static String open = "";

    private static String kind(Class<?> k) { return k.getSimpleName().toLowerCase(java.util.Locale.US); }
    private static SharedPreferences box(Context c) { return c.getSharedPreferences("widgets", 0); }
    private static File wall(Context c) { return new File(c.getFilesDir(), "wall.png"); }
    private static Point screen(Context c) { Point p = new Point(); ((android.view.WindowManager) c.getSystemService("window")).getDefaultDisplay().getRealSize(p); return p.x > p.y ? new Point(p.y, p.x) : p; }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { later(c, ids, goAsync()); }

    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { later(c, new int[] { id }, goAsync()); }

    @Override public void onDeleted(Context c, int[] ids) {
        SharedPreferences.Editor e = box(c).edit();
        for (int id : ids) e.remove("at-" + id);
        e.apply();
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
        if (look.equals("glass")) {
            String[] q = box(c).getString("at-" + id, "").split(",");
            float l = (s.x - pw) / 2f, t = s.y * .1f;
            if (q.length == 2) { l = Integer.parseInt(q[0]); t = Integer.parseInt(q[1]); }
            v.setImageViewBitmap(android.R.id.icon, draw(c).make(k, pw, ph, Draw.GLASS, x, back(c), new RectF(l / s.x, t / s.y, (l + pw) / s.x, (t + ph) / s.y)));
        } else if (look.equals("auto") && Build.VERSION.SDK_INT >= 31)
            v.setIcon(android.R.id.icon, "setImageIcon", Icon.createWithBitmap(draw(c).make(k, pw, ph, Draw.LIGHT, x, null, null)), Icon.createWithBitmap(draw(c).make(k, pw, ph, Draw.DARK, x, null, null)));
        else v.setImageViewBitmap(android.R.id.icon, draw(c).make(k, pw, ph, look.equals("dark") || look.equals("auto") && night(c) ? Draw.DARK : Draw.LIGHT, x, null, null));
        v.setContentDescription(android.R.id.icon, "Band Studio " + k);
        // mutable, so the launcher can add where on the screen the widget was touched; the target is fixed
        v.setOnClickPendingIntent(android.R.id.icon, PendingIntent.getActivity(c, 1000 + id, new Intent(c, MainActivity.class).setAction("widget").putExtra("id", id).putExtra("open", k), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)));
        m.updateAppWidget(id, v);
    }

    private static Bitmap back(Context c) { return BitmapFactory.decodeFile(wall(c).getPath()); }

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

    static String look(Context c) { return box(c).getString("look", "auto") + "," + (wall(c).exists() ? 1 : 0); }

    static void look(Context c, String k) { box(c).edit().putString("look", k).apply(); all(c); }

    /** The person's own wallpaper picture, already cut to the shape of the screen. Android lets no app read the real one or blur what is behind a widget. */
    static void wall(final Context c, final String jpeg) {
        work.execute(new Runnable() { @Override public void run() {
            try {
                byte[] b = Base64.decode(jpeg, 0);
                Bitmap p = BitmapFactory.decodeByteArray(b, 0, b.length).copy(Bitmap.Config.ARGB_8888, true);
                int w = p.getWidth(), h = p.getHeight();
                int[] x = new int[w * h];
                p.getPixels(x, 0, w, 0, 0, w, h);
                Blur.run(x, w, h, Math.max(2, w / 26));
                p.setPixels(x, 0, w, 0, 0, w, h);
                FileOutputStream o = new FileOutputStream(wall(c));
                try { p.compress(Bitmap.CompressFormat.PNG, 100, o); } finally { o.close(); }
            } catch (Exception e) { }
            Hub h = Hub.now();
            if (h != null) h.tell("widget", wall(c).exists() ? "wall" : "nowall", "");
        } });
        all(c);
    }

    static String picture(Context c, String k, String look) {
        float w = Draw.wide(k) ? 338 : 160, h = k.equals("day") ? 338 : 160, n = 2;
        boolean g = look.equals("glass");
        RectF at = new RectF(.06f, .1f, .06f + (Draw.wide(k) ? .88f : .41f), .1f + (k.equals("day") ? .41f : .19f));
        Bitmap b = draw(c).make(k, (int) (w * n), (int) (h * n), g ? Draw.GLASS : look.equals("dark") || look.equals("auto") && night(c) ? Draw.DARK : Draw.LIGHT, data(c), g ? back(c) : null, at);
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        b.compress(Bitmap.CompressFormat.PNG, 100, o);
        return Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
    }

    static boolean pin(Context c, String k) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (!m.isRequestPinAppWidgetSupported()) return false;
        for (Class<?> q : ALL) if (kind(q).equals(k)) return m.requestPinAppWidget(new ComponentName(c, q), null, null);
        return false;
    }

    /** A widget was touched: remember where it is, so its glass shows the right part of the wallpaper, and which page to open. */
    static void touched(Context c, Intent i) {
        if (i == null || !"widget".equals(i.getAction())) return;
        open = String.valueOf(i.getStringExtra("open"));
        int id = i.getIntExtra("id", 0);
        Rect r = i.getSourceBounds();
        i.setAction(Intent.ACTION_MAIN);
        if (id == 0 || r == null || r.isEmpty()) return;
        String now = r.left + "," + r.top;
        if (now.equals(box(c).getString("at-" + id, ""))) return;
        box(c).edit().putString("at-" + id, now).apply();
        if (box(c).getString("look", "").equals("glass")) all(c);
    }

    static synchronized String opened() { String s = open; open = ""; return s; }
}
