'use client';

export type Announcement = {
  id: string;
  title: string;
  body: string;
  at: string;
  active: boolean;
};

const KEY = 'fk_announcements';

export function listAnnouncements(): Announcement[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function activeAnnouncements(): Announcement[] {
  return listAnnouncements().filter((a) => a.active);
}

export function publishAnnouncement(title: string, body: string) {
  const list = listAnnouncements();
  list.unshift({
    id: `an_${Date.now()}`,
    title: title.trim(),
    body: body.trim(),
    at: new Date().toISOString(),
    active: true,
  });
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 20)));
}

export function deactivateAnnouncement(id: string) {
  const list = listAnnouncements().map((a) =>
    a.id === id ? { ...a, active: false } : a,
  );
  localStorage.setItem(KEY, JSON.stringify(list));
}
