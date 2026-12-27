'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { listWatchlist } from '@/lib/watchlist';
import { fetchLiveMarkets, type LiveCoin } from '@/lib/markets-data';
import { formatPercent, formatPrice, cn } from '@/lib/utils';
import { Star } from 'lucide-react';

export default function FavoritesPerfPage() {
  const [coins, setCoins] = useState<LiveCoin[]>([]);
  const favs = listWatchlist();

  useEffect(() => {
    fetchLiveMarkets(50).then(setCoins).catch(() => {});
  }, []);

  const list = coins.filter((c) => favs.includes(c.symbol));

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Star className="h-6 w-6 text-primary" />
            Performance des favoris
          </h1>
          <p className="mb-6 text-muted-foreground">
            Variation 24h de votre watchlist
          </p>

          {list.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aucun favori. Ajoutez-en depuis Marchés.
            </p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="p-3">Symbole</th>
                    <th className="p-3 text-right">Prix</th>
                    <th className="p-3 text-right">24h</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((c) => (
                    <tr key={c.id} className="border-b border-border/50">
                      <td className="p-3 font-medium">{c.symbol}</td>
                      <td className="p-3 text-right">{formatPrice(c.currentPrice)}</td>
                      <td className={cn('p-3 text-right font-medium', (c.priceChangePercentage24h || 0) >= 0 ? 'text-success' : 'text-danger')}>
                        {formatPercent(c.priceChangePercentage24h)}
                      </td>
                      <td className="p-3 text-right">
                        <Link href={`/trade?symbol=${c.symbol}`} className="text-xs text-primary hover:underline">
                          Trader
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
