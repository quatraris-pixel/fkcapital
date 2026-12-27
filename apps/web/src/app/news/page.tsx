'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { fetchNews, type NewsItem } from '@/lib/news';
import { Newspaper } from 'lucide-react';

export default function NewsPage() {
  const [items, setItems] = useState<NewsItem[]>([]);

  useEffect(() => {
    fetchNews().then(setItems);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <Newspaper className="h-6 w-6 text-primary" />
            Actus & tendances
          </h1>
          <p className="mb-6 text-muted-foreground">
            Cryptos en tendance (données marché)
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {items.map((n) => (
              <a
                key={n.id}
                href={n.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-border bg-card p-4 shadow-sm transition hover:border-primary/40"
              >
                <div className="text-xs text-muted-foreground">{n.source}</div>
                <div className="mt-1 font-medium">{n.title}</div>
              </a>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
