'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { Rocket, Plus, Copy, Check } from 'lucide-react';
import {
  getState,
  createProject,
  requestDeploy,
  type TokenProject,
} from '@/lib/store';
import { addNotification } from '@/lib/notifications';

const CHAINS = [
  { id: 'BASE', label: 'Base' },
  { id: 'ETH', label: 'Ethereum' },
  { id: 'SOL', label: 'Solana' },
  { id: 'BNB', label: 'BNB Chain' },
];

export default function LaunchpadPage() {
  const [showForm, setShowForm] = useState(false);
  const [projects, setProjects] = useState<TokenProject[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    symbol: '',
    description: '',
    totalSupply: '1000000000',
    chain: 'BASE',
  });

  const reload = () => setProjects(getState().projects);

  useEffect(() => {
    reload();
  }, []);

  const onCreate = () => {
    const res = createProject(form);
    setMessage(res.message);
    if (res.ok) {
      addNotification({
        title: 'Nouveau token',
        body: `${form.name} (${form.symbol.toUpperCase()}) a été créé.`,
        href: '/launchpad',
      });
      setForm({
        name: '',
        symbol: '',
        description: '',
        totalSupply: '1000000000',
        chain: 'BASE',
      });
      setShowForm(false);
      reload();
    }
  };

  const onDeploy = (id: string) => {
    const res = requestDeploy(id);
    setMessage(res.message);
    if (res.ok) {
      addNotification({
        title: 'Token lancé',
        body: res.message,
        href: '/launchpad',
      });
    }
    reload();
  };

  const copyAddr = async (addr: string) => {
    try {
      await navigator.clipboard.writeText(addr);
      setCopied(addr);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      /* ignore */
    }
  };

  const statusLabel = (s: string) => {
    if (s === 'DEPLOYED') return 'En ligne';
    if (s === 'PENDING_REVIEW') return 'En revue';
    return 'Brouillon';
  };

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Launchpad</h1>
              <p className="text-muted-foreground">
                Créez et lancez vos tokens en quelques minutes
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Créer un token
            </button>
          </div>

          {message && (
            <div className="mb-4 rounded-lg border border-border bg-secondary/50 px-4 py-3 text-sm">
              {message}
            </div>
          )}

          {showForm && (
            <div className="mb-6 rounded-xl border border-border bg-card p-6">
              <h2 className="mb-4 text-lg font-semibold">Nouveau token</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">
                    Nom
                  </label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Mon Token"
                    className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">
                    Symbole
                  </label>
                  <input
                    value={form.symbol}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        symbol: e.target.value.toUpperCase().slice(0, 10),
                      })
                    }
                    placeholder="MTK"
                    className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">
                    Offre totale
                  </label>
                  <input
                    value={form.totalSupply}
                    onChange={(e) =>
                      setForm({ ...form, totalSupply: e.target.value })
                    }
                    className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">
                    Réseau
                  </label>
                  <select
                    value={form.chain}
                    onChange={(e) => setForm({ ...form, chain: e.target.value })}
                    className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
                  >
                    {CHAINS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs text-muted-foreground">
                    Description
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    rows={3}
                    placeholder="Présentez votre projet…"
                    className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onCreate}
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
                >
                  Créer le projet
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-border px-5 py-2.5 text-sm hover:bg-secondary"
                >
                  Annuler
                </button>
              </div>
            </div>
          )}

          {projects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card/50 p-12 text-center">
              <Rocket className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="text-lg font-semibold">Aucun projet</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Créez votre premier token pour commencer.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">
                        {p.name}{' '}
                        <span className="text-muted-foreground">
                          ({p.symbol})
                        </span>
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          p.status === 'DEPLOYED'
                            ? 'bg-success/15 text-success'
                            : 'bg-secondary text-muted-foreground'
                        }`}
                      >
                        {statusLabel(p.status)}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {CHAINS.find((c) => c.id === p.chain)?.label || p.chain} ·
                      Offre {Number(p.totalSupply).toLocaleString('fr-FR')}
                    </div>
                    {p.description && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {p.description}
                      </p>
                    )}
                    {p.contractAddress && (
                      <button
                        type="button"
                        onClick={() => copyAddr(p.contractAddress!)}
                        className="mt-2 inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 font-mono text-[11px] text-muted-foreground hover:bg-secondary"
                      >
                        {p.contractAddress.slice(0, 8)}…
                        {p.contractAddress.slice(-6)}
                        {copied === p.contractAddress ? (
                          <Check className="h-3 w-3 text-success" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    )}
                  </div>
                  {p.status !== 'DEPLOYED' ? (
                    <button
                      type="button"
                      onClick={() => onDeploy(p.id)}
                      className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
                    >
                      Lancer
                    </button>
                  ) : (
                    <span className="rounded-lg bg-success/15 px-3 py-1.5 text-xs font-medium text-success">
                      Actif
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
