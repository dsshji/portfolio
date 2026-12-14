import './Contact.css';
import { SOCIAL } from '@/data/nav';
import { accentAt } from '@/data/palette';
import { CONTACT_REACTIONS, DEFAULT_REACTION } from '@/data/reactions';
import { useKaomoji } from '@/components/Kaomoji';

/* /contact — big colorful links. Each takes its own accent color from the
   shared palette (same family as the home orbit). Links live in
   data/nav.ts (SOCIAL). Hover / focus a link and little kaomoji float up
   off the end of its name (data/reactions.ts CONTACT_REACTIONS). */
export default function Contact() {
  const kao = useKaomoji();

  const react = (e: React.SyntheticEvent<HTMLAnchorElement>, label: string, color: string) => {
    const name = e.currentTarget.querySelector('.contact-label');
    if (!name) return;
    const b = name.getBoundingClientRect();
    kao.start(
      { x: b.right + 16, y: b.top + b.height * 0.35 },
      { x: 0.55, y: -0.85 },
      CONTACT_REACTIONS[label] ?? DEFAULT_REACTION,
      color,
    );
  };

  return (
    <div className="page contact-page" style={{ ['--page' as string]: '#ffd000' }}>
      <header className="page-head">
        <h1>contact</h1>
      </header>

      <section aria-label="Contact links">
        <ul className="contact-list">
          {SOCIAL.map((s, i) => {
            const external = !s.to.startsWith('mailto:');
            const color = accentAt(i);
            return (
              <li key={s.label} style={{ ['--c' as string]: color }}>
                <a
                  className="contact-link"
                  href={s.to}
                  onMouseEnter={(e) => react(e, s.label, color)}
                  onFocus={(e) => react(e, s.label, color)}
                  onMouseLeave={kao.stop}
                  onBlur={kao.stop}
                  {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
                >
                  <span className="contact-dot" aria-hidden="true" />
                  <span className="contact-label">{s.label}</span>
                  <span className="contact-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>
      {kao.layer}
    </div>
  );
}
