export type BookLevel = { price: number; amount: number; total: number };

export function buildOrderBook(
  mid: number,
  levels = 12,
): { bids: BookLevel[]; asks: BookLevel[] } {
  const bids: BookLevel[] = [];
  const asks: BookLevel[] = [];
  let accB = 0;
  let accA = 0;
  for (let i = 1; i <= levels; i++) {
    const spread = mid * 0.0004 * i;
    const amtB = +(Math.random() * 2 + 0.1).toFixed(4);
    const amtA = +(Math.random() * 2 + 0.1).toFixed(4);
    accB += amtB;
    accA += amtA;
    bids.push({
      price: +(mid - spread).toFixed(mid > 100 ? 2 : 6),
      amount: amtB,
      total: +accB.toFixed(4),
    });
    asks.push({
      price: +(mid + spread).toFixed(mid > 100 ? 2 : 6),
      amount: amtA,
      total: +accA.toFixed(4),
    });
  }
  return { bids, asks };
}
