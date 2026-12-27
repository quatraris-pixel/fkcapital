'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { Clock } from 'lucide-react';

export default function SessionPage() {
  const now = new Date();
  const utc = now.toUTCString();
  const local = now.toLocaleString('fr-FR');

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-lg p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Clock className="h-6 w-6 text-primary" />
            Session & horaires
          </h1>
          <p className="mb-6 text-muted-foreground">
            Les marchés crypto sont ouverts 24/7
          </p>

          <div className="space-y-3 rounded-xl border border-border bg-card p-5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Heure locale</span>
              <span className="font-medium">{local}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">UTC</span>
              <span className="font-medium">{utc}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Statut</span>
              <span className="font-medium text-success">Marché ouvert</span>
            </div>
            <p className="pt-2 text-xs text-muted-foreground">
              Les paires crypto se tradent en continu. Les sessions traditionnelles (Londres, New York, Tokyo) influencent surtout la volatilité.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
