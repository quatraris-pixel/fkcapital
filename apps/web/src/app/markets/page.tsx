'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { MarketsTable } from '@/components/markets/MarketsTable';

export default function MarketsPage() {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight">Marchés</h1>
            <p className="text-muted-foreground">
              Toutes les cryptomonnaies — prix, volumes et capitalisations en temps réel
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-6">
            <MarketsTable />
          </div>
        </main>
      </div>
    </div>
  );
}
