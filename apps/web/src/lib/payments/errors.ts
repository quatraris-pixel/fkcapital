export type ApiError = {
  ok: false;
  error: string;
  code?: string;
};

export function apiError(message: string, code?: string, status = 400): Response {
  return Response.json({ ok: false, error: message, code }, { status });
}

export function apiOk<T extends object>(data: T, status = 200): Response {
  return Response.json({ ok: true, ...data }, { status });
}

export function handleStripeError(err: unknown): Response {
  const message = err instanceof Error ? err.message : 'Erreur Stripe';
  return apiError(message, 'stripe_error', 502);
}
