'use client';

import { useEffect, useState } from 'react';
import { clearToasts, readToasts } from '@/lib/toast';
import { cn } from '@/lib/utils';

export function Toaster() {
  const [items, setItems] = useState<
    { id: string; text: string; type: string }[]
  >([]);

  useEffect(() => {
    const sync = () => setItems(readToasts());
    sync();
    window.addEventListener('fk-toast', sync);
    const id = setInterval(() => {
      clearToasts();
      setItems([]);
    }, 5000);
    return () => {
      window.removeEventListener('fk-toast', sync);
      clearInterval(id);
    };
  }, []);

  if (!items.length) return null;

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-80 flex-col gap-2">
      {items.map((t) => (
        <div
          key={t.id}
          className={cn(
            'rounded-lg border px-4 py-3 text-sm shadow-lg',
            t.type === 'ok' && 'border-success/30 bg-card text-success',
            t.type === 'err' && 'border-danger/30 bg-card text-danger',
            t.type === 'info' && 'border-border bg-card text-foreground',
          )}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}
