'use client';

import { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { consumeResetToken } from '@/lib/password-reset';
import { passwordStrength } from '@/lib/security';
import { addNotification } from '@/lib/notifications';

function ResetForm() {
  const search = useSearchParams();
  const router = useRouter();
  const token = search.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const strength = useMemo(() => passwordStrength(password), [password]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOk('');
    if (password !== confirm) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    if (!strength.ok) {
      setError('Mot de passe trop faible');
      return;
    }
    const res = consumeResetToken(token, password);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setOk(res.message);
    addNotification({
      title: 'Mot de passe modifié',
      body: 'Votre mot de passe a été mis à jour avec succès.',
      href: '/login',
    });
    setTimeout(() => router.push('/login'), 1500);
  };

  if (!token) {
    return (
      <p className="text-center text-sm text-danger">
        Lien invalide — token manquant.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-xs text-muted-foreground">
          Nouveau mot de passe
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        {password && (
          <p className="mt-1 text-xs text-muted-foreground">
            Force : {strength.label}
          </p>
        )}
      </div>
      <div>
        <label className="mb-1 block text-xs text-muted-foreground">
          Confirmer
        </label>
        <input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      {ok && <p className="text-sm text-success">{ok}</p>}
      <button
        type="submit"
        className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground"
      >
        Enregistrer le mot de passe
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-6">
        <h1 className="mb-4 text-center text-xl font-bold">Nouveau mot de passe</h1>
        <Suspense fallback={<p className="text-center text-sm">Chargement…</p>}>
          <ResetForm />
        </Suspense>
        <p className="mt-4 text-center text-sm">
          <Link href="/login" className="text-primary hover:underline">
            Connexion
          </Link>
        </p>
      </div>
    </div>
  );
}
