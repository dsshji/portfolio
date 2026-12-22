import './Wordmark.css';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { WORDMARK } from '@/data/nav';
import { ACCENTS } from '@/data/palette';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/* Name, top-left, in the heading font. Glitches IN on first load (Layout
   stays mounted, so it doesn't replay on navigation), then throws an
   occasional short glitch burst at a random interval. The two ghost layers
   take two random accent colors from the shared palette and the name itself
   flashes a third, new each time.
   Hidden while the menu is open (see Menu.tsx / Wordmark.css).
   Reduced motion → plain static name, no glitching.
   Change the name in data/nav.ts (WORDMARK). */

const BURST_MS = 520; // how long one glitch burst lasts
const GAP_MIN_MS = 4500; // random wait between bursts: min…
const GAP_MAX_MS = 10000; // …max

/** three different random accent colors: two ghosts + a flash on the name */
function pickTrio(): [string, string, string] {
  const pool = [...ACCENTS].sort(() => Math.random() - 0.5);
  return [pool[0], pool[1], pool[2 % pool.length]];
}

export default function Wordmark() {
  const reduced = usePrefersReducedMotion();
  const [bursting, setBursting] = useState(false);
  const [pair, setPair] = useState<[string, string, string]>(pickTrio);

  useEffect(() => {
    if (reduced) return;
    let t: number;
    const schedule = () => {
      const wait = GAP_MIN_MS + Math.random() * (GAP_MAX_MS - GAP_MIN_MS);
      t = window.setTimeout(() => {
        setPair(pickTrio());
        setBursting(true);
        t = window.setTimeout(() => {
          setBursting(false);
          schedule();
        }, BURST_MS);
      }, wait);
    };
    schedule();
    return () => window.clearTimeout(t);
  }, [reduced]);

  return (
    <Link
      to="/"
      className={`wordmark${reduced ? '' : ' wordmark--in'}${bursting ? ' is-glitching' : ''}`}
      style={{ ['--g1' as string]: pair[0], ['--g2' as string]: pair[1], ['--g3' as string]: pair[2] }}
      aria-label={`${WORDMARK} — home`}
    >
      {/* the name plus two colored ghost copies. Ghosts are siblings, not
          pseudo-elements, so the name's clip-path slices don't hide them */}
      <span className="wordmark-inner" aria-hidden="true">
        <span className="wordmark-text">{WORDMARK}</span>
        <span className="wordmark-ghost wordmark-ghost--a">{WORDMARK}</span>
        <span className="wordmark-ghost wordmark-ghost--b">{WORDMARK}</span>
      </span>
    </Link>
  );
}
