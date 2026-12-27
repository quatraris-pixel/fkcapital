'use client';

const KEY = 'fk_portfolio_snapshots';

export type Snapshot = { at: string; totalUsd: number };

export function recordSnapshot(totalUsd: number) {
  if (typeof window === 'undefined') return;
  try {
    const list: Snapshot[] = JSON.parse(localStorage.getItem(KEY) || '[]');
    const last = list[0];
    const now = Date.now();
    if (last && now - +new Date(last.at) < 60_000) {
      list[0] = { at: new Date().toISOString(), totalUsd };
    } else {
      list.unshift({ at: new Date().toISOString(), totalUsd });
    }
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 48)));
  } catch {}
}

export function getSnapshots(): Snapshot[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function getPnl(): {
  current: number;
  changeUsd: number;
  changePct: number;
} {
  const snaps = getSnapshots();
  if (snaps.length === 0) return { current: 0, changeUsd: 0, changePct: 0 };
  const current = snaps[0].totalUsd;
  const old = snaps[Math.min(snaps.length - 1, 12)]?.totalUsd ?? current;
  const changeUsd = current - old;
  const changePct = old > 0 ? (changeUsd / old) * 100 : 0;
  return { current, changeUsd, changePct };
}
