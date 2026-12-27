'use client';

export type PendingTx = {
  id: string;
  type: 'deposit' | 'withdraw';
  amount: number;
  symbol: string;
  status: 'pending' | 'completed';
  createdAt: string;
  completesAt: string;
};

const KEY = 'fk_pending_tx';
const DELAY_MS = 45_000; // 45 secondes

export function listPending(): PendingTx[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function createPending(type: 'deposit' | 'withdraw', amount: number, symbol: string): PendingTx {
  const now = Date.now();
  const tx: PendingTx = {
    id: `tx_${now}`,
    type,
    amount,
    symbol: symbol.toUpperCase(),
    status: 'pending',
    createdAt: new Date(now).toISOString(),
    completesAt: new Date(now + DELAY_MS).toISOString(),
  };
  const list = listPending();
  list.unshift(tx);
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
  return tx;
}

export function processPending(): PendingTx[] {
  const now = Date.now();
  const list = listPending();
  const completed: PendingTx[] = [];
  const next = list.map((tx) => {
    if (tx.status === 'pending' && new Date(tx.completesAt).getTime() <= now) {
      completed.push({ ...tx, status: 'completed' });
      return { ...tx, status: 'completed' as const };
    }
    return tx;
  });
  localStorage.setItem(KEY, JSON.stringify(next));
  return completed;
}

export function getDelaySeconds() {
  return DELAY_MS / 1000;
}
