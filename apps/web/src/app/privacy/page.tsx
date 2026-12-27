'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <h1 className="mb-2 text-2xl font-bold">Confidentialité</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Protection de vos données
          </p>
          <div className="space-y-4 text-sm leading-relaxed">
            <p>
              Les données de compte (email, identité) sont stockées localement
              en simulation. En production, elles seront hébergées de façon sécurisée.
            </p>
            <p>
              Aucune donnée n'est vendue à des tiers. Les informations KYC
              servent uniquement à la conformité réglementaire.
            </p>
            <p>
              Vous pouvez demander la suppression de votre compte depuis les paramètres.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
