'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { getState } from '@/lib/store';
import { listAlerts } from '@/lib/alerts';
import { listJournal } from '@/lib/journal';
import { Download } from 'lucide-react';

function download(name: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
}

export default function ExportPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-lg p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Download className="h-6 w-6 text-primary" />
            Export des données
          </h1>
          <p className="mb-6 text-muted-foreground">Téléchargez vos données locales</p>
          <div className="space-y-2">
            <button type="button" className="w-full rounded-lg border border-border bg-card px-4 py-3 text-left text-sm hover:bg-secondary"
              onClick={() => download('fk-orders.json', getState().orders)}>
              Historique des ordres
            </button>
            <button type="button" className="w-full rounded-lg border border-border bg-card px-4 py-3 text-left text-sm hover:bg-secondary"
              onClick={() => download('fk-balances.json', getState().balances)}>
              Soldes
            </button>
            <button type="button" className="w-full rounded-lg border border-border bg-card px-4 py-3 text-left text-sm hover:bg-secondary"
              onClick={() => download('fk-alerts.json', listAlerts())}>
              Alertes
            </button>
            <button type="button" className="w-full rounded-lg border border-border bg-card px-4 py-3 text-left text-sm hover:bg-secondary"
              onClick={() => download('fk-journal.json', listJournal())}>
              Journal
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
