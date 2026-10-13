# POS Astrapay (Mitra Pintar) — Project Context

> **For:** Google Gemini / Antigravity continuation
> **Goal (not achieved):** Integrate AstraPay sandbox API, make both web + mobile production-ready. Current state: prototype on simulated responses only.
> **Last updated:** 2026-06-20 — QA complete, bug fixed, README updated

---

## 1. Project Overview

**Name:** Mitra Pintar — AstraPay Merchant POS
**Hackathon:** AstraPay Hackathon
**Author:** Muhamad Septian Pamungkas

A dual-platform Point-of-Sale system for Indonesian small merchants (warung/kiosk) who accept AstraPay QRIS payments. Two targets:

| Platform | URL / Location | Status |
|---|---|---|
| **Web Dashboard** (merchant admin) | https://pos-astrapay.vercel.app/ | Offline (Vercel deployment paused) |
| **Mobile POS** (in-store terminal) | `mitra-pintar-mobile/` | ⚠️ Built, not deployed |

---

## 2. Repository Structure

```
POS Astrapay/
├── mitra-pintar-web/          ← WEB DASHBOARD (primary focus)
└── mitra-pintar-mobile/        ← MOBILE POS (secondary)
```

---

# 3. Web Dashboard (`mitra-pintar-web/`)

**URL:** https://pos-astrapay.vercel.app/
**Repo:** `seppam/pos-astrapay` (likely)
**Dev command:** `cd mitra-pintar-web && npm run dev`
**Build:** `npm run build` → outputs to `/out` (static export)

### 3.1 Tech Stack

```
Framework:    Next.js 16 (App Router)
UI:           React 19 + Tailwind CSS v4 (CSS-first config)
Icons:        Lucide React
Language:     TypeScript (.tsx)
State:        React useState + localStorage (no backend yet)
Styling:      Custom CSS variables, navy dark theme
Auth:         None (single-merchant demo)
Deployment:   Vercel (auto-deploy on push to main)
```

### 3.2 File Structure

```
mitra-pintar-web/src/
├── app/
│   ├── layout.tsx          # Root layout, Google Fonts (Manrope), metadata
│   ├── page.tsx            # ← ALL application state lives here (THE main file)
│   └── globals.css         # Tailwind v4 @theme + custom CSS variables
└── components/
    ├── Sidebar.tsx              # 4-tab nav sidebar (Ikhtisar/Inventory/Lending/QRIS)
    ├── Header.tsx               # Balance display, notification bell, mock QRIS button
    ├── KPIMetrics.tsx           # 4 KPI metric cards (revenue, volume, credit score, limit)
    ├── AnalyticsCharts.tsx      # Revenue line chart + inventory bar chart (SVG or chart lib)
    ├── InventoryForecast.tsx    # AI restock table with kulakan button
    ├── MicroLending.tsx         # Loan apply modal (confirm → processing steps → success)
    └── RiwayatQRIS.tsx         # Transaction history table with search + filter
```

### 3.3 State Architecture (in `page.tsx`)

All state is centralized in `page.tsx`. Child components are purely presentational — they receive data and callbacks via props.

**State variables:**
```typescript
// Business state (all persisted to localStorage)
saldoAstraPay: number        // Merchant wallet balance
todayRevenue: number         // Today's total revenue
transactionVolume: number    // Number of transactions today
lendingLimit: number         // Remaining loan limit (max 15M)
inventoryItems: InventoryItem[]   // Product stock + AI recommendations
notifications: Notification[]     // Alert notifications
transactions: QRISTransaction[]    // Full transaction ledger

// UI state
currentTab: string           // 'overview' | 'inventory' | 'lending' | 'qris'
sidebarOpen: boolean
mounted: boolean              // Hydration guard (prevents SSR flash)
restockingId: string | null   // Which item is currently restocking
```

**Stale closure guard (P0-01 fix — must preserve):**
```typescript
const stateRef = useRef({ saldoAstraPay, inventoryItems });
useEffect(() => { stateRef.current = { saldoAstraPay, inventoryItems }; },
  [saldoAstraPay, inventoryItems]);
// All setTimeout/setInterval callbacks read from stateRef, never direct state
```

**localStorage keys (all prefixed `mitra_`):**
```
mitra_saldoAstraPay        → number stored as string
mitra_todayRevenue          → number stored as string
mitra_transactionVolume      → number stored as string
mitra_lendingLimit           → number stored as string
mitra_inventoryItems         → JSON array
mitra_notifications          → JSON array
mitra_transactions           → JSON array
```

### 3.4 Key Mock Handlers to Replace with Real API

| Handler | Location | What it does now | What it should do |
|---|---|---|---|
| `handleTriggerMockTransaction` | `page.tsx` (Header) | Pushes fake QRIS payment to state | Call AstraPay QRIS webhook / payment API |
| `handleRestock` | `page.tsx` | Deducts from localStorage saldo, updates stock | Call AstraPay disbursement / payment API |
| `handleApproveLoan` | `page.tsx` | Adds loan amount to localStorage balance | Call Astra Financial loan API |
| `handleRepayLoan` | `page.tsx` | Deducts repayment from localStorage balance | Call Astra Financial repayment API |

### 3.5 Credit Score Algorithm

```typescript
const calculateCreditScore = (volume: number, items: InventoryItem[]) => {
  let score = 50;                            // neutral base
  score += Math.min(35, volume * 0.7);       // max bonus at ~50 txns
  items.forEach(item => {
    if (item.status === 'Kritis') score -= 12;
    else if (item.status === 'Rendah') score -= 5;
  });
  return Math.min(100, Math.max(10, Math.round(score)));
};
```

### 3.6 Design System

```css
--navy-dark:      #0a1128   /* Page background */
--navy-card:      #111827   /* Card background */
--navy-accent:    #1e3a5f   /* Borders, dividers */
--navy-hover:     #1a2744   /* Hover state */
--emerald-accent: #10b981   /* Primary CTA, success states */
--emerald-hover:  #059669   /* CTA hover */
```
**Font:** Manrope (Google Fonts, loaded in `layout.tsx`)

---

# 4. Mobile POS (`mitra-pintar-mobile/`)

**Status:** Built, not deployed. Needs Expo EAS Build to generate APK/AAB.
**Source:** `App.js` — the entire app is in **one JavaScript file** (~1200 lines).

### 4.1 Tech Stack

```
Framework:    React Native + Expo (SDK 53)
Language:     JavaScript (no TypeScript)
Icons:        @expo/vector-icons (Ionicons)
State:        React useState + useRef (no AsyncStorage yet)
QR Code:      Procedurally generated (no external QR lib)
Navigation:   None (single-screen app with Modal overlays)
Build:        expo prebuild → EAS Build → APK/AAB
```

### 4.2 File Structure

```
mitra-pintar-mobile/
├── App.js               # Entire app in ONE file (see section 4.3)
├── app.json             # Expo config (name, icon, android adaptive icon)
├── index.js             # Expo entry point
├── package.json
├── assets/              # App icon, splash screen icons
└── .expo/               # Dev server config (not source)
```

### 4.3 App.js Architecture (Component Order)

```
1. INITIAL_PRODUCTS (const array, 18 products)
   - id, name, price, icon (Ionicons name), category, stock

2. getQRMatrix() — pure function
   - Generates 8x8 procedural QR matrix from invoiceId + price hash
   - Used by DynamicQRCode component

3. DynamicQRCode — React component
   - Renders procedural QR code with finder patterns
   - Tap to toggle payload inspection view
   - Payload format: ASTRAPAY|QRIS|{invoiceId}|{price}|MERCHANT_MITRA_PINTAR

4. DigitalReceipt — React component
   - Success screen with invoice details, item list, total
   - "Transaksi Baru" button resets cart and closes modal

5. App — Root component
   ├── State: products, cart, selectedCategory, searchQuery, isModalVisible,
   │          paymentState ('none'|'processing'|'pending'|'success'),
   │          invoiceId, refNo, timestamp, currentTime
   ├── Timers: processingTimerRef, successTimerRef (CRIT-01 safe cleanup)
   │
   ├── Handlers:
   │   ├── incrementQty(id)      — respects stock limit (CRIT-01)
   │   ├── decrementQty(id)
   │   ├── getQty(id)
   │   ├── handleBuatQRIS()      — creates invoice → shows QR modal → simulates payment
   │   ├── handleCloseSuccess()  — deducts stock, clears cart, closes modal
   │   └── handleCancelPayment() — safe timer cleanup (POT-01)
   │
   └── UI Structure:
       ├── Status bar mock (time, signal, wifi, battery)
       ├── Header (astrapay logo + "Merchant Active" badge)
       ├── Search bar
       ├── Category filter (horizontal ScrollView)
       ├── FlatList product grid (2 columns)
       ├── Sticky footer (item count + total + "Buat QRIS AstraPay" button)
       └── Modal (QRIS payment flow overlay)
```

### 4.4 Payment Flow State Machine

```
User taps "Buat QRIS AstraPay"
  → paymentState: 'processing'  (1.5s spinner: "Membuat Invoice QRIS...")
  → paymentState: 'pending'    (QR code shown, waiting for scan, 2-4s random delay)
  → paymentState: 'success'    (DigitalReceipt displayed, stock deducted)
  
User taps "Batal" at any point
  → handleCancelPayment() → safe timer cleanup → dismiss modal
```

### 4.5 Products Dataset (18 items, Indonesian kiosk inventory)

```
Makanan:    Mie Instan, Snack Kentang, Biskuit Cokelat, Keripik Singkong
Minuman:    Kopi Sachet, Air Mineral, Susu UHT, Teh Celup, Kopi Susu Botol, Teh Botol
Rumah:      Sabun Cuci, Minyak Goreng 1L, Beras 1kg, Gula Pasir 1kg,
            Kecap Manis, Deterjen Bubuk, Pasta Gigi, Sabun Mandi
```

### 4.6 Known Bugs Fixed (Do Not Re-introduce)

| Bug ID | Description | Fix |
|---|---|---|
| CRIT-01 | Stock over-decrement: qty could exceed available stock | `if (currentQty < product.stock)` guard before increment |
| POT-01 | Timer leak on cancel/close: timers kept running after modal dismiss | All `clearTimeout` calls in `handleCancelPayment` + `useEffect` cleanup |

### 4.7 How to Build the APK

```bash
cd mitra-pintar-mobile

# 1. Install Expo dev client
npx expo install expo-dev-client

# 2. Prebuild native directories
npx expo prebuild --platform android

# 3. Build APK (local, no EAS account needed)
eas build --local --platform android --profile preview

# OR with EAS cloud (requires eas-cli login)
eas build --platform android --profile preview

# The APK ends up at: android/app/build/outputs/apk/
```

---

# 5. AstraPay Sandbox Integration (Both Platforms)

**API Docs:** https://www.astrapay.com/docs/api/

### 5.1 Priority Order

```
1. QRIS Payment API
   - Web: Replace handleTriggerMockTransaction (incoming payment webhook)
   - Mobile: Replace handleBuatQRIS → real QRIS generation + scan confirmation

2. Wallet / Balance API
   - Web: Replace localStorage saldo reads/writes
   - Mobile: Read real merchant wallet balance

3. Micro-Lending / Loan API (Astra Financial)
   - Web: Replace handleApproveLoan + handleRepayLoan
   - Mobile: Future — show loan balance in mobile footer

4. Disbursement / Kulakan API
   - Web: Replace handleRestock (merchant paying supplier)
```

### 5.2 Suggested API Layer (`mitra-pintar-web/src/lib/astrapay.ts`)

```typescript
// Base configuration
const BASE_URL = process.env.NEXT_PUBLIC_ASTRAPAY_SANDBOX_URL || 'https://api-sandbox.astrapay.com';

const headers = {
  'Authorization': `Bearer ${process.env.ASTRAPAY_API_KEY}`,
  'Content-Type': 'application/json',
  'X-Merchant-Id': process.env.NEXT_PUBLIC_ASTRAPAY_MERCHANT_ID,
};

// QRIS: Generate payment QR code
export async function generateQRIS(amount: number, invoiceId: string) { ... }

// QRIS: Check payment status (for mobile polling)
export async function checkQRISStatus(invoiceId: string) { ... }

// Wallet: Get balance
export async function getWalletBalance() { ... }

// Loan: Apply for loan
export async function applyLoan(amount: number, tenor: number) { ... }

// Loan: Repay installment
export async function repayLoan(transactionId: string, amount: number) { ... }

// Disbursement: Pay supplier / kulakan
export async function disburse(amount: number, supplierId: string) { ... }
```

### 5.3 Environment Variables (`.env.local`)

```bash
# AstraPay Sandbox
NEXT_PUBLIC_ASTRAPAY_SANDBOX_URL=https://api-sandbox.astrapay.com
NEXT_PUBLIC_ASTRAPAY_MERCHANT_ID=your_merchant_id
ASTRAPAY_API_KEY=your_api_key
ASTRAPAY_WALLET_ID=your_wallet_id
```

---

# 6. Shared Notes for Gemini

- **Start with the web dashboard (`page.tsx`)** — all mock handlers are clearly named and commented with bug-fix markers
- **Preserve the `stateRef` pattern** in the web dashboard — it prevents stale closure bugs in setTimeout callbacks
- **For mobile (`App.js`):** All logic is in one file. When integrating real APIs, consider extracting to `./src/api/`, `./src/components/`, `./src/hooks/` to keep it maintainable
- **Both apps use the same dark navy/emerald design language** — coordinate so they feel like one product
- **Language:** Both apps are Indonesian-language UI — do not translate labels to English
- **All monetary values are IDR** — use `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' })`
- **Do NOT add a backend server** — keep Next.js `output: "export"` for static hosting on Vercel
- **Critical first step:** Fetch and read https://www.astrapay.com/docs/api/ before writing any API integration code

---

## 7. Deployment Summary

| Platform | Where | How |
|---|---|---|
| Web Dashboard | Vercel | Push to GitHub → Vercel auto-deploys |
| Mobile APK | Google Play (future) | `eas build` → upload AAB |
| Mobile Test APK | Device/Share | `eas build --local` → APK in `android/app/build/outputs/apk/` |
