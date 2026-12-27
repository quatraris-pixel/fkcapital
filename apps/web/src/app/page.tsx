'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { MarketsTable } from '@/components/markets/MarketsTable';
import { GlobalStats } from '@/components/markets/GlobalStats';
import { Movers } from '@/components/markets/Movers';
import { Heatmap } from '@/components/markets/Heatmap';
import { TickerBar } from '@/components/markets/TickerBar';
import { OnboardingCard } from '@/components/dashboard/OnboardingCard';
import { Sparkline } from '@/components/dashboard/Sparkline';
import { RiskModal } from '@/components/ui/RiskModal';
import { getWatchlist } from '@/lib/watchlist';
import { computePositions, type Position } from '@/lib/positions';
import { fetchLiveMarkets, type LiveCoin } from '@/lib/markets-data';
import {
  getState,
  totalPortfolioUsd,
  type SimBalance,
  type SimOrder,
  type SimUser,
} from '@/lib/store';
import { getRecentActivity, type ActivityItem } from '@/lib/activity';
import { activeAnnouncements, type Announcement } from '@/lib/announcements';
import { recordSnapshot, getPnl } from '@/lib/pnl';
import { fetchNews, type NewsItem } from '@/lib/news';
import { formatPrice } from '@/lib/utils';
import { MODE_LABELS } from '@/lib/trading-modes';
import {
  Wallet,
  CandlestickChart,
  Rocket,
  History,
  ArrowRight,
} from 'lucide-react';

export default function DashboardPage() {
  const [user, setUser] = useState<SimUser | null>(null);
  const [balances, setBalances] = useState<SimBalance[]>([]);
  const [orders, setOrders] = useState<SimOrder[]>([]);
  const [mode, setMode] = useState('SIMULATION');
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [anns, setAnns] = useState<Announcement[]>([]);
  const [pnl, setPnl] = useState({ current: 0, changeUsd: 0, changePct: 0 });
  const [news, setNews] = useState<NewsItem[]>([]);
  const [favs, setFavs] = useState<LiveCoin[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);

  useEffect(() => {
    const s = getState();
    setUser(s.user);
    setBalances(s.balances);
    setOrders(s.orders.slice(0, 5));
    setMode(s.preferredMode || 'SIMULATION');
    setActivity(getRecentActivity(8));
    setAnns(activeAnnouncements());
    const tot = totalPortfolioUsd(s.balances);
    recordSnapshot(tot);
    setPnl(getPnl());
    fetchNews().then((n) => setNews(n.slice(0, 4)));
    setPositions(computePositions().slice(0, 4));
    const wl = getWatchlist();
    if (wl.length) {
      fetchLiveMarkets(80).then((coins) => {
        setFavs(coins.filter((c) => wl.includes(c.symbol.toUpperCase())).slice(0, 6));
      }).catch(() => {});
    }
  }, []);

  const total = totalPortfolioUsd(balances);
  const usdt = balances.find((b) => b.symbol === 'USDT')?.amount ?? 0;

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6">
          <RiskModal />
          <OnboardingCard />
          <TickerBar />
          {anns.length > 0 && (
            <div className="mb-4 space-y-2">
              {anns.map((a) => (
                <div
                  key={a.id}
                  className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3"
                >
                  <div className="text-sm font-semibold text-primary">{a.title}</div>
                  <div className="text-sm text-muted-foreground">{a.body}</div>
                </div>
              ))}
            </div>
          )}

          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Tableau de bord
              </h1>
              <p className="text-muted-foreground">
                {user
                  ? `Bonjour ${user.firstName || user.email}`
                  : 'Vue d’ensemble des marchés'}
              </p>
            </div>
            <span className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              {MODE_LABELS[mode as keyof typeof MODE_LABELS] || mode}
            </span>
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Wallet className="h-3.5 w-3.5" /> Portefeuille
              </div>
              <div className="mt-2 text-2xl font-bold">
                {formatPrice(total, 0)}
              </div>
              <div className={`mt-1 text-xs ${pnl.changeUsd >= 0 ? 'text-success' : 'text-danger'}`}>
                {pnl.changeUsd >= 0 ? '+' : ''}{pnl.changeUsd.toFixed(2)} $ ({pnl.changePct.toFixed(2)}%)
              </div>
              <div className="mt-2"><Sparkline /></div>
              <Link
                href="/wallet"
                className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                Gérer <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
              <div className="text-xs text-muted-foreground">USDT disponible</div>
              <div className="mt-2 text-2xl font-bold">
                {formatPrice(usdt, 2)}
              </div>
              <Link
                href="/trade"
                className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                Trader <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <History className="h-3.5 w-3.5" /> Ordres récents
              </div>
              <div className="mt-2 text-2xl font-bold">{orders.length}</div>
              <Link
                href="/history"
                className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                Historique <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Rocket className="h-3.5 w-3.5" /> Launchpad
              </div>
              <div className="mt-2 text-sm font-medium">Créer un token</div>
              <Link
                href="/launchpad"
                className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                Ouvrir <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div className="mb-6 flex flex-wrap gap-2">
            <Link
              href="/trade"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm"
            >
              <CandlestickChart className="h-4 w-4" /> Trader
            </Link>
            <Link
              href="/markets"
              className="rounded-lg border border-border bg-card px-4 py-2 text-sm hover:bg-secondary"
            >
              Marchés
            </Link>
            <Link
              href="/wallet"
              className="rounded-lg border border-border bg-card px-4 py-2 text-sm hover:bg-secondary"
            >
              Portefeuille
            </Link>
            <Link
              href="/convert"
              className="rounded-lg border border-border bg-card px-4 py-2 text-sm hover:bg-secondary"
            >
              Convertir
            </Link>
          </div>

          {positions.length > 0 && (
            <div className="mb-6 rounded-xl border border-border bg-card p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-semibold">Positions</h2>
                <Link href="/positions" className="text-xs text-primary hover:underline">Voir tout</Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {positions.map((p) => (
                  <Link key={p.symbol} href={`/trade?symbol=${p.symbol}`}
                    className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-secondary">
                    <span className="font-medium">{p.symbol}</span>
                    <span className="ml-2 text-muted-foreground">{p.quantity.toFixed(4)}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {favs.length > 0 && (
            <div className="mb-6 rounded-xl border border-border bg-card p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-semibold">Favoris</h2>
                <Link href="/watchlist" className="text-xs text-primary hover:underline">Voir</Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {favs.map((c) => (
                  <Link key={c.id} href={`/trade?symbol=${c.symbol}`}
                    className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-secondary">
                    <span className="font-medium">{c.symbol}</span>
                    <span className="ml-2 text-muted-foreground">{c.currentPrice}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
          <Heatmap />
          <Movers />

          <div className="mb-6 grid gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-4 shadow-sm lg:col-span-1">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-semibold">Activité récente</h2>
                <Link
                  href="/history"
                  className="text-xs text-primary hover:underline"
                >
                  Voir plus
                </Link>
              </div>
              {activity.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Aucune activité pour le moment.
                </p>
              ) : (
                <ul className="space-y-3">
                  {activity.map((a) => (
                    <li key={a.id} className="border-b border-border/60 pb-2 last:border-0">
                      {a.href ? (
                        <Link href={a.href} className="block hover:opacity-80">
                          <div className="text-sm font-medium">{a.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {a.detail}
                          </div>
                        </Link>
                      ) : (
                        <>
                          <div className="text-sm font-medium">{a.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {a.detail}
                          </div>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-border bg-card p-4 shadow-sm lg:col-span-2">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-semibold">Marchés</h2>
                <span className="text-xs text-muted-foreground">Cours en direct</span>
              </div>
              <MarketsTable />
            </div>
          </div>

          {news.length > 0 && (
            <div className="mb-6 rounded-xl border border-border bg-card p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-semibold">Tendances</h2>
                <Link href="/news" className="text-xs text-primary hover:underline">Voir tout</Link>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2">
                {news.map((n) => (
                  <li key={n.id}>
                    <a href={n.url} target="_blank" rel="noreferrer" className="text-sm hover:text-primary">
                      {n.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <GlobalStats />
        </main>
      </div>
    </div>
  );
}
