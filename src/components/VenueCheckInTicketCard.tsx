import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  Printer,
  QrCode,
  ShieldAlert,
  Ticket,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { shortenStellarAddress } from '../services/pollar';
import type { InPersonCheckInTicket } from '../types/magistrapass';

interface VenueCheckInTicketCardProps {
  ticket: InPersonCheckInTicket;
  onSimulateReceptionScan?: (ticket: InPersonCheckInTicket) => void;
}

export function VenueCheckInTicketCard({
  ticket,
  onSimulateReceptionScan,
}: VenueCheckInTicketCardProps) {
  const [copied, setCopied] = useState(false);
  const isUsed = ticket.status === 'used';

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText(ticket.checkInUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className={`overflow-hidden rounded-2xl border shadow-xl shadow-black/25 ${
        isUsed
          ? 'border-slate-700/80 bg-surfaceAlt/70'
          : 'border-amber-400/35 bg-surfaceAlt'
      }`}
    >
      <div className="border-b border-slate-700/80 bg-gradient-to-r from-[#1A2138] via-[#1C2541] to-[#172A3A] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/30">
            <Ticket className="h-3.5 w-3.5" />
            Entrada Presencial · QR de uso único
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              isUsed
                ? 'bg-slate-800 text-slate-300 ring-1 ring-slate-600'
                : 'bg-emerald-500/15 text-verify-400 ring-1 ring-emerald-400/30'
            }`}
          >
            {isUsed ? (
              <>
                <ShieldAlert className="h-3.5 w-3.5 text-amber-300" />
                Ya utilizado en recepción
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Válido · 1 solo uso
              </>
            )}
          </span>
        </div>

        <h2 className="mt-3 font-serif text-xl font-medium text-slate-50">
          {ticket.courseTitle}
        </h2>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-300">
          <MapPin className="h-3.5 w-3.5 text-amber-300" />
          {ticket.venueLabel}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-[1fr_auto] md:items-center">
        <dl className="space-y-2.5 text-xs">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <dt className="text-slate-400">Docente titular</dt>
              <dd className="mt-0.5 text-sm font-semibold text-slate-100">{ticket.educatorName}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Código de entrada</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold text-amber-200">
                {ticket.ticketId}
              </dd>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <dt className="text-slate-400">Recibo de pago Pollar</dt>
              <dd className="mt-0.5 font-mono text-slate-200">{ticket.receiptId}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Billetera vinculada</dt>
              <dd className="mt-0.5 font-mono text-verify-400">
                {shortenStellarAddress(ticket.stellarPublicKey)}
              </dd>
            </div>
          </div>

          {isUsed && ticket.usedAt ? (
            <p className="rounded-lg border border-amber-400/25 bg-amber-400/10 px-3 py-2 text-amber-200">
              Ingreso registrado en recepción el{' '}
              <strong>{new Date(ticket.usedAt).toLocaleString('es-AR')}</strong>. Este código ya no
              puede volver a utilizarse.
            </p>
          ) : (
            <p className="text-slate-400">
              Mostrá este código QR en la recepción al llegar. Al escanearlo, se registra tu ingreso
              y el código queda invalidado automáticamente.
            </p>
          )}
        </dl>

        {/* High-contrast QR pad for reception scanning */}
        <div className="relative flex flex-col items-center rounded-xl border border-slate-700 bg-slate-100 p-3.5">
          <div className={isUsed ? 'opacity-25 blur-[1px]' : ''}>
            <QRCodeSVG
              value={ticket.checkInUrl}
              size={128}
              bgColor="#F1F5F9"
              fgColor="#0B1120"
              level="M"
            />
          </div>
          {isUsed && (
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-slate-900/55 px-2 text-center">
              <CheckCircle2 className="h-7 w-7 text-verify-400" />
              <span className="mt-1 text-[11px] font-bold uppercase tracking-wide text-white">
                Ingreso registrado
              </span>
            </div>
          )}
          <span className="mt-2 text-[11px] font-semibold text-slate-800">
            {isUsed ? 'QR invalidado' : 'Mostrar en recepción'}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-surface px-5 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyUrl()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-surfaceAlt px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-800"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-verify-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Enlace copiado' : 'Copiar enlace QR'}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-surfaceAlt px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Imprimir
          </button>
        </div>

        {onSimulateReceptionScan && (
          <button
            type="button"
            onClick={() => onSimulateReceptionScan(ticket)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cobalt-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-cobalt-500"
          >
            <QrCode className="h-3.5 w-3.5" />
            {isUsed ? 'Ver estado en recepción' : 'Simular escaneo en recepción'}
          </button>
        )}
      </div>
    </div>
  );
}
