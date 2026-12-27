package app.bandnotes;

import android.content.Intent;
import android.net.Uri;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;

/** Opens the system file picker for the page. */
class Chrome extends WebChromeClient {
    private final Hub h;
    Chrome(Hub h) { this.h = h; }

    @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        MainActivity a = h.act;
        if (a == null) return false;
        if (a.picker != null) a.picker.onReceiveValue(null);
        a.picker = cb;
        try {
            Intent i = new Intent("android.intent.action.GET_CONTENT");
            i.addCategory("android.intent.category.OPENABLE");
            String[] t = p.getAcceptTypes();
            i.setType(t != null && t.length > 0 && t[0].indexOf('/') > 0 ? t[0] : "*/*");
            a.startActivityForResult(i, 1);
            return true;
        } catch (RuntimeException e) {
            a.picker = null;
            return false;
        }
    }
}
