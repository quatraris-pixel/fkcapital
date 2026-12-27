'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { listTemplates, saveTemplate, removeTemplate, type OrderTemplate } from '@/lib/order-templates';
import { FileStack } from 'lucide-react';

export default function TemplatesPage() {
  const [list, setList] = useState<OrderTemplate[]>([]);
  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState('BTC');
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [qty, setQty] = useState('0.01');

  const reload = () => setList(listTemplates());
  useEffect(() => { reload(); }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-lg p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <FileStack className="h-6 w-6 text-primary" />
            Modèles d'ordres
          </h1>
          <p className="mb-6 text-muted-foreground">Sauvegardez des configurations récurrentes</p>

          <form className="mb-6 space-y-2 rounded-xl border border-border bg-card p-5" onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            saveTemplate({ name: name.trim(), symbol, side, type: 'MARKET', quantity: qty });
            setName('');
            reload();
          }}>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom du modèle" className="w-full rounded-lg border border-border px-3 py-2 text-sm" />
            <div className="grid grid-cols-3 gap-2">
              <input value={symbol} onChange={(e) => setSymbol(e.target.value)} className="rounded-lg border border-border px-2 py-1.5 text-sm" />
              <select value={side} onChange={(e) => setSide(e.target.value as 'BUY' | 'SELL')} className="rounded-lg border border-border px-2 py-1.5 text-sm">
                <option value="BUY">Achat</option>
                <option value="SELL">Vente</option>
              </select>
              <input value={qty} onChange={(e) => setQty(e.target.value)} className="rounded-lg border border-border px-2 py-1.5 text-sm" />
            </div>
            <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Sauvegarder</button>
          </form>

          {list.map((t) => (
            <div key={t.id} className="mb-2 flex justify-between rounded-xl border border-border bg-card p-4">
              <div>
                <div className="font-medium">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.side} {t.quantity} {t.symbol}</div>
              </div>
              <button type="button" className="text-xs text-danger" onClick={() => { removeTemplate(t.id); reload(); }}>Supprimer</button>
            </div>
          ))}
        </main>
      </div>
    </div>
  );
}
