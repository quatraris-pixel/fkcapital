'use client';

import { getProfileExtra, saveProfileExtra } from '@/lib/profile-extra';

import { listSecurityEvents, type SecurityEvent } from '@/lib/security-log';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { getState, type SimUser } from '@/lib/store';
import {
  isMfaEnabled,
  startMfaSetup,
  confirmMfaSetup,
  disableMfa,
  apiSetupMfa,
  apiConfirmMfa,
} from '@/lib/mfa';
import {
  Shield,
  User,
  KeyRound,
  Bell,
  Wallet,
  Activity,
  Copy,
  Check,
} from 'lucide-react';

export default function ProfilePage() {
  const [user, setUser] = useState<SimUser | null>(null);
  const [mfaOn, setMfaOn] = useState(false);
  const [notifs, setNotifs] = useState(true);
  const [secEvents, setSecEvents] = useState<SecurityEvent[]>([]);
  const [bio, setBio] = useState('');
  const [defaultPair, setDefaultPair] = useState('BTC');
  const [copied, setCopied] = useState(false);
  const [sessionInfo, setSessionInfo] = useState('Navigateur local');

  // MFA setup UI
  const [showMfaSetup, setShowMfaSetup] = useState(false);
  const [qrUrl, setQrUrl] = useState('');
  const [secret, setSecret] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [mfaMsg, setMfaMsg] = useState('');
  const [mfaErr, setMfaErr] = useState('');
  const [disableCode, setDisableCode] = useState('');

  useEffect(() => {
    setSecEvents(listSecurityEvents());
    const ex = getProfileExtra();
    setBio(ex.bio);
    setDefaultPair(ex.defaultPair);
    const s = getState();
    setUser(s.user);
    const token = localStorage.getItem('accessToken');
    setSessionInfo(token ? 'Session API (JWT)' : 'Session locale sécurisée');
    setMfaOn(isMfaEnabled());
    setNotifs(localStorage.getItem('cp_notifs') !== '0');
  }, []);

  const uid =
    user?.email
      ? `cp_${btoa(user.email).replace(/=+$/, '').slice(0, 12)}`
      : '—';

  const copyUid = () => {
    if (uid === '—') return;
    navigator.clipboard?.writeText(uid);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const beginMfa = async () => {
    setMfaErr('');
    setMfaMsg('');
    if (!user?.email) return;

    // Prefer API if logged in with JWT
    const api = await apiSetupMfa();
    if (api?.qrCode && api?.secret) {
      setQrUrl(api.qrCode);
      setSecret(api.secret);
      setShowMfaSetup(true);
      setMfaMsg('Configuration via serveur API');
      return;
    }

    const local = await startMfaSetup(user.email);
    setQrUrl(local.qrDataUrl);
    setSecret(local.secret);
    setShowMfaSetup(true);
    setMfaMsg('Configuration locale (TOTP)');
  };

  const confirmMfa = async () => {
    setMfaErr('');
    const code = mfaCode.replace(/\s/g, '');
    if (code.length !== 6) {
      setMfaErr('Entrez le code à 6 chiffres');
      return;
    }

    // Try API first
    const apiOk = await apiConfirmMfa(code);
    if (apiOk) {
      localStorage.setItem('cp_mfa_enabled', '1');
      setMfaOn(true);
      setShowMfaSetup(false);
      setMfaCode('');
      setMfaMsg('2FA activé sur le serveur');
      return;
    }

    const res = confirmMfaSetup(code);
    if (!res.ok) {
      setMfaErr(res.message);
      return;
    }
    setMfaOn(true);
    setShowMfaSetup(false);
    setMfaCode('');
    setMfaMsg(res.message);
  };

  const turnOffMfa = () => {
    setMfaErr('');
    const res = disableMfa(disableCode.replace(/\s/g, ''));
    if (!res.ok) {
      setMfaErr(res.message);
      return;
    }
    setMfaOn(false);
    setDisableCode('');
    setMfaMsg(res.message);
  };

  if (!user) {
    return (
      <div className="min-h-screen">
        <Sidebar />
        <div className="ml-60">
          <Header />
          <main className="p-4">
            <div className="rounded-xl border border-border bg-card p-10 text-center">
              <User className="mx-auto max-w-md mb-3 h-10 w-10 text-muted-foreground" />
              <h1 className="text-lg font-bold">Profil</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Connectez-vous pour gérer le 2FA et la sécurité.
              </p>
              <Link
                href="/login"
                className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
              >
                Connexion / Inscription
              </Link>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const initial = (
    user.firstName?.[0] ||
    user.email[0] ||
    'U'
  ).toUpperCase();

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-4">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight">Profil</h1>
            <p className="text-muted-foreground">
              Compte & sécurité (2FA TOTP)
            </p>
          </div>

          {(mfaMsg || mfaErr) && (
            <div
              className={`mb-4 rounded-lg px-4 py-3 text-sm ${
                mfaErr
                  ? 'bg-danger/15 text-danger'
                  : 'bg-success/15 text-success'
              }`}
            >
              {mfaErr || mfaMsg}
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-4 lg:col-span-1">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
                  {initial}
                </div>
                <h2 className="mt-4 text-lg font-semibold">
                  {user.firstName || 'Utilisateur'} {user.lastName || ''}
                </h2>
                <p className="text-sm text-muted-foreground">{user.email}</p>
                <div className="mt-3 flex items-center gap-2 rounded-lg bg-secondary/60 px-3 py-1.5 text-xs font-mono">
                  <span className="text-muted-foreground">ID</span>
                  <span>{uid}</span>
                  <button type="button" onClick={copyUid} className="text-primary">
                    {copied ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
                <div className="mt-4 w-full space-y-2 text-left text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">2FA</span>
                    <span className={mfaOn ? 'text-success' : 'text-warning'}>
                      {mfaOn ? 'Activé' : 'Désactivé'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Session</span>
                    <span className="text-xs">{sessionInfo}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-2">
              <div className="flex flex-wrap gap-2">
                <Link href="/kyc" className="rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-secondary">
                  KYC / Identité
                </Link>
                <Link href="/linked-accounts" className="rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-secondary">
                  Comptes liés
                </Link>
                <Link href="/notifications" className="rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-secondary">
                  Notifications
                </Link>
                <Link href="/settings" className="rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-secondary">
                  Paramètres
                </Link>
                <Link href="/forgot-password" className="rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-secondary">
                  Mot de passe oublié
                </Link>
              </div>

              <div className="rounded-xl border border-border bg-card p-5">
                <div className="mb-4 flex items-center gap-2">
                  <KeyRound className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">
                    Authentification à deux facteurs (2FA)
                  </h3>
                </div>

                {!mfaOn && !showMfaSetup && (
                  <div>
                    <p className="mb-3 text-sm text-muted-foreground">
                      Utilisez Google Authenticator, Authy ou Microsoft
                      Authenticator. Un code change toutes les 30 secondes.
                    </p>
                    <button
                      type="button"
                      onClick={beginMfa}
                      className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                    >
                      Configurer le 2FA
                    </button>
                  </div>
                )}

                {showMfaSetup && (
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      1. Scannez le QR code avec votre app Authenticator
                      <br />
                      2. Entrez le code à 6 chiffres pour confirmer
                    </p>
                    {qrUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={qrUrl}
                        alt="QR 2FA"
                        className="mx-auto rounded-lg border border-border bg-card p-2"
                        width={180}
                        height={180}
                      />
                    )}
                    <div className="rounded-lg bg-secondary/50 p-2 text-center font-mono text-xs break-all">
                      Secret : {secret}
                    </div>
                    <input
                      value={mfaCode}
                      onChange={(e) =>
                        setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      placeholder="Code à 6 chiffres"
                      className="w-full rounded-lg border border-border bg-secondary/50 px-3 py-2.5 text-center text-lg tracking-widest outline-none focus:border-primary"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={confirmMfa}
                        className="rounded-lg bg-success px-4 py-2 text-sm font-semibold text-white"
                      >
                        Activer le 2FA
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowMfaSetup(false);
                          setMfaCode('');
                        }}
                        className="rounded-lg border border-border px-4 py-2 text-sm"
                      >
                        Annuler
                      </button>
                    </div>
                  </div>
                )}

                {mfaOn && !showMfaSetup && (
                  <div className="space-y-3">
                    <p className="text-sm text-success">
                      2FA actif — requis à chaque connexion.
                    </p>
                    <input
                      value={disableCode}
                      onChange={(e) =>
                        setDisableCode(
                          e.target.value.replace(/\D/g, '').slice(0, 6),
                        )
                      }
                      placeholder="Code pour désactiver"
                      className="w-full max-w-xs rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={turnOffMfa}
                      className="block rounded-lg border border-danger/50 px-4 py-2 text-sm text-danger hover:bg-danger/10"
                    >
                      Désactiver le 2FA
                    </button>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-border bg-card p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Autres protections</h3>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Wallet className="h-4 w-4 text-muted-foreground" />
                      <span>Clés privées jamais exposées</span>
                    </div>
                    <span className="text-xs text-success">Actif</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-muted-foreground" />
                      <span>Anti brute-force login</span>
                    </div>
                    <span className="text-xs text-success">Actif</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="h-4 w-4 text-muted-foreground" />
                      <span>Notifications</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !notifs;
                        setNotifs(next);
                        localStorage.setItem('cp_notifs', next ? '1' : '0');
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        notifs
                          ? 'bg-success/20 text-success'
                          : 'bg-secondary text-muted-foreground'
                      }`}
                    >
                      {notifs ? 'On' : 'Off'}
                    </button>
                  </div>
                </div>
              </div>


              <div className="mt-6 rounded-xl border border-border bg-card p-5">
                <h3 className="mb-3 font-semibold">Bio & préférences trading</h3>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Quelques mots sur vous…"
                  rows={3}
                  className="mb-3 w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm outline-none focus:border-primary"
                />
                <label className="text-xs text-muted-foreground">Paire par défaut</label>
                <select
                  value={defaultPair}
                  onChange={(e) => setDefaultPair(e.target.value)}
                  className="mt-1 mb-3 block w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-sm"
                >
                  {['BTC','ETH','SOL','BNB','XRP'].map(s => (
                    <option key={s} value={s}>{s}/USDT</option>
                  ))}
                </select>
                <button
                  type="button"
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                  onClick={() => {
                    saveProfileExtra({ bio, defaultPair });
                  }}
                >
                  Enregistrer
                </button>
              </div>
              <div className="mt-6 rounded-xl border border-border bg-card p-5">
                <h3 className="mb-3 font-semibold">Journal de sécurité</h3>
                {secEvents.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Aucun événement récent.</p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {secEvents.slice(0, 8).map((e) => (
                      <li key={e.id} className="flex justify-between gap-2 border-b border-border/50 py-1.5">
                        <span>
                          <span className="font-medium">{e.type}</span> — {e.detail}
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {new Date(e.at).toLocaleString('fr-FR')}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
