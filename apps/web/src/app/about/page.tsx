'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <h1 className="mb-2 text-2xl font-bold">À propos de FKCapital</h1>
          <p className="mb-4 text-muted-foreground">
            Plateforme de trading crypto. Simulation d'abord, passage progressif vers le réel.
          </p>
          <div className="space-y-3 rounded-xl border border-border bg-card p-5 text-sm">
            <div>
              <strong>Trading</strong> — Achat, vente, conversion, ordres marché et limités.
            </div>
            <div>
              <strong>Portefeuille</strong> — Soldes, positions, historique, frais.
            </div>
            <div>
              <strong>Sécurité</strong> — Compte, 2FA, vérification d'identité.
            </div>
            <div>
              <strong>Paiements</strong> — Préparation Stripe (carte, SEPA, crypto).
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
