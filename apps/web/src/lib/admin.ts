'use client';

/**
 * Admin réservé au propriétaire.
 * Liste d'e-mails admin dans localStorage (fk_admin_emails)
 * ou variable NEXT_PUBLIC_ADMIN_EMAILS (séparés par des virgules).
 * Par défaut : le premier compte inscrit sur cette machine devient admin.
 */

const ADMIN_EMAILS_KEY = 'fk_admin_emails';
const BOOTSTRAP_KEY = 'fk_admin_bootstrapped';

export function getAdminEmails(): string[] {
  if (typeof window === 'undefined') return [];
  const fromEnv = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  try {
    const stored = JSON.parse(
      localStorage.getItem(ADMIN_EMAILS_KEY) || '[]',
    ) as string[];
    return Array.from(
      new Set([...fromEnv, ...stored.map((e) => e.toLowerCase())]),
    );
  } catch {
    return fromEnv;
  }
}

/** Premier utilisateur connecté = admin (une seule fois) */
export function bootstrapAdminIfNeeded(email: string) {
  if (typeof window === 'undefined' || !email) return;
  if (localStorage.getItem(BOOTSTRAP_KEY) === '1') return;
  const list = getAdminEmails();
  if (list.length === 0) {
    localStorage.setItem(
      ADMIN_EMAILS_KEY,
      JSON.stringify([email.toLowerCase()]),
    );
  }
  localStorage.setItem(BOOTSTRAP_KEY, '1');
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return getAdminEmails().includes(email.toLowerCase().trim());
}

export function addAdminEmail(email: string) {
  const clean = email.toLowerCase().trim();
  if (!clean.includes('@')) return;
  const list = getAdminEmails();
  if (!list.includes(clean)) {
    list.push(clean);
    localStorage.setItem(ADMIN_EMAILS_KEY, JSON.stringify(list));
  }
}
