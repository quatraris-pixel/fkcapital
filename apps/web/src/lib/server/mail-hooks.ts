/**
 * Hooks d'envoi e-mail FKCapital (côté serveur uniquement).
 * - beforeSend : validation / logs
 * - afterSend  : succès
 * - onError    : erreurs Resend lisibles
 */

export type MailPayload = {
  to: string;
  subject: string;
  html: string;
  text?: string;
  from?: string;
};

export type MailSendResult = {
  ok: boolean;
  demo?: boolean;
  id?: string;
  message: string;
  code?: string;
  demoLink?: string;
};

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Mappe les erreurs Resend vers des messages FR utiles */
export function mapResendError(status: number, body: any): {
  message: string;
  code: string;
} {
  const apiMsg = String(body?.message || body?.error || '').toLowerCase();

  if (status === 401 || status === 403) {
    return {
      code: 'INVALID_API_KEY',
      message:
        'Clé Resend invalide ou refusée. Vérifiez RESEND_API_KEY dans .env.local.',
    };
  }
  if (status === 422) {
    if (apiMsg.includes('from') || apiMsg.includes('domain')) {
      return {
        code: 'INVALID_FROM',
        message:
          'Expéditeur non autorisé. Utilisez onboarding@resend.dev en test, ou vérifiez votre domaine dans Resend.',
      };
    }
    if (apiMsg.includes('to') || apiMsg.includes('recipient')) {
      return {
        code: 'INVALID_TO',
        message: 'Adresse destinataire refusée par Resend.',
      };
    }
    return {
      code: 'VALIDATION',
      message: body?.message || 'Données e-mail invalides (Resend 422).',
    };
  }
  if (status === 429) {
    return {
      code: 'RATE_LIMIT',
      message: 'Trop d’envois Resend. Réessayez dans quelques minutes.',
    };
  }
  if (status >= 500) {
    return {
      code: 'RESEND_DOWN',
      message: 'Service Resend indisponible. Réessayez plus tard.',
    };
  }
  return {
    code: 'RESEND_ERROR',
    message: body?.message || `Erreur Resend (${status}).`,
  };
}

export async function beforeSend(payload: MailPayload): Promise<{
  ok: boolean;
  message?: string;
  payload?: MailPayload;
}> {
  const to = String(payload.to || '').trim().toLowerCase();
  const subject = String(payload.subject || '').trim();
  const html = String(payload.html || '');
  const text = payload.text ? String(payload.text) : undefined;
  const from =
    String(payload.from || process.env.EMAIL_FROM || '').trim() ||
    'FKCapital <onboarding@resend.dev>';

  if (!to || !isValidEmail(to)) {
    return { ok: false, message: 'Adresse e-mail destinataire invalide.' };
  }
  if (!subject) {
    return { ok: false, message: 'Sujet e-mail manquant.' };
  }
  if (!html && !text) {
    return { ok: false, message: 'Contenu e-mail vide.' };
  }

  return {
    ok: true,
    payload: { to, subject, html: html || `<p>${text}</p>`, text, from },
  };
}

export function afterSend(info: {
  to: string;
  id?: string;
  demo?: boolean;
}): string {
  if (info.demo) {
    return `Mode démo : aucun e-mail réel envoyé à ${info.to}. Configurez RESEND_API_KEY.`;
  }
  return `E-mail envoyé à ${info.to}${info.id ? ` (id ${info.id})` : ''}.`;
}

export async function sendWithHooks(
  input: MailPayload,
  options?: { demoLink?: string },
): Promise<MailSendResult> {
  const pre = await beforeSend(input);
  if (!pre.ok || !pre.payload) {
    return {
      ok: false,
      code: 'VALIDATION',
      message: pre.message || 'Validation échouée',
    };
  }

  const payload = pre.payload;
  const apiKey = String(process.env.RESEND_API_KEY || '').trim();

  // Placeholder non configuré
  if (!apiKey || apiKey === 're_COLLER_ICI' || apiKey.includes('COLLER')) {
    console.log('[FKCapital DEMO MAIL]', {
      to: payload.to,
      subject: payload.subject,
    });
    return {
      ok: true,
      demo: true,
      code: 'NO_API_KEY',
      demoLink: options?.demoLink,
      message: afterSend({ to: payload.to, demo: true }),
    };
  }

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: payload.from,
        to: [payload.to],
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
      }),
    });

    const body = await r.json().catch(() => ({}));

    if (!r.ok) {
      const mapped = mapResendError(r.status, body);
      console.error('[FKCapital Resend error]', r.status, body);
      return {
        ok: false,
        code: mapped.code,
        message: mapped.message,
        demoLink: options?.demoLink,
      };
    }

    const id = (body as any).id as string | undefined;
    console.log('[FKCapital mail sent]', { to: payload.to, id });
    return {
      ok: true,
      demo: false,
      id,
      message: afterSend({ to: payload.to, id, demo: false }),
    };
  } catch (e: any) {
    console.error('[FKCapital mail network]', e);
    return {
      ok: false,
      code: 'NETWORK',
      message:
        e?.message ||
        'Impossible de contacter Resend (réseau). Vérifiez votre connexion.',
      demoLink: options?.demoLink,
    };
  }
}
