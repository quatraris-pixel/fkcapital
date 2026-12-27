'use client';

const KEY = 'fk_recent_pairs';

export function pushRecentPair(symbol: string) {
  const s = String(symbol || '').toUpperCase().replace('/USDT', '');
  if (!s) return;
  let list: string[] = [];
  try {
    list = JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {}
  list = [s, ...list.filter((x) => x !== s)].slice(0, 8);
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function getRecentPairs(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}
