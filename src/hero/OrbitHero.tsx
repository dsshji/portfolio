import './OrbitHero.css';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ORBIT } from '@/data/orbit';
import type { OrbitItem } from '@/data/orbit';
import { ROLE, LOCATIONS } from '@/data/about';
import { REACTIONS, DEFAULT_REACTION } from '@/data/reactions';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useKaomoji } from '@/components/Kaomoji';
import AsciiTiger from './AsciiTiger';
import type { TigerFocus } from './AsciiTiger';

// home caption: places only, no school years; wraps only between items
const caption = [ROLE, ...LOCATIONS.split(' · ').filter((s) => !/’\d\d/.test(s))]
  .map((s) => s.replace(/ /g, ' '))
  .join(' · ');

/* ═══════════════════════════════════════════════════════════════
   ORBIT HERO — a calm, spacious floating orbit. ASCII tiger head at
   center (AsciiTiger.tsx); "bird" satellites (colored dots for now)
   drift around it like planets and double as the nav. Hover/focus
   freezes the orbit, the tiger turns to look, and little kaomoji
   reactions pop off that dot (data/reactions.ts); click navigates.
   The dots carry no visible label on desktop — the menu names the
   pages — but each link keeps its name for screen readers.

   Degrades: focusable links · reduced-motion freezes the ring and
   skips the reactions · mobile reflows to a tappable labeled list ·
   rAF pauses off-screen.
   ═══════════════════════════════════════════════════════════════ */

const ORBIT_SCALE = 1.15; // ring size relative to half the viewport's short side
const EDGE = { x: 40, top: 96, bottom: 92 }; // keep dots clear of header + caption

type Title = { text: string; color: string; x: number; y: number; side: 'left' | 'right' };

export default function OrbitHero() {
  const reduced = usePrefersReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const satRefs = useRef<(HTMLElement | null)[]>([]);
  const paused = useRef(false);
  // the dot the visitor is resting on — the tiger reacts to it
  const [focus, setFocus] = useState<TigerFocus | null>(null);
  const [title, setTitle] = useState<Title | null>(null);
  const kao = useKaomoji();

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const mobile = matchMedia('(max-width: 620px)');
    const angles = ORBIT.map((o) => o.phase);

    const place = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const base = Math.min(w, h) * 0.5 * ORBIT_SCALE;
      // keep every dot outside the tiger (ears + whisker tips reach ~50% of the core)
      const clear = (coreRef.current?.clientWidth ?? 0) * 0.52;
      ORBIT.forEach((o, i) => {
        const el = satRefs.current[i];
        if (!el) return;
        if (mobile.matches) {
          el.style.transform = '';
          return;
        }
        let x = Math.cos(angles[i]) * o.rf * base;
        let y = Math.sin(angles[i]) * o.rf * base * o.ry;
        // stay on screen, clear of the header and the caption
        x = Math.max(-w / 2 + EDGE.x, Math.min(w / 2 - EDGE.x, x));
        y = Math.max(-h / 2 + EDGE.top, Math.min(h / 2 - EDGE.bottom, y));
        // never over the tiger — this wins
        const d = Math.hypot(x, y);
        const min = clear + o.size / 2 + 10;
        if (d < min && d > 0) {
          x *= min / d;
          y *= min / d;
        }
        el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
      });
    };
    place();

    let raf = 0;
    let last = performance.now();
    let onScreen = true;
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!reduced && !mobile.matches && !paused.current && onScreen) {
        ORBIT.forEach((o, i) => (angles[i] += o.speed * dt));
        place();
      }
      raf = requestAnimationFrame(frame);
    };
    if (!reduced) raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting), {
      threshold: 0.05,
    });
    io.observe(stage);
    addEventListener('resize', place);
    mobile.addEventListener('change', place);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener('resize', place);
      mobile.removeEventListener('change', place);
    };
  }, [reduced]);

  /* resting on a dot: the orbit freezes, the tiger looks, the dot's name
     appears beside it (on the side away from the tiger) and kaomoji float
     up off it. */
  const freeze = (i: number) => {
    paused.current = true;
    const o = ORBIT[i];
    const el = satRefs.current[i]?.querySelector<HTMLElement>('.sat-dot');
    const core = coreRef.current;
    if (!el || !core) return;
    setFocus({ el, color: o.color, id: o.id });

    const d = el.getBoundingClientRect();
    const c = core.getBoundingClientRect();
    const x = d.left + d.width / 2;
    const y = d.top + d.height / 2;
    const ox = x - (c.left + c.width / 2);
    const oy = y - (c.top + c.height / 2);
    const len = Math.hypot(ox, oy) || 1;

    const text = o.label + (o.kind === 'project' ? ' ↗' : '');
    const estW = text.length * 12.6 + 16; // 16px mono, 0.14em tracking
    let side: Title['side'] = ox < 0 ? 'left' : 'right';
    if (side === 'right' && d.right + 14 + estW > innerWidth) side = 'left';
    if (side === 'left' && d.left - 14 - estW < 0) side = 'right';
    setTitle({
      text,
      color: o.color,
      x: side === 'right' ? d.right + 14 : d.left - 14,
      y,
      side,
    });

    // marks float up and outward, above the title
    // small marks, born right at the dot's edge; some fade early, some fly far
    kao.start({ x, y }, { x: (ox / len) * 0.5, y: -0.9 }, REACTIONS[o.id] ?? DEFAULT_REACTION, o.color, {
      scale: 0.6,
      gap: d.width / 2 + 6,
      reach: 1.35,
    });
  };
  const unfreeze = () => {
    paused.current = false;
    setFocus(null);
    setTitle(null);
    kao.stop();
  };

  const renderSat = (o: OrbitItem, i: number) => {
    const style = { ['--c' as string]: o.color } as React.CSSProperties;
    const inner = (
      <>
        <span className="sat-dot" style={{ width: o.size, height: o.size }} />
        {/* named for screen readers everywhere; visible only in the mobile list */}
        <span className="sat-label">
          {o.label}
          {o.kind === 'project' && <em className="sat-kind"> ↗</em>}
        </span>
      </>
    );
    const shared = {
      className: `sat sat--${o.kind}`,
      style,
      onMouseEnter: () => freeze(i),
      onMouseLeave: unfreeze,
      onFocus: () => freeze(i),
      onBlur: unfreeze,
      ref: (el: HTMLElement | null) => (satRefs.current[i] = el),
    };
    return o.external ? (
      <a key={o.id} {...(shared as object)} href={o.to}>
        {inner}
      </a>
    ) : (
      <Link key={o.id} {...(shared as object)} to={o.to}>
        {inner}
      </Link>
    );
  };

  return (
    <section className="orbit-stage" ref={stageRef} aria-label="Home">
      {/* ASCII tiger head — turns toward the cursor */}
      <div className="orbit-core" aria-hidden="true" ref={coreRef}>
        <AsciiTiger focus={focus} />
      </div>

      <nav className="orbit-nav" aria-label="Main">
        {ORBIT.map(renderSat)}
      </nav>

      {title && (
        <span
          className={`orbit-title orbit-title--${title.side}`}
          aria-hidden="true"
          style={
            {
              color: title.color,
              ['--x' as string]: `${title.x}px`,
              ['--y' as string]: `${title.y}px`,
            } as React.CSSProperties
          }
        >
          {title.text}
        </span>
      )}
      {kao.layer}

      <p className={`orbit-hint mono${focus ? ' gone' : ''}`} aria-hidden="true">
        hover the orbit ↯
      </p>
      <p className="orbit-caption mono">{caption}</p>
    </section>
  );
}
