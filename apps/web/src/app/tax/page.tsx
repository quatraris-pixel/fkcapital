'use client';

import { useEffect, useMemo, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { getState, type SimOrder } from '@/lib/store';
import { formatPrice } from '@/lib/utils';
import { FileSpreadsheet, Download } from 'lucide-react';

export default function TaxPage() {
  const [orders, setOrders] = useState<SimOrder[]>([]);

  useEffect(() => {
    setOrders(getState().orders.filter((o) => o.status === 'FILLED'));
  }, []);

  const stats = useMemo(() => {
    let volume = 0;
    let fees = 0;
    let buys = 0;
    let sells = 0;
    for (const o of orders) {
      volume += o.total || 0;
      fees += o.fee || 0;
      if (o.side === 'BUY') buys += 1;
      else sells += 1;
    }
    return { volume, fees, buys, sells };
  }, [orders]);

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
      'mode',
    ];
    const rows = orders.map((o) =>
      [
        o.createdAt,
        o.symbol,
        o.side,
        o.type,
        o.price,
        o.quantity,
        o.total,
        o.fee,
        o.mode || 'SIMULATION',
      ].join(','),
    );
    const blob = new Blob([[header.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `fkcapital-rapport-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold">
                <FileSpreadsheet className="h-6 w-6 text-primary" />
                Rapport & export
              </h1>
              <p className="text-muted-foreground">
                Récapitulatif des opérations exécutées (simulation)
              </p>
            </div>
            <button
              type="button"
              onClick={exportCsv}
              disabled={!orders.length}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm hover:bg-secondary disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Volume</div>
              <div className="mt-1 text-xl font-bold">
                {formatPrice(stats.volume, 0)}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Frais</div>
              <div className="mt-1 text-xl font-bold">
                {formatPrice(stats.fees, 2)}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Achats</div>
              <div className="mt-1 text-xl font-bold">{stats.buys}</div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Ventes</div>
              <div className="mt-1 text-xl font-bold">{stats.sells}</div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="p-3">Date</th>
                  <th className="p-3">Paire</th>
                  <th className="p-3">Côté</th>
                  <th className="p-3 text-right">Total</th>
                  <th className="p-3 text-right">Frais</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 50).map((o) => (
                  <tr key={o.id} className="border-b border-border/50">
                    <td className="p-3 text-muted-foreground">
                      {new Date(o.createdAt).toLocaleString('fr-FR')}
                    </td>
                    <td className="p-3 font-medium">{o.symbol}</td>
                    <td className="p-3">{o.side}</td>
                    <td className="p-3 text-right">{formatPrice(o.total, 2)}</td>
                    <td className="p-3 text-right">{formatPrice(o.fee, 4)}</td>
                  </tr>
                ))}
                {!orders.length && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                      Aucune opération à exporter.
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
