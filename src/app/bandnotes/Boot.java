package app.bandnotes;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Connects again after the phone restarts or the app is updated. */
public class Boot extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        String a = String.valueOf(i.getAction());
        if (a.equals("android.intent.action.BOOT_COMPLETED") || a.equals("android.intent.action.MY_PACKAGE_REPLACED")) Keep.start(c.getApplicationContext());
    }
}
