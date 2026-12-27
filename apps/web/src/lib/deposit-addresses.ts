'use client';

const KEY = 'fk_deposit_addresses';

const PREFIX: Record<string, string> = {
  BTC: 'bc1q',
  ETH: '0x',
  SOL: '',
  USDT: '0x',
};

function randHex(n: number) {
  let s = '';
  const chars = '0123456789abcdef';
  for (let i = 0; i < n; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

export function getDepositAddress(asset: string): string {
  if (typeof window === 'undefined') return '';
  const map = JSON.parse(localStorage.getItem(KEY) || '{}') as Record<string, string>;
  const a = asset.toUpperCase();
  if (map[a]) return map[a];
  const pre = PREFIX[a] ?? '0x';
  const addr =
    a === 'SOL'
      ? randHex(32)
      : a === 'BTC'
        ? pre + randHex(32)
        : pre + randHex(40);
  map[a] = addr;
  localStorage.setItem(KEY, JSON.stringify(map));
  return addr;
}
