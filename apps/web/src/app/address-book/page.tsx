'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import {
  listAddresses,
  saveAddress,
  removeAddress,
  type SavedAddress,
} from '@/lib/address-book';
import { BookOpen, Trash2, Plus } from 'lucide-react';
import { pushToast } from '@/lib/toast';

export default function AddressBookPage() {
  const [list, setList] = useState<SavedAddress[]>([]);
  const [label, setLabel] = useState('');
  const [asset, setAsset] = useState('USDT');
  const [address, setAddress] = useState('');
  const [network, setNetwork] = useState('ERC20');

  const reload = () => setList(listAddresses());

  useEffect(() => {
    reload();
  }, []);

  const onAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !address.trim()) {
      pushToast('Label et adresse requis', 'err');
      return;
    }
    saveAddress({ label: label.trim(), asset, address: address.trim(), network });
    pushToast('Adresse enregistrée', 'ok');
    setLabel('');
    setAddress('');
    reload();
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <BookOpen className="h-6 w-6 text-primary" />
            Carnet d'adresses
          </h1>
          <p className="mb-6 text-muted-foreground">
            Enregistrez des adresses pour des retraits plus rapides
          </p>

          <form
            onSubmit={onAdd}
            className="mb-6 rounded-xl border border-border bg-card p-5 shadow-sm"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs text-muted-foreground">Label</label>
                <input
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Mon wallet principal"
                  className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Actif</label>
                <select
                  value={asset}
                  onChange={(e) => setAsset(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
                >
                  {['USDT', 'BTC', 'ETH', 'SOL'].map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-muted-foreground">Adresse</label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="0x… ou bc1q…"
                  className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Réseau</label>
                <select
                  value={network}
                  onChange={(e) => setNetwork(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
                >
                  {['ERC20', 'TRC20', 'BEP20', 'Bitcoin', 'Solana'].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              <Plus className="h-4 w-4" />
              Ajouter
            </button>
          </form>

          {list.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune adresse enregistrée.</p>
          ) : (
            <div className="space-y-2">
              {list.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-4"
                >
                  <div>
                    <div className="font-semibold">{a.label}</div>
                    <div className="text-xs text-muted-foreground">
                      {a.asset} · {a.network}
                    </div>
                    <code className="mt-1 block truncate text-xs">{a.address}</code>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removeAddress(a.id);
                      reload();
                      pushToast('Adresse supprimée', 'info');
                    }}
                    className="rounded-lg border border-border p-2 text-danger hover:bg-secondary"
                    aria-label="Supprimer"
                  >
                    <Trash2 className="h-4 w-4" />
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
