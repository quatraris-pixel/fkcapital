'use client';

const KEY = 'fk_onboarding';

export type Checklist = {
  register: boolean;
  deposit: boolean;
  trade: boolean;
  watchlist: boolean;
  kyc: boolean;
  dismissed: boolean;
};

const DEFAULT: Checklist = {
  register: false,
  deposit: false,
  trade: false,
  watchlist: false,
  kyc: false,
  dismissed: false,
};

export function getChecklist(): Checklist {
  try {
    return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...DEFAULT };
  }
}

export function markStep(step: keyof Checklist) {
  const c = getChecklist();
  (c as any)[step] = true;
  localStorage.setItem(KEY, JSON.stringify(c));
}

export function dismissOnboarding() {
  const c = getChecklist();
  c.dismissed = true;
  localStorage.setItem(KEY, JSON.stringify(c));
}

export function progress(c: Checklist): number {
  const keys: (keyof Checklist)[] = [
    'register',
    'deposit',
    'trade',
    'watchlist',
    'kyc',
  ];
  const done = keys.filter((k) => c[k]).length;
  return Math.round((done / keys.length) * 100);
}
