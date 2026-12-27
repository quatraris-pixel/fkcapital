'use client';

export type VerificationStatus = 'none' | 'pending' | 'approved' | 'rejected';

export type Verification = {
  status: VerificationStatus;
  submittedAt?: string;
  reviewedAt?: string;
  fullName?: string;
  birthDate?: string;
  nationality?: string;
  idType?: string;
  idNumber?: string;
  idUploaded?: boolean;
  linkedAccount?: string;
};

const KEY = 'fk_verification';

export function getVerification(): Verification {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{"status":"none"}');
  } catch {
    return { status: 'none' };
  }
}

export function submitVerification(data: Omit<Verification, 'status' | 'submittedAt' | 'reviewedAt'>) {
  const v: Verification = {
    ...data,
    status: 'pending',
    submittedAt: new Date().toISOString(),
    idUploaded: true,
  };
  localStorage.setItem(KEY, JSON.stringify(v));
  return v;
}

export function approveVerification() {
  const v = getVerification();
  v.status = 'approved';
  v.reviewedAt = new Date().toISOString();
  localStorage.setItem(KEY, JSON.stringify(v));
}

export function isVerified(): boolean {
  return getVerification().status === 'approved';
}

export function isPending(): boolean {
  return getVerification().status === 'pending';
}
