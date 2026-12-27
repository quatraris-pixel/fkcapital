'use client';

import { authenticator } from 'otplib';
import QRCode from 'qrcode';

const SECRET_KEY = 'cp_mfa_secret';
const ENABLED_KEY = 'cp_mfa_enabled';

export function isMfaEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(ENABLED_KEY) === '1';
}

export function getMfaSecret(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(SECRET_KEY);
}

export async function startMfaSetup(email: string): Promise<{
  secret: string;
  qrDataUrl: string;
  otpauth: string;
}> {
  const secret = authenticator.generateSecret();
  const otpauth = authenticator.keyuri(email, 'FKCapital', secret);
  const qrDataUrl = await QRCode.toDataURL(otpauth);
  // Store pending secret until confirmed
  localStorage.setItem(SECRET_KEY + '_pending', secret);
  return { secret, qrDataUrl, otpauth };
}

export function confirmMfaSetup(code: string): { ok: boolean; message: string } {
  const pending = localStorage.getItem(SECRET_KEY + '_pending');
  if (!pending) {
    return { ok: false, message: 'Aucune configuration MFA en cours' };
  }
  const valid = authenticator.verify({ token: code, secret: pending });
  if (!valid) {
    return { ok: false, message: 'Code invalide — réessayez' };
  }
  localStorage.setItem(SECRET_KEY, pending);
  localStorage.setItem(ENABLED_KEY, '1');
  localStorage.removeItem(SECRET_KEY + '_pending');
  return { ok: true, message: '2FA activé avec succès' };
}

export function verifyMfaLogin(code: string): boolean {
  const secret = getMfaSecret();
  if (!secret || !isMfaEnabled()) return true; // MFA not on
  return authenticator.verify({ token: code, secret });
}

export function disableMfa(code: string): { ok: boolean; message: string } {
  const secret = getMfaSecret();
  if (!secret) {
    localStorage.setItem(ENABLED_KEY, '0');
    return { ok: true, message: '2FA déjà désactivé' };
  }
  const valid = authenticator.verify({ token: code, secret });
  if (!valid) {
    return { ok: false, message: 'Code invalide' };
  }
  localStorage.removeItem(SECRET_KEY);
  localStorage.removeItem(SECRET_KEY + '_pending');
  localStorage.setItem(ENABLED_KEY, '0');
  return { ok: true, message: '2FA désactivé' };
}

/** Essaie aussi l'API NestJS si JWT présent */
export async function apiSetupMfa(): Promise<{
  secret?: string;
  qrCode?: string;
  message?: string;
} | null> {
  const token = localStorage.getItem('accessToken');
  if (!token) return null;
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/v1'}/auth/mfa/setup`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function apiConfirmMfa(code: string): Promise<boolean> {
  const token = localStorage.getItem('accessToken');
  if (!token) return false;
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/v1'}/auth/mfa/confirm`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code }),
      },
    );
    return res.ok;
  } catch {
    return false;
  }
}
