'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { fetchLiveMarkets, type LiveCoin } from '@/lib/markets-data';
import { Activity } from 'lucide-react';

function fakeRsi(change: number) {
  return Math.min(100, Math.max(0, 50 + change * 2));
}
function fakeMacd(change: number) {
  return change * 0.5;
}

export default function AdvancedIndicatorsPage() {
  const [coins, setCoins] = useState<LiveCoin[]>([]);

  useEffect(() => {
    fetchLiveMarkets(20).then(setCoins).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Activity className="h-6 w-6 text-primary" />
            Indicateurs techniques avancés
          </h1>
          <p className="mb-6 text-muted-foreground">
            RSI, MACD et tendance (calculs simplifiés basés sur le 24h)
          </p>

          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="p-3">Symbole</th>
                  <th className="p-3 text-right">RSI</th>
                  <th className="p-3 text-right">MACD</th>
                  <th className="p-3 text-right">Signal</th>
                </tr>
              </thead>
              <tbody>
                {coins.slice(0, 15).map((c) => {
                  const ch = c.priceChangePercentage24h || 0;
                  const rsi = fakeRsi(ch);
                  const macd = fakeMacd(ch);
                  const signal =
                    rsi > 70 ? 'Surachat' : rsi < 30 ? 'Survente' : 'Neutre';
                  return (
                    <tr key={c.id} className="border-b border-border/50">
                      <td className="p-3 font-medium">{c.symbol}</td>
                      <td className="p-3 text-right">{rsi.toFixed(1)}</td>
                      <td className="p-3 text-right">{macd.toFixed(2)}</td>
                      <td className="p-3 text-right text-xs">{signal}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}
