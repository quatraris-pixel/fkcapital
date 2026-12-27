'use client';

const CODE_KEY = 'fk_referral_code';
const REFS_KEY = 'fk_referrals';

export function getOrCreateReferralCode(email?: string): string {
  if (typeof window === 'undefined') return '';
  let code = localStorage.getItem(CODE_KEY);
  if (!code) {
    const base = (email || 'user').split('@')[0].replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase() || 'FK';
    code = `${base}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    localStorage.setItem(CODE_KEY, code);
  }
  return code;
}

export function listReferrals(): { email: string; at: string }[] {
  try {
    return JSON.parse(localStorage.getItem(REFS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function applyReferralCode(code: string): { ok: boolean; message: string } {
  const clean = code.trim().toUpperCase();
  if (clean.length < 4) return { ok: false, message: 'Code invalide' };
  const mine = localStorage.getItem(CODE_KEY);
  if (mine && clean === mine) {
    return { ok: false, message: 'Vous ne pouvez pas utiliser votre propre code' };
  }
  localStorage.setItem('fk_referred_by', clean);
  return { ok: true, message: 'Code de parrainage enregistré' };
}
