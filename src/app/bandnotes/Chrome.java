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

    /** The page may use the camera to read a watch's code, and nothing else. */
    @Override public void onPermissionRequest(final android.webkit.PermissionRequest r) {
        String[] w = r.getResources();
        if (w.length == 1 && w[0].equals(android.webkit.PermissionRequest.RESOURCE_VIDEO_CAPTURE) && "file".equals(r.getOrigin().getScheme())
            && h.app.checkSelfPermission("android.permission.CAMERA") == 0) r.grant(w);
        else r.deny();
    }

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
