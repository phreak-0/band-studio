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

    /** Lowest, highest and average of each hour. */
    private static JSONArray hours(List<long[]> l, ZoneId z) throws Exception {
        long[][] b = new long[24][];
        for (long[] x : l) {
            int i = Instant.ofEpochSecond(x[0]).atZone(z).getHour();
            if (b[i] == null) b[i] = new long[] { x[1], x[1], 0, 0 };
            b[i][0] = Math.min(b[i][0], x[1]); b[i][1] = Math.max(b[i][1], x[1]); b[i][2] += x[1]; b[i][3]++;
        }
        JSONArray o = new JSONArray();
        for (long[] x : b) o.put(x == null ? JSONObject.NULL : new JSONArray().put(x[0]).put(x[1]).put(Math.round((double) x[2] / x[3])));
        return o;
    }

    /** One entry for each earlier day that has something. */
    static String past(android.content.Context a, int days) throws Exception {
        HealthConnectManager m = (HealthConnectManager) a.getSystemService("healthconnect");
        JSONArray out = new JSONArray();
        if (m == null) return out.toString();
        ZoneId z = ZoneId.systemDefault();
        LocalDate today = LocalDate.now();
        List<SleepSessionRecord> nights = best(read(m, SleepSessionRecord.class, today.minusDays(days + 1).atStartOfDay(z).toInstant(), today.atStartOfDay(z).toInstant()));
        for (int i = 1; i <= days; i++) {
            LocalDate d = today.minusDays(i);
            Instant from = d.atStartOfDay(z).toInstant(), to = d.plusDays(1).atStartOfDay(z).toInstant();
            JSONObject o = new JSONObject();
            long steps = 0; double metres = 0, kcal = 0;
            for (StepsRecord r : read(m, StepsRecord.class, from, to)) if (ours(r)) steps += r.getCount();
            for (DistanceRecord r : read(m, DistanceRecord.class, from, to)) if (ours(r)) metres += r.getDistance().getInMeters();
            for (ActiveCaloriesBurnedRecord r : read(m, ActiveCaloriesBurnedRecord.class, from, to)) if (ours(r)) kcal += r.getEnergy().getInCalories() / 1000;
            if (steps > 0) o.put("steps", steps);
            if (metres > 0) o.put("metres", Math.round(metres));
            if (kcal > 0) o.put("kcal", Math.round(kcal));
            List<long[]> l = new java.util.ArrayList<long[]>();
            for (HeartRateRecord r : read(m, HeartRateRecord.class, from, to)) if (ours(r)) for (HeartRateRecord.HeartRateSample s : r.getSamples()) l.add(new long[] { s.getTime().getEpochSecond(), s.getBeatsPerMinute() });
            if (!l.isEmpty()) o.put("heart", hours(l, z));
            l = new java.util.ArrayList<long[]>();
            for (OxygenSaturationRecord r : best(read(m, OxygenSaturationRecord.class, from, to))) l.add(new long[] { r.getTime().getEpochSecond(), Math.round(r.getPercentage().getValue()) });
            if (!l.isEmpty()) o.put("spo2", hours(l, z));
            JSONArray n = new JSONArray();
            for (SleepSessionRecord r : nights) if (r.getEndTime().atZone(z).toLocalDate().equals(d)) n.put(night(r));
            if (n.length() > 0) o.put("sleep", n);
            if (o.length() > 0) out.put(o.put("day", d.toString()));
        }
        return out.toString();
    }

    private static JSONObject night(SleepSessionRecord r) throws Exception {
        JSONArray st = new JSONArray();
        for (SleepSessionRecord.Stage s : r.getStages()) st.put(new JSONArray().put(s.getStartTime().getEpochSecond()).put(s.getEndTime().getEpochSecond()).put(s.getType()));
        return new JSONObject().put("start", r.getStartTime().getEpochSecond()).put("end", r.getEndTime().getEpochSecond()).put("stages", st);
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
        for (SleepSessionRecord r : best(read(m, SleepSessionRecord.class, back, now))) z.put(night(r));
        o.put("sleep", z);
        return o.toString();
    }
}
