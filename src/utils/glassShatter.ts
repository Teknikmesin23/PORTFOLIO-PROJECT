export type Pt = [number, number];

/** Deterministic pseudo-random numbers, so a crack pattern can be tested. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

/** Clip a polygon to the rectangle [0,w]×[0,h] (Sutherland–Hodgman). */
export function clipRect(poly: Pt[], w: number, h: number): Pt[] {
  const edges: [(p: Pt) => boolean, (a: Pt, b: Pt) => Pt][] = [
    [
      (p) => p[0] >= 0,
      (a, b) => {
        const t = (0 - a[0]) / (b[0] - a[0]);
        return [0, a[1] + t * (b[1] - a[1])];
      },
    ],
    [
      (p) => p[0] <= w,
      (a, b) => {
        const t = (w - a[0]) / (b[0] - a[0]);
        return [w, a[1] + t * (b[1] - a[1])];
      },
    ],
    [
      (p) => p[1] >= 0,
      (a, b) => {
        const t = (0 - a[1]) / (b[1] - a[1]);
        return [a[0] + t * (b[0] - a[0]), 0];
      },
    ],
    [
      (p) => p[1] <= h,
      (a, b) => {
        const t = (h - a[1]) / (b[1] - a[1]);
        return [a[0] + t * (b[0] - a[0]), h];
      },
    ],
  ];
  let out = poly;
  for (const [inside, cut] of edges) {
    const src = out;
    out = [];
    for (let i = 0; i < src.length; i++) {
      const a = src[i];
      const b = src[(i + 1) % src.length];
      const ia = inside(a);
      const ib = inside(b);
      if (ia) out.push(a);
      if (ia !== ib) out.push(cut(a, b));
    }
    if (!out.length) break;
  }
  return out;
}

/** Shoelace area of a polygon. */
export function area(poly: Pt[]): number {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(s) / 2;
}

/** Shards of a w×h pane struck at (cx, cy): rings around the impact cut by jittered spokes,
 * small near the impact and large at the edges, clipped to the pane. They tile the pane. */
export function shatter(w: number, h: number, cx: number, cy: number, seed = 7): Pt[][] {
  const r = rng(seed);
  const spokes = 14;
  const reach = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) * 1.05;
  const rings = [0, 0.045, 0.1, 0.17, 0.26, 0.37, 0.5, 0.67, 1].map((k) => k * reach);
  const base = r() * Math.PI * 2;
  const ang = rings.map(() =>
    Array.from({ length: spokes }, (_, i) => base + ((i + 0.5 * (r() - 0.5)) / spokes) * Math.PI * 2),
  );
  const at = (ri: number, si: number): Pt => {
    const a = ang[ri][si];
    const last = ri === rings.length - 1;
    const rad = last
      ? (rings[ri] / Math.cos(Math.PI / spokes)) * 1.15
      : rings[ri] * (ri === 0 ? 0 : 0.88 + r() * 0.24);
    return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
  };
  const pts = rings.map((_, ri) => {
    const row = Array.from({ length: spokes }, (_, si) => at(ri, si));
    row.push(row[0]);
    return row;
  });
  const shards: Pt[][] = [];
  for (let ri = 0; ri < rings.length - 1; ri++) {
    for (let si = 0; si < spokes; si++) {
      const poly =
        ri === 0
          ? [pts[0][0], pts[1][si], pts[1][si + 1]]
          : [pts[ri][si], pts[ri + 1][si], pts[ri + 1][si + 1], pts[ri][si + 1]];
      const c = clipRect(poly, w, h);
      if (c.length >= 3 && area(c) > 1e-5) shards.push(c);
    }
  }
  return shards;
}

/** Timeline of one strike, t seconds after the click. */
export function strike(t: number) {
  const crack = t < 0 ? 0 : Math.min(1, t / 0.32);
  const burst = t < 0.42 ? 0 : Math.min(1, (t - 0.42) / 1.8);
  const reform = t < 1.95 ? 0 : Math.min(1, (t - 1.95) / 0.55);
  return { crack, burst, reform, done: t >= 2.5 };
}
