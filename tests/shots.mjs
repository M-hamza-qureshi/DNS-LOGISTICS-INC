// Usage: node tests/shots.mjs <outDir> <width>[x<height>] <route...>   (server on :4310)
// "home" walks the pinned journey in even steps; other routes are captured screen by screen.
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
const [out, size, ...routes] = process.argv.slice(2);
const [w, h = w < 700 ? 844 : 900] = size.split('x').map(Number);
mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (const route of routes) {
  const page = await (await browser.createBrowserContext()).newPage();
  page.on('console', (m) => ['error', 'warn'].includes(m.type()) && console.log(route, m.type(), m.text()));
  page.on('pageerror', (e) => console.log(route, 'pageerror', e.message));
  await page.setViewport({ width: w, height: h, isMobile: w < 1024, hasTouch: w < 1024 });
  await page.evaluateOnNewDocument(() => sessionStorage.setItem('dns-intro-seen', '1'));
  await page.goto(`http://localhost:4310/${route === 'home' ? '' : route}`, { waitUntil: 'load' });
  await wait(1900);
  const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const steps = Math.min(16, Math.ceil(total / (h * (route === 'home' ? 0.85 : 0.92))));
  for (let i = 0; i <= steps; i++) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), (total * i) / steps);
    await wait(1000);
    await page.screenshot({ path: `${out}/${route}-${size}-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 72 });
  }
  await page.close();
}
await browser.close();
