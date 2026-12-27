'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { createTicket, listTickets, type Ticket } from '@/lib/support';
import { addNotification } from '@/lib/notifications';
import { MessageSquare } from 'lucide-react';

export default function SupportPage() {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [msg, setMsg] = useState('');

  const reload = () => setTickets(listTickets());

  useEffect(() => {
    reload();
    const id = setInterval(reload, 3000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <MessageSquare className="h-6 w-6 text-primary" />
            Support
          </h1>
          <p className="mb-6 text-muted-foreground">
            Ouvrez un ticket — réponse simulée sous quelques secondes
          </p>

          <div className="mb-6 rounded-xl border border-border bg-card p-5 shadow-sm">
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Sujet"
              className="mb-2 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm outline-none focus:border-primary"
            />
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Décrivez votre demande…"
              rows={4}
              className="mb-3 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm outline-none focus:border-primary"
            />
            <button
              type="button"
              onClick={() => {
                if (!subject.trim() || !body.trim()) {
                  setMsg('Remplissez le sujet et le message');
                  return;
                }
                createTicket(subject, body);
                addNotification({
                  title: 'Ticket ouvert',
                  body: subject,
                  href: '/support',
                });
                setSubject('');
                setBody('');
                setMsg('Ticket envoyé');
                reload();
              }}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              Envoyer
            </button>
            {msg && <p className="mt-2 text-sm text-muted-foreground">{msg}</p>}
          </div>

          <div className="space-y-3">
            {tickets.length === 0 && (
              <p className="text-sm text-muted-foreground">Aucun ticket.</p>
            )}
            {tickets.map((t) => (
              <div
                key={t.id}
                className="rounded-xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">{t.subject}</span>
                  <span className="rounded bg-secondary px-2 py-0.5 text-xs">
                    {t.status === 'OPEN'
                      ? 'Ouvert'
                      : t.status === 'ANSWERED'
                        ? 'Répondu'
                        : 'Fermé'}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{t.body}</p>
                {t.reply && (
                  <div className="mt-2 rounded-lg bg-primary/5 px-3 py-2 text-sm">
                    <span className="font-medium text-primary">Réponse : </span>
                    {t.reply}
                  </div>
                )}
                <div className="mt-1 text-xs text-muted-foreground">
                  {new Date(t.at).toLocaleString('fr-FR')}
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
