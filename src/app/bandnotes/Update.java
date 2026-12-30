package app.bandnotes;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

/** Updates the app from its own GitHub releases, and from nowhere else. Android asks before anything is installed. */
class Update {
    private static final String LATEST = "https://api.github.com/repos/phreak-0/band-studio/releases/latest";
    private static final String FILES = "https://github.com/phreak-0/band-studio/releases/download/";
    private static final String DONE = "app.bandnotes.UPDATE";
    private static final long MOST = 200L << 20;
    private final Hub h;
    private volatile boolean busy, stop;
    private BroadcastReceiver ear;
    Update(Hub h) { this.h = h; }

    private PackageInfo mine(int flags) throws Exception { return h.app.getPackageManager().getPackageInfo(h.app.getPackageName(), flags); }

    String version() { try { return mine(0).versionName; } catch (Exception e) { return ""; } }

    private File file() { return new File(h.app.getCacheDir(), "update.apk"); }

    /** Hosts GitHub serves release files from. */
    private static boolean github(URL u) {
        String n = u.getHost().toLowerCase(java.util.Locale.ROOT);
        return u.getProtocol().equals("https") && (n.equals("github.com") || n.equals("api.github.com") || n.endsWith(".githubusercontent.com"));
    }

    private static HttpURLConnection get(String url) throws Exception {
        URL u = new URL(url);
        for (int i = 0; i < 6; i++) {
            if (!github(u)) throw new Exception("address");
            HttpURLConnection c = (HttpURLConnection) u.openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            c.setRequestProperty("User-Agent", "BandStudio");
            int s = c.getResponseCode();
            if (s == 200) return c;
            String to = c.getHeaderField("Location");
            c.disconnect();
            if (s < 300 || s > 399 || to == null) throw new Exception(s == 403 || s == 429 ? "limit" : "net");
            u = new URL(u, to);
        }
        throw new Exception("net");
    }

    /** Answers with what GitHub says about the latest release. */
    void look() {
        new Thread(new Runnable() { @Override public void run() {
            HttpURLConnection c = null;
            try {
                c = get(LATEST);
                InputStream in = c.getInputStream();
                ByteArrayOutputStream o = new ByteArrayOutputStream();
                byte[] b = new byte[8192];
                int n;
                while ((n = in.read(b)) > 0 && o.size() < 1000000) o.write(b, 0, n);
                h.tell("update", "latest", o.toString("utf-8"));
            } catch (Exception e) {
                h.tell("update", "nolatest", why(e));
            } finally { if (c != null) c.disconnect(); }
        } }).start();
    }

    private static String why(Exception e) {
        String m = String.valueOf(e.getMessage());
        return m.matches("limit|address|sum|package|old|signer|size|stopped") ? m : e instanceof java.io.IOException && m.contains("ENOSPC") ? "space" : "net";
    }

    void cancel() { stop = true; }

    /** Downloads the APK, checks it and hands it to Android's installer. */
    void fetch(final String url, final String sha) {
        if (busy) return;
        busy = true;
        stop = false;
        new Thread(new Runnable() { @Override public void run() {
            HttpURLConnection c = null;
            try {
                if (!url.startsWith(FILES) || url.contains("..")) throw new Exception("address");
                c = get(url);
                long all = c.getContentLengthLong(), got = 0;
                if (all > MOST) throw new Exception("size");
                MessageDigest d = MessageDigest.getInstance("SHA-256");
                InputStream in = c.getInputStream();
                OutputStream o = new FileOutputStream(file());
                int last = -1;
                try {
                    byte[] b = new byte[65536];
                    int n;
                    while ((n = in.read(b)) > 0) {
                        if (stop) throw new Exception("stopped");
                        if ((got += n) > MOST) throw new Exception("size");
                        d.update(b, 0, n);
                        o.write(b, 0, n);
                        int p = all > 0 ? (int) (got * 100 / all) : 0;
                        if (p != last) h.tell("update", "part", (last = p) + "");
                    }
                } finally { o.close(); }
                if (all > 0 && got != all) throw new Exception("net");
                StringBuilder x = new StringBuilder();
                for (byte q : d.digest()) x.append(String.format("%02x", q));
                if (!sha.isEmpty() && !sha.equalsIgnoreCase(x.toString())) throw new Exception("sum");
                check();
                install();
                h.tell("update", "ready", "");
            } catch (Exception e) {
                file().delete();
                h.tell("update", "failed", why(e));
            } finally {
                if (c != null) c.disconnect();
                busy = false;
            }
        } }).start();
    }

    private static Set<Signature> signers(PackageInfo p) {
        return p.signingInfo == null || p.signingInfo.getApkContentsSigners() == null ? new HashSet<Signature>() : new HashSet<Signature>(Arrays.asList(p.signingInfo.getApkContentsSigners()));
    }

    /** The same app, newer, signed with the same key. */
    private void check() throws Exception {
        int all = PackageManager.GET_SIGNING_CERTIFICATES | PackageManager.GET_SIGNATURES; // some Android versions only read a file's signer with the old flag
        PackageInfo now = mine(all), next = h.app.getPackageManager().getPackageArchiveInfo(file().getPath(), all);
        if (next == null || !next.packageName.equals(now.packageName)) throw new Exception("package");
        if (next.getLongVersionCode() <= now.getLongVersionCode()) throw new Exception("old");
        // where Android doesn't tell the file's signer here, its installer still refuses another one
        if (!signers(next).isEmpty() && !signers(now).equals(signers(next))) throw new Exception("signer");
    }

    private void install() throws Exception {
        listen();
        PackageInstaller all = h.app.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(h.app.getPackageName());
        p.setSize(file().length());
        int id = all.createSession(p);
        PackageInstaller.Session s = all.openSession(id);
        try {
            InputStream in = new FileInputStream(file());
            try {
                OutputStream o = s.openWrite("app", 0, file().length());
                try {
                    byte[] b = new byte[65536];
                    int n;
                    while ((n = in.read(b)) > 0) o.write(b, 0, n);
                    s.fsync(o);
                } finally { o.close(); }
            } finally { in.close(); }
            Intent i = new Intent(DONE).setPackage(h.app.getPackageName());
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 31 ? 0x02000000 : 0); // the installer fills in the answer
            s.commit(PendingIntent.getBroadcast(h.app, id, i, flags).getIntentSender());
        } catch (Exception e) {
            s.abandon();
            throw e;
        } finally { s.close(); }
        file().delete();
    }

    private synchronized void listen() {
        if (ear != null) return;
        ear = new BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent i) {
                int s = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
                if (s == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                    Intent ask = (Intent) i.getParcelableExtra(Intent.EXTRA_INTENT);
                    try { h.from().startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
                    catch (RuntimeException e) { h.tell("update", "failed", "install"); }
                } else if (s != PackageInstaller.STATUS_SUCCESS) {
                    h.tell("update", "failed", s == PackageInstaller.STATUS_FAILURE_ABORTED ? "stopped" : s == PackageInstaller.STATUS_FAILURE_STORAGE ? "space" : s == PackageInstaller.STATUS_FAILURE_BLOCKED ? "blocked" : "install");
                }
            }
        };
        IntentFilter f = new IntentFilter(DONE);
        if (android.os.Build.VERSION.SDK_INT >= 33) h.app.registerReceiver(ear, f, Context.RECEIVER_NOT_EXPORTED);
        else h.app.registerReceiver(ear, f, null, null); // only this app's own pending intent carries the name of this package
    }

    // ---- a system update for the watch: Xiaomi's own file, kept only until it is sent

    private File system() { return new File(h.app.getCacheDir(), "watch.bin"); }

    /** Downloads over HTTPS only. The checksum came from Xiaomi's server for exactly this watch, so nothing else passes. */
    void system(final String url, final String md5) {
        if (busy) return;
        busy = true;
        stop = false;
        new Thread(new Runnable() { @Override public void run() {
            HttpURLConnection c = null;
            try {
                URL u = new URL(url);
                for (int i = 0; c == null; i++) {
                    if (i > 5 || !u.getProtocol().equals("https") || u.getUserInfo() != null) throw new Exception("address");
                    HttpURLConnection q = (HttpURLConnection) u.openConnection();
                    q.setInstanceFollowRedirects(false);
                    q.setConnectTimeout(15000);
                    q.setReadTimeout(30000);
                    int s = q.getResponseCode();
                    if (s == 200) { c = q; break; }
                    String to = q.getHeaderField("Location");
                    q.disconnect();
                    if (s < 300 || s > 399 || to == null) throw new Exception("net");
                    u = new URL(u, to);
                }
                long all = c.getContentLengthLong(), got = 0;
                if (all > MOST) throw new Exception("size");
                MessageDigest d = MessageDigest.getInstance("MD5");
                InputStream in = c.getInputStream();
                OutputStream o = new FileOutputStream(system());
                byte[] b = new byte[65536];
                int n, last = -1;
                try {
                    while ((n = in.read(b)) > 0) {
                        if (stop) throw new Exception("stopped");
                        if ((got += n) > MOST) throw new Exception("size");
                        d.update(b, 0, n);
                        o.write(b, 0, n);
                        int p = all > 0 ? (int) (got * 100 / all) : 0;
                        if (p != last) h.tell("update", "wpart", (last = p) + "");
                    }
                } finally { o.close(); }
                byte[] sum = d.digest();
                StringBuilder x = new StringBuilder();
                for (byte q : sum) x.append(String.format("%02x", q));
                if (all > 0 && got != all || !x.toString().equalsIgnoreCase(md5)) throw new Exception("sum");
                // the transfer ends with a checksum over its header and the file
                java.util.zip.CRC32 k = new java.util.zip.CRC32();
                k.update(0);
                k.update(32);
                k.update(sum, 0, 16);
                for (int i = 0; i < 4; i++) k.update((int) (got >> 8 * i) & 255);
                in = new FileInputStream(system());
                try { while ((n = in.read(b)) > 0) k.update(b, 0, n); } finally { in.close(); }
                h.tell("update", "wready", "{\"size\":" + got + ",\"crc\":" + k.getValue() + "}");
            } catch (Exception e) {
                system().delete();
                h.tell("update", "wfailed", why(e));
            } finally {
                if (c != null) c.disconnect();
                busy = false;
            }
        } }).start();
    }

    String part(long from, int most) {
        try {
            java.io.RandomAccessFile f = new java.io.RandomAccessFile(system(), "r");
            try {
                byte[] b = new byte[(int) Math.max(0, Math.min(Math.min(most, 1 << 20), f.length() - from))];
                f.seek(from);
                f.readFully(b);
                return android.util.Base64.encodeToString(b, android.util.Base64.NO_WRAP);
            } finally { f.close(); }
        } catch (Exception e) { return ""; }
    }

    void drop() { system().delete(); }
}
