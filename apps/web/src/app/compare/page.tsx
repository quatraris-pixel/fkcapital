'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { fetchLiveMarkets, type LiveCoin } from '@/lib/markets-data';
import { formatPercent, formatPrice, cn } from '@/lib/utils';
import { Columns } from 'lucide-react';

export default function ComparePage() {
  const [coins, setCoins] = useState<LiveCoin[]>([]);
  const [a, setA] = useState('BTC');
  const [b, setB] = useState('ETH');

  useEffect(() => {
    fetchLiveMarkets(50).then(setCoins).catch(() => {});
  }, []);

  const ca = coins.find((c) => String(c.symbol).toUpperCase() === a);
  const cb = coins.find((c) => String(c.symbol).toUpperCase() === b);
  const syms = coins.map((c) => String(c.symbol).toUpperCase());

  const Card = ({ c }: { c?: LiveCoin }) => (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      {!c ? (
        <p className="text-muted-foreground">Chargement…</p>
      ) : (
        <>
          <h2 className="text-xl font-bold">
            {c.name}{' '}
            <span className="text-muted-foreground">{c.symbol}</span>
          </h2>
          <div className="mt-2 text-3xl font-bold">
            {formatPrice(c.currentPrice)}
          </div>
          <div
            className={cn(
              'mt-1 font-medium',
              (c.priceChangePercentage24h || 0) >= 0
                ? 'text-success'
                : 'text-danger',
            )}
          >
            {formatPercent(c.priceChangePercentage24h)}
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Volume 24h</dt>
              <dd>{formatPrice(c.volume24h, 0)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Market cap</dt>
              <dd>{formatPrice(c.marketCap, 0)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Haut 24h</dt>
              <dd>{formatPrice(c.high24h)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Bas 24h</dt>
              <dd>{formatPrice(c.low24h)}</dd>
            </div>
          </dl>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Columns className="h-6 w-6 text-primary" />
            Comparer
          </h1>
          <p className="mb-6 text-muted-foreground">
            Deux actifs côte à côte
          </p>
          <div className="mb-4 flex flex-wrap gap-3">
            <select
              value={a}
              onChange={(e) => setA(e.target.value)}
              className="rounded-lg border border-border bg-card px-3 py-2 text-sm"
            >
              {syms.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={b}
              onChange={(e) => setB(e.target.value)}
              className="rounded-lg border border-border bg-card px-3 py-2 text-sm"
            >
              {syms.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Card c={ca} />
            <Card c={cb} />
          </div>
        </main>
      </div>
    </div>
  );
}
