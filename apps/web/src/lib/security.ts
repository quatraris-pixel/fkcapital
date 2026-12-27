'use client';

/**
 * Sécurité côté client — bonnes pratiques gratuites.
 * Les clés privées ne sont JAMAIS stockées en clair ni envoyées à l'UI.
 */

export function passwordStrength(password: string): {
  score: number; // 0-4
  label: string;
  ok: boolean;
  tips: string[];
} {
  const tips: string[] = [];
  let score = 0;
  if (password.length >= 8) score++;
  else tips.push('Au moins 8 caractères');
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  else tips.push('Majuscules et minuscules');
  if (/\d/.test(password)) score++;
  else tips.push('Au moins un chiffre');
  if (/[^A-Za-z0-9]/.test(password)) score++;
  else tips.push('Au moins un symbole (!@#…)');

  // normalize to 0-4
  score = Math.min(4, score);
  const labels = ['Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort'];
  return {
    score,
    label: labels[score],
    ok: score >= 3 && password.length >= 8,
    tips,
  };
}

const ATTEMPTS_KEY = 'cp_login_attempts';
const LOCK_KEY = 'cp_login_lock_until';

export function checkLoginAllowed(): { allowed: boolean; waitSec?: number } {
  if (typeof window === 'undefined') return { allowed: true };
  const lock = localStorage.getItem(LOCK_KEY);
  if (lock) {
    const until = parseInt(lock, 10);
    if (Date.now() < until) {
      return {
        allowed: false,
        waitSec: Math.ceil((until - Date.now()) / 1000),
      };
    }
    localStorage.removeItem(LOCK_KEY);
    localStorage.removeItem(ATTEMPTS_KEY);
  }
  return { allowed: true };
}

export function recordLoginFailure() {
  if (typeof window === 'undefined') return;
  const n = parseInt(localStorage.getItem(ATTEMPTS_KEY) || '0', 10) + 1;
  localStorage.setItem(ATTEMPTS_KEY, String(n));
  // Après 5 échecs → blocage 2 minutes (anti brute-force local)
  if (n >= 5) {
    localStorage.setItem(LOCK_KEY, String(Date.now() + 2 * 60 * 1000));
  }
}

export function recordLoginSuccess() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ATTEMPTS_KEY);
  localStorage.removeItem(LOCK_KEY);
}

export function sanitizeEmail(email: string): string {
  return email.trim().toLowerCase().slice(0, 190);
}

/** Vérifie qu'on ne log jamais de secret */
export function assertNoSecretInLog(data: unknown) {
  const s = JSON.stringify(data || {});
  if (/privateKey|mnemonic|seed|passwordHash/i.test(s)) {
    throw new Error('Tentative de log de secret bloquée');
  }
}
