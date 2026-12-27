'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { fetchLiveMarkets, type LiveCoin } from '@/lib/markets-data';
import { formatPercent, formatPrice, cn } from '@/lib/utils';
import { Filter } from 'lucide-react';

type Filter = 'all' | 'gainers' | 'losers' | 'volume';

export default function MarketFiltersPage() {
  const [coins, setCoins] = useState<LiveCoin[]>([]);
  const [filter, setFilter] = useState<Filter>('gainers');

  useEffect(() => {
    fetchLiveMarkets(50).then(setCoins).catch(() => {});
  }, []);

  const list = useMemo(() => {
    const arr = [...coins];
    if (filter === 'gainers')
      return arr.sort(
        (a, b) =>
          (b.priceChangePercentage24h || 0) - (a.priceChangePercentage24h || 0),
      );
    if (filter === 'losers')
      return arr.sort(
        (a, b) =>
          (a.priceChangePercentage24h || 0) - (b.priceChangePercentage24h || 0),
      );
    if (filter === 'volume')
      return arr.sort((a, b) => (b.volume24h || 0) - (a.volume24h || 0));
    return arr;
  }, [coins, filter]);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Filter className="h-6 w-6 text-primary" />
            Filtres marchés
          </h1>
          <p className="mb-6 text-muted-foreground">
            Hausses, baisses, volume
          </p>

          <div className="mb-4 flex flex-wrap gap-2">
            {(
              [
                ['gainers', 'Plus fortes hausses'],
                ['losers', 'Plus fortes baisses'],
                ['volume', 'Plus gros volumes'],
                ['all', 'Tous'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={cn(
                  'rounded-lg border px-3 py-1.5 text-sm',
                  filter === k
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-card hover:bg-secondary',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="p-3">Symbole</th>
                  <th className="p-3 text-right">Prix</th>
                  <th className="p-3 text-right">24h</th>
                  <th className="p-3 text-right">Volume</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {list.slice(0, 30).map((c) => (
                  <tr key={c.id} className="border-b border-border/50">
                    <td className="p-3 font-medium">{c.symbol}</td>
                    <td className="p-3 text-right">{formatPrice(c.currentPrice)}</td>
                    <td
                      className={cn(
                        'p-3 text-right font-medium',
                        (c.priceChangePercentage24h || 0) >= 0
                          ? 'text-success'
                          : 'text-danger',
                      )}
                    >
                      {formatPercent(c.priceChangePercentage24h)}
                    </td>
                    <td className="p-3 text-right text-muted-foreground">
                      {formatPrice(c.volume24h, 0)}
                    </td>
                    <td className="p-3 text-right">
                      <Link
                        href={`/trade?symbol=${c.symbol}`}
                        className="text-xs text-primary hover:underline"
                      >
                        Trader
                      </Link>
                    </td>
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
