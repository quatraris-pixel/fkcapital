'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchLiveMarkets, type LiveCoin } from '@/lib/markets-data';
import { formatPercent, formatPrice, cn } from '@/lib/utils';

export function Movers() {
  const [up, setUp] = useState<LiveCoin[]>([]);
  const [down, setDown] = useState<LiveCoin[]>([]);

  useEffect(() => {
    fetchLiveMarkets(40)
      .then((coins) => {
        const sorted = [...coins].sort(
          (a, b) =>
            (b.priceChangePercentage24h || 0) -
            (a.priceChangePercentage24h || 0),
        );
        setUp(sorted.slice(0, 5));
        setDown(sorted.slice(-5).reverse());
      })
      .catch(() => {});
  }, []);

  const Col = ({
    title,
    list,
    positive,
  }: {
    title: string;
    list: LiveCoin[];
    positive: boolean;
  }) => (
    <div className="rounded-xl border border-border bg-card p-4">
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      <ul className="space-y-2">
        {list.map((c) => (
          <li key={c.id}>
            <Link
              href={`/trade?symbol=${c.symbol}`}
              className="flex items-center justify-between text-sm hover:bg-secondary/60 rounded-md px-1 py-1"
            >
              <span className="font-medium">{c.symbol}</span>
              <span className="text-muted-foreground">
                {formatPrice(c.currentPrice)}
              </span>
              <span
                className={cn(
                  'font-medium',
                  positive ? 'text-success' : 'text-danger',
                )}
              >
                {formatPercent(c.priceChangePercentage24h)}
              </span>
            </Link>
          </li>
        ))}
        {list.length === 0 && (
          <li className="text-xs text-muted-foreground">Chargement…</li>
        )}
      </ul>
    </div>
  );

  return (
    <div className="mb-6 grid gap-4 md:grid-cols-2">
      <Col title="Plus fortes hausses" list={up} positive />
      <Col title="Plus fortes baisses" list={down} positive={false} />
    </div>
  );
}
