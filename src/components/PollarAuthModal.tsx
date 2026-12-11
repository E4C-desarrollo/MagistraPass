import { useState, type FormEvent } from 'react';
import { ShieldCheck, Wallet, X } from 'lucide-react';
import { isPollarLiveConfigured, signInWithPollar } from '../services/pollar';
import type { EducatorSession } from '../types/magistrapass';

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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: FormEvent, provider: 'pollar-google' | 'pollar-email') {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session = await signInWithPollar({
        fullName,
        email,
        institution,
        specialty,
        provider,
      });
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pollar-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-cobalt-700">
              <Wallet className="h-3.5 w-3.5" />
              Acceso Docente vía Pollar
            </div>
            <h2 id="pollar-modal-title" className="mt-2 text-xl font-semibold text-ink">
              Ingresá sin frases semilla
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Pollar crea y custodia tu billetera Stellar automáticamente. Plataforma exclusiva para
              docentes activos.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Cerrar ventana"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={(e) => handleSubmit(e, 'pollar-email')} className="mt-5 space-y-3.5">
          <div>
            <label htmlFor="educator-name" className="block text-xs font-medium text-slate-700">
              Nombre y apellido docente
            </label>
            <input
              id="educator-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink focus:border-cobalt-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label htmlFor="educator-email" className="block text-xs font-medium text-slate-700">
              Correo electrónico profesional
            </label>
            <input
              id="educator-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink focus:border-cobalt-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="educator-specialty" className="block text-xs font-medium text-slate-700">
                Área o materia
              </label>
              <input
                id="educator-specialty"
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink focus:border-cobalt-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label htmlFor="educator-inst" className="block text-xs font-medium text-slate-700">
                Institución (opcional)
              </label>
              <input
                id="educator-inst"
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink focus:border-cobalt-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-2 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-cobalt-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cobalt-700 disabled:opacity-60"
            >
              {loading ? 'Conectando billetera Pollar…' : 'Continuar con Correo vía Pollar'}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={(e) => handleSubmit(e, 'pollar-google')}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-ink transition hover:bg-slate-50 disabled:opacity-60"
            >
              Ingresar con Google (Pollar Embedded Wallet)
            </button>
          </div>
        </form>

        <div className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-verify-600" />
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
