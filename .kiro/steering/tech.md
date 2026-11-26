# Weather DJ — Tech Stack

## Stack
Plain HTML, CSS, and vanilla JavaScript. Zero build step, zero bundler, zero transpiler. No npm install required to run the app.

## Fonts and assets
System fonts only — no Google Fonts, no CDN. The app must work fully offline once loaded. No external images or audio files of any kind.

## Source files
| File             | Responsibility |
|------------------|----------------|
| index.html       | Markup, loads the JS modules |
| style.css        | Dark theme, glassmorphism cards, responsive layout |
| app.js           | Weather fetch, condition-to-genre mapping, DOM wiring |
| audio.js         | WebAudio engine: oscillators, filters, sequenced drums, AnalyserNode |
| sky.js           | Full-screen canvas particle system via requestAnimationFrame |
| smoke-test.mjs   | Playwright smoke test, chromium.launch channel chromium, localhost only |

## External APIs
Both are free and require no API key.

- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast?current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`

## Audio rules
- AudioContext is created lazily on the first Play gesture to satisfy browser autoplay policy.
- All sound is produced by oscillators, filters, gain nodes, and a custom step sequencer. No AudioBufferSourceNode loading external files.
- An AnalyserNode feeds frequency data to the visualizer in sky.js.

## UI rules
- Dark theme throughout; glassmorphism cards use backdrop-filter blur and semi-transparent backgrounds.
- Responsive breakpoint at 560 px; all interactive targets are at least 44 px in both dimensions.
- The canvas sky fills the full viewport behind the UI at all times.
