'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { getState } from '@/lib/store';
import {
  getOrCreateReferralCode,
  applyReferralCode,
  listReferrals,
} from '@/lib/referral';
import { Gift, Copy, Check } from 'lucide-react';
import { addNotification } from '@/lib/notifications';

export default function ReferralPage() {
  const [code, setCode] = useState('');
  const [input, setInput] = useState('');
  const [msg, setMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [refs, setRefs] = useState<{ email: string; at: string }[]>([]);

  useEffect(() => {
    const email = getState().user?.email;
    setCode(getOrCreateReferralCode(email));
    setRefs(listReferrals());
  }, []);

  const link =
    typeof window !== 'undefined'
      ? `${window.location.origin}/register?ref=${code}`
      : `/register?ref=${code}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <div className="mb-6">
            <h1 className="flex items-center gap-2 text-2xl font-bold">
              <Gift className="h-6 w-6 text-primary" />
              Parrainage
            </h1>
            <p className="text-muted-foreground">
              Invitez des proches avec votre lien personnel
            </p>
          </div>

          <div className="mb-6 rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="text-xs text-muted-foreground">Votre code</div>
            <div className="mt-1 text-2xl font-bold tracking-wider">{code}</div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <code className="flex-1 truncate rounded-lg bg-secondary px-3 py-2 text-xs">
                {link}
              </code>
              <button
                type="button"
                onClick={copy}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm hover:bg-secondary"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-success" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                Copier
              </button>
            </div>
          </div>

          <div className="mb-6 rounded-xl border border-border bg-card p-5 shadow-sm">
            <h2 className="mb-2 font-semibold">J’ai un code</h2>
            <div className="flex flex-wrap gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Code ami"
                className="rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={() => {
                  const res = applyReferralCode(input);
                  setMsg(res.message);
                  if (res.ok) {
                    addNotification({
                      title: 'Parrainage',
                      body: res.message,
                      href: '/referral',
                    });
                  }
                }}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
              >
                Valider
              </button>
            </div>
            {msg && <p className="mt-2 text-sm text-muted-foreground">{msg}</p>}
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <h2 className="mb-2 font-semibold">Parrainages</h2>
            {refs.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Aucun parrainage enregistré pour le moment.
              </p>
            ) : (
              <ul className="space-y-2 text-sm">
                {refs.map((r) => (
                  <li key={r.email + r.at}>
                    {r.email} · {new Date(r.at).toLocaleDateString('fr-FR')}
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
