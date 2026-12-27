package app.bandnotes;

import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothGatt;
import android.bluetooth.BluetoothGattCallback;
import android.bluetooth.BluetoothGattCharacteristic;
import android.bluetooth.BluetoothGattDescriptor;
import android.bluetooth.BluetoothGattService;
import android.bluetooth.BluetoothProfile;
import android.util.Base64;
import java.util.ArrayDeque;
import java.util.UUID;

/** The low-energy line, used by the small bands and Active watches. One step at a time, as Android wants it. */
@SuppressWarnings({ "MissingPermission", "deprecation" })
class Ble extends BluetoothGattCallback {
    private static final String TAIL = "-0000-1000-8000-00805f9b34fb";
    private static final UUID SERVICE = UUID.fromString("0000fe95" + TAIL), CONFIG = UUID.fromString("00002902" + TAIL);
    private final Hub a;
    private final ArrayDeque<Object[]> todo = new ArrayDeque<Object[]>(); // { characteristic, bytes } or { descriptor }
    private BluetoothGatt gatt;
    private boolean busy, open, dead, asked;
    private int mtu = 23, tries, stuck;
    private BluetoothDevice device;
    private final boolean zepp;
    Ble(Hub a, boolean zepp) { this.a = a; this.zepp = zepp; }

    synchronized void open(BluetoothDevice d) {
        if (dead) return;
        device = d;
        a.hold(true);
        gatt = d.connectGatt(a.app, false, this, BluetoothDevice.TRANSPORT_LE);
    }

    /** Android often drops the first try for no reason (status 133); a fresh one usually works. */
    private boolean oncemore() {
        if (dead || open || ++tries > 2) return false;
        gatt.close();
        todo.clear();
        busy = asked = false;
        mtu = 23;
        a.main.postDelayed(new Runnable() { @Override public void run() { open(device); } }, 700 * tries);
        return true;
    }

    @Override public synchronized void onConnectionStateChange(BluetoothGatt g, int status, int state) {
        if (g != gatt && gatt != null && tries > 0) return;
        if (state == BluetoothProfile.STATE_CONNECTED) { if (!g.requestMtu(512)) find(g); }
        else if (state == BluetoothProfile.STATE_DISCONNECTED && !oncemore()) end("disconnected " + status);
    }

    @Override public synchronized void onMtuChanged(BluetoothGatt g, int m, int status) { if (status == 0) mtu = m; find(g); }

    private void find(BluetoothGatt g) { if (!asked) { asked = true; g.discoverServices(); } }

    // Amazfit watches spread theirs over a few services, and use longer names
    private static final String LONG = "-0000-3512-2118-0009af100700";
    private BluetoothGattCharacteristic get(String id) {
        if (zepp) {
            UUID u = id.equals("2b") || id.equals("37") ? UUID.fromString("00002a" + id + TAIL) : UUID.fromString((id.startsWith("3") ? "000015" : "000000") + id + LONG);
            for (BluetoothGattService s : gatt.getServices()) { BluetoothGattCharacteristic c = s.getCharacteristic(u); if (c != null) return c; }
            return null;
        }
        BluetoothGattService s = gatt.getService(SERVICE);
        return s == null ? null : s.getCharacteristic(UUID.fromString("000000" + id + TAIL));
    }

    @Override public synchronized void onServicesDiscovered(BluetoothGatt g, int status) {
        if (zepp) {
            if (get("16") == null || get("17") == null) { end("no service"); return; }
            for (String id : new String[] { "17", "31", "04", "05", "37" }) listen(g, get(id));
            todo.add(new Object[] { "zepp" });
            next();
            return;
        }
        boolean two = get("5e") != null && get("5f") != null;
        if (!two && (get("51") == null || get("52") == null)) { end("no service"); return; }
        for (String id : two ? new String[] { "5e" } : new String[] { "52", "51", "53", "55" }) {
            listen(g, get(id));
        }
        todo.add(new Object[] { two ? "ble2" : "ble1" });
        next();
    }

    private void listen(BluetoothGatt g, BluetoothGattCharacteristic c) {
        if (c == null) return;
        g.setCharacteristicNotification(c, true);
        BluetoothGattDescriptor d = c.getDescriptor(CONFIG);
        if (d != null) todo.add(new Object[] { d });
    }

    private void next() {
        if (busy || dead) return;
        Object[] t = todo.poll();
        if (t == null) return;
        if (t[0] instanceof String) { open = true; a.hold(false); a.tell("link", "open", t[0] + ":" + Math.max(20, mtu - 3)); next(); return; }
        busy = true;
        boolean ok;
        if (t[0] instanceof BluetoothGattDescriptor) {
            BluetoothGattDescriptor d = (BluetoothGattDescriptor) t[0];
            d.setValue(BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE);
            ok = gatt.writeDescriptor(d);
        } else {
            BluetoothGattCharacteristic c = (BluetoothGattCharacteristic) t[0];
            c.setWriteType((c.getProperties() & BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE) != 0 ? BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE : BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT);
            c.setValue((byte[]) t[1]);
            ok = gatt.writeCharacteristic(c);
        }
        if (ok) { stuck = 0; return; }
        if (++stuck > 8) { end("write failed"); return; }
        todo.addFirst(t); // Android was still busy; a moment later it takes it
        a.main.postDelayed(new Runnable() { @Override public void run() { synchronized (Ble.this) { busy = false; next(); } } }, 60);
    }

    @Override public synchronized void onDescriptorWrite(BluetoothGatt g, BluetoothGattDescriptor d, int status) { busy = false; next(); }
    @Override public synchronized void onCharacteristicWrite(BluetoothGatt g, BluetoothGattCharacteristic c, int status) { busy = false; next(); }

    @Override public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c) {
        String id = c.getUuid().toString().substring(6, 8);
        a.tell("link", id.equals("5e") ? "data" : "data" + id, Base64.encodeToString(c.getValue(), 2));
    }

    synchronized void send(String id, byte[] d) {
        if (dead || gatt == null) return;
        BluetoothGattCharacteristic c = get(id.isEmpty() ? "5f" : id);
        if (c == null) return;
        int max = Math.max(20, mtu - 3);
        for (int i = 0; i < d.length; i += max) todo.add(new Object[] { c, java.util.Arrays.copyOfRange(d, i, Math.min(d.length, i + max)) });
        next();
    }

    private void end(String why) {
        if (dead) return;
        close();
        a.tell("link", "closed", why);
    }

    synchronized void close() {
        dead = true;
        a.hold(false);
        todo.clear();
        if (gatt != null) { gatt.disconnect(); gatt.close(); }
    }
}
