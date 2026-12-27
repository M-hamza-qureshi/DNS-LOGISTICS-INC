// Captures each homepage swipe panel on a phone: node tests/swipe-shots.mjs <outDir> [width] [height]
import puppeteer from 'puppeteer-core';
const [out, w = 390, h = 844] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const p = await b.newPage(); await p.setViewport({ width: +w, height: +h, isMobile: true, hasTouch: true });
await p.evaluateOnNewDocument(() => sessionStorage.setItem('dns-intro-seen', '1'));
await p.goto('http://localhost:4310/', { waitUntil: 'load' }); await p.waitForSelector('#journey');
for (let i = 0; i < 6; i++) {
  console.log(await p.evaluate((n) => { const t = document.querySelector('[data-track]'); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 72, behavior: 'instant' }); t.scrollTo({ left: document.querySelectorAll('[data-panel]')[n].offsetLeft, behavior: 'instant' }); return t.offsetHeight; }, i));
  await new Promise((r) => setTimeout(r, 1500));
  const box = await p.evaluate(() => { const r = document.querySelector('[data-track]').getBoundingClientRect(); return { x: 0, y: r.top + scrollY, width: innerWidth, height: r.height }; });
  await p.screenshot({ path: `${out}/swipe-${w}-${i}.jpg`, type: 'jpeg', quality: 72, clip: box, captureBeyondViewport: true });
}
await b.close();
