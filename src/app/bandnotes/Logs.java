package app.bandnotes;

import android.content.ContentResolver;
import android.content.Intent;
import android.content.UriPermission;
import android.database.Cursor;
import android.net.Uri;
import android.provider.DocumentsContract;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** Finds the newest Mi Fitness log in Download/wearablelog. Files are only read, never changed. */
class Logs {
    static void folder(final MainActivity a, final boolean again) {
        a.runOnUiThread(new Runnable() {
            @Override public void run() {
                if (!again) for (UriPermission p : a.getContentResolver().getPersistedUriPermissions())
                    if (p.isReadPermission() && DocumentsContract.isTreeUri(p.getUri())) { read(a, p.getUri(), true); return; }
                Intent i = new Intent("android.intent.action.OPEN_DOCUMENT_TREE");
                i.putExtra("android.provider.extra.INITIAL_URI", DocumentsContract.buildDocumentUri("com.android.externalstorage.documents", "primary:Download/wearablelog"));
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
                try { a.startActivityForResult(i, 7); } catch (RuntimeException e) { a.tell("log", "none", ""); }
            }
        });
    }

    static void read(final MainActivity a, final Uri u, final boolean tree) {
        a.tell("log", "reading", "");
        new Thread(new Runnable() {
            @Override public void run() {
                try {
                    ContentResolver r = a.getContentResolver();
                    List<Uri> files = new ArrayList<Uri>();
                    if (tree) list(r, u, DocumentsContract.getTreeDocumentId(u), files, 0); else files.add(u);
                    int seen = 0;
                    for (Uri f : files) {
                        if (seen++ == 6) break;
                        KeyFinder k = new KeyFinder();
                        InputStream in = r.openInputStream(f);
                        try { k.read(in, 0); } catch (Exception e) { /* a cut-off zip can still have given a key */ } finally { in.close(); }
                        List<KeyFinder.Found> l = k.best(null);
                        if (!l.isEmpty()) { a.tell("log", "keys", KeyFinder.json(l)); return; }
                    }
                    a.tell("log", files.isEmpty() ? "empty" : "nokey", "");
                } catch (Throwable e) {
                    a.tell("log", "error", String.valueOf(e.getMessage()));
                }
            }
        }).start();
    }

    private static void list(ContentResolver r, Uri tree, String dir, List<Uri> out, int depth) {
        final List<Object[]> l = new ArrayList<Object[]>();
        List<String> dirs = new ArrayList<String>();
        Cursor c = r.query(DocumentsContract.buildChildDocumentsUriUsingTree(tree, dir), new String[] { "document_id", "_display_name", "last_modified", "mime_type" }, null, null, null);
        if (c == null) return;
        try {
            while (c.moveToNext()) {
                String n = String.valueOf(c.getString(1)).toLowerCase(Locale.ROOT);
                if ("vnd.android.document/directory".equals(c.getString(3))) dirs.add(c.getString(0));
                else if (n.endsWith(".zip") || n.endsWith(".log") || n.endsWith(".txt")) l.add(new Object[] { c.getLong(2), DocumentsContract.buildDocumentUriUsingTree(tree, c.getString(0)) });
            }
        } finally { c.close(); }
        java.util.Collections.sort(l, new java.util.Comparator<Object[]>() {
            @Override public int compare(Object[] x, Object[] y) { return Long.compare((Long) y[0], (Long) x[0]); }
        });
        for (Object[] o : l) out.add((Uri) o[1]);
        if (depth < 2) for (String d : dirs) list(r, tree, d, out, depth + 1);
    }
}
