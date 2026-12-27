package app.bandnotes;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.bluetooth.BluetoothDevice;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.os.IBinder;
import android.os.SystemClock;

/** Holds the band's connection while the app is closed. */
public class Keep extends Service {
    static final String TICK = "app.bandnotes.TICK";
    private static final String BACK = "app.bandnotes.BACK";
    static volatile boolean running;
    private static volatile boolean located; // Android lets it look for the place; that is only granted while the app is open, so it must not be given back
    private static volatile Keep it;
    private static volatile String title = "Your band", text = "Not connected";
    private Hub h;

    static boolean wanted(Context c) { return c.getSharedPreferences("band", 0).getBoolean("keep", false) && near(c); }

    static boolean near(Context c) { return Build.VERSION.SDK_INT < 31 || c.checkSelfPermission("android.permission.BLUETOOTH_CONNECT") == 0; }

    static void start(Context c) {
        if (!wanted(c)) return;
        Hub now = Hub.now();
        if (running && it != null && (located || now == null || !now.shown)) { Notes.check(c); return; }
        try { c.startForegroundService(new Intent(c, Keep.class)); } catch (RuntimeException e) { } // Android may refuse from the background; the next chance is a notification or opening the app
    }

    static void stop(Context c) { c.stopService(new Intent(c, Keep.class)); }

    private final BroadcastReceiver heard = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            String a = String.valueOf(i.getAction());
            if (a.equals(BACK)) { show(); return; }
            if (a.equals("android.intent.action.SCREEN_ON")) { h.tell("app", "lit", ""); return; }
            if (a.equals("android.bluetooth.adapter.action.STATE_CHANGED")) { if (i.getIntExtra("android.bluetooth.adapter.extra.STATE", 0) == 12) h.tell("app", "near", ""); return; }
            BluetoothDevice d = i.getParcelableExtra("android.bluetooth.device.extra.DEVICE");
            if (d != null) h.tell("app", "near", d.getAddress());
        }
    };

    @Override public void onCreate() {
        super.onCreate();
        h = Hub.get(this);
        IntentFilter f = new IntentFilter("android.bluetooth.device.action.ACL_CONNECTED");
        f.addAction("android.bluetooth.adapter.action.STATE_CHANGED");
        f.addAction("android.intent.action.SCREEN_ON");
        IntentFilter t = new IntentFilter(BACK);
        if (Build.VERSION.SDK_INT >= 33) { registerReceiver(heard, f, 2); registerReceiver(heard, t, 4); } // these only come from Android itself
        else { registerReceiver(heard, f); registerReceiver(heard, t); }
        again(this);
    }

    /** The next look at the band and the weather, also while the phone sleeps. */
    static void again(Context c) { ((AlarmManager) c.getSystemService("alarm")).setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, SystemClock.elapsedRealtime() + 600000, tick(c)); }

    /** Goes to Boot, which Android can still reach after it has closed this service. */
    private static PendingIntent tick(Context c) { return PendingIntent.getBroadcast(c, 1, new Intent(TICK).setClass(c, Boot.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT); }

    @Override public int onStartCommand(Intent i, int flags, int id) {
        NotificationManager m = (NotificationManager) getSystemService("notification");
        m.deleteNotificationChannel("keep");
        NotificationChannel c = new NotificationChannel("band", "Band connection", NotificationManager.IMPORTANCE_LOW); // always there, never makes a sound
        c.setShowBadge(false);
        m.createNotificationChannel(c);
        Notification n = note();
        boolean place = h.where.may() && (h.shown || h.where.always());
        boolean up = false;
        if (place) try { startForeground(5, n, 16 | 8); up = located = true; } catch (RuntimeException e) { }
        if (!up) try { startForeground(5, n, 16); up = true; } catch (RuntimeException e) { }
        if (!up || !wanted(this)) { stopSelf(); return START_NOT_STICKY; }
        running = true;
        it = this;
        h.page();
        h.rings.listen();
        Notes.check(this);
        return START_STICKY;
    }

    private Notification note() {
        Notification.Builder b = new Notification.Builder(this, "band").setSmallIcon(0x7f010003).setContentTitle(title).setContentText(text).setOngoing(true).setOnlyAlertOnce(true).setShowWhen(false)
            .setContentIntent(PendingIntent.getActivity(this, 2, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE))
            .setDeleteIntent(PendingIntent.getBroadcast(this, 3, new Intent(BACK).setPackage(getPackageName()), PendingIntent.FLAG_IMMUTABLE)); // Android 14 lets it be swiped away; it comes back
        if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        return b.build();
    }

    private void show() {
        try { ((NotificationManager) getSystemService("notification")).notify(5, note()); } catch (RuntimeException e) { }
    }

    /** What the notification says, such as the band's name, connection and battery. */
    static void say(String t, String x) {
        title = t;
        text = x;
        Keep k = it;
        if (k != null && running) k.show();
    }

    @Override public void onDestroy() {
        it = null;
        running = located = false;
        try { unregisterReceiver(heard); } catch (RuntimeException e) { }
        if (!wanted(this)) ((AlarmManager) getSystemService("alarm")).cancel(tick(this)); // otherwise the next look starts it again
        h.rings.stop();
        if (h.act == null) h.drop();
        super.onDestroy();
    }

    @Override public IBinder onBind(Intent i) { return null; }
}
