'use client';

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  href?: string;
  read: boolean;
  createdAt: string;
};

const KEY = 'fk_notifications';

export function listNotifications(): NotificationItem[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

function save(list: NotificationItem[]) {
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 100)));
}

export function addNotification(input: {
  title: string;
  body: string;
  href?: string;
}): NotificationItem {
  const item: NotificationItem = {
    id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: input.title,
    body: input.body,
    href: input.href,
    read: false,
    createdAt: new Date().toISOString(),
  };
  const list = listNotifications();
  list.unshift(item);
  save(list);
  return item;
}

export function markRead(id: string) {
  const list = listNotifications().map((n) =>
    n.id === id ? { ...n, read: true } : n,
  );
  save(list);
}

export function markAllRead() {
  save(listNotifications().map((n) => ({ ...n, read: true })));
}

export function unreadCount(): number {
  return listNotifications().filter((n) => !n.read).length;
}
