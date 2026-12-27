'use client';

import { useMemo, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { estimateFees } from '@/lib/fee-calc';
import { formatPrice } from '@/lib/utils';
import { Calculator } from 'lucide-react';

export default function CalculatorPage() {
  const [amount, setAmount] = useState('1000');
  const n = Number(amount) || 0;
  const est = useMemo(() => estimateFees(n), [n]);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-md p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Calculator className="h-6 w-6 text-primary" />
            Calculateur de frais
          </h1>
          <p className="mb-6 text-muted-foreground">
            Estimation avant un ordre
          </p>
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <label className="text-xs text-muted-foreground">
              Montant de l’ordre (USD)
            </label>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-1 mb-4 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-lg font-semibold outline-none focus:border-primary"
            />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Taux</span>
                <span>{est.ratePct}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Frais estimés</span>
                <span className="font-medium">{formatPrice(est.fee, 4)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2">
                <span className="font-medium">Net approx.</span>
                <span className="font-bold">{formatPrice(est.net, 2)}</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
