'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { registerAccount } from '@/lib/auth-client';
import { setUser } from '@/lib/store';
import { passwordStrength, sanitizeEmail } from '@/lib/security';
import { submitKyc, isAdult } from '@/lib/kyc-store';
import { connectAccount } from '@/lib/withdraw-store';
import { cn } from '@/lib/utils';
import {
  createVerificationToken,
  sendConfirmationEmail,
} from '@/lib/email-verify';

function EmailDemoHint() {
  const [link, setLink] = useState('');
  const [msg, setMsg] = useState('');
  useEffect(() => {
    try {
      const ref = new URLSearchParams(window.location.search).get('ref');
      if (ref) localStorage.setItem('fk_referred_by', ref.toUpperCase());
    } catch {}
  }, []);
  useEffect(() => {
    setLink(sessionStorage.getItem('fk_demo_mail_link') || '');
    setMsg(sessionStorage.getItem('fk_mail_msg') || '');
  }, []);
  return (
    <div className="rounded-lg border border-border bg-secondary/40 p-3 text-left text-xs text-muted-foreground">
      {msg && <p className="mb-2">{msg}</p>}
      {link ? (
        <p>
          Lien de confirmation :{' '}
          <a href={link} className="break-all text-primary underline">
            {link}
          </a>
        </p>
      ) : (
        <p>Vérifiez votre boîte mail pour confirmer votre adresse.</p>
      )}
    </div>
  );
}

const STEPS = ['Compte', 'Identité', 'Pièce ID', 'Comptes liés', 'Terminé'];

export default function RegisterWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [nationality, setNationality] = useState('FR');
  const [docType, setDocType] = useState<'id_card' | 'passport' | 'driver_license'>('id_card');
  const [docNumber, setDocNumber] = useState('');
  const [docFileName, setDocFileName] = useState('');
  const [linkType, setLinkType] = useState<'REVOLUT' | 'BANK' | 'OTHER' | 'SKIP'>('SKIP');
  const [linkDetail, setLinkDetail] = useState('');
  const strength = useMemo(() => passwordStrength(password), [password]);

  const nextFromAccount = async () => {
    setError('');
    const clean = sanitizeEmail(email);
    if (!firstName.trim() || !lastName.trim()) {
      setError('Nom et prénom obligatoires');
      return;
    }
    if (!clean || !password) {
      setError('Email et mot de passe requis');
      return;
    }
    if (password !== confirm) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    if (!strength.ok) {
      setError('Mot de passe trop faible : ' + strength.tips.join(', '));
      return;
    }
    setLoading(true);
    const res = await registerAccount({ email: clean, password, firstName, lastName });
    if (!res.ok) {
      setLoading(false);
      setError(res.message);
      return;
    }
    const token = createVerificationToken(clean);
    const mail = await sendConfirmationEmail(clean, token);
    setLoading(false);
    if (mail.demoLink) {
      sessionStorage.setItem('fk_demo_mail_link', mail.demoLink);
    }
    sessionStorage.setItem('fk_mail_msg', mail.message);
    setStep(1);
  };

  const nextFromIdentity = () => {
    setError('');
    if (!isAdult(birthDate)) {
      setError('Vous devez avoir 18 ans révolus');
      return;
    }
    setUser({
      email: sanitizeEmail(email),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
    });
    setStep(2);
  };

  const nextFromDoc = () => {
    setError('');
    if (!docNumber.trim() || !docFileName) {
      setError('Numéro de pièce et fichier obligatoires');
      return;
    }
    const res = submitKyc({
      firstName,
      lastName,
      birthDate,
      nationality,
      docType,
      docNumber,
      docFileName,
    });
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setStep(3);
  };

  const nextFromLink = () => {
    setError('');
    if (linkType !== 'SKIP' && linkDetail.trim()) {
      connectAccount({
        type: linkType,
        label:
          linkType === 'REVOLUT'
            ? 'Revolut'
            : linkType === 'BANK'
              ? 'Banque'
              : 'Autre',
        detail: linkDetail,
      });
    }
    setStep(4);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
            FK
          </div>
          <h1 className="text-2xl font-bold">Créer un compte</h1>
          <p className="text-sm text-muted-foreground">
            Inscription en plusieurs étapes
          </p>
        </div>

        <div className="mb-6 flex gap-1">
          {STEPS.map((label, i) => (
            <div key={label} className="flex-1">
              <div
                className={cn(
                  'h-1 rounded-full',
                  i <= step ? 'bg-primary' : 'bg-secondary',
                )}
              />
              <div className="mt-1 hidden text-[10px] text-muted-foreground sm:block">
                {label}
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="font-semibold">1. Compte</h2>
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Prénom"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
                />
                <input
                  placeholder="Nom"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
              <input
                type="password"
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
              {password && (
                <p className="text-xs text-muted-foreground">
                  Force : {strength.label}
                </p>
              )}
              <input
                type="password"
                placeholder="Confirmer le mot de passe"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
              <button
                type="button"
                disabled={loading}
                onClick={nextFromAccount}
                className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground"
              >
                Continuer
              </button>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-semibold">2. Identité et âge</h2>
              <p className="text-xs text-muted-foreground">
                {firstName} {lastName}
              </p>
              <div>
                <label className="text-xs text-muted-foreground">
                  Date de naissance (18 ans min.)
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>
              <select
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm"
              >
                <option value="FR">France</option>
                <option value="BE">Belgique</option>
                <option value="CH">Suisse</option>
                <option value="OTHER">Autre</option>
              </select>
              <button
                type="button"
                onClick={nextFromIdentity}
                className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground"
              >
                Continuer
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-semibold">3. Pièce d&apos;identité</h2>
              <select
                value={docType}
                onChange={(e) =>
                  setDocType(e.target.value as typeof docType)
                }
                className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm"
              >
                <option value="id_card">Carte d&apos;identité</option>
                <option value="passport">Passeport</option>
                <option value="driver_license">Permis</option>
              </select>
              <input
                placeholder="Numéro de pièce"
                value={docNumber}
                onChange={(e) => setDocNumber(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border px-3 py-4 text-sm">
                {docFileName || 'Upload photo / scan de la pièce'}
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) =>
                    setDocFileName(e.target.files?.[0]?.name || '')
                  }
                />
              </label>
              <button
                type="button"
                onClick={nextFromDoc}
                className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground"
              >
                Continuer
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="font-semibold">4. Lier un compte (optionnel)</h2>
              <p className="text-xs text-muted-foreground">
                Revolut, banque… pour de futurs retraits (simulation)
              </p>
              <select
                value={linkType}
                onChange={(e) =>
                  setLinkType(e.target.value as typeof linkType)
                }
                className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm"
              >
                <option value="SKIP">Passer cette étape</option>
                <option value="REVOLUT">Revolut</option>
                <option value="BANK">Banque (IBAN)</option>
                <option value="OTHER">Autre</option>
              </select>
              {linkType !== 'SKIP' && (
                <input
                  placeholder={
                    linkType === 'BANK' ? 'IBAN' : 'Email / identifiant'
                  }
                  value={linkDetail}
                  onChange={(e) => setLinkDetail(e.target.value)}
                  className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-sm outline-none focus:border-primary"
                />
              )}
              <button
                type="button"
                onClick={nextFromLink}
                className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground"
              >
                Continuer
              </button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4 text-center">
              <h2 className="text-lg font-semibold text-success">
                Inscription terminée
              </h2>
              <p className="text-sm text-muted-foreground">
                Compte créé. Un e-mail de confirmation a été envoyé (ou lien démo ci-dessous).
              </p>
              <EmailDemoHint />
              <button
                type="button"
                onClick={() => router.push('/')}
                className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground"
              >
                Entrer sur FKCapital
              </button>
              <button
                type="button"
                onClick={() => router.push('/trade')}
                className="w-full rounded-lg border border-border py-3 text-sm"
              >
                Commencer à trader
              </button>
            </div>
          )}

          {error && (
            <p className="mt-4 text-center text-sm text-danger">{error}</p>
          )}
        </div>

        <p className="mt-4 text-center text-sm">
          Déjà un compte ?{' '}
          <Link href="/login" className="text-primary hover:underline">
            Connexion
          </Link>
        </p>
      </div>
    </div>
  );
}
