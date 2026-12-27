'use client';
import { addFunding } from './funding';

import { kycAllowsWithdraw } from './kyc-store';
import { FEATURE_FLAGS } from './trading-modes';
import { getState } from './store';

export type WithdrawMethod =
  | 'BANK_SEPA'
  | 'REVOLUT'
  | 'CRYPTO_ADDRESS';

export interface LinkedAccount {
  id: string;
  type: 'REVOLUT' | 'BANK' | 'OTHER';
  label: string;
  detail: string; // IBAN masqué ou email
  connectedAt: string;
  status: 'CONNECTED' | 'PENDING' | 'DISCONNECTED';
}

export interface WithdrawRequest {
  id: string;
  method: WithdrawMethod;
  amount: number;
  currency: string;
  destination: string;
  status: 'PENDING' | 'SIMULATED' | 'REJECTED' | 'BLOCKED';
  createdAt: string;
  note?: string;
}

const LINK_KEY = 'cp_linked_accounts';
const WD_KEY = 'cp_withdrawals';

export function getLinkedAccounts(): LinkedAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(LINK_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveLinkedAccounts(list: LinkedAccount[]) {
  localStorage.setItem(LINK_KEY, JSON.stringify(list));
}

export function connectAccount(input: {
  type: LinkedAccount['type'];
  label: string;
  detail: string;
}): { ok: boolean; message: string } {
  const list = getLinkedAccounts();
  list.unshift({
    id: `link_${Date.now()}`,
    type: input.type,
    label: input.label,
    detail: input.detail,
    connectedAt: new Date().toISOString(),
    status: 'CONNECTED',
  });
  saveLinkedAccounts(list);
  return {
    ok: true,
    message:
      'Compte lié en mode démonstration. Les vrais virements Revolut/banque nécessitent un prestataire de paiement agréé + conformité.',
  };
}

export function getWithdrawals(): WithdrawRequest[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(WD_KEY) || '[]');
  } catch {
    return [];
  }
}

export function requestWithdraw(input: {
  method: WithdrawMethod;
  amount: number;
  currency: string;
  destination: string;
}): { ok: boolean; message: string } {
  if (!kycAllowsWithdraw()) {
    return {
      ok: false,
      message: 'KYC approuvé requis avant tout retrait (pièce d’identité + 18 ans).',
    };
  }
  if (!input.amount || input.amount <= 0) {
    return { ok: false, message: 'Montant invalide' };
  }
  if (!input.destination.trim()) {
    return { ok: false, message: 'Destination requise (IBAN, Revolut ou adresse crypto)' };
  }

  // Real money blocked
  if (!FEATURE_FLAGS.ENABLE_WITHDRAWALS) {
    const list = getWithdrawals();
    list.unshift({
      id: `wd_${Date.now()}`,
      method: input.method,
      amount: input.amount,
      currency: input.currency,
      destination: input.destination,
      status: 'SIMULATED',
      createdAt: new Date().toISOString(),
      note: 'Retrait simulé uniquement. ENABLE_WITHDRAWALS=false — branchement Revolut/banque en phase licence.',
    });
    localStorage.setItem(WD_KEY, JSON.stringify(list));

    // Optionally reduce local USDT for demo feel
    try {
      const s = getState();
      const usdt = s.balances.find((b) => b.symbol === 'USDT');
      if (usdt && input.currency === 'USDT' && usdt.amount >= input.amount) {
        usdt.amount -= input.amount;
        localStorage.setItem(
          'crypto-platform-sim-v2',
          JSON.stringify(s),
        );
      }
    } catch {
      /* */
    }

    try {
      addFunding({
        type: 'WITHDRAW',
        asset: input.currency || 'USDT',
        amount: input.amount,
        note: 'Retrait simulation',
      });
    } catch {}

    return {
      ok: true,
      message:
        'Demande enregistrée en SIMULATION. Aucun argent réel n’a été envoyé. Connexion Revolut/banque réelle après agrément.',
    };
  }

  return {
    ok: false,
    message: 'Retraits réels non activés sur cet environnement.',
  };
}
