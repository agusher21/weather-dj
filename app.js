'use strict';

const GENRE_MAP = [
  { codes: [0],                               condition: 'Clear sky',    genre: 'synthwave', label: 'Synthwave',    bpm: 112 },
  { codes: [1, 2],                            condition: 'Cloudy',       genre: 'chillhop',  label: 'Chillhop',     bpm:  84 },
  { codes: [3],                               condition: 'Overcast',     genre: 'ambient',   label: 'Ambient',      bpm:  70 },
  { codes: [45, 48],                          condition: 'Fog',          genre: 'drone',     label: 'Drone',        bpm:  60 },
  { codes: [51, 53, 55, 56, 57],             condition: 'Drizzle',      genre: 'lo-fi',     label: 'Lo-fi',        bpm:  76 },
  { codes: [61, 63, 65, 66, 67, 80, 81, 82], condition: 'Rain',         genre: 'lo-fi',     label: 'Lo-fi',        bpm:  76 },
  { codes: [71, 73, 75, 77, 85, 86],         condition: 'Snow',         genre: 'piano',     label: 'Ambient Piano',bpm:  66 },
  { codes: [95, 96, 99],                      condition: 'Thunderstorm', genre: 'dnb',       label: 'Drum & Bass',  bpm: 174 },
];

function genreForCode(code) {
  return GENRE_MAP.find(e => e.codes.includes(code)) || GENRE_MAP[2]; // default: overcast/ambient
}

function conditionText(code) {
  if (code === 0)                                        return 'Clear sky';
  if (code === 1)                                        return 'Mainly clear';
  if (code === 2)                                        return 'Partly cloudy';
  if (code === 3)                                        return 'Overcast';
  if (code === 45 || code === 48)                        return 'Fog';
  if (code >= 51 && code <= 57)                          return 'Drizzle';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'Rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86)  return 'Snow';
  if (code >= 95 && code <= 99)                          return 'Thunderstorm';
  return 'Unknown';
}

const state = {
  city: null, country: '', tempC: null, code: null,
  windKmh: null, humidity: null, localHour: null,
  genreOverride: 'auto', playing: false,
};

const $ = (id) => document.getElementById(id);

async function geocodeCity(name) {
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=5&language=en&format=json`);
  const data = await res.json();
  if (!data.results || data.results.length === 0) throw new Error('City not found');
  return data.results[0];
}

async function fetchWeather(lat, lon) {
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`);
  if (!res.ok) throw new Error(`Weather fetch failed: ${res.status}`);
  return res.json();
}

function effectiveGenre() {
  if (state.genreOverride !== 'auto') {
    return GENRE_MAP.find(e => e.genre === state.genreOverride) || genreForCode(state.code);
  }
  return genreForCode(state.code);
}

function updateUI() {
  $('city-name').textContent    = state.city;
  $('country-name').textContent = state.country;
  $('temp-value').textContent   = Math.round(state.tempC);
  $('condition-text').textContent = conditionText(state.code);
  $('wind-value').textContent   = state.windKmh;
  $('humidity-value').textContent = state.humidity;
  $('code-value').textContent   = state.code;
  $('fetch-time').textContent   = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const eg = effectiveGenre();
  $('genre-name').textContent   = eg.label;
  const nudgedBpm = Math.round(eg.bpm + Math.max(-6, Math.min(6, (state.tempC - 20) * 0.3)));
  $('bpm-value').textContent    = nudgedBpm;
  $('np-city').textContent      = state.city;
  document.querySelectorAll('#genre-map tr[data-code]').forEach(row => {
    const codes = row.dataset.code.split(',').map(Number);
    row.classList.toggle('active', codes.includes(state.code));
  });
  $('error-card').hidden = true;
  const isNight = state.localHour < 6 || state.localHour >= 18;
  WeatherSky.setCondition(state.code, isNight);
}

async function loadCity(name) {
  try {
    $('error-card').hidden = true;
    const place = await geocodeCity(name);
    const data  = await fetchWeather(place.latitude, place.longitude);
    state.city      = place.name;
    state.country   = place.country || '';
    state.tempC     = data.current.temperature_2m;
    state.code      = data.current.weather_code;
    state.windKmh   = data.current.wind_speed_10m;
    state.humidity  = data.current.relative_humidity_2m;
    state.localHour = new Date(data.current.time).getHours();
    updateUI();
    WeatherAudio.setWeatherSeed(state.tempC, state.windKmh);
    if (state.playing) WeatherAudio.setGenre(effectiveGenre().genre);
  } catch (err) {
    showError(
      err.message === 'City not found'
        ? 'City not found — try another name.'
        : 'Weather is offline right now. Check your connection and try again.'
    );
  }
}

function showError(message) {
  $('error-title').textContent   = 'Something went wrong';
  $('error-message').textContent = message;
  $('error-card').hidden = false;
}

function togglePlay() {
  if (!state.playing) {
    WeatherAudio.start(effectiveGenre());
    state.playing = true;
    requestAnimationFrame(vizLoop);
    $('play-btn').textContent = '⏸ Pause';
    $('play-btn').setAttribute('aria-pressed', 'true');
  } else {
    WeatherAudio.stop();
    state.playing = false;
    $('play-btn').textContent = '▶ Play';
    $('play-btn').setAttribute('aria-pressed', 'false');
  }
}

const vizCanvas = document.getElementById('viz-canvas');
const vizCtx = vizCanvas.getContext('2d');
function resizeViz() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  vizCanvas.width = vizCanvas.clientWidth * dpr;
  vizCanvas.height = vizCanvas.clientHeight * dpr;
  vizCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeViz);
resizeViz();
const vizLevels = new Array(48).fill(0);

function drawViz() {
  if (!state.playing) {
    vizCtx.clearRect(0, 0, vizCanvas.clientWidth, vizCanvas.clientHeight);
    vizLevels.fill(0);
    return;
  }
  const an = WeatherAudio.getAnalyser();
  if (!an) {
    vizCtx.clearRect(0, 0, vizCanvas.clientWidth, vizCanvas.clientHeight);
    return;
  }
  const data = new Uint8Array(an.frequencyBinCount);
  an.getByteFrequencyData(data);
  const W = vizCanvas.clientWidth, H = vizCanvas.clientHeight, bars = 48, step = Math.floor(data.length / bars);
  vizCtx.clearRect(0, 0, W, H);
  const grad = vizCtx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, '#22e6ff');
  grad.addColorStop(1, '#ff3ea5');
  vizCtx.fillStyle = grad;
  for (let i = 0; i < bars; i++) {
    const target = data[i * step] / 255;
    if (target > vizLevels[i]) vizLevels[i] = target;
    else vizLevels[i] *= 0.82;
    const h = Math.max(2, vizLevels[i] * H);
    const w = W / bars - 2;
    vizCtx.fillRect(i * (W / bars) + 1, H - h, w, h);
  }
}

function vizLoop() {
  drawViz();
  if (state.playing) requestAnimationFrame(vizLoop);
}

function init() {
  const urlCity = new URLSearchParams(location.search).get('city');
  WeatherAudio.setVolume($('volume-slider').value / 100);

  $('search-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const value = $('city-input').value.trim();
    if (value) loadCity(value);
  });

  document.querySelectorAll('#preset-chips button').forEach((btn) => {
    btn.addEventListener('click', () => loadCity(btn.dataset.city));
  });

  $('play-btn').addEventListener('click', togglePlay);

  $('volume-slider').addEventListener('input', (e) => {
    WeatherAudio.setVolume(e.target.value / 100);
  });

  $('mute-btn').addEventListener('click', () => {
    const muted = WeatherAudio.toggleMute();
    $('mute-btn').textContent = muted ? '🔇 Muted' : '🔊 Sound on';
  });

  $('genre-select').addEventListener('change', (e) => {
    const value = e.target.value;
    state.genreOverride = value;
    updateUI();
    if (state.playing) WeatherAudio.setGenre(effectiveGenre().genre);
  });

  $('retry-btn').addEventListener('click', () => loadCity(state.city || 'Jakarta'));

  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space') return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA' || t.tagName === 'BUTTON')) return;
    e.preventDefault();
    togglePlay();
  });

  loadCity(urlCity || 'Jakarta');
}

document.addEventListener('DOMContentLoaded', init);
