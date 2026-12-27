'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { cancelOrder, getState, type SimOrder } from '@/lib/store';
import { formatPrice, cn } from '@/lib/utils';
import { addNotification } from '@/lib/notifications';

export default function OpenOrdersPage() {
  const [orders, setOrders] = useState<SimOrder[]>([]);

  const reload = () => {
    setOrders(getState().orders.filter((o) => o.status === 'OPEN'));
  };

  useEffect(() => {
    reload();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold">Ordres ouverts</h1>
              <p className="text-muted-foreground">
                {orders.length} ordre{orders.length > 1 ? 's' : ''} en attente
              </p>
            </div>
            <Link
              href="/trade"
              className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"
            >
              Nouvel ordre
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">
              Aucun ordre ouvert.
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="p-3">Paire</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Côté</th>
                    <th className="p-3 text-right">Prix</th>
                    <th className="p-3 text-right">Qté</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-b border-border/50">
                      <td className="p-3 font-medium">{o.symbol}</td>
                      <td className="p-3">{o.type}</td>
                      <td
                        className={cn(
                          'p-3 font-medium',
                          o.side === 'BUY' ? 'text-success' : 'text-danger',
                        )}
                      >
                        {o.side}
                      </td>
                      <td className="p-3 text-right">{formatPrice(o.price)}</td>
                      <td className="p-3 text-right font-mono">{o.quantity}</td>
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          className="text-xs text-danger hover:underline"
                          onClick={() => {
                            const r = cancelOrder(o.id);
                            if (r.ok) {
                              addNotification({
                                title: 'Ordre annulé',
                                body: o.symbol,
                                href: '/open-orders',
                              });
                              reload();
                            }
                          }}
                        >
                          Annuler
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
