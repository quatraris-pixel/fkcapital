'use client';

import { getState, type SimOrder } from './store';
import { listNotifications } from './notifications';
import { listStakes } from './earn';

export type ActivityItem = {
  id: string;
  title: string;
  detail: string;
  at: string;
  href?: string;
};

export function getRecentActivity(limit = 12): ActivityItem[] {
  const items: ActivityItem[] = [];
  const s = getState();

  for (const o of s.orders.slice(0, 20)) {
    items.push({
      id: o.id,
      title: o.side === 'BUY' ? `Achat ${o.symbol}` : `Vente ${o.symbol}`,
      detail: `${o.quantity} · ${o.type} · ${o.status}`,
      at: o.createdAt,
      href: '/history',
    });
  }

  for (const n of listNotifications().slice(0, 10)) {
    items.push({
      id: n.id,
      title: n.title,
      detail: n.body,
      at: n.createdAt,
      href: n.href,
    });
  }

  for (const st of listStakes().slice(0, 5)) {
    items.push({
      id: st.id,
      title: `Rendement ${st.asset}`,
      detail: `${st.amount} · ${st.apy}% APY`,
      at: st.startedAt,
      href: '/earn',
    });
  }

  for (const p of s.projects.slice(0, 5)) {
    items.push({
      id: p.id,
      title: `Token ${p.symbol}`,
      detail: p.status === 'DEPLOYED' ? 'En ligne' : 'Brouillon',
      at: p.createdAt,
      href: '/launchpad',
    });
  }

  return items
    .sort((a, b) => +new Date(b.at) - +new Date(a.at))
    .slice(0, limit);
}
