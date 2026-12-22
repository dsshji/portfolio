import './Kaomoji.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/* ═══════════════════════════════════════════════════════════════
   KAOMOJI — little reaction marks that pop off something while it's
   hovered / focused: a 3-mark burst on arrival, then one every ~0.7s.

   const kao = useKaomoji();
   kao.start({ x, y }, { x: dx, y: dy }, set, color, { scale, gap, reach }?)  // where, which way, what, how big / far
   kao.stop()
   {kao.layer}                                         // render once, anywhere

   Points are viewport px (the layer is position: fixed). Marks fan ±50°
   around the given direction and bounce back on screen near edges.
   prefers-reduced-motion: nothing is spawned.
   ═══════════════════════════════════════════════════════════════ */

type Pt = { x: number; y: number };
type Kao = {
  key: number;
  text: string;
  color: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  r: number;
  size: number;
  dur: number; // seconds
};


/** scale: glyph size ×; gap: px from the anchor where marks appear; reach: travel × */
type Opts = { scale: number; gap: number; reach: number };

const TOP = 48; // keep marks clear of the very top / bottom edge
const BOTTOM = 46;

export function useKaomoji() {
  const reduced = usePrefersReducedMotion();
  const [kaos, setKaos] = useState<Kao[]>([]);
  const timer = useRef<number | undefined>(undefined);
  const key = useRef(0);

  const spawn = useCallback((at: Pt, dir: Pt, set: string[], color: string, n: number, o: Opts) => {
    const base = Math.atan2(dir.y, dir.x);
    const born: Kao[] = [];
    for (let i = 0; i < n; i++) {
      const a = base + (Math.random() - 0.5) * 1.75;
      // ~40% are short-lived: drift a little and fade early; the rest go the distance
      const short = Math.random() < 0.4;
      const life = short ? 0.35 + Math.random() * 0.25 : 0.8 + Math.random() * 0.4;
      const travel = (46 + Math.random() * 46) * o.reach * life;
      const dur = short ? 0.8 + Math.random() * 0.25 : 1.3 + Math.random() * 0.4;
      const text = set[Math.floor(Math.random() * set.length)];
      const size = (16 + Math.random() * 7) * o.scale;
      let ux = Math.cos(a);
      let uy = Math.sin(a);
      const halfW = (text.length * size * 0.62) / 2 + 10;
      const r0 = o.gap; // launch this far from the anchor point
      const reachX = at.x + ux * (r0 + travel);
      if (reachX - halfW < 0 || reachX + halfW > innerWidth) ux = -ux;
      const reachY = at.y + uy * (r0 + travel);
      if (reachY < TOP || reachY > innerHeight - BOTTOM) uy = -uy;
      const sx = Math.max(halfW, Math.min(innerWidth - halfW, at.x + ux * r0));
      born.push({
        key: key.current++,
        text,
        // every mark in the hovered thing's own colour
        color,
        x: sx,
        y: at.y + uy * r0,
        dx: Math.max(halfW - sx, Math.min(innerWidth - halfW - sx, ux * travel)),
        dy: uy * travel - 14,
        r: (Math.random() - 0.5) * 24,
        size,
        dur,
      });
    }
    setKaos((k) => [...k.slice(-10), ...born]);
  }, []);

  const stop = useCallback(() => {
    window.clearInterval(timer.current);
    timer.current = undefined;
  }, []);

  const start = useCallback(
    (at: Pt, dir: Pt, set: string[], color: string, opts: Partial<Opts> = {}) => {
      const o = { scale: 1, gap: 12, reach: 1, ...opts };
      stop();
      if (reduced) return;
      spawn(at, dir, set, color, 3, o);
      timer.current = window.setInterval(() => spawn(at, dir, set, color, 1, o), 700);
    },
    [reduced, spawn, stop],
  );

  useEffect(() => stop, [stop]);

  const layer = (
    <div className="kao-layer" aria-hidden="true">
      {kaos.map((k) => (
        <span
          key={k.key}
          className="kao"
          style={
            {
              color: k.color,
              fontSize: k.size,
              ['--x' as string]: `${k.x}px`,
              ['--y' as string]: `${k.y}px`,
              ['--dx' as string]: `${k.dx}px`,
              ['--dy' as string]: `${k.dy}px`,
              ['--r' as string]: `${k.r}deg`,
              ['--dur' as string]: `${k.dur}s`,
            } as React.CSSProperties
          }
          onAnimationEnd={() => setKaos((all) => all.filter((x) => x.key !== k.key))}
        >
          {k.text}
        </span>
      ))}
    </div>
  );

  return { layer, start, stop };
}
