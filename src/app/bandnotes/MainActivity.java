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
import android.webkit.WebView;
import android.widget.FrameLayout;

/** One screen: the bundled page, which the Hub keeps. */
public class MainActivity extends Activity implements View.OnApplyWindowInsetsListener {
    Hub hub;
    WebView web;
    private FrameLayout frame;
    SignIn sign;
    int low;
    private boolean light, island;
    int top;
    ValueCallback<Uri[]> picker;

    @Override protected void onCreate(Bundle state) {
        requestWindowFeature(1); // no title bar
        super.onCreate(state);
        hub = Hub.get(this);
        if (state == null) Widget.touched(this, getIntent());
        hub.act = this;
        hub.ctx.setBaseContext(this);
        web = hub.page();
        Hub.loose(web);
        web.setBackgroundColor(dark() ? 0xFF000000 : 0xFFF2F2F7);
        getWindow().setStatusBarColor(0);
        getWindow().setNavigationBarColor(0);
        android.view.WindowManager.LayoutParams p = getWindow().getAttributes();
        p.layoutInDisplayCutoutMode = android.view.WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        getWindow().setAttributes(p);
        getWindow().setNavigationBarContrastEnforced(false);
        bars(!dark());
        frame = new FrameLayout(this);
        frame.addView(web);
        frame.setOnApplyWindowInsetsListener(this);
        setContentView(frame);
        sign = new SignIn(this, frame);
        web.evaluateJavascript("window.theme&&theme();window.takeShared&&takeShared()", null); // when the page was already running
    }

    @Override protected void onStart() {
        super.onStart();
        hub.shown = true;
        hub.tell("app", "show", "");
        Wait.seen(this);
        Keep.start(this); // while the app is open Android also allows location for workouts
    }

    @Override protected void onStop() {
        hub.tell("app", "hide", "");
        hub.shown = false;
        super.onStop();
    }

    /** Hands something to the page: tell("link", "open", "") calls phoneEvent(...) there. */
    void tell(String kind, String what, String text) { hub.tell(kind, what, text); }

    @Override public void onRequestPermissionsResult(int request, String[] names, int[] results) {
        super.onRequestPermissionsResult(request, names, results);
        tell("asked", request + "", "");
    }

    @Override protected void onDestroy() {
        if (hub.act == this) {
            hub.act = null;
            hub.ctx.setBaseContext(hub.app);
            if (sign.open()) sign.cancel();
            frame.removeAllViews();
            if (!Keep.running) hub.drop();
        }
        super.onDestroy();
    }

    boolean dark() {
        return (getResources().getConfiguration().uiMode & 0x30) == 0x20;
    }

    /** Content runs behind transparent system bars; only the icon colour changes. */
    void bars(boolean light) {
        this.light = light;
        setTheme(light ? android.R.style.Theme_DeviceDefault_Light : android.R.style.Theme_DeviceDefault); // date and time pickers follow the app's own look
        getWindow().getDecorView().setSystemUiVisibility(0x700 | (light ? 0x2010 : 0) | (island ? 0x1004 : 0));
    }

    /** Hides the status bar while a message is shown around the camera. */
    void island(boolean on) {
        if (island == on) return;
        island = on;
        getWindow().getDecorView().setSystemUiVisibility(0x700 | (light ? 0x2010 : 0) | (on ? 0x1004 : 0));
    }

    /** Status and navigation bar heights go to the page; the keyboard shrinks it. */
    @Override public WindowInsets onApplyWindowInsets(View v, WindowInsets w) {
        float d = getResources().getDisplayMetrics().density;
        int bottom = w.getSystemWindowInsetBottom();
        boolean keyboard = bottom > 120 * d;
        v.setPadding(0, 0, 0, keyboard ? bottom : 0);
        if (w.getSystemWindowInsetTop() > 0) top = w.getSystemWindowInsetTop(); // stays the same while the status bar is hidden, so nothing jumps
        low = keyboard ? 0 : bottom;
        hub.insets = Math.round(top / d) + "," + (keyboard ? 0 : Math.round(bottom / d)) + "," + (keyboard ? 1 : 0) + "," + Math.round(w.getSystemWindowInsetLeft() / d) + "," + Math.round(w.getSystemWindowInsetRight() / d);
        web.evaluateJavascript("window.insets&&insets(" + hub.insets + ")", null);
        return w.consumeSystemWindowInsets();
    }

    void haptic() {
        web.performHapticFeedback(4); // a light tick, only if touch feedback is on
    }

    @Override public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        web.evaluateJavascript("theme()", null);
        if (android.os.Build.VERSION.SDK_INT < 31) Widget.all(this);
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        Widget.touched(this, i);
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
        if (sign.back()) return;
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
