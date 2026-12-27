'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { getState } from '@/lib/store';
import { getNote, setNote } from '@/lib/asset-notes';
import { StickyNote } from 'lucide-react';

export default function AssetNotesPage() {
  const [symbols, setSymbols] = useState<string[]>([]);
  const [selected, setSelected] = useState('BTC');
  const [note, setNoteState] = useState('');

  useEffect(() => {
    const syms = getState().balances.map((b) => b.symbol);
    setSymbols(syms.length ? syms : ['BTC', 'ETH', 'SOL']);
  }, []);

  useEffect(() => {
    setNoteState(getNote(selected));
  }, [selected]);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-lg p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <StickyNote className="h-6 w-6 text-primary" />
            Notes par actif
          </h1>
          <p className="mb-6 text-muted-foreground">Mémo personnel sur chaque crypto</p>

          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="mb-3 w-full rounded-lg border border-border px-3 py-2 text-sm"
          >
            {symbols.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <textarea
            value={note}
            onChange={(e) => setNoteState(e.target.value)}
            rows={5}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm"
            placeholder="Vos notes..."
          />
          <button
            type="button"
            className="mt-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            onClick={() => setNote(selected, note)}
          >
            Enregistrer
          </button>
        </main>
      </div>
    </div>
  );
}
