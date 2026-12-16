# Portfolio checklist

## Done (16 Dec)
- [x] One contact pattern: every inner page ends with the same **get in touch →** button to `/contact` (replaced the footer's social links)
- [x] CV page updated from `public/CV.pdf`: Both Sides added, new Design Lab entry (Sep – Dec 2026), pyserial / Raspberry Pi / RS-485 in skills; download button points at `/CV.pdf`
- [x] About photo: top 20% trimmed (CSS only, original file untouched)
- [x] Contact page: kaomoji launch from each link's arrow

## Deploy (site is still black)
- [ ] GitHub → repo **Settings → Pages → Source: GitHub Actions**
- [ ] Push the local commits, then check **Actions → Deploy to GitHub Pages** is green
- [ ] Hard-refresh https://dsshji.github.io/portfolio/

## Your writing
- [ ] Rewrite About — `src/data/about.ts` (`ABOUT_LONG`, `ABOUT_SHORT`)
- [ ] Edit project descriptions — `src/data/projects.ts` (`blurb`, `summary`, `why`, `how`, `whatBroke`)
  - [ ] Both Sides **how**: first paragraph is my summary of the README, check it reads like you
- [ ] Optional: sharper one-liner on home (`ROLE` in `src/data/about.ts`)
- [ ] Optional: add outcomes / context to projects (exhibited where, who played it, which course)

## Media
- [ ] Record the Ladushki playthrough → `public/work/ladushki.mp4`, then set its `heroMedia` (it currently shows an empty "hero image / video" box)
- [ ] Optional: your own Both Sides video → `public/work/bothsides.mp4` (it uses the YouTube cut for now)
- [x] Big gifs converted to mp4 with ffmpeg (`npm` dev dependency `ffmpeg-static`), and the site now uses the mp4s — 90.6 MB → 8.2 MB:
  | mp4 | was (gif) | now |
  |---|---|---|
  | `public/sketches/ascii-colored-mask.mp4` | 29.2 MB | 3.4 MB |
  | `public/work/dotflip.mp4` | 26.8 MB | 0.6 MB |
  | `public/sketches/ascii-quad-mask.mp4` | 16.6 MB | 1.1 MB |
  | `public/work/ladushki-thumb.mp4` | 14.1 MB | 2.9 MB |
  | `public/work/steeros-thumb.mp4` | 3.9 MB | 0.2 MB |
- [x] Deleted the five old gifs above (still in git history)
- [x] Deleted `public/work/STEEROSv1.2.gif` (24 MB, unused)

## Decide
- [ ] `public/CV.pdf` is downloadable by anyone and includes your **phone number and email** (the CV web page leaves the phone off). Keep it, or export a public version without the phone?
- [ ] Optional: "next project →" link at the end of each case study
