import { NextResponse } from 'next/server';
import { sendWithHooks } from '@/lib/server/mail-hooks';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const token = String(body.token || '');

    if (!email || !token) {
      return NextResponse.json(
        { message: 'email et token requis', code: 'VALIDATION' },
        { status: 400 },
      );
    }

    const origin =
      process.env.NEXT_PUBLIC_APP_URL ||
      req.headers.get('origin') ||
      'http://localhost:3000';
    const link = `${origin}/verify-email?token=${encodeURIComponent(token)}`;
    const html = `<p>Bienvenue sur <strong>FKCapital</strong>.</p>
      <p><a href="${link}">Confirmer mon adresse e-mail</a></p>
      <p>Ou copiez ce lien : ${link}</p>
      <p>— L'équipe FKCapital</p>`;

    const result = await sendWithHooks(
      {
        to: email,
        subject: 'Confirmez votre e-mail — FKCapital',
        html,
        text: `Confirmez votre e-mail FKCapital : ${link}`,
      },
      { demoLink: link },
    );

    // Toujours renvoyer un lien de secours si démo ou échec partiel
    return NextResponse.json({
      ok: result.ok || Boolean(result.demoLink),
      demo: result.demo || !result.ok,
      demoLink: result.demo ? link : result.demoLink,
      message: result.ok
        ? result.demo
          ? result.message
          : 'E-mail de confirmation envoyé. Vérifiez Gmail / Hotmail (et les spams).'
        : result.message,
      code: result.code,
    });
  } catch (e: any) {
    return NextResponse.json(
      { message: e?.message || 'Erreur', code: 'SERVER' },
      { status: 500 },
    );
  }
}
