# Vaiving

Public landing page for **vaiving.com**, the private admin and the API, all in one repo.

```
vaiving/
├── web/       Public landing page (React + Vite). Published to GitHub Pages = vaiving.com
├── admin/     Private admin (React). Only served by the API after logging in. Never public.
├── server/    API (Node + Express + TypeScript). Holds the secret keys, talks to GeoNames, stores trip requests.
├── tools/windows/   Double-click scripts for Windows (setup + start)
├── .env.example     List of settings/keys. Copy to .env (never committed)
└── .github/workflows/
    ├── ci.yml          Checks every push: types, tests, build, no .env committed
    └── deploy-web.yml  Publishes web/ to vaiving.com when main changes
```

## How we work

1. Changes are made on a branch (e.g. `upgrade`), never directly on `main`.
2. Check it on your PC at http://localhost:5173 (see below) before anything is pushed.
3. When it looks right, merge the pull request on GitHub. Only then does vaiving.com change.

## Run it on your PC (Windows)

**First time:** double-click `setup-vaiving.bat` (in `tools/windows/`, also on your Desktop). It:

- downloads a **private Node.js 24** into `%LOCALAPPDATA%\vaiving\node`, used only by Vaiving
  (any older Node.js on your PC is ignored and left alone, no admin rights needed)
- puts the code in `C:\Users\<you>\vaiving` (not Documents: OneDrive would sync thousands of package files)
- creates your private `.env` (asks for an admin password, GeoNames username optional)
- installs packages, adds a **Start Vaiving** icon to your Desktop and starts everything

**Every other time:** double-click **Start Vaiving** on your Desktop.

| What | Address |
| --- | --- |
| Public site | http://localhost:5173 |
| Admin (log in with your `ADMIN_PASSWORD`) | http://localhost:5174/admin/ |
| API health | http://localhost:3001/api/health |

To stop, close the black window. While it runs, any saved change to the code shows up in the browser within a second.

Mac/Linux or by hand: Node 22.13+, then `npm install`, `cp .env.example .env`, fill it in, `npm run dev`.

## Secrets and API keys

- **Secret keys only go in `.env`** (on your PC) or in the hosting provider's environment settings (online).
  `.env` is in `.gitignore`, so Git never uploads it, and CI fails if one is ever committed.
- **The browser never sees them.** The site and the admin call our own server (`/api/...`);
  the server adds the key and calls GeoNames (or any future provider). Example: `server/src/airports.ts`.
- `web/src/config.ts` is public by nature (it ships to every visitor). Only public IDs there, such as the Formspree form id.
- New key? Add it to `.env.example` with an empty value, read it in `server/src/config.ts`, use it only in `server/`.
- If a key ever leaks: create a new one at the provider, put it in `.env`, and delete the old one.

The GeoNames username used to sit in public JavaScript (`vvbackend` repo). If you want to be safe, create a new free
GeoNames account and use that username in `.env`.

## Admin (private, while we build)

- `/admin/login` → password from `ADMIN_PASSWORD`. Session cookie is HttpOnly and signed with `SESSION_SECRET`.
- Everything under `/admin/` and every private endpoint (`/api/airports`, `/api/trips`) answers only to a logged-in admin.
- **Trip finder:** preview of the booking flow (airport search, budget class, dates, for me / gift), saving real trip requests.
- **Requests:** list of saved trip requests with a status (new, quoted, booked, cancelled).
- **Status:** shows which settings are missing.

Trip requests are stored in SQLite (`server/data/vaiving.db`, not committed). It is built into Node, nothing to install.

## Publishing

**Landing page → GitHub Pages (free, same domain).** One-time switch before merging this branch:
GitHub → repo **Settings → Pages → Build and deployment → Source: GitHub Actions**, and keep the custom domain
`www.vaiving.com`. From then on every merge to `main` rebuilds and publishes `web/`.

> Until that switch is made, do not merge: Pages would keep serving the repo root, which no longer has the old `index.html`.

**API + admin → needs a Node host** (GitHub Pages can only serve static files). Not needed yet: everything works locally.
When you want the admin online: any Node host works (Render, Railway, Fly.io, or your own server). Settings:
build `npm ci && npm run build`, start `npm start`, Node 24, environment variables from `.env.example`
(`NODE_ENV=production`, `ADMIN_PASSWORD` 12+ characters, `SESSION_SECRET`, `GEONAMES_USERNAME`).
For production data, move from SQLite to Postgres (only `server/src/db.ts` changes).

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts API (3001), site (5173) and admin (5174) together |
| `npm run check` | Type check + tests + build (same as CI) |
| `npm test` | API tests (login, protection, airports, trip requests) |
| `npm run build` | Production build of all three |

Needs Node.js 22.13 or newer (24 LTS recommended).

## What changed vs. the old site

- Same brand, same sea photo and copy, rebuilt in React: departures-board hero, how it works, budget classes, roadmap as real text, waitlist form twice, EN/ES switch.
- Background image went from 6.9 MB to ~0.2–0.5 MB (WebP, sized per screen). Fonts are self-hosted (no Google Fonts request: better for GDPR and speed).
- SEO: description, Open Graph image for link previews, structured data, sitemap, robots.txt.
- Fixed: missing `airpapi.js` (404), JavaScript errors on load, mobile overflow, missing alt texts.
- Old files (`index copy.html`, `index_es.html`, duplicate CSS/JS, unused images) removed. They remain in Git history.
