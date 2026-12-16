/* CV — rendered as a real HTML page (/cv), with a "Download PDF" button.
   Transferred from the PDF CV (it lives at /public/CV.pdf).
   Phone number intentionally left off the public page. */

export interface CVEntry {
  when: string; // date range, monospace
  what: string; // title / role
  where: string; // org / place
  detail?: string; // optional line(s)
  link?: { label: string; href: string };
}

export interface CVSection {
  heading: string;
  entries: CVEntry[];
}

export const CV_PDF_PATH = '/CV.pdf';

export const CV_SECTIONS: CVSection[] = [
  {
    heading: 'education',
    entries: [
      {
        when: 'Aug 2025 — May 2029',
        what: 'B.S. in Computer Science & Interactive Media (double major)',
        where: 'New York University Abu Dhabi · GPA 3.9/4.0',
      },
      {
        when: '2020 — 2025',
        what: 'High School Diploma, Cum Laude with the Gold Medal (top of class)',
        where: 'Letovo School, Moscow',
      },
    ],
  },
  {
    heading: 'projects',
    entries: [
      {
        when: '2026',
        what: 'Both Sides: Flip-Dot Music Display',
        where: 'Python, Raspberry Pi, RS-485, MIDI, p5.js',
        detail:
          'Built a 43 × 43 cm flip-dot display (28 × 28 discs) that draws a MIDI playlist as it plays, so each disc’s click is both image and sound; final work for NYUAD’s Arts Proxy program. Designed the music-to-drawing mapping (pitch → row, velocity → stroke length, Bresenham lines between notes); prototyped in p5.js, ported to Python and RS-485 serial frames, and deployed on a Raspberry Pi as a self-restarting systemd service.',
        link: { label: 'github.com/dsshji/dot-flip', href: 'https://github.com/dsshji/dot-flip' },
      },
      {
        when: '2026',
        what: 'The Party',
        where: 'React, React Three Fiber, Node/Express, Spotify OAuth, Groq LLM',
        detail:
          'Full-stack web app that turns a user’s Spotify listening into an interactive 3D scene where top artists appear as characters and exchange AI-generated dialogue; re-architected the data model around deprecated API endpoints.',
        link: { label: 'github.com/dsshji/the-party', href: 'https://github.com/dsshji/the-party' },
      },
      {
        when: '2026',
        what: 'STEER_OS34: Generative Audio-Visual Instrument',
        where: 'Arduino, p5.js, p5.sound',
        detail:
          'Designed a physical instrument pairing an Arduino controller (knobs and buttons) with a generative particle system in p5.js; particle collisions trigger notes over a real-time synth drone with live control of sound and visuals.',
        link: { label: 'github.com/dsshji/steer_os34_v1.2', href: 'https://github.com/dsshji/steer_os34_v1.2' },
      },
      {
        when: '2026',
        what: 'Ladushki: Camera-Controlled Hand-Pose Game',
        where: 'p5.js, ml5.js (HandPose)',
        detail:
          'Built a browser game controlled entirely by real-time hand tracking; players mirror a character’s rhythm and hand poses, with escalating difficulty and reactive visuals on mistakes.',
        link: { label: 'github.com/dsshji/ladushki', href: 'https://github.com/dsshji/ladushki' },
      },
      {
        when: '2026',
        what: 'Photo Archive',
        where: 'JavaScript, D3.js, IndexedDB',
        detail:
          'Implemented a tree data structure from scratch to organize photos by memory rather than date; persisted data in IndexedDB and rendered an interactive D3.js graph (zoom, pan, click-to-focus).',
        link: { label: 'github.com/dsshji/photo-archive', href: 'https://github.com/dsshji/photo-archive' },
      },
    ],
  },
  {
    heading: 'experience',
    entries: [
      {
        when: 'Sep 2026 — Dec 2026',
        what: 'Design Lab Assistant',
        where: 'Visual Design Lab, NYU Abu Dhabi (Prof. Goffredo Puccetti)',
        detail:
          'Migrated the lab’s design archive (nyuad.design) from Webflow to Framer; exported the full CMS and built an Apps Script pipeline archiving all media to Drive. Rebuilt the site by hand in Framer (responsive layouts, grid, reusable animated header, Updates and People pages) and designed its tag-and-filter system; wrote articles and event posts.',
      },
      {
        when: 'Jun — Aug 2025',
        what: 'Sales Consultant',
        where: 'Amazing Red (former PUMA flagship), Okhotny Ryad, Moscow',
        detail:
          'Consistently exceeded monthly sales targets while serving a high volume of Russian and international customers in both languages; 73% multi-item sales, averaging 2.13 items per transaction.',
      },
      {
        when: '2022 — present',
        what: 'Private Tutor (English & Mathematics)',
        where: 'Self-employed · Remote / Moscow',
        detail: 'Tutor primary and middle-school students, tailoring each lesson to the student’s level, pace, and gaps.',
      },
    ],
  },
  {
    heading: 'leadership & community',
    entries: [
      {
        when: 'Aug 2026 — present',
        what: 'Treasurer & E-Board Member',
        where: 'PAUSED: Video Gaming Club, NYU Abu Dhabi',
        detail:
          'Built the club’s visual identity and run its social media (posters, posts, Discord); help plan, host, and promote events.',
      },
      {
        when: '2023 — 2024',
        what: 'Co-Founder & Career Track Lead',
        where: 'ProLetovo — student-run non-profit supporting children in orphanages, Odintsovo',
        detail:
          'Co-founded a student non-profit helping orphaned children build their own projects; led the career track: ran 5+ creative workshops, mentored 3+ children, and organized career lectures for 20+ students.',
      },
    ],
  },
  {
    heading: 'skills',
    entries: [
      { when: 'languages', what: 'JavaScript · Python · C++ · HTML · CSS · SQL', where: '' },
      { when: 'frameworks', what: 'React · React Three Fiber · Three.js · Node.js · Express.js · p5.js · ml5.js · D3.js · pyserial', where: '' },
      {
        when: 'concepts',
        what: 'Full-stack development · REST APIs · OAuth · 3D / WebGL · creative coding · generative art · physical computing (Arduino, Raspberry Pi, RS-485 serial) · computer vision · UI / web design · LLM API integration',
        where: '',
      },
      {
        when: 'tools',
        what: 'Git / GitHub · Vercel · Framer · Webflow · Blender · Figma · Photoshop / Illustrator / Premiere Pro · Google Workspace · Microsoft Office',
        where: '',
      },
      { when: 'spoken', what: 'English (C1, IELTS 8.0) · Russian (native)', where: '' },
    ],
  },
  {
    heading: 'honors',
    entries: [
      {
        when: '2024',
        what: 'World Economics Cup',
        where: 'Global competition across 47 countries',
        detail: 'Top 5 in Europe (Case Round), Top 7 in Europe (team overall), National Top 10 personal score.',
      },
    ],
  },
];
