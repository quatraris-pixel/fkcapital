'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { getState, totalPortfolioUsd } from '@/lib/store';
import { getTargets, setTarget } from '@/lib/allocation-targets';
import { Target } from 'lucide-react';

export default function AllocationTargetsPage() {
  const [rows, setRows] = useState<{ symbol: string; pct: number; target: number }[]>([]);
  const [symbol, setSymbol] = useState('BTC');
  const [target, setTargetVal] = useState('20');

  const reload = () => {
    const balances = getState().balances.filter((b) => b.amount > 0);
    const total = totalPortfolioUsd(balances);
    const targets = getTargets();
    setRows(
      balances.map((b) => ({
        symbol: b.symbol,
        pct: total > 0 ? ((b.amount * b.priceUsd) / total) * 100 : 0,
        target: targets[b.symbol] || 0,
      })),
    );
  };

  useEffect(() => {
    reload();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Target className="h-6 w-6 text-primary" />
            Cibles d'allocation
          </h1>
          <p className="mb-6 text-muted-foreground">
            Définissez vos pourcentages cibles
          </p>

          <form
            className="mb-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setTarget(symbol, Number(target) || 0);
              reload();
            }}
          >
            <input
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="w-24 rounded-lg border border-border px-3 py-2 text-sm"
            />
            <input
              value={target}
              onChange={(e) => setTargetVal(e.target.value)}
              placeholder="%"
              className="w-20 rounded-lg border border-border px-3 py-2 text-sm"
            />
            <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
              Définir
            </button>
          </form>

          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="p-3">Symbole</th>
                  <th className="p-3 text-right">Actuel</th>
                  <th className="p-3 text-right">Cible</th>
                  <th className="p-3 text-right">Écart</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.symbol} className="border-b border-border/50">
                    <td className="p-3 font-medium">{r.symbol}</td>
                    <td className="p-3 text-right">{r.pct.toFixed(1)}%</td>
                    <td className="p-3 text-right">{r.target}%</td>
                    <td className="p-3 text-right">{(r.pct - r.target).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}
