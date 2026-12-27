package app.bandnotes;

import android.location.Address;
import android.location.Geocoder;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Bundle;
import android.os.Looper;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONObject;

/** Location for workouts, the weather, and map pictures. These are the only things that use the internet. */
@SuppressWarnings({"MissingPermission", "deprecation"})
class Where implements LocationListener {
    private static final String WHO = "BandStudio/8.1 (Android app app.bandnotes)";
    private final Hub h;
    private boolean on;
    Where(Hub h) { this.h = h; }

    private boolean has(String p) { return h.app.checkSelfPermission("android.permission." + p) == 0; }
    boolean may() { return has("ACCESS_FINE_LOCATION") || has("ACCESS_COARSE_LOCATION"); }
    boolean always() { return has("ACCESS_BACKGROUND_LOCATION"); }
    boolean exact() { return has("ACCESS_FINE_LOCATION"); }

    private LocationManager places() { return (LocationManager) h.app.getSystemService("location"); }

    /** Main thread. */
    void gps(boolean start) {
        if (start == on) return;
        try {
            LocationManager m = places();
            if (start) {
                on = true;
                Location best = null; // roughly where the phone is, so the map isn't empty while GPS searches
                for (String p : m.getProviders(true)) { Location l = m.getLastKnownLocation(p); if (l != null && (best == null || l.getTime() > best.getTime())) best = l; }
                if (best != null) say(best, "here");
                if (m.getProviders(true).contains("network")) m.requestLocationUpdates("network", 3000, 0, this, Looper.getMainLooper());
                if (!m.isProviderEnabled("gps")) h.tell("gps", "none", "");
                m.requestLocationUpdates("gps", 1000, 0, this, Looper.getMainLooper());
            } else { m.removeUpdates(this); on = false; }
        } catch (RuntimeException e) { h.tell("gps", "none", ""); }
    }

    @Override public void onLocationChanged(Location l) { say(l, "gps".equals(l.getProvider()) ? "at" : "here"); }

    private void say(Location l, String what) {
        try {
            h.tell("gps", what, new JSONObject().put("t", l.getTime() / 1000).put("lat", l.getLatitude()).put("lon", l.getLongitude()).put("alt", l.getAltitude()).put("speed", l.getSpeed()).put("bear", l.getBearing()).put("near", l.getAccuracy()).toString());
        } catch (Exception e) { }
    }
    @Override public void onStatusChanged(String p, int s, Bundle b) { }
    @Override public void onProviderEnabled(String p) { }
    @Override public void onProviderDisabled(String p) { }

    private static byte[] get(String url) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setRequestProperty("User-Agent", WHO);
        c.setConnectTimeout(12000);
        c.setReadTimeout(12000);
        try {
            if (c.getResponseCode() != 200) return null;
            return all(c.getInputStream());
        } finally { c.disconnect(); }
    }

    private static byte[] all(InputStream in) throws Exception {
        try {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[8192];
            int n;
            while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (o.size() > 4000000) return null; }
            return o.toByteArray();
        } finally { in.close(); }
    }

    /** A map picture, kept for a month so the same place isn't loaded again and again. */
    byte[] tile(String path) {
        if (path == null || !path.matches("/\\d{1,2}/\\d{1,7}/\\d{1,7}\\.png")) return null;
        File dir = new File(h.app.getCacheDir(), "map"), f = new File(dir, path.substring(1).replace('/', '-'));
        boolean have = f.length() > 0;
        try {
            if (!have || System.currentTimeMillis() - f.lastModified() > 30L * 86400000) {
                byte[] b = get("https://tile.openstreetmap.org" + path);
                if (b != null) {
                    dir.mkdirs();
                    File t = new File(dir, f.getName() + "." + Thread.currentThread().getId());
                    FileOutputStream o = new FileOutputStream(t);
                    try { o.write(b); } finally { o.close(); }
                    t.renameTo(f);
                    return b;
                }
            }
        } catch (Exception e) { }
        try { return have ? all(new FileInputStream(f)) : null; } catch (Exception e) { return null; }
    }

    /** Where the phone is now. A position from the last ten minutes is good enough, otherwise it asks for a new one. */
    private Location find() {
        if (!may()) return null;
        final Location[] got = new Location[1];
        Location last = null;
        try {
            final LocationManager m = places();
            for (String p : m.getProviders(true)) { Location l = m.getLastKnownLocation(p); if (l != null && (last == null || l.getTime() > last.getTime())) last = l; }
            if (last != null && System.currentTimeMillis() - last.getTime() < 600000) return last;
            final CountDownLatch done = new CountDownLatch(1);
            LocationListener now = new LocationListener() {
                @Override public void onLocationChanged(Location l) { if (got[0] == null) got[0] = l; done.countDown(); }
                @Override public void onStatusChanged(String p, int s, Bundle b) { }
                @Override public void onProviderEnabled(String p) { }
                @Override public void onProviderDisabled(String p) { }
            };
            boolean asked = false;
            for (String p : new String[] { "fused", "network", "gps" }) try {
                if (m.getProviders(true).contains(p)) { m.requestLocationUpdates(p, 1000, 0, now, Looper.getMainLooper()); asked = true; }
            } catch (RuntimeException e) { }
            if (asked) done.await(20, TimeUnit.SECONDS);
            m.removeUpdates(now);
        } catch (Exception e) { }
        return got[0] != null ? got[0] : last != null && System.currentTimeMillis() - last.getTime() < 3 * 3600000L ? last : null;
    }

    void cities(final String q) {
        new Thread(new Runnable() {
            @Override public void run() {
                JSONObject out = new JSONObject();
                try {
                    out.put("q", q);
                    byte[] b = get("https://geocoding-api.open-meteo.com/v1/search?count=10&language=" + Locale.getDefault().getLanguage() + "&name=" + URLEncoder.encode(q, "UTF-8"));
                    if (b != null) {
                        JSONArray r = new JSONObject(new String(b, "UTF-8")).optJSONArray("results"), l = new JSONArray();
                        for (int i = 0; r != null && i < r.length(); i++) {
                            JSONObject o = r.getJSONObject(i);
                            l.put(new JSONObject().put("name", o.getString("name")).put("area", o.optString("admin1")).put("land", o.optString("country"))
                                .put("at", String.format(Locale.ROOT, "%.2f,%.2f", o.getDouble("latitude"), o.getDouble("longitude"))));
                        }
                        out.put("list", l);
                    }
                } catch (Exception e) { }
                h.tell("weather", "cities", out.toString());
            }
        }).start();
    }

    /** Weather for a typed city, or for where the phone is, to about a kilometer. old: "lat,lon,name" from last time. */
    void weather(final String city, final String old) {
        new Thread(new Runnable() {
            @Override public void run() {
                try {
                    String at, name;
                    boolean same = false; // the phone couldn't tell where it is, so this is the place from last time
                    if (city.matches("-?\\d+\\.\\d+,-?\\d+\\.\\d+,.+")) { // picked from the list, so the place is known
                        String[] p = city.split(",", 3);
                        at = p[0] + "," + p[1];
                        name = p[2];
                    } else if (city.length() > 0) {
                        JSONArray r = new JSONObject(new String(get("https://geocoding-api.open-meteo.com/v1/search?count=1&language=" + Locale.getDefault().getLanguage() + "&name=" + URLEncoder.encode(city, "UTF-8")), "UTF-8")).optJSONArray("results");
                        if (r == null || r.length() == 0) { h.tell("weather", "city", city); return; }
                        JSONObject o = r.getJSONObject(0);
                        name = o.getString("name");
                        at = String.format(Locale.ROOT, "%.2f,%.2f", o.getDouble("latitude"), o.getDouble("longitude"));
                    } else {
                        Location l = find();
                        if (l == null) {
                            String[] p = old.split(",", 3);
                            if (p.length < 3) { h.tell("weather", "place", ""); return; }
                            same = true;
                            at = p[0] + "," + p[1];
                            name = p[2];
                        } else {
                            at = String.format(Locale.ROOT, "%.2f,%.2f", l.getLatitude(), l.getLongitude());
                            name = old.startsWith(at + ",") ? old.substring(at.length() + 1) : town(l);
                        }
                    }
                    String[] p = at.split(",");
                    String q = "?timeformat=unixtime&timezone=auto&latitude=" + p[0] + "&longitude=" + p[1];
                    byte[] b = get("https://api.open-meteo.com/v1/forecast" + q + "&forecast_days=7&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl&hourly=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset");
                    if (b == null) { h.tell("weather", "none", ""); return; }
                    JSONObject o = new JSONObject().put("at", at).put("name", name).put("same", same).put("w", new JSONObject(new String(b, "UTF-8")));
                    try { o.put("aqi", new JSONObject(new String(get("https://air-quality-api.open-meteo.com/v1/air-quality" + q + "&current=us_aqi"), "UTF-8")).getJSONObject("current").getInt("us_aqi")); } catch (Exception e) { }
                    h.tell("weather", "data", o.toString());
                } catch (Exception e) { h.tell("weather", "none", ""); }
            }
        }).start();
    }

    private String town(Location l) {
        try {
            List<Address> a = new Geocoder(h.app, Locale.getDefault()).getFromLocation(l.getLatitude(), l.getLongitude(), 1);
            if (a != null && a.size() > 0) for (String s : new String[] { a.get(0).getLocality(), a.get(0).getSubAdminArea(), a.get(0).getAdminArea() }) if (s != null && s.length() > 0) return s;
        } catch (Exception e) { }
        return "Current location";
    }
}
