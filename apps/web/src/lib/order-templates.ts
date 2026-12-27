'use client';

export type OrderTemplate = {
  id: string;
  name: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  type: string;
  quantity: string;
};

const KEY = 'fk_order_templates';

export function listTemplates(): OrderTemplate[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveTemplate(t: Omit<OrderTemplate, 'id'>) {
  const list = listTemplates();
  list.unshift({ ...t, id: `ot_${Date.now()}` });
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 10)));
}

export function removeTemplate(id: string) {
  localStorage.setItem(KEY, JSON.stringify(listTemplates().filter((t) => t.id !== id)));
}
