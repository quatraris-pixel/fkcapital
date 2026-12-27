'use client';

import { getState, setPreferredMode } from './store';
import { isVerified } from './verification';

export function canGoLive(): { ok: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (!isVerified()) reasons.push('Compte non vérifié');
  if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
    reasons.push('Stripe non configuré');
  // Regulatory is external
  reasons.push('Autorisation réglementaire requise');
  return { ok: reasons.length === 0, reasons };
}

export function requestLiveMode(): { ok: boolean; message: string } {
  const check = canGoLive();
  if (!check.ok) {
    return { ok: false, message: check.reasons.join(' · ') };
  }
  const res = setPreferredMode('LIVE');
  return res;
}
