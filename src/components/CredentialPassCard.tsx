import { useState } from 'react';
import { Check, Copy, ExternalLink, ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { shortenStellarAddress } from '../services/pollar';
import type { StellarCredential } from '../types/magistrapass';

interface CredentialPassCardProps {
  credential: StellarCredential;
  onOpenPublicVerify?: () => void;
}

export function CredentialPassCard({ credential, onOpenPublicVerify }: CredentialPassCardProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(credential.verificationUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-700/80 bg-surfaceAlt shadow-xl shadow-black/30">
      <div className="border-b border-slate-700/80 bg-gradient-to-br from-[#0F1B35] to-[#162749] px-6 py-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-400/30">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verificada on-chain · {credential.network}
            {credential.ledger ? ` · Ledger #${credential.ledger}` : ''}
          </div>
          <span className="font-mono text-xs text-slate-300">{credential.verificationCode}</span>
        </div>

        <p className="mt-4 font-serif text-2xl font-medium leading-snug text-slate-50">
          {credential.credentialTitle}
        </p>
        <p className="mt-1 text-sm text-slate-300">
          Otorgada a <strong className="font-semibold text-white">{credential.educatorName}</strong> ·{' '}
          {credential.educatorSpecialty}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-[1fr_auto] md:items-center">
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-xs text-slate-400">Programa acreditado</dt>
            <dd className="font-medium text-slate-100">{credential.courseTitle}</dd>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-400">Billetera Pollar (Stellar pública)</dt>
              <dd className="mt-0.5 font-mono text-xs text-verify-400" title={credential.stellarPublicKey}>
                {shortenStellarAddress(credential.stellarPublicKey)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Fecha de emisión</dt>
              <dd className="mt-0.5 text-xs font-medium text-slate-200">
                {new Date(credential.issuedAt).toLocaleDateString('es-AR', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}
              </dd>
            </div>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Hash de transacción Stellar (en vivo)</dt>
            <dd className="mt-0.5 break-all font-mono text-xs text-slate-300">
              {credential.transactionHash}
            </dd>
          </div>
        </dl>

        {/* High-contrast light pad strictly for reliable camera QR scanning */}
        <div className="flex flex-col items-center rounded-xl border border-slate-700 bg-slate-100 p-3.5">
          <QRCodeSVG
            value={credential.verificationUrl}
            size={124}
            bgColor="#F1F5F9"
            fgColor="#0B1120"
            level="M"
          />
          <span className="mt-2 text-[11px] font-medium text-slate-700">
            QR de verificación pública
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-surface px-6 py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-surfaceAlt px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-800"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-verify-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Enlace copiado' : 'Copiar enlace verificable'}
          </button>

          {onOpenPublicVerify && (
            <button
              type="button"
              onClick={onOpenPublicVerify}
              className="inline-flex items-center gap-1.5 rounded-lg bg-verify-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-verify-500"
            >
              Verificar en vivo (Horizon)
            </button>
          )}
        </div>

        <a
          href={credential.explorerUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300 hover:underline"
        >
          Ver en Stellar Expert
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
