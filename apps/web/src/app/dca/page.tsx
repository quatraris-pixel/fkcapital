'use client';

import { useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { Calculator } from 'lucide-react';

export default function DcaPage() {
  const [amount, setAmount] = useState('100');
  const [freq, setFreq] = useState('7');
  const [months, setMonths] = useState('12');
  const [price, setPrice] = useState('50000');

  const totalInvested = Number(amount) * (Number(months) * 30) / Number(freq);
  const coins = totalInvested / Number(price || 1);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-lg p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Calculator className="h-6 w-6 text-primary" />
            Calculateur DCA
          </h1>
          <p className="mb-6 text-muted-foreground">
            Simulation d'achats récurrents
          </p>

          <div className="space-y-3 rounded-xl border border-border bg-card p-5">
            <label className="block text-sm">
              Montant par achat ($)
              <input value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 w-full rounded-lg border border-border px-3 py-2" />
            </label>
            <label className="block text-sm">
              Fréquence (jours)
              <input value={freq} onChange={(e) => setFreq(e.target.value)} className="mt-1 w-full rounded-lg border border-border px-3 py-2" />
            </label>
            <label className="block text-sm">
              Durée (mois)
              <input value={months} onChange={(e) => setMonths(e.target.value)} className="mt-1 w-full rounded-lg border border-border px-3 py-2" />
            </label>
            <label className="block text-sm">
              Prix moyen estimé ($)
              <input value={price} onChange={(e) => setPrice(e.target.value)} className="mt-1 w-full rounded-lg border border-border px-3 py-2" />
            </label>
            <div className="mt-4 rounded-lg bg-secondary/50 p-4 text-sm">
              <div>Total investi : <strong>{totalInvested.toFixed(0)} $</strong></div>
              <div>Coins estimés : <strong>{coins.toFixed(6)}</strong></div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
