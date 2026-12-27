'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { getWatchlist, toggleWatch } from '@/lib/watchlist';
import { fetchLiveMarkets, type LiveCoin } from '@/lib/markets-data';
import { formatPrice, formatPercent } from '@/lib/utils';
import { Star } from 'lucide-react';
import { CoinIcon } from '@/components/ui/CoinIcon';

export default function WatchlistPage() {
  const [symbols, setSymbols] = useState<string[]>([]);
  const [coins, setCoins] = useState<LiveCoin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSymbols(getWatchlist());
    fetchLiveMarkets(100)
      .then(setCoins)
      .finally(() => setLoading(false));
  }, []);

  const watched = coins.filter((c) =>
    symbols.includes(c.symbol.toUpperCase()),
  );

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <div className="mb-6">
            <h1 className="flex items-center gap-2 text-2xl font-bold">
              <Star className="h-6 w-6 text-primary" />
              Favoris
            </h1>
            <p className="text-muted-foreground">
              Vos marchés suivis
            </p>
          </div>

          {loading ? (
            <p className="text-sm text-muted-foreground">Chargement…</p>
          ) : watched.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              Aucun favori. Ajoutez-en depuis{' '}
              <Link href="/markets" className="text-primary underline">
                Marchés
              </Link>
              .
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="p-4">Actif</th>
                    <th className="p-4 text-right">Prix</th>
                    <th className="p-4 text-right">24h</th>
                    <th className="p-4" />
                  </tr>
                </thead>
                <tbody>
                  {watched.map((c) => (
                    <tr
                      key={c.id}
                      className="border-b border-border/50 hover:bg-secondary/30"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <CoinIcon symbol={c.symbol} image={c.image} />
                          <div>
                            <div className="font-medium">
                              {c.symbol.toUpperCase()}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {c.name}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        {formatPrice(c.currentPrice)}
                      </td>
                      <td
                        className={`p-4 text-right ${
                          (c.priceChangePercentage24h || 0) >= 0
                            ? 'text-success'
                            : 'text-danger'
                        }`}
                      >
                        {formatPercent(c.priceChangePercentage24h)}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/trade?symbol=${c.symbol.toUpperCase()}`}
                            className="text-xs text-primary hover:underline"
                          >
                            Trader
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              setSymbols(toggleWatch(c.symbol))
                            }
                            className="text-xs text-muted-foreground hover:text-danger"
                          >
                            Retirer
                          </button>
                        </div>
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
