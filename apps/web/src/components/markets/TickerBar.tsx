'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchLiveMarkets, type LiveCoin } from '@/lib/markets-data';
import { formatPercent, cn } from '@/lib/utils';

export function TickerBar() {
  const [coins, setCoins] = useState<LiveCoin[]>([]);

  useEffect(() => {
    fetchLiveMarkets(15)
      .then(setCoins)
      .catch(() => {});
    const id = window.setInterval(() => {
      fetchLiveMarkets(15)
        .then(setCoins)
        .catch(() => {});
    }, 45_000);
    return () => window.clearInterval(id);
  }, []);

  if (!coins.length) return null;

  return (
    <div className="mb-4 overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex gap-6 overflow-x-auto px-4 py-2 text-xs">
        {coins.map((c) => (
          <Link
            key={c.id}
            href={`/trade?symbol=${c.symbol}`}
            className="flex shrink-0 items-center gap-2 hover:opacity-80"
          >
            <span className="font-semibold">{c.symbol}</span>
            <span className="text-muted-foreground">
              {Number(c.currentPrice).toLocaleString('en-US', {
                maximumFractionDigits: 6,
              })}
            </span>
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
          </Link>
        ))}
      </div>
    </div>
  );
}
