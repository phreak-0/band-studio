package com.xiaomi.fitness.baseui.common;

import android.os.Bundle;
import android.os.Parcel;
import android.os.Parcelable;

/** Same name and parcel layout as Mi Fitness 3.52.0i, so it can read which page to show. */
public class FragmentParams implements Parcelable {
    private final String page;
    public FragmentParams(String page) { this.page = page; }
    @Override public int describeContents() { return 0; }
    @Override public void writeToParcel(Parcel p, int flags) {
        p.writeByte((byte) 1); // can go back
        p.writeBundle(new Bundle());
        p.writeString(page);
        p.writeByte((byte) 0); // not resizable
    }
    public static final Parcelable.Creator<FragmentParams> CREATOR = new Parcelable.Creator<FragmentParams>() {
        @Override public FragmentParams createFromParcel(Parcel p) { return new FragmentParams(""); }
        @Override public FragmentParams[] newArray(int n) { return new FragmentParams[n]; }
    };
}
