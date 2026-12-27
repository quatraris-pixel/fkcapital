'use client';

const KEY = 'fk_asset_notes';

export function getNote(symbol: string): string {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || '{}');
    return all[symbol.toUpperCase()] || '';
  } catch {
    return '';
  }
}

export function setNote(symbol: string, note: string) {
  const all = JSON.parse(localStorage.getItem(KEY) || '{}');
  all[symbol.toUpperCase()] = note;
  localStorage.setItem(KEY, JSON.stringify(all));
}
