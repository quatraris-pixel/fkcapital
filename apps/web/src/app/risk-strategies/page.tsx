'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { portfolioRiskScore } from '@/lib/risk';
import { Shield, Target, TrendingDown } from 'lucide-react';

const STRATEGIES = [
  {
    id: 'diversify',
    title: 'Diversification',
    icon: Target,
    desc: 'Répartir le capital sur plusieurs actifs pour limiter le risque de concentration.',
    tips: [
      'Ne pas dépasser 30% sur un seul actif',
      'Mélanger large caps et mid caps',
      'Conserver une part de stablecoins',
    ],
  },
  {
    id: 'sl',
    title: 'Stop-loss systématique',
    icon: TrendingDown,
    desc: 'Définir un prix de sortie maximal de perte sur chaque position.',
    tips: [
      'SL à -5% à -10% selon la volatilité',
      'Ajuster après un mouvement favorable',
      'Ne jamais trader sans SL défini',
    ],
  },
  {
    id: 'size',
    title: 'Taille de position',
    icon: Shield,
    desc: 'Limiter le risque par trade à 1-2% du capital total.',
    tips: [
      'Calculer la taille avant chaque ordre',
      'Réduire la taille en période volatile',
      'Éviter le sur-levier',
    ],
  },
];

export default function RiskStrategiesPage() {
  const risk = portfolioRiskScore();

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 text-2xl font-bold">Stratégies de gestion des risques</h1>
          <p className="mb-6 text-muted-foreground">
            Votre score actuel : <strong>{risk.label}</strong> ({risk.score}/100)
          </p>

          <div className="grid gap-4 md:grid-cols-3">
            {STRATEGIES.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.id}
                  className="rounded-xl border border-border bg-card p-5 shadow-sm"
                >
                  <div className="mb-3 flex items-center gap-2">
                    <Icon className="h-5 w-5 text-primary" />
                    <h2 className="font-semibold">{s.title}</h2>
                  </div>
                  <p className="mb-3 text-sm text-muted-foreground">{s.desc}</p>
                  <ul className="space-y-1 text-sm">
                    {s.tips.map((tip) => (
                      <li key={tip} className="flex gap-2">
                        <span className="text-primary">•</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
