# Monorepo layout — web scraping app

Two independently deployable apps share this repository. **Scraping is Playwright-only (headless Chromium).** Puppeteer is not used.

```
the-ai-seo-tool/
├── backend/                 NestJS REST API + Playwright (not Puppeteer)
│   ├── src/
│   │   ├── main.ts           bootstrap, CORS, global prefix `/api`, validation pipe
│   │   ├── app.module.ts      ConfigModule, Throttler, ScrapingModule
│   │   ├── app.controller.ts  GET `/api` lightweight health payload
│   │   └── scraping/
│   │       ├── scraping.module.ts
│   │       ├── scraping.controller.ts   POST `/scraping`
│   │       ├── scraping.service.ts      cache + orchestration + HTTP errors
│   │       ├── page-scraper.service.ts Playwright Chromium launch + DOM extraction
│   │       ├── format-scrape-plaintext.ts  builds `plaintext` human-readable report
│   │       ├── scrape-memory-cache.service.ts   TTL LRU-ish in-memory cache
│   │       ├── dto/scrape-request.dto.ts        class-validator DTO
│   │       └── types/scrape-result.interface.ts typed JSON shape
│   ├── .env.example           documented env knobs
│   └── package.json
│
├── frontend/                 Next.js (App Router) + Tailwind
│   ├── app/
│   │   ├── layout.tsx
│   │   └── page.tsx          server page shell
│   ├── components/
│   │   └── ScrapePanel.tsx   client UI: structured summary, plaintext `<pre>`, JSON `<pre>`
│   ├── lib/
│   │   ├── scrape-types.ts   mirrors backend response types (includes `plaintext`)
│   │   └── scrape-api.ts     `fetch()` wrapper → `NEXT_PUBLIC_API_URL`
│   ├── .env.example
│   └── package.json
│
├── STRUCTURE.md              (this file)
└── ...
```

### REST contract

| Method | Path | Body | Response |
|--------|------|------|----------|
| `GET` | `/api` | — | `{ status, service, uptimeSec, timestamp }` |
| `POST` | `/api/scraping` | `{ "url": "https://..." }` | `ScrapeResult` JSON |

**`ScrapeResult`** JSON fields:

| Field | Purpose |
|-------|---------|
| `url` | Canonical URL scraped |
| `title` | Document title |
| `metaDescription` | Meta description content or null |
| `headings` | `{ level: 1\|2\|3, text }[]` in DOM order |
| `links` | `{ href, text }[]` http(s), deduped by href |
| `scrapedAt` | ISO timestamp when scraped |
| **`plaintext`** | **Single string:** copy-friendly plain-text report of the fields above |
| `cached` | Present `true` when served from backend in-memory cache |

The UI shows **Plain text** (from `plaintext`) prominently; **Raw JSON** omits the `plaintext` key to avoid a huge duplicate blob (structured fields still include everything else).

### Env highlights

**Backend (`backend/.env`)**

| Key | Purpose |
|-----|---------|
| `PORT` | API port (default `3333`) |
| `FRONTEND_ORIGIN` | CORS allowlist (`http://localhost:3000`) |
| `SCRAPE_TIMEOUT_MS` | Playwright navigation timeout |
| `CACHE_TTL_MS` | Positive-cache lifetime for successful scrapes |
| `THROTTLE_TTL_MS` / `THROTTLE_LIMIT` | Nest `@nestjs/throttler` |

**Frontend (`frontend/.env.local`)**

| Key | Purpose |
|-----|---------|
| `NEXT_PUBLIC_API_URL` | Must include `/api`, e.g. `http://localhost:3333/api` |

### First-time Playwright

From `backend/`:

```bash
npx playwright install chromium
```

(Optionally pin `PLAYWRIGHT_BROWSERS_PATH` via `.env` for CI.)

### Run locally (two terminals)

```bash
# Terminal A
cd backend && npm run start:dev

# Terminal B
cd frontend && npm run dev
```

Open http://localhost:3000 — submit a URL. The Next app calls http://localhost:3333/api/scraping.
