'use strict';

const canvas = document.getElementById('sky');
const skyCtx = canvas.getContext('2d');

let W = 0, H = 0, code = 0, isNight = false, particles = [], flash = 0, lastFlash = 0;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  W = window.innerWidth;
  H = window.innerHeight;
}

window.addEventListener('resize', resize);
resize();

function makeParticle() {
  const r = () => Math.random();
  if (code >= 51 && code <= 67) // drizzle / rain
    return { x: r() * W, y: r() * H, len: 12 + r() * 10, speed: 9 + r() * 6, kind: 'rain' };
  if (code >= 71 && code <= 77) // snow
    return { x: r() * W, y: r() * H, r: 1.5 + r() * 2.5, speed: 0.5 + r() * 1, drift: (r() - 0.5) * 0.8, kind: 'snow' };
  if (code >= 2 && code <= 3) {  // cloudy / overcast — puffy cluster, not a round blob
    const rad = 40 + r() * 50;
    const puffs = [
      { dx: -0.95 * rad, dy:  0.12 * rad, pr: 0.55 * rad },
      { dx: -0.35 * rad, dy: -0.28 * rad, pr: 0.72 * rad },
      { dx:  0.30 * rad, dy: -0.12 * rad, pr: 0.66 * rad },
      { dx:  0.90 * rad, dy:  0.14 * rad, pr: 0.50 * rad },
    ];
    return { x: r() * W, y: r() * H * 0.7, r: rad, speed: 0.2 + r() * 0.4, kind: 'cloud', puffs };
  }
  if (code === 45 || code === 48) // fog
    return { x: r() * W, y: r() * H, r: 60 + r() * 60, speed: 0.1 + r() * 0.2, kind: 'fog' };
  if (code >= 95 && code <= 99) // thunderstorm — treat as rain for particles
    return { x: r() * W, y: r() * H, len: 12 + r() * 10, speed: 9 + r() * 6, kind: 'rain' };
  // clear sky — stars only at night
  return { x: r() * W, y: r() * H, r: 1 + r() * 1.5, speed: 0.1, kind: 'star' };
}

function seedParticles() {
  particles = [];
  let count = 0;
  if (code >= 95 && code <= 99)       count = 100; // thunderstorm rain
  else if (code >= 51 && code <= 67)  count = 120; // rain
  else if (code >= 71 && code <= 77)  count = 90;  // snow
  else if (code >= 2  && code <= 3)   count = 12;  // cloud
  else if (code === 45 || code === 48) count = 10; // fog
  else                                 count = 60;  // clear — stars
  for (let i = 0; i < count; i++) particles.push(makeParticle());
}

function skyGradient() {
  const g = skyCtx.createLinearGradient(0, 0, 0, H);
  if (isNight) {
    g.addColorStop(0, '#070714');
    g.addColorStop(1, '#101030');
  } else if (code >= 2 && code <= 3 || code === 45 || code === 48) {
    g.addColorStop(0, '#232338');
    g.addColorStop(1, '#3d3d5c');
  } else {
    g.addColorStop(0, '#1a2a6c');
    g.addColorStop(1, '#4a90d9');
  }
  return g;
}

function drawSun() {
  if ((code !== 0 && code !== 1) || isNight) return;
  const cx = W - 80, cy = 80, r = 36, now = Date.now();
  // glow halo
  const halo = skyCtx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 2.2);
  halo.addColorStop(0, 'rgba(255, 240, 160, 0.45)');
  halo.addColorStop(1, 'rgba(255, 200, 60, 0)');
  skyCtx.beginPath();
  skyCtx.arc(cx, cy, r * 2.2, 0, Math.PI * 2);
  skyCtx.fillStyle = halo;
  skyCtx.fill();
  // sun disc
  const disc = skyCtx.createRadialGradient(cx, cy, 0, cx, cy, r);
  disc.addColorStop(0, 'rgba(255, 255, 220, 1)');
  disc.addColorStop(1, 'rgba(255, 200, 60, 0.9)');
  skyCtx.beginPath();
  skyCtx.arc(cx, cy, r, 0, Math.PI * 2);
  skyCtx.fillStyle = disc;
  skyCtx.fill();
  // soft rotating rays
  const angle = (now / 8000) * Math.PI * 2;
  skyCtx.save();
  skyCtx.translate(cx, cy);
  skyCtx.strokeStyle = 'rgba(255, 230, 100, 0.18)';
  skyCtx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = angle + (i * Math.PI) / 4;
    skyCtx.beginPath();
    skyCtx.moveTo(Math.cos(a) * (r + 6), Math.sin(a) * (r + 6));
    skyCtx.lineTo(Math.cos(a) * (r + 28), Math.sin(a) * (r + 28));
    skyCtx.stroke();
  }
  skyCtx.restore();
}

function drawParticle(p) {
  skyCtx.save();
  if (p.kind === 'rain') {
    skyCtx.strokeStyle = 'rgba(180, 200, 255, 0.5)';
    skyCtx.lineWidth = 1;
    skyCtx.beginPath();
    skyCtx.moveTo(p.x, p.y);
    skyCtx.lineTo(p.x - 4, p.y + p.len);
    skyCtx.stroke();
  } else if (p.kind === 'snow') {
    skyCtx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    skyCtx.beginPath();
    skyCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    skyCtx.fill();
  } else if (p.kind === 'cloud') {
    // ONE merged silhouette: all puffs + flat base in a single path, filled
    // once — no internal edges, so it reads as one cumulus, not discs
    skyCtx.beginPath();
    for (const pf of p.puffs) {
      skyCtx.moveTo(p.x + pf.dx + pf.pr, p.y + pf.dy);
      skyCtx.arc(p.x + pf.dx, p.y + pf.dy, pf.pr, 0, Math.PI * 2);
    }
    const bx0 = p.x - 1.15 * p.r, bx1 = p.x + 1.15 * p.r;
    const byTop = p.y + 0.22 * p.r, byBot = p.y + 0.77 * p.r;
    skyCtx.moveTo(bx0, byTop);
    skyCtx.lineTo(bx1, byTop);
    skyCtx.lineTo(bx1, byBot);
    skyCtx.lineTo(bx0, byBot);
    skyCtx.closePath();
    skyCtx.fillStyle = 'rgba(235, 240, 255, 0.30)';
    skyCtx.fill();
    // one soft top highlight, no per-disc outlines
    skyCtx.beginPath();
    skyCtx.ellipse(p.x - 0.1 * p.r, p.y - 0.18 * p.r, 0.9 * p.r, 0.32 * p.r, 0, 0, Math.PI * 2);
    skyCtx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    skyCtx.fill();
  } else if (p.kind === 'fog') {
    const alpha = 0.10;
    const blob = skyCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
    blob.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    blob.addColorStop(1, 'rgba(255, 255, 255, 0)');
    skyCtx.beginPath();
    skyCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    skyCtx.fillStyle = blob;
    skyCtx.fill();
  } else if (p.kind === 'star') {
    const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(Date.now() / 900 + p.x));
    skyCtx.fillStyle = `rgba(255, 255, 255, ${twinkle})`;
    skyCtx.beginPath();
    skyCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    skyCtx.fill();
  }
  skyCtx.restore();
}

function stepParticle(p) {
  if (p.kind === 'rain') {
    p.y += p.speed;
    p.x -= 1;
    if (p.y > H) { p.y = -p.len; p.x = Math.random() * W; }
  } else if (p.kind === 'snow') {
    p.y += p.speed;
    p.x += Math.sin(Date.now() / 1000 + p.drift) * 0.4;
    if (p.y > H) { p.y = -p.r; p.x = Math.random() * W; }
  } else if (p.kind === 'cloud' || p.kind === 'fog') {
    p.x += p.speed;
    if (p.x > W + p.r) p.x = -p.r;
  }
  // stars don't move
}

function frame(now) {
  skyCtx.fillStyle = skyGradient();
  skyCtx.fillRect(0, 0, W, H);
  if (code >= 95 && now - lastFlash > 4000 + Math.random() * 6000) {
    flash = 1;
    if (typeof WeatherAudio !== 'undefined' && WeatherAudio.thunder) WeatherAudio.thunder();
    lastFlash = now;
  }
  if (flash > 0) {
    skyCtx.fillStyle = `rgba(255, 255, 255, ${flash * 0.25})`;
    skyCtx.fillRect(0, 0, W, H);
    flash -= 0.08;
  }
  drawSun();
  for (const p of particles) {
    stepParticle(p);
    drawParticle(p);
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

const WeatherSky = {
  setCondition(c, night) {
    code = c;
    isNight = night;
    seedParticles();
  }
};

window.WeatherSky = WeatherSky;
