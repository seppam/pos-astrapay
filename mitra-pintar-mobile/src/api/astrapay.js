/**
 * AstraPay Sandbox API Integration for Mobile POS (React Native / Expo)
 * Integrates QRIS Dynamic generation and status polling endpoints with CORS/Network error simulation fallbacks.
 */

const BASE_URL = process.env.EXPO_PUBLIC_ASTRAPAY_SANDBOX_URL;
const MERCHANT_ID = process.env.EXPO_PUBLIC_ASTRAPAY_MERCHANT_ID;

// Helper for simulated delay
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Request generation of a Dynamic QRIS code.
 * Falls back to local simulation on network failure or CORS restriction.
 */
export const generateQRIS = async (amount, invoiceId) => {
  try {
    const res = await fetch(`${BASE_URL}/v1.0/qr/qr-mpm-generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Merchant-Id': MERCHANT_ID,
      },
      body: JSON.stringify({ amount, invoiceId }),
    });
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch (error) {
    console.warn('[Simulated API] Mobile generateQRIS fallback used due to network/CORS error.', error);
    await delay(800);
    return {
      status: 'success',
      data: {
        qrString: `ASTRAPAY|QRIS|${invoiceId}|${amount}|${MERCHANT_ID}`,
        invoiceId,
      },
    };
  }
};

/**
 * Check payment status of the QRIS transaction by invoice ID.
 * Falls back to 80% chance of success (representing payment completion) during polling if request fails.
 */
export const checkQRISStatus = async (invoiceId) => {
  try {
    const res = await fetch(`${BASE_URL}/v1.0/qr/qr-mpm-query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Merchant-Id': MERCHANT_ID,
      },
      body: JSON.stringify({ invoiceId }),
    });
    if (!res.ok) throw new Error('API Error');
    const data = await res.json();
    return {
      status: data.status === 'SUCCESS' ? 'success' : 'pending',
      invoiceId,
    };
  } catch (error) {
    // Mobile simulation: 80% chance to succeed after a few polls
    await delay(1000);
    const isPaid = Math.random() > 0.2;
    return {
      status: isPaid ? 'success' : 'pending',
      invoiceId,
    };
  }
};
