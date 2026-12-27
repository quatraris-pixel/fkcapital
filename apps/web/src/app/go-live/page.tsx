'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { canGoLive } from '@/lib/production';
import { CheckCircle2, Circle } from 'lucide-react';

const STEPS = [
  { id: 'stripe', label: 'Stripe configuré', check: () => Boolean(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) },
  { id: 'db', label: 'Base de données branchée', check: () => false },
  { id: 'kyc', label: 'KYC prestataire actif', check: () => false },
  { id: 'reg', label: 'Autorisation réglementaire', check: () => false },
];

export default function GoLivePage() {
  const live = canGoLive();

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-lg p-6">
          <h1 className="mb-2 text-2xl font-bold">Passage en production</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Checklist avant l'argent réel
          </p>

          <div className="space-y-2">
            {STEPS.map((s) => {
              const ok = s.check();
              return (
                <div
                  key={s.id}
                  className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"
                >
                  {ok ? (
                    <CheckCircle2 className="h-5 w-5 text-success" />
                  ) : (
                    <Circle className="h-5 w-5 text-muted-foreground" />
                  )}
                  <span className="text-sm">{s.label}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
            {live.ok
              ? 'Prêt pour le mode production'
              : live.reasons.join(' · ')}
          </div>
          <div className="mt-4 text-xs text-muted-foreground">
            Configurez Stripe, la base de données et le KYC via les variables d'environnement.
            L'autorisation réglementaire est externe.
          </div>
        </main>
      </div>
    </div>
  );
}
