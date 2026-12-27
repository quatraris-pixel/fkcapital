import { FEE_RATE } from './trading-modes';

export function estimateFees(amountUsd: number, rate = FEE_RATE) {
  const fee = amountUsd * rate;
  const net = amountUsd - fee;
  return {
    rate,
    ratePct: rate * 100,
    fee,
    net,
    amountUsd,
  };
}
