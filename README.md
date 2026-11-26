# Weather DJ — the sky is the DJ

Type a city name, and live weather picks the genre. The WebAudio API synthesizes
it entirely in the browser — no samples, no downloads, no login. Rain in Jakarta
becomes lo-fi. A clear sky over Dubai becomes synthwave. A thunderstorm in Tokyo
becomes drum & bass.

## The Frankenstein story

Three things were stitched together that have no business being in the same app:

1. **Live weather data** — Open-Meteo geocoding and forecast APIs, free, no API
   key required. Any city, real conditions, right now.
2. **Generative audio synthesis** — WebAudio oscillators, filters, gain nodes, and
   a custom step sequencer. Zero audio files, zero samples, zero copyrighted
   material. Every sound is computed on the fly.
3. **Canvas particle sky** — a full-screen `requestAnimationFrame` loop that
   renders rain, snow, drifting clouds, sun rays, and lightning flashes to match
   the actual forecast condition.

None of the three is a music app on its own. Together they form a new instrument
that plays the weather.

## How to run

No build step. No install. No API key.

1. Open `index.html` directly in a browser, **or**
2. Serve the folder with any static server:

```
python3 -m http.server
```

Then visit `http://localhost:8000`.

The app needs internet access to call the Open-Meteo API. The canvas sky, UI, and
audio engine all work offline once the page has loaded.

## Condition to genre map

| WMO code    | Condition   | Genre         | BPM |
|-------------|-------------|---------------|-----|
| 0           | Clear sky   | Synthwave     | 112 |
| 1–2         | Cloudy      | Chillhop      |  84 |
| 3           | Overcast    | Ambient       |  70 |
| 45, 48      | Fog         | Drone         |  60 |
| 51–57       | Drizzle     | Lo-fi         |  76 |
| 61–67, 80–82| Rain        | Lo-fi         |  76 |
| 71–77, 85–86| Snow        | Ambient piano |  66 |
| 95–99       | Thunderstorm| Drum & Bass   | 174 |

Temperature nudges the tempo ±6 BPM. Wind speed moves the filter cutoff.

## How Kiro was used

The project was built spec-first inside Kiro:

- **`.kiro/specs/weather-dj/`** holds `requirements.md` (10 EARS-style
  requirements), `design.md` (architecture and module contracts), and `tasks.md`
  (the implementation checklist worked through task by task).
- **`.kiro/steering/`** holds three always-on steering docs — `product.md`,
  `tech.md`, and `structure.md` — that kept every code generation consistent with
  the stack constraints (plain HTML/CSS/JS, no bundler, offline-capable).
- **`.kiro/hooks/`** holds a smoke-test-on-save hook that ran the Playwright test
  automatically after each file save.
- Development happened in small waves with the Kiro CLI, each wave implementing
  one module (`app.js`, `audio.js`, `sky.js`) and verifying it with the Playwright
  smoke test before moving on.

## License

MIT — see [LICENSE](LICENSE).
