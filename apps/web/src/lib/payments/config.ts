export type PaymentMethod = 'card' | 'sepa' | 'revolut' | 'crypto';

export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed';

export type PaymentIntent = {
  id: string;
  method: PaymentMethod;
  amount: number;
  currency: string;
  status: PaymentStatus;
  createdAt: string;
};

export const PAYMENT_METHODS: { id: PaymentMethod; name: string; enabled: boolean }[] = [
  { id: 'card', name: 'Carte bancaire', enabled: false },
  { id: 'sepa', name: 'Virement SEPA', enabled: false },
  { id: 'revolut', name: 'Revolut', enabled: false },
  { id: 'crypto', name: 'Dépôt crypto', enabled: false },
];

export function isPaymentEnabled(method: PaymentMethod): boolean {
  return PAYMENT_METHODS.find((m) => m.id === method)?.enabled ?? false;
}
