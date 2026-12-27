'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { Receipt } from 'lucide-react';

const ROWS = [
  { label: 'Ordre au marché', fee: '0,10 %' },
  { label: 'Ordre limite', fee: '0,08 %' },
  { label: 'Conversion instantanée', fee: '0,10 %' },
  { label: 'Retrait crypto (quand activé)', fee: 'Variable réseau' },
  { label: 'Retrait bancaire (quand activé)', fee: 'Selon prestataire' },
  { label: 'Launchpad — création', fee: 'Gratuit (phase actuelle)' },
];

export default function FeesPage() {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <div className="mb-6">
            <h1 className="flex items-center gap-2 text-2xl font-bold">
              <Receipt className="h-6 w-6 text-primary" />
              Frais
            </h1>
            <p className="text-muted-foreground">
              Grille tarifaire transparente
            </p>
          </div>
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="p-4">Service</th>
                  <th className="p-4 text-right">Frais</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr
                    key={r.label}
                    className="border-b border-border/50 last:border-0"
                  >
                    <td className="p-4">{r.label}</td>
                    <td className="p-4 text-right font-medium">{r.fee}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}
