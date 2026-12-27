import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { ok: false, error: 'STRIPE_WEBHOOK_SECRET manquant' },
      { status: 501 },
    );
  }

  const body = await req.text();
  const signature = req.headers.get('stripe-signature') || '';

  // Placeholder: real implementation uses stripe.webhooks.constructEvent
  // const event = stripe.webhooks.constructEvent(body, signature, secret);

  try {
    const event = JSON.parse(body);
    const type = event.type as string;

    switch (type) {
      case 'payment_intent.succeeded':
        // Credit user balance here
        break;
      case 'payment_intent.payment_failed':
        // Mark as failed
        break;
      default:
        break;
    }

    return NextResponse.json({ received: true, type });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Payload invalide' },
      { status: 400 },
    );
  }
}
