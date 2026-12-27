'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { getState } from '@/lib/store';
import { BarChart3 } from 'lucide-react';

export default function TradeStatsPage() {
  const orders = getState().orders.filter((o) => o.status === 'FILLED');
  const buys = orders.filter((o) => o.side === 'BUY');
  const sells = orders.filter((o) => o.side === 'SELL');
  const volume = orders.reduce((s, o) => s + o.price * o.filledQuantity, 0);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <BarChart3 className="h-6 w-6 text-primary" />
            Statistiques de trading
          </h1>
          <p className="mb-6 text-muted-foreground">
            Résumé de votre activité
          </p>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Ordres exécutés</div>
              <div className="mt-1 text-2xl font-bold">{orders.length}</div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Achats / Ventes</div>
              <div className="mt-1 text-2xl font-bold">{buys.length} / {sells.length}</div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Volume total</div>
              <div className="mt-1 text-2xl font-bold">{volume.toFixed(0)} $</div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
