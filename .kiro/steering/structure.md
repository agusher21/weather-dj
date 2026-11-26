# Weather DJ — Repo Structure

## Root layout
```
weather-dj/
  index.html          # entry point
  style.css
  app.js              # fetch + mapping + DOM
  audio.js            # WebAudio engine
  sky.js              # canvas sky
  smoke-test.mjs      # Playwright smoke test
  README.md
  LICENSE             # MIT
  .gitignore          # node_modules only
  .kiro/
    steering/         # product.md, tech.md, structure.md
    hooks/
    specs/
      weather-dj/
```

## .kiro commit rule
The `.kiro/` directory must stay committed to the repository and must NEVER be added to `.gitignore`. Excluding it is a Kiroween disqualification risk.

## Module responsibilities
- **app.js** owns all network requests, the condition-to-genre mapping, and every DOM read/write.
- **audio.js** owns all WebAudio objects and exposes four functions: `start()`, `stop()`, `setGenre(genre, bpm)`, `setVolume(0–1)`.
- **sky.js** owns the canvas and exposes one function: `setCondition(weatherCode, isNight)`.

## State ownership
State lives in app.js only. audio.js and sky.js are pure output modules — they never fetch the network and never write to the DOM outside their own canvas.

## Code style
- Keep functions small and named in plain English.
- UI-facing copy may mix short Indonesian and English (the project's intended bilingual tone).
- No classes required; module-level closures are fine for encapsulation.
- No TypeScript, no JSDoc types required, but inline comments are welcome on non-obvious logic.
