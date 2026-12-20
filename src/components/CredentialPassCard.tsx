import { useRef, useState, type ChangeEvent } from 'react';
import { Camera, Check, Copy, ExternalLink, ShieldCheck, Trash2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  getEducatorInitials,
  isSafeEducatorPhotoDataUrl,
  processEducatorPhotoFile,
} from '../services/educatorPhoto';
import { shortenStellarAddress } from '../services/pollar';
import type { StellarCredential } from '../types/magistrapass';

interface CredentialPassCardProps {
  credential: StellarCredential;
  onOpenPublicVerify?: () => void;
  onPhotoChange?: (nextPhotoUrl: string | null) => void;
}

export function CredentialPassCard({
  credential,
  onOpenPublicVerify,
  onPhotoChange,
}: CredentialPassCardProps) {
  const [copied, setCopied] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const safePhoto = isSafeEducatorPhotoDataUrl(credential.educatorPhotoUrl)
    ? credential.educatorPhotoUrl
    : null;
  const initials = getEducatorInitials(credential.educatorName);

  async function handlePhotoSelected(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onPhotoChange) return;

    setPhotoError(null);
    setUploadingPhoto(true);
    try {
      const processed = await processEducatorPhotoFile(file);
      onPhotoChange(processed);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'No se pudo cargar la foto.');
    } finally {
      setUploadingPhoto(false);
    }
  }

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
    <div className="overflow-hidden rounded-2xl border border-[#24376B]/90 bg-surfaceAlt shadow-xl shadow-black/40">
      <div className="border-b border-[#1E2E5C] bg-gradient-to-br from-[#0E1A3D] via-[#132454] to-[#1A2B52] px-6 py-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-brandCyan-400/15 px-3 py-1 text-xs font-medium text-brandCyan-300 ring-1 ring-brandCyan-400/30">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verificada on-chain · {credential.network}
            {credential.ledger ? ` · Ledger #${credential.ledger}` : ''}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-brandGold-300">
              {credential.verificationCode}
            </span>
            <img
              src="/logo.jpeg"
              alt="MagistraPass"
              className="h-7 w-7 rounded-lg object-cover ring-1 ring-brandGold-400/35"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <div className="relative shrink-0">
            <div className="h-16 w-16 overflow-hidden rounded-2xl border-2 border-blue-400/35 bg-surfaceAlt shadow-lg sm:h-20 sm:w-20">
              {safePhoto ? (
                <img
                  src={safePhoto}
                  alt={`Foto docente de ${credential.educatorName}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-blue-500/15 font-serif text-xl font-semibold text-blue-200">
                  {initials}
                </div>
              )}
            </div>

            {onPhotoChange && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handlePhotoSelected(e)}
                  className="hidden"
                  aria-label="Cargar foto docente en la credencial"
                />
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  title={safePhoto ? 'Cambiar foto docente' : 'Subir foto docente'}
                  aria-label={safePhoto ? 'Cambiar foto docente' : 'Subir foto docente'}
                  className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full border border-slate-700 bg-cobalt-600 text-white shadow-md transition hover:bg-cobalt-500 disabled:opacity-60"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="font-serif text-2xl font-medium leading-snug text-slate-50">
              {credential.credentialTitle}
            </p>
            <p className="mt-1 text-sm text-slate-300">
              Otorgada a <strong className="font-semibold text-white">{credential.educatorName}</strong> ·{' '}
              {credential.educatorSpecialty}
            </p>

            {onPhotoChange && (
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-300 hover:text-blue-200 hover:underline disabled:opacity-60"
                >
                  <Camera className="h-3.5 w-3.5" />
                  {uploadingPhoto
                    ? 'Procesando foto…'
                    : safePhoto
                      ? 'Cambiar foto'
                      : 'Agregar tu foto'}
                </button>
                {safePhoto && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoError(null);
                      onPhotoChange(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-3 w-3" />
                    Quitar
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {photoError && (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-red-500/30 bg-red-500/15 px-3 py-2 text-xs text-red-200"
          >
            {photoError}
          </p>
        )}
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
