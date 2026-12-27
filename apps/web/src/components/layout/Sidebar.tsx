'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Shield, LayoutDashboard, CandlestickChart, Rocket, Gift, Calculator, RefreshCw, Columns, BarChart3, ArrowDownUp, BookOpen, FileSpreadsheet, Activity, Users, LineChart, Filter, Download, Crosshair, Clock, Calendar, Wallet, Target, Heart, Smile, FileStack, StickyNote, Scale, Newspaper, MessageSquare, History, Settings, User, ShieldCheck, Link2, Bell, FileText, TrendingUp, ArrowUpFromLine, ArrowLeftRight, Percent, Star, BellRing, HelpCircle, Receipt, Briefcase, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { getState } from '@/lib/store';
import { bootstrapAdminIfNeeded, isAdminEmail } from '@/lib/admin';

const mainNav = [
  { href: '/', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/markets', label: 'Marchés', icon: CandlestickChart },
  { href: '/trade', label: 'Trader', icon: CandlestickChart },
  { href: '/wallet', label: 'Portefeuille', icon: Wallet },
  { href: '/history', label: 'Historique', icon: History },
  { href: '/open-orders', label: 'Ordres ouverts', icon: Receipt },
  { href: '/positions', label: 'Positions', icon: Briefcase },
];

const toolsNav = [
  { href: '/convert', label: 'Convertir', icon: ArrowLeftRight },
  { href: '/earn', label: 'Rendements', icon: Percent },
  { href: '/watchlist', label: 'Favoris', icon: Star },
  { href: '/alerts', label: 'Alertes', icon: BellRing },
  { href: '/launchpad', label: 'Launchpad', icon: Rocket },
  { href: '/withdraw', label: 'Retrait', icon: ArrowUpFromLine },
];


const plusNav = [
  { href: '/funding', label: 'Dépôts/Retraits', icon: ArrowDownUp },
  { href: '/address-book', label: 'Carnet d\'adresses', icon: BookOpen },
  { href: '/analytics', label: 'Analytique', icon: BarChart3 },
  { href: '/tax', label: 'Rapport fiscal', icon: FileSpreadsheet },
  { href: '/support', label: 'Support', icon: MessageSquare },
];

const accountNav = [
  { href: '/profile', label: 'Mon profil', icon: User },
  { href: '/linked-accounts', label: 'Comptes liés', icon: Link2 },
  { href: '/notifications', label: 'Notifications', icon: Bell },
  { href: '/settings', label: 'Paramètres', icon: Settings },
  { href: '/fees', label: 'Frais', icon: Receipt },
  { href: '/help', label: 'Aide', icon: HelpCircle },
];

function NavLink({
  href,
  label,
  icon: Icon,
  active,
  compact,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 font-medium transition-colors',
        compact ? 'py-2 text-sm' : 'py-2.5 text-sm',
        active
          ? 'bg-primary/10 text-primary'
          : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
      )}
    >
      <Icon className={cn(compact ? 'h-3.5 w-3.5' : 'h-4 w-4')} />
      {label}
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const toolsActive = toolsNav.some(
    (i) => pathname === i.href || pathname.startsWith(i.href + '/'),
  );
  const accountActive = accountNav.some(
    (i) => pathname === i.href || pathname.startsWith(i.href + '/'),
  );
  const [toolsOpen, setToolsOpen] = useState(toolsActive);
  const [plusOpen, setPlusOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(accountActive);
  const [showAdmin, setShowAdmin] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const email = getState().user?.email;
    if (email) bootstrapAdminIfNeeded(email);
    setShowAdmin(isAdminEmail(email));
  }, [pathname]);

  useEffect(() => {
    const open = () => setMobileOpen(true);
    const close = () => setMobileOpen(false);
    window.addEventListener('fk-open-sidebar', open);
    window.addEventListener('fk-close-sidebar', close);
    return () => {
      window.removeEventListener('fk-open-sidebar', open);
      window.removeEventListener('fk-close-sidebar', close);
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={cn(
          'fixed left-0 top-0 z-50 flex h-screen w-60 flex-col border-r border-border bg-card transition-transform md:z-40 md:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        )}
      >
        <div className="flex h-16 items-center gap-2 border-b border-border px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
            FK
          </div>
          <span className="font-semibold tracking-tight text-foreground">
            FKCapital
          </span>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {mainNav.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(item.href));
            return <NavLink key={item.href} {...item} active={active} />;
          })}

          <div className="pt-3">
            <button
              type="button"
              onClick={() => setToolsOpen(!toolsOpen)}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                toolsActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              <span className="flex-1 text-left">Outils</span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 transition-transform',
                  toolsOpen && 'rotate-180',
                )}
              />
            </button>
            {toolsOpen && (
              <div className="ml-2 mt-1 space-y-0.5 border-l border-border pl-2">
                {toolsNav.map((item) => {
                  const active =
                    pathname === item.href ||
                    pathname.startsWith(item.href + '/');
                  return (
                    <NavLink
                      key={item.href}
                      {...item}
                      active={active}
                      compact
                    />
                  );
                })}
              </div>
            )}
          </div>


          {/* Plus — secondaire */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setPlusOpen(!plusOpen)}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <span className="flex-1 text-left">Plus</span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 transition-transform',
                  plusOpen && 'rotate-180',
                )}
              />
            </button>
            {plusOpen && (
              <div className="ml-2 mt-1 space-y-0.5 border-l border-border pl-2">
                {plusNav.map((item) => {
                  const active =
                    pathname === item.href ||
                    pathname.startsWith(item.href + '/');
                  return (
                    <NavLink
                      key={item.href}
                      {...item}
                      active={active}
                      compact
                    />
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => setAccountOpen(!accountOpen)}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                accountActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              <User className="h-4 w-4" />
              <span className="flex-1 text-left">Compte</span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 transition-transform',
                  accountOpen && 'rotate-180',
                )}
              />
            </button>
            {accountOpen && (
              <div className="ml-2 mt-1 space-y-0.5 border-l border-border pl-2">
                {accountNav.map((item) => {
                  const active =
                    pathname === item.href ||
                    pathname.startsWith(item.href + '/');
                  return (
                    <NavLink
                      key={item.href}
                      {...item}
                      active={active}
                      compact
                    />
                  );
                })}
                {showAdmin && (
                  <NavLink
                    href="/admin"
                    label="Admin"
                    icon={Shield}
                    active={pathname === '/admin'}
                    compact
                  />
                )}
              </div>
            )}
          </div>
        </nav>

        <div className="border-t border-border p-4">
          <div className="rounded-lg bg-secondary px-3 py-2 text-xs text-muted-foreground">
            Mode simulation
          </div>
        </div>
      </aside>
    </>
  );
}
