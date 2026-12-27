'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { listPending, type PendingTx } from '@/lib/tx-delay';
import { listPaymentIntents, type PaymentIntent } from '@/lib/payments/service';
import { History } from 'lucide-react';

export default function FundsHistoryPage() {
  const [pending, setPending] = useState<PendingTx[]>([]);
  const [intents, setIntents] = useState<PaymentIntent[]>([]);

  useEffect(() => {
    setPending(listPending());
    setIntents(listPaymentIntents());
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <History className="h-6 w-6 text-primary" />
            Historique des fonds
          </h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Dépôts, retraits et intents de paiement
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-4">
              <h2 className="mb-3 font-semibold">Transactions</h2>
              {pending.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aucune</p>
              ) : (
                <div className="space-y-2 text-sm">
                  {pending.slice(0, 10).map((tx) => (
                    <div key={tx.id} className="flex justify-between">
                      <span>
                        {tx.type === 'deposit' ? 'Dépôt' : 'Retrait'} {tx.amount} {tx.symbol}
                      </span>
                      <span className="text-muted-foreground">{tx.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <h2 className="mb-3 font-semibold">Intents Stripe</h2>
              {intents.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aucun</p>
              ) : (
                <div className="space-y-2 text-sm">
                  {intents.slice(0, 10).map((i) => (
                    <div key={i.id} className="flex justify-between">
                      <span>
                        {i.amount} {i.currency}
                      </span>
                      <span className="text-muted-foreground">{i.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
