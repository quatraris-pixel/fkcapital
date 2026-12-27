'use client';

export type SendMailResult = {
  ok: boolean;
  demo?: boolean;
  message: string;
  demoLink?: string;
  code?: string;
};

export async function sendMail(input: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}): Promise<SendMailResult> {
  try {
    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        message: data.message || 'Échec envoi e-mail',
        code: data.code,
        demoLink: data.demoLink,
      };
    }
    return {
      ok: true,
      demo: Boolean(data.demo),
      message: data.message || 'E-mail envoyé',
      demoLink: data.demoLink,
      code: data.code,
    };
  } catch {
    return {
      ok: false,
      code: 'NETWORK',
      message: 'Réseau indisponible pour l’envoi',
    };
  }
}

export async function getMailStatus(): Promise<{
  ready: boolean;
  message: string;
  issues: string[];
}> {
  try {
    const res = await fetch('/api/mail-status');
    const data = await res.json();
    return {
      ready: Boolean(data.ready),
      message: data.message || '',
      issues: data.issues || [],
    };
  } catch {
    return {
      ready: false,
      message: 'Impossible de lire le statut e-mail',
      issues: ['API /api/mail-status inaccessible'],
    };
  }
}
