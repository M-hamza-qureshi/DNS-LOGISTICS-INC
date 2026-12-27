// Browser checks. Usage: node tests/e2e.mjs <layout [widths]|links|form|menu|motion|journey|mobile|parts>   (server running on :4310, or BASE_URL)
import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE_URL || 'http://localhost:4310';
const part = process.argv[2];
const routes = ['/', '/about', '/fleet', '/services', '/safety', '/team', '/contact', '/privacy', '/terms'];
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
let failed = 0;
const check = (ok, name, extra = '') => { if (!ok) failed++; if (!ok || !name.startsWith('.')) console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? `  ${extra}` : ''}`); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function open(width, { reduced = false, intro = false, touch = width < 700 } = {}) {
  const page = await (await browser.createBrowserContext()).newPage();
  page.problems = [];
  page.on('console', (m) => ['error', 'warn'].includes(m.type()) && !/google/i.test(m.location().url ?? '') && page.problems.push(m.text()));
  page.on('pageerror', (e) => page.problems.push(String(e)));
  page.on('response', (r) => r.status() >= 400 && r.url().startsWith(BASE) && !r.url().includes('/api/') && page.problems.push(`${r.status()} ${r.url()}`));
  await page.setViewport({ width, height: width < 700 ? 780 : 900, isMobile: touch, hasTouch: touch });
  if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  if (!intro) await page.evaluateOnNewDocument(() => sessionStorage.setItem('dns-intro-seen', '1'));
  return page;
}
const go = (page, path) => page.goto(BASE + path, { waitUntil: 'domcontentloaded' }).then(() => page.waitForSelector('main h1'));

if (part === 'layout') {
  for (const width of (process.argv[3] || '360,768,1024,1920').split(',').map(Number)) {
    const page = await open(width);
    for (const route of routes) {
      await go(page, route); await wait(250);
      const r = await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 90)); }
        await new Promise((r) => setTimeout(r, 300));
        const imgs = [...document.images].filter((i) => i.offsetParent && i.getBoundingClientRect().width);
        return { over: document.documentElement.scrollWidth - innerWidth, broken: imgs.filter((i) => i.complete && !i.naturalWidth).map((i) => i.src), noAlt: imgs.filter((i) => !i.hasAttribute('alt')).length, h1: document.querySelectorAll('h1').length,
          wide: [...document.querySelectorAll('main h1,main h2,main h3,main a,main button,main p')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.right > innerWidth + 1 || b.left < -1) && !e.closest('[aria-hidden], [data-track]'); }).map((e) => e.textContent.slice(0, 30)) };
      });
      check(r.over <= 0 && !r.broken.length && !r.noAlt && r.h1 === 1 && !r.wide.length, `${width} ${route}`, r.over > 0 || r.broken.length || r.wide.length || r.h1 !== 1 ? JSON.stringify(r) : '');
    }
    check(!page.problems.length, `${width} console clean`, page.problems.join(' | '));
  }
}
if (part === 'links') {
  const page = await open(1440);
  const seen = new Map(); const external = new Set(); let dead = 0;
  for (const route of routes) {
    await go(page, route);
    for (const href of await page.$$eval('a', (as) => as.map((a) => a.getAttribute('href')))) {
      if (!href || href === '#') dead++;
      else if (href.startsWith('tel:')) check(['8018669968', ...(route === '/team' ? ['9183011223', '9712399910', '4357709574'] : [])].includes(href.slice(6)), '.tel', href);
      else if (href.startsWith('mailto:')) check(/^mailto:[^@\s]+@[^@\s]+\.[a-z]+$/.test(href), 'email link', href);
      else if (/^https?:/.test(href)) external.add(href);
      else seen.set(href.startsWith('#') ? route + href : href, route);
    }
  }
  check(!dead, 'no empty links');
  for (const href of seen.keys()) {
    const [path, hash] = href.split('#');
    const status = (await fetch(BASE + path)).status;
    await go(page, href);
    const ok = status === 200 && (!hash || await page.waitForSelector(`[id="${hash}"]`, { timeout: 4000 }).then(() => true, () => false));
    check(ok, `internal ${href}`, String(status));
  }
  for (const href of external) check((await fetch(href)).ok, `external ${href}`);
  await go(page, '/');
  for (const [label, path] of [['About', '/about'], ['Our Fleet', '/fleet'], ['Services', '/services'], ['Safety', '/safety'], ['Our Team', '/team'], ['Contact', '/contact'], ['Home', '/']]) {
    await page.evaluate((l) => [...document.querySelectorAll('header nav a')].find((a) => a.textContent.trim() === l).click(), label);
    await page.waitForFunction((p) => location.pathname === p && document.querySelector('header nav [aria-current=page]')?.getAttribute('href') === p, { timeout: 5000 }, path);
    await wait(400);
    check(await page.evaluate(() => scrollY) === 0, `nav ${label}`, await page.title());
  }
  await page.evaluate(() => document.querySelector('a[href="/fleet#hotshot"]').click());
  await page.waitForSelector('#hotshot'); await wait(900);
  check(Math.abs(await page.$eval('#hotshot', (e) => e.getBoundingClientRect().top) - 88) < 60, 'fleet card lands on its section');
  await page.evaluate(() => document.querySelector('#hotshot a[href*="equipment="]').click());
  await page.waitForSelector('#equipment'); await wait(700);
  check(await page.$eval('input[name=equipment]:checked', (e) => e.value) === '50 FT Step Deck Hotshot', 'quote button preselects equipment');
  check((await fetch(`${BASE}/nope`)).status === 404, 'unknown URL returns 404');
  check(!page.problems.length, 'console clean', page.problems.join(' | '));
}
if (part === 'form') {
  const page = await open(390);
  await go(page, '/contact'); await page.waitForSelector('form');
  const submit = () => page.$eval('form button[type=submit]', (b) => b.click());
  await submit(); await page.waitForSelector('#fullName-error');
  check((await page.$$('form [aria-invalid=true]')).length === 11, 'empty submit flags all 11 required fields', String((await page.$$('form [aria-invalid=true]')).length));
  await page.type('#email', 'bad@'); await page.type('#phone', '555'); await submit(); await wait(200);
  check(/valid email/.test(await page.$eval('#email-error', (e) => e.textContent)), 'email validation');
  check(/10-digit/.test(await page.$eval('#phone-error', (e) => e.textContent)), 'phone validation');
  const set = async (id, v) => { await page.$eval(id, (e) => { e.value = ''; }); await page.type(id, v); };
  await set('#fullName', 'Test Shipper'); await set('#email', 'shipper@example.com'); await set('#phone', '(801) 555-0123');
  await set('#pickupCity', 'Logan'); await page.select('#pickupState', 'UT'); await set('#deliveryCity', 'Boise'); await page.select('#deliveryState', 'ID');
  await page.$eval('#pickupDate', (e) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, new Date(Date.now() + 864e5 * 3).toISOString().slice(0, 10)); e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.$eval('input[name=equipment][value="Power Only"]', (e) => e.click()); await set('#freightType', 'Loaded flatbed'); await set('#weight', '42,000');
  await submit(); await page.waitForSelector('form [role=alert]', { timeout: 6000 });
  check(/not sent/.test(await page.$eval('[role=alert]', (e) => e.textContent)), 'unconfigured email shows a real error, never success');
  check(await page.$eval('#fullName', (e) => e.value) === 'Test Shipper', 'entries kept after a failure');
  await page.setRequestInterception(true);
  page.on('request', (r) => r.url().endsWith('/api/quote') ? setTimeout(() => r.respond({ status: 200, contentType: 'application/json', body: '{"ok":true}' }), 700) : r.continue());
  await submit(); await wait(250);
  check(/Sending/.test(await page.$eval('form button[type=submit]', (b) => b.textContent)), 'loading state');
  await page.waitForSelector('[role=status]', { timeout: 5000 });
  check(/Request sent/i.test(await page.$eval('[role=status]', (e) => e.textContent)), 'success state after server confirms');
  const own = page.problems.filter((p) => !/503/.test(p));
  check(!own.length, 'console clean apart from the expected 503', own.join(' | '));
}
if (part === 'menu') {
  const page = await open(390);
  await go(page, '/'); await page.click('header button[aria-controls=mobile-menu]'); await wait(900);
  check(await page.$eval('header button[aria-controls=mobile-menu]', (b) => b.getAttribute('aria-expanded')) === 'true', 'mobile menu opens');
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT, type: 'jpeg' });
  await page.evaluate(() => [...document.querySelectorAll('#mobile-menu nav a')][2].click()); await wait(1200);
  check(await page.evaluate(() => location.pathname === '/fleet' && !document.querySelector('#mobile-menu') && document.documentElement.style.overflow === ''), 'menu link navigates and closes');
  await page.click('header button[aria-controls=mobile-menu]'); await wait(700); await page.keyboard.press('Escape'); await wait(900);
  check(!(await page.$('#mobile-menu')), 'Escape closes the menu');
  check(!page.problems.length, 'console clean', page.problems.join(' | '));
}
if (part === 'motion') {
  let page = await open(1440, { intro: true });
  await page.evaluateOnNewDocument(() => { window.cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
  await go(page, '/');
  check(await page.evaluate(() => /DNS Logistics Inc/.test(document.querySelector('[data-loader]')?.textContent ?? '')), 'branded loader shows');
  await wait(2600);
  check(await page.evaluate(() => !document.querySelector('[data-loader]')), 'loader clears');
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 250)); } });
  const cls = await page.evaluate(() => window.cls); check(cls < 0.1, 'layout shift under 0.1', cls.toFixed(4));
  await wait(1200);
  const hidden = await page.evaluate(() => [...document.querySelectorAll('main h2, main h3, main p, main li')].filter((e) => { for (let n = e; n && n.tagName !== 'MAIN'; n = n.parentElement) if (getComputedStyle(n).opacity === '0' && !n.closest('[aria-hidden]')) return true; return false; }).length);
  check(hidden === 0, 'nothing left invisible after scrolling', String(hidden));
  page = await open(1440, { reduced: true, intro: true }); await go(page, '/'); await wait(700);
  check(await page.evaluate(() => !document.querySelector('[data-loader]')), 'reduced motion skips the loader');
  check(!page.problems.length, 'console clean', page.problems.join(' | '));
}
if (part === 'journey') {
  // Desktop: pinned horizontal track, scrubbed truck. argv[3] = WIDTHxHEIGHT
  const [w, h] = (process.argv[3] || '1440x900').split('x').map(Number);
  const page = await open(w); await page.setViewport({ width: w, height: h });
  await go(page, '/'); await page.waitForSelector('#journey[data-mode=pin]'); await wait(900);
  const state = () => page.evaluate(() => {
    const q = (s) => document.querySelector(s); const x = (e) => e.getBoundingClientRect();
    const t = x(q('[data-track]')); const s = x(q('[data-truck=small]')); const b = x(q('[data-truck=big]'));
    return { y: scrollY, pin: x(q('[data-pin]')).top, track: t.left, small: s.left, sw: s.width, ratio: s.width / s.height, big: b.left, bw: b.width, bratio: b.width / b.height, bigOn: getComputedStyle(q('[data-truck=big]')).visibility === 'visible',
      count: q('[data-count]').textContent, rim: new DOMMatrix(getComputedStyle(q('[data-truck=small] [data-rim]')).transform).b, header: !!document.elementFromPoint(innerWidth / 2, 30)?.closest('header'), next: x(q('#owner')).top, over: document.documentElement.scrollWidth - innerWidth };
  });
  const box = await page.evaluate(() => { const s = document.querySelector('#journey').getBoundingClientRect(); const t = document.querySelector('[data-track]'); return { start: s.top + scrollY, len: t.scrollWidth - innerWidth }; });
  const to = async (y, ms = 1100) => { await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y); await wait(ms); return state(); };
  const seen = []; const N = 14;
  for (let i = 0; i <= N; i++) seen.push(await to(box.start + (box.len * i) / N));
  check(seen.every((s) => Math.abs(s.pin) < 1.5), 'section stays pinned for the whole journey');
  check(seen.every((s) => s.header), 'navbar stays on top of the pinned section');
  check(seen.every((s, i) => !i || s.track < seen[i - 1].track - 50), 'track moves steadily sideways');
  check(Math.abs(seen[N].track + box.len) < 3 && Math.abs(seen[0].track) < 3, 'track starts at 0 and ends exactly on the last panel', `${seen[N].track} / -${box.len}`);
  check([...new Set(seen.map((s) => s.count))].join() === '01,02,03,04,05,06', 'progress counts 01 to 06', [...new Set(seen.map((s) => s.count))].join());
  check(seen.every((s) => Math.abs(s.ratio - 2388 / 614) < 0.03 && Math.abs(s.bratio - 2388 / 614) < 0.03), 'trucks are never stretched');
  check(seen[0].small < 0 && seen[0].small + seen[0].sw > 0, 'truck starts part-way in at the left edge');
  check(seen[N].small > w * 0.5 && seen[N].small + seen[N].sw <= w, 'truck finishes at the right edge');
  const haul = await page.evaluate(() => { const e = document.querySelector('[data-haul]'); return { l: e.offsetLeft, w: e.offsetWidth }; });
  const pass = []; const from = haul.l - w * 0.32; const till = haul.l + haul.w - w * 0.6;
  for (let i = 0; i <= 8; i++) pass.push(await to(box.start + from + ((till - from) * (i * 0.98 + 0.08)) / 8));
  check(pass.every((s, i) => !i || s.big > pass[i - 1].big), 'big truck always travels left to right');
  check(pass[0].big + pass[0].bw < w * 0.3 && pass[8].big > w * 0.85, 'big truck crosses the entire viewport', `${pass[0].big | 0} to ${pass[8].big | 0}`);
  check(pass.every((s) => s.small + s.sw <= 1 || s.small >= w - 1 || !s.bigOn), 'only one truck is on the road at a time');
  check(new Set(pass.map((s) => s.rim.toFixed(2))).size > 3, 'wheels rotate');
  // Text must sit between the navbar and the road in every panel.
  const clash = await page.evaluate(() => {
    const nav = 72; const road = document.querySelector('[data-route]').getBoundingClientRect().top - document.querySelector('[data-truck=small]').getBoundingClientRect().height;
    return [...document.querySelectorAll('[data-panel] :is(h2,h3,p,a,dl,ul,button)')].filter((e) => e.offsetParent).map((e) => ({ t: e.textContent.slice(0, 24), b: e.getBoundingClientRect() })).filter(({ b }) => b.bottom > road + 2 || b.top < nav).map(({ t, b }) => `${t}@${b.top | 0}-${b.bottom | 0}`);
  });
  check(!clash.length, 'panel text clears the navbar and the truck', clash.join(' ; '));
  const after = await to(box.start + box.len + 500);
  check(after.pin < -400 && after.next < h, 'pin releases and the owner section follows');
  await to(box.start); await page.mouse.move(w / 2, h / 2);
  for (let i = 0; i < 8; i++) { await page.mouse.wheel({ deltaY: 150 }); await wait(60); }
  await wait(1000); const wheeled = await state();
  check(wheeled.track < -900, 'mouse wheel drives the track', String(wheeled.track | 0));
  await to(box.start); for (let i = 0; i < 40; i++) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement?.matches('#journey a[href="/fleet#power-only"]'))) break; }
  await wait(1200);
  check(await page.evaluate(() => { const b = document.activeElement.getBoundingClientRect(); return document.activeElement.matches('#journey a[href="/fleet#power-only"]') && b.left >= 0 && b.right <= innerWidth && document.querySelector('[data-pin]').scrollLeft === 0; }), 'keyboard focus brings the right panel into view');
  await page.setViewport({ width: w + 120, height: h }); await wait(900); const rs = await state();
  check(rs.over <= 0 && Math.abs(rs.pin) < 2, 'survives a resize mid-journey');
  await page.evaluate(() => document.querySelector('header nav a[href="/about"]').click()); await page.waitForFunction(() => location.pathname === '/about' && document.querySelector('main h1')); await wait(700);
  check(await page.evaluate(() => !document.querySelector('[data-track]') && scrollY === 0 && document.documentElement.scrollWidth <= innerWidth), 'leaving the homepage removes the pin completely');
  await page.evaluate(() => document.querySelector('header nav a[href="/"]').click()); await page.waitForSelector('#journey[data-mode=pin]'); await wait(900);
  check(await page.evaluate(() => { const s = document.querySelector('#journey'); return Math.abs(s.offsetHeight - innerHeight - document.querySelector('[data-track]').scrollWidth + innerWidth) < 3; }), 'coming back rebuilds the journey at the right length');
  check(!page.problems.length, 'console clean', page.problems.join(' | '));
}
if (part === 'mobile') {
  for (const width of (process.argv[3] || '360,390,768').split(',').map(Number)) {
    const page = await open(width, { touch: true });
    await go(page, '/'); await page.waitForSelector('#journey[data-mode=swipe]'); await wait(500);
    const r = await page.evaluate(async () => {
      const t = document.querySelector('[data-track]'); t.scrollIntoView({ block: 'start' }); const truck = document.querySelector('[data-truck=small]'); const x = () => truck.getBoundingClientRect().left;
      const a = x(); t.scrollTo({ left: t.scrollWidth, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 400));
      const panels = [...document.querySelectorAll('[data-panel]')];
      return { a, b: x(), count: document.querySelector('[data-count]').textContent, over: document.documentElement.scrollWidth - innerWidth, pin: getComputedStyle(document.querySelector('[data-pin]')).position === 'sticky', h: t.offsetHeight,
        used: panels.map((p) => Math.round(p.lastElementChild.getBoundingClientRect().bottom - p.firstElementChild.getBoundingClientRect().top)), cut: [...t.querySelectorAll('h2, h3, p, a')].filter((e) => e.scrollWidth > e.clientWidth + 2 && e.clientWidth).map((e) => e.textContent.slice(0, 20)) };
    });
    check(r.b > r.a && r.count === '06', `${width} swiping drives the truck left to right`, JSON.stringify({ a: r.a | 0, b: r.b | 0, h: r.h, used: r.used }));
    check(r.over <= 0 && !r.pin && !r.cut.length, `${width} no page overflow, nothing pinned, no cut text`, r.cut.join());
    check(!page.problems.length, `${width} console clean`, page.problems.join(' | '));
  }
  const calm = await open(1440, { reduced: true }); await go(calm, '/'); await calm.waitForSelector('#journey[data-mode=stack]'); await wait(400);
  check(await calm.evaluate(() => getComputedStyle(document.querySelector('[data-pin]')).position !== 'sticky' && document.querySelectorAll('[data-panel]').length === 6 && document.documentElement.scrollWidth <= innerWidth), 'reduced motion gets a normal vertical page');
}
if (part === 'parts') {
  // Interactive pieces: nav fleet panel, fleet showcase, freight length slider, route bar, stacked service sheets.
  const page = await open(1440);
  const lines = (sel) => page.$eval(sel, (h) => new Set([...h.querySelectorAll('.inline-block > .inline-block')].map((w) => Math.round(w.getBoundingClientRect().top / 20))).size);
  await go(page, '/'); await wait(1900);
  for (const [w, h] of [[1024, 768], [1366, 650], [1440, 900], [1920, 1080], [2560, 1440]]) {
    await page.setViewport({ width: w, height: h }); await wait(400);
    check(await lines('main h1') === 1, `hero headline holds one line at ${w}x${h}`);
    check(await page.$eval('main h1', (h1) => [...h1.querySelectorAll('.inline-block')].every((e) => e.getBoundingClientRect().right <= innerWidth - 20)), `hero headline stays inside the page at ${w}x${h}`);
  }
  await page.setViewport({ width: 1440, height: 900 });
  await page.hover('header nav a[href="/fleet"]'); await page.waitForSelector('#fleet-panel', { timeout: 2000 });
  check((await page.$$('#fleet-panel a')).length === 3, 'hovering Our Fleet opens the fleet panel');
  await page.mouse.move(720, 700); await wait(1000);
  check(!(await page.$('#fleet-panel')), 'fleet panel closes when the pointer leaves');
  await page.focus('header nav button'); await page.keyboard.press('Enter'); await wait(500);
  check(!!(await page.$('#fleet-panel')) && await page.$eval('header nav button', (b) => b.getAttribute('aria-expanded')) === 'true', 'fleet panel opens from the keyboard');
  await page.keyboard.press('Escape'); await wait(700);
  check(!(await page.$('#fleet-panel')), 'Escape closes the fleet panel');
  await go(page, '/fleet'); await page.click('#tab-hotshot'); await page.keyboard.press('ArrowRight'); await wait(300);
  check(await page.$eval('[role=tab][aria-selected=true]', (t) => t.id) === 'tab-power-only' && await page.$$eval('[role=tabpanel][aria-hidden=false]', (p) => p.length) === 1, 'fleet tabs follow clicks and arrow keys');
  const verdictAt = async (ft) => { await page.$eval('#freight-length', (e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); }, ft); await wait(80); return page.$eval('[aria-live=polite] .heading', (e) => e.textContent); };
  check(/either deck/.test(await verdictAt('10')) && /lower deck by/.test(await verdictAt('11')) && /lower deck by/.test(await verdictAt('40')) && /Longer/.test(await verdictAt('41')), 'length slider changes its answer at 10 FT and 40 FT');
  await go(page, '/contact'); await page.type('#pickupCity', 'Logan'); await page.select('#pickupState', 'UT');
  check(await page.$eval('form', (f) => /Logan, UT/.test(f.textContent) && /2 of 11/.test(f.textContent)), 'route bar follows what is typed');
  for (const id of ['step-deck', 'hotshot', 'power-only']) {
    await go(page, `/services#${id}`); await wait(900);
    const r = await page.evaluate((i) => { const s = document.getElementById(i).nextElementSibling; const b = s.getBoundingClientRect(); const c = s.firstElementChild; return { top: b.top, fits: [...s.querySelectorAll('a,li,p,h3')].every((e) => e.getBoundingClientRect().bottom <= b.bottom + 1), hit: s.contains(document.elementFromPoint(innerWidth * 0.75, innerHeight * 0.7)) }; }, id);
    check(Math.abs(r.top - 78) < 12 && r.fits && r.hit, `service link ${id} lands on its sheet, nothing cut off`, JSON.stringify(r));
  }
  check(!page.problems.length, 'console clean', page.problems.join(' | '));
}
await browser.close();
console.log(failed ? `${failed} FAILED` : `${part}: all passed`);
process.exit(failed ? 1 : 0);
