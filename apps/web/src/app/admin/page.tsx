'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import {
  getState,
  totalPortfolioUsd,
  type TokenProject,
  type SimOrder,
} from '@/lib/store';
import { listNotifications } from '@/lib/notifications';
import { getKyc } from '@/lib/kyc-store';
import { formatPrice } from '@/lib/utils';
import {
  bootstrapAdminIfNeeded,
  isAdminEmail,
  getAdminEmails,
  addAdminEmail,
} from '@/lib/admin';
import { Shield } from 'lucide-react';
import {
  listAnnouncements,
  publishAnnouncement,
  deactivateAnnouncement,
  type Announcement,
} from '@/lib/announcements';

export default function AdminPage() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [projects, setProjects] = useState<TokenProject[]>([]);
  const [orders, setOrders] = useState<SimOrder[]>([]);
  const [portfolio, setPortfolio] = useState(0);
  const [email, setEmail] = useState('');
  const [kyc, setKyc] = useState('—');
  const [notifs, setNotifs] = useState(0);
  const [newAdmin, setNewAdmin] = useState('');
  const [adminList, setAdminList] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [anns, setAnns] = useState<Announcement[]>([]);

  useEffect(() => {
    const s = getState();
    const em = s.user?.email || '';
    if (em) bootstrapAdminIfNeeded(em);
    const ok = isAdminEmail(em);
    setAllowed(ok);
    if (!ok) return;
    setProjects(s.projects);
    setOrders(s.orders);
    setPortfolio(totalPortfolioUsd(s.balances));
    setEmail(em);
    setKyc(getKyc().status || 'NOT_STARTED');
    setNotifs(listNotifications().filter((n) => !n.read).length);
    setAdminList(getAdminEmails());
    setAnns(listAnnouncements());
  }, []);

  if (allowed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Vérification…
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="min-h-screen">
        <Sidebar />
        <div className="ml-60">
          <Header />
          <main className="p-10">
            <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-8 text-center">
              <Shield className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
              <h1 className="text-lg font-semibold">Accès réservé</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Cet espace est réservé à l’administrateur de la plateforme.
              </p>
              <Link
                href="/"
                className="mt-4 inline-block text-sm text-primary hover:underline"
              >
                Retour au tableau de bord
              </Link>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const deployed = projects.filter((p) => p.status === 'DEPLOYED').length;
  const filled = orders.filter((o) => o.status === 'FILLED').length;

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <div className="mb-6">
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
              <Shield className="h-6 w-6 text-primary" />
              Espace admin
            </h1>
            <p className="text-muted-foreground">
              Visible uniquement pour les administrateurs
            </p>
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Compte admin</div>
              <div className="mt-1 truncate text-sm font-semibold">{email}</div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">KYC (session)</div>
              <div className="mt-1 text-sm font-semibold">{kyc}</div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Portefeuille</div>
              <div className="mt-1 text-sm font-semibold">
                {formatPrice(portfolio, 0)}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">
                Notifications non lues
              </div>
              <div className="mt-1 text-sm font-semibold">{notifs}</div>
            </div>
          </div>

          <div className="mb-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Ordres exécutés</div>
              <div className="mt-1 text-2xl font-bold">{filled}</div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Tokens créés</div>
              <div className="mt-1 text-2xl font-bold">{projects.length}</div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground">Tokens en ligne</div>
              <div className="mt-1 text-2xl font-bold">{deployed}</div>
            </div>
          </div>

          <div className="mb-6 rounded-xl border border-border bg-card p-5">
            <h2 className="mb-3 font-semibold">Administrateurs</h2>
            <ul className="mb-3 space-y-1 text-sm">
              {adminList.map((a) => (
                <li key={a} className="text-muted-foreground">
                  {a}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              <input
                value={newAdmin}
                onChange={(e) => setNewAdmin(e.target.value)}
                placeholder="email@exemple.com"
                className="rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={() => {
                  addAdminEmail(newAdmin);
                  setAdminList(getAdminEmails());
                  setNewAdmin('');
                  setMsg('Administrateur ajouté');
                }}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
              >
                Ajouter
              </button>
            </div>
            {msg && <p className="mt-2 text-xs text-success">{msg}</p>}
          </div>


          <div className="mb-6 rounded-xl border border-border bg-card p-5">
            <h2 className="mb-3 font-semibold">Annonces plateforme</h2>
            <div className="mb-3 space-y-2">
              <input
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Titre"
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm outline-none focus:border-primary"
              />
              <textarea
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder="Message visible sur le tableau de bord"
                rows={2}
                className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={() => {
                  if (!annTitle.trim()) return;
                  publishAnnouncement(annTitle, annBody);
                  setAnns(listAnnouncements());
                  setAnnTitle('');
                  setAnnBody('');
                  setMsg('Annonce publiée');
                }}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
              >
                Publier
              </button>
            </div>
            <ul className="space-y-2 text-sm">
              {anns.map((a) => (
                <li
                  key={a.id}
                  className="flex flex-wrap items-start justify-between gap-2 border-b border-border/50 py-2"
                >
                  <div>
                    <div className="font-medium">
                      {a.title}{' '}
                      {!a.active && (
                        <span className="text-xs text-muted-foreground">(désactivée)</span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">{a.body}</div>
                  </div>
                  {a.active && (
                    <button
                      type="button"
                      className="text-xs text-muted-foreground hover:text-danger"
                      onClick={() => {
                        deactivateAnnouncement(a.id);
                        setAnns(listAnnouncements());
                      }}
                    >
                      Désactiver
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-3 font-semibold">Derniers tokens</h2>
            {projects.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucun token.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {projects.slice(0, 8).map((p) => (
                  <li
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 py-2 last:border-0"
                  >
                    <span>
                      {p.name}{' '}
                      <span className="text-muted-foreground">({p.symbol})</span>
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {p.status === 'DEPLOYED' ? 'En ligne' : 'Brouillon'} ·{' '}
                      {p.chain}
                    </span>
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
