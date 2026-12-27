'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  dismissOnboarding,
  getChecklist,
  progress,
  type Checklist,
} from '@/lib/onboarding';

const STEPS: { key: keyof Checklist; label: string; href: string }[] = [
  { key: 'register', label: 'Créer un compte', href: '/register' },
  { key: 'deposit', label: 'Alimenter le portefeuille', href: '/wallet' },
  { key: 'trade', label: 'Passer un premier ordre', href: '/trade' },
  { key: 'watchlist', label: 'Ajouter un favori', href: '/markets' },
  { key: 'kyc', label: 'Compléter le profil / KYC', href: '/kyc' },
];

export function OnboardingCard() {
  const [c, setC] = useState<Checklist | null>(null);

  useEffect(() => {
    setC(getChecklist());
  }, []);

  if (!c || c.dismissed) return null;
  const pct = progress(c);
  if (pct >= 100) return null;

  return (
    <div className="mb-6 rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-semibold">Bien démarrer</h2>
        <button
          type="button"
          className="text-xs text-muted-foreground hover:underline"
          onClick={() => {
            dismissOnboarding();
            setC(getChecklist());
          }}
        >
          Masquer
        </button>
      </div>
      <div className="mb-3 h-2 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {STEPS.map((s) => (
          <li key={s.key}>
            <Link
              href={s.href}
              className={`flex items-center gap-2 text-sm ${
                c[s.key]
                  ? 'text-muted-foreground line-through'
                  : 'hover:text-primary'
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${
                  c[s.key]
                    ? 'bg-success text-white'
                    : 'bg-secondary text-muted-foreground'
                }`}
              >
                {c[s.key] ? '✓' : '·'}
              </span>
              {s.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
