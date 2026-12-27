/**
 * Modes d'exécution — distinction stricte.
 * MAINNET (argent réel) reste bloqué tant que les feature flags
 * et la conformité (MiCA, licences, audits) ne sont pas validés.
 */

export type ExecutionMode = 'SIMULATION' | 'TESTNET' | 'MAINNET';

export const MODE_LABELS: Record<ExecutionMode, string> = {
  SIMULATION: 'Simulation',
  TESTNET: 'Testnet',
  MAINNET: 'Production',
};

/** Feature flags — ne jamais activer MAINNET sans conformité */
export const FEATURE_FLAGS = {
  ENABLE_REAL_TRADING: false,
  ENABLE_DEPOSITS: false,
  ENABLE_WITHDRAWALS: false,
  ENABLE_LAUNCHPAD_MAINNET: false,
} as const;

export function isModeAllowed(mode: ExecutionMode): {
  allowed: boolean;
  reason?: string;
} {
  if (mode === 'SIMULATION') return { allowed: true };
  if (mode === 'TESTNET') {
    return {
      allowed: true,
    };
  }
  // MAINNET
  if (!FEATURE_FLAGS.ENABLE_REAL_TRADING) {
    return {
      allowed: false,
      reason:
        'Trading réel désactivé. Licences, KYC/AML, audits et activation Phase 7 requis.',
    };
  }
  return { allowed: true };
}

export function canDeposit(): { allowed: boolean; reason?: string } {
  if (!FEATURE_FLAGS.ENABLE_DEPOSITS) {
    return {
      allowed: false,
      reason:
        'Dépôts réels désactivés jusqu’à intégration prestataire de paiement + conformité.',
    };
  }
  return { allowed: true };
}

export function canWithdraw(): { allowed: boolean; reason?: string } {
  if (!FEATURE_FLAGS.ENABLE_WITHDRAWALS) {
    return {
      allowed: false,
      reason:
        'Retraits réels désactivés jusqu’à custody réglementée + conformité.',
    };
  }
  return { allowed: true };
}

/** Frais par défaut (simulation) */
export const FEE_RATE = {
  maker: 0.002, // 0.20%
  taker: 0.0025, // 0.25%
};

export function calcFee(amountQuote: number, isTaker = true): number {
  const rate = isTaker ? FEE_RATE.taker : FEE_RATE.maker;
  return amountQuote * rate;
}
