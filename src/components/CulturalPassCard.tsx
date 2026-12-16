import { useState } from 'react';
import { Check, Copy, Landmark, Printer, ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { getEducatorInitials, isSafeEducatorPhotoDataUrl } from '../services/educatorPhoto';
import { shortenStellarAddress } from '../services/pollar';
import type { CulturalPassSummary } from '../types/magistrapass';

interface CulturalPassCardProps {
  pass: CulturalPassSummary;
  onOpenPublicVerify?: () => void;
}

export function CulturalPassCard({ pass, onOpenPublicVerify }: CulturalPassCardProps) {
  const [copied, setCopied] = useState(false);
  const safePhoto = isSafeEducatorPhotoDataUrl(pass.educatorPhotoUrl)
    ? pass.educatorPhotoUrl
    : null;
  const initials = getEducatorInitials(pass.educatorName);

  async function handleCopyVerificationUrl() {
    try {
      await navigator.clipboard.writeText(pass.verificationUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-amber-400/30 bg-surfaceAlt shadow-xl shadow-black/30">
      <div className="border-b border-slate-700/80 bg-gradient-to-br from-[#191A36] via-[#1B254B] to-[#122D38] px-6 py-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/30">
            <Landmark className="h-3.5 w-3.5" />
            Pase Cultural Docente · Alianzas Culturales
          </div>
          <span className="font-mono text-xs text-slate-300">{pass.passCode}</span>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border-2 border-amber-300/40 bg-surfaceAlt shadow-lg sm:h-16 sm:w-16">
            {safePhoto ? (
              <img
                src={safePhoto}
                alt={`Foto docente de ${pass.educatorName}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-amber-400/15 font-serif text-lg font-semibold text-amber-200">
                {initials}
              </div>
            )}
          </div>
          <div>
            <p className="font-serif text-2xl font-medium leading-snug text-slate-50">
              {pass.educatorName}
            </p>
            <p className="mt-0.5 text-sm text-slate-300">
              Docente activo acreditado ·{' '}
              <strong className="font-medium text-white">{pass.educatorSpecialty}</strong>
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-[1fr_auto] md:items-center">
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-xs text-slate-400">Credencial Stellar respaldatoria</dt>
            <dd className="font-medium text-slate-100">{pass.credentialTitle}</dd>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-400">Billetera Pollar (pública Stellar)</dt>
              <dd className="mt-0.5 font-mono text-xs text-verify-400" title={pass.stellarPublicKey}>
                {shortenStellarAddress(pass.stellarPublicKey)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Validación en puerta</dt>
              <dd className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Zero-integration · {pass.network}
              </dd>
            </div>
          </div>

          <div>
            <dt className="text-xs text-slate-400">Prueba on-chain (Hash Stellar)</dt>
            <dd className="mt-0.5 break-all font-mono text-xs text-slate-300">
              {pass.transactionHash}
            </dd>
          </div>
        </dl>

        {/* High-contrast light pad for reliable camera scanning at cultural venues */}
        <div className="flex flex-col items-center rounded-xl border border-slate-700 bg-slate-100 p-3.5">
          <QRCodeSVG
            value={pass.verificationUrl}
            size={132}
            bgColor="#F1F5F9"
            fgColor="#0B1120"
            level="M"
          />
          <span className="mt-2 text-[11px] font-semibold text-slate-800">
            Mostrar en Casa de la Cultura
          </span>
          <span className="text-[10px] text-slate-600">Escaneo público sin cuenta previa</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-surface px-6 py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyVerificationUrl()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-surfaceAlt px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-800"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-verify-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Enlace cultural copiado' : 'Copiar enlace del pase'}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-surfaceAlt px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Imprimir / Guardar PDF
          </button>
        </div>

        {onOpenPublicVerify && (
          <button
            type="button"
            onClick={onOpenPublicVerify}
            className="inline-flex items-center gap-1.5 rounded-lg bg-verify-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-verify-500"
          >
            Simular escaneo en puerta
          </button>
        )}
      </div>
    </div>
  );
}
