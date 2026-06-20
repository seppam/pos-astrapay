# Mitra Pintar Mobile — Expo Project

React Native (Expo SDK 53) mobile POS for AstraPay Hackathon.

## App Overview

Single-file POS (`App.js`) with:
- Product grid with stock-aware cart
- Dynamic AstraPay QRIS generation + payment polling
- Digital receipt on success
- Automatic stock deduction on transaction completion

## Key Guards (DO NOT REMOVE)

| Guard | Location | Description |
|---|---|---|
| CRIT-01 | `incrementQty()` | Blocks adding more items than `product.stock` |
| POT-01 | `handleCancelPayment()` + `handleCloseSuccess()` | Clears all `setInterval` / `setTimeout` refs |
| POT-01 | `useEffect` `[paymentState, invoiceId]` | Returns cleanup clearing `pollingIntervalRef` |
| CRIT-01 | `handleCloseSuccess()` | Deducts `Math.max(0, stock - qtyPurchased)` |

## API Layer

`src/api/astrapay.js` — transparent CORS fallback simulation:
- `generateQRIS(amount, invoiceId)` → 800ms delay, returns dummy EMV QR string
- `checkQRISStatus(invoiceId)` → 1000ms delay, 80% simulated success

## Environment

```env
EXPO_PUBLIC_ASTRAPAY_SANDBOX_URL=https://api-sandbox.astrapay.com
EXPO_PUBLIC_ASTRAPAY_MERCHANT_ID=dummy_merchant_123
EXPO_PUBLIC_ASTRAPAY_API_KEY=dummy_api_key_abc
```

## Build & Run

```bash
npm install
npx expo start
# Press "i" for iOS Simulator, or scan QR with Expo Go
```

## Expo Version

See https://docs.expo.dev/versions/v56.0.0/
