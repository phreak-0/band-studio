package app.bandnotes;

import android.content.Intent;
import android.net.Uri;
import android.view.Gravity;
import android.view.View;
import android.view.animation.DecelerateInterpolator;
import android.webkit.CookieManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

/** Xiaomi's own sign-in page over the app. The app's page can't see into it, and its cookies are cleared afterwards. */
class SignIn {
    private final MainActivity a;
    private final FrameLayout frame;
    private LinearLayout box;
    private WebView web;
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

    void show(final String url, int top, int bottom) {
        if (!Net.ok(url)) return;
        close();
        boolean dark = a.dark();
        int blue = dark ? 0xFF0A84FF : 0xFF007AFF;
        box = new LinearLayout(a);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setBackgroundColor(dark ? 0xFF1C1C1E : 0xFFF2F2F7);
        box.setPadding(0, top, 0, bottom);
        box.setClickable(true);
        LinearLayout bar = new LinearLayout(a);
        TextView x = text("Cancel", blue, 17), t = text("account.xiaomi.com", dark ? 0xFFFFFFFF : 0xFF000000, 15), b = text("Browser", blue, 17);
        t.setGravity(Gravity.CENTER);
        t.setPadding(0, 0, 0, 0);
        bar.addView(x, new LinearLayout.LayoutParams(-2, -1));
        bar.addView(t, new LinearLayout.LayoutParams(0, -1, 1));
        bar.addView(b, new LinearLayout.LayoutParams(-2, -1));
        box.addView(bar, new LinearLayout.LayoutParams(-1, dp(54)));
        web = new WebView(a);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        final TextView site = t;
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (!r.isForMainFrame() || Net.ok(r.getUrl().toString())) return false;
                if ("https".equals(r.getUrl().getScheme())) out(r.getUrl().toString());
                return true;
            }
            @Override public void onPageStarted(WebView v, String u, android.graphics.Bitmap i) { String n = Uri.parse(u).getHost(); if (n != null) site.setText(n); }
        });
        box.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
        x.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { cancel(); } });
        b.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { out(url); } });
        frame.addView(box, new FrameLayout.LayoutParams(-1, -1));
        box.setTranslationY(a.getResources().getDisplayMetrics().heightPixels);
        box.animate().translationY(0).setDuration(380).setInterpolator(new DecelerateInterpolator(2.4f));
        web.loadUrl(url);
    }

    private void out(String url) {
        try { a.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (RuntimeException e) { }
    }

    void cancel() { close(); a.tell("signin", "closed", ""); }

    boolean back() {
        if (box == null) return false;
        if (web.canGoBack()) web.goBack(); else cancel();
        return true;
    }

    void close() {
        if (box == null) return;
        final LinearLayout o = box;
        final WebView w = web;
        box = null;
        web = null;
        w.stopLoading();
        CookieManager.getInstance().removeAllCookies(null);
        o.animate().translationY(o.getHeight()).setDuration(300).setInterpolator(new android.view.animation.AccelerateInterpolator(1.6f)).withEndAction(new Runnable() {
            @Override public void run() { frame.removeView(o); o.removeAllViews(); w.clearCache(true); w.destroy(); }
        });
    }
}
