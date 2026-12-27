'use client';

export type Candle = {
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
};

/** Génère des bougies réalistes autour d'un prix (simulation locale) */
export function generateCandles(mid: number, count = 48): Candle[] {
  const out: Candle[] = [];
  let price = mid * (0.96 + Math.random() * 0.03);
  const now = Date.now();
  const step = 15 * 60 * 1000;
  for (let i = count; i >= 0; i--) {
    const drift = (Math.random() - 0.48) * mid * 0.008;
    const o = price;
    const c = Math.max(mid * 0.5, price + drift);
    const h = Math.max(o, c) * (1 + Math.random() * 0.004);
    const l = Math.min(o, c) * (1 - Math.random() * 0.004);
    out.push({ t: now - i * step, o, h, l, c });
    price = c;
  }
  // ancre la dernière proche du mid
  if (out.length) {
    const last = out[out.length - 1];
    last.c = mid;
    last.h = Math.max(last.h, mid);
    last.l = Math.min(last.l, mid);
  }
  return out;
}
