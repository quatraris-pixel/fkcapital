'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { computePositions, type Position } from '@/lib/positions';
import { getTarget, setTarget } from '@/lib/position-targets';
import { fetchLiveMarkets } from '@/lib/markets-data';
import { formatPrice, cn } from '@/lib/utils';
import { submitOrder } from '@/lib/trading-client';
import { pushToast } from '@/lib/toast';
import { Briefcase } from 'lucide-react';

export default function PositionsPage() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [prices, setPrices] = useState<Record<string, number>>({});

  useEffect(() => {
    setPositions(computePositions());
    fetchLiveMarkets(80)
      .then((coins) => {
        const m: Record<string, number> = {};
        for (const c of coins) m[String(c.symbol).toUpperCase()] = c.currentPrice;
        setPrices(m);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Briefcase className="h-6 w-6 text-primary" />
            Positions
          </h1>
          <p className="mb-6 text-muted-foreground">
            Ouvertes à partir de vos ordres exécutés
          </p>

          {positions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">
              Aucune position.
              <div className="mt-2">
                <Link href="/trade" className="text-primary hover:underline">
                  Trader
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="p-3">Actif</th>
                    <th className="p-3 text-right">Qté</th>
                    <th className="p-3 text-right">Prix moyen</th>
                    <th className="p-3 text-right">SL / TP</th>
                    <th className="p-3 text-right">Prix actuel</th>
                    <th className="p-3 text-right">PnL latent</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {positions.map((p) => {
                    const live = prices[p.symbol] || p.avgPrice;
                    const pnl = (live - p.avgPrice) * p.quantity;
                    const pct =
                      p.avgPrice > 0
                        ? ((live - p.avgPrice) / p.avgPrice) * 100
                        : 0;
                    return (
                      <tr key={p.symbol} className="border-b border-border/50">
                        <td className="p-3 font-medium">{p.symbol}</td>
                        <td className="p-3 text-right font-mono">
                          {p.quantity.toFixed(6)}
                        </td>
                        <td className="p-3 text-right">
                          {formatPrice(p.avgPrice)}
                        </td>
                        <td className="p-3 text-right text-xs">
                          <button
                            type="button"
                            className="text-primary hover:underline"
                            onClick={() => {
                              const sl = prompt('Stop-loss (prix)', String(getTarget(p.symbol)?.stopLoss || ''));
                              const tp = prompt('Take-profit (prix)', String(getTarget(p.symbol)?.takeProfit || ''));
                              if (sl !== null) setTarget(p.symbol, { stopLoss: Number(sl) || undefined });
                              if (tp !== null) setTarget(p.symbol, { takeProfit: Number(tp) || undefined });
                            }}
                          >
                            {getTarget(p.symbol)?.stopLoss || getTarget(p.symbol)?.takeProfit
                              ? `SL ${getTarget(p.symbol)?.stopLoss || '—'} / TP ${getTarget(p.symbol)?.takeProfit || '—'}`
                              : 'Définir'}
                          </button>
                        </td>
                        <td className="p-3 text-right">{formatPrice(live)}</td>
                        <td
                          className={cn(
                            'p-3 text-right font-medium',
                            pnl >= 0 ? 'text-success' : 'text-danger',
                          )}
                        >
                          {pnl >= 0 ? '+' : ''}
                          {formatPrice(pnl, 2)} ({pct.toFixed(2)}%)
                        </td>
                        <td className="p-3 text-right space-x-2">
                          <Link
                            href={`/trade?symbol=${p.symbol}`}
                            className="text-xs text-primary hover:underline"
                          >
                            Gérer
                          </Link>
                          <button
                            type="button"
                            className="text-xs text-danger hover:underline"
                            onClick={async () => {
                              if (!window.confirm(`Fermer la position ${p.symbol} ?`)) return;
                              const live = prices[p.symbol] || p.avgPrice;
                              const res = await submitOrder({
                                symbol: p.symbol,
                                side: 'SELL',
                                type: 'MARKET',
                                price: live,
                                quantity: p.quantity,
                              });
                              pushToast(res.ok ? 'Position fermée' : res.message, res.ok ? 'ok' : 'err');
                              if (res.ok) {
                                setPositions(computePositions());
                              }
                            }}
                          >
                            Fermer
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
