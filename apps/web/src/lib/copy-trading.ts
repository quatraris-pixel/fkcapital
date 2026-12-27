'use client';

export type CopyStrategy = {
  id: string;
  name: string;
  trader: string;
  allocation: number; // % of portfolio
  active: boolean;
  pnl: number;
  createdAt: string;
};

const KEY = 'fk_copy_strategies';

export function listStrategies(): CopyStrategy[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function addStrategy(name: string, trader: string, allocation: number): CopyStrategy {
  const s: CopyStrategy = {
    id: `cs_${Date.now()}`,
    name,
    trader,
    allocation,
    active: true,
    pnl: 0,
    createdAt: new Date().toISOString(),
  };
  const list = listStrategies();
  list.unshift(s);
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 10)));
  return s;
}

export function toggleStrategy(id: string) {
  const list = listStrategies().map((s) =>
    s.id === id ? { ...s, active: !s.active } : s,
  );
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function removeStrategy(id: string) {
  localStorage.setItem(
    KEY,
    JSON.stringify(listStrategies().filter((s) => s.id !== id)),
  );
}
