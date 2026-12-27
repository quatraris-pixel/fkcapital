import { NextResponse } from 'next/server';
import { apiError } from '@/lib/payments/errors';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { method, amount, currency } = body as {
      method?: string;
      amount?: number;
      currency?: string;
    };

    if (!amount || amount <= 0) {
      return apiError('Montant invalide', 'invalid_amount');
    }

    if (!process.env.STRIPE_SECRET_KEY) {
      return apiError('Stripe non configuré', 'stripe_not_configured', 501);
    }

    // Placeholder for Stripe.paymentIntents.create
    return NextResponse.json({
      ok: true,
      message: 'Intent prêt',
      method,
      amount,
      currency: currency || 'eur',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erreur interne';
    return apiError(message, 'internal', 500);
  }
}
