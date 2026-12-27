package app.bandnotes;

import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.os.SystemClock;
import java.util.List;
import org.json.JSONObject;

/** What's playing on the phone, in any app, and the band's buttons for it. */
class Tune implements MediaSessionManager.OnActiveSessionsChangedListener {
    private final Hub h;
    private MediaSessionManager m;
    private MediaController c;
    private String sent = "";
    Tune(Hub h) { this.h = h; }

    private final Runnable say = new Runnable() { @Override public void run() { now(false); } };
    private final MediaController.Callback ear = new MediaController.Callback() {
        @Override public void onPlaybackStateChanged(PlaybackState s) { pick(); soon(); }
        @Override public void onMetadataChanged(MediaMetadata d) { soon(); }
        @Override public void onAudioInfoChanged(MediaController.PlaybackInfo i) { soon(); }
        @Override public void onSessionDestroyed() { pick(); soon(); }
    };

    private void soon() { h.main.removeCallbacks(say); h.main.postDelayed(say, 350); }

    void start() {
        try {
            m = (MediaSessionManager) h.app.getSystemService("media_session");
            m.removeOnActiveSessionsChangedListener(this);
            m.addOnActiveSessionsChangedListener(this, Notes.me(h.app), h.main);
            pick();
            soon();
        } catch (RuntimeException e) { m = null; }
    }

    void stop() {
        if (m != null) try { m.removeOnActiveSessionsChangedListener(this); } catch (RuntimeException e) { }
        if (c != null) c.unregisterCallback(ear);
        m = null;
        c = null;
    }

    @Override public void onActiveSessionsChanged(List<MediaController> l) { pick(); soon(); }

    private static int state(MediaController c) { PlaybackState s = c.getPlaybackState(); return s == null ? 0 : s.getState(); }

    /** The one that's playing, else the one used last. */
    private void pick() {
        if (m == null) return;
        MediaController best = null;
        try { for (MediaController x : m.getActiveSessions(Notes.me(h.app))) { if (best == null) best = x; if (state(x) == PlaybackState.STATE_PLAYING) { best = x; break; } } } catch (RuntimeException e) { return; }
        if (c != null && best != null && c.getSessionToken().equals(best.getSessionToken())) return;
        if (c != null) c.unregisterCallback(ear);
        c = best;
        if (c != null) c.registerCallback(ear, h.main);
    }

    private AudioManager sound() { return (AudioManager) h.app.getSystemService("audio"); }
    private int volume() { AudioManager a = sound(); return Math.round(100f * a.getStreamVolume(AudioManager.STREAM_MUSIC) / Math.max(1, a.getStreamMaxVolume(AudioManager.STREAM_MUSIC))); }

    void now(boolean always) {
        try {
            JSONObject o = new JSONObject().put("vol", volume());
            MediaMetadata d = c == null ? null : c.getMetadata();
            PlaybackState s = c == null ? null : c.getPlaybackState();
            String track = d == null ? null : d.getString(MediaMetadata.METADATA_KEY_TITLE), who = d == null ? null : d.getString(MediaMetadata.METADATA_KEY_ARTIST);
            if (track == null || s == null) o.put("state", 0);
            else {
                boolean play = s.getState() == PlaybackState.STATE_PLAYING || s.getState() == PlaybackState.STATE_BUFFERING;
                long at = s.getPosition() + (play ? (long) ((SystemClock.elapsedRealtime() - s.getLastPositionUpdateTime()) * s.getPlaybackSpeed()) : 0);
                o.put("state", play ? 1 : 2).put("track", track).put("artist", who == null ? "" : who).put("dur", Math.max(0, d.getLong(MediaMetadata.METADATA_KEY_DURATION) / 1000)).put("start", (System.currentTimeMillis() - at) / 5000);
                String key = o.toString();
                o.put("pos", Math.max(0, at / 1000));
                if (!always && key.equals(sent)) return;
                sent = key;
                h.tell("music", "now", o.toString());
                return;
            }
            if (!always && o.toString().equals(sent)) return;
            sent = o.toString();
            h.tell("music", "now", sent);
        } catch (Exception e) { }
    }

    /** 0 play, 1 pause, 3 back, 4 next, 5 volume */
    void key(int k, int vol) {
        if (k == 5) {
            try { int v = volume(); sound().adjustStreamVolume(AudioManager.STREAM_MUSIC, vol > v ? AudioManager.ADJUST_RAISE : AudioManager.ADJUST_LOWER, 0); } catch (RuntimeException e) { }
            h.main.postDelayed(new Runnable() { @Override public void run() { now(true); } }, 150);
            return;
        }
        if (c == null) return;
        MediaController.TransportControls t = c.getTransportControls();
        if (k == 0) t.play(); else if (k == 1) t.pause(); else if (k == 3) t.skipToPrevious(); else if (k == 4) t.skipToNext();
    }
}
