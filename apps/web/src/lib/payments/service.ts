'use client';

import type { PaymentIntent, PaymentMethod } from './config';
import { isPaymentEnabled } from './config';

const KEY = 'fk_payment_intents';

function list(): PaymentIntent[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

function save(list: PaymentIntent[]) {
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
}

export function createPaymentIntent(
  method: PaymentMethod,
  amount: number,
  currency = 'EUR',
): { ok: boolean; message: string; intent?: PaymentIntent } {
  if (!isPaymentEnabled(method)) {
    return {
      ok: false,
      message: 'Méthode non activée. Configuration Stripe requise.',
    };
  }
  const intent: PaymentIntent = {
    id: `pi_${Date.now()}`,
    method,
    amount,
    currency,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  const all = list();
  all.unshift(intent);
  save(all);
  return { ok: true, message: 'Intent créé', intent };
}

export function listPaymentIntents(): PaymentIntent[] {
  return list();
}

export function getStripeStatus(): { configured: boolean; message: string } {
  // Server-side only in real setup; here we expose a client-safe check
  return {
    configured: false,
    message: 'Stripe non configuré. Ajoutez STRIPE_SECRET_KEY dans .env.local.',
  };
}
