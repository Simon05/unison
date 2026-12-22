// Chart helpers for this piece: tidy axis steps, smooth lines that never overshoot, and resampling for morphs.

/** Round axis steps (1, 2, 2.5, 5 × 10ⁿ) that cover min to max in about `count` steps. Always includes 0. */
export function ticks(min: number, max: number, count = 4) {
  const lo = Math.min(0, min), hi = Math.max(0, max);
  const raw = (hi - lo || 1) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const start = Math.floor(lo / step) * step, end = Math.ceil(hi / step) * step;
  const out: number[] = [];
  for (let v = start; v <= end + step / 2; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}

/**
 * A smooth curve through the points that keeps their order: it never dips below a low point or above a high one
 * (monotone cubic). Returns the value at any position between 0 and points.length - 1.
 */
export function monotone(ys: number[]) {
  const n = ys.length;
  if (n < 2) return (_t: number) => ys[0] ?? 0;
  const d = ys.slice(1).map((y, i) => y - ys[i]);
  const m = ys.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return (t: number) => {
    const i = Math.max(0, Math.min(n - 2, Math.floor(t)));
    const u = t - i, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * m[i] + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * m[i + 1];
  };
}

/**
 * The series as `n` evenly spaced samples along a smooth curve, so two series of different lengths can morph into
 * each other. Gaps (null) stay gaps: a sample is null when the nearest real point is.
 */
export function resample(ys: (number | null)[], n: number) {
  const filled = ys.map((y, i) => y ?? nearest(ys, i));
  const f = monotone(filled as number[]);
  return Array.from({ length: n }, (_, k) => {
    const t = (k / (n - 1)) * (ys.length - 1);
    return ys[Math.round(t)] == null ? null : f(t);
  });
}
function nearest(ys: (number | null)[], i: number) {
  for (let r = 1; r < ys.length; r++) {
    if (ys[i - r] != null) return ys[i - r]!;
    if (ys[i + r] != null) return ys[i + r]!;
  }
  return 0;
}

/** Runs of consecutive non-null indexes, so a line breaks where data is missing instead of dropping to zero. */
export function runs(ys: (number | null)[]) {
  const out: number[][] = [];
  ys.forEach((y, i) => {
    if (y == null) return;
    if (i === 0 || ys[i - 1] == null) out.push([]);
    out.at(-1)!.push(i);
  });
  return out;
}
