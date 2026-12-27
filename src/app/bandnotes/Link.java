package app.bandnotes;

import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothSocket;
import android.util.Base64;
import java.io.InputStream;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONObject;

/** The raw Bluetooth line to a paired band. What the bytes mean is up to the page. */
@SuppressWarnings("MissingPermission")
class Link {
    private static final UUID SERIAL = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");
    private final Hub a;
    private volatile BluetoothSocket socket;
    private volatile int turn;
    private ExecutorService out;
    private CountDownLatch shut = new CountDownLatch(0); // open again only once the last line is really gone
    Link(Hub a) { this.a = a; }

    private BluetoothAdapter adapter() {
        BluetoothManager m = (BluetoothManager) a.app.getSystemService("bluetooth");
        return m == null ? null : m.getAdapter();
    }

    boolean on() { BluetoothAdapter b = adapter(); return b != null && b.isEnabled(); }

    /** Watches and bands this phone is already paired with. */
    String bands() {
        JSONArray l = new JSONArray();
        try {
            BluetoothAdapter b = adapter();
            Set<BluetoothDevice> s = b == null ? null : b.getBondedDevices();
            if (s != null) for (BluetoothDevice d : s) {
                String n = d.getName();
                if (n == null || !n.matches("(?i).*(xiaomi|redmi|mi|poco) ?.*(band|watch|color).*|.*(amazfit|zepp).*")) continue;
                boolean c = false;
                try { c = Boolean.TRUE.equals(BluetoothDevice.class.getMethod("isConnected").invoke(d)); } catch (Exception e) { }
                l.put(new JSONObject().put("name", n).put("mac", d.getAddress()).put("connected", c));
            }
        } catch (Exception e) { }
        return l.toString();
    }

    /** How things stand between the phone and one band: paired, and connected by any app. */
    String bond(String mac) {
        JSONObject o = new JSONObject();
        try {
            BluetoothDevice d = adapter().getRemoteDevice(mac);
            o.put("paired", d.getBondState() == BluetoothDevice.BOND_BONDED);
            o.put("linked", Boolean.TRUE.equals(BluetoothDevice.class.getMethod("isConnected").invoke(d)));
        } catch (Exception e) { }
        return o.toString();
    }

    /** Asks Android to pair with a band it has forgotten. The person confirms it on the phone and the band. */
    boolean pair(String mac) {
        try { BluetoothDevice d = adapter().getRemoteDevice(mac); return d.getBondState() != BluetoothDevice.BOND_NONE || d.createBond(); } catch (Exception e) { return false; }
    }

    void unpair(String mac) {
        try {
            BluetoothDevice d = adapter().getRemoteDevice(mac);
            if (d.getBondState() != BluetoothDevice.BOND_NONE) BluetoothDevice.class.getMethod("removeBond").invoke(d);
        } catch (Exception e) { }
    }

    private volatile Ble ble;

    /** mode: "spp" for classic Bluetooth, "ble" for low energy. */
    synchronized void open(final String mac, String mode) {
        close();
        final int me = ++turn;
        final CountDownLatch old = shut;
        if (!mode.equals("spp")) {
            try { ble = new Ble(a, mode.equals("zepp")); ble.open(adapter().getRemoteDevice(mac)); } catch (RuntimeException e) { ble = null; a.tell("link", "closed", String.valueOf(e.getMessage())); }
            return;
        }
        out = Executors.newSingleThreadExecutor();
        new Thread(new Runnable() {
            @Override public void run() {
                String why = "";
                BluetoothSocket s = null;
                try {
                    a.hold(true);
                    if (old.getCount() > 0) { old.await(2, TimeUnit.SECONDS); Thread.sleep(300); }
                    BluetoothAdapter b = adapter();
                    BluetoothDevice d = b.getRemoteDevice(mac);
                    boolean paired = d.getBondState() == BluetoothDevice.BOND_BONDED;
                    long from = System.currentTimeMillis();
                    for (int i = 0; ; i++) { // the first try often fails on a band that was asleep
                        try { b.cancelDiscovery(); } catch (SecurityException e) { }
                        s = i == 1 ? d.createInsecureRfcommSocketToServiceRecord(SERIAL) : d.createRfcommSocketToServiceRecord(SERIAL);
                        synchronized (Link.this) { if (me != turn) { s.close(); return; } socket = s; }
                        try { s.connect(); break; }
                        catch (java.io.IOException e) {
                            try { s.close(); } catch (Exception x) { }
                            if (me != turn) return;
                            if (!paired || i == 2 || !b.isEnabled() || System.currentTimeMillis() - from > 15000) throw e;
                            if (i == 0) try { d.fetchUuidsWithSdp(); Thread.sleep(900); } catch (RuntimeException x) { } // Android can hold on to an old idea of where the band listens
                            Thread.sleep(500 + 700 * i);
                        }
                    }
                    if (me != turn) { s.close(); return; }
                    a.hold(false);
                    a.tell("link", "open", "spp:0");
                    InputStream in = s.getInputStream();
                    byte[] r = new byte[8192];
                    int n;
                    while ((n = in.read(r)) > 0) if (me == turn) a.tell("link", "data", Base64.encodeToString(r, 0, n, 2));
                } catch (Exception e) {
                    why = String.valueOf(e.getMessage());
                } finally { a.hold(false); }
                try { if (s != null) s.close(); } catch (Exception e) { }
                if (me == turn) a.tell("link", "closed", why);
            }
        }).start();
    }

    synchronized void send(String base64, String to) {
        final byte[] d = Base64.decode(base64, 0);
        if (ble != null) { ble.send(to, d); return; }
        final BluetoothSocket s = socket;
        if (s == null || out == null) return;
        out.execute(new Runnable() {
            @Override public void run() {
                try { s.getOutputStream().write(d); s.getOutputStream().flush(); }
                catch (Exception e) { try { s.close(); } catch (Exception x) { } }
            }
        });
    }

    synchronized void close() {
        turn++;
        if (ble != null) { ble.close(); ble = null; }
        final BluetoothSocket s = socket;
        final ExecutorService o = out;
        socket = null;
        out = null;
        if (s == null) { if (o != null) o.shutdown(); return; }
        final CountDownLatch l = shut = new CountDownLatch(1);
        o.execute(new Runnable() { // after anything still waiting to be sent
            @Override public void run() { try { s.close(); } catch (Exception e) { } l.countDown(); }
        });
        o.shutdown();
        new Thread(new Runnable() { // but a send that hangs must not keep the band busy
            @Override public void run() {
                try { if (l.await(1200, TimeUnit.MILLISECONDS)) return; } catch (InterruptedException e) { }
                try { s.close(); } catch (Exception e) { }
                l.countDown();
            }
        }).start();
    }
}
