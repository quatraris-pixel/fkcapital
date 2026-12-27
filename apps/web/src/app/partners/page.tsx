'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

const PARTNERS = [
  { name: 'Stripe', role: 'Paiements' },
  { name: 'Resend', role: 'Emails' },
  { name: 'CoinGecko', role: 'Données marché' },
];

export default function PartnersPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <h1 className="mb-2 text-2xl font-bold">Partenaires</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Services utilisés par la plateforme
          </p>
          <div className="space-y-2">
            {PARTNERS.map((p) => (
              <div
                key={p.name}
                className="flex items-center justify-between rounded-xl border border-border bg-card p-4"
              >
                <span className="font-medium">{p.name}</span>
                <span className="text-sm text-muted-foreground">{p.role}</span>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
