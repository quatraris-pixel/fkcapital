'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { CheckCircle2 } from 'lucide-react';

const SERVICES = [
  { name: 'Trading', ok: true },
  { name: 'Marchés', ok: true },
  { name: 'Portefeuille', ok: true },
  { name: 'Paiements', ok: false },
];

export default function StatusPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-lg p-6">
          <h1 className="mb-2 text-2xl font-bold">Statut des services</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            État actuel de la plateforme
          </p>
          <div className="space-y-2">
            {SERVICES.map((s) => (
              <div
                key={s.name}
                className="flex items-center justify-between rounded-xl border border-border bg-card p-4"
              >
                <span className="font-medium">{s.name}</span>
                <span className={s.ok ? 'text-success' : 'text-muted-foreground'}>
                  {s.ok ? 'Opérationnel' : 'En préparation'}
                </span>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
