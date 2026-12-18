import { CurrencyOption } from '@/data/catalog';

export interface LiveFxResult {
  source: 'exchangerate-api' | 'fawazahmed0-cdn';
  ratesPerInr: Record<string, number>;
}

const FX_FETCH_TIMEOUT_MS = 5000;

/**
 * Fetches live currency conversion rates relative to 1 INR using free,
 * keyless public APIs (ExchangeRate-API Open Access primary, jsDelivr CDN fallback).
 */
export async function fetchLiveRatesFromInr(): Promise<LiveFxResult | null> {
  // Primary: ExchangeRate-API Open Access
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/INR', {
      next: { revalidate: 43200 },
      signal: AbortSignal.timeout(FX_FETCH_TIMEOUT_MS),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        result?: string;
        rates?: Record<string, number>;
      };
      if (data?.result === 'success' && data.rates && typeof data.rates.USD === 'number') {
        const normalized: Record<string, number> = {};
        for (const [k, v] of Object.entries(data.rates)) {
          if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
            normalized[k.toUpperCase()] = v;
          }
        }
        return { source: 'exchangerate-api', ratesPerInr: normalized };
      }
    }
  } catch {
    // Fall through to CDN mirror
  }

  // Fallback: Fawaz Ahmed open currency API on jsDelivr CDN
  try {
    const res = await fetch(
      'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/inr.json',
      {
        next: { revalidate: 43200 },
        signal: AbortSignal.timeout(FX_FETCH_TIMEOUT_MS),
      }
    );
    if (res.ok) {
      const data = (await res.json()) as { inr?: Record<string, number> };
      if (data?.inr && typeof data.inr.usd === 'number') {
        const normalized: Record<string, number> = {};
        for (const [k, v] of Object.entries(data.inr)) {
          if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
            normalized[k.toUpperCase()] = v;
          }
        }
        return { source: 'fawazahmed0-cdn', ratesPerInr: normalized };
      }
    }
  } catch {
    // Ignore network outage and preserve stored rates
  }

  return null;
}

/**
 * Keeps INR anchored at its configured store anchor (default 84 so existing
 * INR catalog prices never shift) while updating every foreign currency multiplier
 * to match live FX rates relative to INR.
 */
export function applyLiveFxToCurrencies(
  currencies: CurrencyOption[],
  ratesPerInr: Record<string, number>
): CurrencyOption[] {
  const inrEntry = currencies.find((c) => c.code === 'INR');
  const inrAnchor = inrEntry && inrEntry.rateFromUsd > 0 ? inrEntry.rateFromUsd : 84;

  return currencies.map((curr) => {
    const code = curr.code.toUpperCase();
    if (code === 'INR') {
      return { ...curr, rateFromUsd: inrAnchor };
    }
    const perInr = ratesPerInr[code];
    if (typeof perInr === 'number' && Number.isFinite(perInr) && perInr > 0) {
      const computed = Number((inrAnchor * perInr).toFixed(4));
      if (computed > 0) {
        return { ...curr, rateFromUsd: computed };
      }
    }
    return curr;
  });
}
