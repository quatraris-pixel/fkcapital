'use client';

const PENDING_KEY = 'fk_email_pending';
const VERIFIED_KEY = 'fk_email_verified';

export function isEmailVerified(email?: string): boolean {
  if (typeof window === 'undefined') return false;
  const v = localStorage.getItem(VERIFIED_KEY);
  if (!v) return false;
  if (!email) return true;
  return v.toLowerCase() === email.toLowerCase() || v === '1';
}

export function createVerificationToken(email: string): string {
  const token =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `t_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  localStorage.setItem(
    PENDING_KEY,
    JSON.stringify({
      email: email.toLowerCase().trim(),
      token,
      createdAt: Date.now(),
    }),
  );
  return token;
}

export function getPendingVerification(): {
  email: string;
  token: string;
} | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function confirmVerificationToken(token: string): {
  ok: boolean;
  message: string;
  email?: string;
} {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) {
      return { ok: false, message: 'Aucun e-mail en attente de confirmation' };
    }
    const pending = JSON.parse(raw);
    if (pending.token !== token) {
      return { ok: false, message: 'Lien invalide ou expiré' };
    }
    localStorage.setItem(VERIFIED_KEY, pending.email);
    localStorage.removeItem(PENDING_KEY);
    return {
      ok: true,
      message: 'Adresse e-mail confirmée',
      email: pending.email,
    };
  } catch {
    return { ok: false, message: 'Erreur de confirmation' };
  }
}

export async function sendConfirmationEmail(
  email: string,
  token: string,
): Promise<{ ok: boolean; demoLink?: string; message: string }> {
  const demoLink = `${window.location.origin}/verify-email?token=${encodeURIComponent(token)}`;
  try {
    const res = await fetch('/api/send-confirmation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, token }),
    });
    const data = await res.json().catch(() => ({}));
    return {
      ok: true,
      demoLink: data.demoLink || (data.demo ? demoLink : undefined),
      message:
        data.message ||
        'E-mail de confirmation envoyé. Vérifiez votre boîte mail.',
    };
  } catch {
    return {
      ok: true,
      demoLink,
      message: 'Mode secours : utilisez le lien pour confirmer.',
    };
  }
}
