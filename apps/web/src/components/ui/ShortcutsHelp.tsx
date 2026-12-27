'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const SHORTCUTS = [
  { keys: 'G puis D', action: 'Tableau de bord', href: '/' },
  { keys: 'G puis M', action: 'Marchés', href: '/markets' },
  { keys: 'G puis T', action: 'Trader', href: '/trade' },
  { keys: 'G puis W', action: 'Portefeuille', href: '/wallet' },
  { keys: 'G puis H', action: 'Historique', href: '/history' },
  { keys: '?', action: 'Raccourcis', href: null },
];

export function ShortcutsHelp() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === '?' || (e.key === '/' && e.shiftKey)) {
        e.preventDefault();
        setOpen((v) => !v);
        return;
      }
      if (e.key === 'Escape') {
        setOpen(false);
        setPending(false);
        return;
      }
      if (e.key.toLowerCase() === 'g' && !e.metaKey && !e.ctrlKey) {
        setPending(true);
        setTimeout(() => setPending(false), 800);
        return;
      }
      if (pending) {
        const map: Record<string, string> = {
          d: '/',
          m: '/markets',
          t: '/trade',
          w: '/wallet',
          h: '/history',
          p: '/positions',
        };
        const href = map[e.key.toLowerCase()];
        if (href) {
          e.preventDefault();
          router.push(href);
        }
        setPending(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pending, router]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-black/40 p-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold">Raccourcis clavier</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {SHORTCUTS.map((s) => (
            <li key={s.keys} className="flex justify-between gap-4">
              <kbd className="rounded bg-secondary px-2 py-0.5 font-mono text-xs">
                {s.keys}
              </kbd>
              <span className="text-muted-foreground">{s.action}</span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="mt-5 w-full rounded-lg border border-border py-2 text-sm hover:bg-secondary"
          onClick={() => setOpen(false)}
        >
          Fermer
        </button>
      </div>
    </div>
  );
}
