'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <h1 className="mb-2 text-2xl font-bold">Conditions d'utilisation</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Dernière mise à jour : décembre 2026
          </p>
          <div className="space-y-4 text-sm leading-relaxed">
            <p>
              FKCapital est une plateforme de trading de cryptomonnaies. L'utilisation
              en mode simulation ne constitue pas un service financier réglementé.
            </p>
            <p>
              Le passage en production (argent réel) sera soumis à autorisation
              réglementaire et à vérification d'identité.
            </p>
            <p>
              Les frais de transaction s'appliquent selon le barème en vigueur.
              Les prix affichés proviennent de sources de marché tierces.
            </p>
            <p>
              En utilisant la plateforme, vous acceptez ces conditions.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
