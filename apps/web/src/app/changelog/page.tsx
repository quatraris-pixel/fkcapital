'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

const LOG = [
  { date: 'Déc 2026', items: ['Frais ajustés (0,20 % / 0,25 %)', 'Ajouter des fonds + historique', 'Pages légales', 'Backend paiement Stripe'] },
  { date: 'Déc 2026', items: ['Menu simplifié', 'Thème clair/sombre', 'Vérification compte', 'Délais de transaction'] },
];

export default function ChangelogPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <h1 className="mb-2 text-2xl font-bold">Changelog</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Évolutions de la plateforme
          </p>
          <div className="space-y-4">
            {LOG.map((block) => (
              <div key={block.date} className="rounded-xl border border-border bg-card p-4">
                <div className="mb-2 font-semibold">{block.date}</div>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {block.items.map((i) => (
                    <li key={i}>• {i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
