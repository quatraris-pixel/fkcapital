'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchLiveMarkets, type LiveCoin } from '@/lib/markets-data';
import { cn } from '@/lib/utils';

export function Heatmap() {
  const [coins, setCoins] = useState<LiveCoin[]>([]);

  useEffect(() => {
    fetchLiveMarkets(24).then(setCoins).catch(() => {});
  }, []);

  return (
    <div className="mb-6 rounded-xl border border-border bg-card p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold">Heatmap 24h</h3>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
        {coins.map((c) => {
          const ch = c.priceChangePercentage24h || 0;
          const intensity = Math.min(Math.abs(ch) / 8, 1);
          const bg =
            ch >= 0
              ? `rgba(14, 203, 129, ${0.15 + intensity * 0.55})`
              : `rgba(246, 70, 93, ${0.15 + intensity * 0.55})`;
          return (
            <Link
              key={c.id}
              href={`/markets/${c.symbol}`}
              className="rounded-lg p-2 text-center transition hover:ring-1 hover:ring-primary/30"
              style={{ background: bg }}
            >
              <div className="text-xs font-semibold">{c.symbol}</div>
              <div
                className={cn(
                  'text-[10px] font-medium',
                  ch >= 0 ? 'text-success' : 'text-danger',
                )}
              >
                {ch >= 0 ? '+' : ''}
                {ch.toFixed(1)}%
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
