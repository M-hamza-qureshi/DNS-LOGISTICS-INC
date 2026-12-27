// After `vite build`: writes one HTML file per route with its own title, description and canonical URL,
// plus 404.html, robots.txt and (when SITE_URL is set) sitemap.xml.
import { existsSync } from 'node:fs';
import { readFile, readdir, writeFile } from 'node:fs/promises';

if (existsSync('.env')) process.loadEnvFile('.env');
const site = (process.env.SITE_URL || '').replace(/\/+$/, '');
const seo = JSON.parse(await readFile('src/data/seo.json', 'utf8'));
const hero = JSON.parse(await readFile('src/data/image-manifest.json', 'utf8')).banner;
const template = await readFile('dist/index.html', 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const swap = (html, pattern, value) => {
  if (!pattern.test(html)) throw new Error(`Template is missing ${pattern}`);
  return html.replace(pattern, () => value);
};
function render(route, { title, description }, head) {
  let html = swap(template, /<title>.*?<\/title>/s, `<title>${esc(title)}</title>`);
  html = swap(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}" />`);
  html = swap(html, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}" />`);
  html = swap(html, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(description)}" />`);
  html = swap(html, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${site}/images/share.jpg" />`);
  return swap(html, /<!--route-head-->/, head);
}
const fonts = (await readdir('dist/assets')).filter((f) => /^(oswald|space-grotesk|manrope)-latin-wght-normal-.*\.woff2$/.test(f));
for (const [route, meta] of Object.entries(seo)) {
  const head = fonts.map((f) => `<link rel="preload" as="font" type="font/woff2" href="/assets/${f}" crossorigin />`);
  if (site) head.push(`<link rel="canonical" href="${site}${route}" />`, `<meta property="og:url" content="${site}${route}" />`);
  if (route === '/') head.push(`<link rel="preload" as="image" type="image/avif" imagesrcset="${hero.widths.map((w) => `/images/banner-${w}.avif ${w}w`).join(', ')}" imagesizes="(min-width: 1024px) 100vw, 144vw" fetchpriority="high" />`);
  await writeFile(route === '/' ? 'dist/index.html' : `dist${route}.html`, render(route, meta, head.join('\n    ')));
}
await writeFile('dist/404.html', render('/404', { title: 'Page not found | DNS Logistics Inc', description: 'This page does not exist.' }, '<meta name="robots" content="noindex" />'));
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ''}`);
if (site) {
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(seo).map((r) => `  <url><loc>${site}${r}</loc></url>`).join('\n')}\n</urlset>\n`);
} else console.warn('SITE_URL is not set: skipped sitemap.xml and canonical URLs.');
console.log(`Wrote metadata for ${Object.keys(seo).length} routes.`);
