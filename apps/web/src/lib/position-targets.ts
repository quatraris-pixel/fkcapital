'use client';

export type PositionTarget = {
  symbol: string;
  stopLoss?: number;
  takeProfit?: number;
};

const KEY = 'fk_position_targets';

export function getTargets(): Record<string, PositionTarget> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

export function setTarget(symbol: string, t: Partial<PositionTarget>) {
  const all = getTargets();
  all[symbol.toUpperCase()] = {
    symbol: symbol.toUpperCase(),
    ...all[symbol.toUpperCase()],
    ...t,
  };
  localStorage.setItem(KEY, JSON.stringify(all));
}

export function getTarget(symbol: string): PositionTarget | undefined {
  return getTargets()[symbol.toUpperCase()];
}
