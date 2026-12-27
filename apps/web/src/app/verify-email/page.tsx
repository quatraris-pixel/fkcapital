'use client';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { confirmVerificationToken } from '@/lib/email-verify';

function VerifyInner() {
  const search = useSearchParams();
  const router = useRouter();
  const [message, setMessage] = useState('Confirmation en cours…');
  const [ok, setOk] = useState<boolean | null>(null);

  useEffect(() => {
    const token = search.get('token') || '';
    if (!token) {
      setOk(false);
      setMessage('Lien invalide : token manquant');
      return;
    }
    const res = confirmVerificationToken(token);
    setOk(res.ok);
    setMessage(res.message);
    if (res.ok) {
      setTimeout(() => router.push('/'), 2000);
    }
  }, [search, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
          FK
        </div>
        <h1 className="text-xl font-bold">FKCapital</h1>
        <p
          className={`mt-4 text-sm ${
            ok === false ? 'text-danger' : ok ? 'text-success' : 'text-muted-foreground'
          }`}
        >
          {message}
        </p>
        <Link href="/" className="mt-6 inline-block text-sm text-primary hover:underline">
          Aller à la plateforme
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Chargement…</div>}>
      <VerifyInner />
    </Suspense>
  );
}
