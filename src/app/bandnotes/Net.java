package app.bandnotes;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.json.JSONArray;
import org.json.JSONObject;

/** Lets the page talk to Xiaomi's account and health servers, and to nothing else. Nothing is stored or logged. */
class Net {
    private final Hub h;
    private final Set<HttpURLConnection> open = ConcurrentHashMap.newKeySet();
    private volatile int turn;
    Net(Hub h) { this.h = h; }

    static boolean ok(String url) {
        try {
            URL u = new URL(url);
            String n = u.getHost().toLowerCase(java.util.Locale.ROOT);
            return u.getProtocol().equals("https") && u.getUserInfo() == null && (u.getPort() == -1 || u.getPort() == 443)
                && (n.equals("mi.com") || n.endsWith(".mi.com") || n.equals("xiaomi.com") || n.endsWith(".xiaomi.com"));
        } catch (Exception e) { return false; }
    }

    void go(final String id, final String json) {
        final int me = turn;
        new Thread(new Runnable() { @Override public void run() { h.tell("net", id, ask(json, me)); } }).start();
    }

    private String ask(String json, int me) {
        HttpURLConnection c = null;
        try {
            JSONObject q = new JSONObject(json), a = new JSONObject();
            String url = q.getString("url");
            if (!ok(url)) return "{\"error\":\"address\"}";
            c = (HttpURLConnection) new URL(url).openConnection();
            open.add(c);
            c.setInstanceFollowRedirects(false);
            c.setUseCaches(false);
            c.setConnectTimeout(15000);
            c.setReadTimeout(Math.min(300000, q.optInt("wait", 25000)));
            JSONObject l = q.getJSONObject("headers");
            for (Iterator<String> i = l.keys(); i.hasNext();) { String k = i.next(); c.setRequestProperty(k, l.getString(k)); }
            if (q.getString("method").equals("POST")) {
                byte[] b = q.getString("body").getBytes("utf-8");
                c.setDoOutput(true);
                c.setFixedLengthStreamingMode(b.length);
                c.getOutputStream().write(b);
            }
            int s = c.getResponseCode();
            JSONArray k = new JSONArray();
            for (Map.Entry<String, List<String>> e : c.getHeaderFields().entrySet()) if ("set-cookie".equalsIgnoreCase(e.getKey())) for (String v : e.getValue()) k.put(v);
            InputStream in = s >= 400 ? c.getErrorStream() : c.getInputStream();
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            if (in != null) { byte[] b = new byte[8192]; int n; while ((n = in.read(b)) > 0 && o.size() < 2000000) o.write(b, 0, n); }
            String to = c.getHeaderField("Location");
            return a.put("status", s).put("cookies", k).put("location", to == null ? JSONObject.NULL : to).put("body", o.toString("utf-8")).toString();
        } catch (Exception e) {
            return me != turn ? "{\"error\":\"stopped\"}" : "{\"error\":\"net\"}";
        } finally {
            if (c != null) { open.remove(c); c.disconnect(); }
        }
    }

    void stop() {
        turn++;
        new Thread(new Runnable() { @Override public void run() { for (HttpURLConnection c : open) c.disconnect(); } }).start();
    }
}
