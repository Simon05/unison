// One-off generator for tokens/core/primitives.tokens.json.
// Re-run only when adding a hue family. Output is committed and reviewed like any token file.
import { writeFileSync } from 'node:fs';

const steps = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
const L = [0.985, 0.962, 0.918, 0.862, 0.774, 0.64, 0.555, 0.48, 0.418, 0.338, 0.262];
// 950 is only used as a tint behind text in dark mode, so it stays calmer than the curve would give.
const chromaCurve = [0.08, 0.16, 0.34, 0.55, 0.82, 1, 0.98, 0.9, 0.78, 0.62, 0.36];

// name: [hue, peak chroma]
const hues = {
  neutral: [255, 0.012],   // cool-neutral grey, never pure black
  sand:    [75, 0.045],    // warm neutral, used for marketing surfaces and chart colour 6
  blue:    [252, 0.15],    // default core accent and info
  green:   [155, 0.13],
  amber:   [70, 0.14],
  // Hue 25 is where every mainstream error red sits (Radix 25.2, Carbon 25.9, Primer 24.5,
  // Fluent 25.8, Tailwind 27.3). Below ~20 is rose and ruby, and reads pink. Peak chroma was
  // 0.17, the palest of that group; 0.2 puts step 600 on #CD2C32, next to Radix red-11.
  red:     [25, 0.2],
  teal:    [195, 0.1],
  violet:  [295, 0.13],
  orange:  [45, 0.16],
};

// Dark mode has its own neutral ramp, because dark surfaces need small, even lightness steps where the neutral ramp is
// coarse (0.26, 0.34, 0.42), and more chroma than neutral to read as tinted at all at this depth. Hue 260 sits next to
// Core blue (252); a kit with another accent can override color.ink.*.
// step: [lightness, chroma]
const INK_HUE = 260;
const ink = {
  50: [0.95, 0.005], 200: [0.82, 0.013], 300: [0.725, 0.018], 400: [0.6, 0.022], 500: [0.5, 0.02], // text and strong lines
  600: [0.37, 0.02], 700: [0.318, 0.018],                                                          // lines
  750: [0.285, 0.017], 800: [0.262, 0.016], 850: [0.24, 0.015], 900: [0.205, 0.013], 950: [0.175, 0.011], // surfaces
};

const r = (n, d = 3) => Number(n.toFixed(d));

// sRGB holds very different amounts of chroma at different hues: at L 0.555 red reaches 0.226
// but amber only 0.121. Asking for more than the gamut holds does not fail loudly -- the browser
// silently clamps it, so the token lies and the ramp flattens at the ends. Before this cap,
// amber clipped on 7 of its 11 steps (including amber.800, the warning text) and blue on 5
// (including blue.50 and blue.200, the info background and border). Capping every family at the
// same share of its own headroom is what makes the palettes read as one set: a single chroma
// number cannot mean the same thing across hues.
const GAMUT_SHARE = 0.95;
function oklchToLinearSrgb(Lv, Cv, Hv) {
  const h = (Hv * Math.PI) / 180, a = Cv * Math.cos(h), b = Cv * Math.sin(h);
  const l = (Lv + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (Lv - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (Lv - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
          -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
          -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
const inGamut = (Lv, Cv, Hv) => oklchToLinearSrgb(Lv, Cv, Hv).every(x => x >= -0.0005 && x <= 1.0005);
function maxChroma(Lv, Hv) {
  let lo = 0, hi = 0.45;
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (inGamut(Lv, mid, Hv)) lo = mid; else hi = mid; }
  return lo;
}

const out = { $description: 'Raw palettes. Components never use these directly; only Theme aliases do.', color: {} };
for (const [name, [h, c]] of Object.entries(hues)) {
  out.color[name] = { $type: 'color' };
  steps.forEach((s, i) => {
    const wanted = c * chromaCurve[i];
    const chroma = Math.min(wanted, GAMUT_SHARE * maxChroma(L[i], h));
    out.color[name][s] = { $value: { colorSpace: 'oklch', components: [r(L[i]), r(chroma, 4), h] } };
  });
}
out.color.ink = { $type: 'color' };
for (const [s, [l, c]] of Object.entries(ink)) out.color.ink[s] = { $value: { colorSpace: 'oklch', components: [l, c, INK_HUE] } };
out.color.white = { $type: 'color', $value: { colorSpace: 'oklch', components: [1, 0, 0] } };
out.color.black = { $type: 'color', $value: { colorSpace: 'oklch', components: [0.16, 0.01, 255] } };
writeFileSync(new URL('../tokens/core/primitives.tokens.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log('primitives written');
