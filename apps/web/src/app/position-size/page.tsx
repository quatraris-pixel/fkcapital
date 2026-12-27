'use client';

import { useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { Crosshair } from 'lucide-react';

export default function PositionSizePage() {
  const [capital, setCapital] = useState('10000');
  const [riskPct, setRiskPct] = useState('1');
  const [entry, setEntry] = useState('50000');
  const [sl, setSl] = useState('49000');

  const riskAmount = (Number(capital) * Number(riskPct)) / 100;
  const riskPerUnit = Math.abs(Number(entry) - Number(sl));
  const size = riskPerUnit > 0 ? riskAmount / riskPerUnit : 0;

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-lg p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Crosshair className="h-6 w-6 text-primary" />
            Calculateur de taille de position
          </h1>
          <p className="mb-6 text-muted-foreground">
            Risque max par trade
          </p>

          <div className="space-y-3 rounded-xl border border-border bg-card p-5">
            <label className="block text-sm">
              Capital ($)
              <input value={capital} onChange={(e) => setCapital(e.target.value)} className="mt-1 w-full rounded-lg border border-border px-3 py-2" />
            </label>
            <label className="block text-sm">
              Risque (%)
              <input value={riskPct} onChange={(e) => setRiskPct(e.target.value)} className="mt-1 w-full rounded-lg border border-border px-3 py-2" />
            </label>
            <label className="block text-sm">
              Prix d'entrée
              <input value={entry} onChange={(e) => setEntry(e.target.value)} className="mt-1 w-full rounded-lg border border-border px-3 py-2" />
            </label>
            <label className="block text-sm">
              Stop-loss
              <input value={sl} onChange={(e) => setSl(e.target.value)} className="mt-1 w-full rounded-lg border border-border px-3 py-2" />
            </label>
            <div className="mt-4 rounded-lg bg-secondary/50 p-4 text-sm">
              <div>Montant risqué : <strong>{riskAmount.toFixed(2)} $</strong></div>
              <div>Taille suggérée : <strong>{size.toFixed(6)}</strong> unités</div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
