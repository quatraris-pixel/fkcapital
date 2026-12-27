'use client';

import { useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { pushToast } from '@/lib/toast';

export default function ContactPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-lg p-6">
          <h1 className="mb-2 text-2xl font-bold">Contact</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Une question ? Écrivez-nous.
          </p>
          <form
            className="space-y-3 rounded-xl border border-border bg-card p-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!email.trim() || !message.trim()) {
                pushToast('Email et message requis', 'err');
                return;
              }
              pushToast('Message envoyé (simulation)', 'ok');
              setMessage('');
            }}
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Votre email"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              required
            />
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Votre message"
              rows={4}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              required
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground"
            >
              Envoyer
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
