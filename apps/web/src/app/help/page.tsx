'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { HelpCircle } from 'lucide-react';

const FAQ = [
  {
    q: 'Comment créer un compte ?',
    a: 'Cliquez sur Inscription et suivez les étapes : identité, vérification et comptes liés.',
  },
  {
    q: 'Comment trader ?',
    a: 'Ouvrez Trader, choisissez une paire, un type d’ordre (marché, limite…) puis validez.',
  },
  {
    q: 'Comment déposer des fonds ?',
    a: 'Depuis Portefeuille vous pouvez créditer un solde d’essai. Les dépôts bancaires réels s’activeront après validation réglementaire.',
  },
  {
    q: 'Mot de passe oublié ?',
    a: 'Sur la page de connexion, utilisez « Mot de passe oublié » pour recevoir un lien par e-mail.',
  },
  {
    q: 'Qu’est-ce que le Launchpad ?',
    a: 'Un outil pour créer et lancer vos propres tokens, avec suivi du statut et adresse de contrat.',
  },
  {
    q: 'Comment activer le 2FA ?',
    a: 'Rendez-vous dans Mon profil → Sécurité pour configurer la double authentification.',
  },
];

export default function HelpPage() {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-3xl p-6">
          <div className="mb-8">
            <h1 className="flex items-center gap-2 text-2xl font-bold">
              <HelpCircle className="h-6 w-6 text-primary" />
              Centre d’aide
            </h1>
            <p className="text-muted-foreground">
              Questions fréquentes sur FKCapital
            </p>
          </div>
          <div className="space-y-3">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-xl border border-border bg-card p-4"
              >
                <summary className="cursor-pointer list-none font-medium">
                  {item.q}
                </summary>
                <p className="mt-2 text-sm text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
