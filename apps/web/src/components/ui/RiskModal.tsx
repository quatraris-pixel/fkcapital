'use client';

import { useEffect, useState } from 'react';
import { acceptRisk, hasAcceptedRisk } from '@/lib/disclaimer';

export function RiskModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!hasAcceptedRisk()) setOpen(true);
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
      <div className="max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
        <h2 className="text-lg font-bold">Avertissement risques</h2>
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
          Le trading de cryptomonnaies comporte un risque élevé de perte. Les
          performances passées ne préjugent pas des résultats futurs. FKCapital
          fonctionne actuellement en mode simulation pour le développement et
          les tests. Ne déposez jamais de fonds réels tant que les licences et
          contrôles réglementaires ne sont pas en place.
        </p>
        <button
          type="button"
          className="mt-5 w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground"
          onClick={() => {
            acceptRisk();
            setOpen(false);
          }}
        >
          J&apos;ai compris
        </button>
      </div>
    </div>
  );
}
