'use client';

export type JournalEntry = {
  id: string;
  symbol: string;
  note: string;
  createdAt: string;
};

const KEY = 'fk_journal';

export function listJournal(): JournalEntry[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function addJournal(symbol: string, note: string) {
  const e: JournalEntry = {
    id: `j_${Date.now()}`,
    symbol: symbol.toUpperCase(),
    note,
    createdAt: new Date().toISOString(),
  };
  const list = listJournal();
  list.unshift(e);
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
}

export function removeJournal(id: string) {
  localStorage.setItem(KEY, JSON.stringify(listJournal().filter((e) => e.id !== id)));
}
