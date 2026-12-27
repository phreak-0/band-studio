package app.bandnotes;

import java.io.BufferedReader;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/** Looks through a Mi Fitness log (a text file, or zips of them) for band keys. Best guess first. */
class KeyFinder {
    static final class Found { String key, mac = "", name = ""; int score, line; }

    private static final Pattern KEY = Pattern.compile("(encrypt_?key|auth_?key|huamiAuthKey|token)[\"'\\\\]*\\s*[=:]\\s*[\"'\\\\]*(?:0x)?([0-9a-f]{32})(?![0-9a-z])", Pattern.CASE_INSENSITIVE);
    private static final Pattern MAC = Pattern.compile("(?<![0-9A-Fa-f:])([0-9A-Fa-f]{2}(?::[0-9A-Fa-f]{2}){5})(?![0-9A-Fa-f:])");
    private static final Pattern NAME = Pattern.compile("(?:Xiaomi|Redmi|Mi)(?: Smart)? (?:Band|Watch)[ 0-9A-Za-z]{0,24}");
    private static final int NEAR = 40, LONG = 400000;

    private final Map<String, Found> all = new LinkedHashMap<String, Found>();
    private int n, macLine = -NEAR - 1, nameLine = -NEAR - 1;
    private String mac = "", name = "";
    private final List<Found> open = new ArrayList<Found>(); // keys still waiting for an address below them

    void read(InputStream in, int depth) throws IOException {
        java.io.PushbackInputStream p = new java.io.PushbackInputStream(in, 4);
        byte[] h = new byte[4];
        int got = 0, k;
        while (got < 4 && (k = p.read(h, got, 4 - got)) > 0) got += k;
        if (got > 0) p.unread(h, 0, got);
        if (got == 4 && h[0] == 'P' && h[1] == 'K' && depth < 3) {
            ZipInputStream z = new ZipInputStream(p);
            ZipEntry e;
            while ((e = z.getNextEntry()) != null) if (!e.isDirectory()) read(new FilterInputStream(z) { @Override public void close() { } }, depth + 1);
            return;
        }
        BufferedReader r = new BufferedReader(new InputStreamReader(p, "UTF-8"), 65536);
        StringBuilder b = new StringBuilder();
        char[] c = new char[65536];
        int m;
        while ((m = r.read(c)) > 0) { // own line splitting, so a log without line breaks can't fill the memory
            int from = 0;
            for (int i = 0; i < m; i++) if (c[i] == '\n') { b.append(c, from, i - from); line(b.toString()); b.setLength(0); from = i + 1; }
            b.append(c, from, m - from);
            if (b.length() > LONG) { line(b.toString()); b.delete(0, b.length() - 2000); }
        }
        line(b.toString());
    }

    void line(String s) {
        n++;
        List<int[]> macs = new ArrayList<int[]>();
        Matcher m = MAC.matcher(s);
        while (m.find()) macs.add(new int[] { m.start(), m.end() });
        Matcher w = NAME.matcher(s);
        String nm = null;
        while (w.find()) nm = w.group().trim();
        Matcher k = KEY.matcher(s);
        while (k.find()) {
            String key = k.group(2).toLowerCase(Locale.ROOT);
            if (key.matches("(.)\\1*")) continue;
            Found f = all.get(key);
            if (f == null) { f = new Found(); f.key = key; all.put(key, f); }
            f.line = n;
            f.score = Math.max(f.score, k.group(1).equalsIgnoreCase("token") ? 1 : 3);
            int best = Integer.MAX_VALUE;
            String near = null;
            for (int[] q : macs) { int d = Math.min(Math.abs(q[0] - k.end()), Math.abs(k.start() - q[1])); if (d < best) { best = d; near = s.substring(q[0], q[1]); } }
            if (near == null && n - macLine <= NEAR) near = mac;
            if (near != null) f.mac = near.toUpperCase(Locale.ROOT); else if (f.mac.isEmpty()) open.add(f);
            if (nm != null) f.name = nm; else if (f.name.isEmpty() && n - nameLine <= NEAR) f.name = name;
        }
        if (!macs.isEmpty()) {
            int[] q = macs.get(macs.size() - 1);
            mac = s.substring(q[0], q[1]).toUpperCase(Locale.ROOT); macLine = n;
            for (Found f : open) if (f.mac.isEmpty() && n - f.line <= NEAR) f.mac = mac;
            open.clear();
        }
        if (nm != null) { name = nm; nameLine = n; }
    }

    /** Keys written next to this address come first, then the newest ones. */
    List<Found> best(final String want) {
        List<Found> l = new ArrayList<Found>(all.values());
        java.util.Collections.sort(l, new java.util.Comparator<Found>() {
            @Override public int compare(Found a, Found b) {
                int x = rank(a), y = rank(b);
                return x != y ? y - x : b.line - a.line;
            }
            int rank(Found f) { return f.score + (want != null && want.equalsIgnoreCase(f.mac) ? 20 : 0) + (f.name.contains("Band") ? 5 : 0) + (f.mac.isEmpty() ? 0 : 2); }
        });
        return l.size() > 60 ? l.subList(0, 60) : l;
    }

    static String json(List<Found> l) {
        StringBuilder b = new StringBuilder("[");
        for (Found f : l) b.append(b.length() > 1 ? "," : "").append("{\"key\":\"").append(f.key).append("\",\"mac\":\"").append(f.mac).append("\",\"name\":\"").append(f.name).append("\"}");
        return b.append("]").toString();
    }
}
