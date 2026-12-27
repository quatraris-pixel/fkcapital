'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { listPending, processPending, type PendingTx, getDelaySeconds } from '@/lib/tx-delay';
import { depositSimulation } from '@/lib/store';
import { Clock } from 'lucide-react';

export default function PendingTxPage() {
  const [list, setList] = useState<PendingTx[]>([]);

  const reload = () => {
    const done = processPending();
    done.forEach((tx) => {
      if (tx.type === 'deposit') {
        depositSimulation(tx.symbol, tx.amount);
      }
    });
    setList(listPending());
  };

  useEffect(() => {
    reload();
    const id = setInterval(reload, 3000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Clock className="h-6 w-6 text-primary" />
            Transactions en cours
          </h1>
          <p className="mb-6 text-muted-foreground">
            Délai de vérification : ~{getDelaySeconds()} secondes
          </p>

          {list.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune transaction en attente.</p>
          ) : (
            <div className="space-y-2">
              {list.map((tx) => (
                <div key={tx.id} className="flex justify-between rounded-xl border border-border bg-card p-4">
                  <div>
                    <div className="font-medium">
                      {tx.type === 'deposit' ? 'Dépôt' : 'Retrait'} {tx.amount} {tx.symbol}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(tx.createdAt).toLocaleString('fr-FR')}
                    </div>
                  </div>
                  <span className={tx.status === 'pending' ? 'text-amber-600' : 'text-success'}>
                    {tx.status === 'pending' ? 'En vérification' : 'Terminé'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
