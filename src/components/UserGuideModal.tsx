import { useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { AppRoute } from '../types/magistrapass';

interface UserGuideModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
}

type HelpTab = 'topics' | 'steps';

interface HelpTopic {
  id: string;
  category: 'Acceso y Cuentas' | 'Pagos y Cursos' | 'Credencial y QR' | 'Herramientas y Privacidad';
  question: string;
  summary: string;
  details: string[];
  actionLabel?: string;
  targetRoute?: AppRoute;
}

const DIFFICULT_TOPICS: HelpTopic[] = [
  {
    id: 'pollar-no-keys',
    category: 'Acceso y Cuentas',
    question: '¿Qué es Pollar y por qué no tengo que anotar claves secretas?',
    summary:
      'Pollar es la puerta de entrada segura de MagistraPass: te permite ingresar con tu correo o Google sin lidiar con contraseñas técnicas ni frases semilla.',
    details: [
      'Al entrar con tu correo o Google, Pollar gestiona tu billetera digital de forma automática y segura.',
      'MagistraPass nunca te pide ni guarda claves privadas ni frases semilla en el navegador ni en la base de datos.',
      'Si cambiás de computadora o celular, volvés a entrar con tu correo y seguís donde dejaste.',
    ],
  },
  {
    id: 'pollar-vs-freighter',
    category: 'Acceso y Cuentas',
    question: '¿Cuál es la diferencia entre "Ingresar" (Pollar) y "Conectar wallet" (Freighter)?',
    summary:
      'Para la mayoría de los docentes alcanza con "Ingresar" usando correo o Google. "Conectar wallet" es opcional solo para quienes ya usan la extensión Freighter.',
    details: [
      'Con Pollar hacés todo el recorrido (cursos, pago, credencial y Toolkit) sin instalar nada extra.',
      'El botón "Conectar wallet" sirve únicamente si querés visualizar tu dirección pública y saldo de prueba desde la extensión Freighter.',
    ],
  },
  {
    id: 'roles-asistente-organizador',
    category: 'Acceso y Cuentas',
    question: '¿Qué perfil debo elegir la primera vez: Asistente u Organizador?',
    summary:
      'Elegí "Asistente" si venís a cursar y certificarte; elegí "Organizador" si además coordinás grupos docentes o validás entradas en recepción.',
    details: [
      'Asistente: acceso completo a Catálogo, Mi Curso, Credencial, Toolkit y Pase Cultural.',
      'Organizador: suma la pestaña "Organizador" para crear cohortes, compartir enlaces verificables y controlar tickets QR en puerta.',
      'Tu elección queda guardada automáticamente para tus próximos ingresos.',
    ],
  },
  {
    id: 'ars-usdc-bna',
    category: 'Pagos y Cursos',
    question: '¿Cómo funcionan los precios en Pesos (ARS) y la referencia en USDC (BNA)?',
    summary:
      'Todos los cursos muestran su valor claro en Pesos Argentinos (ARS) y su equivalente actualizado según la cotización oficial del Banco de la Nación Argentina (BNA).',
    details: [
      'No tenés que hacer cuentas manuales: la plataforma actualiza automáticamente la referencia BNA Oficial Venta.',
      'Podés ver el detalle de módulos y materiales tocando "Ver qué incluye" antes de inscribirte.',
    ],
    actionLabel: 'Ver Catálogo',
    targetRoute: 'marketplace',
  },
  {
    id: 'presencial-virtual-qr',
    category: 'Pagos y Cursos',
    question: '¿Qué diferencia hay entre Cursos Presenciales y Virtuales (Ticket QR de uso único)?',
    summary:
      'Los cursos virtuales se hacen 100% online a tu ritmo; los presenciales incluyen sede y generan un Ticket QR de un solo uso para recepción.',
    details: [
      'El Ticket QR presencial se puede mostrar desde el celular o imprimir.',
      'Cuando recepción escanea tu entrada, queda registrada tu asistencia y ese QR se invalida automáticamente para evitar duplicados.',
    ],
    actionLabel: 'Ir a Mi Curso',
    targetRoute: 'course',
  },
  {
    id: 'stellar-blockchain-qr',
    category: 'Credencial y QR',
    question: '¿Qué significa que mi credencial esté en Stellar y cómo la verifica una escuela?',
    summary:
      'En lugar de un PDF suelto que se pierde si se rompe tu equipo, tu certificado queda respaldado en una red pública (Stellar) imposible de adulterar.',
    details: [
      'Recibís un código QR y un enlace público listo para sumar a tu CV o enviar por correo.',
      'Cualquier escuela o institución escanea tu QR o pega tu código en "Verificar" y confirma en 5 segundos que es auténtico, sin registrarse ni pagar nada.',
    ],
    actionLabel: 'Ir a Verificar',
    targetRoute: 'verify',
  },
  {
    id: 'ciclo-de-vida-credencial',
    category: 'Credencial y QR',
    question: '¿Qué significan renovar, anular, reactivar o atestar una credencial?',
    summary:
      'Son acciones de respaldo oficial para mantener tus certificados siempre actualizados y confiables a lo largo de tu carrera.',
    details: [
      'Renovar: actualiza la vigencia de tu pase manteniendo intacto tu historial.',
      'Anular (revocar) / Reactivar: si hubo un error, la credencial puede marcarse como anulada y solo la autoridad emisora puede rehabilitarla.',
      'Sello oficial (atestación): respaldo adicional de la institución confirmando que completaste el curso, sin exponer datos privados.',
    ],
    actionLabel: 'Ir a Credencial',
    targetRoute: 'credential',
  },
  {
    id: 'toolkit-y-pase-cultural',
    category: 'Herramientas y Privacidad',
    question: '¿Cómo se desbloquean el Toolkit Docente y el Pase Cultural?',
    summary:
      'Se habilitan solos en el mismo instante en que emitís tu credencial, usando la misma cuenta con la que te inscribiste.',
    details: [
      'Toolkit Docente: rúbrica analítica, plantilla de secuencia didáctica de 80 minutos y guías de prompts de IA listos para copiar con un clic.',
      'Pase Cultural Docente: credencial QR para validar tu condición docente en espacios culturales aliados como Casa de la Cultura, sin integraciones previas.',
    ],
    actionLabel: 'Ir al Toolkit',
    targetRoute: 'toolkit',
  },
  {
    id: 'foto-y-privacidad',
    category: 'Herramientas y Privacidad',
    question: '¿Es obligatorio subir foto? ¿Cómo cuidan mi privacidad?',
    summary:
      'La foto retrato es 100% opcional (JPG, PNG o WebP) y se recorta automáticamente para verse prolija en tu credencial y Pase Cultural.',
    details: [
      'MagistraPass está diseñada exclusivamente para docentes activos y nunca almacena claves privadas.',
      'Tus notas personales dentro de cada módulo son solo para tu planificación.',
    ],
  },
  {
    id: 'graficos-y-asistente-ia',
    category: 'Herramientas y Privacidad',
    question: '¿Para qué sirven los gráficos de cada pantalla y el botón Asistente IA?',
    summary:
      'Los gráficos arriba de cada sección resumen tu avance de un vistazo, y el Asistente IA te responde dudas puntuales según la pantalla donde estés.',
    details: [
      'Los círculos, mapas de pasos y barras se actualizan solos a medida que completás módulos o emitís tu credencial.',
      'Si te trabás en cualquier momento, tocá el botón "Asistente IA" abajo a la derecha y preguntale en lenguaje cotidiano.',
    ],
  },
];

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
  const [activeTab, setActiveTab] = useState<HelpTab>('topics');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(DIFFICULT_TOPICS[0].id);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DIFFICULT_TOPICS;
    return DIFFICULT_TOPICS.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.details.some((d) => d.toLowerCase().includes(q))
    );
  }, [query]);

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
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#1E2E5C] bg-surface shadow-2xl shadow-black/50">
        {/* Header */}
        <div className="border-b border-[#1E2E5C] bg-gradient-to-r from-[#0F1B3D] to-surface px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-brandCyan-400/15 px-2.5 py-1 text-xs font-semibold text-brandCyan-300 ring-1 ring-brandCyan-400/30">
                <HelpCircle className="h-3.5 w-3.5 text-brandGold-400" />
                Centro de Ayuda · Lenguaje simple
              </div>
              <h2 id="user-guide-title" className="mt-2 font-serif text-xl font-medium text-ink sm:text-2xl">
                Todo lo que puede generar dudas, explicado fácil
              </h2>
              <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                Sin palabras técnicas ni rodeos. Buscá tu duda o seguí la guía paso a paso.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-surfaceAlt hover:text-ink"
              aria-label="Cerrar centro de ayuda"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('topics')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'topics'
                  ? 'bg-brandCyan-400/15 text-brandCyan-300 ring-1 ring-brandCyan-400/35'
                  : 'bg-canvas/70 text-slate-300 hover:bg-surfaceAlt hover:text-ink'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-brandGold-400" />
              Temas difíciles explicados fácil ({DIFFICULT_TOPICS.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('steps')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'steps'
                  ? 'bg-brandCyan-400/15 text-brandCyan-300 ring-1 ring-brandCyan-400/35'
                  : 'bg-canvas/70 text-slate-300 hover:bg-surfaceAlt hover:text-ink'
              }`}
            >
              <BookOpenCheck className="h-3.5 w-3.5" />
              Guía paso a paso (6 pasos)
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-3 overflow-y-auto px-6 py-5">
          {activeTab === 'topics' ? (
            <>
              {/* Search bar */}
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscá un tema: Pollar, QR, precios, Stellar, foto, Toolkit..."
                  aria-label="Buscar tema de ayuda"
                  className="w-full rounded-xl border border-[#1E2E5C] bg-canvas py-2.5 pl-9 pr-3 text-xs text-ink placeholder:text-slate-500 focus:border-brandCyan-400/60 focus:outline-none sm:text-sm"
                />
              </div>

              {filteredTopics.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#1E2E5C] bg-canvas/70 p-6 text-center text-xs text-slate-400">
                  No encontramos coincidencias para "{query}". Probá con otra palabra (por ejemplo:
                  Pollar, QR, curso, credencial o Toolkit) o consultale al Asistente IA.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredTopics.map((topic) => {
                    const isOpen = expandedId === topic.id;
                    return (
                      <div
                        key={topic.id}
                        className="overflow-hidden rounded-xl border border-[#1E2E5C] bg-surfaceAlt/50 transition"
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedId(isOpen ? null : topic.id)}
                          aria-expanded={isOpen}
                          className="flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left hover:bg-surfaceAlt/80"
                        >
                          <div>
                            <span className="inline-block rounded-md bg-brandGold-400/15 px-2 py-0.5 text-[10px] font-semibold text-brandGold-300">
                              {topic.category}
                            </span>
                            <h3 className="mt-1.5 text-sm font-semibold text-ink">
                              {topic.question}
                            </h3>
                          </div>
                          {isOpen ? (
                            <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-brandCyan-300" />
                          ) : (
                            <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                          )}
                        </button>

                        {isOpen && (
                          <div className="border-t border-[#1E2E5C]/80 bg-canvas/60 px-4 py-3.5 text-xs leading-relaxed text-slate-300">
                            <p className="font-medium text-ink">{topic.summary}</p>
                            <ul className="mt-2.5 space-y-1.5">
                              {topic.details.map((line) => (
                                <li key={line} className="flex items-start gap-2">
                                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-verify-400" />
                                  <span>{line}</span>
                                </li>
                              ))}
                            </ul>

                            {topic.actionLabel && topic.targetRoute && (
                              <div className="mt-3">
                                <button
                                  type="button"
                                  onClick={() => handleJump(topic.targetRoute!)}
                                  className="rounded-lg border border-brandCyan-400/35 bg-brandCyan-400/10 px-3 py-1.5 text-xs font-semibold text-brandCyan-300 transition hover:bg-brandCyan-400/20"
                                >
                                  {topic.actionLabel}
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-3">
              {GUIDE_STEPS.map((step) => (
                <div
                  key={step.number}
                  className="rounded-xl border border-[#1E2E5C] bg-surfaceAlt/50 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brandCyan-400/15 text-xs font-bold text-brandCyan-300 ring-1 ring-brandCyan-400/30">
                        {step.number}
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold text-ink">{step.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">
                          {step.description}
                        </p>
                      </div>
                    </div>

                    {step.actionLabel && step.targetRoute && (
                      <button
                        type="button"
                        onClick={() => handleJump(step.targetRoute!)}
                        className="shrink-0 rounded-lg border border-[#1E2E5C] bg-canvas px-2.5 py-1 text-xs font-semibold text-brandCyan-300 transition hover:border-brandCyan-400/40 hover:bg-surfaceAlt"
                      >
                        {step.actionLabel}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E2E5C] bg-canvas/80 px-6 py-3.5">
          <p className="text-xs text-slate-400">
            ¿Seguís con dudas? Tocá <strong className="text-brandCyan-300">Asistente IA</strong>{' '}
            abajo a la derecha.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gradient-to-r from-cobalt-600 to-brandCyan-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-cobalt-600/25 transition hover:from-cobalt-500 hover:to-brandCyan-400"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
