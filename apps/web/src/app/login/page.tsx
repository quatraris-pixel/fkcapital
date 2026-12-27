'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { loginAccount } from '@/lib/auth-client';
import {
  checkLoginAllowed,
  recordLoginFailure,
  recordLoginSuccess,
  sanitizeEmail,
} from '@/lib/security';
import { isMfaEnabled, verifyMfaLogin } from '@/lib/mfa';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [needMfa, setNeedMfa] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const finishLogin = () => {
    recordLoginSuccess();
    router.push('/');
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const gate = checkLoginAllowed();
    if (!gate.allowed) {
      setError(`Trop de tentatives. Réessayez dans ${gate.waitSec}s.`);
      return;
    }

    setLoading(true);
    try {
      const cleanEmail = sanitizeEmail(email);
      if (!cleanEmail || !password) {
        setError('Email et mot de passe requis');
        setLoading(false);
        return;
      }

      if (!needMfa) {
        const res = await loginAccount({ email: cleanEmail, password });
        if (!res.ok) {
          recordLoginFailure();
          setError(res.message);
          setLoading(false);
          return;
        }
        if (isMfaEnabled()) {
          setNeedMfa(true);
          setInfo('Entrez le code 2FA de votre application Authenticator');
          setLoading(false);
          return;
        }
        finishLogin();
        return;
      }

      if (!verifyMfaLogin(mfaCode.replace(/\s/g, ''))) {
        recordLoginFailure();
        setError('Code 2FA invalide');
        setLoading(false);
        return;
      }
      finishLogin();
    } catch {
      recordLoginFailure();
      setError('Une erreur est survenue');
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
            FK
          </div>
          <h1 className="text-2xl font-bold">FKCapital</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {needMfa ? 'Vérification 2FA' : 'Connexion sécurisée'}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          {!needMfa && (
            <div className="mb-4 flex rounded-lg bg-secondary p-1">
              <span className="flex-1 rounded-md bg-background py-2 text-center text-sm font-medium shadow">
                Connexion
              </span>
              <Link
                href="/register"
                className="flex-1 rounded-md py-2 text-center text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Inscription
              </Link>
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            {!needMfa && (
              <>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">
                    Mot de passe
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
                  />
                </div>
              </>
            )}

            {needMfa && (
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">
                  Code 2FA
                </label>
                <input
                  value={mfaCode}
                  onChange={(e) =>
                    setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="000000"
                  autoFocus
                  className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-3 text-center text-xl tracking-[0.4em] outline-none focus:border-primary"
                />
              </div>
            )}

            {error && <p className="text-sm text-danger">{error}</p>}
            {info && <p className="text-sm text-success">{info}</p>}

            {!needMfa && (
              <p className="text-right text-xs">
                <Link href="/forgot-password" className="text-primary hover:underline">
                  Mot de passe oublié ?
                </Link>
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
            >
              {loading ? '…' : needMfa ? 'Vérifier le 2FA' : 'Se connecter'}
            </button>
          </form>

          {!needMfa && (
            <p className="mt-4 text-center text-sm text-muted-foreground">
              Pas de compte ?{' '}
              <Link href="/register" className="font-medium text-primary hover:underline">
                S&apos;inscrire en plusieurs étapes
              </Link>
            </p>
          )}
        </div>

        <p className="mt-4 text-center text-sm">
          <Link href="/" className="text-primary hover:underline">
            ← Retour
          </Link>
        </p>
      </div>
    </div>
  );
}
