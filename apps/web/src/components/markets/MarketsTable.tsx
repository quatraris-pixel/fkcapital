'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Star, BellRing } from 'lucide-react';
import { formatPrice, formatPercent, cn } from '@/lib/utils';
import { fetchLiveMarkets, type LiveCoin } from '@/lib/markets-data';
import { CoinIcon } from '@/components/ui/CoinIcon';
import { getWatchlist, toggleWatch } from '@/lib/watchlist';

export function MarketsTable() {
  const [markets, setMarkets] = useState<LiveCoin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState('');
  const [watch, setWatch] = useState<string[]>([]);

  useEffect(() => {
    setWatch(getWatchlist());
    let cancelled = false;
    async function load() {
      try {
        setError(null);
        const data = await fetchLiveMarkets(50);
        if (!cancelled) {
          setMarkets(data);
          setSource('Prix live');
          setLoading(false);
        }
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.message || 'Erreur de chargement');
          setLoading(false);
        }
      }
    }
    load();
    const interval = setInterval(load, 30_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground">
        Chargement des marchés…
      </div>
    );
  }

  if (error && markets.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2 text-danger">
        <span>Impossible de charger les marchés</span>
        <span className="text-xs text-muted-foreground">{error}</span>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-muted-foreground">
            <th className="pb-3 pr-2 font-medium" />
            <th className="pb-3 pr-4 font-medium">#</th>
            <th className="pb-3 pr-4 font-medium">Nom</th>
            <th className="pb-3 pr-4 font-medium text-right">Prix</th>
            <th className="pb-3 pr-4 font-medium text-right">24h %</th>
            <th className="pb-3 pr-4 font-medium text-right">Volume 24h</th>
            <th className="pb-3 pr-4 font-medium text-right">Cap.</th>
            <th className="pb-3 font-medium text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {markets.map((coin, i) => {
            const sym = String(coin.symbol ?? '').toUpperCase();
            const starred = watch.includes(sym);
            return (
              <tr
                key={coin.id + coin.symbol}
                className="border-b border-border/50 transition-colors hover:bg-secondary/30"
              >
                <td className="py-3 pr-2">
                  <button
                    type="button"
                    title={starred ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                    onClick={() => setWatch(toggleWatch(sym))}
                    className="p-1 text-muted-foreground hover:text-primary"
                  >
                    <Star
                      className={cn(
                        'h-4 w-4',
                        starred && 'fill-primary text-primary',
                      )}
                    />
                  </button>
                </td>
                <td className="py-3 pr-4 text-muted-foreground">{i + 1}</td>
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-3">
                    <CoinIcon symbol={coin.symbol} image={coin.image} size={28} />
                    <div>
                      <Link
                        href={`/markets/${coin.symbol}`}
                        className="font-medium hover:text-primary hover:underline"
                      >
                        {coin.symbol}
                      </Link>
                      <div className="text-xs text-muted-foreground">
                        {coin.name}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-3 pr-4 text-right font-medium">
                  {formatPrice(coin.currentPrice)}
                </td>
                <td
                  className={cn(
                    'py-3 pr-4 text-right font-medium',
                    coin.priceChangePercentage24h >= 0
                      ? 'text-success'
                      : 'text-danger',
                  )}
                >
                  {formatPercent(coin.priceChangePercentage24h)}
                </td>
                <td className="py-3 pr-4 text-right text-muted-foreground">
                  {formatPrice(coin.volume24h, 0)}
                </td>
                <td className="py-3 pr-4 text-right text-muted-foreground">
                  {coin.marketCap > 0 ? formatPrice(coin.marketCap, 0) : '—'}
                </td>
                <td className="py-3 text-right">
                  <Link
                    href={`/trade?symbol=${coin.symbol}`}
                    className="rounded bg-primary/15 px-2 py-1 text-xs font-medium text-primary hover:bg-primary/25"
                  >
                    Trader
                  </Link>
                  <Link
                    href={`/alerts?symbol=${coin.symbol}`}
                    className="ml-1 rounded border border-border px-2 py-1 text-xs text-muted-foreground hover:bg-secondary"
                    title="Créer une alerte"
                  >
                    <BellRing className="inline h-3 w-3" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-3 text-xs text-muted-foreground">
        {source} · rafraîchi toutes les 30 s
      </p>
    </div>
  );
}
