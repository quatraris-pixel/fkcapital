'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { listAlertLog, type AlertLogEntry } from '@/lib/alert-log';
import { Bell } from 'lucide-react';

export default function AlertLogPage() {
  const [list, setList] = useState<AlertLogEntry[]>([]);

  useEffect(() => {
    setList(listAlertLog());
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Bell className="h-6 w-6 text-primary" />
            Historique des alertes
          </h1>
          <p className="mb-6 text-muted-foreground">
            Alertes déclenchées
          </p>

          {list.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aucune alerte déclenchée pour le moment.
            </p>
          ) : (
            <div className="space-y-2">
              {list.map((e) => (
                <div key={e.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="font-medium">{e.symbol}</div>
                  <div className="text-sm text-muted-foreground">{e.message}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {new Date(e.at).toLocaleString('fr-FR')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
