package app.bandnotes;

import android.health.connect.HealthConnectManager;
import android.health.connect.ReadRecordsRequestUsingFilters;
import android.health.connect.ReadRecordsResponse;
import android.health.connect.TimeInstantRangeFilter;
import android.health.connect.datatypes.ActiveCaloriesBurnedRecord;
import android.health.connect.datatypes.DistanceRecord;
import android.health.connect.datatypes.HeartRateRecord;
import android.health.connect.datatypes.OxygenSaturationRecord;
import android.health.connect.datatypes.Record;
import android.health.connect.datatypes.SleepSessionRecord;
import android.health.connect.datatypes.StepsRecord;
import android.os.OutcomeReceiver;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executor;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONObject;

/** What Mi Fitness has shared with Android's Health Connect. Only used on Android 14 and later. */
class Health {
    static final String[] ASK = { "android.permission.health.READ_STEPS", "android.permission.health.READ_SLEEP", "android.permission.health.READ_HEART_RATE",
        "android.permission.health.READ_OXYGEN_SATURATION", "android.permission.health.READ_DISTANCE", "android.permission.health.READ_ACTIVE_CALORIES_BURNED" };

    private static final Executor HERE = new Executor() { @Override public void execute(Runnable r) { r.run(); } };

    private static <T extends Record> List<T> read(HealthConnectManager m, Class<T> kind, Instant from, Instant to) {
        final Object[] got = new Object[1];
        final CountDownLatch done = new CountDownLatch(1);
        try {
            m.readRecords(new ReadRecordsRequestUsingFilters.Builder<T>(kind).setTimeRangeFilter(new TimeInstantRangeFilter.Builder().setStartTime(from).setEndTime(to).build()).setPageSize(5000).build(), HERE,
                new OutcomeReceiver<ReadRecordsResponse<T>, android.health.connect.HealthConnectException>() {
                    @Override public void onResult(ReadRecordsResponse<T> r) { got[0] = r.getRecords(); done.countDown(); }
                    @Override public void onError(android.health.connect.HealthConnectException e) { done.countDown(); }
                });
            done.await(12, TimeUnit.SECONDS);
        } catch (Exception e) { }
        @SuppressWarnings("unchecked") List<T> l = (List<T>) got[0];
        return l == null ? java.util.Collections.<T>emptyList() : l;
    }

    private static boolean ours(Record r) {
        String p = r.getMetadata().getDataOrigin().getPackageName();
        return p != null && (p.contains("xiaomi") || p.contains("mifitness") || p.contains("mi.health"));
    }

    /** Mi Fitness's own records when there are any, otherwise what another app has shared. */
    private static <T extends Record> List<T> best(List<T> l) {
        List<T> o = new java.util.ArrayList<T>();
        for (T r : l) if (ours(r)) o.add(r);
        return o.isEmpty() ? l : o;
    }

    static String all(android.content.Context a) throws Exception {
        HealthConnectManager m = (HealthConnectManager) a.getSystemService("healthconnect");
        JSONObject o = new JSONObject();
        if (m == null) return o.toString();
        Instant now = Instant.now(), day = LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant(), back = day.minusSeconds(43200);
        long steps = 0; double metres = 0, kcal = 0; int n = 0;
        for (StepsRecord r : read(m, StepsRecord.class, day, now)) if (ours(r)) { steps += r.getCount(); n++; }
        if (n > 0) o.put("steps", steps);
        n = 0;
        for (DistanceRecord r : read(m, DistanceRecord.class, day, now)) if (ours(r)) { metres += r.getDistance().getInMeters(); n++; }
        if (n > 0) o.put("metres", Math.round(metres));
        n = 0;
        for (ActiveCaloriesBurnedRecord r : read(m, ActiveCaloriesBurnedRecord.class, day, now)) if (ours(r)) { kcal += r.getEnergy().getInCalories() / 1000; n++; }
        if (n > 0) o.put("kcal", Math.round(kcal));
        JSONArray h = new JSONArray();
        for (HeartRateRecord r : read(m, HeartRateRecord.class, day, now)) if (ours(r)) for (HeartRateRecord.HeartRateSample s : r.getSamples()) h.put(new JSONArray().put(s.getTime().getEpochSecond()).put(s.getBeatsPerMinute()));
        o.put("heart", h);
        JSONArray x = new JSONArray();
        for (OxygenSaturationRecord r : best(read(m, OxygenSaturationRecord.class, day, now))) x.put(new JSONArray().put(r.getTime().getEpochSecond()).put(Math.round(r.getPercentage().getValue())));
        o.put("spo2", x);
        JSONArray z = new JSONArray();
        for (SleepSessionRecord r : best(read(m, SleepSessionRecord.class, back, now))) {
            JSONArray st = new JSONArray();
            for (SleepSessionRecord.Stage s : r.getStages()) st.put(new JSONArray().put(s.getStartTime().getEpochSecond()).put(s.getEndTime().getEpochSecond()).put(s.getType()));
            z.put(new JSONObject().put("start", r.getStartTime().getEpochSecond()).put("end", r.getEndTime().getEpochSecond()).put("stages", st));
        }
        o.put("sleep", z);
        return o.toString();
    }
}
