'use client';

import { getState } from './store';

export function convertAsset(input: {
  from: string;
  to: string;
  amount: number;
}): { ok: boolean; message: string } {
  const from = input.from.toUpperCase();
  const to = input.to.toUpperCase();
  const amount = input.amount;
  if (from === to) return { ok: false, message: 'Choisissez deux actifs différents' };
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, message: 'Montant invalide' };
  }

  const raw = localStorage.getItem('crypto-platform-sim-v2');
  if (!raw) return { ok: false, message: 'Portefeuille indisponible' };
  try {
    const s = JSON.parse(raw);
    const balances = s.balances as {
      symbol: string;
      name: string;
      amount: number;
      priceUsd: number;
    }[];
    const src = balances.find((b) => b.symbol === from);
    if (!src || src.amount < amount) {
      return { ok: false, message: `Solde ${from} insuffisant` };
    }
    let dst = balances.find((b) => b.symbol === to);
    if (!dst) {
      dst = {
        symbol: to,
        name: to,
        amount: 0,
        priceUsd: from === 'USDT' ? 1 : 1,
      };
      // try copy price from known state
      const known = getState().balances.find((b) => b.symbol === to);
      if (known) dst.priceUsd = known.priceUsd;
      balances.push(dst);
    }
    const feeRate = 0.0025;
    const usdValue = amount * src.priceUsd;
    const fee = usdValue * feeRate;
    const receive = (usdValue - fee) / (dst.priceUsd || 1);
    src.amount -= amount;
    dst.amount += receive;
    localStorage.setItem('crypto-platform-sim-v2', JSON.stringify(s));
    return {
      ok: true,
      message: `Échange réussi : ${amount} ${from} → ${receive.toFixed(6)} ${to} (frais ~${(feeRate * 100).toFixed(1)}%)`,
    };
  } catch {
    return { ok: false, message: 'Erreur conversion' };
  }
}
