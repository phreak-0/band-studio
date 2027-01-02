package app.bandnotes;

import android.content.Context;
import android.content.MutableContextWrapper;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.view.ViewGroup;
import android.webkit.WebSettings;
import android.webkit.WebView;

/** The page and the line to the band belong to the app, not to its screen, so both can go on after the screen is closed. Main thread only, except tell(). */
class Hub {
    private static Hub it;
    final Context app;
    final MutableContextWrapper ctx;
    final Handler main = new Handler(Looper.getMainLooper());
    final Link link;
    final Where where;
    final Tune tune;
    final Rings rings;
    final Finder finder;
    final Net net;
    final Look look;
    final Update update;
    volatile String insets = "24,0,0";
    volatile MainActivity act;
    volatile boolean shown;
    WebView web;
    private boolean ready;
    private final java.util.ArrayDeque<String> early = new java.util.ArrayDeque<String>(); // notifications that came before the page could listen
    private final PowerManager.WakeLock awake, line;

    private Hub(Context c) {
        app = c.getApplicationContext();
        ctx = new MutableContextWrapper(app);
        link = new Link(this);
        where = new Where(this);
        tune = new Tune(this);
        rings = new Rings(this);
        finder = new Finder(this);
        net = new Net(this);
        look = new Look(this);
        update = new Update(this);
        Widget.ready(app);
        awake = ((PowerManager) app.getSystemService("power")).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "bandstudio:band");
        awake.setReferenceCounted(false);
        line = ((PowerManager) app.getSystemService("power")).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "bandstudio:line");
        line.setReferenceCounted(false);
    }

    static Hub get(Context c) {
        if (it == null) it = new Hub(c);
        return it;
    }

    static Hub now() { return it; }

    /** The context for opening things: the screen when there is one. */
    Context from() { MainActivity a = act; return a != null ? a : app; }

    WebView page() {
        if (web != null) return web;
        ready = false;
        web = new WebView(ctx);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false); // the camera picture starts by itself
        web.setWebViewClient(new Client(this));
        web.setWebChromeClient(new Chrome(this));
        web.addJavascriptInterface(new Bridge(this), "Phone");
        web.loadUrl("file:///android_asset/index.html");
        return web;
    }

    static void loose(WebView w) {
        if (w != null && w.getParent() != null) ((ViewGroup) w.getParent()).removeView(w);
    }

    /** Keeps the phone awake while it reaches for the band. */
    void hold(boolean on) { try { if (on) line.acquire(35000); else if (line.isHeld()) line.release(); } catch (RuntimeException e) { } }

    /** Closes the page and the line. */
    void drop() {
        link.close();
        where.gps(false);
        WebView w = web;
        web = null;
        ready = false;
        if (w != null) { loose(w); w.destroy(); }
    }

    /** Hands something to the page: tell("link", "open", "") calls phoneEvent(...) there. */
    void tell(String kind, String what, String text) {
        run("window.phoneEvent&&phoneEvent(" + org.json.JSONObject.quote(kind) + "," + org.json.JSONObject.quote(what) + "," + org.json.JSONObject.quote(text) + ")", 8000);
    }

    /** A notification: it waits when the page is still opening, and the phone stays awake until the band has had time to answer. Main thread. */
    void note(String what, String text) {
        final String js = "window.phoneEvent&&phoneEvent(\"note\"," + org.json.JSONObject.quote(what) + "," + org.json.JSONObject.quote(text) + ")";
        if (web != null && ready) { run(js, 20000); return; }
        if (early.size() >= 20) early.poll();
        early.add(js);
    }

    /** The page listens now. */
    void ready() {
        ready = web != null;
        while (ready && !early.isEmpty()) run(early.poll(), 20000);
    }

    void run(String js) { run(js, 8000); }

    private void run(final String js, int ms) {
        if (!shown) try { awake.acquire(ms); } catch (RuntimeException e) { } // long enough to pass it on with the screen off
        main.post(new Runnable() {
            @Override public void run() { if (web != null) web.evaluateJavascript(js, null); }
        });
    }
}
