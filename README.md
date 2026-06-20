# Mitra Pintar — POS Astrapay

Dual-platform Point-of-Sale system for Indonesian small merchants (warung / kios), integrated with the **AstraPay Sandbox API**.

---

## 🏪 Business Overview

Mitra Pintar empowers warung and kios owners to manage their daily operations with two complementary interfaces:

### Mobile POS (`mitra-pintar-mobile/`)
> Used by **cashiers at the counter**

- Browse 18 pre-seeded Indonesian kiosk products across 3 categories (Makanan, Minuman, Kebutuhan Rumah)
- Add items to cart with quantity controls — stock guard prevents overselling
- Generate a dynamic **AstraPay QRIS** code for the customer to scan
- Poll payment status in real-time (2.5s intervals)
- Display a **Digital Receipt** on successful payment
- Deduct inventory automatically on transaction completion

### Web Dashboard (`mitra-pintar-web/`)
> Used by **store owners at the counter or office**

- **KPI Metrics**: Today's revenue, transaction volume, merchant wallet balance
- **AI Inventory Forecast**: Scans stock levels, flags Kritis / Rendah items, recommends restock quantities and costs
- **Kulakan (Restock)**: One-tap disbursement from merchant wallet to replenish stock
- **Micro-Lending Portal**: Apply for instant working capital from Astra Financial (tenor: 3/6/12 months) with a live credit score
- **Transaction History**: Full ledger of QRIS sales, kulakan debits, and loan events
- **QRIS Simulation**: Simulate incoming customer payments to demo the full revenue flow
- All state persists in `localStorage` — survives page reloads

---

## 🧠 AI Inventory Intelligence

The dashboard computes a live **credit score** (0–100) from:

```
creditScore = 50
           + min(35, transactionVolume × 0.7)   // up to 50 tx → max bonus
           - 12 per "Kritis" item               // critical stock penalty
           -  5 per "Rendah" item              // low stock penalty
```

Scores below 40 trigger the lending recommendation. This score also gates the micro-loan slider amount.

---

## 🛠 Technical Architecture

### Stack

| Layer | Mobile | Web |
|---|---|---|
| Framework | React Native (Expo SDK 53) | Next.js 16 (App Router) |
| Language | JavaScript (ES2022) | TypeScript |
| Styling | StyleSheet API | Tailwind CSS v4 |
| State | React `useState` / `useRef` | React `useState` / `useRef` + `localStorage` |
| API | Custom `astrapay.js` | Custom `astrapay.ts` |
| Routing | Single `App.js` | Next.js client-side routing |

### API Layer — Transparent Fallback

Both `src/api/astrapay.js` (mobile) and `src/lib/astrapay.ts` (web) implement a **fallback simulation** pattern:

```
fetch() → success? → return real response
fetch() → error/CORS/timeout? → catch → return simulated success response
```

This allows the app to run fully offline in development or when the sandbox API is unreachable.

| Function | Fallback Delay | Returns |
|---|---|---|
| `generateQRIS` | 800ms | Dummy EMV QR string |
| `checkQRISStatus` | 1000ms | 80% chance `"success"`, 20% `"pending"` |
| `getWalletBalance` | 500ms | `balance: 5000000, isFallback: true` |
| `disburse` | 1200ms | `transactionId: DISB-<timestamp>` |
| `applyLoan` | 1500ms | `loanId: LOAN-<timestamp>` |
| `repayLoan` | 1000ms | `receiptId: REP-<timestamp>` |

> **Note**: `getWalletBalance` is tagged `isFallback: true` so the web dashboard only applies it to state when the real API is confirmed reachable — preventing localStorage overwrites on reload.

### State Safety Patterns

**P0-01 — Stale State Guard (Web)**
```tsx
// stateRef always holds the absolute latest values, immune to React batching delays
const stateRef = useRef({ saldoAstraPay, inventoryItems });
useEffect(() => { stateRef.current = { saldoAstraPay, inventoryItems }; },
  [saldoAstraPay, inventoryItems]);

// All async handlers read from stateRef, never from raw state variables
const handleRestock = async (id) => {
  const { saldoAstraPay: currentSaldo, inventoryItems: currentItems } = stateRef.current;
  // ...
};
```

**CRIT-01 — Stock Guard (Mobile)**
```tsx
// Cannot add more items than available stock
const incrementQty = (id) => {
  const product = products.find(p => p.id === id);
  if (currentQty < product.stock) {
    setCart(prev => ({ ...prev, [id]: currentQty + 1 }));
  }
};
// + button is disabled when cart qty reaches product.stock
disabled={isAtStockLimit}
```

**POT-01 — Timer Leak Prevention (Mobile)**
```tsx
// All timers are held in refs and unconditionally cleared on cancel/close
const handleCancelPayment = () => {
  if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
  if (processingTimerRef.current) clearTimeout(processingTimerRef.current);
  if (successTimerRef.current) clearTimeout(successTimerRef.current);
  pollingIntervalRef.current = null;
};
// useEffect watching paymentState also returns a cleanup
return () => { clearInterval(pollingIntervalRef.current); };
```

### Deployment

| Platform | URL | Build Command | Notes |
|---|---|---|---|
| Web Dashboard (Vercel) | `pos-astrapay.vercel.app` | `npm run build` → `out/` | Static export |
| Mobile (Expo) | Expo Go / bundle | `npx expo export --platform ios` | Run `npx expo start` |

---

## 🚀 How to Run

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- **Expo CLI** (for mobile): `npx expo`
- **Git** for cloning

### 1. Clone

```bash
git clone https://github.com/seppam/mitra-pintar.git
cd mitra-pintar
```

### 2. Web Dashboard

```bash
cd mitra-pintar-web

# Install dependencies
npm install

# Configure environment (optional — works without .env)
cp .env.example .env.local
# Edit .env.local to set real AstraPay sandbox credentials
# Leave as-is for demo mode with simulated API responses

# Start dev server
npm run dev
# → http://localhost:3000

# Production static build
npm run build
# Output in ./out/ — deploy to Vercel, Netlify, or GitHub Pages
```

### 3. Mobile POS (iOS Simulator)

```bash
cd mitra-pintar-mobile

# Install dependencies
npm install

# Configure environment (optional)
cp .env.example .env.local

# Start Expo dev server
npx expo start

# In the Expo CLI menu:
#   → Press "i" for iOS Simulator
#   → Or scan QR with Expo Go app on your phone

# Build for production
npx expo export --platform ios
```

### 4. Environment Variables

**Web** (`mitra-pintar-web/.env.local`):
```env
NEXT_PUBLIC_ASTRAPAY_SANDBOX_URL=https://api-sandbox.astrapay.com
NEXT_PUBLIC_ASTRAPAY_MERCHANT_ID=dummy_merchant_123
NEXT_PUBLIC_ASTRAPAY_API_KEY=dummy_api_key_abc
NEXT_PUBLIC_ASTRAPAY_WALLET_ID=dummy_wallet_456
```

**Mobile** (`mitra-pintar-mobile/.env.local`):
```env
EXPO_PUBLIC_ASTRAPAY_SANDBOX_URL=https://api-sandbox.astrapay.com
EXPO_PUBLIC_ASTRAPAY_MERCHANT_ID=dummy_merchant_123
EXPO_PUBLIC_ASTRAPAY_API_KEY=dummy_api_key_abc
```

> Leave the defaults to run in **simulation mode** (all API calls return mocked success responses).

---

## 🔄 Core User Flows

### Flow 1: Customer Payment (Mobile)

```
1. Cashier browses product grid, taps [+] to add items to cart
   └─ CRIT-01: Cannot exceed available stock

2. Cashier taps [Buat QRIS]
   └─ Modal opens → "Memproses..." → Dynamic QRIS code appears

3. Customer scans QR with any e-wallet app (GoPay, OVO, Dana, ShopeePay)

4. Mobile polls /v1.0/qr/qr-mpm-query every 2.5s
   └─ POT-01: Timer cleared immediately on cancel or completion

5. Payment confirmed → Digital Receipt displayed
   └─ Stock automatically deducted per item

6. Cashier taps [Transaksi Baru] → cart resets
```

### Flow 2: Owner Restocks (Web)

```
1. Owner opens dashboard → AI flags items with "Kritis" or "Rendah"
   └─ Each row shows recommended restock quantity and cost

2. Owner clicks [Kulakan] on a row
   └─ API: disburse(amount, itemId)
   └─ Wallet debited, stock incremented, status → "Aman"
   └─ Success notification added to bell icon

3. Balance and inventory updates persist in localStorage
```

### Flow 3: Owner Applies for Micro-Loan (Web)

```
1. Owner adjusts loan amount via slider (Rp 500,000 – Rp 15,000,000)
   └─ Credit score recalculates in real-time based on volume + inventory

2. Owner selects tenor: 3 / 6 / 12 months

3. Owner clicks [Ajukan Modal Cair Instan]
   └─ API: applyLoan(amount, tenor)
   └─ Balance credited, limit reduced
   └─ PINJAMAN transaction added to history
```

---

## 📁 Project Structure

```
POS Astrapay/
├── mitra-pintar-mobile/
│   ├── App.js                    # Mobile POS UI (single-file, Expo)
│   ├── src/api/
│   │   └── astrapay.js          # Mobile API layer + fallback simulation
│   ├── index.js                  # Expo entry point
│   ├── app.json                  # Expo configuration
│   └── package.json
│
└── mitra-pintar-web/
    ├── src/
    │   ├── app/
    │   │   ├── page.tsx         # Dashboard (all state, all handlers)
    │   │   ├── layout.tsx       # Root layout + font setup
    │   │   └── globals.css      # Tailwind v4 global styles
    │   ├── components/
    │   │   ├── Sidebar.tsx
    │   │   ├── Header.tsx
    │   │   ├── KPIMetrics.tsx
    │   │   ├── InventoryForecast.tsx
    │   │   ├── MicroLending.tsx
    │   │   ├── RiwayatQRIS.tsx
    │   │   └── AnalyticsCharts.tsx
    │   └── lib/
    │       └── astrapay.ts      # Web API layer + fallback simulation
    ├── public/
    ├── next.config.ts
    ├── tailwind.config.ts
    └── package.json
```

---

## 🔑 Key Design Decisions

| Decision | Rationale |
|---|---|
| No backend server (static export) | Fully client-side; no server infrastructure needed for hackathon demo |
| `localStorage` for persistence | Zero-dependency client state across page reloads |
| `stateRef` for async closures | React functional `setState` stale-closure risk eliminated |
| Fallback API simulation | App is fully usable without real AstraPay sandbox credentials |
| Mobile: single `App.js` | React Native Expo project; rapid prototyping during hackathon |

---

## 👤 Author

**Muhamad Septian Pamungkas** — AstraPay Hackathon Submission
