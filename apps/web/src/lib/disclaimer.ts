'use client';

const KEY = 'fk_risk_accepted';

export function hasAcceptedRisk(): boolean {
  return localStorage.getItem(KEY) === '1';
}

export function acceptRisk() {
  localStorage.setItem(KEY, '1');
}
