package app.bandnotes;

import android.content.Intent;
import android.net.Uri;
import android.view.Gravity;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

/**
 * Signing in on Xiaomi's own page, in the person's browser. The whole sign-in has to stay in one place: Google and Facebook refuse to work inside an app,
 * and a sign-in that starts here and ends in the browser never gets back. The app waits behind the browser; it can't see into the page.
 */
class SignIn {
    private final MainActivity a;
    private final FrameLayout frame;
    private LinearLayout box;
    private WebView web;
    private String url;
    private TextView site; // whose page is open, so a password never goes to the wrong one
    SignIn(MainActivity a, FrameLayout frame) { this.a = a; this.frame = frame; }

    boolean open() { return box != null; }

    private int dp(int n) { return Math.round(n * a.getResources().getDisplayMetrics().density); }

    private TextView text(String s, int color, int size) {
        TextView t = new TextView(a);
        t.setText(s);
        t.setTextColor(color);
        t.setTextSize(size);
        t.setGravity(Gravity.CENTER_VERTICAL);
        t.setPadding(dp(18), 0, dp(18), 0);
        return t;
    }

    /** Called again with a new address when Xiaomi's ticket has run out. */
    void show(String to, int top, int bottom) {
        if (!Net.ok(to)) return;
        url = to;
        if (box != null) { if (web != null) web.loadUrl(url); return; }
        boolean dark = a.dark();
        int blue = dark ? 0xFF0A84FF : 0xFF007AFF, ink = dark ? 0xFFFFFFFF : 0xFF000000;
        box = new LinearLayout(a);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setBackgroundColor(dark ? 0xFF1C1C1E : 0xFFF2F2F7);
        box.setPadding(0, top, 0, bottom);
        box.setClickable(true);
        TextView x = text("Cancel", blue, 17);
        LinearLayout bar = new LinearLayout(a);
        site = text("", ink, 15);
        site.setGravity(Gravity.CENTER_VERTICAL | Gravity.END);
        site.setSingleLine();
        bar.addView(x, new LinearLayout.LayoutParams(-2, -1));
        bar.addView(site, new LinearLayout.LayoutParams(0, -1, 1));
        box.addView(bar, new LinearLayout.LayoutParams(-1, dp(54)));
        final LinearLayout mid = new LinearLayout(a);
        mid.setOrientation(LinearLayout.VERTICAL);
        mid.setGravity(Gravity.CENTER);
        mid.setPadding(dp(28), 0, dp(28), dp(54));
        TextView t = text("Sign in in your browser", ink, 24), p = text("Use any way you like there, also Google or Facebook. When Xiaomi says you\u2019re signed in, come back here.\n\nIf you\u2019re signed in there and nothing happens here, open it again.", dark ? 0x99EBEBF5 : 0x993C3C43, 16);
        t.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        t.setGravity(Gravity.CENTER);
        p.setGravity(Gravity.CENTER);
        p.setPadding(0, dp(12), 0, dp(28));
        TextView b = text("Open browser again", 0xFFFFFFFF, 17), in = text("Sign in here with a password", blue, 16);
        android.graphics.drawable.GradientDrawable pill = new android.graphics.drawable.GradientDrawable();
        pill.setColor(blue);
        pill.setCornerRadius(dp(26));
        b.setBackground(pill);
        b.setGravity(Gravity.CENTER);
        in.setGravity(Gravity.CENTER);
        mid.addView(t, new LinearLayout.LayoutParams(-1, -2));
        mid.addView(p, new LinearLayout.LayoutParams(-1, -2));
        mid.addView(b, new LinearLayout.LayoutParams(-1, dp(52)));
        mid.addView(in, new LinearLayout.LayoutParams(-1, dp(54)));
        box.addView(mid, new LinearLayout.LayoutParams(-1, 0, 1));
        x.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { cancel(); } });
        b.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { out(); } });
        in.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { inside(); } });
        frame.addView(box, new FrameLayout.LayoutParams(-1, -1));
        Wait.start(a);
        if (!out()) inside();
    }

    /** For an email and password, or a phone without a browser. */
    private void inside() {
        final LinearLayout o = box;
        web = new WebView(a);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (!r.isForMainFrame() || Net.ok(r.getUrl().toString())) return false;
                if ("https".equals(r.getUrl().getScheme()) && web == v) { plain(); out(); } // Google and others: start over in the browser, never halfway
                return true;
            }
            @Override public void onPageStarted(WebView v, String u, android.graphics.Bitmap i) { String n = Uri.parse(u).getHost(); if (n != null && web == v) site.setText(n); }
        });
        o.getChildAt(1).setVisibility(View.GONE);
        o.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
        web.loadUrl(url);
    }

    /** Back from the page inside the app to the choice. */
    private void plain() {
        final WebView w = web;
        web = null;
        site.setText("");
        box.getChildAt(1).setVisibility(View.VISIBLE);
        w.stopLoading();
        CookieManager.getInstance().removeAllCookies(null);
        w.post(new Runnable() { @Override public void run() { if (w.getParent() != null) ((LinearLayout) w.getParent()).removeView(w); w.clearCache(true); w.destroy(); } });
    }

    /** The default browser, as a tab over the app where it can do that, so it closes by itself when Xiaomi is done. */
    private boolean out() {
        android.os.Bundle none = new android.os.Bundle();
        none.putBinder("android.support.customtabs.extra.SESSION", null);
        try { a.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)).putExtras(none).putExtra("androidx.browser.customtabs.extra.COLOR_SCHEME", a.dark() ? 2 : 1)); return true; } catch (RuntimeException e) { return false; }
    }

    /** Xiaomi has answered, or the wait is over: back to the app. */
    void done() {
        if (box == null) return;
        close();
        if (a.hub.shown) return;
        Wait.back(a);
        try { a.startActivity(new Intent(a, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP)); } catch (RuntimeException e) { }
    }

    void cancel() { close(); a.tell("signin", "closed", ""); }

    boolean back() {
        if (box == null) return false;
        if (web == null) cancel(); else if (web.canGoBack()) web.goBack(); else plain();
        return true;
    }

    void close() {
        if (box == null) return;
        if (web != null) plain();
        final LinearLayout o = box;
        box = null;
        Wait.stop(a);
        o.animate().translationY(o.getHeight()).setDuration(300).setInterpolator(new android.view.animation.AccelerateInterpolator(1.6f)).withEndAction(new Runnable() {
            @Override public void run() { frame.removeView(o); }
        });
    }
}
