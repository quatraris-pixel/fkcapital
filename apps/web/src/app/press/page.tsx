'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

export default function PressPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <h1 className="mb-2 text-2xl font-bold">Presse</h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Ressources médias
          </p>
          <div className="rounded-xl border border-border bg-card p-5 text-sm">
            <p className="text-muted-foreground">
              Pour toute demande presse, utilisez la page Contact.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
