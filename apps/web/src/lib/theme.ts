'use client';

const KEY = 'fk_theme';

export type Theme = 'light' | 'dark';

export function getTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light';
}

export function setTheme(t: Theme) {
  localStorage.setItem(KEY, t);
  document.documentElement.classList.toggle('dark', t === 'dark');
}

export function applyTheme() {
  if (typeof window === 'undefined') return;
  document.documentElement.classList.toggle('dark', getTheme() === 'dark');
}
