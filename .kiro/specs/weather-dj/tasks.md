# Tasks — Weather DJ

Implementation plan in 4 waves, following requirements.md; each task references its requirement number.

## Wave 0 — Foundation

- [x] Repo init + MIT license
- [x] README skeleton
- [x] .kiro steering docs (product, tech, structure)
- [x] Smoke-test-on-save hook
- [x] Spec requirements.md (Req 1–10)
- [ ] Spec design.md
- [ ] Spec tasks.md (this file)

## Wave 1 — Core Files

- [ ] index.html skeleton with all element IDs
- [ ] style.css design tokens + layout
- [ ] app.js weather fetch + genre map + UI wiring
- [ ] audio.js WebAudio engine (genres, drums, bass, chords)
- [ ] sky.js canvas particle sky

## Wave 2 — Features

- [ ] City search + preset chips + ?city param
- [ ] Genre override dropdown
- [ ] Visualizer bars via AnalyserNode
- [ ] Now Playing card
- [ ] Error card + retry button

## Wave 3 — Polish

- [ ] Animation tuning + day/night tint
- [ ] Mobile layout at 560 px
- [ ] Sound-design pass (per-genre mix balance)
- [ ] Keyboard Space play/pause + aria labels

## Wave 4 — Verification

- [ ] smoke-test.mjs (load, Jakarta search, play + visualizer, genre override, ?city param, error path)
- [ ] Run smoke test and fix failures
- [ ] Enable GitHub Pages
- [ ] Final demo check
