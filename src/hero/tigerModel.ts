/* ═══════════════════════════════════════════════════════════════
   TIGER MODEL — a sharp, flat, cut-paper tiger mask.

   Designed in 2D (u, v ∈ [-1, 1], v points down) as hard-edged
   polygons: a faceted head with spiked cheeks, knife-point ears,
   narrow slanted eyes under heavy brows, a yellow nose bridge, a
   magenta nose and a bone jaw. Stripes / eye rims / mouth are INK:
   they are rendered as *gaps* in the glyph field, so the dark page
   shows through like an unprinted cut.

   Everything is pure; the renderer samples it once at startup.
   ═══════════════════════════════════════════════════════════════ */

export const NONE = 0;
export const FUR = 1; // ember
export const BONE = 2; // jaw
export const INK = 3; // cut — no glyph
export const EYE = 4; // eye; iris + slit pupil resolved per frame (they track the cursor)
export const NOSE = 5; // magenta
export const BRIDGE = 6; // yellow nose bridge
export const EAR_IN = 7; // inner ear
export const WHISKER = 8; // thin bone lines outside the head

type Pt = [number, number];

const mirror = (pts: Pt[]): Pt[] => [
  ...pts,
  ...pts
    .slice()
    .reverse()
    .map(([u, v]) => [-u, v] as Pt),
];

function inPoly(u: number, v: number, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > v !== yj > v && u < ((xj - xi) * (v - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/* distance from p to segment ab, plus the 0..1 position along it */
function seg(u: number, v: number, a: Pt, b: Pt): [d: number, t: number] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((u - a[0]) * dx + (v - a[1]) * dy) / (dx * dx + dy * dy)));
  return [Math.hypot(u - (a[0] + t * dx), v - (a[1] + t * dy)), t];
}

// faceted head, right half top → bottom; long knife spikes at the cheeks
const HEAD = mirror([
  [0.12, -0.66],
  [0.5, -0.56],
  [0.7, -0.36],
  [0.78, -0.08],
  [1.1, 0.06],
  [0.8, 0.18],
  [1.04, 0.36],
  [0.72, 0.44],
  [0.86, 0.62],
  [0.46, 0.68],
  [0.2, 0.86],
  [0.0, 0.94],
]);
// tall knife ears, leaning out
const EAR: Pt[] = [
  [0.16, -0.62],
  [0.78, -1.2],
  [0.72, -0.36],
];
const EAR_INNER: Pt[] = [
  [0.4, -0.6],
  [0.74, -1.02],
  [0.66, -0.52],
];
const NOSE_POLY: Pt[] = [
  [-0.2, 0.17],
  [0.2, 0.17],
  [0.0, 0.42],
];

/* sharp triangle wave, 0..1 */
const tri = (x: number) => 1 - Math.abs((((x % 2) + 2) % 2) - 1);

// ink wedges cut in from the edges (right side; mirrored)
const WEDGES: Pt[][] = [
  [
    [0.74, -0.4],
    [0.8, -0.26],
    [0.5, -0.38],
  ],
  [
    [0.98, 0.05],
    [0.98, 0.15],
    [0.46, 0.06],
  ],
  [
    [0.94, 0.3],
    [0.92, 0.42],
    [0.46, 0.3],
  ],
  [
    [0.8, 0.52],
    [0.74, 0.62],
    [0.44, 0.5],
  ],
];

// eyes: narrow, slanted, outer corner high
export const EYE_IN: Pt = [0.12, -0.09];
export const EYE_OUT: Pt = [0.6, -0.3];
export const EYE_C: Pt = [(EYE_IN[0] + EYE_OUT[0]) / 2, (EYE_IN[1] + EYE_OUT[1]) / 2];
export const IRIS_R = 0.075;
const EYE_LEN = Math.hypot(EYE_OUT[0] - EYE_IN[0], EYE_OUT[1] - EYE_IN[1]);
const EYE_AX = [(EYE_OUT[0] - EYE_IN[0]) / EYE_LEN, (EYE_OUT[1] - EYE_IN[1]) / EYE_LEN];

/* signed eye-space coords: t along the eye 0..1, n across (negative = above) */
function eyeSpace(au: number, v: number): [t: number, n: number] {
  const du = au - EYE_IN[0];
  const dv = v - EYE_IN[1];
  const t = (du * EYE_AX[0] + dv * EYE_AX[1]) / EYE_LEN;
  const n = -du * EYE_AX[1] + dv * EYE_AX[0];
  return [t, n];
}
const lidHalf = (t: number, above: boolean) =>
  t <= 0 || t >= 1 ? 0 : (above ? 0.065 : 0.09) * Math.pow(Math.sin(Math.PI * t), 0.7);

/* whiskers: one zigzag bolt, one curl, one jagged drop — polylines */
function spiral(c: Pt, r0: number, a0: number, turns: number, start: Pt): Pt[] {
  const pts: Pt[] = [start];
  const n = 28;
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const a = a0 + k * turns * Math.PI * 2;
    const r = r0 * (1 - 0.8 * k);
    pts.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]);
  }
  return pts;
}
/* mirror a polyline vertically about the line v = v0 (drooping → rising) */
const flipV = (pts: Pt[], v0: number): Pt[] => pts.map(([u, v]) => [u, 2 * v0 - v]);
const WHISKERS: Pt[][] = [
  [
    [0.66, 0.4],
    [0.82, 0.26],
    [0.9, 0.38],
    [1.04, 0.22],
    [1.12, 0.34],
    [1.24, 0.18],
  ],
  // curl and jagged drop mirrored about their roots: they rise outward
  flipV(spiral([1.08, 0.6], 0.13, Math.PI, 1.15, [0.7, 0.52]), 0.52),
  flipV(
    [
      [0.62, 0.62],
      [0.76, 0.74],
      [0.84, 0.66],
      [0.96, 0.84],
      [1.02, 0.76],
    ],
    0.62,
  ),
];
const nearPolyline = (u: number, v: number, pts: Pt[], w: number) => {
  for (let i = 1; i < pts.length; i++) if (seg(u, v, pts[i - 1], pts[i])[0] < w) return true;
  return false;
};

export function regionAt(u: number, v: number): number {
  const au = Math.abs(u);

  if (inPoly(u, v, HEAD)) {
    // eyes + rims + heavy brows
    const [t, n] = eyeSpace(au, v);
    const h = lidHalf(t, n < 0);
    if (t > 0 && t < 1 && Math.abs(n) < h) return EYE;
    if (t > -0.08 && t < 1.06 && Math.abs(n) < lidHalf(Math.max(0.02, Math.min(0.98, t)), n < 0) + 0.035)
      return INK;
    if (t > -0.05 && t < 1.12 && n < -0.07 && n > -0.13 + 0.03 * t) return INK; // brow

    if (inPoly(u, v, NOSE_POLY)) return NOSE;
    // mouth: philtrum + sharp V
    if (au < 0.022 && v > 0.38 && v < 0.52) return INK;
    if (seg(au, v, [0, 0.51], [0.24, 0.62])[0] < 0.024) return INK;

    // nose bridge, outlined
    if (v > -0.4 && v < 0.21) {
      const w = 0.11 + 0.05 * Math.max(0, (v + 0.4) / 0.6);
      if (au < w) return BRIDGE;
      if (au < w + 0.035) return INK;
    }
    // forehead: jagged lightning chevrons
    if (au < 0.5) {
      const zig = 0.035 * tri(au * 9);
      if (Math.abs(v - (-0.6 + 0.3 * au + zig)) < 0.03) return INK;
      if (au > 0.12 && Math.abs(v - (-0.48 + 0.36 * au - zig)) < 0.028) return INK;
    }
    // jaw
    if (v > 0.36 + 0.12 * au) return BONE;
    for (const w of WEDGES) if (inPoly(au, v, w)) return INK;
    return FUR;
  }

  if (inPoly(au, v, EAR_INNER)) return EAR_IN;
  if (inPoly(au, v, EAR)) return FUR;
  for (const w of WHISKERS) if (nearPolyline(au, v, w, 0.026)) return WHISKER;
  return NONE;
}

/* fur close to the eyes / nose is thinned out, so those read by contrast
   rather than by outline */
export function nearFeature(u: number, v: number): boolean {
  const [t, n] = eyeSpace(Math.abs(u), v);
  if (t > -0.2 && t < 1.2 && Math.abs(n) < 0.17) return true;
  return v > 0.1 && v < 0.5 && Math.abs(u) < 0.3 - 0.4 * Math.max(0, v - 0.2);
}

/* eye-local test for a point already known to be EYE; g = gaze in [-1,1]² */
export function eyePart(u: number, v: number, gx: number, gy: number): 'pupil' | 'iris' | 'white' {
  const s = u < 0 ? -1 : 1;
  const cx = s * EYE_C[0] + gx * 0.09;
  const cy = EYE_C[1] + gy * 0.035;
  const du = u - cx;
  const dv = v - cy;
  if (Math.abs(du) < 0.024 && Math.abs(dv) < 0.085) return 'pupil';
  if (du * du + dv * dv < IRIS_R * IRIS_R) return 'iris';
  return 'white';
}
