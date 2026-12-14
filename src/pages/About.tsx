import './About.css';
import { Link } from 'react-router-dom';
import { ABOUT_LONG, ROLE, LOCATIONS } from '@/data/about';
import { asset } from '@/lib/asset';

/* /about — the long version. Prose on the left, photo on the right
   (stacks on narrow screens). Swap the photo by replacing
   public/about_photo.jpg. */
export default function About() {
  return (
    <div className="page" style={{ ['--page' as string]: '#ff2d95' }}>
      <header className="page-head">
        <h1>about</h1>
        {/* plain .lede (sans) — matches the lede on /work and /sketches */}
        <p className="lede">
          {ROLE} · {LOCATIONS}
        </p>
      </header>

      <section aria-label="About" className="about-layout">
        <div className="about-prose">
          {ABOUT_LONG.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <figure className="about-photo">
          <img src={asset('/about_photo.jpg')} alt="Daria Lobanova" />
        </figure>
      </section>

      <Link className="back-link" to="/">
        ← back home
      </Link>
    </div>
  );
}
