'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { addFunding, listFunding, type FundingTx } from '@/lib/funding';
import { formatPrice, cn } from '@/lib/utils';
import { ArrowDownUp } from 'lucide-react';
import { pushToast } from '@/lib/toast';

export default function FundingPage() {
  const [list, setList] = useState<FundingTx[]>([]);

  const reload = () => setList(listFunding());
  useEffect(() => {
    reload();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold">
                <ArrowDownUp className="h-6 w-6 text-primary" />
                Dépôts & retraits
              </h1>
              <p className="text-muted-foreground">Historique de financement</p>
            </div>
            <div className="flex gap-2">
              <Link
                href="/wallet"
                className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"
              >
                Déposer
              </Link>
              <Link
                href="/withdraw"
                className="rounded-lg border border-border bg-card px-3 py-2 text-sm"
              >
                Retirer
              </Link>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs hover:bg-secondary"
              onClick={() => {
                addFunding({
                  type: 'DEPOSIT',
                  asset: 'USDT',
                  amount: 1000,
                  note: 'Dépôt simulation manuel',
                });
                pushToast('Dépôt enregistré (sim)', 'ok');
                reload();
              }}
            >
              + Simuler dépôt 1000 USDT
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="p-3">Date</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Actif</th>
                  <th className="p-3 text-right">Montant</th>
                  <th className="p-3">Statut</th>
                </tr>
              </thead>
              <tbody>
                {list.map((tx) => (
                  <tr key={tx.id} className="border-b border-border/50">
                    <td className="p-3 text-muted-foreground">
                      {new Date(tx.at).toLocaleString('fr-FR')}
                    </td>
                    <td
                      className={cn(
                        'p-3 font-medium',
                        tx.type === 'DEPOSIT' ? 'text-success' : 'text-danger',
                      )}
                    >
                      {tx.type === 'DEPOSIT' ? 'Dépôt' : 'Retrait'}
                    </td>
                    <td className="p-3">{tx.asset}</td>
                    <td className="p-3 text-right">
                      {formatPrice(tx.amount, 2)}
                    </td>
                    <td className="p-3">
                      <span className="rounded bg-secondary px-2 py-0.5 text-xs">
                        {tx.status === 'COMPLETED' ? 'Terminé' : tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {!list.length && (
                  <tr>
                    <td
                      colSpan={5}
                      className="p-8 text-center text-muted-foreground"
                    >
                      Aucun mouvement pour le moment.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}
