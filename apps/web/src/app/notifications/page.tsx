'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import {
  listNotifications,
  markAllRead,
  markRead,
  type NotificationItem,
} from '@/lib/notifications';
import { Bell } from 'lucide-react';

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);

  const reload = () => setItems(listNotifications());

  useEffect(() => {
    reload();
  }, []);

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6 max-w-2xl">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Bell className="h-6 w-6 text-primary" />
                Notifications
              </h1>
              <p className="text-sm text-muted-foreground">
                Alertes compte, sécurité et trading
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                markAllRead();
                reload();
              }}
              className="text-xs text-primary hover:underline"
            >
              Tout marquer lu
            </button>
          </div>

          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              Aucune notification pour le moment.
            </div>
          ) : (
            <ul className="space-y-2">
              {items.map((n) => (
                <li
                  key={n.id}
                  className={`rounded-xl border border-border p-4 ${
                    n.read ? 'bg-card/50' : 'bg-card'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium text-sm">
                        {!n.read && (
                          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-primary" />
                        )}
                        {n.title}
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>
                      <p className="mt-2 text-[11px] text-muted-foreground">
                        {new Date(n.createdAt).toLocaleString('fr-FR')}
                      </p>
                      {n.href && (
                        <Link
                          href={n.href}
                          className="mt-2 inline-block text-xs text-primary hover:underline"
                          onClick={() => {
                            markRead(n.id);
                            reload();
                          }}
                        >
                          Ouvrir →
                        </Link>
                      )}
                    </div>
                    {!n.read && (
                      <button
                        type="button"
                        className="text-xs text-muted-foreground hover:text-foreground"
                        onClick={() => {
                          markRead(n.id);
                          reload();
                        }}
                      >
                        Lu
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </main>
      </div>
    </div>
  );
}
