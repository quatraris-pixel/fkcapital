'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { portfolioRiskScore } from '@/lib/risk';
import { getState } from '@/lib/store';
import { Heart } from 'lucide-react';

export default function HealthPage() {
  const risk = portfolioRiskScore();
  const orders = getState().orders.filter((o) => o.status === 'FILLED').length;
  const balances = getState().balances.filter((b) => b.amount > 0).length;

  const checks = [
    { label: 'Diversification', ok: risk.score < 70, detail: risk.label },
    { label: 'Activité de trading', ok: orders > 0, detail: `${orders} ordres` },
    { label: 'Actifs détenus', ok: balances > 1, detail: `${balances} actifs` },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-lg p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Heart className="h-6 w-6 text-primary" />
            Santé du portefeuille
          </h1>
          <p className="mb-6 text-muted-foreground">
            Contrôles rapides
          </p>

          <div className="space-y-2">
            {checks.map((c) => (
              <div key={c.label} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
                <div>
                  <div className="font-medium">{c.label}</div>
                  <div className="text-xs text-muted-foreground">{c.detail}</div>
                </div>
                <span className={c.ok ? 'text-success' : 'text-danger'}>
                  {c.ok ? 'OK' : 'À surveiller'}
                </span>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
