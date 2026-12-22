# LYTE FOOD — ordering demo

A bilingual (French and English) food-ordering web app prepared as a pitch for LYTE FOOD in
Cotonou. A 3D table follows the day from breakfast to evening, the menu and cart work offline,
orders travel to the chosen branch by WhatsApp, and staff sort them on a board.

**This is an unofficial demo.** Photos are illustrations and prices are examples. While
`NEXT_PUBLIC_DEMO` is not `false`, every page is hidden from search engines, every page title
says “démo”, and every WhatsApp link goes to a test number instead of a LYTE number.

Version 1 is frontend only: no database, no API routes, no server actions and no secret keys.
Every page is built in advance and served as a static file.

## Getting started

Requires Node.js 24.

```sh
npm install
npm run dev        # http://localhost:3000, redirects to /fr/
```

Create `.env.local` for local settings (it is never committed):

| Variable                    | Purpose                                                                            |
| --------------------------- | ---------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_DEMO`          | Demo mode. Only `false` turns it off; anything else, or nothing, keeps it on.      |
| `NEXT_PUBLIC_DEMO_WHATSAPP` | Test number for every WhatsApp link in demo mode, digits with 229, such as `22901…`. Without it, sending is turned off and says why. |
| `NEXT_PUBLIC_SITE_URL`      | Published address, used in search data, share images and the sitemap. On Vercel the project address is used when it is not set. |

`NEXT_PUBLIC_` values end up in the page code, so never put anything secret in them.

## Scripts

| Command                 | What it does                                                         |
| ----------------------- | -------------------------------------------------------------------- |
| `npm run dev`           | Development server                                                    |
| `npm run build`         | Content check, then the production build (`prebuild` runs the check)  |
| `npm start`             | Serves the production build                                           |
| `npm run check`         | Type check, lint and unit tests                                       |
| `npm run check:content` | Menu, branches, media and interface text only                         |
| `npm test`              | Unit tests (Vitest)                                                   |
| `npm run test:e2e`      | Browser tests on a phone and a laptop (Playwright)                    |
| `npm run format`        | Formats and fixes lint where it safely can (Biome)                    |

The browser tests build the site into `.next-e2e` with a fake test number, so they never touch
the real build. Install Playwright's browser once with `npx playwright install chromium`, or use
an installed one: `PLAYWRIGHT_CHANNEL=msedge npm run test:e2e`.

## Where things live

```text
app/[lang]/          customer pages in French (/fr/) and English (/en/)
app/equipe/          staff board, trial order; always hidden from search engines
app/sw.ts            offline rules; app/serwist/[path]/ builds the worker file
components/three/    the 3D table, scenes, dishes and the packing box
components/shop/     menu, dish, cart, checkout, orders, booking, events
components/board/    staff board, demand view, walk-in orders
content/             dishes.ts, branches.ts, media.ts, i18n/fr.ts and en.ts
lib/                 hours, slots, money, WhatsApp messages, orders, quality levels
public/assets/       published photos, 3D models and light files
tests/unit/          Vitest; tests/e2e/ Playwright
```

## Changing the menu, branches or text

- **Prices and dishes:** `content/dishes.ts`. Prices are whole FCFA per branch. A branch missing
  from a dish does not serve it; `available: false` shows it as sold out.
- **Branches:** `content/branches.ts`. Leave `whatsapp` empty until LYTE confirms the number;
  set `hoursConfirmed: true` once the hours are checked against Google Maps.
- **Interface text:** `content/i18n/fr.ts` first, then the same keys in `en.ts`.
- **Photos and models:** add the prepared file under `public/assets/`, then point its slot in
  `content/media.ts` at it. Components ask for a media key, never a file path.

The build stops when a dish lacks a price, a photo slot or a translation, when the two languages
differ, or when a media file is missing. Republish after any change: prices only update with a
new build.

## How an order travels

1. The cart is kept in the browser. Checkout writes a WhatsApp message to the chosen branch.
2. The message ends with a staff link. The whole order sits after the `#`, so it never reaches
   the host.
3. Staff open the link on the branch’s tablet or computer; the order joins the board on that
   device, once. The board rechecks the total against today’s menu.
4. Staff reply on WhatsApp with ready-made messages and export a CSV file at closing time.

Limits of version 1: one board per device, boards do not sync, orders that were never sent are
invisible to LYTE, and payment happens on delivery or at the counter.

## Deploying on Vercel

- Use a Pro plan for the live site: the free Hobby plan is for non-commercial use.
- Set the environment variables above. Keep `NEXT_PUBLIC_DEMO` unset or `true` for the pitch.
- A failing content check blocks the release.
- Security headers and the content security policy are set in `next.config.ts`.
- Turn on Vercel Web Analytics and a spending alert. Analytics will need its address added to
  the content security policy (`lib/security-headers.ts`).

## Before the real launch

- [ ] Logo as SVG, with permission to animate it
- [ ] Final menu with prices per branch
- [ ] Hours, WhatsApp number and map pin for each branch
- [ ] Approved dish photos, and three dishes cooked for scanning
- [ ] Credits and licences for every photo and model (the 3D models may require attribution)
- [ ] Domain decision, then `NEXT_PUBLIC_SITE_URL`
- [ ] `NEXT_PUBLIC_DEMO=false`
- [ ] One tablet or computer per branch, a staff trial during lunch, and one confirmed order and
      booking at each branch
