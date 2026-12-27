'use client';

const KEY = 'fk_allocation_targets';

export function getTargets(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

export function setTarget(symbol: string, pct: number) {
  const all = getTargets();
  all[symbol.toUpperCase()] = pct;
  localStorage.setItem(KEY, JSON.stringify(all));
}
