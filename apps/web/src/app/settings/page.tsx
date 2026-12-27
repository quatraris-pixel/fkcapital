'use client';

import { getDisplayCurrency, setDisplayCurrency, type DisplayCurrency } from '@/lib/display-currency';
import { getDensity, setDensity, type Density } from '@/lib/density';
import { getTheme, setTheme } from '@/lib/theme';
import { isSoundOn, setSoundOn } from '@/lib/sound';
import { getState, setPreferredMode } from '@/lib/store';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { type ExecutionMode, MODE_LABELS } from '@/lib/trading-modes';

export default function SettingsPage() {
  const [mode, setMode] = useState<ExecutionMode>('SIMULATION');
  const [email, setEmail] = useState('');
  const [currency, setCurrency] = useState<DisplayCurrency>('USD');
  const [density, setDensityState] = useState<Density>('comfortable');
  const [sound, setSound] = useState(true);

  useEffect(() => {
    const s = getState();
    setMode(s.preferredMode || 'SIMULATION');
    setEmail(s.user?.email || '');
    setCurrency(getDisplayCurrency());
    setDensityState(getDensity());
    setSound(isSoundOn());
  }, []);

  const changeMode = (m: ExecutionMode) => {
    const res = setPreferredMode(m);
    if (res.ok) setMode(m);
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight">Paramètres</h1>
            <p className="text-muted-foreground">Compte et préférences</p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Compte */}
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="mb-3 font-semibold">Compte</h3>
              <p className="text-sm text-muted-foreground">
                {email ? `Connecté : ${email}` : 'Non connecté'}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href="/profile" className="rounded-lg border border-border px-3 py-2 text-xs hover:bg-secondary">
                  Profil
                </Link>
                <Link href="/notifications" className="rounded-lg border border-border px-3 py-2 text-xs hover:bg-secondary">
                  Notifications
                </Link>
                <Link href="/forgot-password" className="rounded-lg border border-border px-3 py-2 text-xs hover:bg-secondary">
                  Mot de passe
                </Link>
              </div>
            </div>

            {/* Mode */}
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="mb-3 font-semibold">Mode de trading</h3>
              <p className="mb-3 text-sm text-muted-foreground">
                Mode actuel : <span className="font-medium text-foreground">{MODE_LABELS[mode]}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {(['SIMULATION', 'TESTNET'] as ExecutionMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => changeMode(m)}
                    className={`rounded-lg border px-3 py-1.5 text-sm ${
                      mode === m
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:bg-secondary'
                    }`}
                  >
                    {MODE_LABELS[m]}
                  </button>
                ))}
              </div>
            </div>

            {/* Affichage */}
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="mb-3 font-semibold">Affichage</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Devise</span>
                  <div className="flex gap-1">
                    {(['USD', 'EUR'] as DisplayCurrency[]).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => { setDisplayCurrency(c); setCurrency(c); }}
                        className={`rounded-lg border px-3 py-1 ${
                          currency === c ? 'border-primary bg-primary/10 text-primary' : 'border-border'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Densité</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => { setDensity('comfortable'); setDensityState('comfortable'); }}
                      className={`rounded-lg border px-3 py-1 ${
                        density === 'comfortable' ? 'border-primary bg-primary/10 text-primary' : 'border-border'
                      }`}
                    >
                      Confortable
                    </button>
                    <button
                      type="button"
                      onClick={() => { setDensity('compact'); setDensityState('compact'); }}
                      className={`rounded-lg border px-3 py-1 ${
                        density === 'compact' ? 'border-primary bg-primary/10 text-primary' : 'border-border'
                      }`}
                    >
                      Compact
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Son</span>
                  <button
                    type="button"
                    onClick={() => { const next = !sound; setSoundOn(next); setSound(next); }}
                    className="rounded-lg border border-border px-3 py-1 hover:bg-secondary"
                  >
                    {sound ? 'Activé' : 'Désactivé'}
                  </button>
                </div>
              </div>
            </div>

            {/* Thème */}
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="mb-3 font-semibold">Thème</h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => { setTheme('light'); location.reload(); }}
                  className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-secondary"
                >
                  Clair
                </button>
                <button
                  type="button"
                  onClick={() => { setTheme('dark'); location.reload(); }}
                  className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-secondary"
                >
                  Sombre
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
