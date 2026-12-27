'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { listSecurityEvents, type SecurityEvent } from '@/lib/security-log';
import { listDevices, revokeDevice, type DeviceSession } from '@/lib/devices';
import { Shield } from 'lucide-react';
import Link from 'next/link';

export default function SecurityPage() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [devices, setDevices] = useState<DeviceSession[]>([]);
  const [twoFa, setTwoFa] = useState(false);

  useEffect(() => {
    setEvents(listSecurityEvents());
    setDevices(listDevices());
    setTwoFa(localStorage.getItem('fk_2fa') === '1');
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Shield className="h-6 w-6 text-primary" />
            Sécurité
          </h1>
          <p className="mb-6 text-muted-foreground">
            2FA, sessions et journal d&apos;activité
          </p>

          <div className="mb-4 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">Double authentification (2FA)</div>
                <div className="text-xs text-muted-foreground">
                  Protection supplémentaire à la connexion
                </div>
              </div>
              <button
                type="button"
                className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                  twoFa
                    ? 'bg-success/15 text-success'
                    : 'bg-secondary text-muted-foreground'
                }`}
                onClick={() => {
                  const next = !twoFa;
                  setTwoFa(next);
                  localStorage.setItem('fk_2fa', next ? '1' : '0');
                }}
              >
                {twoFa ? 'Activée' : 'Désactivée'}
              </button>
            </div>
            <Link
              href="/profile"
              className="mt-2 inline-block text-xs text-primary hover:underline"
            >
              Gérer dans le profil
            </Link>
          </div>

          <div className="mb-4 rounded-xl border border-border bg-card p-5">
            <h2 className="mb-3 font-semibold">Appareils / sessions</h2>
            <ul className="space-y-2 text-sm">
              {devices.map((d) => (
                <li
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 py-2"
                >
                  <div>
                    <div className="font-medium">
                      {d.name}
                      {d.current && (
                        <span className="ml-2 text-xs text-success">
                          (actuel)
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(d.lastActive).toLocaleString('fr-FR')}
                    </div>
                  </div>
                  {!d.current && (
                    <button
                      type="button"
                      className="text-xs text-danger hover:underline"
                      onClick={() => {
                        revokeDevice(d.id);
                        setDevices(listDevices());
                      }}
                    >
                      Révoquer
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-3 font-semibold">Journal</h2>
            {events.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucun événement.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {events.slice(0, 12).map((e) => (
                  <li key={e.id} className="flex justify-between gap-2">
                    <span>
                      <span className="font-medium">{e.type}</span> — {e.detail}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {new Date(e.at).toLocaleString('fr-FR')}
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
