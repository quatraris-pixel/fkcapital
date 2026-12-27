import { NextResponse } from 'next/server';

export async function GET() {
  const key = process.env.STRIPE_SECRET_KEY;
  const publishable = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  return NextResponse.json({
    configured: Boolean(key && publishable),
    hasSecret: Boolean(key),
    hasPublishable: Boolean(publishable),
    message: key
      ? 'Stripe configuré'
      : 'Ajoutez STRIPE_SECRET_KEY et NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY dans .env.local',
  });
}
