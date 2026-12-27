'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import {
  getVerification,
  submitVerification,
  approveVerification,
  type Verification,
} from '@/lib/verification';
import { ShieldCheck, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { pushToast } from '@/lib/toast';
import { createKycSession } from '@/lib/kyc/provider';

export default function VerifyPage() {
  const [v, setV] = useState<Verification>({ status: 'none' });
  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [nationality, setNationality] = useState('');
  const [idType, setIdType] = useState('Carte d\'identité');
  const [idNumber, setIdNumber] = useState('');
  const [linked, setLinked] = useState('');

  const reload = () => setV(getVerification());
  useEffect(() => {
    reload();
  }, []);

  const status = v.status;

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="mx-auto max-w-lg p-6">
          <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold">
            <ShieldCheck className="h-6 w-6 text-primary" />
            Vérification du compte
          </h1>
          <p className="mb-6 text-muted-foreground">
            Identité, pièce d'identité et compte lié
          </p>

          {status === 'approved' && (
            <div className="mb-6 flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 p-4 text-success">
              <CheckCircle2 className="h-5 w-5" />
              Compte vérifié et approuvé
            </div>
          )}

          {status === 'pending' && (
            <div className="mb-6 flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-800">
              <Clock className="h-5 w-5" />
              En cours de vérification (délai de contrôle)
            </div>
          )}

          {status === 'rejected' && (
            <div className="mb-6 flex items-center gap-2 rounded-xl border border-danger/30 bg-danger/10 p-4 text-danger">
              <XCircle className="h-5 w-5" />
              Vérification refusée
            </div>
          )}

          {status === 'none' || status === 'rejected' ? (
            <form
              className="space-y-3 rounded-xl border border-border bg-card p-5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!fullName.trim() || !idNumber.trim()) {
                  pushToast('Nom et numéro requis', 'err');
                  return;
                }
                submitVerification({
                  fullName: fullName.trim(),
                  birthDate,
                  nationality,
                  idType,
                  idNumber: idNumber.trim(),
                  idUploaded: true,
                  linkedAccount: linked,
                });
                pushToast('Demande envoyée — en attente de vérification', 'ok');
                reload();
              }}
            >
              <label className="block text-sm">
                Nom complet
                <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1 w-full rounded-lg border border-border px-3 py-2" required />
              </label>
              <label className="block text-sm">
                Date de naissance
                <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="mt-1 w-full rounded-lg border border-border px-3 py-2" />
              </label>
              <label className="block text-sm">
                Nationalité
                <input value={nationality} onChange={(e) => setNationality(e.target.value)} className="mt-1 w-full rounded-lg border border-border px-3 py-2" />
              </label>
              <label className="block text-sm">
                Type de pièce
                <select value={idType} onChange={(e) => setIdType(e.target.value)} className="mt-1 w-full rounded-lg border border-border px-3 py-2">
                  <option>Carte d'identité</option>
                  <option>Passeport</option>
                  <option>Permis de conduire</option>
                </select>
              </label>
              <label className="block text-sm">
                Numéro de pièce
                <input value={idNumber} onChange={(e) => setIdNumber(e.target.value)} className="mt-1 w-full rounded-lg border border-border px-3 py-2" required />
              </label>
              <label className="block text-sm">
                Compte lié (Revolut, banque…)
                <input value={linked} onChange={(e) => setLinked(e.target.value)} placeholder="ex: Revolut" className="mt-1 w-full rounded-lg border border-border px-3 py-2" />
              </label>
              <div className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                Upload de pièce d'identité simulé — document marqué comme reçu
              </div>
              <p className="text-xs text-muted-foreground">
              Vérification via prestataire KYC (Sumsub / Onfido) une fois configuré.
            </p>
            <button type="submit" className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground">
                Soumettre pour vérification
              </button>
            </form>
          ) : null}

          {status === 'pending' && (
            <div className="rounded-xl border border-border bg-card p-5 text-sm">
              <p className="mb-3 text-muted-foreground">
                Votre dossier est en cours de contrôle. Les dépôts et retraits restent limités jusqu'à approbation.
              </p>
              <button
                type="button"
                className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-secondary"
                onClick={() => {
                  approveVerification();
                  pushToast('Compte approuvé (simulation)', 'ok');
                  reload();
                }}
              >
                Simuler l'approbation
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
