'use client';

import { getState, totalPortfolioUsd } from './store';

export function portfolioRiskScore(): {
  score: number;
  label: string;
  concentration: number;
} {
  const balances = getState().balances.filter((b) => b.amount > 0);
  const total = totalPortfolioUsd(balances);
  if (total <= 0 || balances.length === 0) {
    return { score: 0, label: 'N/A', concentration: 0 };
  }
  const values = balances.map((b) => b.amount * b.priceUsd);
  const maxShare = Math.max(...values) / total;
  // Higher concentration = higher risk
  const score = Math.round(maxShare * 100);
  const label =
    score > 70 ? 'Élevé' : score > 40 ? 'Modéré' : 'Diversifié';
  return { score, label, concentration: maxShare * 100 };
}
