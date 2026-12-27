import { NextResponse } from 'next/server';

/** Vérifie la config e-mail serveur (sans exposer la clé). */
export async function GET() {
  const key = String(process.env.RESEND_API_KEY || '').trim();
  const from = String(process.env.EMAIL_FROM || '').trim();
  const appUrl = String(process.env.NEXT_PUBLIC_APP_URL || '').trim();

  const keyOk =
    Boolean(key) &&
    key.startsWith('re_') &&
    key !== 're_COLLER_ICI' &&
    !key.includes('COLLER');

  const fromOk = Boolean(from) && from.includes('@');
  const urlOk = Boolean(appUrl) && /^https?:\/\//.test(appUrl);

  const issues: string[] = [];
  if (!keyOk) {
    issues.push(
      'RESEND_API_KEY manquante ou encore égale à re_COLLER_ICI — collez votre vraie clé.',
    );
  }
  if (!fromOk) {
    issues.push(
      'EMAIL_FROM invalide. Exemple: "FKCapital <onboarding@resend.dev>"',
    );
  }
  if (!urlOk) {
    issues.push(
      'NEXT_PUBLIC_APP_URL invalide. Exemple: http://localhost:3000',
    );
  }

  return NextResponse.json({
    ready: keyOk && fromOk && urlOk,
    keyConfigured: keyOk,
    fromConfigured: fromOk,
    appUrlConfigured: urlOk,
    fromPreview: fromOk ? from : null,
    appUrl: urlOk ? appUrl : null,
    issues,
    message: keyOk
      ? 'Config e-mail prête : les envois réels sont actifs.'
      : 'Config incomplète : mode démo tant que la clé n’est pas renseignée.',
  });
}
