'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import {
  addStrategy,
  listStrategies,
  removeStrategy,
  toggleStrategy,
  type CopyStrategy,
} from '@/lib/copy-trading';
import { Users, Plus } from 'lucide-react';
import { pushToast } from '@/lib/toast';

export default function CopyTradingPage() {
  const [list, setList] = useState<CopyStrategy[]>([]);
  const [name, setName] = useState('');
  const [trader, setTrader] = useState('');
  const [alloc, setAlloc] = useState('10');

  const reload = () => setList(listStrategies());
  useEffect(() => {
    reload();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Users className="h-6 w-6 text-primary" />
            Copy trading
          </h1>
          <p className="mb-6 text-muted-foreground">
            Suivez des stratégies (simulation)
          </p>

          <form
            className="mb-6 rounded-xl border border-border bg-card p-5 shadow-sm"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim() || !trader.trim()) {
                pushToast('Nom et trader requis', 'err');
                return;
              }
              addStrategy(name.trim(), trader.trim(), Number(alloc) || 10);
              pushToast('Stratégie ajoutée', 'ok');
              setName('');
              setTrader('');
              reload();
            }}
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nom stratégie"
                className="rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
              />
              <input
                value={trader}
                onChange={(e) => setTrader(e.target.value)}
                placeholder="Trader à suivre"
                className="rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
              />
              <input
                value={alloc}
                onChange={(e) => setAlloc(e.target.value)}
                placeholder="% allocation"
                className="rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              <Plus className="h-4 w-4" />
              Ajouter
            </button>
          </form>

          {list.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune stratégie.</p>
          ) : (
            <div className="space-y-2">
              {list.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-4"
                >
                  <div>
                    <div className="font-semibold">{s.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {s.trader} · {s.allocation}% · {s.active ? 'Actif' : 'Pause'}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="rounded border border-border px-3 py-1 text-xs hover:bg-secondary"
                      onClick={() => {
                        toggleStrategy(s.id);
                        reload();
                      }}
                    >
                      {s.active ? 'Pause' : 'Reprendre'}
                    </button>
                    <button
                      type="button"
                      className="rounded border border-border px-3 py-1 text-xs text-danger hover:bg-secondary"
                      onClick={() => {
                        removeStrategy(s.id);
                        reload();
                      }}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
