'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { getSnapshots } from '@/lib/pnl';
import { getState, totalPortfolioUsd } from '@/lib/store';
import { formatPrice } from '@/lib/utils';
import { LineChart } from 'lucide-react';

export default function PortfolioChartPage() {
  const [points, setPoints] = useState<number[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const snaps = getSnapshots()
      .slice(0, 30)
      .reverse()
      .map((s) => s.totalUsd);
    setPoints(snaps.length >= 2 ? snaps : [totalPortfolioUsd(getState().balances)]);
    setCurrent(totalPortfolioUsd(getState().balances));
  }, []);

  const min = Math.min(...points, current);
  const max = Math.max(...points, current);
  const range = max - min || 1;
  const w = 600;
  const h = 200;
  const d = points
    .map((p, i) => {
      const x = (i / Math.max(points.length - 1, 1)) * w;
      const y = h - ((p - min) / range) * h;
      return `${i === 0 ? 'M' : 'L'}${x},${y}`;
    })
    .join(' ');

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <LineChart className="h-6 w-6 text-primary" />
            Évolution du portefeuille
          </h1>
          <p className="mb-6 text-muted-foreground">
            Valeur actuelle : {formatPrice(current, 0)}
          </p>
          <div className="rounded-xl border border-border bg-card p-4">
            {points.length < 2 ? (
              <p className="py-12 text-center text-sm text-muted-foreground">
                Pas encore assez de données. Naviguez dans l'app pour enregistrer des points.
              </p>
            ) : (
              <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height: 220 }}>
                <path d={d} fill="none" stroke="#3b82f6" strokeWidth="2" />
              </svg>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
