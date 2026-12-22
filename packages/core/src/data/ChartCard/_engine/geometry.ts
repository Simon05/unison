// Shared geometry for the ChartCard charts: tidy axis steps, pill bars and smooth lines that never overshoot.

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

export type Ends = "pill" | "top" | "square";

/**
 * A bar as a path. `pill` rounds both ends (a bar shorter than its width becomes a short capsule, never a dot that
 * looks like a value), `top` rounds only the free end, `square` is flat. Works for vertical and horizontal bars.
 */
export function barPath(x: number, y: number, w: number, h: number, ends: Ends, horizontal = false, freeAtStart = false) {
  if (w <= 0.5 || h <= 0.5) return "";
  const thick = horizontal ? h : w;
  const long = horizontal ? w : h;
  const r = ends === "square" ? 0 : Math.min(thick / 2, long / 2);
  if (r === 0) return `M${x} ${y}h${w}v${h}h${-w}Z`;
  if (ends === "pill") return roundRect(x, y, w, h, r, r, r, r);
  // Only the free end is round: the top of an upward bar, the end of a sideways bar.
  if (!horizontal) return freeAtStart ? roundRect(x, y, w, h, 0, 0, r, r) : roundRect(x, y, w, h, r, r, 0, 0);
  return freeAtStart ? roundRect(x, y, w, h, r, 0, 0, r) : roundRect(x, y, w, h, 0, r, r, 0);
}

/** Rectangle with its own radius per corner: top-left, top-right, bottom-right, bottom-left. */
function roundRect(x: number, y: number, w: number, h: number, tl: number, tr: number, br: number, bl: number) {
  return `M${x + tl} ${y}H${x + w - tr}${tr ? `A${tr} ${tr} 0 0 1 ${x + w} ${y + tr}` : ""}V${y + h - br}${br ? `A${br} ${br} 0 0 1 ${x + w - br} ${y + h}` : ""}H${x + bl}${bl ? `A${bl} ${bl} 0 0 1 ${x} ${y + h - bl}` : ""}V${y + tl}${tl ? `A${tl} ${tl} 0 0 1 ${x + tl} ${y}` : ""}Z`;
}

/**
 * A smooth path through the points that never overshoots a high or a low (monotone cubic, Fritsch–Carlson).
 * Points must be in order along x.
 */
export function smoothPath(pts: [number, number][]) {
  const n = pts.length;
  if (n === 0) return "";
  if (n === 1) return `M${pts[0][0]} ${pts[0][1]}`;
  const dx = pts.slice(1).map((p, i) => p[0] - pts[i][0]);
  const d = pts.slice(1).map((p, i) => (p[1] - pts[i][1]) / (dx[i] || 1));
  const m = pts.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  let out = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    out += `C${pts[i][0] + h} ${pts[i][1] + m[i] * h} ${pts[i + 1][0] - h} ${pts[i + 1][1] - m[i + 1] * h} ${pts[i + 1][0]} ${pts[i + 1][1]}`;
  }
  return out;
}
