'use client';

import { useEffect, useState } from 'react';
import { formatPrice, formatPercent } from '@/lib/utils';
import { fetchGlobalStats } from '@/lib/markets-data';

export function GlobalStats() {
  const [data, setData] = useState<{
    totalMarketCap: number;
    totalVolume24h: number;
    btcDominance: number;
    marketCapChange24h: number;
    offline?: boolean;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const g = await fetchGlobalStats();
        if (!cancelled && g) setData(g);
      } catch {
        if (!cancelled) {
          setData({
            totalMarketCap: 0,
            totalVolume24h: 0,
            btcDominance: 0,
            marketCapChange24h: 0,
            offline: true,
          });
        }
      }
    }
    load();
    const t = setInterval(load, 60_000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, []);

  const offline = data?.offline;
  const cards = [
    {
      label: 'Capitalisation totale',
      value:
        data && data.totalMarketCap > 0
          ? formatPrice(data.totalMarketCap, 0)
          : offline
            ? 'Hors ligne'
            : '—',
      sub:
        data && data.totalMarketCap > 0
          ? formatPercent(data.marketCapChange24h)
          : '',
      positive: (data?.marketCapChange24h ?? 0) >= 0,
    },
    {
      label: 'Volume 24h',
      value:
        data && data.totalVolume24h > 0
          ? formatPrice(data.totalVolume24h, 0)
          : '—',
      sub: '',
      positive: true,
    },
    {
      label: 'Dominance BTC',
      value:
        data && data.btcDominance > 0
          ? `${data.btcDominance.toFixed(1)}%`
          : '—',
      sub: '',
      positive: true,
    },
    {
      label: 'Mode trading',
      value: 'Simulation',
      sub: 'Argent réel désactivé',
      positive: true,
      warning: true,
    },
  ];

  return (
    <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-border bg-card p-5"
        >
          <div className="text-sm text-muted-foreground">{card.label}</div>
          <div
            className={`mt-1 text-2xl font-semibold ${card.warning ? 'text-warning' : ''}`}
          >
            {card.value}
          </div>
          {card.sub && (
            <div
              className={`mt-1 text-xs ${
                card.warning
                  ? 'text-muted-foreground'
                  : card.positive
                    ? 'text-success'
                    : 'text-danger'
              }`}
            >
              {card.sub}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
