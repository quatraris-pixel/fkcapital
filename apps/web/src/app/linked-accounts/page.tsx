'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import {
  connectAccount,
  getLinkedAccounts,
  saveLinkedAccounts,
  type LinkedAccount,
} from '@/lib/withdraw-store';

export default function LinkedAccountsPage() {
  const [list, setList] = useState<LinkedAccount[]>([]);
  const [type, setType] = useState<'REVOLUT' | 'BANK' | 'OTHER'>('REVOLUT');
  const [label, setLabel] = useState('Revolut');
  const [detail, setDetail] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setList(getLinkedAccounts());
  }, []);

  const onConnect = (e: React.FormEvent) => {
    e.preventDefault();
    const res = connectAccount({ type, label, detail });
    setMsg(res.message);
    setList(getLinkedAccounts());
    setDetail('');
  };

  const disconnect = (id: string) => {
    const next = getLinkedAccounts().filter((x) => x.id !== id);
    saveLinkedAccounts(next);
    setList(next);
  };

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6 max-w-xl">
          <h1 className="text-2xl font-bold">Comptes liés</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Revolut, banque… connexion préparatoire (pas de vrai OAuth bancaire
            tant que le PSP n&apos;est pas branché)
          </p>

          <form
            onSubmit={onConnect}
            className="mt-6 space-y-3 rounded-xl border border-border bg-card p-5"
          >
            <div>
              <label className="text-xs text-muted-foreground">Type</label>
              <select
                value={type}
                onChange={(e) => {
                  const v = e.target.value as typeof type;
                  setType(v);
                  setLabel(
                    v === 'REVOLUT'
                      ? 'Revolut'
                      : v === 'BANK'
                        ? 'Banque SEPA'
                        : 'Autre',
                  );
                }}
                className="mt-1 w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm"
              >
                <option value="REVOLUT">Revolut</option>
                <option value="BANK">Banque (IBAN)</option>
                <option value="OTHER">Autre appli</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Libellé</label>
              <input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">
                {type === 'BANK' ? 'IBAN' : 'Email / identifiant'}
              </label>
              <input
                required
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                placeholder={
                  type === 'BANK' ? 'FR76…' : 'vous@revolut.com'
                }
                className="mt-1 w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Lier le compte (démo)
            </button>
            {msg && (
              <p className="text-xs text-muted-foreground">{msg}</p>
            )}
          </form>

          <ul className="mt-6 space-y-2">
            {list.map((l) => (
              <li
                key={l.id}
                className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm"
              >
                <div>
                  <div className="font-medium">
                    {l.label}{' '}
                    <span className="text-xs text-muted-foreground">
                      ({l.type})
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">{l.detail}</div>
                </div>
                <button
                  type="button"
                  onClick={() => disconnect(l.id)}
                  className="text-xs text-danger"
                >
                  Retirer
                </button>
              </li>
            ))}
          </ul>
        </main>
      </div>
    </div>
  );
}
