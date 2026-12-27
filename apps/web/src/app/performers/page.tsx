'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { getState } from '@/lib/store';
import { fetchLiveMarkets } from '@/lib/markets-data';
import { formatPercent, cn } from '@/lib/utils';
import { TrendingUp } from 'lucide-react';

export default function PerformersPage() {
  const [rows, setRows] = useState<{ symbol: string; change: number }[]>([]);

  useEffect(() => {
    const held = getState().balances.filter((b) => b.amount > 0).map((b) => b.symbol);
    fetchLiveMarkets(50).then((coins) => {
      const list = coins
        .filter((c) => held.includes(c.symbol))
        .map((c) => ({ symbol: c.symbol, change: c.priceChangePercentage24h || 0 }))
        .sort((a, b) => b.change - a.change);
      setRows(list);
    }).catch(() => {});
  }, []);

  const best = rows[0];
  const worst = rows[rows.length - 1];

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <TrendingUp className="h-6 w-6 text-primary" />
            Meilleurs / moins bons
          </h1>
          <p className="mb-6 text-muted-foreground">
            Performance 24h de vos actifs
          </p>

          {rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun actif détenu.</p>
          ) : (
            <>
              <div className="mb-4 grid gap-4 sm:grid-cols-2">
                {best && (
                  <div className="rounded-xl border border-border bg-card p-4">
                    <div className="text-xs text-muted-foreground">Meilleur</div>
                    <div className="mt-1 font-semibold">{best.symbol}</div>
                    <div className="text-success">{formatPercent(best.change)}</div>
                  </div>
                )}
                {worst && worst !== best && (
                  <div className="rounded-xl border border-border bg-card p-4">
                    <div className="text-xs text-muted-foreground">Moins bon</div>
                    <div className="mt-1 font-semibold">{worst.symbol}</div>
                    <div className="text-danger">{formatPercent(worst.change)}</div>
                  </div>
                )}
              </div>
              <div className="overflow-hidden rounded-xl border border-border bg-card">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="p-3">Symbole</th>
                      <th className="p-3 text-right">24h</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.symbol} className="border-b border-border/50">
                        <td className="p-3 font-medium">{r.symbol}</td>
                        <td className={cn('p-3 text-right font-medium', r.change >= 0 ? 'text-success' : 'text-danger')}>
                          {formatPercent(r.change)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
