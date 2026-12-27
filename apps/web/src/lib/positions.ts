'use client';

import { getState, type SimOrder } from './store';

export type Position = {
  symbol: string;
  quantity: number;
  avgPrice: number;
  realizedHint: number;
};

/** Positions approx. depuis les ordres exécutés */
export function computePositions(orders?: SimOrder[]): Position[] {
  const list = orders || getState().orders;
  const map = new Map<string, { qty: number; cost: number }>();

  for (const o of list) {
    if (o.status !== 'FILLED') continue;
    const base = o.symbol.replace('/USDT', '').toUpperCase();
    const cur = map.get(base) || { qty: 0, cost: 0 };
    if (o.side === 'BUY') {
      cur.cost += o.price * o.quantity;
      cur.qty += o.quantity;
    } else {
      cur.qty -= o.quantity;
      cur.cost -= o.price * o.quantity;
    }
    map.set(base, cur);
  }

  const out: Position[] = [];
  for (const [symbol, v] of map) {
    if (v.qty > 0.0000001) {
      out.push({
        symbol,
        quantity: v.qty,
        avgPrice: v.qty > 0 ? Math.abs(v.cost) / v.qty : 0,
        realizedHint: 0,
      });
    }
  }
  return out.sort((a, b) => b.quantity * b.avgPrice - a.quantity * a.avgPrice);
}
