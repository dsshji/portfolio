import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { ACCENTS } from '@/data/palette';
import {
  regionAt,
  eyePart,
  nearFeature,
  NONE,
  FUR,
  BONE,
  INK,
  EYE,
  NOSE,
  BRIDGE,
  EAR_IN,
  WHISKER,
} from './tigerModel';

/* ═══════════════════════════════════════════════════════════════
   ASCII TIGER — a cut-paper tiger mask (tigerModel.ts) printed as a
   sparse field of glyph particles.

   · Sparse: each cell of the design spawns a glyph only by a hashed
     chance per colour region; ink stripes are left empty, so the dark
     page cuts through the face.
   · Stalking: the mask shifts in 2D toward the cursor. Each glyph
     springs to its new home at a rate set by its distance to the
     cursor — the nearest glyphs snap over instantly, the far ones
     drag behind and pull in, so the head stretches and regroups.
   · Eyes: the iris + slit pupil track the cursor directly, always.
   · Glyphs drift between sets (blocks → letters → dots → markers →
     signs) in a diagonal sweep; a few glyphs carry a glitch colour
     from the site palette, and now and then a band of rows slips.

   prefers-reduced-motion: one still print, no shifting / drift / glitch.
   ═══════════════════════════════════════════════════════════════ */

const GLYPH_SETS: string[][] = [
  ['▖', '▗', '▘', '▝', '▚', '▞', '▪', '▌'], // blocks — quarter-blocks keep the field open
  ['T', 'I', 'G', 'R', 'K', 'X', 'W', 'Z'], // letters
  ['.', '·', ':', '•', '∙', '°', '⁘', '⁚'], // dots
  ['◆', '◇', '▲', '▼', '◢', '◣', '■', '▪'], // markers
  ['+', '×', '=', '#', '%', '/', '\\', '<'], // signs
];
const SET_PERIOD = 6; // seconds per glyph set
const SWEEP = 0.22; // share of a period the change ripples across

const COLS = 54; // design cells across u ∈ [-SPAN_U, SPAN_U] (most)
const MIN_COLS = 30; // coarsest grid, for small screens
const MIN_CELL = 6.5; // px — smallest glyph cell before the grid coarsens
const ASPECT = 1.35; // cell height / width
const SPAN_U = 1.3;
const SPAN_V0 = -1.24;
const SPAN_V1 = 0.98;

// chance a cell spawns a glyph, per region — this is the "scatter"
const DENSITY: Record<number, number> = {
  [FUR]: 0.58,
  [BONE]: 0.42,
  [EYE]: 1,
  [NOSE]: 1,
  [BRIDGE]: 0.62,
  [EAR_IN]: 0.7,
  [WHISKER]: 0.85,
};
const FEATURE_CLEARING = 0.22; // density multiplier for fur/bone hugging eyes + nose

/* parallax layers: how much of the shift each part takes. Ears and
   whiskers hang back, the face plane follows, nose + bridge lead —
   a little depth without turning the mask in 3D. */
const DEPTH: Record<number, number> = {
  [EAR_IN]: 0.5,
  [WHISKER]: 0.3,
  [BONE]: 0.95,
  [EYE]: 1.1,
  [BRIDGE]: 1.2,
  [NOSE]: 1.3,
};
const furDepth = (u: number, v: number) => 1 - 0.45 * Math.min(1, u * u + v * v);

const MAX_SHIFT_X = 0.055; // of canvas width
const MAX_SHIFT_Y = 0.03;
const FIT = 0.72; // share of the canvas the design spans (canvas bleeds 15% past the core)
const GLITCH_RATE = 0.06; // share of glyphs wearing a glitch colour

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

type Particle = {
  u: number;
  v: number;
  row: number;
  region: number;
  hx: number; // home, in canvas px (before shift)
  hy: number;
  x: number;
  y: number;
  ox: number; // push offset from the cursor sweeping through (springs back to 0)
  oy: number;
  vx: number;
  vy: number;
  z: number; // parallax depth
  seed: number;
  phase: number; // glyph-set sweep offset
};

/** an orbit dot the visitor is resting on (hover or keyboard focus) */
export type TigerFocus = { el: HTMLElement; color: string; id: string };

export default function AsciiTiger({ focus = null }: { focus?: TigerFocus | null }) {
  const reduced = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const focusRef = useRef<TigerFocus | null>(focus);
  const redrawRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    focusRef.current = focus;
    redrawRef.current?.(); // reduced motion: re-print once with the new gaze
  }, [focus]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const css = getComputedStyle(document.documentElement);
    const v = (name: string, fb: string) => css.getPropertyValue(name).trim() || fb;
    const [BLUE, GREEN, YELLOW, MAGENTA, PURPLE] = ACCENTS;
    const COLOR: Record<number, string> = {
      [FUR]: v('--ember', '#ff7a18'),
      [BONE]: v('--bone', '#ece9e2'),
      [NOSE]: MAGENTA,
      [BRIDGE]: YELLOW,
      [EAR_IN]: MAGENTA,
      [WHISKER]: YELLOW,
    };
    const IRIS = GREEN;
    const EYE_WHITE = BLUE;
    const SIGNAL = v('--signal', '#00e5ff');
    const GLITCH = [MAGENTA, YELLOW, PURPLE, SIGNAL];
    const fontFamily = v('--font-mono', 'monospace');

    // ── build particles from the design (rebuilt if the grid size changes) ──
    let cols = 0;
    let rows = 0;
    let parts: Particle[] = [];
    const build = (COLS: number) => {
      cols = COLS;
      rows = Math.round(((SPAN_V1 - SPAN_V0) / (2 * SPAN_U)) * (COLS / ASPECT));
      parts = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < COLS; c++) {
          const u = -SPAN_U + ((c + 0.5) / COLS) * 2 * SPAN_U;
          const vv = SPAN_V0 + ((r + 0.5) / rows) * (SPAN_V1 - SPAN_V0);
          const region = regionAt(u, vv);
          if (region === NONE || region === INK) continue;
          // mirror the dither so the face scatters symmetrically
          const seed = hash(Math.abs(c - (COLS - 1) / 2) + 0.37, r);
          let density = DENSITY[region];
          if ((region === FUR || region === BONE) && nearFeature(u, vv)) density *= FEATURE_CLEARING;
          if (seed > density) continue;
          // ear fur sits back with the inner ear
          const z = region === FUR ? (vv < -0.62 ? 0.5 : furDepth(u, vv)) : DEPTH[region];
          parts.push({
            u,
            v: vv,
            row: r,
            region,
            hx: 0,
            hy: 0,
            x: 0,
            y: 0,
            ox: 0,
            oy: 0,
            vx: 0,
            vy: 0,
            z,
            seed: hash(c, r + 91.3),
            phase: SWEEP * (0.6 * (c / COLS) + 0.4 * (r / rows)) + 0.08 * hash(c + 7, r),
          });
        }
      }
    };

    let W = 0;
    let H = 0;
    let cellW = 0;
    let font = '';
    let rect = canvas.getBoundingClientRect();
    let placed = false;

    const resize = () => {
      rect = canvas.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      if (!W || !H) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // fit the design span into the canvas; the margin leaves room for shifts + signs
      const fit = W * FIT;
      // glyphs never shrink below ~6.5px: small screens get a coarser grid
      const want = Math.max(MIN_COLS, Math.min(COLS, Math.round(fit / MIN_CELL)));
      if (want !== cols) {
        build(want);
        placed = false;
      }
      cellW = fit / cols;
      const cellH = cellW * ASPECT;
      const ox = (W - fit) / 2;
      const oy = (H - rows * cellH) / 2;
      font = `700 ${(cellW * 1.3).toFixed(2)}px ${fontFamily}`;
      for (const p of parts) {
        const c = ((p.u + SPAN_U) / (2 * SPAN_U)) * cols;
        const r = ((p.v - SPAN_V0) / (SPAN_V1 - SPAN_V0)) * rows;
        const nx = ox + c * cellW;
        const ny = oy + r * cellH;
        if (placed) {
          p.x += nx - p.hx;
          p.y += ny - p.hy;
        } else {
          p.x = nx;
          p.y = ny;
        }
        p.hx = nx;
        p.hy = ny;
      }
      placed = true;
    };

    // glitch slip: a band of rows jolts sideways for a beat
    const slip = { r0: 0, r1: -1, dx: 0, until: 0, color: MAGENTA };

    /* where a focused dot sits, in canvas px */
    const aim = (f: TigerFocus) => {
      const b = f.el.getBoundingClientRect();
      return { x: b.left + b.width / 2 - rect.left, y: b.top + b.height / 2 - rect.top };
    };
    const gazeAt = (x: number, y: number): [number, number] => [
      Math.max(-1, Math.min(1, (x - W / 2) / (innerWidth * 0.4))),
      Math.max(-1, Math.min(1, (y - H / 2) / (innerHeight * 0.4))),
    ];

    const draw = (time: number, gx: number, gy: number, live: boolean, iris = IRIS) => {
      ctx.clearRect(0, 0, W, H);
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const cycle = time / SET_PERIOD;
      const epoch = Math.floor(cycle);
      const slipping = live && time < slip.until;

      for (const p of parts) {
        const setIdx = live ? (((Math.floor(cycle + p.phase) % 5) + 5) % 5) : 4;
        const set = GLYPH_SETS[setIdx];
        let glyph = set[Math.floor(p.seed * set.length)];
        let color = COLOR[p.region];

        if (p.region === EYE) {
          const part = eyePart(p.u, p.v, gx, gy);
          if (part === 'pupil') continue; // the slit is a cut
          if (part === 'iris') {
            color = iris;
            glyph = set[set.length - 1 - Math.floor(p.seed * 2)];
          } else color = EYE_WHITE;
        } else if (live && hash(p.seed * 999, epoch) < GLITCH_RATE) {
          color = GLITCH[Math.floor(hash(p.seed * 31, epoch) * GLITCH.length)];
        }

        let x = p.x + p.ox;
        if (slipping && p.row >= slip.r0 && p.row <= slip.r1) {
          x += slip.dx;
          color = slip.color;
        }
        // eyes + nose glow faintly: readable by light, not by outline
        const glow = p.region === EYE || p.region === NOSE;
        if (glow) {
          ctx.shadowColor = color;
          ctx.shadowBlur = cellW * 0.9;
        }
        ctx.fillStyle = color;
        ctx.fillText(glyph, x, p.y + p.oy);
        if (glow) ctx.shadowBlur = 0;
      }
    };

    resize();

    if (reduced) {
      // still print; the only reaction is the eyes settling on a focused dot
      const still = () => {
        resize();
        const f = focusRef.current;
        if (f) {
          const a = aim(f);
          const [ex, ey] = gazeAt(a.x, a.y);
          draw(0, ex, ey, false, f.color);
        } else draw(0, 0, 0, false);
      };
      still();
      redrawRef.current = still;
      document.fonts?.ready.then(still);
      addEventListener('resize', still);
      return () => {
        redrawRef.current = null;
        removeEventListener('resize', still);
      };
    }

    // ── live ──
    let mx = 0;
    let my = 0;
    let lastMove = -Infinity;
    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      lastMove = performance.now();
    };
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('resize', resize);
    document.fonts?.ready.then(resize);

    let onScreen = true;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    io.observe(canvas);

    let gx = 0;
    let gy = 0;
    let ppx = NaN; // cursor last frame, canvas px
    let ppy = NaN;
    const t0 = performance.now();
    let last = t0;
    let nextSlip = t0 + 2500;
    let raf = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!onScreen || document.hidden || !W) return;
      const t = (now - t0) / 1000;

      // a dot being rested on: the tiger locks its look onto it
      // (the kaomoji reactions themselves live in OrbitHero, next to the dot)
      const f = focusRef.current;
      const target = f ? aim(f) : null;

      // cursor in canvas space (idle: a slow prowl)
      let px: number;
      let py: number;
      if (target) {
        px = target.x;
        py = target.y;
      } else if (now - lastMove < 4000) {
        px = mx - rect.left;
        py = my - rect.top;
      } else {
        px = W / 2 + W * 0.7 * Math.sin(t * 0.31);
        py = H / 2 + H * 0.35 * Math.sin(t * 0.47 + 1.1);
      }
      const nx = Math.max(-1, Math.min(1, (px - W / 2) / (innerWidth * 0.4)));
      const ny = Math.max(-1, Math.min(1, (py - H / 2) / (innerHeight * 0.4)));
      const sx = nx * MAX_SHIFT_X * W;
      const sy = ny * MAX_SHIFT_Y * H;

      // stalk: near glyphs snap, far glyphs drag and pull in
      const reach = W * 0.3;
      for (const p of parts) {
        const d = Math.hypot(p.x - px, p.y - py);
        const rate = 1.6 + 38 * Math.exp(-d / reach);
        const k = 1 - Math.exp(-rate * dt);
        p.x += (p.hx + sx * p.z - p.x) * k;
        p.y += (p.hy + sy * p.z - p.y) * k;
      }

      // push: a real cursor sweeping through shoves nearby glyphs off its
      // path (away from it + along its travel); a springy offset brings
      // them back. Distance is to the swept segment, so fast swipes don't skip.
      const live = !target && now - lastMove < 4000;
      const ax = live && !Number.isNaN(ppx) ? ppx : px;
      const ay = live && !Number.isNaN(ppy) ? ppy : py;
      const mvx = px - ax;
      const mvy = py - ay;
      const travel = Math.hypot(mvx, mvy);
      const speed = travel / Math.max(dt, 1e-3);
      const R = cellW * 3.2;
      const maxOff = cellW * 2.6;
      const doPush = live && speed > 40;
      const seg2 = mvx * mvx + mvy * mvy || 1;
      const kick = Math.min(speed, 2600) * 0.16 * (dt * 60);
      for (const p of parts) {
        if (doPush) {
          const qx = p.x + p.ox;
          const qy = p.y + p.oy;
          const s = Math.max(0, Math.min(1, ((qx - ax) * mvx + (qy - ay) * mvy) / seg2));
          const dx = qx - (ax + s * mvx);
          const dy = qy - (ay + s * mvy);
          const d = Math.hypot(dx, dy);
          if (d < R) {
            const fall = (1 - d / R) ** 2;
            const inv = d > 0.01 ? 1 / d : 0;
            p.vx += (dx * inv + (0.6 * mvx) / (travel || 1)) * fall * kick;
            p.vy += (dy * inv + (0.6 * mvy) / (travel || 1)) * fall * kick;
          }
        }
        if (p.ox || p.oy || p.vx || p.vy) {
          // under-damped spring home: a little wobble as it settles
          p.vx += (-70 * p.ox - 9 * p.vx) * dt;
          p.vy += (-70 * p.oy - 9 * p.vy) * dt;
          p.ox += p.vx * dt;
          p.oy += p.vy * dt;
          const o = Math.hypot(p.ox, p.oy);
          if (o > maxOff) {
            p.ox *= maxOff / o;
            p.oy *= maxOff / o;
          }
          if (o < 0.05 && Math.abs(p.vx) + Math.abs(p.vy) < 0.5) p.ox = p.oy = p.vx = p.vy = 0;
        }
      }
      ppx = live ? px : NaN;
      ppy = live ? py : NaN;

      // eyes: fast and direct
      const e = 1 - Math.exp(-dt * 18);
      gx += (nx - gx) * e;
      gy += (ny - gy) * e;

      if (now > nextSlip) {
        const r0 = Math.floor(Math.random() * (rows - 3));
        slip.r0 = r0;
        slip.r1 = r0 + 1 + Math.floor(Math.random() * 3);
        slip.dx = (Math.random() < 0.5 ? -1 : 1) * cellW * (1 + Math.floor(Math.random() * 3));
        slip.color = [MAGENTA, YELLOW, SIGNAL][Math.floor(Math.random() * 3)];
        slip.until = t + 0.09 + Math.random() * 0.12;
        nextSlip = now + 1800 + Math.random() * 3200;
      }

      draw(t, gx, gy, true, f ? f.color : IRIS);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener('pointermove', onMove);
      removeEventListener('resize', resize);
    };
  }, [reduced]);

  return <canvas ref={canvasRef} className="ascii-tiger" />;
}
