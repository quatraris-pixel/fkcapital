import { NextResponse } from 'next/server';
import { sendWithHooks } from '@/lib/server/mail-hooks';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = await sendWithHooks({
      to: String(body.to || ''),
      subject: String(body.subject || 'FKCapital'),
      html: String(body.html || ''),
      text: body.text ? String(body.text) : undefined,
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          message: result.message,
          code: result.code,
        },
        { status: result.code === 'VALIDATION' ? 400 : 502 },
      );
    }

    return NextResponse.json({
      ok: true,
      demo: result.demo,
      id: result.id,
      message: result.message,
      code: result.code,
    });
  } catch (e: any) {
    return NextResponse.json(
      { message: e?.message || 'Erreur serveur e-mail', code: 'SERVER' },
      { status: 500 },
    );
  }
}
