'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { getState, totalPortfolioUsd } from '@/lib/store';
import { formatPrice } from '@/lib/utils';
import { Scale } from 'lucide-react';

export default function RebalancePage() {
  const [rows, setRows] = useState<{ symbol: string; value: number; pct: number }[]>([]);
  const [target, setTarget] = useState('20');

  useEffect(() => {
    const balances = getState().balances.filter((b) => b.amount > 0);
    const total = totalPortfolioUsd(balances);
    setRows(
      balances.map((b) => ({
        symbol: b.symbol,
        value: b.amount * b.priceUsd,
        pct: total > 0 ? ((b.amount * b.priceUsd) / total) * 100 : 0,
      })),
    );
  }, []);

  const t = Number(target) || 20;

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Scale className="h-6 w-6 text-primary" />
            Rééquilibrage
          </h1>
          <p className="mb-6 text-muted-foreground">Comparez vos allocations à une cible</p>

          <div className="mb-4">
            <label className="text-sm">Cible par actif (%)</label>
            <input value={target} onChange={(e) => setTarget(e.target.value)} className="ml-2 w-20 rounded-lg border border-border px-2 py-1 text-sm" />
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="p-3">Symbole</th>
                  <th className="p-3 text-right">Valeur</th>
                  <th className="p-3 text-right">Actuel %</th>
                  <th className="p-3 text-right">Écart</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.symbol} className="border-b border-border/50">
                    <td className="p-3 font-medium">{r.symbol}</td>
                    <td className="p-3 text-right">{formatPrice(r.value, 0)}</td>
                    <td className="p-3 text-right">{r.pct.toFixed(1)}%</td>
                    <td className="p-3 text-right">{(r.pct - t).toFixed(1)}%</td>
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
