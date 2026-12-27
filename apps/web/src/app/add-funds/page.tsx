'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { CreditCard, Building2, Wallet, ArrowRight } from 'lucide-react';

const METHODS = [
  { id: 'card', name: 'Carte bancaire', icon: CreditCard, detail: 'Visa, Mastercard (Stripe)' },
  { id: 'sepa', name: 'Virement SEPA', icon: Building2, detail: 'Banque européenne' },
  { id: 'revolut', name: 'Revolut', icon: Wallet, detail: 'Compte lié' },
  { id: 'crypto', name: 'Dépôt crypto', icon: Wallet, detail: 'On-chain' },
];

export default function AddFundsPage() {
  const [amount, setAmount] = useState('100');
  const [stripe, setStripe] = useState<{ configured: boolean; message: string }>({
    configured: false,
    message: 'Vérification…',
  });

  useEffect(() => {
    fetch('/api/payments/status')
      .then((r) => r.json())
      .then(setStripe)
      .catch(() => setStripe({ configured: false, message: 'Indisponible' }));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-lg p-6">
          <h1 className="mb-1 text-2xl font-bold">Ajouter des fonds</h1>
          <a href="/funds-history" className="mb-4 block text-sm text-primary hover:underline">
            Voir l'historique →
          </a>
          <p className="mb-6 text-sm text-muted-foreground">
            Méthodes de dépôt
          </p>

          <div className="mb-4 rounded-lg border border-border bg-card p-3 text-sm">
            <span className="text-muted-foreground">Stripe : </span>
            <span className={stripe.configured ? 'text-success' : 'text-muted-foreground'}>
              {stripe.message}
            </span>
          </div>

          <div className="mb-4">
            <label className="text-sm text-muted-foreground">Montant (EUR)</label>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
            />
            <div className="mt-2 flex gap-2">
              {[50, 100, 250, 500].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setAmount(String(n))}
                  className="rounded-lg border border-border px-2 py-1 text-xs hover:bg-secondary"
                >
                  {n}€
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            {METHODS.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-card p-4"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5 text-primary" />
                    <div>
                      <div className="font-medium">{m.name}</div>
                      <div className="text-xs text-muted-foreground">{m.detail}</div>
                    </div>
                  </div>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    Bientôt <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
