'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import {
  addRecurring,
  listRecurring,
  removeRecurring,
  toggleRecurring,
  type RecurringBuy,
} from '@/lib/recurring';
import { addNotification } from '@/lib/notifications';
import { RefreshCw } from 'lucide-react';

export default function RecurringPage() {
  const [list, setList] = useState<RecurringBuy[]>([]);
  const [symbol, setSymbol] = useState('BTC');
  const [amount, setAmount] = useState('50');
  const [freq, setFreq] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const reload = () => setList(listRecurring());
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
            <RefreshCw className="h-6 w-6 text-primary" />
            Achats récurrents
          </h1>
          <p className="mb-6 text-muted-foreground">
            Programmez des achats automatiques (simulation)
          </p>

          <div className="mb-6 rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="text-xs text-muted-foreground">Crypto</label>
                <select
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
                >
                  {['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA', 'DOGE'].map(
                    (s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ),
                  )}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">
                  Montant USD
                </label>
                <input
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Fréquence</label>
                <select
                  value={freq}
                  onChange={(e) => setFreq(e.target.value as any)}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
                >
                  <option value="daily">Quotidien</option>
                  <option value="weekly">Hebdo</option>
                  <option value="monthly">Mensuel</option>
                </select>
              </div>
            </div>
            <button
              type="button"
              className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
              onClick={() => {
                const n = Number(amount);
                if (!n || n <= 0) return;
                addRecurring(symbol, n, freq);
                addNotification({
                  title: 'Achat récurrent créé',
                  body: `${n}$ de ${symbol} — ${freq}`,
                  href: '/recurring',
                });
                reload();
              }}
            >
              Activer
            </button>
          </div>

          <div className="space-y-2">
            {list.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Aucun achat programmé.
              </p>
            )}
            {list.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-4"
              >
                <div>
                  <div className="font-semibold">
                    {r.symbol} · {r.amountUsd}$
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {r.frequency} · {r.active ? 'Actif' : 'Pause'}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="rounded-lg border border-border px-3 py-1 text-xs hover:bg-secondary"
                    onClick={() => {
                      toggleRecurring(r.id);
                      reload();
                    }}
                  >
                    {r.active ? 'Pause' : 'Reprendre'}
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border border-border px-3 py-1 text-xs text-danger hover:bg-secondary"
                    onClick={() => {
                      removeRecurring(r.id);
                      reload();
                    }}
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
