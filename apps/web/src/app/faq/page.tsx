'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

const FAQ = [
  {
    q: 'Comment déposer des fonds ?',
    a: 'En simulation, utilisez Dépôts rapides ou Ajouter des fonds. En production, carte, SEPA et crypto seront disponibles.',
  },
  {
    q: 'Quels sont les frais ?',
    a: 'Maker 0,20 % · Taker 0,25 %. Voir la page Frais pour le détail.',
  },
  {
    q: 'Comment vérifier mon compte ?',
    a: 'La vérification d’identité se fait pendant l’inscription. Elle est requise pour les retraits.',
  },
  {
    q: 'Puis-je trader en réel ?',
    a: 'Le mode réel sera activé après conformité réglementaire. Actuellement : simulation et testnet.',
  },
];

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <h1 className="mb-2 text-2xl font-bold">FAQ</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Questions fréquentes
          </p>
          <div className="space-y-3">
            {FAQ.map((item) => (
              <div key={item.q} className="rounded-xl border border-border bg-card p-4">
                <div className="font-medium">{item.q}</div>
                <p className="mt-1 text-sm text-muted-foreground">{item.a}</p>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
