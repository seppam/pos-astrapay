# AstraPay Mitra Pintar — Web Dashboard

> **⚠️ Hackathon Prototype** — This is a portfolio/demo project built for the AstraPay Hackathon. It is a fully client-side application using localStorage for persistence. No backend or API keys are required.

A smart Point-of-Sale dashboard for AstraPay merchants featuring:
- 📊 **KPI Dashboard** — Live revenue, transaction volume, and credit score
- 🤖 **AI Inventory Forecasting** — Stock alerts, restock recommendations, and one-click kulakan simulation
- 💰 **Micro-Lending Portal** — Simulated Astra Financial loan application and repayment flow
- 📋 **QRIS Transaction History** — Full payment ledger with method breakdown
- 📈 **Analytics Charts** — 7-day revenue trends and inventory health charts

---

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **UI:** React 19 + Tailwind CSS v4
- **Icons:** Lucide React
- **Language:** TypeScript

---

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production (generates static output in /out)
npm run build
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Deployment

### Vercel (Recommended)

The easiest option — zero configuration required.

1. Push this repo to GitHub.
2. Connect it to [Vercel](https://vercel.com/new) — Vercel auto-detects Next.js.
3. Deploy. Done.

**Note:** Vercel auto-deploys on every push to `main`. No `output: 'export'` needed on Vercel.

### GitHub Pages (Static Export)

This app is pre-configured for static export. `npm run build` outputs to the `/out` directory.

1. In `next.config.ts`, uncomment and set:
   ```ts
   basePath: "/mitra-pintar-web",  // your repo name
   ```
2. Run `npm run build`.
3. Push `/out` contents to your `gh-pages` branch, or use the [GitHub Actions deploy action](https://github.com/peaceiris/actions-ghpages).
4. Access at `https://seppam.github.io/pos-astrapay/mitra-pintar-web/`

### Netlify

1. Push to GitHub.
2. Connect to Netlify — set **build command:** `npm run build`, **publish directory:** `out`.
3. Deploy.

---

## Data & Persistence

All data is stored in **localStorage** on the browser. No database or API keys are needed.

To reset to defaults: clear browser site data or open DevTools → Application → Storage → Clear site data.

---

## Environment Variables (Optional)

Copy `.env.example` to `.env.local` if you want to add analytics or a real backend later.

```bash
cp .env.example .env.local
```

The app works perfectly with no env vars set.

---

## Project Structure

```
mitra-pintar-web/
├── src/
│   ├── app/
│   │   ├── layout.tsx      # Root layout + metadata
│   │   ├── page.tsx        # Main dashboard page
│   │   └── globals.css     # Tailwind + custom CSS
│   └── components/
│       ├── Sidebar.tsx          # Navigation sidebar
│       ├── Header.tsx           # Desktop header with balance/notifs
│       ├── KPIMetrics.tsx       # KPI cards row
│       ├── AnalyticsCharts.tsx # Revenue line + inventory bar charts
│       ├── InventoryForecast.tsx# AI inventory table + restock
│       ├── MicroLending.tsx     # Loan application portal
│       └── RiwayatQRIS.tsx      # Transaction history table
├── next.config.ts
├── tailwind.config.ts (via CSS @theme)
└── package.json
```
