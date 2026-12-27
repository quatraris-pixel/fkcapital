'use client';

export type RecurringBuy = {
  id: string;
  symbol: string;
  amountUsd: number;
  frequency: 'daily' | 'weekly' | 'monthly';
  active: boolean;
  createdAt: string;
  lastRunAt?: string;
};

const KEY = 'fk_recurring_buys';

export function listRecurring(): RecurringBuy[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveRecurring(list: RecurringBuy[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function addRecurring(
  symbol: string,
  amountUsd: number,
  frequency: RecurringBuy['frequency'],
): RecurringBuy {
  const item: RecurringBuy = {
    id: `rb_${Date.now()}`,
    symbol: symbol.toUpperCase(),
    amountUsd,
    frequency,
    active: true,
    createdAt: new Date().toISOString(),
  };
  const list = listRecurring();
  list.unshift(item);
  saveRecurring(list.slice(0, 20));
  return item;
}

export function toggleRecurring(id: string) {
  const list = listRecurring().map((r) =>
    r.id === id ? { ...r, active: !r.active } : r,
  );
  saveRecurring(list);
}

export function removeRecurring(id: string) {
  saveRecurring(listRecurring().filter((r) => r.id !== id));
}
