'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { fetchLiveMarkets, type LiveCoin } from '@/lib/markets-data';
import { formatPercent, formatPrice, cn } from '@/lib/utils';
import { buildOrderBook } from '@/lib/orderbook';
import { CandleChart } from '@/components/charts/CandleChart';
import { QuickTrade } from '@/components/trade/QuickTrade';

export default function CoinDetailPage() {
  const params = useParams();
  const symbol = String(params.symbol || '').toUpperCase();
  const [coin, setCoin] = useState<LiveCoin | null>(null);
  const [book, setBook] = useState(buildOrderBook(100));

  useEffect(() => {
    fetchLiveMarkets(100).then((list) => {
      const c = list.find((x) => x.symbol.toUpperCase() === symbol) || null;
      setCoin(c);
      if (c) setBook(buildOrderBook(c.currentPrice));
    });
  }, [symbol]);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <div className="mb-4 text-sm text-muted-foreground">
            <Link href="/markets" className="hover:text-primary">
              Marchés
            </Link>{' '}
            / {symbol}
          </div>
          {!coin ? (
            <p className="text-muted-foreground">Chargement de {symbol}…</p>
          ) : (
            <>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold">
                    {coin.name}{' '}
                    <span className="text-muted-foreground">{coin.symbol}</span>
                  </h1>
                  <div className="mt-1 flex items-center gap-3">
                    <span className="text-3xl font-bold">
                      {formatPrice(coin.currentPrice)}
                    </span>
                    <span
                      className={cn(
                        'font-medium',
                        (coin.priceChangePercentage24h || 0) >= 0
                          ? 'text-success'
                          : 'text-danger',
                      )}
                    >
                      {formatPercent(coin.priceChangePercentage24h)}
                    </span>
                  </div>
                </div>
                <Link
                  href={`/trade?symbol=${coin.symbol}`}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                >
                  Trader {coin.symbol}
                </Link>
              </div>

              <div className="mb-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-border bg-card p-4">
                  <div className="text-xs text-muted-foreground">
                    Cap. marché
                  </div>
                  <div className="mt-1 font-semibold">
                    {formatPrice(coin.marketCap || 0, 0)}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                  <div className="text-xs text-muted-foreground">Volume 24h</div>
                  <div className="mt-1 font-semibold">
                    {formatPrice(coin.volume24h || 0, 0)}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                  <div className="text-xs text-muted-foreground">Haut 24h</div>
                  <div className="mt-1 font-semibold">
                    {formatPrice(coin.high24h || 0)}
                  </div>
                </div>
              </div>

              <div className="mb-6 grid gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <CandleChart price={coin.currentPrice} />
                </div>
                <QuickTrade symbol={coin.symbol} price={coin.currentPrice} />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-border bg-card p-4">
                  <h3 className="mb-2 text-sm font-semibold text-danger">
                    Ventes (asks)
                  </h3>
                  <ul className="space-y-1 font-mono text-xs">
                    {book.asks
                      .slice()
                      .reverse()
                      .map((l) => (
                        <li key={l.price} className="flex justify-between">
                          <span className="text-danger">{l.price}</span>
                          <span>{l.amount}</span>
                          <span className="text-muted-foreground">
                            {l.total}
                          </span>
                        </li>
                      ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                  <h3 className="mb-2 text-sm font-semibold text-success">
                    Achats (bids)
                  </h3>
                  <ul className="space-y-1 font-mono text-xs">
                    {book.bids.map((l) => (
                      <li key={l.price} className="flex justify-between">
                        <span className="text-success">{l.price}</span>
                        <span>{l.amount}</span>
                        <span className="text-muted-foreground">{l.total}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
