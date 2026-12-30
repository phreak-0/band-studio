package app.bandnotes;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;

/** Keeps the line to Xiaomi open while the person signs in in the browser; Android would otherwise freeze the app and lose the answer. */
public class Wait extends Service {
    private static final Handler main = new Handler(Looper.getMainLooper());
    private static Context app;
    private static final Runnable end = new Runnable() { @Override public void run() { app.stopService(new Intent(app, Wait.class)); } };

    static void start(Context c) {
        app = c.getApplicationContext();
        main.removeCallbacks(end);
        try { app.startForegroundService(new Intent(app, Wait.class)); } catch (RuntimeException e) { } // without it the sign-in still works while Android leaves the app alone
    }

    /** A little later, because the last questions to Xiaomi come after the sign-in. */
    static void stop(Context c) { app = c.getApplicationContext(); main.removeCallbacks(end); main.postDelayed(end, 15000); }

    /** Where Android doesn't let the app come forward by itself, a tap does it. */
    static void back(Context c) { try { ((NotificationManager) c.getSystemService("notification")).notify(9, note(c, "back", "Signed in with Xiaomi", "Tap to go back to Band Studio")); } catch (RuntimeException e) { } }

    static void seen(Context c) { ((NotificationManager) c.getSystemService("notification")).cancel(9); }

    private static Notification note(Context c, String channel, String title, String text) {
        NotificationChannel n = new NotificationChannel(channel, channel.equals("back") ? "Sign-in finished" : "Signing in", channel.equals("back") ? NotificationManager.IMPORTANCE_HIGH : NotificationManager.IMPORTANCE_LOW);
        n.setShowBadge(false);
        ((NotificationManager) c.getSystemService("notification")).createNotificationChannel(n);
        return new Notification.Builder(c, channel).setSmallIcon(0x7f010003).setContentTitle(title).setContentText(text).setAutoCancel(true).setShowWhen(false)
            .setContentIntent(PendingIntent.getActivity(c, 9, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE)).build();
    }

    @Override public int onStartCommand(Intent i, int flags, int id) {
        try { startForeground(8, note(this, "signin", "Waiting for Xiaomi", "Finish signing in in your browser"), 1); } catch (RuntimeException e) { stopSelf(); }
        return START_NOT_STICKY;
    }

    @Override public IBinder onBind(Intent i) { return null; }
}
