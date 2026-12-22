/* ═══════════════════════════════════════════════════════════════
   PROJECTS — the work index (/work) and the case-study pages.

   All text comes from Dasha's READMEs, IM blog and the copy she pasted
   in, edited in her voice: `why` (shown as "about") says what the piece is
   and why it exists, `how` is the tech only, `whatBroke` is what went
   wrong and what she learned. No facts added.
   `blurb` (the hover one-liner on /work) and `summary` (under the page
   title) are the same one-liner.

   Order = newest first.
   ═══════════════════════════════════════════════════════════════ */

import type { Project } from './types';

export const PROJECTS: Project[] = [
  {
    slug: 'both-sides',
    title: 'Both Sides',
    year: '2026',
    role: 'concept · hardware · code',
    tech: ['python', 'raspberry pi', 'rs485 serial', 'midi', 'fluidsynth', 'p5.js'],
    blurb:
      'A flip-dot display that plays music with its mechanical clicks: Persona OSTs drawn and played from MIDI on train-station hardware',
    selected: true,
    thumb: '/work/dotflip.mp4', // hover preview rectangle
    previewSwatch: 'sw-2',
    links: { live: 'https://editor.p5js.org/dsshji/full/OJB_bCk_a', code: 'https://github.com/dsshji/dot-flip' }, // live = the p5 preview of the piece
    caseStudy: {
      summary:
        'A flip-dot display that plays music with its mechanical clicks: Persona OSTs drawn and played from MIDI on train-station hardware',
      // for now the YouTube cut; swap for { type: 'video', src: '/work/bothsides.mp4', alt: …, w: …, h: … } once the mp4 is in public/work
      heroMedia: { type: 'embed', src: 'https://www.youtube.com/embed/jxHpeLITDCo', alt: 'Both Sides — the flip-dot board playing', w: 1280, h: 720 },
      why: [
        'A flip-dot display that plays music with its own clicks. Two train-station flip-dot panels draw and play 12 Persona tracks from MIDI, so every note you hear is also something moving on the board.',
        'I’m a huge music lover and a big Persona fan, and I wanted to make something that shows how wide the range of those soundtracks is. I made it as my final piece for the Arts Proxy Program, NYUAD’s arts program, where we spent the semester in workshops and then exhibited our own work at The Arts Center.',
      ],
      how: [
        'Hardware: two Alfa-Zeta XY5 flip-dot panels stacked into a 28 × 28 board, driven over RS485 serial from a Raspberry Pi, with a speaker on the Pi’s AUX out. The Pi starts the piece on boot and picks up from the last song.',
        'Drawing: Python reads the MIDI files, and a “pen” sweeps the board column by column, one lap every 4 bars. Pitch sets the row, lower notes draw thicker strokes, louder notes flip more discs, long notes keep flipping, and jumps between notes are drawn as Bresenham lines. Only the melody is drawn; the accompaniment plays but stays off the board so it doesn’t flood it.',
        'Sound: the same MIDI is synthesized with FluidSynth on Linux. JavaScript and Python synths didn’t sound good enough. The code went p5.js sketch → Python → serial frames for the real board → the Pi.',
      ],
      whatBroke: [
        'Getting the board to do anything took twice as long as the code. Before the test mode even ran, I spent so long on physical debugging: wiring, reading switches, figuring out what to tug to check whether something was actually on or off. Most of what I know about physical computing now comes from that.',
        'The panels take commands in a format I’d never used, and I tested the values for days just to make something move. Setting up the Raspberry Pi and mounting it was new too, nothing I would have learned in my classes this year.',
        'Still broken: some dots are lost or stuck and don’t flip anymore. That’s the first thing I’d fix.',
      ],
    },
  },

  {
    slug: 'the-party',
    title: 'The Party',
    year: '2026',
    role: 'design + build',
    tech: ['react', 'react three fiber', 'node/express', 'spotify oauth', 'groq llm'],
    blurb:
      'Your Spotify taste thrown as a party: top artists as 3D characters who roast each other via LLM-written dialogue',
    selected: true,
    thumb: '/work/theparty.gif', // hover preview rectangle
    previewSwatch: 'sw-1',
    links: { live: 'https://the-party-three.vercel.app/', code: 'https://github.com/dsshji/the-party' },
    caseStudy: {
      summary:
        'Your Spotify taste thrown as a party: top artists as 3D characters who roast each other via LLM-written dialogue',
      heroMedia: { type: 'video', src: '/work/theparty.mp4', alt: 'The Party — walkthrough', w: 1280, h: 606 }, // can't be embedded live (needs Spotify Premium login)
      why: [
        'Your Spotify taste thrown as a party. It started as a “roast my music taste” idea.',
        'You log in with Spotify and the app pulls your top 5 artists and top 5 tracks from the last 6 months. Each artist gets genre, subgenre and vibe tags, and they’re paired into allies, opposites and outliers based on how those actually relate. Then the party runs in phases: artists walk on and react to whoever’s already there, your top songs play over real Spotify playback, the most popular artist gets called out, and a final toast gets undercut before the lights fade. The dialogue is written for each moment from those relationships, so no two parties are the same.',
      ],
      how: [
        'Frontend: React + Vite, React Three Fiber / drei for the 3D scene, React Router for the flow. Characters are a rigged chibi base with each artist’s photo textured onto the face and body, with reaction animations per phase driven by the relationships. Volumetric spotlights dim the stage and follow whoever’s speaking. Audio is layered: an intro one-shot, a looping ambient bed, and the live Spotify track.',
        'Backend: Node + Express for Spotify OAuth (JWT sessions with token refresh), the stats and relationship processing, and the dialogue. Classification and dialogue run through Groq on two models: a bigger one for genre/vibe tagging and the relationship graph, a smaller, faster one for the dialogue in each moment. The relationship graph is fed back into the dialogue prompts, so the writing is about the specific room.',
        'The whole thing is one state machine: phases, each character’s arrival and settling, spotlight targeting and dialogue timing all share one set of state for the visuals, the audio and the reactions.',
      ],
      whatBroke: [
        'Spotify changed its API in the middle of the build. Audio features, genres and popularity were deprecated or removed for new apps in late 2025 / early 2026, and my original plan was mapping exactly those stats to how artists behave at the party. I switched to the LLM tagging artists and tracks by genre, subgenre and vibe instead, and built the whole relationship system on that. It turned out more expressive than plain genre tags would have been.',
        'It was my first time with most of this stack (React, R3F, OAuth, Blender to glTF), so a lot of it I learned on the way. The reaction animations and the curtain were the hardest parts.',
      ],
    },
  },

  {
    slug: 'steer-os34',
    title: 'STEER_OS34',
    year: '2026',
    role: 'concept · hardware · code',
    tech: ['arduino', 'p5.js', 'p5.sound', 'webserial'],
    blurb:
      'Arduino + p5.js generative audio-visual instrument. Steer an autonomous particle world and synth drone with physical knobs and buttons',
    selected: true,
    thumb: '/work/steeros-thumb.mp4', // hover preview rectangle
    previewSwatch: 'sw-3',
    links: { live: null, code: 'https://github.com/dsshji/steer_os34_v1.2' },
    caseStudy: {
      summary:
        'Arduino + p5.js generative audio-visual instrument. Steer an autonomous particle world and synth drone with physical knobs and buttons',
      heroMedia: { type: 'video', src: '/work/steeros.mp4', alt: 'STEER_OS34 — walkthrough', w: 1280, h: 574 },
      why: [
        'A generative audio-visual instrument: a handmade Arduino box with 3 knobs and 4 buttons steers a particle world and a synth drone running in p5.js.',
        'The system is autonomous. The user doesn’t compose or perform; they conduct. Through knobs and buttons, they shape the conditions: density, tone, tension, space, freeze, wobble. Both the soundscape and the visual particle world respond simultaneously.',
      ],
      how: [
        'The Arduino side reads 3 potentiometers and 4 buttons and sends 7 comma-separated values over serial at 115200 baud. The p5.js side receives the values, updates a shared state, and drives two parallel systems.',
        'Audio engine: a drone layer (two detuned sawtooth oscillators → lowpass filter → reverb) plus a triggered note layer (3 oscillators, D Dorian scale, fired on particle collisions). Visual system: a particle world of drifting geometric shapes whose size, trail length, and stroke weight all respond to the knob values, with a CRT scanline effect and a typewriter terminal UI overlay. Both halves read from the same state, so one physical control affects audio and visuals simultaneously.',
      ],
      whatBroke: [
        'The part I’m SO PROUD of is actually the physical setup.',
        'I don’t really like how it looks, I believe I could have made it look 10 times better, but with the scarce amount of time and resources it turned out pretty well. The overall box is not really neat, but I think the way I managed to cover things is successful, and the handwriting with my shaky hands together looks quite well. I felt like I managed to maintain the aesthetic I was striving for with the design of the panel too: I intentionally left out the buttons on top, and ordered the caps that look very tech-y because it was a great alignment with Teenage Engineering designs, especially their PO series with buttons out.',
        'The part I think I did the best job on is what’s hidden inside the box. The wiring and making everything have contact with each other, working consistently and not crashing, as well as not being just super-glued to the surface, was extremely hard. I spent almost 10 hours on just this setup, and had to give up a lot of features that would elevate the design and idea because the hardware didn’t allow it.',
        'It was the hardest task throughout this semester for me and I’m happy I managed to do it all by myself with literally no help. I think it’s pretty impressive how something so simple and minimalistic has that huge messy wired system inside.',
      ],
    },
  },

  {
    slug: 'ladushki',
    title: 'Ladushki',
    year: '2026',
    role: 'design + build',
    tech: ['p5.js', 'ml5.js handpose', 'p5.sound'],
    blurb:
      'Camera-controlled browser game built with p5.js and ml5.js HandPose: mirror a pixel-art girl\'s clapping patterns or face the consequences',
    selected: true,
    thumb: '/work/ladushki-thumb.mp4', // hover preview rectangle
    previewSwatch: 'sw-4',
    links: { live: 'https://editor.p5js.org/dsshji/full/_nVDok-Ie', code: 'https://github.com/dsshji/ladushki' },
    caseStudy: {
      summary:
        'Camera-controlled browser game built with p5.js and ml5.js HandPose: mirror a pixel-art girl\'s clapping patterns or face the consequences',
      heroMedia: { type: 'embed', src: 'https://www.youtube.com/embed/xilkj1vNOSE', alt: 'Ladushki — full playthrough', w: 1280, h: 720 },
      why: [
        'A browser game you play with your hands, named after the Russian clapping game. A pixel-art girl claps a pattern, and you copy it in front of your camera.',
        'As your mistake count rises, the girl gets angrier, her clapping speeds up, and the environment around her begins to distort — visually and sonically. What happens when she reaches the boiling point? Play and find out.',
      ],
      how: [
        'Hand tracking uses the ml5.js HandPose model. Open/closed palm state is determined by checking finger-tip keypoint positions relative to knuckles, with an additional check comparing the distance between the thumb and pinky tips to confirm a fully open, forward-facing palm.',
        'Background music speed and distortion intensity are mapped to the player’s anger level using p5.sound’s rate(), distortion.set(), and drywet() methods, creating a gradual, barely-noticeable sonic deterioration. Dialogue renders letter-by-letter with a typewriter effect, and at higher anger levels the dialogue box shakes using randomized translate() offsets. Sprites: Picrew → pixelated with Nano Banana → edited in Canva; music generated with Suno AI.',
      ],
      whatBroke: [
        'Throughout the development I ran into a lot of problems and small bugs, but one actually taught me a very useful trick.',
        'I had a lot of visual parts that required precise positioning, with different effects applied to them. The mode of displaying the object (rectMode, imageMode), aligning, the translating conditions etc. were different for many parts. However, when you assign imageMode in one place globally, then somewhere else you set another imageMode, and then in a third place you just use it expecting the default mode — the whole sketch turns to complete chaos. I had video aligned to another part of the screen, the textMode set to some weird value, font style disappearing, and the textbox moving out of the screen. I learned how to isolate the styles with push() / pop().',
        'What I’d work on: the final screamer is not scary enough. The concept was cuteness vs. creepiness, and making a scary screamer turned out to be a very hard job. I tested a few versions, asking my friends to play, and stopped on the current one because it was more unexpected: it appears mid-sentence as a stop-frame picture. The design could be better too — I can’t draw, so I used Picrew and editing AI for the assets. And the controls: while playing, the user only shows their hands, but to progress through the tutorial and ending they need to press keys. Maybe additional poses (like a peace sign?) instead.',
      ],
    },
  },

  {
    slug: 'glitching-cars',
    title: 'Glitching Cars',
    year: '2026',
    role: 'design + build',
    tech: ['p5.js', 'instance mode'],
    blurb:
      'ASCII/glitch art generator built with p5.js: 8 car images animated with pixelated characters renders',
    selected: true,
    thumb: '/work/glitchcars.gif', // hover preview rectangle
    previewSwatch: 'sw-2',
    links: {
      live: 'https://dsshji.github.io/glitching-cars/',
      code: 'https://github.com/dsshji/glitching-cars',
    },
    caseStudy: {
      summary:
        'ASCII/glitch art generator built with p5.js: 8 car images animated with pixelated characters renders',
      heroMedia: { type: 'embed', src: 'https://dsshji.github.io/glitching-cars/', alt: 'Glitching Cars — live' },
      why: [
        'Eight car photos glitched into ASCII until they’re barely cars. I wanted to see how far a familiar image can be abstracted, and how many of these animations one page can run at once, each on its own.',
      ],
      how: [
        'Each car gets its own p5.js sketch instance (instance mode), running independently inside a CSS grid. A Glitch class tracks moving square patches that sample the underlying image and redraw it as block/ASCII characters, with opacity fading in or out depending on the car’s current state. A simple state machine (fade / progress, toggled via CSS classes) decides which sketches are actively glitching at any moment, randomized every 7 seconds.',
      ],
      whatBroke: [
        'It grew out of one of my p5 sketches and was supposed to be light and fast. What I didn’t think about at the start was memory: the glitches and image redraws kept piling up, and with 8 sketches on one page the whole thing barely worked. I had to almost fully rebuild the way the glitch draws, and now all 8 run with no slowing down.',
      ],
    },
  },

  {
    slug: 'photo-archive-tree',
    title: 'Photo Archive',
    year: '2026',
    role: 'design + build',
    tech: ['vanilla js', 'd3.js', 'indexeddb'],
    blurb:
      'Personal photo archive organized as a tree: browse and manage memories by category and era, visualized with D3.js, storage handled with IndexedDB',
    selected: true,
    thumb: '/work/photoarchive.gif', // hover preview rectangle
    previewSwatch: 'sw-1',
    links: { live: 'https://dsshji.github.io/photo-archive/', code: 'https://github.com/dsshji/photo-archive' },
    caseStudy: {
      summary:
        'Personal photo archive organized as a tree: browse and manage memories by category and era, visualized with D3.js, storage handled with IndexedDB',
      heroMedia: { type: 'embed', src: 'https://dsshji.github.io/photo-archive/', alt: 'Photo Archive — live' },
      why: [
        'A personal photo archive shaped like a tree. Photos are sorted by era, place or event instead of by date: you add paths like Moscow/Childhood or Travel/China and attach photos to any node. Everything lives in the browser.',
        'I made it to practice more advanced web development and data storage.',
      ],
      how: [
        'Vanilla JavaScript for the general tree data structure; D3.js for the visualization, zoom, pan, and transitions; IndexedDB for image storage and localStorage for the tree metadata — HTML and CSS, no frameworks. Add and delete eras as slash-separated paths, upload photos to any node, click a node to zoom in and view its photos, and the tree and images persist across sessions.',
      ],
      whatBroke: [
        'Storage was the hardest part: IndexedDB, localStorage, and making the data not shared across users, not reset on page reload, and not persist when it shouldn’t. I’d never managed storage in a project before, so I learned all of it on this one by myself. I had so many bugs and was often stuck with my head exploding from confusion.',
        'It didn’t turn out exactly how I wanted, but I learned a lot about storage and the backend side of web development.',
      ],
    },
  },

  {
    slug: 'commslab-portfolio',
    title: 'CommsLab Portfolio',
    year: '2026',
    role: 'design + build',
    tech: ['three.js', 'glb', 'vanilla js'],
    blurb:
      'Portfolio of my Communications Lab projects at NYU Abu Dhabi Spring 2026. Built with Three.js, pixel fonts, and a PSP aesthetic',
    selected: false,
    thumb: '/work/commslab.gif', // hover preview rectangle
    previewSwatch: 'sw-4',
    links: {
      live: 'https://dsshji.github.io/personal-website-commslab/',
      code: 'https://github.com/dsshji/personal-website-commslab',
    },
    caseStudy: {
      summary:
        'Portfolio of my Communications Lab projects at NYU Abu Dhabi Spring 2026. Built with Three.js, pixel fonts, and a PSP aesthetic',
      heroMedia: { type: 'embed', src: 'https://dsshji.github.io/personal-website-commslab/', alt: 'CommsLab Portfolio — live', w: 1560, h: 760 /* (optional cropX: px trimmed off each side → bigger site but hides the side menu)  ← w×h = the desktop window the site is laid out at, scaled down into the box. 1560 = narrowest width with all 4 cards in one row (1500 wraps); a smaller h = shorter box / less empty space under short pages. (Add wide: true to let a hero break out of the column.) */ },
      why: [
        'A portfolio for the four works I made in Communications Lab. It looks like a retro y2k / PSP menu, with pixel fonts and electric blue accents, more like a handheld console than a typical portfolio site.',
        'I wanted it minimal: just the works, with enough personality to feel intentional. Each project page has a 3D object that matches its medium: a Walkman for the audio story, a sketchbook for the comic, a VHS camera for the film.',
      ],
      how: [
        'Plain HTML, CSS, JavaScript with no frameworks. Three.js via CDN importmap renders a GLB model per project, matching its medium. A looping background soundtrack with a mute/unmute toggle persists across pages, with pixel-style UI (Press Start 2P and Pixelify Sans), a mouse cursor trail, and clickable 3D models that open the project. Hosted on GitHub Pages.',
      ],
      whatBroke: [
        'Three.js was the trickiest part. I learned it mostly from the official manual: how to set it up, add a canvas and a scene, and then do a simple floating and rotating animation. I didn’t do anything advanced, so the setup code is mostly the manual’s, and it’s the same in ALL the 3D model files.',
        'Each canvas is taken from its own container in the HTML with getElementById, so a model can only use the space inside that container.',
      ],
    },
  },
];

/** Home page shows only the flagged ones, newest first. */
export const SELECTED_PROJECTS = PROJECTS.filter((p) => p.selected);

/** Look up one project by slug (case-study route). */
export const getProject = (slug: string): Project | undefined =>
  PROJECTS.find((p) => p.slug === slug);
