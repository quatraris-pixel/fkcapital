'use client';

type Toast = { id: string; text: string; type: 'ok' | 'err' | 'info' };

const KEY = 'fk_toasts';

export function pushToast(text: string, type: Toast['type'] = 'info') {
  if (typeof window === 'undefined') return;
  const list: Toast[] = JSON.parse(sessionStorage.getItem(KEY) || '[]');
  list.unshift({ id: `t_${Date.now()}`, text, type });
  sessionStorage.setItem(KEY, JSON.stringify(list.slice(0, 5)));
  window.dispatchEvent(new Event('fk-toast'));
}

export function readToasts(): Toast[] {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function clearToasts() {
  sessionStorage.removeItem(KEY);
}
