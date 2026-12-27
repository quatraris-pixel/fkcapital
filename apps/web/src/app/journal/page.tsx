'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { addJournal, listJournal, removeJournal, type JournalEntry } from '@/lib/journal';
import { BookOpen } from 'lucide-react';

export default function JournalPage() {
  const [list, setList] = useState<JournalEntry[]>([]);
  const [symbol, setSymbol] = useState('BTC');
  const [note, setNote] = useState('');

  const reload = () => setList(listJournal());
  useEffect(() => { reload(); }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <BookOpen className="h-6 w-6 text-primary" />
            Journal de trading
          </h1>
          <p className="mb-6 text-muted-foreground">Notes sur vos décisions</p>

          <form className="mb-6 rounded-xl border border-border bg-card p-5" onSubmit={(e) => {
            e.preventDefault();
            if (!note.trim()) return;
            addJournal(symbol, note.trim());
            setNote('');
            reload();
          }}>
            <div className="mb-3 flex gap-2">
              <input value={symbol} onChange={(e) => setSymbol(e.target.value)} className="w-24 rounded-lg border border-border px-3 py-2 text-sm" />
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note..." className="flex-1 rounded-lg border border-border px-3 py-2 text-sm" />
            </div>
            <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Ajouter</button>
          </form>

          <div className="space-y-2">
            {list.map((e) => (
              <div key={e.id} className="flex justify-between rounded-xl border border-border bg-card p-4">
                <div>
                  <div className="font-medium">{e.symbol}</div>
                  <div className="text-sm text-muted-foreground">{e.note}</div>
                </div>
                <button type="button" className="text-xs text-danger" onClick={() => { removeJournal(e.id); reload(); }}>Supprimer</button>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
