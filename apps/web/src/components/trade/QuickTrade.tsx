'use client';

import { useState } from 'react';
import { submitOrder } from '@/lib/trading-client';
import { playSuccessBeep } from '@/lib/sound';
import { addNotification } from '@/lib/notifications';
import { FEE_RATE } from '@/lib/trading-modes';

export function QuickTrade({
  symbol,
  price,
}: {
  symbol: string;
  price: number;
}) {
  const [amount, setAmount] = useState('25');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const usd = Number(amount) || 0;
  const qty = price > 0 ? usd / price : 0;

  const run = async (side: 'BUY' | 'SELL') => {
    if (!qty || qty <= 0) {
      setMsg('Montant invalide');
      return;
    }
    if (!window.confirm(`${side} ~${qty.toFixed(6)} ${symbol} (~${usd}$)`))
      return;
    setBusy(true);
    try {
      const res = await submitOrder({
        symbol,
        side,
        type: 'MARKET',
        price,
        quantity: qty,
      });
      setMsg(res.message || (res.ok ? 'OK' : 'Erreur'));
      if (res.ok) {
        playSuccessBeep();
        addNotification({
          title: `Ordre ${side}`,
          body: `${symbol} · ${usd}$`,
          href: '/history',
        });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="mb-2 text-sm font-semibold">Trade rapide · {symbol}</div>
      <div className="mb-2 flex gap-2">
        {['25', '50', '100', '250'].map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setAmount(v)}
            className="rounded-md border border-border px-2 py-1 text-xs hover:bg-secondary"
          >
            {v}$
          </button>
        ))}
      </div>
      <input
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="mb-2 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
        placeholder="Montant USD"
      />
      <div className="mb-2 text-xs text-muted-foreground">
        ≈ {qty.toFixed(6)} {symbol} · frais ~{(usd * FEE_RATE.taker).toFixed(2)}$
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => run('BUY')}
          className="flex-1 rounded-lg bg-success py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Acheter
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => run('SELL')}
          className="flex-1 rounded-lg bg-danger py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Vendre
        </button>
      </div>
      {msg && <p className="mt-2 text-xs text-muted-foreground">{msg}</p>}
    </div>
  );
}
