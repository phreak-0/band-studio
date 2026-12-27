package app.bandnotes;

import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;

/** Lets the page load its own files and map pictures, nothing else from the internet. */
class Client extends WebViewClient {
    private final Hub h;
    Client(Hub h) { this.h = h; }

    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        String s = r.getUrl().getScheme();
        if (!"https".equals(s) && !"http".equals(s)) return null;
        byte[] b = "https".equals(s) && "tile.openstreetmap.org".equals(r.getUrl().getHost()) ? h.where.tile(r.getUrl().getPath()) : null;
        return b == null ? new WebResourceResponse("text/plain", "utf-8", 404, "None", null, new ByteArrayInputStream(new byte[0]))
            : new WebResourceResponse("image/png", null, 200, "OK", java.util.Collections.singletonMap("Access-Control-Allow-Origin", "*"), new ByteArrayInputStream(b)); // so the page may draw it into a picture
    }

    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }

    /** Android may stop the page's process when memory is short; start it again instead of closing the app. */
    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
        if (v != h.web) return true;
        h.drop();
        MainActivity a = h.act;
        if (a != null) a.recreate(); else if (Keep.wanted(h.app)) h.page();
        return true;
    }
}
