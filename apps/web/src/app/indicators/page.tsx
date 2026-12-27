'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { fetchLiveMarkets, type LiveCoin } from '@/lib/markets-data';
import { formatPercent, formatPrice, cn } from '@/lib/utils';
import { Activity } from 'lucide-react';

export default function IndicatorsPage() {
  const [coins, setCoins] = useState<LiveCoin[]>([]);
  const [fearGreed] = useState(62); // simulation

  useEffect(() => {
    fetchLiveMarkets(20).then(setCoins).catch(() => {});
  }, []);

  const avgChange =
    coins.length > 0
      ? coins.reduce((s, c) => s + (c.priceChangePercentage24h || 0), 0) /
        coins.length
      : 0;

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Activity className="h-6 w-6 text-primary" />
            Indicateurs marché
          </h1>
          <p className="mb-6 text-muted-foreground">
            Sentiment et métriques agrégées
          </p>

          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="text-xs text-muted-foreground">Fear & Greed (sim)</div>
              <div className="mt-2 text-4xl font-bold">{fearGreed}</div>
              <div className="mt-1 text-sm text-muted-foreground">
                {fearGreed > 70 ? 'Avidité' : fearGreed > 40 ? 'Neutre' : 'Peur'}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="text-xs text-muted-foreground">Variation moyenne 24h</div>
              <div
                className={cn(
                  'mt-2 text-4xl font-bold',
                  avgChange >= 0 ? 'text-success' : 'text-danger',
                )}
              >
                {avgChange >= 0 ? '+' : ''}
                {avgChange.toFixed(2)}%
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="text-xs text-muted-foreground">Actifs suivis</div>
              <div className="mt-2 text-4xl font-bold">{coins.length}</div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-3 font-semibold">Top movers</h2>
            <ul className="space-y-2">
              {coins
                .slice()
                .sort(
                  (a, b) =>
                    Math.abs(b.priceChangePercentage24h || 0) -
                    Math.abs(a.priceChangePercentage24h || 0),
                )
                .slice(0, 10)
                .map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="font-medium">{c.symbol}</span>
                    <span>{formatPrice(c.currentPrice)}</span>
                    <span
                      className={cn(
                        'font-medium',
                        (c.priceChangePercentage24h || 0) >= 0
                          ? 'text-success'
                          : 'text-danger',
                      )}
                    >
                      {formatPercent(c.priceChangePercentage24h)}
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        </main>
      </div>
    </div>
  );
}
