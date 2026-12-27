'use client';
import { markStep } from './onboarding';

export type KycStatus =
  | 'NOT_STARTED'
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'NEEDS_AGE';

export interface KycData {
  status: KycStatus;
  firstName: string;
  lastName: string;
  birthDate: string; // YYYY-MM-DD
  nationality: string;
  docType: 'id_card' | 'passport' | 'driver_license';
  docNumber: string;
  docFileName?: string;
  addressFileName?: string;
  submittedAt?: string;
  reviewedAt?: string;
  note?: string;
}

const KEY = 'cp_kyc_v1';

const defaultKyc = (): KycData => ({
  status: 'NOT_STARTED',
  firstName: '',
  lastName: '',
  birthDate: '',
  nationality: 'FR',
  docType: 'id_card',
  docNumber: '',
});

export function getKyc(): KycData {
  if (typeof window === 'undefined') return defaultKyc();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultKyc();
    return { ...defaultKyc(), ...JSON.parse(raw) };
  } catch {
    return defaultKyc();
  }
}

export function saveKyc(data: Partial<KycData>) {
  try { markStep('kyc'); } catch {}

  const cur = getKyc();
  const next = { ...cur, ...data };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

/** Vérifie majorité 18 ans */
export function isAdult(birthDate: string): boolean {
  if (!birthDate) return false;
  const d = new Date(birthDate);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age >= 18;
}

export function submitKyc(input: {
  firstName: string;
  lastName: string;
  birthDate: string;
  nationality: string;
  docType: KycData['docType'];
  docNumber: string;
  docFileName?: string;
  addressFileName?: string;
}): { ok: boolean; message: string; data?: KycData } {
  if (!input.firstName.trim() || !input.lastName.trim()) {
    return { ok: false, message: 'Nom et prénom obligatoires' };
  }
  if (!isAdult(input.birthDate)) {
    saveKyc({ status: 'NEEDS_AGE', ...input });
    return {
      ok: false,
      message: 'Vous devez avoir 18 ans révolus pour utiliser la plateforme.',
    };
  }
  if (!input.docNumber.trim()) {
    return { ok: false, message: 'Numéro de pièce requis' };
  }
  if (!input.docFileName) {
    return { ok: false, message: 'Joignez une photo / scan de votre pièce' };
  }

  // Simulation d'examen : approbation auto en démo après soumission
  // En prod : envoi vers prestataire KYC (Sumsub, Onfido…)
  const data = saveKyc({
    ...input,
    status: 'PENDING',
    submittedAt: new Date().toISOString(),
    note: 'Dossier reçu — vérification en cours (simulation)',
  });

  // Auto-approve after "review" for demo UX
  setTimeout(() => {
    saveKyc({
      status: 'APPROVED',
      reviewedAt: new Date().toISOString(),
      note: 'Vérifié (mode démonstration). En production : revue humaine / prestataire.',
    });
  }, 3000);

  return {
    ok: true,
    message: 'Dossier KYC soumis. Vérification en cours…',
    data,
  };
}

export function kycAllowsWithdraw(): boolean {
  return getKyc().status === 'APPROVED';
}
