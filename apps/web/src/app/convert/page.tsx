'use client';

import { useEffect, useMemo, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { getState, type SimBalance } from '@/lib/store';
import { convertAsset } from '@/lib/convert';
import { addNotification } from '@/lib/notifications';
import { ArrowLeftRight } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function ConvertPage() {
  const [balances, setBalances] = useState<SimBalance[]>([]);
  const [from, setFrom] = useState('USDT');
  const [to, setTo] = useState('BTC');
  const [amount, setAmount] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const reload = () => setBalances(getState().balances);

  useEffect(() => {
    reload();
  }, []);

  const fromBal = balances.find((b) => b.symbol === from);
  const toBal = balances.find((b) => b.symbol === to);

  const preview = useMemo(() => {
    const n = Number(amount);
    if (!fromBal || !toBal || !Number.isFinite(n) || n <= 0) return null;
    const usd = n * fromBal.priceUsd;
    const fee = usd * 0.001;
    const receive = (usd - fee) / (toBal.priceUsd || 1);
    return { receive, fee };
  }, [amount, fromBal, toBal]);

  const onSwapSides = () => {
    setFrom(to);
    setTo(from);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    const res = convertAsset({
      from,
      to,
      amount: Number(amount),
    });
    if (!res.ok) {
      setErr(res.message);
      return;
    }
    setMsg(res.message);
    addNotification({
      title: 'Conversion',
      body: res.message,
      href: '/wallet',
    });
    setAmount('');
    reload();
  };

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight">Convertir</h1>
            <p className="text-muted-foreground">
              Échangez instantanément entre vos crypto
            </p>
          </div>

          <form
            onSubmit={onSubmit}
            className="mx-auto max-w-md space-y-4 rounded-xl border border-border bg-card p-6"
          >
            <div>
              <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                <span>De</span>
                <span>
                  Dispo :{' '}
                  {fromBal
                    ? fromBal.amount.toLocaleString('fr-FR', {
                        maximumFractionDigits: 8,
                      })
                    : '0'}{' '}
                  {from}
                </span>
              </div>
              <div className="flex gap-2">
                <select
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm"
                >
                  {balances.map((b) => (
                    <option key={b.symbol} value={b.symbol}>
                      {b.symbol}
                    </option>
                  ))}
                </select>
                <input
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="flex-1 rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={onSwapSides}
                className="rounded-full border border-border p-2 hover:bg-secondary"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>
            </div>

            <div>
              <div className="mb-1 text-xs text-muted-foreground">Vers</div>
              <select
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm"
              >
                {balances.map((b) => (
                  <option key={b.symbol} value={b.symbol}>
                    {b.symbol}
                  </option>
                ))}
              </select>
              {preview && (
                <p className="mt-2 text-sm">
                  Vous recevez ≈{' '}
                  <span className="font-semibold">
                    {preview.receive.toLocaleString('fr-FR', {
                      maximumFractionDigits: 8,
                    })}{' '}
                    {to}
                  </span>
                  <span className="text-muted-foreground">
                    {' '}
                    (frais {formatPrice(preview.fee, 2)})
                  </span>
                </p>
              )}
            </div>

            {err && <p className="text-sm text-danger">{err}</p>}
            {msg && <p className="text-sm text-success">{msg}</p>}

            <button
              type="submit"
              className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground"
            >
              Convertir
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
