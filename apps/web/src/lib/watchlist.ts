'use client';
import { markStep } from './onboarding';

const KEY = 'fk_watchlist';

export function getWatchlist(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function toggleWatch(symbol: string): string[] {
  try { markStep('watchlist'); } catch {}
  const s = symbol.toUpperCase();
  let list = getWatchlist();
  if (list.includes(s)) list = list.filter((x) => x !== s);
  else list = [s, ...list].slice(0, 50);
  localStorage.setItem(KEY, JSON.stringify(list));
  return list;
}

export function isWatched(symbol: string): boolean {
  return getWatchlist().includes(symbol.toUpperCase());
}
