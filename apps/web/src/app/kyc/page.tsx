'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import {
  getKyc,
  submitKyc,
  isAdult,
  type KycData,
} from '@/lib/kyc-store';
import { ShieldCheck, Upload } from 'lucide-react';

export default function KycPage() {
  const [kyc, setKyc] = useState<KycData | null>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    birthDate: '',
    nationality: 'FR',
    docType: 'id_card' as const,
    docNumber: '',
    docFileName: '',
    addressFileName: '',
  });

  useEffect(() => {
    const k = getKyc();
    setKyc(k);
    setForm((f) => ({
      ...f,
      firstName: k.firstName || '',
      lastName: k.lastName || '',
      birthDate: k.birthDate || '',
      nationality: k.nationality || 'FR',
      docType: k.docType || 'id_card',
      docNumber: k.docNumber || '',
    }));
    // poll for auto-approve
    const t = setInterval(() => setKyc(getKyc()), 1000);
    return () => clearInterval(t);
  }, []);

  const onFile = (key: 'docFileName' | 'addressFileName', file?: File) => {
    if (!file) return;
    // Ne stocke que le nom — pas le fichier binaire (demo). Prod = upload chiffré prestataire KYC.
    setForm((f) => ({ ...f, [key]: file.name }));
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    if (!isAdult(form.birthDate)) {
      setErr('Vous devez avoir au moins 18 ans.');
      return;
    }
    const res = submitKyc(form);
    if (!res.ok) {
      setErr(res.message);
      return;
    }
    setMsg(res.message);
    setKyc(getKyc());
  };

  const statusColor =
    kyc?.status === 'APPROVED'
      ? 'text-success'
      : kyc?.status === 'PENDING'
        ? 'text-warning'
        : kyc?.status === 'REJECTED' || kyc?.status === 'NEEDS_AGE'
          ? 'text-danger'
          : 'text-muted-foreground';

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="ml-60">
        <Header />
        <main className="p-6 max-w-2xl">
          <div className="mb-6">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <ShieldCheck className="h-7 w-7 text-primary" />
              Vérification d&apos;identité (KYC)
            </h1>
          <a href="/verify" className="mb-4 inline-block text-sm text-primary hover:underline">
            Lancer la vérification complète →
          </a>
            <p className="text-muted-foreground text-sm mt-1">
              Pièce d&apos;identité, majorité 18 ans — obligatoire avant retraits
            </p>
          </div>

          <div className="mb-4 rounded-xl border border-border bg-card p-4 text-sm">
            Statut :{' '}
            <span className={`font-semibold ${statusColor}`}>
              {kyc?.status || 'NOT_STARTED'}
            </span>
            {kyc?.note && (
              <p className="mt-1 text-xs text-muted-foreground">{kyc.note}</p>
            )}
          </div>

          {kyc?.status === 'APPROVED' ? (
            <div className="rounded-xl border border-success/30 bg-success/10 p-6 text-sm">
              Identité vérifiée (démonstration). Vous pouvez demander un retrait
              simulé depuis la page Retrait.
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              className="space-y-4 rounded-xl border border-border bg-card p-6"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground">Prénom</label>
                  <input
                    required
                    value={form.firstName}
                    onChange={(e) =>
                      setForm({ ...form, firstName: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Nom</label>
                  <input
                    required
                    value={form.lastName}
                    onChange={(e) =>
                      setForm({ ...form, lastName: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground">
                    Date de naissance
                  </label>
                  <input
                    type="date"
                    required
                    value={form.birthDate}
                    onChange={(e) =>
                      setForm({ ...form, birthDate: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    18 ans minimum
                  </p>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">
                    Nationalité
                  </label>
                  <select
                    value={form.nationality}
                    onChange={(e) =>
                      setForm({ ...form, nationality: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm outline-none"
                  >
                    <option value="FR">France</option>
                    <option value="BE">Belgique</option>
                    <option value="CH">Suisse</option>
                    <option value="CA">Canada</option>
                    <option value="OTHER">Autre</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground">
                    Type de pièce
                  </label>
                  <select
                    value={form.docType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        docType: e.target.value as KycData['docType'],
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm"
                  >
                    <option value="id_card">Carte d&apos;identité</option>
                    <option value="passport">Passeport</option>
                    <option value="driver_license">Permis de conduire</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">
                    Numéro de pièce
                  </label>
                  <input
                    required
                    value={form.docNumber}
                    onChange={(e) =>
                      setForm({ ...form, docNumber: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-muted-foreground">
                  Photo / scan de la pièce
                </label>
                <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border px-3 py-4 text-sm hover:bg-secondary/40">
                  <Upload className="h-4 w-4" />
                  {form.docFileName || 'Choisir un fichier (image/PDF)'}
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => onFile('docFileName', e.target.files?.[0])}
                  />
                </label>
              </div>

              <div>
                <label className="text-xs text-muted-foreground">
                  Justificatif de domicile (optionnel)
                </label>
                <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border px-3 py-3 text-sm hover:bg-secondary/40">
                  <Upload className="h-4 w-4" />
                  {form.addressFileName || 'Choisir un fichier'}
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) =>
                      onFile('addressFileName', e.target.files?.[0])
                    }
                  />
                </label>
              </div>

              {err && <p className="text-sm text-danger">{err}</p>}
              {msg && <p className="text-sm text-success">{msg}</p>}

              <button
                type="submit"
                className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-primary-foreground"
              >
                Soumettre la vérification
              </button>
              <p className="text-[11px] text-muted-foreground">
                En production les fichiers partent vers un prestataire KYC agréé
                (chiffrement, conservation limitée). Ici : simulation locale.
              </p>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
