package app.bandnotes;

/** Three box blurs in both directions, which looks like a soft lens blur, and a little more colour, like frosted glass. */
class Blur {
    static void run(int[] p, int w, int h, int r) {
        int[] t = new int[p.length];
        for (int i = 0; i < 3; i++) { pass(p, t, w, h, r); pass(t, p, h, w, r); }
        for (int i = 0; i < p.length; i++) {
            int a = p[i] >> 16 & 255, b = p[i] >> 8 & 255, c = p[i] & 255;
            float y = a * .3f + b * .59f + c * .11f;
            p[i] = 0xFF000000 | in(y + (a - y) * 1.4f) << 16 | in(y + (b - y) * 1.4f) << 8 | in(y + (c - y) * 1.4f);
        }
    }

    private static int in(float v) { return v < 0 ? 0 : v > 255 ? 255 : Math.round(v); }

    /** Blurs the rows and turns the picture on its side, so the next pass does the columns. */
    private static void pass(int[] s, int[] o, int w, int h, int r) {
        int n = 2 * r + 1;
        for (int y = 0; y < h; y++) {
            int a = 0, b = 0, c = 0, at = y * w;
            for (int i = -r; i <= r; i++) { int v = s[at + Math.max(0, Math.min(w - 1, i))]; a += v >> 16 & 255; b += v >> 8 & 255; c += v & 255; }
            for (int x = 0; x < w; x++) {
                o[x * h + y] = 0xFF000000 | (a + r) / n << 16 | (b + r) / n << 8 | (c + r) / n;
                int u = s[at + Math.min(w - 1, x + r + 1)], v = s[at + Math.max(0, x - r)];
                a += (u >> 16 & 255) - (v >> 16 & 255);
                b += (u >> 8 & 255) - (v >> 8 & 255);
                c += (u & 255) - (v & 255);
            }
        }
    }
}
