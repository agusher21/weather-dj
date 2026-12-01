import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/kiroween/tombstone-tasks/node_modules/playwright');

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function check(name, condition, detail = '') {
  if (!condition) throw new Error(`FAIL: ${name}${detail ? ' — ' + detail : ''}`);
  console.log(`PASS: ${name}`);
}

function serve() {
  const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
  const server = http.createServer((req, res) => {
    const urlPath = req.url.split('?')[0];
    const filePath = path.join(__dirname, urlPath === '/' ? 'index.html' : urlPath);
    fs.readFile(filePath, (err, data) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'text/plain' });
      res.end(data);
    });
  });
  server.listen(8130, '127.0.0.1');
  return server;
}

async function main() {
  const server = serve();
  const browser = await chromium.launch({
    channel: 'chromium',
    args: ['--autoplay-policy=no-user-gesture-required'],
  });
  const page = await browser.newPage();
  try {
    // CHECK 1: page loads, title correct, city input present
    await page.goto('http://127.0.0.1:8130/');
    const title = await page.title();
    check('CHECK 1a: title contains Weather DJ', title.includes('Weather DJ'), `got "${title}"`);
    const input = await page.$('#city-input');
    check('CHECK 1b: #city-input exists', input !== null);

    // CHECK 2: submit Jakarta, wait for async fetch to settle —
    // #temp-value is static so we can't race on its existence; instead wait
    // until #np-city leaves its initial "—" OR the error card becomes visible.
    await page.fill('#city-input', 'Jakarta');
    await page.dispatchEvent('#search-form', 'submit');
    const which = await Promise.race([
      page.waitForFunction(
        () => { const el = document.getElementById('np-city'); return el && el.textContent.trim() !== '—'; },
        { timeout: 15000 }
      ).then(() => 'loaded'),
      page.waitForSelector('#error-card:not([hidden])', { timeout: 15000 }).then(() => 'error'),
    ]);
    check('CHECK 2: temp-value or error-card appeared', which === 'loaded' || which === 'error', `neither appeared`);
    console.log(`  (resolved via: ${which})`);

    // CHECK 3: visualizer — bars drawn on Play, cleared on Pause
    await page.click('#play-btn');
    await page.waitForTimeout(2000);
    const pixelsPlaying = await page.evaluate(() => {
      const c = document.getElementById('viz-canvas');
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] || d[i + 1] || d[i + 2]) n++;
      return n;
    });
    check('CHECK 3a: visualizer draws bars while playing', pixelsPlaying > 0, `non-transparent pixels: ${pixelsPlaying}`);
    await page.click('#play-btn');
    await page.waitForTimeout(1000);
    const pixelsPaused = await page.evaluate(() => {
      const c = document.getElementById('viz-canvas');
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] || d[i + 1] || d[i + 2]) n++;
      return n;
    });
    check('CHECK 3b: visualizer clears bars when paused', pixelsPaused === 0, `non-transparent pixels: ${pixelsPaused}`);

    // CHECK 4: genre override — BPM changes when a different genre is selected
    const bpmBefore = await page.$eval('#bpm-value', el => el.textContent.trim());
    await page.selectOption('#genre-select', { index: 1 });
    await page.waitForTimeout(500);
    const bpmAfter = await page.$eval('#bpm-value', el => el.textContent.trim());
    check('CHECK 4: BPM changes when genre is overridden', bpmBefore !== bpmAfter, `before: ${bpmBefore}, after: ${bpmAfter}`);

    // CHECK 5: ?city param — navigating to /?city=Tokyo auto-loads Tokyo.
    // #temp-value is static so we cannot race on its existence.  Instead:
    //  - track any outbound request to the geocoding API that contains 'Tokyo'
    //    (proves the ?city param was consumed even when the network is offline)
    //  - wait until #np-city leaves "—" (online) OR #error-card is visible (offline)
    //  - pass if either (a) np-city includes 'tokyo', or (b) error card is up AND
    //    a geocode request for Tokyo was attempted.
    let geocodingAttempted = false;
    const trackRequest = req => {
      if (req.url().includes('geocoding-api.open-meteo.com') && req.url().includes('Tokyo')) {
        geocodingAttempted = true;
      }
    };
    page.on('request', trackRequest);
    page.on('requestfailed', trackRequest);

    await page.goto('http://127.0.0.1:8130/?city=Tokyo');

    const check5which = await Promise.race([
      page.waitForFunction(
        () => { const el = document.getElementById('np-city'); return el && el.textContent.trim() !== '—'; },
        { timeout: 15000 }
      ).then(() => 'loaded'),
      page.waitForSelector('#error-card:not([hidden])', { timeout: 15000 }).then(() => 'offline'),
    ]).catch(() => 'timeout');

    page.off('request', trackRequest);
    page.off('requestfailed', trackRequest);

    const npCityText = await page.$eval('#np-city', el => el.textContent.trim()).catch(() => '');
    const onlinePassed  = npCityText.toLowerCase().includes('tokyo');
    const offlinePassed = check5which === 'offline' && geocodingAttempted;
    const resolvedVia   = onlinePassed ? 'loaded' : offlinePassed ? 'offline-param-consumed' : 'neither';
    console.log(`  (CHECK 5 resolved via: ${resolvedVia})`);
    check('CHECK 5: ?city=Tokyo param auto-loads Tokyo', onlinePassed || offlinePassed,
      `np-city="${npCityText}", errorCard=${check5which === 'offline'}, geocodingAttempted=${geocodingAttempted}`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((e) => { console.error(e.message); process.exit(1); });
