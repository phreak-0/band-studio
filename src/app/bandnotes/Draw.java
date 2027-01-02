package app.bandnotes;

import android.graphics.Bitmap;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.LinearGradient;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffColorFilter;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import java.util.Calendar;
import java.util.Locale;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONObject;

/** Draws the home screen widgets. Everything is measured in the design's own units and scaled, so a widget fits whatever room the launcher gives it. */
class Draw {
    static final int LIGHT = 0, DARK = 1, GLASS = 2;
    private static final int RED = 0xFFFF375F;
    private static final int[] STAGE = { 0xFFFF9F7A, 0xFF5AC8FA, 0xFF5E8BFF, 0xFF5E5CE6 };
    private static final String[] STAGES = { "awake", "rem", "light", "deep" }, NAMES = { "Awake", "REM", "Light", "Deep" };
    private final Typeface semi, bold;
    private final Map<String, Bitmap> icons;
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    private final RectF r = new RectF();
    private Canvas c;
    private float w, h;
    private int ink, ink2, ink3, track, line, green, violet, blue, orange, teal;
    private JSONObject d;

    Draw(Typeface semi, Typeface bold, Map<String, Bitmap> icons) { this.semi = semi; this.bold = bold; this.icons = icons; }

    static boolean wide(String k) { return !k.equals("steps") && !k.equals("heart") && !k.equals("batt"); }

    /** back: the blurred wallpaper for the whole screen, and where the widget sits on it as parts of the screen. */
    Bitmap make(String kind, int pw, int ph, int look, JSONObject data, Bitmap back, RectF at) {
        d = data;
        float dw = wide(kind) ? 338 : 160, dh = kind.equals("day") ? 338 : 160, k = Math.min(pw / dw, ph / dh);
        w = pw / k;
        h = ph / k;
        Bitmap b = Bitmap.createBitmap(pw, ph, Bitmap.Config.ARGB_8888);
        c = new Canvas(b);
        c.scale(k, k);
        boolean l = look == LIGHT, g = look == GLASS;
        ink = l ? 0xFF000000 : 0xFFFFFFFF;
        ink2 = l ? 0x993C3C43 : g ? 0xC7FFFFFF : 0x99EBEBF5;
        ink3 = l ? 0x403C3C43 : g ? 0x66FFFFFF : 0x40EBEBF5;
        track = l ? 0x2E787880 : g ? 0x38FFFFFF : 0x5C787880;
        line = l ? 0x1F3C3C43 : g ? 0x33FFFFFF : 0x7A545458;
        green = l ? 0xFF34C759 : g ? 0xFF4BE070 : 0xFF30D158;
        violet = l ? 0xFF5E5CE6 : g ? 0xFFC3C1FF : 0xFF8C89FF;
        blue = l ? 0xFF1C9AD6 : g ? 0xFF8FD8FF : 0xFF40B4F0;
        orange = l ? 0xFFF08C00 : g ? 0xFFFFC14D : 0xFFFF9F0A;
        teal = l ? 0xFF1BA7B8 : g ? 0xFF8DEBF8 : 0xFF40C8E0;
        card(l, g, back, at);
        if (kind.equals("steps")) steps(); else if (kind.equals("heart")) heart(); else if (kind.equals("batt")) batt(); else if (kind.equals("today")) today(); else if (kind.equals("sleep")) sleep(); else if (kind.equals("week")) week(); else day();
        return b;
    }

    private void card(boolean light, boolean glass, Bitmap back, RectF at) {
        r.set(0, 0, w, h);
        float q = Math.min(26, h / 2);
        if (!glass) { fill(light ? 0xFFFFFFFF : 0xFF1C1C1E); c.drawRoundRect(r, q, q, p); return; }
        float bright = .4f;
        if (back != null) {
            BitmapShader s = new BitmapShader(back, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP);
            float bw = back.getWidth(), bh = back.getHeight(), sx = w / (at.width() * bw), sy = h / (at.height() * bh);
            Matrix m = new Matrix();
            m.setScale(sx, sy);
            m.postTranslate(-at.left * bw * sx, -at.top * bh * sy);
            s.setLocalMatrix(m);
            fill(0xFFFFFFFF);
            p.setShader(s);
            c.drawRoundRect(r, q, q, p);
            p.setShader(null);
            float sum = 0;
            for (int i = 0; i < 64; i++) {
                int x = Math.max(0, Math.min(back.getWidth() - 1, (int) ((at.left + at.width() * (i % 8 + .5f) / 8) * bw))), y = Math.max(0, Math.min(back.getHeight() - 1, (int) ((at.top + at.height() * (i / 8 + .5f) / 8) * bh))), v = back.getPixel(x, y);
                sum += ((v >> 16 & 255) * .3f + (v >> 8 & 255) * .59f + (v & 255) * .11f) / 255;
            }
            bright = sum / 64;
        }
        // brighter wallpapers get a darker pane, so the white text stays readable
        fill((int) ((back == null ? .42f : .12f + .5f * bright) * 255) << 24 | 0x14141A);
        c.drawRoundRect(r, q, q, p);
        r.set(.5f, .5f, w - .5f, h - .5f);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(1);
        p.setColor(0xFFFFFFFF);
        p.setShader(new LinearGradient(0, 0, w, h, new int[] { 0x99FFFFFF, 0x1FFFFFFF, 0x1FFFFFFF, 0x61FFFFFF }, new float[] { 0, .35f, .65f, 1 }, Shader.TileMode.CLAMP));
        c.drawRoundRect(r, q - .5f, q - .5f, p);
        p.setShader(null);
    }

    // ---- small things

    private void fill(int color) { p.setStyle(Paint.Style.FILL); p.setColor(color); }

    private float text(String s, float x, float y, float size, int color, boolean b, int align) {
        p.setTypeface(b ? bold : semi);
        p.setTextSize(size);
        p.setLetterSpacing(size > 18 ? -.03f : -.01f);
        fill(color);
        float n = p.measureText(s);
        c.drawText(s, align == 0 ? x : align == 1 ? x - n / 2 : x - n, y, p);
        return n;
    }

    private void icon(String k, float x, float y, float s, int color) {
        Bitmap b = icons.get(k);
        if (b == null) return;
        fill(0xFFFFFFFF);
        p.setColorFilter(new PorterDuffColorFilter(color, PorterDuff.Mode.SRC_IN));
        r.set(x, y, x + s, y + s);
        c.drawBitmap(b, null, r, p);
        p.setColorFilter(null);
    }

    private void head(String k, String t, float x, float y, int color) { icon(k, x, y, 16, color); text(t, x + 21, y + 12.7f, 13, color, false, 0); }

    private void big(String v, String unit, float x, float y) { float n = text(v, x, y, 28, ink, true, 0); if (unit.length() > 0) text(unit, x + n + 3, y, 13, ink2, false, 0); }

    private void bar(float x, float y, float bw, float bh, float q, int color) { fill(color); r.set(x, y, x + bw, y + bh); c.drawRoundRect(r, q, q, p); }

    private void arc(float cx, float cy, float size, float sw, float from, float sweep, float part, int color, int under) {
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(sw);
        p.setStrokeCap(Paint.Cap.ROUND);
        float q = (size - sw) / 2;
        r.set(cx - q, cy - q, cx + q, cy + q);
        p.setColor(under);
        c.drawArc(r, from, sweep, false, p);
        p.setColor(color);
        if (part > 0) c.drawArc(r, from, sweep * Math.min(1, part), false, p);
        p.setStrokeCap(Paint.Cap.BUTT);
    }

    private static String num(int n) { return String.format(Locale.US, "%,d", n); }
    private String val(String k) { return d.isNull(k) ? "\u2013" : d.optInt(k) + ""; }
    private static String dur(int m) { return m / 60 + "h " + m % 60 + "m"; }
    private static String hour(long s) { Calendar q = Calendar.getInstance(); q.setTimeInMillis(s * 1000); return String.format(Locale.US, "%02d:%02d", q.get(Calendar.HOUR_OF_DAY), q.get(Calendar.MINUTE)); }
    private int goal() { return Math.max(1, d.optInt("goal", 8000)); }

    private void stepArc(float cx, float cy, float size) {
        int n = d.optInt("steps");
        float k = size / 132;
        arc(cx, cy, size, 13 * k, 135, 270, n / (float) goal(), green, green & 0xFFFFFF | 0x33000000);
        text(num(n), cx, cy + 1.8f * k, (n > 99999 ? 22 : 27) * k, ink, true, 1);
        text("steps", cx, cy + 19.7f * k, 13 * k, green, false, 1);
    }

    private void heartBars(float x, float y, float bw, float bh) {
        JSONArray l = d.optJSONArray("hours");
        float lo = 999, hi = 0, st = bw / 24;
        for (int i = 0; l != null && i < l.length(); i++) { JSONArray q = l.optJSONArray(i); if (q != null) { lo = Math.min(lo, q.optInt(0)); hi = Math.max(hi, q.optInt(1)); } }
        float span = Math.max(20, hi - lo);
        for (int i = 0; i < 24; i++) {
            JSONArray q = l == null ? null : l.optJSONArray(i);
            if (q == null) { bar(x + i * st + st / 4, y + bh - 4, st / 2, 4, st / 4, track); continue; }
            float a = (q.optInt(0) - lo) / span * (bh - 4), b = (q.optInt(1) - lo) / span * (bh - 4) + 4;
            bar(x + i * st + st / 4, y + bh - b, st / 2, Math.max(4, b - a), st / 4, RED);
        }
    }

    private String beats() { return d.isNull("lo") ? "No data yet" : d.optInt("lo") + " to " + d.optInt("hi") + " today"; }
    private JSONObject rest() { JSONObject s = d.optJSONObject("sleep"); return s != null && System.currentTimeMillis() / 1000 - s.optLong("end") < 108000 ? s : null; }
    private static int stage(String s) { for (int i = 0; i < 4; i++) if (STAGES[i].equals(s)) return i; return 2; }

    // ---- the widgets

    private void steps() {
        float s = Math.min(w, h) - 28, top = (h - s) / 2;
        stepArc(w / 2, top + s / 2, s);
        String km = d.optInt("metres") > 0 ? String.format(Locale.US, "%.1f km", d.optInt("metres") / 1000f) : "";
        text(km, w / 2, top + s - 2, 12 * s / 132, ink2, false, 1);
    }

    private void heart() {
        head("heart", "Heart rate", 14, 14, RED);
        big(val("heart"), d.isNull("heart") ? "" : "bpm", 14, 61.2f);
        text(beats(), 14, 78.8f, 12, ink2, false, 0);
        float q = Math.max(40, h - 120);
        heartBars(14, h - 13 - q, w - 28, q);
    }

    private void batt() {
        int n = d.isNull("batt") ? -1 : d.optInt("batt");
        float s = Math.min(w - 28, h - 88), cy = 12 + (h - 72) / 2 - 2;
        arc(w / 2, cy, s, s / 9, -90, 360, n / 100f, n >= 0 && n <= 20 ? 0xFFFF453A : green, track);
        icon("watch", w / 2 - s * .23f, cy - s * .23f, s * .46f, ink);
        big(n < 0 ? "\u2013" : n + "%", n >= 0 && d.optBoolean("charging") ? "charging" : "", 14, h - 33.8f);
        String t = d.optString("name");
        text(t.isEmpty() ? "No watch yet" : t, 14, h - 16.2f, 12, ink2, false, 0);
    }

    private void row(String k, int color, String v, String unit, float x, float y) {
        icon(k, x, y - 9.5f, 19, color);
        float n = text(v, x + 28, y + 6.9f, 19, ink, true, 0);
        if (unit.length() > 0) text(unit, x + 31 + n, y + 6.9f, 13, ink2, false, 0);
    }

    private void today() {
        float s = Math.min(h - 28, w * .42f), x = 14 + s + 24, st = Math.min(40, (h - 28) / 4), y = h / 2 - 1.5f * st;
        stepArc(14 + s / 2, h / 2, s);
        JSONObject z = rest();
        row("heart", RED, val("heart"), d.isNull("heart") ? "" : "bpm", x, y);
        row("sleep", violet, z == null ? "\u2013" : dur(z.optInt("total")), "", x, y + st);
        row("spo2", blue, val("spo2"), d.isNull("spo2") ? "" : "%", x, y + 2 * st);
        row("stress", orange, val("stress"), "stress", x, y + 3 * st);
    }

    private void sleep() {
        JSONObject z = rest();
        head("sleep", "Sleep", 14, 14, violet);
        big(z == null ? "\u2013" : dur(z.optInt("total")), "", 14, 61.2f);
        text(z == null ? "No data yet" : hour(z.optLong("start")) + " to " + hour(z.optLong("end")), 14, 78.8f, 12, ink2, false, 0);
        if (z != null && z.optInt("score") > 0) { text(z.optInt("score") + "", 14, h - 32, 15, ink, false, 0); text("Sleep score", 14, h - 16.2f, 12, ink2, false, 0); }
        float gw = w * .415f, x = w - 14 - gw, y = 16, gh = h - 32, rh = gh / 4;
        for (int i = 0; i < 4; i++) { text(NAMES[i], x - 8, y + i * rh + rh / 2 + 3.8f, 10.5f, stageInk(i), false, 2); bar(x, y + i * rh + rh / 2 - .5f, gw, 1, 0, line); }
        JSONArray l = z == null ? null : z.optJSONArray("seg");
        if (l == null || l.length() == 0) return;
        float a = z.optLong("start"), n = Math.max(1, z.optLong("end") - z.optLong("start"));
        int was = -1;
        for (int i = 0; i < l.length(); i++) {
            JSONArray q = l.optJSONArray(i);
            int k = stage(q.optString(2));
            float x0 = x + (q.optLong(0) - z.optLong("start")) / n * gw, x1 = x + (q.optLong(1) - z.optLong("start")) / n * gw;
            if (was >= 0 && was != k) bar(x0 - .5f, y + Math.min(k, was) * rh + rh / 2, 1, Math.abs(k - was) * rh, 0, ink3);
            was = k;
        }
        for (int i = 0; i < l.length(); i++) {
            JSONArray q = l.optJSONArray(i);
            int k = stage(q.optString(2));
            float x0 = x + (q.optLong(0) - z.optLong("start")) / n * gw, x1 = x + (q.optLong(1) - z.optLong("start")) / n * gw, bw = Math.max(2.5f, x1 - x0);
            bar(x0, y + k * rh + 2, bw, rh - 4, Math.min(4, bw / 2), STAGE[k]);
        }
    }

    private int stageInk(int i) { return ink2 == 0xC7FFFFFF ? new int[] { 0xFFFFC2A8, 0xFF9ADFFF, 0xFFA9C1FF, 0xFFBDBBFF }[i] : ink == 0xFF000000 ? new int[] { 0xFFE0703F, 0xFF2A9FD6, 0xFF4673F0, 0xFF5E5CE6 }[i] : i == 3 ? 0xFF7D7AFF : STAGE[i]; }

    private void week() {
        JSONArray l = d.optJSONArray("week");
        int sum = 0, n = 0, met = 0, most = goal();
        for (int i = 0; i < 7; i++) { int v = l == null || l.isNull(i) ? 0 : l.optInt(i); if (v > 0) { sum += v; n++; } if (v >= goal()) met++; most = Math.max(most, v); }
        head("steps", "Steps", 14, 14, green);
        big(n == 0 ? "\u2013" : num(Math.round(sum / (float) n)), "", 14, 61.2f);
        text(n == 0 ? "No data yet" : "Daily average", 14, 78.8f, 12, ink2, false, 0);
        text(met + " of 7", 14, h - 32, 15, ink, false, 0);
        text("days at your goal", 14, h - 16.2f, 12, ink2, false, 0);
        float cw = w * .52f, x = w - 14 - cw, bw = cw * .102f, top = 18, low = h - 34, k = (low - top) / most;
        for (float q = x; q < x + cw; q += 6) bar(q, low - goal() * k - .5f, 2, 1, .5f, ink3);
        Calendar q = Calendar.getInstance();
        q.add(Calendar.DATE, -6);
        for (int i = 0; i < 7; i++) {
            int v = l == null || l.isNull(i) ? 0 : l.optInt(i);
            float bx = x + i * (cw - bw) / 6, bh = Math.max(4, v * k);
            bar(bx, low - bh, bw, bh, Math.min(5, bh / 2), v == 0 ? track : i == 6 ? green : green & 0xFFFFFF | (v >= goal() ? 0xBF000000 : 0x66000000));
            text("SMTWTFS".charAt(q.get(Calendar.DAY_OF_WEEK) - 1) + "", bx + bw / 2, h - 16.2f, 11, i == 6 ? ink : ink2, false, 1);
            q.add(Calendar.DATE, 1);
        }
    }

    private void day() {
        float e = Math.max(0, h - 338) / 4, s = Math.min(140 + e * 2, w * .42f), y = 16 + e / 2, in = w - 32;
        JSONObject z = rest();
        stepArc(16 + s / 2, y + s / 2, s);
        float x = 16 + s + 22, hy = y + (s - 110) / 2;
        head("heart", "Heart rate", x, hy, RED);
        big(val("heart"), d.isNull("heart") ? "" : "bpm", x, hy + 46.2f);
        heartBars(x, hy + 58, w - 16 - x, 52);
        y += s + 14 + e / 2;
        bar(16, y, in, 1, 0, line);
        y += 14 + e / 2;
        head("sleep", "Sleep", 16, y, violet);
        text(z == null ? "No data yet" : dur(z.optInt("total")), w - 16, y + 14.5f, 17, z == null ? ink2 : ink, true, 2);
        y += 29;
        JSONArray l = z == null ? null : z.optJSONArray("seg");
        if (l == null || l.length() == 0) bar(16, y, in, 20, 4, track);
        else {
            float n = Math.max(1, z.optLong("end") - z.optLong("start"));
            for (int i = 0; i < l.length(); i++) { JSONArray q = l.optJSONArray(i); float a = (q.optLong(0) - z.optLong("start")) / n * in, b = (q.optLong(1) - z.optLong("start")) / n * in; bar(16 + a, y, Math.max(1.5f, b - a - 1.5f), 20, Math.min(3, Math.max(.7f, (b - a - 1.5f) / 2)), STAGE[stage(q.optString(2))]); }
        }
        y += 36 + e / 2;
        bar(16, y, in, 1, 0, line);
        y += 14 + e / 2;
        String[] k = { "spo2", "stress", "stand" }, t = { "Oxygen", "Stress", "Standing" }, u = { "%", "", "h" };
        int[] q = { blue, orange, teal };
        for (int i = 0; i < 3; i++) { float cx = 16 + i * in / 3; head(k[i], t[i], cx, y, q[i]); big(val(k[i]), d.isNull(k[i]) ? "" : u[i], cx, y + 46); }
    }
}
