'use client';

export type SecurityEvent = {
  id: string;
  type: string;
  detail: string;
  at: string;
};

const KEY = 'fk_security_log';

export function listSecurityEvents(): SecurityEvent[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function logSecurityEvent(type: string, detail: string) {
  if (typeof window === 'undefined') return;
  const list = listSecurityEvents();
  list.unshift({
    id: `sec_${Date.now()}`,
    type,
    detail,
    at: new Date().toISOString(),
  });
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
}
