'use client';

export type Ticket = {
  id: string;
  subject: string;
  body: string;
  status: 'OPEN' | 'ANSWERED' | 'CLOSED';
  at: string;
  reply?: string;
};

const KEY = 'fk_support_tickets';

export function listTickets(): Ticket[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function createTicket(subject: string, body: string): Ticket {
  const t: Ticket = {
    id: `tk_${Date.now()}`,
    subject: subject.trim(),
    body: body.trim(),
    status: 'OPEN',
    at: new Date().toISOString(),
  };
  const list = listTickets();
  list.unshift(t);
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 30)));
  // auto reply sim after "processing"
  setTimeout(() => {
    const all = listTickets().map((x) =>
      x.id === t.id
        ? {
            ...x,
            status: 'ANSWERED' as const,
            reply:
              'Merci pour votre message. Notre équipe reviendra vers vous sous 24–48 h (simulation).',
          }
        : x,
    );
    localStorage.setItem(KEY, JSON.stringify(all));
  }, 2500);
  return t;
}
