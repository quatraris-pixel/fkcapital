'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { getSnapshots } from '@/lib/pnl';
import { Calendar } from 'lucide-react';

export default function PnlCalendarPage() {
  const snaps = getSnapshots().slice(0, 30);
  const byDay: Record<string, number> = {};
  snaps.forEach((s) => {
    const day = s.at.slice(0, 10);
    byDay[day] = s.totalUsd;
  });
  const days = Object.entries(byDay).sort((a, b) => b[0].localeCompare(a[0]));

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Calendar className="h-6 w-6 text-primary" />
            Calendrier de valeur
          </h1>
          <p className="mb-6 text-muted-foreground">
            Historique des snapshots de portefeuille
          </p>

          {days.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Pas encore de données. Naviguez dans l'app pour enregistrer des points.
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
              {days.map(([day, value]) => (
                <div key={day} className="rounded-xl border border-border bg-card p-4">
                  <div className="text-xs text-muted-foreground">{day}</div>
                  <div className="mt-1 font-semibold">{value.toFixed(0)} $</div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
