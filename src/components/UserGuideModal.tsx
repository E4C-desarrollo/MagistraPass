import { useEffect } from 'react';
import { BookOpenCheck, CheckCircle2, HelpCircle, X } from 'lucide-react';
import type { AppRoute } from '../types/magistrapass';

interface UserGuideModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
}

const GUIDE_STEPS: Array<{
  number: string;
  title: string;
  description: string;
  actionLabel?: string;
  targetRoute?: AppRoute;
}> = [
  {
    number: '1',
    title: 'Ingresá con tu correo o Google (sin claves raras)',
    description:
      'Tocá "Ingresar" arriba a la derecha y entrá con tu correo o Google. Tu cuenta digital segura se crea sola, sin contraseñas difíciles ni configuraciones técnicas.',
  },
  {
    number: '2',
    title: 'Elegí y empezá tu curso práctico',
    description:
      'En "Catálogo", tocá "Ver qué incluye" en el curso que te interese y luego "Empezar curso" para habilitar tus módulos al instante.',
    actionLabel: 'Ir al Catálogo',
    targetRoute: 'marketplace',
  },
  {
    number: '3',
    title: 'Cursá a tu ritmo y guardá tus notas',
    description:
      'En "Mi Curso", leé cada módulo, escribí tu borrador de planificación (solo visible para vos) y tocá "Marcar como completado" al terminar cada uno.',
    actionLabel: 'Ir a Mi Curso',
    targetRoute: 'course',
  },
  {
    number: '4',
    title: 'Reclamá tu Credencial Verificable + QR',
    description:
      'Al completar los módulos, entrá a "Credencial" y tocá el botón para emitir tu certificado digital con código QR. No se pierde nunca, aunque cambies de computadora.',
    actionLabel: 'Ir a Credencial',
    targetRoute: 'credential',
  },
  {
    number: '5',
    title: 'Copiá tu Toolkit Docente desbloqueado',
    description:
      'Apenas emitís tu credencial, se abre "Toolkit" con rúbrica analítica, plantilla de clase de 80 minutos y guías de IA listas para copiar con un clic.',
    actionLabel: 'Ir al Toolkit',
    targetRoute: 'toolkit',
  },
  {
    number: '6',
    title: 'Verificación pública en 5 segundos',
    description:
      'Cualquier institución puede escanear tu QR, abrir tu enlace o pegar el código en "Verificar" para confirmar que tu formación es real, sin registrarse ni pagar nada.',
    actionLabel: 'Ir a Verificar',
    targetRoute: 'verify',
  },
];

export function UserGuideModal({ open, onClose, onNavigate }: UserGuideModalProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function handleJump(route: AppRoute) {
    onNavigate(route);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-guide-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-2.5 py-1 text-xs font-medium text-blue-300 ring-1 ring-blue-400/25">
              <BookOpenCheck className="h-3.5 w-3.5" />
              Guía rápida para docentes
            </div>
            <h2 id="user-guide-title" className="mt-2 text-xl font-semibold text-slate-50">
              ¿Cómo usar MagistraPass paso a paso?
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              No necesitás saber de blockchain ni cripto. Seguí estos 6 pasos simples.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            aria-label="Cerrar guía"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-6 py-5">
          {GUIDE_STEPS.map((step) => (
            <div
              key={step.number}
              className="rounded-xl border border-slate-800 bg-surfaceAlt/60 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-500/15 text-xs font-bold text-blue-300 ring-1 ring-blue-400/25">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">{step.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {step.description}
                    </p>
                  </div>
                </div>

                {step.actionLabel && step.targetRoute && (
                  <button
                    type="button"
                    onClick={() => handleJump(step.targetRoute!)}
                    className="shrink-0 rounded-lg border border-slate-700 bg-canvas px-2.5 py-1 text-xs font-semibold text-blue-300 hover:bg-slate-800"
                  >
                    {step.actionLabel}
                  </button>
                )}
              </div>
            </div>
          ))}

          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs text-slate-200">
            <p className="flex items-center gap-1.5 font-semibold text-verify-400">
              <HelpCircle className="h-4 w-4" />
              Preguntas frecuentes
            </p>
            <ul className="mt-2 space-y-1.5 text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-verify-400" />
                <span>
                  <strong className="text-slate-100">¿Y si cambio de computadora?</strong> Tu
                  credencial no es un PDF suelto: queda respaldada en la red Stellar y sigue
                  accesible desde tu cuenta Pollar o tu enlace QR.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-verify-400" />
                <span>
                  <strong className="text-slate-100">¿Se guardan datos de alumnos?</strong> Nunca.
                  MagistraPass es exclusivamente para docentes activos mayores de 18 años (+18).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-verify-400" />
                <span>
                  <strong className="text-slate-100">¿Tenés una duda puntual?</strong> Tocá el botón{' '}
                  <em>Asistente IA</em> abajo a la derecha: sabe en qué pantalla estás y te guía en
                  el momento.
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex items-center justify-end border-t border-slate-800 bg-canvas/60 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-cobalt-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-500"
          >
            Entendido, empezar
          </button>
        </div>
      </div>
    </div>
  );
}
