'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { createPending } from '@/lib/tx-delay';
import { isVerified } from '@/lib/verification';
import { pushToast } from '@/lib/toast';
import { Wallet } from 'lucide-react';

const PRESETS = [100, 500, 1000, 5000];

export default function DepositPresetsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-lg p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Wallet className="h-6 w-6 text-primary" />
            Dépôts rapides
          </h1>
          <p className="mb-6 text-muted-foreground">
            Ajoutez des USDT en un clic (simulation)
          </p>

          <div className="grid grid-cols-2 gap-3">
            {PRESETS.map((n) => (
              <button
                key={n}
                type="button"
                className="rounded-xl border border-border bg-card p-6 text-lg font-semibold hover:bg-secondary"
                onClick={() => {
                  if (!isVerified()) {
                    pushToast('Compte non vérifié — soumettez votre identité', 'err');
                    return;
                  }
                  createPending('deposit', n, 'USDT');
                  pushToast(`Dépôt de ${n} USDT en vérification`, 'ok');
                }}
              >
                +{n} $
              </button>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
