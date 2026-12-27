'use client';

import type { SimBalance } from './store';

const KEY = 'fk_testnet_balances';

const DEFAULT: SimBalance[] = [
  { symbol: 'USDT', name: 'Tether', amount: 50_000, priceUsd: 1 },
  { symbol: 'BTC', name: 'Bitcoin', amount: 0.5, priceUsd: 90000 },
  { symbol: 'ETH', name: 'Ethereum', amount: 5, priceUsd: 3500 },
];

export function getTestnetBalances(): SimBalance[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      localStorage.setItem(KEY, JSON.stringify(DEFAULT));
      return DEFAULT.map((b) => ({ ...b }));
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT.map((b) => ({ ...b }));
  }
}

export function saveTestnetBalances(balances: SimBalance[]) {
  localStorage.setItem(KEY, JSON.stringify(balances));
}

export function resetTestnetBalances(): SimBalance[] {
  const b = DEFAULT.map((x) => ({ ...x }));
  saveTestnetBalances(b);
  return b;
}
