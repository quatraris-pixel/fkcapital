export type KycProvider = 'sumsub' | 'onfido' | 'manual';

export type KycSession = {
  provider: KycProvider;
  sessionId: string;
  status: 'created' | 'pending' | 'approved' | 'rejected';
  url?: string;
};

export function getKycConfig(): { provider: KycProvider; configured: boolean } {
  const provider = (process.env.NEXT_PUBLIC_KYC_PROVIDER || 'manual') as KycProvider;
  const configured = Boolean(
    process.env.SUMSUB_APP_TOKEN || process.env.ONFIDO_API_TOKEN,
  );
  return { provider, configured };
}

export async function createKycSession(userId: string): Promise<KycSession> {
  const { provider, configured } = getKycConfig();
  if (!configured) {
    return {
      provider: 'manual',
      sessionId: `manual_${Date.now()}`,
      status: 'pending',
    };
  }
  // Real Sumsub/Onfido call would go here
  return {
    provider,
    sessionId: `${provider}_${Date.now()}`,
    status: 'created',
    url: provider === 'sumsub' ? 'https://api.sumsub.com/...' : undefined,
  };
}
