# DNS Logistics Inc website

React, TypeScript, Vite and Tailwind CSS on the front end. GSAP ScrollTrigger drives the homepage's horizontal journey and truck; Framer Motion handles small reveals. A small Express server serves the built site and emails freight quote requests.

## Run it

```bash
npm install
npm run dev        # site on http://localhost:5180, API on :4310
npm run build      # type-check, build, write per-page SEO tags
npm start          # production server on http://localhost:4310
```

Node 22 or newer.

## Before launch

Copy `.env.example` to `.env`, then:

| Setting | What it does |
| --- | --- |
| `QUOTE_TO` | The owner's business inbox that receives quote requests |
| `QUOTE_FROM` | Sender address your mail provider has verified |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Mail provider credentials. Any SMTP service works (Resend, Google Workspace, Microsoft 365, Postmark) |
| `SITE_URL` | Production address. Set it **before** `npm run build` to generate canonical URLs, `sitemap.xml` and full share-image links |
| `TRUST_PROXY` | `1` when hosted behind one proxy (Render, Railway, Nginx), otherwise `0` |

Until the mail settings are filled in, the quote form tells visitors the request was **not** sent and gives them the phone number. It only reports success after the mail server accepts the message. Send yourself a test quote after configuring it.

Host it anywhere that runs Node: build command `npm install && npm run build`, start command `npm start`. A static-only host will show the pages, but the form needs the server.

Have the owner review `src/pages/Legal.tsx` (Privacy Policy and Terms). They are plain-language starting points, not legal advice.

## Replace the photos

`banner`, `owner`, the three `team-*` portraits and the three `fleet-*` pictures were supplied by the company. All the others are AI-generated, representative images, not the company's trucks. To swap one, overwrite the file in `photos/` using the same name, then:

```bash
npm run images
```

Update its alt text in `src/data/images.ts`. When every photo is real, remove "Some truck images are representative" from `src/components/Footer.tsx` and the matching line in the Terms.

| File | Used for |
| --- | --- |
| `banner` | Homepage hero |
| `owner` | Homepage, Meet the owner |
| `team-nathan`, `team-andrew`, `team-nicklas` | Our Team page (names and numbers are in `src/data/team.ts`) |
| `fleet-step-deck`, `fleet-hotshot`, `fleet-power-only` | Fleet page, menus, homepage panels, Services, quote form, closing bands |
| `grille` | Homepage introduction, About |
| `step-deck-53`, `hotshot`, `power-only` | Earlier stand-ins, no longer shown (`power-only` is still the social share image) |
| `excavator-detail`, `skid-steer-detail`, `tractor-detail` | Services |
| `securement` | Safety |
| `on-the-road` | Homepage introduction, About, Fleet header |

Most trucks on the site are transparent cut-outs in `photos/cutouts/` (hero, fleet, services, closing bands). Replace one with a transparent WebP of the same name, then run `npm run images`.

Scene photos should have a plain white background: they are blended onto light grey panels. The scroll animation uses `photos/sprites/truck.png` (transparent side profile, facing right) and `rim.png`. If you replace the truck, update the wheel positions at the top of `src/components/journey/Truck.tsx`. The earlier night-time versions are kept in `photos/original-dark/` and are not published.

## The horizontal homepage

Everything lives in `src/components/journey/` and is used only by `src/pages/Home.tsx`.

| Mode | When | What happens |
| --- | --- | --- |
| `pin` | 1024px and wider, at least 600px tall | Vertical scroll drives the pinned track and the truck |
| `swipe` | Phones and tablets | Same panels in a touch-scrolled row; the truck follows the swipe, plus one full-screen pass on scroll |
| `stack` | Reduced motion, or a very short window | Normal vertical page |

The section is held with `position: sticky` instead of ScrollTrigger's `pin`, which browsers count as a large layout shift.

## Where things live

- `src/data/` company facts, fleet, services, SEO text. Most copy edits happen here.
- `src/components/`, `src/components/sections/`, `src/components/diagrams/`, `src/components/journey/`
- `src/pages/`, `src/layouts/`, `src/hooks/`, `src/services/`, `src/utils/`, `src/styles/`
- `shared/quote.js` the form rules, used by both the browser and the server
- `server/` quote API and email delivery

## Tests

```bash
npm test                      # API, validation and SMTP delivery
npm start                     # then, in another terminal:
node tests/e2e.mjs journey    # also: parts, mobile, layout, links, form, menu, motion (set CHROME to your Chrome path)
```
