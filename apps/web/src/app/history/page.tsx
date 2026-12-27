'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { formatPrice, cn } from '@/lib/utils';
import { fetchOrders } from '@/lib/trading-client';
import { cancelOrder, type SimOrder } from '@/lib/store';
import { addNotification } from '@/lib/notifications';
import { Download } from 'lucide-react';

export default function HistoryPage() {
  const [orders, setOrders] = useState<SimOrder[]>([]);
  const [side, setSide] = useState<'ALL' | 'BUY' | 'SELL'>('ALL');
  const [status, setStatus] = useState<'ALL' | 'FILLED' | 'OPEN' | 'CANCELLED'>(
    'ALL',
  );
  const [q, setQ] = useState('');

  useEffect(() => {
    fetchOrders().then((r) => setOrders(r.orders));
  }, []);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (side !== 'ALL' && o.side !== side) return false;
      if (status !== 'ALL' && o.status !== status) return false;
      if (q && !o.symbol.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [orders, side, status, q]);

  const exportCsv = () => {
    const header = [
      'date',
      'symbol',
      'side',
      'type',
      'price',
      'quantity',
      'total',
      'fee',
      'status',
    ];
    const rows = filtered.map((o) =>
      [
        o.createdAt,
        o.symbol,
        o.side,
        o.type,
        o.price,
        o.quantity,
        o.total,
        o.fee,
        o.status,
      ].join(','),
    );
    const blob = new Blob([[header.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fkcapital-historique-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Historique</h1>
              <p className="text-muted-foreground">
                {filtered.length} ordre{filtered.length > 1 ? 's' : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={exportCsv}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm hover:bg-secondary disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Exporter CSV
            </button>
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filtrer par paire…"
              className="rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none focus:border-primary"
            />
            <select
              value={side}
              onChange={(e) => setSide(e.target.value as any)}
              className="rounded-lg border border-border bg-card px-3 py-2 text-sm"
            >
              <option value="ALL">Tous côtés</option>
              <option value="BUY">Achats</option>
              <option value="SELL">Ventes</option>
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="rounded-lg border border-border bg-card px-3 py-2 text-sm"
            >
              <option value="ALL">Tous statuts</option>
              <option value="FILLED">Exécutés</option>
              <option value="OPEN">Ouverts</option>
              <option value="CANCELLED">Annulés</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">
              Aucune transaction.
              <br />
              <Link href="/trade" className="text-sm text-primary hover:underline">
                Passer un ordre
              </Link>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="p-4 font-medium">Date</th>
                    <th className="p-4 font-medium">Paire</th>
                    <th className="p-4 font-medium">Type</th>
                    <th className="p-4 font-medium">Côté</th>
                    <th className="p-4 font-medium text-right">Prix</th>
                    <th className="p-4 font-medium text-right">Qté</th>
                    <th className="p-4 font-medium text-right">Total</th>
                    <th className="p-4 font-medium">Statut</th>
                    <th className="p-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((o) => (
                    <tr
                      key={o.id}
                      className="border-b border-border/50 hover:bg-secondary/40"
                    >
                      <td className="p-4 text-muted-foreground">
                        {new Date(o.createdAt).toLocaleString('fr-FR')}
                      </td>
                      <td className="p-4 font-medium">{o.symbol}</td>
                      <td className="p-4">{o.type}</td>
                      <td
                        className={cn(
                          'p-4 font-medium',
                          o.side === 'BUY' ? 'text-success' : 'text-danger',
                        )}
                      >
                        {o.side === 'BUY' ? 'Achat' : 'Vente'}
                      </td>
                      <td className="p-4 text-right">{formatPrice(o.price)}</td>
                      <td className="p-4 text-right font-mono">{o.quantity}</td>
                      <td className="p-4 text-right">
                        {formatPrice(o.total, 2)}
                      </td>
                      <td className="p-4">
                        <span className="rounded bg-secondary px-2 py-0.5 text-xs">
                          {o.status === 'FILLED'
                            ? 'Exécuté'
                            : o.status === 'OPEN'
                              ? 'Ouvert'
                              : o.status === 'CANCELLED'
                                ? 'Annulé'
                                : o.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {o.status === 'OPEN' && (
                          <button
                            type="button"
                            className="text-xs text-danger hover:underline"
                            onClick={() => {
                              const res = cancelOrder(o.id);
                              if (res.ok) {
                                addNotification({
                                  title: 'Ordre annulé',
                                  body: res.message,
                                  href: '/history',
                                });
                                fetchOrders().then((r) => setOrders(r.orders));
                              }
                            }}
                          >
                            Annuler
                          </button>
                        )}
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
