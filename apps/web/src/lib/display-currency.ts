'use client';

const KEY = 'fk_display_currency';
// approx rates for display only
const RATES: Record<string, number> = { USD: 1, EUR: 0.92 };

export type DisplayCurrency = 'USD' | 'EUR';

export function getDisplayCurrency(): DisplayCurrency {
  if (typeof window === 'undefined') return 'USD';
  const v = localStorage.getItem(KEY);
  return v === 'EUR' ? 'EUR' : 'USD';
}

export function setDisplayCurrency(c: DisplayCurrency) {
  localStorage.setItem(KEY, c);
}

export function convertFromUsd(amountUsd: number, currency?: DisplayCurrency) {
  const c = currency || getDisplayCurrency();
  return amountUsd * (RATES[c] || 1);
}

export function formatDisplay(
  amountUsd: number,
  decimals = 2,
  currency?: DisplayCurrency,
) {
  const c = currency || getDisplayCurrency();
  const v = convertFromUsd(amountUsd, c);
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: c,
    maximumFractionDigits: decimals,
  }).format(v);
}
