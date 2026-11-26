# Design — Weather DJ

Static single-page app served from one HTML file with no backend and no build step.
Three modules handle distinct concerns: app.js owns network fetch, condition-to-genre mapping,
and all DOM interaction; audio.js owns the WebAudio engine; sky.js owns the canvas particle sky.

## Architecture

```
index.html
├── style.css
├── app.js ──→ GET geocoding-api.open-meteo.com/v1/search
│          ──→ GET api.open-meteo.com/v1/forecast
│          ──→ audio.js : setGenre(genre, bpm), setWeatherSeed(temp, wind)
│          ──→ sky.js   : setCondition(weatherCode, isNight)
│          ←── audio.js : getAnalyser() → AnalyserNode (for visualizer)
├── audio.js
└── sky.js
```

## Condition to genre map

| WMO code       | Condition    | Genre         | BPM |
|----------------|--------------|---------------|-----|
| 0              | Clear sky    | Synthwave     | 112 |
| 1–2            | Cloudy       | Chillhop      |  84 |
| 3              | Overcast     | Ambient       |  70 |
| 45, 48         | Fog          | Drone         |  60 |
| 51–57          | Drizzle      | Lo-fi         |  76 |
| 61–67, 80–82   | Rain         | Lo-fi         |  76 |
| 71–77, 85–86   | Snow         | Ambient Piano |  66 |
| 95–99          | Thunderstorm | Drum & Bass   | 174 |

## Audio engine

Each genre is defined by a config object with these fields: `tempo` (BPM), `rootNote` (MIDI note number), `scale` (array of minor-scale intervals in semitones), `chords` (4-element array of scale degrees for a chord progression), `bassPattern` (16-step array of scale-degree indices or rests), and `drumPattern` (object with `kick`, `snare`, and `hat` arrays of 16 booleans).

All sound is synthesized from oscillators and noise buffers — no audio samples or AudioBufferSourceNode loading external files. Chords use three stacked OscillatorNodes (root, third, fifth) routed through individual GainNodes into a master GainNode. Bass uses a single OscillatorNode one octave below the chord root. Drums use a short noise buffer shaped with an exponential gain envelope: kick is low-passed at 80 Hz, snare is band-passed near 1 kHz, hi-hat is high-passed at 7 kHz.

A single BiquadFilterNode (type `lowpass`) sits between the instrument mix and the master GainNode; its `frequency` cutoff is mapped linearly from wind speed (0–80 km/h → 400–8000 Hz), so calm weather sounds muffled and stormy weather sounds bright. Actual playback tempo is `genreBPM + clamp(tempC / 5, −6, 6)`, nudging the beat faster in heat and slower in cold.

The engine exposes: `start()` (creates AudioContext on first call, begins the step sequencer), `stop()` (stops all nodes cleanly), `setGenre(name)` (loads the config object for that genre and resets the sequencer), `setVolume(level)` (sets master gain, 0–1), `setWeatherSeed(tempC, windKmh)` (recalculates filter cutoff and tempo nudge), and `getAnalyser()` (returns the AnalyserNode wired just before master gain).

## Sky system

sky.js owns a full-screen canvas behind the UI. One particle system per condition: rain streaks, snowflakes, drifting cloud puffs, sun rays, and a lightning flash plus thunder rumble via filtered noise. A requestAnimationFrame loop runs at all times. Switching condition cross-fades the particle pools over 1.5 s. Day/night tint comes from the city's local hour in the forecast timezone field. The module exposes setCondition(code, isNight).

## Visualizer

app.js calls getAnalyser() once after the user presses Play. Each animation frame it reads frequency data via getByteFrequencyData and draws vertical bars along the bottom of the viewport on a separate canvas overlay. Bars are hidden while music is stopped.

## Error handling

If geocoding returns no results, the error card shows "City not found" and focus returns to the search field. If the forecast fetch fails, the card shows "Weather is offline right now" with a Retry button that re-runs the full fetch. The sky canvas keeps animating during both error states. All fetch calls are wrapped so no promise rejection goes uncaught.
