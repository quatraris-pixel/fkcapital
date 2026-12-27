'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

const ITEMS = [
  { status: 'Fait', text: 'Trading simulation, portefeuille, marchés' },
  { status: 'Fait', text: 'Vérification compte, délais de transaction' },
  { status: 'Fait', text: 'Backend paiement Stripe (structure)' },
  { status: 'En cours', text: 'Activation des dépôts réels' },
  { status: 'À venir', text: 'Application mobile (iOS / Android)' },
  { status: 'À venir', text: 'Mode production réglementé' },
];

export default function RoadmapPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <h1 className="mb-2 text-2xl font-bold">Roadmap</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Ce qui est fait et ce qui arrive
          </p>
          <div className="space-y-2">
            {ITEMS.map((item) => (
              <div
                key={item.text}
                className="flex items-center justify-between rounded-xl border border-border bg-card p-4"
              >
                <span className="text-sm">{item.text}</span>
                <span
                  className={
                    item.status === 'Fait'
                      ? 'text-success'
                      : item.status === 'En cours'
                        ? 'text-amber-600'
                        : 'text-muted-foreground'
                  }
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
