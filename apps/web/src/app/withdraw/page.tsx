'use client';

import { isVerified } from '@/lib/verification';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { kycAllowsWithdraw, getKyc } from '@/lib/kyc-store';
import {
  requestWithdraw,
  getWithdrawals,
  getLinkedAccounts,
  type WithdrawMethod,
  type WithdrawRequest,
  type LinkedAccount,
} from '@/lib/withdraw-store';
import { getState } from '@/lib/store';
import { listAddresses, type SavedAddress } from '@/lib/address-book';
import { FEATURE_FLAGS } from '@/lib/trading-modes';

export default function WithdrawPage() {
  const [kycOk, setKycOk] = useState(false);
  const [usdt, setUsdt] = useState(0);
  const [method, setMethod] = useState<WithdrawMethod>('REVOLUT');
  const [amount, setAmount] = useState('');
  const [destination, setDestination] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [history, setHistory] = useState<WithdrawRequest[]>([]);
  const [linked, setLinked] = useState<LinkedAccount[]>([]);
  const [savedAddrs, setSavedAddrs] = useState<SavedAddress[]>([]);

  const reload = () => {
    setKycOk(kycAllowsWithdraw());
    setUsdt(getState().balances.find((b) => b.symbol === 'USDT')?.amount ?? 0);
    setHistory(getWithdrawals());
    setLinked(getLinkedAccounts());
    setSavedAddrs(listAddresses());
  };

  useEffect(() => {
    reload();
  }, []);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    const res = requestWithdraw({
      method,
      amount: parseFloat(amount),
      currency: 'USDT',
      destination,
    });
    if (!res.ok) {
      setErr(res.message);
      return;
    }
    setMsg(res.message);
    setAmount('');
    reload();
  };

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6 max-w-2xl">
          <h1 className="text-2xl font-bold">Retrait & transfert</h1>
          {!isVerified() && (
            <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
              Compte non vérifié. Les retraits nécessitent une identité approuvée.
            </div>
          )}
          <p className="text-sm text-muted-foreground mt-1">
            Banque, Revolut, adresse crypto —{' '}
            {FEATURE_FLAGS.ENABLE_WITHDRAWALS
              ? 'réel activé'
              : 'simulation uniquement'}
          </p>

          {!kycOk && (
            <div className="mt-4 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm">
              KYC requis (statut : {getKyc().status}).{' '}
              <Link href="/kyc" className="text-primary underline">
                Vérifier mon identité
              </Link>
            </div>
          )}

          <div className="mt-4 text-sm text-muted-foreground">
            Solde USDT disponible :{' '}
            <strong className="text-foreground">{usdt.toFixed(2)}</strong>
          </div>

          <form
            onSubmit={onSubmit}
            className="mt-4 space-y-4 rounded-xl border border-border bg-card p-6"
          >
            <div>
              <label className="text-xs text-muted-foreground">Méthode</label>
              <select
                value={method}
                onChange={(e) =>
                  setMethod(e.target.value as WithdrawMethod)
                }
                className="mt-1 w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm"
              >
                <option value="REVOLUT">Revolut / néobanque</option>
                <option value="BANK_SEPA">Virement SEPA (IBAN)</option>
                <option value="CRYPTO_ADDRESS">Adresse crypto externe</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-muted-foreground">
                Montant (USDT)
              </label>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="text-xs text-muted-foreground">
                {method === 'BANK_SEPA'
                  ? 'IBAN'
                  : method === 'REVOLUT'
                    ? 'Email / tag Revolut ou compte lié'
                    : 'Adresse wallet de destination'}
              </label>
              <input
                value={destination}
              list="saved-addrs"
              list="saved-addrs"
                onChange={(e) => setDestination(e.target.value)}
                placeholder={
                  method === 'CRYPTO_ADDRESS' ? '0x… ou adresse SOL' : ''
                }
                className="mt-1 w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm outline-none focus:border-primary"
              />
              {linked.length > 0 && method !== 'CRYPTO_ADDRESS' && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {linked.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setDestination(l.detail)}
                      className="rounded-full border border-border px-2 py-0.5 text-xs hover:bg-secondary"
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {err && <p className="text-sm text-danger">{err}</p>}
            {msg && <p className="text-sm text-success">{msg}</p>}

            <button
              type="submit"
              className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground"
            >
              Demander le retrait (simulation)
            </button>
            <p className="text-[11px] text-muted-foreground">
              Les vrais virements vers Revolut/banque passent par un PSP agréé
              (ex. Stripe Treasury, Banking Circle, etc.) après licence. Rien
              n&apos;est envoyé en argent réel ici.
            </p>
          <datalist id="saved-addrs">
        {savedAddrs.map((a) => (
          <option key={a.id} value={a.address}>{a.label} ({a.asset})</option>
        ))}
      </datalist>
    </form>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-semibold">Comptes liés</h2>
              <Link
                href="/linked-accounts"
                className="text-xs text-primary hover:underline"
              >
                Gérer
              </Link>
            </div>
            {linked.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Aucun compte lié.{' '}
                <Link href="/linked-accounts" className="text-primary">
                  Connecter Revolut / banque
                </Link>
              </p>
            ) : (
              <ul className="space-y-2 text-sm">
                {linked.map((l) => (
                  <li
                    key={l.id}
                    className="rounded-lg border border-border px-3 py-2"
                  >
                    {l.label} · {l.detail} · {l.status}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-6">
            <h2 className="mb-2 font-semibold">Historique des demandes</h2>
            {history.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune demande</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {history.map((h) => (
                  <li
                    key={h.id}
                    className="rounded-lg border border-border px-3 py-2"
                  >
                    {h.amount} {h.currency} → {h.method} ·{' '}
                    <span className="text-warning">{h.status}</span>
                    <div className="text-xs text-muted-foreground">
                      {new Date(h.createdAt).toLocaleString('fr-FR')}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
