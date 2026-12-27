'use client';

import { getState, type SimBalance } from './store';

export type StakePosition = {
  id: string;
  asset: string;
  amount: number;
  apy: number;
  startedAt: string;
  rewards: number;
};

const KEY = 'fk_stakes';

const PRODUCTS: { asset: string; apy: number; min: number }[] = [
  { asset: 'USDT', apy: 4.5, min: 10 },
  { asset: 'ETH', apy: 3.2, min: 0.01 },
  { asset: 'SOL', apy: 5.8, min: 0.1 },
  { asset: 'BTC', apy: 1.5, min: 0.001 },
];

export function earnProducts() {
  return PRODUCTS;
}

export function listStakes(): StakePosition[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

function save(list: StakePosition[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

function patchBalance(symbol: string, delta: number): boolean {
  const raw = localStorage.getItem('crypto-platform-sim-v2');
  if (!raw) return false;
  try {
    const s = JSON.parse(raw);
    const b = (s.balances as SimBalance[]).find((x) => x.symbol === symbol);
    if (!b) return false;
    if (b.amount + delta < -1e-12) return false;
    b.amount = Math.max(0, b.amount + delta);
    localStorage.setItem('crypto-platform-sim-v2', JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

export function stakeAsset(
  asset: string,
  amount: number,
): { ok: boolean; message: string } {
  const product = PRODUCTS.find((p) => p.asset === asset);
  if (!product) return { ok: false, message: 'Produit indisponible' };
  if (!Number.isFinite(amount) || amount < product.min) {
    return { ok: false, message: `Minimum ${product.min} ${asset}` };
  }
  const bal = getState().balances.find((b) => b.symbol === asset);
  if (!bal || bal.amount < amount) {
    return { ok: false, message: 'Solde insuffisant' };
  }
  if (!patchBalance(asset, -amount)) {
    return { ok: false, message: 'Impossible de débiter le solde' };
  }
  const list = listStakes();
  list.unshift({
    id: `st_${Date.now()}`,
    asset,
    amount,
    apy: product.apy,
    startedAt: new Date().toISOString(),
    rewards: 0,
  });
  save(list);
  return { ok: true, message: `${amount} ${asset} mis en rendement` };
}

export function unstake(id: string): { ok: boolean; message: string } {
  const list = listStakes();
  const pos = list.find((s) => s.id === id);
  if (!pos) return { ok: false, message: 'Position introuvable' };
  // rewards approx proportional to hours
  const hours =
    (Date.now() - new Date(pos.startedAt).getTime()) / (1000 * 60 * 60);
  const reward = pos.amount * (pos.apy / 100) * (hours / (365 * 24));
  if (!patchBalance(pos.asset, pos.amount + reward)) {
    return { ok: false, message: 'Erreur lors du crédit' };
  }
  save(list.filter((s) => s.id !== id));
  return {
    ok: true,
    message: `Retrait effectué (+${reward.toFixed(6)} ${pos.asset} de gains estimés)`,
  };
}

export function estimatedRewards(pos: StakePosition): number {
  const hours =
    (Date.now() - new Date(pos.startedAt).getTime()) / (1000 * 60 * 60);
  return pos.amount * (pos.apy / 100) * (hours / (365 * 24));
}
