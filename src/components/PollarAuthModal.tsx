import { useMemo, useState, type FormEvent } from 'react';
import { Briefcase, CheckCircle2, GraduationCap, ShieldCheck, Wallet, X } from 'lucide-react';
import {
  getDeterministicPollarPublicKeyForEmail,
  isPollarLiveConfigured,
  signInWithPollar,
} from '../services/pollar';
import { getSavedPollarUserRole, savePollarUserRole } from '../services/storage';
import type { EducatorSession, UserRole } from '../types/magistrapass';

interface PollarAuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (session: EducatorSession) => void;
}

export function PollarAuthModal({ open, onClose, onAuthenticated }: PollarAuthModalProps) {
  const [fullName, setFullName] = useState('Prof. Laura Fernández');
  const [email, setEmail] = useState('laura.fernandez@docente.edu.ar');
  const [institution, setInstitution] = useState('Instituto Superior de Formación Docente');
  const [specialty, setSpecialty] = useState('Didáctica y Tecnología Educativa');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const existingRole = useMemo(() => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed.includes('@')) return null;
    const key = getDeterministicPollarPublicKeyForEmail(trimmed);
    return getSavedPollarUserRole(key);
  }, [email, open]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent, provider: 'pollar-google' | 'pollar-email') {
    e.preventDefault();
    setError(null);

    const effectiveRole = existingRole ?? selectedRole;
    if (!effectiveRole) {
      setError('Al darte de alta por primera vez, elegí si sos Organizador o Asistente.');
      return;
    }

    setLoading(true);
    try {
      const session = await signInWithPollar({
        fullName,
        email,
        institution,
        specialty,
        provider,
        role: effectiveRole,
      });
      if (!existingRole) {
        savePollarUserRole(session.stellarPublicKey, effectiveRole);
      }
      onAuthenticated(session);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión con Pollar.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pollar-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-surface p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-2.5 py-1 text-xs font-medium text-blue-300 ring-1 ring-blue-400/25">
              <Wallet className="h-3.5 w-3.5" />
              Acceso Docente vía Pollar
            </div>
            <h2 id="pollar-modal-title" className="mt-2 text-xl font-semibold text-slate-100">
              Ingresá sin frases semilla
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Pollar crea y custodia tu billetera Stellar automáticamente. Plataforma exclusiva para
              docentes activos.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            aria-label="Cerrar ventana"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={(e) => handleSubmit(e, 'pollar-email')} className="mt-5 space-y-3.5">
          <div>
            <label htmlFor="educator-name" className="block text-xs font-medium text-slate-300">
              Nombre y apellido docente
            </label>
            <input
              id="educator-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-canvas px-3 py-2 text-sm text-slate-100 focus:border-cobalt-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          <div>
            <label htmlFor="educator-email" className="block text-xs font-medium text-slate-300">
              Correo electrónico profesional
            </label>
            <input
              id="educator-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-canvas px-3 py-2 text-sm text-slate-100 focus:border-cobalt-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="educator-specialty" className="block text-xs font-medium text-slate-300">
                Área o materia
              </label>
              <input
                id="educator-specialty"
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-canvas px-3 py-2 text-sm text-slate-100 focus:border-cobalt-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>
            <div>
              <label htmlFor="educator-inst" className="block text-xs font-medium text-slate-300">
                Institución (opcional)
              </label>
              <input
                id="educator-inst"
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-canvas px-3 py-2 text-sm text-slate-100 focus:border-cobalt-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>
          </div>

          {/* First-time Pollar sign-up role selector (asked once per account) */}
          {existingRole ? (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-verify-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Cuenta ya registrada en Pollar
              </span>
              <span className="rounded-full bg-surface px-2.5 py-0.5 font-semibold capitalize text-slate-100 ring-1 ring-slate-700">
                {existingRole}
              </span>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">
                  Elegí tu perfil (solo la primera vez)
                </span>
                <span className="text-[11px] text-blue-300">Obligatorio</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Elegir perfil inicial">
                {(
                  [
                    {
                      id: 'asistente',
                      title: 'Asistente',
                      subtitle: 'Cursar y recibir credencial',
                      icon: GraduationCap,
                    },
                    {
                      id: 'organizador',
                      title: 'Organizador',
                      subtitle: 'Gestionar y validar QR',
                      icon: Briefcase,
                    },
                  ] as const
                ).map(({ id, title, subtitle, icon: Icon }) => {
                  const active = selectedRole === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setSelectedRole(id);
                        setError(null);
                      }}
                      className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                        active
                          ? 'border-cobalt-500 bg-blue-500/15 ring-2 ring-blue-500/30'
                          : 'border-slate-800 bg-canvas/70 hover:border-slate-700 hover:bg-surfaceAlt/60'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                          active ? 'bg-cobalt-600 text-white' : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold text-slate-100">{title}</span>
                        <span className="block text-[11px] leading-snug text-slate-400">
                          {subtitle}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-2 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-cobalt-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cobalt-500 disabled:opacity-60"
            >
              {loading ? 'Conectando billetera Pollar…' : 'Continuar con Correo vía Pollar'}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={(e) => handleSubmit(e, 'pollar-google')}
              className="w-full rounded-lg border border-slate-700 bg-surfaceAlt px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:bg-slate-800 disabled:opacity-60"
            >
              Ingresar con Google (Pollar Embedded Wallet)
            </button>
          </div>
        </form>

        <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-800 bg-canvas/80 p-3 text-xs text-slate-400">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-verify-400" />
          <span>
            {isPollarLiveConfigured()
              ? 'Modo Pollar conectado con Publishable Key. Nunca se almacenan claves privadas.'
              : 'Modo Testnet Demo activo: genera una dirección pública Stellar determinística sin exponer claves privadas ni guardar datos de alumnos.'}
          </span>
        </div>
      </div>
    </div>
  );
}
