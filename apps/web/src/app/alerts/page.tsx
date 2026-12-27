'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import {
  addAlert,
  listAlerts,
  removeAlert,
  checkAlerts,
  type PriceAlert,
} from '@/lib/alerts';
import { fetchLiveMarkets } from '@/lib/markets-data';
import { addNotification } from '@/lib/notifications';
import { BellRing } from 'lucide-react';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const searchParams = useSearchParams();
  const [symbol, setSymbol] = useState(searchParams.get('symbol') || 'BTC');
  const [direction, setDirection] = useState<'above' | 'below'>('above');
  const [price, setPrice] = useState('');
  const [percent, setPercent] = useState('');
  const [msg, setMsg] = useState('');
  const [symbols, setSymbols] = useState<string[]>(['BTC', 'ETH', 'SOL']);

  const reload = () => setAlerts(listAlerts());

  useEffect(() => {
    reload();
    fetchLiveMarkets(30)
      .then((coins) => {
        setSymbols(coins.map((c) => c.symbol.toUpperCase()).slice(0, 30));
        let any = false;
        for (const c of coins) {
          const hit = checkAlerts(c.symbol, c.currentPrice);
          for (const a of hit) {
            any = true;
            addNotification({
              title: 'Alerte prix',
              body: `${a.symbol} a franchi ${a.price} (${a.direction === 'above' ? 'au-dessus' : 'en-dessous'})`,
              href: '/trade',
            });
          }
        }
        if (any) reload();
      })
      .catch(() => {});
  }, []);

  const onCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addAlert({
      symbol,
      direction,
      price: Number(price),
    });
    setMsg(res.message);
    if (res.ok) {
      addNotification({
        title: 'Alerte créée',
        body: `${symbol} ${direction === 'above' ? '≥' : '≤'} ${price}`,
        href: '/alerts',
      });
      setPrice('');
      reload();
    }
  };

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <div className="mb-6">
            <h1 className="flex items-center gap-2 text-2xl font-bold">
              <BellRing className="h-6 w-6 text-primary" />
              Alertes de prix
            </h1>
            <p className="text-muted-foreground">
              Soyez prévenu quand un cours atteint votre seuil
            </p>
          </div>

          <form
            onSubmit={onCreate}
            className="mb-8 grid max-w-2xl gap-3 rounded-xl border border-border bg-card p-5 sm:grid-cols-4"
          >
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm"
            >
              {symbols.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={direction}
              onChange={(e) =>
                setDirection(e.target.value as 'above' | 'below')
              }
              className="rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm"
            >
              <option value="above">Au-dessus de</option>
              <option value="below">En-dessous de</option>
            </select>
            <input
              value={price}
              placeholder="Prix absolu"
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Prix"
              className="rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              Créer
            </button>
            {msg && (
              <p className="text-sm text-muted-foreground sm:col-span-4">
                {msg}
              </p>
            )}
          <div className="mt-2">
            <label className="text-xs text-muted-foreground">Ou % de variation (optionnel)</label>
            <input
              value={percent}
              onChange={(e) => setPercent(e.target.value)}
              placeholder="ex: 5 pour +5%"
              className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
            />
          </div>
        </form>

          <div className="space-y-2">
            {alerts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune alerte.</p>
            ) : (
              alerts.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm"
                >
                  <div>
                    <span className="font-medium">{a.symbol}</span>{' '}
                    {a.direction === 'above' ? '≥' : '≤'} {a.price}
                    {!a.active && (
                      <span className="ml-2 text-xs text-success">
                        Déclenchée
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removeAlert(a.id);
                      reload();
                    }}
                    className="text-xs text-muted-foreground hover:text-danger"
                  >
                    Supprimer
                  </button>
                </div>
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
