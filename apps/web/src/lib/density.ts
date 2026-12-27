'use client';

const KEY = 'fk_density';

export type Density = 'comfortable' | 'compact';

export function getDensity(): Density {
  if (typeof window === 'undefined') return 'comfortable';
  return localStorage.getItem(KEY) === 'compact' ? 'compact' : 'comfortable';
}

export function setDensity(d: Density) {
  localStorage.setItem(KEY, d);
  document.documentElement.dataset.density = d;
}

export function applyDensity() {
  if (typeof window === 'undefined') return;
  document.documentElement.dataset.density = getDensity();
}
