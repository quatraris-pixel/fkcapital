'use client';

export type PriceAlert = {
  id: string;
  symbol: string;
  direction: 'above' | 'below';
  percent?: number;
  price: number;
  active: boolean;
  createdAt: string;
  triggeredAt?: string;
};

const KEY = 'fk_price_alerts';

export function listAlerts(): PriceAlert[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

function save(list: PriceAlert[]) {
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 100)));
}

export function addAlert(input: {
  symbol: string;
  direction: 'above' | 'below';
  percent?: number;
  price: number;
}): { ok: boolean; message: string; alert?: PriceAlert } {
  if (!input.symbol || !Number.isFinite(input.price) || input.price <= 0) {
    return { ok: false, message: 'Symbole ou prix invalide' };
  }
  const alert: PriceAlert = {
    id: `al_${Date.now()}`,
    symbol: input.symbol.toUpperCase(),
    direction: input.direction,
    price: input.price,
    active: true,
    createdAt: new Date().toISOString(),
  };
  const list = listAlerts();
  list.unshift(alert);
  save(list);
  return { ok: true, message: 'Alerte créée', alert };
}

export function removeAlert(id: string) {
  save(listAlerts().filter((a) => a.id !== id));
}

/** Vérifie les alertes contre un prix courant ; retourne celles déclenchées */
export function checkAlerts(
  symbol: string,
  currentPrice: number,
): PriceAlert[] {
  const list = listAlerts();
  const triggered: PriceAlert[] = [];
  const next = list.map((a) => {
    if (!a.active || a.symbol !== symbol.toUpperCase()) return a;
    const hit =
      (a.direction === 'above' && currentPrice >= a.price) ||
      (a.direction === 'below' && currentPrice <= a.price);
    if (hit) {
      const t = {
        ...a,
        active: false,
        triggeredAt: new Date().toISOString(),
      };
      triggered.push(t);
      return t;
    }
    return a;
  });
  if (triggered.length) save(next);
  return triggered;
}
