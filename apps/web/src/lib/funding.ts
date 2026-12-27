'use client';

export type FundingTx = {
  id: string;
  type: 'DEPOSIT' | 'WITHDRAW';
  asset: string;
  amount: number;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
  at: string;
  note?: string;
};

const KEY = 'fk_funding_tx';

export function listFunding(): FundingTx[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function addFunding(tx: Omit<FundingTx, 'id' | 'at' | 'status'> & { status?: FundingTx['status'] }) {
  const list = listFunding();
  const row: FundingTx = {
    id: `fn_${Date.now()}`,
    at: new Date().toISOString(),
    status: tx.status || 'COMPLETED',
    type: tx.type,
    asset: tx.asset,
    amount: tx.amount,
    note: tx.note,
  };
  list.unshift(row);
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 100)));
  return row;
}
