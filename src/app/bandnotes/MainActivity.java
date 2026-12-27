package app.bandnotes;

import android.app.Activity;
import android.content.Intent;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;

/** One screen: the bundled page. The app has no internet permission, so nothing it reads can leave the phone. */
public class MainActivity extends Activity implements View.OnApplyWindowInsetsListener {
    volatile String insets = "24,0,0";
    WebView web;
    ValueCallback<Uri[]> picker;
    final Link link = new Link(this);

    @Override protected void onCreate(Bundle state) {
        requestWindowFeature(1); // no title bar
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(dark() ? 0xFF000000 : 0xFFF2F2F7);
        getWindow().setStatusBarColor(0);
        getWindow().setNavigationBarColor(0);
        getWindow().setNavigationBarContrastEnforced(false);
        bars(!dark());
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);
        web.setWebChromeClient(new Chrome(this));
        web.addJavascriptInterface(new Bridge(this), "Phone");
        FrameLayout frame = new FrameLayout(this);
        frame.addView(web);
        frame.setOnApplyWindowInsetsListener(this);
        setContentView(frame);
        web.loadUrl("file:///android_asset/index.html");
    }

    /** Hands something to the page: tell("link", "open", "") calls phoneEvent(...) there. */
    void tell(String kind, String what, String text) {
        final String js = "window.phoneEvent&&phoneEvent(" + org.json.JSONObject.quote(kind) + "," + org.json.JSONObject.quote(what) + "," + org.json.JSONObject.quote(text) + ")";
        runOnUiThread(new Runnable() {
            @Override public void run() { web.evaluateJavascript(js, null); }
        });
    }

    @Override public void onRequestPermissionsResult(int request, String[] names, int[] results) {
        super.onRequestPermissionsResult(request, names, results);
        tell("asked", request + "", "");
    }

    @Override protected void onDestroy() {
        link.close();
        super.onDestroy();
    }

    boolean dark() {
        return (getResources().getConfiguration().uiMode & 0x30) == 0x20;
    }

    /** Content runs behind transparent system bars; only the icon colour changes. */
    void bars(boolean light) {
        setTheme(light ? android.R.style.Theme_DeviceDefault_Light : android.R.style.Theme_DeviceDefault); // date and time pickers follow the app's own look
        getWindow().getDecorView().setSystemUiVisibility(0x700 | (light ? 0x2010 : 0));
    }

    /** Status and navigation bar heights go to the page; the keyboard shrinks it. */
    @Override public WindowInsets onApplyWindowInsets(View v, WindowInsets w) {
        float d = getResources().getDisplayMetrics().density;
        int bottom = w.getSystemWindowInsetBottom();
        boolean keyboard = bottom > 120 * d;
        v.setPadding(0, 0, 0, keyboard ? bottom : 0);
        insets = Math.round(w.getSystemWindowInsetTop() / d) + "," + (keyboard ? 0 : Math.round(bottom / d)) + "," + (keyboard ? 1 : 0);
        web.evaluateJavascript("window.insets&&insets(" + insets + ")", null);
        return w.consumeSystemWindowInsets();
    }

    void haptic() {
        web.performHapticFeedback(4); // a light tick, only if touch feedback is on
    }

    @Override public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        web.evaluateJavascript("theme()", null);
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        web.evaluateJavascript("takeShared()", null);
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == 7 || request == 8) {
            Uri u = result == RESULT_OK && data != null ? data.getData() : null;
            if (u == null) { tell("log", "none", ""); return; }
            if (request == 7) try { getContentResolver().takePersistableUriPermission(u, 1); } catch (RuntimeException e) { }
            Logs.read(this, u, request == 7);
            return;
        }
        if (picker != null) {
            picker.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            picker = null;
        }
    }

    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
