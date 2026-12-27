'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { formatPrice } from '@/lib/utils';
import { fetchBalances } from '@/lib/trading-client';
import { getState } from '@/lib/store';
import {
  depositSimulation,
  resetSimulationPortfolio,
  totalPortfolioUsd,
  syncBalancePrices,
  type SimBalance,
} from '@/lib/store';
import { fetchLiveMarkets } from '@/lib/markets-data';
import { getPnl, recordSnapshot } from '@/lib/pnl';
import { getDepositAddress } from '@/lib/deposit-addresses';
import { canDeposit, canWithdraw } from '@/lib/trading-modes';
import { addNotification } from '@/lib/notifications';
import {
  Wallet,
  ArrowDownToLine,
  ArrowUpFromLine,
  RefreshCw,
} from 'lucide-react';

export default function WalletPage() {
  const [balances, setBalances] = useState<SimBalance[]>([]);
  const [source, setSource] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [amount, setAmount] = useState('1000');
  const [busy, setBusy] = useState(false);

  const reload = () => {
    fetchBalances().then((r) => {
      setBalances(r.balances);
      setSource(r.source);
    });
  };

  useEffect(() => {
    reload();
    fetchLiveMarkets(80)
      .then((coins) => {
        const map: Record<string, number> = { USDT: 1 };
        for (const c of coins) map[c.symbol.toUpperCase()] = c.currentPrice;
        const next = syncBalancePrices(map);
        setBalances(next);
      })
      .catch(() => {});
  }, []);

  const total = totalPortfolioUsd(balances);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const onDepositReal = () => {
    const r = canDeposit();
    showToast(r.reason || 'Dépôts réels désactivés (conformité).');
  };

  const onWithdraw = () => {
    const r = canWithdraw();
    showToast(r.reason || 'Retraits réels désactivés (conformité).');
  };

  const onSimDeposit = () => {
    setBusy(true);
    const n = Number(amount.replace(',', '.'));
    const res = depositSimulation(n);
    setBusy(false);
    showToast(res.message);
    if (res.ok && res.balances) {
      setBalances(res.balances);
      addNotification({
        title: 'Dépôt simulation',
        body: res.message,
        href: '/wallet',
      });
    }
  };

  const onReset = () => {
    const res = resetSimulationPortfolio();
    showToast(res.message);
    if (res.ok && res.balances) {
      setBalances(res.balances);
      addNotification({
        title: 'Portefeuille réinitialisé',
        body: res.message,
        href: '/wallet',
      });
    }
  };

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <div className="mb-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="mb-4 flex items-center"><h1 className="text-2xl font-bold tracking-tight">Portefeuille</h1></div>
          <a href="/add-funds" className="mb-4 inline-block text-sm text-primary hover:underline">
            Ajouter des fonds →
          </a>
              <button
                type="button"
                className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs hover:bg-secondary"
                onClick={() => {
                  const rows = [['symbol','amount','priceUsd','valueUsd']].concat(
                    balances.map(b => [b.symbol, String(b.amount), String(b.priceUsd), String(b.amount*b.priceUsd)])
                  );
                  const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' });
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(blob);
                  a.download = 'fkcapital-portefeuille.csv';
                  a.click();
                }}
              >
                Exporter CSV
              </button>
            </div>
            <p className="text-muted-foreground">
              Soldes — source : {source || '…'}
            </p>
          </div>

          {toast && (
            <div className="mb-4 rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-sm text-warning">
              {toast}
            </div>
          )}

          <div className="mb-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-6 md:col-span-1">
              <div className="text-sm text-muted-foreground">
                Valeur totale estimée
              </div>
              <div className="mt-1 text-3xl font-bold">
                {formatPrice(total, 0)}
                <div className="mt-1 text-xs text-muted-foreground">
                  Frais payés : {getState().orders.reduce((s, o) => s + (o.fee || 0), 0).toFixed(2)} $
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onDepositReal}
                  className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
                >
                  <ArrowDownToLine className="h-4 w-4" />
                  Déposer (réel)
                </button>
                <button
                  type="button"
                  onClick={onWithdraw}
                  className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm hover:bg-secondary"
                >
                  <ArrowUpFromLine className="h-4 w-4" />
                  Retirer
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-6 md:col-span-2">
              <h3 className="mb-1 font-semibold">Crédit simulation (USDT)</h3>
              <p className="mb-3 text-xs text-muted-foreground">
                Argent fictif pour tester le trading. Pas de virement bancaire.
                Uniquement en mode Simulation.
              </p>
              <div className="flex flex-wrap items-end gap-2">
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">
                    Montant USDT
                  </label>
                  <input
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-40 rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={onSimDeposit}
                  className="rounded-lg bg-success/90 px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                >
                  Créditer (sim)
                </button>
                <button
                  type="button"
                  onClick={onReset}
                  className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs hover:bg-secondary"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Reset portefeuille
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {[500, 1000, 5000, 10000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setAmount(String(v))}
                    className="rounded-md border border-border px-2 py-1 text-[11px] hover:bg-secondary"
                  >
                    +{v}
                  </button>
                ))}
              </div>
            </div>
          </div>

          
          <div className="mb-6 rounded-xl border border-border bg-card p-4">
            <h3 className="mb-3 text-sm font-semibold">Adresses de dépôt (simulation)</h3>
            <div className="space-y-2 text-sm">
              {['BTC', 'ETH', 'SOL', 'USDT'].map((a) => (
                <div key={a} className="flex flex-wrap items-center gap-2">
                  <span className="w-12 font-medium">{a}</span>
                  <code className="flex-1 truncate rounded bg-secondary px-2 py-1 text-xs">
                    {getDepositAddress(a)}
                  </code>
                  <button
                    type="button"
                    className="text-xs text-primary hover:underline"
                    onClick={() => navigator.clipboard.writeText(getDepositAddress(a))}
                  >
                    Copier
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Adresses générées localement — ne pas envoyer de vrais fonds.
            </p>
          </div>

          {(() => {
            const pnl = getPnl();
            return (
              <div className="mb-4 text-sm">
                <span className="text-muted-foreground">Variation récente : </span>
                <span className={pnl.changeUsd >= 0 ? 'text-success' : 'text-danger'}>
                  {pnl.changeUsd >= 0 ? '+' : ''}{pnl.changeUsd.toFixed(2)} $ ({pnl.changePct.toFixed(2)}%)
                </span>
              </div>
            );
          })()}
          {balances.length > 0 && total > 0 && (
            <div className="mb-6 rounded-xl border border-border bg-card p-4">
              <h3 className="mb-3 text-sm font-semibold">Répartition</h3>
              <p className="mb-2 text-xs text-muted-foreground">
                Voir le détail des positions dans Positions
              </p>
              <div className="mb-2 flex h-3 overflow-hidden rounded-full bg-secondary">
                {balances.filter(b => b.amount * b.priceUsd > 0).map((b) => {
                  const pct = (b.amount * b.priceUsd) / total * 100;
                  const colors: Record<string, string> = {
                    BTC: 'bg-orange-400', ETH: 'bg-indigo-400', SOL: 'bg-purple-400', USDT: 'bg-emerald-400',
                  };
                  return (
                    <div
                      key={b.symbol}
                      className={colors[b.symbol] || 'bg-sky-400'}
                      style={{ width: `${pct}%` }}
                      title={`${b.symbol} ${pct.toFixed(1)}%`}
                    />
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                {balances.filter(b => b.amount > 0).map((b) => (
                  <span key={b.symbol}>
                    {b.symbol} {((b.amount * b.priceUsd) / total * 100).toFixed(1)}%
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="p-4 font-medium">Actif</th>
                  <th className="p-4 font-medium text-right">Quantité</th>
                  <th className="p-4 font-medium text-right">Prix</th>
                  <th className="p-4 font-medium text-right">Valeur</th>
                </tr>
              </thead>
              <tbody>
                {balances.map((b) => (
                  <tr
                    key={b.symbol}
                    className="border-b border-border/50 hover:bg-secondary/30"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Wallet className="h-4 w-4 text-primary" />
                        <div>
                          <div className="font-medium">{b.symbol}</div>
                          <div className="text-xs text-muted-foreground">
                            {b.name}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-right font-mono">
                      {b.amount.toLocaleString('fr-FR', {
                        maximumFractionDigits: 8,
                      })}
                    </td>
                    <td className="p-4 text-right">
                      {formatPrice(b.priceUsd)}
                    </td>
                    <td className="p-4 text-right font-medium">
                      {formatPrice(b.amount * b.priceUsd, 2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-xs text-muted-foreground">
            Retraits vers banque / Revolut : voir{' '}
            <Link href="/withdraw" className="text-primary underline">
              Retraits
            </Link>{' '}
            (bloqués tant que le mode réel n&apos;est pas autorisé).
          </p>
        </main>
      </div>
    </div>
  );
}
