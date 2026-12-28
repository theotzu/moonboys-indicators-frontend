# Moon Boys Indicators — Project Context

> **For any AI assistant picking up this project**: read this file first. It covers the project purpose, architecture, conventions, and current state so you can contribute immediately.

---

## 1. What Is This

**Moon Boys Indicators** is the web frontend for the Moon Boys Podcast — a crypto trading & analysis show. The site serves two purposes:

1. **Free landing page** — live TradingView chart embed + a card for the published Pine Script indicator, with a direct link to add it in TradingView.
2. **Free tools and news** — Desk, Portfolio, Position Desk, Moon Boys News, and the podcast. The site does not ask visitors to connect a wallet.

The site is deployed to **Vercel** under a collaborator's account. Merging to `main` triggers an automatic deploy.

---

## 2. Git Workflow

```
main  ←  production (Vercel auto-deploys from here — owned by theotzu's account)
  └── indicator-landing-beta  ←  primary development branch (vick2592)
```

- All development happens on `indicator-landing-beta` (or feature branches off it)
- Open PRs from `indicator-landing-beta` → `main` for review before deploy
- **Do not push directly to `main`**

### Remotes
| Remote | URL |
|---|---|
| `origin` | `https://github.com/theotzu/moonboys-indicators-frontend` |

### Pushing your branch (vick2592)
Since `origin` points to theotzu's account, add your own fork as a second remote:
```bash
git remote add vick https://github.com/vick2592/moonboys-indicators-frontend.git
git push -u vick indicator-landing-beta
```
Then open a PR: `vick2592/moonboys-indicators-frontend:indicator-landing-beta` → `theotzu/moonboys-indicators-frontend:main`

---

## 3. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15** (App Router, TypeScript) | Best Vercel integration |
| Styling | **Tailwind CSS v4** | Utility-first, fast iteration |
| Charts | **TradingView Widget embeds** | Free, real-time, no API key needed |
| Deployment | **Vercel** | Zero-config Next.js hosting |

---

## 4. Project Structure

```
src/
  app/
    globals.css               # Global styles (pure black bg, smooth scroll)
    layout.tsx                # Root layout — Navbar + AuthProvider wrapper
    page.tsx                  # Landing page
  components/
    Navbar.tsx                # Top nav — Moon Boys logo, Indicators link, social icons, Discord CTA
    TradingViewWidget.tsx     # TradingView advanced chart embed + ticker tape
    IndicatorChart.tsx        # Main interactive section: asset switcher, chart, indicator cards

public/
  indicators/                 # ← Drop indicator screenshot PNGs here (see Section 8)
```

---

## 5. Environment Variables

Copy `.env.local.example` → `.env.local` and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

These are optional. Fallbacks in `src/lib/supabaseConfig.ts` keep preview deploys working.

The `.env.local` file is gitignored. For Vercel, add env vars in the dashboard under Project → Settings → Environment Variables.

---

## 6. Brand / Design System

| Token | Value |
|---|---|
| Background | `#000000` (pure black) |
| Accent / Primary | `yellow-400` (`#facc15`) |
| Text primary | `white` |
| Text secondary | `gray-400` |
| Border | `yellow-500/20` |
| Glow effect | `yellow-500/10` blurred with `blur-[120px]` |
| BTC-only badge | orange tones |
| Any Asset badge | green tones |

---

## 7. The Indicator

Moon Boys Line is an open-source Pine Script™ tool published on TradingView. **TradingView embeds cannot load user-published scripts** — this is a hard platform restriction. The site shows a live price chart and links users to the script page to add it to their own TradingView charts.

| Indicator | Author | BTC Only? | TradingView URL |
|---|---|---|---|
| Moon Boys Line | theotzu | No | https://www.tradingview.com/script/5xZSUQ3b-MoonBoys-Line/ |

**Moon Boys Line** — 44/125/200-day SMAs with gold/blue/gray colour band showing trend regime.

---

## 8. Indicator Screenshot Images

Each indicator card has an image slot. Images go in `/public/indicators/` with these exact filenames:

```
public/indicators/moon-boys-line.png
```

**How to get them**: Go to each TradingView script page → screenshot or right-click save the chart preview image at the top. Recommended size: **800×450px** (16:9). PNG or JPG both work.

Until images are added, cards show a "📊 Screenshot coming soon" placeholder automatically.

---

## 9. Social Links

All social links are real and live. The Linktree is: https://linktr.ee/moonboyspodcast

| Platform | URL |
|---|---|
| YouTube | https://www.youtube.com/@MoonBoysPodcast |
| Instagram | https://www.instagram.com/moonboyspodcast |
| X / Twitter | https://x.com/moonboyspodcast |
| TikTok | https://www.tiktok.com/@moonboyspodcast |
| Discord | https://discord.com/invite/8qf3PTuzYw |
| Telegram | https://t.me/moonboyspod |
| Twitch | https://www.twitch.tv/moonboyspodcast |
| Newsletter | https://substack.com/@moonmag |

---

## 10. Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Copy env file (optional Supabase overrides)
cp .env.local.example .env.local

# 3. Start dev server
npm run dev
# → http://localhost:3000
```

No git remote is needed for local development. The dev server is purely local.

---

## 11. Deploying to Vercel

The site deploys under theotzu's Vercel account connected to the `main` branch.

**For the Vercel owner (theotzu)**:
1. Connect the GitHub repo to Vercel
2. Optionally set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel → Environment Variables
3. Vercel auto-deploys on every push/merge to `main`

**For the developer (vick2592)**:
1. Work on `indicator-landing-beta`
2. `git push vick indicator-landing-beta`
3. Open PR → theotzu merges → auto-deploy

---

## 12. Current TODO / Roadmap

### Phase 1 — Demo branch (in progress)
- [x] Next.js 15 + Tailwind + TypeScript scaffold
- [x] Landing page: hero, ticker tape, live chart, indicator cards, community section
- [x] TradingView embed with BTC/ETH/SOL/BNB asset switcher
- [x] Indicator card with description and tags
- [x] All social links in Navbar, Community section, and Footer
- [ ] **Add indicator screenshots** to `public/indicators/` (see Section 8)
- [ ] Add Moon Boys logo image to `public/` and update Navbar
- [ ] Podcast episode embeds or links section

### Future
- [ ] SEO: OG images, sitemap, structured data
- [ ] Analytics: Vercel Analytics or Plausible
- [ ] More indicators as they are published

---

## 13. Key Contacts

| Role | GitHub / TradingView |
|---|---|
| Developer | GitHub: `vick2592` / TradingView: `VickzinBK` |
| Vercel / Deployment owner | GitHub: `theotzu` / TradingView: `theotzu` |


> **For any AI assistant picking up this project**: read this file first. It covers the project purpose, architecture, conventions, and current state so you can contribute immediately.

---

## 1. What Is This

**Moon Boys Indicators** is the web frontend for the Moon Boys Podcast — a crypto trading & analysis show. The site serves two purposes:

1. **Free landing page** — displays live TradingView chart embeds for featured indicators/pairs.
2. **Free tools and news** — Desk, Portfolio, Position Desk, Moon Boys News, and the podcast. The site does not ask visitors to connect a wallet.

The site is deployed to **Vercel** under a collaborator's account. Merging to `main` triggers an automatic deploy.

---

## 2. Git Workflow

```
main  ←  production (Vercel auto-deploys from here — owned by friend's account)
  └── indicator-landing-beta  ←  primary development branch (vick2592)
```

- All development happens on `indicator-landing-beta` (or feature branches off it)
- Open PRs from `indicator-landing-beta` → `main` for review before deploy
- **Do not push directly to `main`**

### Remotes
| Remote | URL |
|---|---|
| `origin` | `https://github.com/theotzu/moonboys-indicators-frontend` |

---

## 3. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15** (App Router, TypeScript) | Best Vercel integration, SSR/SSG |
| Styling | **Tailwind CSS v4** | Utility-first, fast iteration |
| Charts | **TradingView Widget embeds** | Free, real-time, no API key for basic usage |
| Deployment | **Vercel** | Zero-config Next.js hosting |

---

## 4. Project Structure

```
src/
  app/
    globals.css          # Global styles (dark theme forced)
    layout.tsx           # Root layout — wraps everything in AuthProvider + Navbar
    page.tsx             # Landing page (ticker tape, hero, indicators grid, CTA)
  components/
    Navbar.tsx           # Top nav
    TradingViewWidget.tsx # TradingView chart embed + ticker tape wrappers
```

---

## 5. Environment Variables

Copy `.env.local.example` → `.env.local` and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

These are optional. Fallbacks in `src/lib/supabaseConfig.ts` keep preview deploys working.

The `.env.local` file is gitignored and must **never** be committed.

For Vercel deployment, add environment variables in the Vercel dashboard under Project → Settings → Environment Variables.

---

## 6. Brand / Design System

| Token | Value |
|---|---|
| Background | `#000000` (pure black) |
| Accent / Primary | `yellow-400` (`#facc15`) |
| Text primary | `white` |
| Text secondary | `gray-400` |
| Border | `yellow-500/20` |
| Glow | `yellow-500/10` blurred |

The brand vibe is dark/crypto-native with gold/yellow accents. Think Bloomberg terminal meets degen culture.

---

## 7. TradingView Embeds

Charts use TradingView's free **Advanced Chart Widget** (script embed, no API key required for public symbols).

**Component**: `src/components/TradingViewWidget.tsx`

- `<TradingViewWidget symbol="BINANCE:BTCUSDT" height={450} />` — full chart
- `<TradingViewTicker />` — scrolling ticker tape for the top of the page

To add a new indicator to the landing page, edit the `INDICATORS` array in `src/app/page.tsx`:

```ts
const INDICATORS = [
  {
    id: "btc",
    label: "BTC/USDT",
    symbol: "BINANCE:BTCUSDT",      // TradingView symbol format: EXCHANGE:PAIR
    description: "Brief description",
  },
  // ...
];
```

TradingView symbol format: `EXCHANGE:PAIR` (e.g. `BINANCE:BTCUSDT`, `COINBASE:ETHUSD`, `BYBIT:SOLUSDT`).

---

## 8. Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Copy env file (optional Supabase overrides)
cp .env.local.example .env.local

# 3. Start dev server
npm run dev
# → http://localhost:3000
```

---

## 9. Deploying to Vercel

The site is deployed under a collaborator's Vercel account connected to the `main` branch of `theotzu/moonboys-indicators-frontend`.

**Steps for the Vercel owner (friend)**:
1. Connect the GitHub repo to Vercel
2. Optionally set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel → Environment Variables
3. Vercel auto-deploys on every push/merge to `main`

**For the developer (vick2592)**:
1. Work on `indicator-landing-beta`
2. Push branch: `git push origin indicator-landing-beta`
3. Open PR on GitHub: `indicator-landing-beta` → `main`
4. Friend reviews + merges → Vercel deploys automatically

---

## 10. Current TODO / Roadmap

- [ ] **Phase 1 (in progress)**: Landing page, indicators display
- [ ] Add custom Moon Boys logo/branding assets to `public/`
- [ ] Add podcast episode embeds or links section
- [ ] SEO: add proper OG images, sitemap
- [ ] Analytics: add Vercel Analytics or Plausible

---

## 11. Key Contacts

| Role | GitHub |
|---|---|
| Developer | `vick2592` |
| Vercel / Deployment owner | `theotzu` |
