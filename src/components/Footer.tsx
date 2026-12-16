import './Footer.css';
import { Link } from 'react-router-dom';

/* Footer landmark: one consistent way to reach out from every inner page —
   a single button to /contact (the contact page holds all the links; the
   menu repeats them). Not shown on home or on /contact itself (Layout). */
export default function Footer() {
  return (
    <footer className="site-footer">
      <Link className="contact-btn mono" to="/contact">
        get in touch →
      </Link>
    </footer>
  );
}
