package app.bandnotes;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;

/** Rings the phone when the band is looking for it: as an alarm, so it's heard on silent too. */
class Finder {
    private static final String FOUND = "app.bandnotes.FOUND";
    private final Hub h;
    private MediaPlayer p;
    private int before = -1;
    private BroadcastReceiver ear;
    volatile boolean on;
    Finder(Hub h) { this.h = h; }

    private final Runnable enough = new Runnable() { @Override public void run() { stop(true); } };

    private AudioManager sound() { return (AudioManager) h.app.getSystemService("audio"); }

    void start() {
        h.main.removeCallbacks(enough);
        h.main.postDelayed(enough, 60000);
        if (on) return;
        hush();
        on = true;
        AudioAttributes a = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
        try {
            before = sound().getStreamVolume(AudioManager.STREAM_ALARM);
            sound().setStreamVolume(AudioManager.STREAM_ALARM, sound().getStreamMaxVolume(AudioManager.STREAM_ALARM), 0);
        } catch (RuntimeException e) { before = -1; }
        Uri mine = chosen();
        if (mine == null || !play(mine, a, true)) for (int t : new int[] { RingtoneManager.TYPE_ALARM, RingtoneManager.TYPE_RINGTONE, RingtoneManager.TYPE_NOTIFICATION }) if (play(RingtoneManager.getActualDefaultRingtoneUri(h.app, t), a, true) || play(RingtoneManager.getDefaultUri(t), a, true)) break;
        try { ((Vibrator) h.app.getSystemService("vibrator")).vibrate(VibrationEffect.createWaveform(new long[] { 0, 700, 400 }, 0), a); } catch (RuntimeException e) { }
        note();
        h.tell("find", "on", "");
    }

    private boolean play(Uri u, AudioAttributes a, boolean loop) {
        if (u == null) return false;
        MediaPlayer m = new MediaPlayer();
        try {
            m.setAudioAttributes(a);
            m.setDataSource(h.app, u);
            m.setLooping(loop);
            m.setWakeMode(h.app, 1);
            m.prepare();
            m.start();
            p = m;
            return true;
        } catch (Exception e) { m.release(); return false; }
    }

    // ---- which sound: one of the phone's own, or a file the person picked
    private java.io.File own() { return new java.io.File(h.app.getFilesDir(), "find-sound"); }

    private android.content.SharedPreferences pref() { return h.app.getSharedPreferences("band", 0); }

    private Uri chosen() {
        String s = pref().getString("sound", "");
        if (s.equals("own")) return own().isFile() ? Uri.fromFile(own()) : null;
        return s.startsWith("content:") ? Uri.parse(s) : null;
    }

    void choose(String u) { pref().edit().putString("sound", u).apply(); }

    boolean keep(String base64) {
        try {
            java.io.FileOutputStream o = new java.io.FileOutputStream(own());
            try { o.write(android.util.Base64.decode(base64, 0)); } finally { o.close(); }
            return true;
        } catch (Exception e) { return false; }
    }

    /** The alarm sounds and ringtones on this phone. */
    String list() {
        org.json.JSONArray l = new org.json.JSONArray();
        java.util.HashSet<String> seen = new java.util.HashSet<>();
        for (int t : new int[] { RingtoneManager.TYPE_ALARM, RingtoneManager.TYPE_RINGTONE }) try {
            RingtoneManager r = new RingtoneManager(h.app);
            r.setType(t);
            android.database.Cursor c = r.getCursor();
            for (int i = 0; c != null && i < c.getCount() && i < 300; i++) {
                c.moveToPosition(i);
                String n = c.getString(RingtoneManager.TITLE_COLUMN_INDEX);
                if (n != null && seen.add(t + n)) l.put(new org.json.JSONObject().put("name", n).put("uri", r.getRingtoneUri(i).toString()).put("alarm", t == RingtoneManager.TYPE_ALARM));
            }
        } catch (Exception e) { }
        return l.toString();
    }

    private final Runnable quiet = new Runnable() { @Override public void run() { hush(); } };

    /** Plays the chosen sound for a few seconds, at the volume alarms have now. */
    boolean taste() {
        hush();
        if (on) return true;
        AudioAttributes a = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
        Uri u = chosen();
        if (u == null) { u = RingtoneManager.getActualDefaultRingtoneUri(h.app, RingtoneManager.TYPE_ALARM); if (u == null) u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM); }
        boolean ok = play(u, a, false);
        h.main.postDelayed(quiet, 8000);
        return ok;
    }

    void hush() {
        h.main.removeCallbacks(quiet);
        if (on || p == null) return;
        try { p.stop(); } catch (RuntimeException e) { }
        p.release();
        p = null;
    }

    private void note() {
        try {
            if (ear == null) {
                ear = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent i) { stop(true); } };
                IntentFilter f = new IntentFilter(FOUND);
                if (Build.VERSION.SDK_INT >= 33) h.app.registerReceiver(ear, f, 4); else h.app.registerReceiver(ear, f);
            }
            NotificationManager m = (NotificationManager) h.app.getSystemService("notification");
            NotificationChannel c = new NotificationChannel("find", "Find my phone", NotificationManager.IMPORTANCE_HIGH);
            c.setSound(null, null);
            c.enableVibration(false);
            c.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            m.createNotificationChannel(c);
            PendingIntent found = PendingIntent.getBroadcast(h.app, 7, new Intent(FOUND).setPackage(h.app.getPackageName()), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            m.notify(6, new Notification.Builder(h.app, "find").setSmallIcon(0x7f010003).setContentTitle("Here I am!").setContentText("Your band is looking for this phone.").setCategory(Notification.CATEGORY_ALARM).setVisibility(Notification.VISIBILITY_PUBLIC)
                .setOngoing(true).setContentIntent(found).setDeleteIntent(found).addAction(new Notification.Action.Builder(null, "Found it", found).build()).build());
        } catch (RuntimeException e) { }
    }

    /** tell: also let the band know, unless it was the band that stopped. */
    void stop(boolean tell) {
        h.main.removeCallbacks(enough);
        if (!on) return;
        on = false;
        if (p != null) { try { p.stop(); } catch (RuntimeException e) { } p.release(); p = null; }
        try { ((Vibrator) h.app.getSystemService("vibrator")).cancel(); } catch (RuntimeException e) { }
        if (before >= 0) try { sound().setStreamVolume(AudioManager.STREAM_ALARM, before, 0); } catch (RuntimeException e) { }
        before = -1;
        try { ((NotificationManager) h.app.getSystemService("notification")).cancel(6); } catch (RuntimeException e) { }
        if (ear != null) { try { h.app.unregisterReceiver(ear); } catch (RuntimeException e) { } ear = null; }
        h.tell("find", tell ? "found" : "off", "");
    }
}
