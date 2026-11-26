# Weather DJ — Product

## What it is
Weather DJ is a browser-only web app that turns live weather into live music. Type a city name, get real weather from Open-Meteo, and the app synthesizes a matching music genre entirely in the browser using the WebAudio API. No downloads, no logins, no API keys, no backend.

## Core loop
1. User types a city and submits.
2. App fetches live weather (condition, temperature, wind, humidity).
3. Condition maps to a genre and BPM.
4. User presses Play.
5. Animated canvas sky matches the real weather condition.
6. Synthesized music plays and a visualizer pulses in sync.

## Condition to genre map
| Condition       | Genre          | BPM |
|-----------------|----------------|-----|
| Clear sky       | Synthwave      | 112 |
| Cloudy          | Chillhop       |  84 |
| Overcast        | Ambient        |  70 |
| Fog             | Drone          |  60 |
| Drizzle / Rain  | Lo-fi          |  76 |
| Snow            | Ambient Piano  |  66 |
| Thunderstorm    | Drum & Bass    | 174 |

## Audience
Hackathon judges evaluating the Kiroween 2026 Frankenstein category, plus casual users who want a novel weather experience.

## Tone
Playful, neon, alive. Motion everywhere — the sky animates, the visualizer moves, the UI never sits still. Dark theme with glassmorphic cards.

## Hard constraints
- Static site: one HTML file, no build step, no server.
- All audio synthesized via WebAudio — zero copyrighted samples or audio files.
- Audio starts only on explicit user gesture (the Play button).
- No third-party trademarks in names or copy.
- Responsive at 560 px and below with 44 px minimum touch targets.
