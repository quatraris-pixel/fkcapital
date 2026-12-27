'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { getState, totalPortfolioUsd } from '@/lib/store';
import { getSnapshots } from '@/lib/pnl';
import { FileText } from 'lucide-react';

export default function MonthlyReportPage() {
  const balances = getState().balances.filter((b) => b.amount > 0);
  const total = totalPortfolioUsd(balances);
  const snaps = getSnapshots();
  const orders = getState().orders.filter((o) => o.status === 'FILLED');
  const fees = orders.reduce((s, o) => s + (o.fee || 0), 0);
  const first = snaps[snaps.length - 1];
  const change = first ? total - first.totalUsd : 0;

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <FileText className="h-6 w-6 text-primary" />
            Rapport mensuel
          </h1>
          <p className="mb-6 text-muted-foreground">
            Résumé de votre activité
          </p>

          <div className="space-y-3 rounded-xl border border-border bg-card p-5">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Valeur actuelle</span>
              <span className="font-semibold">{total.toFixed(0)} $</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Variation (snapshots)</span>
              <span className={change >= 0 ? 'text-success' : 'text-danger'}>
                {change >= 0 ? '+' : ''}{change.toFixed(0)} $
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Ordres exécutés</span>
              <span className="font-semibold">{orders.length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Frais totaux</span>
              <span className="font-semibold">{fees.toFixed(2)} $</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Actifs détenus</span>
              <span className="font-semibold">{balances.length}</span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
