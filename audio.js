'use strict';

const GENRES = {
  synthwave: { bpm: 112, root: 45, scale: [0,2,3,5,7,8,10], chords: [0,8,10,7], bass: [0,null,0,null,2,null,0,null,3,null,2,null,0,null,2,null], kick: [true,false,false,false,true,false,false,false,true,false,false,false,true,false,false,false], snare: [false,false,false,false,true,false,false,false,false,false,false,false,true,false,false,false], hat: [true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true], wave: 'sawtooth', cutoff: 1800 },
  chillhop:  { bpm: 84,  root: 48, scale: [0,2,3,5,7,8,10], chords: [0,5,3,7],  bass: [0,null,null,2,null,null,3,null,null,2,null,null,0,null,null,null], kick: [true,false,false,false,false,false,true,false,true,false,false,false,false,false,false,false], snare: [false,false,false,false,true,false,false,false,false,false,false,false,true,false,false,false], hat: [false,false,true,false,false,false,true,false,false,false,true,false,false,false,true,false], wave: 'triangle', cutoff: 1200 },
  ambient:   { bpm: 70,  root: 50, scale: [0,2,3,5,7,8,10], chords: [0,3,5,7],  bass: [0,null,null,null,3,null,null,null,5,null,null,null,3,null,null,null], kick: [false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false], snare: [false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false], hat: [false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false], wave: 'triangle', cutoff: 900 },
  drone:     { bpm: 60,  root: 43, scale: [0,3,5,7,10],     chords: [0,0,0,0],   bass: [0,null,null,null,0,null,null,null,0,null,null,null,0,null,null,null], kick: [false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false], snare: [false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false], hat: [false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false], wave: 'sawtooth', cutoff: 400 },
  lofi:      { bpm: 76,  root: 47, scale: [0,2,3,5,7,8,10], chords: [0,8,5,3],  bass: [0,null,2,null,null,3,null,null,0,null,2,null,null,3,null,null], kick: [true,false,false,false,false,false,false,false,true,false,false,true,false,false,false,false], snare: [false,false,false,false,true,false,false,false,false,false,false,false,true,false,false,false], hat: [true,false,true,true,false,true,false,true,true,false,true,false,true,true,false,true], wave: 'triangle', cutoff: 1000 },
  piano:     { bpm: 66,  root: 52, scale: [0,2,3,5,7,8,10], chords: [0,5,7,3],  bass: [0,null,null,null,2,null,null,null,3,null,null,null,2,null,null,null], kick: [false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false], snare: [false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false], hat: [false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false], wave: 'triangle', cutoff: 2200 },
  dnb:       { bpm: 174, root: 45, scale: [0,2,3,5,7,8,10], chords: [0,10,8,7], bass: [0,null,0,null,2,null,0,null,null,0,null,2,null,null,0,null], kick: [true,false,false,false,false,false,false,false,false,false,true,false,false,false,false,false], snare: [false,false,false,false,true,false,false,false,false,false,false,false,true,false,false,true], hat: [true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true], wave: 'sawtooth', cutoff: 2400 },
};

let ctx = null, master = null, analyser = null, filter = null, timer = null,
    step = 0, nextTime = 0, currentGenre = null,
    tempC = 20, windKmh = 0, muted = false, volume = 0.7;

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function ensureCtx() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = volume;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1200;
    filter.connect(master);
    master.connect(analyser);
    analyser.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
}

// ── Part 2: synthesized drum and note helpers ─────────────────────────────────

let _noiseBuffer = null;

function noiseBuffer() {
  if (_noiseBuffer) return _noiseBuffer;
  const len = ctx.sampleRate; // 1 second of samples
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  _noiseBuffer = buf;
  return _noiseBuffer;
}

function playKick(t) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, t);
  osc.frequency.exponentialRampToValueAtTime(40, t + 0.12);
  gain.gain.setValueAtTime(0.9, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  osc.connect(gain); gain.connect(filter);
  osc.start(t); osc.stop(t + 0.25);
}

function playSnare(t) {
  // Noise layer
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer();
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass'; bp.frequency.value = 1800;
  const gn = ctx.createGain();
  gn.gain.setValueAtTime(0.5, t);
  gn.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  src.connect(bp); bp.connect(gn); gn.connect(filter);
  src.start(t); src.stop(t + 0.18);
  // Body oscillator
  const osc = ctx.createOscillator();
  const go = ctx.createGain();
  osc.type = 'triangle'; osc.frequency.value = 190;
  go.gain.setValueAtTime(0.25, t);
  go.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
  osc.connect(go); go.connect(filter);
  osc.start(t); osc.stop(t + 0.1);
}

function playHat(t) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer();
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass'; hp.frequency.value = 8000;
  const gn = ctx.createGain();
  gn.gain.setValueAtTime(0.18, t);
  gn.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  src.connect(hp); hp.connect(gn); gn.connect(filter);
  src.start(t); src.stop(t + 0.05);
}

function playBass(t, midi, dur) {
  const osc = ctx.createOscillator();
  const lp = ctx.createBiquadFilter();
  const gn = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.value = midiToFreq(midi);
  lp.type = 'lowpass'; lp.frequency.value = 300;
  gn.gain.setValueAtTime(0.001, t);
  gn.gain.linearRampToValueAtTime(0.35, t + 0.02);    // quick attack
  gn.gain.setValueAtTime(0.35, t + dur - 0.05);
  gn.gain.linearRampToValueAtTime(0.001, t + dur);    // release
  osc.connect(lp); lp.connect(gn); gn.connect(filter);
  osc.start(t); osc.stop(t + dur);
}

function playChord(t, midis, dur) {
  midis.forEach(midi => {
    const osc = ctx.createOscillator();
    const gn = ctx.createGain();
    osc.type = currentGenre.wave;
    osc.frequency.value = midiToFreq(midi);
    osc.detune.value = 4; // +4 cents
    gn.gain.setValueAtTime(0.001, t);
    gn.gain.linearRampToValueAtTime(0.12, t + 0.4);   // slow attack
    gn.gain.setValueAtTime(0.12, t + dur - 0.1);
    gn.gain.linearRampToValueAtTime(0.001, t + dur);  // release
    osc.connect(gn); gn.connect(filter);
    osc.start(t); osc.stop(t + dur);
  });
}

// ── Part 3: scheduler and public API ─────────────────────────────────────────

function effectiveBpm() {
  const g = currentGenre || GENRES.synthwave;
  return Math.round(g.bpm + Math.max(-6, Math.min(6, (tempC - 20) * 0.3)));
}

function stepDur() {
  return 60 / effectiveBpm() / 4; // 16th-note duration in seconds
}

function scheduleStep(s, t) {
  const g = currentGenre;
  if (g.kick[s])  playKick(t);
  if (g.snare[s]) playSnare(t);
  if (g.hat[s])   playHat(t);
  const b = g.bass[s];
  if (b !== null && b !== undefined)
    playBass(t, g.root + g.scale[b % g.scale.length], stepDur() * 0.9);
  if (s % 4 === 0) {
    const chordRoot = g.chords[Math.floor(s / 4) % 4];
    playChord(t, [g.root + chordRoot, g.root + chordRoot + 3, g.root + chordRoot + 7], stepDur() * 4);
  }
}

function scheduler() {
  while (nextTime < ctx.currentTime + 0.12) {
    scheduleStep(step, nextTime);
    step = (step + 1) % 16;
    nextTime += stepDur();
  }
}

function applyWeatherToFilter() {
  filter.frequency.value = Math.max(400, Math.min(6000,
    (currentGenre ? currentGenre.cutoff : 1200) + windKmh * 40
  ));
}

const WeatherAudio = {
  start(genreEntry) {
    ensureCtx();
    currentGenre = GENRES[genreEntry.genre] || GENRES.synthwave;
    applyWeatherToFilter();
    step = 0;
    nextTime = ctx.currentTime + 0.1;
    if (timer) clearInterval(timer);
    timer = setInterval(scheduler, 25);
  },
  stop() {
    if (timer) { clearInterval(timer); timer = null; }
  },
  setGenre(genreKey) {
    if (GENRES[genreKey]) { currentGenre = GENRES[genreKey]; applyWeatherToFilter(); }
  },
  setWeatherSeed(t, w) {
    tempC = t; windKmh = w;
    if (filter) applyWeatherToFilter();
  },
  setVolume(v) {
    volume = v;
    if (master) master.gain.value = muted ? 0 : volume;
  },
  toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : volume;
    return muted;
  },
  thunder() {
    if (!ctx) return; // audio not started yet — stay silent, never throw
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 120;
    const g = ctx.createGain();
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0.6, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 2.5);
    src.connect(lp); lp.connect(g); g.connect(master);
    src.start(t); src.stop(t + 2.6);
  },
  getAnalyser() { return analyser; },
};

window.WeatherAudio = WeatherAudio;
