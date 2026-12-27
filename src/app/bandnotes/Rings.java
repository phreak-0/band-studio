package app.bandnotes;

import android.app.Notification;
import android.app.PendingIntent;
import android.database.Cursor;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Bundle;
import android.service.notification.StatusBarNotification;
import android.telecom.TelecomManager;
import android.telephony.PhoneStateListener;
import android.telephony.TelephonyManager;
import org.json.JSONObject;

/** Calls, from the phone line and from apps such as WhatsApp. */
@SuppressWarnings({"deprecation", "MissingPermission"})
class Rings {
    private final Hub h;
    private boolean on, line, muted;
    private String key = "", name = "", number = "";
    private PendingIntent decline;
    private PhoneStateListener ear;
    Rings(Hub h) { this.h = h; }

    private boolean has(String p) { return h.app.checkSelfPermission("android.permission." + p) == 0; }

    boolean allowed() { return has("READ_PHONE_STATE"); }

    private TelephonyManager phone() { return (TelephonyManager) h.app.getSystemService("phone"); }

    void listen() {
        if (ear != null || !allowed()) return;
        ear = new PhoneStateListener() {
            @Override public void onCallStateChanged(int state, String n) {
                if (state != TelephonyManager.CALL_STATE_RINGING) { if (line) { line = false; end(); } return; }
                line = true;
                if (n != null && n.length() > 0) { number = n; String c = contact(n); if (c.length() > 0) name = c; }
                // the phone app's own notification usually knows the name, and comes a moment later
                h.main.postDelayed(new Runnable() { @Override public void run() { if (line) ring(name.length() > 0 ? name : number, number); } }, name.length() > 0 ? 0 : 1200);
            }
        };
        try { phone().listen(ear, PhoneStateListener.LISTEN_CALL_STATE); } catch (RuntimeException e) { ear = null; }
    }

    void stop() {
        if (ear != null) try { phone().listen(ear, 0); } catch (RuntimeException e) { }
        ear = null;
        end();
    }

    private String contact(String n) {
        if (!has("READ_CONTACTS")) return "";
        try {
            Cursor c = h.app.getContentResolver().query(Uri.withAppendedPath(Uri.parse("content://com.android.contacts/phone_lookup"), Uri.encode(n)), new String[] { "display_name" }, null, null, null);
            if (c == null) return "";
            try { return c.moveToFirst() && c.getString(0) != null ? c.getString(0) : ""; } finally { c.close(); }
        } catch (RuntimeException e) { return ""; }
    }

    /** True when this notification is a call. */
    boolean posted(StatusBarNotification s, String title, String app) {
        Notification n = s.getNotification();
        Bundle x = n.extras;
        TelecomManager t = (TelecomManager) h.app.getSystemService("telecom");
        boolean dialer = t != null && s.getPackageName().equals(t.getDefaultDialerPackage());
        int type = x.getInt("android.callType", 0);
        if (!Notification.CATEGORY_CALL.equals(n.category) && type == 0 && !(line && dialer)) return false;
        boolean coming = type == 1 || type == 0 && !x.getBoolean("android.showChronometer") && (n.fullScreenIntent != null || line && dialer);
        if (!coming) { if (s.getKey().equals(key)) end(); return true; }
        key = s.getKey();
        PendingIntent p = x.getParcelable("android.declineIntent");
        if (p != null) decline = p;
        if (dialer) { if (name.length() == 0) name = title; if (!line && allowed()) return true; }
        ring(name.length() > 0 ? name : title, dialer ? number : app);
        return true;
    }

    boolean removed(String k) {
        if (key.length() == 0 || !k.equals(key)) return false;
        if (!line) end();
        return true;
    }

    private void ring(String who, String what) {
        if (on) return;
        on = true;
        try { h.tell("ring", "in", new JSONObject().put("name", who).put("text", what).toString()); } catch (Exception e) { }
    }

    private void end() {
        if (on) h.tell("ring", "end", "");
        on = false;
        key = name = number = "";
        decline = null;
        if (muted) try { sound().adjustStreamVolume(AudioManager.STREAM_RING, AudioManager.ADJUST_UNMUTE, 0); } catch (RuntimeException e) { }
        muted = false;
    }

    private AudioManager sound() { return (AudioManager) h.app.getSystemService("audio"); }

    /** Buttons on the band: decline the call, or only make the phone quiet. */
    void answer(boolean reject) {
        if (!on) return;
        if (!reject) { try { sound().adjustStreamVolume(AudioManager.STREAM_RING, AudioManager.ADJUST_MUTE, 0); muted = true; } catch (RuntimeException e) { } return; }
        if (line && has("ANSWER_PHONE_CALLS")) try { if (((TelecomManager) h.app.getSystemService("telecom")).endCall()) return; } catch (RuntimeException e) { }
        if (decline != null) try { decline.send(); } catch (PendingIntent.CanceledException e) { }
    }
}
