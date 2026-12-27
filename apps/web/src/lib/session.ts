'use client';

const LAST = 'fk_last_activity';
const TIMEOUT_MS = 45 * 60 * 1000; // 45 min

export function touchSession() {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LAST, String(Date.now()));
}

export function isSessionExpired(): boolean {
  if (typeof window === 'undefined') return false;
  const t = Number(localStorage.getItem(LAST) || 0);
  if (!t) return false;
  return Date.now() - t > TIMEOUT_MS;
}

export function clearSessionStamp() {
  localStorage.removeItem(LAST);
}
