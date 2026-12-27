'use client';

import { touchSession, isSessionExpired, clearSessionStamp } from '@/lib/session';
import { logoutUser } from '@/lib/store';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, Search, Menu } from 'lucide-react';
import { unreadCount } from '@/lib/notifications';
import { getState, type SimUser } from '@/lib/store';
import { logoutAccount } from '@/lib/auth-client';
import { fetchLiveMarkets, type LiveCoin } from '@/lib/markets-data';
import { CoinIcon } from '@/components/ui/CoinIcon';
import { formatPrice, formatPercent } from '@/lib/utils';

export function Header() {
  const router = useRouter();
  const [user, setUser] = useState<SimUser | null>(null);
  const [unread, setUnread] = useState(0);
  const [q, setQ] = useState('');
  const [results, setResults] = useState<LiveCoin[]>([]);
  const [open, setOpen] = useState(false);
  const [coins, setCoins] = useState<LiveCoin[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUser(getState().user);
    setUnread(unreadCount());
    fetchLiveMarkets(80)
      .then(setCoins)
      .catch(() => {});
    touchSession();
    const onMove = () => touchSession();
    window.addEventListener('click', onMove);
    const id = setInterval(() => {
      if (isSessionExpired()) {
        logoutUser();
        clearSessionStamp();
        window.location.href = '/login?reason=timeout';
      }
    }, 60_000);
    return () => {
      window.removeEventListener('click', onMove);
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    const query = q.trim().toLowerCase();
    if (!query) {
      setResults([]);
      return;
    }
    setResults(
      coins
        .filter(
          (c) =>
            String(c.symbol ?? '').toLowerCase().includes(query) ||
            String(c.name ?? '').toLowerCase().includes(query),
        )
        .slice(0, 8),
    );
    setOpen(true);
  }, [q, coins]);

  const initial = user
    ? (user.firstName?.[0] || user.email?.[0] || 'U').toUpperCase()
    : 'U';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/90 px-4 sm:px-6 backdrop-blur">
      <div className="relative flex items-center gap-4" ref={boxRef}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => q.trim() && setOpen(true)}
            placeholder="Rechercher BTC, ETH, SOL…"
            className="h-9 w-72 rounded-lg border border-border bg-secondary/50 pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>
        {open && results.length > 0 && (
          <div className="absolute left-0 top-11 z-50 w-80 rounded-xl border border-border bg-card shadow-xl">
            {results.map((c) => (
              <button
                key={c.id}
                type="button"
                className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-secondary/50"
                onClick={() => {
                  setOpen(false);
                  setQ('');
                  router.push(`/trade?symbol=${c.symbol}`);
                }}
              >
                <CoinIcon symbol={c.symbol} image={c.image} size={24} />
                <div className="flex-1">
                  <div className="text-sm font-medium">{c.symbol}</div>
                  <div className="text-xs text-muted-foreground">{c.name}</div>
                </div>
                <div className="text-right text-xs">
                  <div>{formatPrice(c.currentPrice)}</div>
                  <div
                    className={
                      c.priceChangePercentage24h >= 0
                        ? 'text-success'
                        : 'text-danger'
                    }
                  >
                    {formatPercent(c.priceChangePercentage24h)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="rounded-lg border border-border p-2 md:hidden"
          onClick={() => window.dispatchEvent(new Event('fk-open-sidebar'))}
          aria-label="Menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        <Link
          href="/notifications"
          className="relative rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
          title="Notifications"
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
              {unread}
            </span>
          )}
        </Link>

        {user ? (
          <div className="flex items-center gap-2">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
              title={user.email}
            >
              {initial}
            </div>
            <button
              type="button"
              onClick={() => {
                logoutAccount();
                setUser(null);
              }}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Déconnexion
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Connexion
          </Link>
        )}
      </div>
    </header>
  );
}
