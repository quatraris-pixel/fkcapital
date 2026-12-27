'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { Receipt } from 'lucide-react';

const TIERS = [
  { name: 'Standard', maker: 0.2, taker: 0.25 },
  { name: 'Pro', maker: 0.12, taker: 0.18 },
  { name: 'VIP', maker: 0.06, taker: 0.1 },
];

export default function FeesComparePage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Receipt className="h-6 w-6 text-primary" />
            Comparaison des frais
          </h1>
          <p className="mb-6 text-muted-foreground">Niveaux de frais (simulation)</p>
          <div className="grid gap-4 md:grid-cols-3">
            {TIERS.map((t) => (
              <div key={t.name} className="rounded-xl border border-border bg-card p-5">
                <h2 className="font-semibold">{t.name}</h2>
                <div className="mt-2 text-sm text-muted-foreground">Maker {t.maker}%</div>
                <div className="text-sm text-muted-foreground">Taker {t.taker}%</div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
