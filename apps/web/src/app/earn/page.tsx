'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import {
  earnProducts,
  listStakes,
  stakeAsset,
  unstake,
  estimatedRewards,
  type StakePosition,
} from '@/lib/earn';
import { getState } from '@/lib/store';
import { addNotification } from '@/lib/notifications';
import { Percent } from 'lucide-react';

export default function EarnPage() {
  const [stakes, setStakes] = useState<StakePosition[]>([]);
  const [asset, setAsset] = useState('USDT');
  const [amount, setAmount] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const products = earnProducts();

  const reload = () => setStakes(listStakes());

  useEffect(() => {
    reload();
  }, []);

  const bal =
    getState().balances.find((b) => b.symbol === asset)?.amount ?? 0;

  const onStake = (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    const res = stakeAsset(asset, Number(amount));
    if (!res.ok) {
      setErr(res.message);
      return;
    }
    setMsg(res.message);
    addNotification({
      title: 'Rendement',
      body: res.message,
      href: '/earn',
    });
    setAmount('');
    reload();
  };

  const onUnstake = (id: string) => {
    const res = unstake(id);
    setMsg(res.message);
    if (res.ok) {
      addNotification({
        title: 'Retrait rendement',
        body: res.message,
        href: '/wallet',
      });
    }
    reload();
  };

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <div className="mb-6">
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
              <Percent className="h-6 w-6 text-primary" />
              Rendements
            </h1>
            <p className="text-muted-foreground">
              Faites fructifier vos actifs (simulation de gains)
            </p>
          </div>

          <div className="mb-6 grid gap-4 md:grid-cols-4">
            {products.map((p) => (
              <button
                key={p.asset}
                type="button"
                onClick={() => setAsset(p.asset)}
                className={`rounded-xl border p-4 text-left transition ${
                  asset === p.asset
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-card hover:bg-secondary/40'
                }`}
              >
                <div className="font-semibold">{p.asset}</div>
                <div className="mt-1 text-2xl font-bold text-success">
                  {p.apy}%
                </div>
                <div className="text-xs text-muted-foreground">
                  APY · min {p.min}
                </div>
              </button>
            ))}
          </div>

          <form
            onSubmit={onStake}
            className="mb-8 max-w-lg space-y-3 rounded-xl border border-border bg-card p-5"
          >
            <h2 className="font-semibold">Souscrire — {asset}</h2>
            <p className="text-xs text-muted-foreground">
              Solde disponible : {bal.toLocaleString('fr-FR', { maximumFractionDigits: 8 })}{' '}
              {asset}
            </p>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Montant"
              className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
            {err && <p className="text-sm text-danger">{err}</p>}
            {msg && <p className="text-sm text-success">{msg}</p>}
            <button
              type="submit"
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Activer le rendement
            </button>
          </form>

          <h2 className="mb-3 font-semibold">Mes positions</h2>
          {stakes.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aucune position pour le moment.
            </p>
          ) : (
            <div className="space-y-2">
              {stakes.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4"
                >
                  <div>
                    <div className="font-medium">
                      {s.amount} {s.asset} · {s.apy}% APY
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Depuis{' '}
                      {new Date(s.startedAt).toLocaleString('fr-FR')} · Gains
                      estimés{' '}
                      {estimatedRewards(s).toLocaleString('fr-FR', {
                        maximumFractionDigits: 8,
                      })}{' '}
                      {s.asset}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUnstake(s.id)}
                    className="rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-secondary"
                  >
                    Retirer
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
