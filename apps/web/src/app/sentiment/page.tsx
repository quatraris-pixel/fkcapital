'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { fetchLiveMarkets } from '@/lib/markets-data';
import { Smile } from 'lucide-react';

export default function SentimentPage() {
  const [score, setScore] = useState(50);
  const [label, setLabel] = useState('Neutre');

  useEffect(() => {
    fetchLiveMarkets(30).then((coins) => {
      const avg = coins.reduce((s, c) => s + (c.priceChangePercentage24h || 0), 0) / Math.max(coins.length, 1);
      const s = Math.min(100, Math.max(0, 50 + avg * 2));
      setScore(Math.round(s));
      setLabel(s > 60 ? 'Haussier' : s < 40 ? 'Baissier' : 'Neutre');
    }).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-lg p-6 text-center">
          <h1 className="mb-1 flex items-center justify-center gap-2 text-2xl font-bold">
            <Smile className="h-6 w-6 text-primary" />
            Sentiment marché
          </h1>
          <p className="mb-8 text-muted-foreground">Basé sur la variation 24h moyenne</p>
          <div className="rounded-xl border border-border bg-card p-8">
            <div className="text-6xl font-bold text-primary">{score}</div>
            <div className="mt-2 text-xl">{label}</div>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-secondary">
              <div className="h-full bg-primary" style={{ width: `${score}%` }} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
