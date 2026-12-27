'use client';

import { useEffect, useMemo, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import {
  getState,
  totalPortfolioUsd,
  type SimBalance,
  type SimOrder,
} from '@/lib/store';
import { getSnapshots } from '@/lib/pnl';
import { computePositions } from '@/lib/positions';
import { formatPrice, cn } from '@/lib/utils';
import { BarChart3 } from 'lucide-react';
import { Sparkline } from '@/components/dashboard/Sparkline';
import { portfolioRiskScore } from '@/lib/risk';

export default function AnalyticsPage() {
  const [balances, setBalances] = useState<SimBalance[]>([]);
  const [orders, setOrders] = useState<SimOrder[]>([]);

  useEffect(() => {
    const s = getState();
    setBalances(s.balances);
    setOrders(s.orders);
  }, []);

  const total = totalPortfolioUsd(balances);
  const positions = useMemo(() => computePositions(orders), [orders]);
  const filled = orders.filter((o) => o.status === 'FILLED');
  const buys = filled.filter((o) => o.side === 'BUY').length;
  const sells = filled.filter((o) => o.side === 'SELL').length;
  const fees = filled.reduce((s, o) => s + (o.fee || 0), 0);
  const snaps = getSnapshots();

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <BarChart3 className="h-6 w-6 text-primary" />
            Analytique
          </h1>
          <p className="mb-6 text-muted-foreground">
            Vue d&apos;ensemble de votre activité
          </p>

          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Portefeuille</div>
              <div className="mt-1 text-2xl font-bold">
                {formatPrice(total, 0)}
              </div>
              <div className="mt-2">
                <Sparkline />
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Ordres exécutés</div>
              <div className="mt-1 text-2xl font-bold">{filled.length}</div>
              <div className="mt-1 text-xs text-muted-foreground">
                {buys} achats · {sells} ventes
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Risque concentration</div>
              <div className="mt-1 text-2xl font-bold">{portfolioRiskScore().label}</div>
              <div className="mt-1 text-xs text-muted-foreground">
                {portfolioRiskScore().score}/100
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Frais totaux</div>
              <div className="mt-1 text-2xl font-bold">
                {formatPrice(fees, 2)}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Positions</div>
              <div className="mt-1 text-2xl font-bold">{positions.length}</div>
              <div className="mt-1 text-xs text-muted-foreground">
                {snaps.length} points d&apos;historique
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-4">
              <h2 className="mb-3 font-semibold">Répartition</h2>
              {balances.filter((b) => b.amount > 0).length === 0 ? (
                <p className="text-sm text-muted-foreground">Aucun actif.</p>
              ) : (
                <ul className="space-y-2">
                  {balances
                    .filter((b) => b.amount > 0)
                    .map((b) => {
                      const val = b.amount * b.priceUsd;
                      const pct = total > 0 ? (val / total) * 100 : 0;
                      return (
                        <li key={b.symbol}>
                          <div className="mb-1 flex justify-between text-sm">
                            <span className="font-medium">{b.symbol}</span>
                            <span className="text-muted-foreground">
                              {pct.toFixed(1)}% · {formatPrice(val, 0)}
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-secondary">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${Math.min(pct, 100)}%` }}
                            />
                          </div>
                        </li>
                      );
                    })}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              <h2 className="mb-3 font-semibold">Derniers ordres</h2>
              <ul className="space-y-2 text-sm">
                {filled.slice(0, 8).map((o) => (
                  <li
                    key={o.id}
                    className="flex justify-between border-b border-border/50 py-1.5"
                  >
                    <span>
                      <span
                        className={cn(
                          'font-medium',
                          o.side === 'BUY' ? 'text-success' : 'text-danger',
                        )}
                      >
                        {o.side}
                      </span>{' '}
                      {o.symbol}
                    </span>
                    <span className="text-muted-foreground">
                      {formatPrice(o.total, 2)}
                    </span>
                  </li>
                ))}
                {filled.length === 0 && (
                  <li className="text-muted-foreground">Aucun ordre.</li>
                )}
              </ul>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
