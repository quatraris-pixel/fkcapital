'use client';

import { sendMail } from './mail';

const RESET_KEY = 'fk_password_resets';
const USERS_KEY = 'crypto-platform-sim-pass';

type ResetEntry = {
  email: string;
  token: string;
  expiresAt: number;
};

function loadResets(): ResetEntry[] {
  try {
    return JSON.parse(localStorage.getItem(RESET_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveResets(list: ResetEntry[]) {
  localStorage.setItem(RESET_KEY, JSON.stringify(list));
}

export async function requestPasswordReset(
  email: string,
): Promise<{ ok: boolean; message: string; demoLink?: string }> {
  const clean = email.trim().toLowerCase();
  if (!clean || !clean.includes('@')) {
    return { ok: false, message: 'E-mail invalide' };
  }

  const token =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `rst_${Date.now()}_${Math.random().toString(36).slice(2)}`;

  const list = loadResets().filter((r) => r.email !== clean);
  list.push({
    email: clean,
    token,
    expiresAt: Date.now() + 60 * 60 * 1000,
  });
  saveResets(list);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const link = `${origin}/reset-password?token=${encodeURIComponent(token)}`;

  const html = `
    <p>Bonjour,</p>
    <p>Réinitialisation de mot de passe <strong>FKCapital</strong>.</p>
    <p><a href="${link}">Réinitialiser mon mot de passe</a></p>
    <p>Lien valable 1 heure. Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.</p>
  `;

  const mail = await sendMail({
    to: clean,
    subject: 'Réinitialisation du mot de passe — FKCapital',
    html,
    text: `Réinitialisez votre mot de passe : ${link}`,
  });

  if (mail.demo) {
    return {
      ok: true,
      message:
        'Si un compte existe pour cet e-mail, un message a été préparé. Utilisez le lien ci-dessous si affiché.',
      demoLink: link,
    };
  }

  return {
    ok: true,
    message:
      'Un e-mail a été envoyé. Vérifiez Gmail / Hotmail (et le dossier spam).',
  };
}

export function consumeResetToken(
  token: string,
  newPassword: string,
): { ok: boolean; message: string } {
  if (!token || newPassword.length < 8) {
    return {
      ok: false,
      message: 'Token invalide ou mot de passe trop court (8 car. min.)',
    };
  }
  const list = loadResets();
  const entry = list.find((r) => r.token === token);
  if (!entry) {
    return { ok: false, message: 'Lien invalide ou déjà utilisé' };
  }
  if (Date.now() > entry.expiresAt) {
    saveResets(list.filter((r) => r.token !== token));
    return { ok: false, message: 'Lien expiré — refaites une demande' };
  }

  try {
    const raw = localStorage.getItem(USERS_KEY);
    const users = raw ? JSON.parse(raw) : {};
    if (users && typeof users === 'object') {
      if (users.email === entry.email) {
        users.password = newPassword;
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
      } else {
        const map = users as Record<string, string>;
        map[entry.email] = newPassword;
        localStorage.setItem(USERS_KEY, JSON.stringify(map));
      }
    } else {
      localStorage.setItem(
        USERS_KEY,
        JSON.stringify({ email: entry.email, password: newPassword }),
      );
    }
  } catch {
    localStorage.setItem(
      USERS_KEY,
      JSON.stringify({ email: entry.email, password: newPassword }),
    );
  }

  saveResets(list.filter((r) => r.token !== token));
  return { ok: true, message: 'Mot de passe mis à jour. Vous pouvez vous connecter.' };
}
