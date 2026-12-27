package app.bandnotes;

import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.le.BluetoothLeScanner;
import android.bluetooth.le.ScanCallback;
import android.bluetooth.le.ScanResult;
import android.bluetooth.le.ScanSettings;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;

/** Looks around for one watch by its address, over both kinds of Bluetooth, to learn its name. Stops by itself. */
@SuppressWarnings({ "MissingPermission", "deprecation" })
class Look {
    private final Hub h;
    private String want;
    private BluetoothLeScanner le;
    private ScanCallback cb;
    private BroadcastReceiver rx;
    private final Runnable end = new Runnable() { @Override public void run() { stop(); h.tell("look", "none", ""); } };
    Look(Hub h) { this.h = h; }

    private BluetoothAdapter adapter() {
        BluetoothManager m = (BluetoothManager) h.app.getSystemService("bluetooth");
        return m == null ? null : m.getAdapter();
    }

    private void seen(BluetoothDevice d, String name, String kind) {
        if (want == null || d == null || !d.getAddress().equalsIgnoreCase(want)) return;
        if (name == null || name.isEmpty()) name = d.getName();
        if (name == null || name.isEmpty()) return;
        stop();
        h.tell("look", kind, name);
    }

    /** Main thread. */
    void start(String mac) {
        stop();
        BluetoothAdapter b = adapter();
        if (b == null) { h.tell("look", "none", ""); return; }
        want = mac;
        h.main.postDelayed(end, 12000);
        rx = new BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent i) { BluetoothDevice d = i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE); seen(d, i.getStringExtra(BluetoothDevice.EXTRA_NAME), "spp"); }
        };
        IntentFilter f = new IntentFilter(BluetoothDevice.ACTION_FOUND);
        f.addAction(BluetoothDevice.ACTION_NAME_CHANGED);
        h.app.registerReceiver(rx, f);
        try { b.startDiscovery(); } catch (RuntimeException e) { }
        try {
            le = b.getBluetoothLeScanner();
            cb = new ScanCallback() {
                @Override public void onScanResult(int t, ScanResult r) { seen(r.getDevice(), r.getScanRecord() == null ? null : r.getScanRecord().getDeviceName(), "ble"); }
            };
            if (le != null) le.startScan(null, new ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build(), cb);
        } catch (RuntimeException e) { }
    }

    void stop() {
        want = null;
        h.main.removeCallbacks(end);
        if (rx != null) { try { h.app.unregisterReceiver(rx); } catch (RuntimeException e) { } rx = null; }
        try { if (le != null && cb != null) le.stopScan(cb); } catch (RuntimeException e) { }
        cb = null;
        try { BluetoothAdapter b = adapter(); if (b != null) b.cancelDiscovery(); } catch (RuntimeException e) { }
    }
}
