'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

export default function CareersPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <h1 className="mb-2 text-2xl font-bold">Carrières</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Rejoignez FKCapital
          </p>
          <div className="rounded-xl border border-border bg-card p-5 text-sm">
            <p className="text-muted-foreground">
              Aucun poste ouvert pour le moment. Envoyez votre candidature via la page Contact.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
