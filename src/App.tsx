import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  LogOut,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Unlock,
  Wallet,
} from 'lucide-react';
import { AIAssistantPanel } from './components/AIAssistantPanel';
import { CredentialPassCard } from './components/CredentialPassCard';
import { PollarAuthModal } from './components/PollarAuthModal';
import { CLASSROOM_TOOLKIT_RESOURCES, FEATURED_COURSES } from './data/catalog';
import { executePollarCheckout, shortenStellarAddress } from './services/pollar';
import { issueStellarCredential } from './services/stellar';
import type {
  AIWorkflowContext,
  AppRoute,
  CheckoutReceipt,
  EducatorSession,
  StellarCredential,
} from './types/magistrapass';

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('verify=')) {
      return 'verify';
    }
    return 'marketplace';
  });

  const [session, setSession] = useState<EducatorSession | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [selectedCourseId, setSelectedCourseId] = useState<string>(FEATURED_COURSES[0].id);
  const [receipt, setReceipt] = useState<CheckoutReceipt | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  const [completedModuleIds, setCompletedModuleIds] = useState<string[]>([]);
  const [moduleNotes, setModuleNotes] = useState<Record<string, string>>({});

  const [credential, setCredential] = useState<StellarCredential | null>(null);
  const [issuingCredential, setIssuingCredential] = useState(false);
  const [copiedToolkitId, setCopiedToolkitId] = useState<string | null>(null);

  const activeCourse = useMemo(
    () => FEATURED_COURSES.find((c) => c.id === selectedCourseId) ?? FEATURED_COURSES[0],
    [selectedCourseId]
  );

  const coursePurchased = receipt?.courseId === activeCourse.id;
  const completedCount = activeCourse.modules.filter((m) =>
    completedModuleIds.includes(m.id)
  ).length;
  const allModulesCompleted =
    coursePurchased && completedCount === activeCourse.modules.length;
  const toolkitUnlocked = Boolean(credential && credential.courseId === activeCourse.id);

  const aiContext: AIWorkflowContext = {
    route,
    educatorConnected: Boolean(session),
    educatorName: session?.fullName ?? null,
    stellarPublicKey: session?.stellarPublicKey ?? null,
    activeCourseTitle: activeCourse.title,
    coursePurchased,
    completedModulesCount: completedCount,
    totalModulesCount: activeCourse.modules.length,
    credentialIssued: Boolean(credential),
    toolkitUnlocked,
  };

  async function handleCheckout(courseId: string) {
    const course = FEATURED_COURSES.find((c) => c.id === courseId);
    if (!course) return;
    setSelectedCourseId(course.id);

    if (!session) {
      setAuthModalOpen(true);
      return;
    }

    setCheckingOut(true);
    try {
      const nextReceipt = await executePollarCheckout({
        session,
        courseId: course.id,
        amountUsdc: course.priceUsdcStellar,
      });
      setReceipt(nextReceipt);
      setCompletedModuleIds([]);
      setCredential(null);
      setRoute('course');
    } finally {
      setCheckingOut(false);
    }
  }

  function toggleModuleCompletion(moduleId: string) {
    setCompletedModuleIds((prev) =>
      prev.includes(moduleId) ? prev.filter((id) => id !== moduleId) : [...prev, moduleId]
    );
  }

  async function handleIssueCredential() {
    if (!session || !allModulesCompleted) return;
    setIssuingCredential(true);
    try {
      const issued = await issueStellarCredential({
        session,
        course: activeCourse,
      });
      setCredential(issued);
    } finally {
      setIssuingCredential(false);
    }
  }

  async function handleCopyToolkit(id: string, content: string) {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedToolkitId(id);
      setTimeout(() => setCopiedToolkitId(null), 2000);
    } catch {
      setCopiedToolkitId(null);
    }
  }

  function handleSignOut() {
    setSession(null);
    setReceipt(null);
    setCompletedModuleIds([]);
    setCredential(null);
    setRoute('marketplace');
  }

  const navItems: Array<{ id: AppRoute; label: string; badge?: string }> = [
    { id: 'marketplace', label: 'Catálogo y Checkout' },
    {
      id: 'course',
      label: 'Mi Curso',
      badge: coursePurchased ? `${completedCount}/${activeCourse.modules.length}` : undefined,
    },
    {
      id: 'credential',
      label: 'Credencial Stellar',
      badge: credential ? 'Emitida' : undefined,
    },
    {
      id: 'toolkit',
      label: 'Toolkit Docente',
      badge: toolkitUnlocked ? 'Activo' : undefined,
    },
    { id: 'verify', label: 'Verificar QR' },
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink text-white">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-ink">
                MagistraPass
              </span>
              <span className="block text-[11px] text-slate-500">
                Docentes activos · Stellar + Pollar
              </span>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1" aria-label="Flujo principal">
            {navItems.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRoute(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? 'bg-blue-50 text-cobalt-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-ink'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-semibold text-verify-700 ring-1 ring-slate-200">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {session ? (
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
                <div className="text-right">
                  <p className="text-xs font-semibold text-ink">{session.fullName}</p>
                  <p
                    className="font-mono text-[11px] text-verify-700"
                    title={session.stellarPublicKey}
                  >
                    {shortenStellarAddress(session.stellarPublicKey)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-700"
                  title="Cerrar sesión"
                  aria-label="Cerrar sesión"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-cobalt-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-cobalt-700"
              >
                <Wallet className="h-4 w-4" />
                Ingresar con Pollar
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Layout: Workflow Content + Context-Aware AI Teaching Assistant */}
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-7 sm:px-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="space-y-6">
          {/* ROUTE 1: MARKETPLACE & CHECKOUT */}
          {route === 'marketplace' && (
            <>
              <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
                <div className="max-w-2xl">
                  <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                    Formación docente práctica con credenciales verificables en Stellar
                  </h1>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                    Adquirí cursos y packs de estudio con tu billetera embebida de{' '}
                    <strong className="font-semibold text-ink">Pollar</strong>, reemplazá los PDF
                    estáticos por una credencial verificable on-chain y desbloqueá tu toolkit de
                    aula inmediatamente después de completar la cursada.
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-200 pt-5 sm:grid-cols-4">
                  {[
                    { step: '1', label: 'Acceso y pago con Pollar' },
                    { step: '2', label: 'Cursada guiada con IA' },
                    { step: '3', label: 'Credencial Stellar + QR' },
                    { step: '4', label: 'Desbloqueo del Toolkit' },
                  ].map((item) => (
                    <div key={item.step} className="flex items-center gap-2.5 text-xs text-slate-700">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 font-semibold text-cobalt-700">
                        {item.step}
                      </span>
                      <span className="font-medium">{item.label}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-ink">
                    Cursos y Packs de Estudio para Docentes Activos
                  </h2>
                  <span className="text-xs text-slate-500">
                    Uso exclusivo docente · Cero datos de alumnos
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5">
                  {FEATURED_COURSES.map((course) => {
                    const isOwned = receipt?.courseId === course.id;
                    return (
                      <article
                        key={course.id}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="max-w-xl">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                                Nivel {course.level}
                              </span>
                              <span className="text-slate-500">
                                {course.durationHours} hs · {course.modules.length} módulos prácticos
                              </span>
                            </div>
                            <h3 className="mt-2 text-xl font-semibold text-ink">{course.title}</h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                              {course.subtitle}
                            </p>
                          </div>

                          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-right">
                            <span className="block text-2xl font-bold text-ink">
                              ${course.priceUsd}
                            </span>
                            <span className="block text-xs text-slate-500">
                              {course.priceUsdcStellar} USDC (Stellar)
                            </span>
                          </div>
                        </div>

                        <div className="mt-5 rounded-xl bg-slate-50 p-4">
                          <p className="text-xs font-semibold text-slate-700">
                            Incluye pack de estudio y credencial verificable:
                          </p>
                          <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                            {course.studyPackItems.map((item) => (
                              <li key={item} className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-verify-600" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                          <span className="text-xs text-slate-500">
                            Credencial: <strong className="text-ink">{course.credentialTitle}</strong>
                          </span>

                          {isOwned ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCourseId(course.id);
                                setRoute('course');
                              }}
                              className="inline-flex items-center gap-2 rounded-lg bg-verify-600 px-4 py-2 text-sm font-semibold text-white hover:bg-verify-700"
                            >
                              <BookOpen className="h-4 w-4" />
                              Ir a mi curso
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={checkingOut}
                              onClick={() => void handleCheckout(course.id)}
                              className="inline-flex items-center gap-2 rounded-lg bg-cobalt-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cobalt-700 disabled:opacity-60"
                            >
                              <ShoppingBag className="h-4 w-4" />
                              {checkingOut && selectedCourseId === course.id
                                ? 'Procesando con Pollar…'
                                : session
                                  ? 'Adquirir con Pollar'
                                  : 'Conectar Pollar y adquirir'}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* ROUTE 2: COURSE PLAYER */}
          {route === 'course' && (
            <section className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-ink">{activeCourse.title}</h1>
                    <p className="mt-1 text-sm text-slate-600">{activeCourse.instructor}</p>
                  </div>
                  {receipt && coursePurchased && (
                    <div className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-verify-700">
                      Recibo Pollar: <span className="font-mono">{receipt.receiptId}</span>
                    </div>
                  )}
                </div>

                {!coursePurchased ? (
                  <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                    <p className="text-sm font-medium text-ink">
                      Todavía no adquiriste este curso con tu billetera Pollar.
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Completá el checkout para habilitar los módulos prácticos y registrar tu
                      progreso docente.
                    </p>
                    <button
                      type="button"
                      onClick={() => setRoute('marketplace')}
                      className="mt-4 rounded-lg bg-cobalt-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-700"
                    >
                      Volver al catálogo
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mt-5">
                      <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                        <span>Progreso del recorrido</span>
                        <span>
                          {completedCount} de {activeCourse.modules.length} módulos completados
                        </span>
                      </div>
                      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-cobalt-600 transition-all"
                          style={{
                            width: `${(completedCount / activeCourse.modules.length) * 100}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="mt-6 space-y-4">
                      {activeCourse.modules.map((mod, idx) => {
                        const done = completedModuleIds.includes(mod.id);
                        return (
                          <div
                            key={mod.id}
                            className={`rounded-xl border p-5 transition ${
                              done
                                ? 'border-emerald-200 bg-emerald-50/40'
                                : 'border-slate-200 bg-white'
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <span className="text-xs font-semibold text-cobalt-700">
                                  Módulo {idx + 1} · {mod.durationMinutes} min
                                </span>
                                <h3 className="mt-0.5 text-base font-semibold text-ink">
                                  {mod.title}
                                </h3>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleModuleCompletion(mod.id)}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                  done
                                    ? 'bg-verify-600 text-white hover:bg-verify-700'
                                    : 'border border-slate-300 bg-white text-ink hover:bg-slate-50'
                                }`}
                              >
                                <CheckCircle2 className="h-4 w-4" />
                                {done ? 'Módulo completado' : 'Marcar como completado'}
                              </button>
                            </div>

                            <p className="mt-2 text-sm text-slate-600">{mod.summary}</p>
                            <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                              <strong>Aplicación en el aula:</strong> {mod.classroomApplication}
                            </p>

                            <div className="mt-3">
                              <label
                                htmlFor={`note-${mod.id}`}
                                className="block text-xs font-medium text-slate-600"
                              >
                                Nota docente personal: {mod.deliverablePrompt}
                              </label>
                              <textarea
                                id={`note-${mod.id}`}
                                rows={2}
                                value={moduleNotes[mod.id] ?? ''}
                                onChange={(e) =>
                                  setModuleNotes((prev) => ({ ...prev, [mod.id]: e.target.value }))
                                }
                                placeholder="Escribí tu borrador de planificación (solo visible para vos)…"
                                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:border-cobalt-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {allModulesCompleted && (
                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                        <div>
                          <p className="text-sm font-semibold text-verify-700">
                            Completaste todos los módulos del curso
                          </p>
                          <p className="text-xs text-slate-700">
                            Ya podés reclamar tu credencial verificable en Stellar y desbloquear el
                            Toolkit Docente.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setRoute('credential')}
                          className="inline-flex items-center gap-2 rounded-lg bg-verify-600 px-4 py-2 text-sm font-semibold text-white hover:bg-verify-700"
                        >
                          <Award className="h-4 w-4" />
                          Ir a Credencial Stellar
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>
          )}

          {/* ROUTE 3: STELLAR VERIFIABLE CREDENTIAL */}
          {route === 'credential' && (
            <section className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h1 className="text-2xl font-bold text-ink">Credencial Verificable en Stellar</h1>
                <p className="mt-1.5 text-sm text-slate-600">
                  Reemplazá los certificados PDF locales por una credencial verificable asociada a
                  tu billetera Pollar en la red Stellar, con enlace público y código QR.
                </p>

                {!credential ? (
                  <div className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="rounded-xl border border-slate-200 p-4">
                        <span className="text-xs text-slate-500">1. Billetera Pollar</span>
                        <p className="mt-1 text-sm font-semibold text-ink">
                          {session ? 'Conectada' : 'Pendiente'}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 p-4">
                        <span className="text-xs text-slate-500">2. Checkout del curso</span>
                        <p className="mt-1 text-sm font-semibold text-ink">
                          {coursePurchased ? 'Confirmado' : 'Pendiente'}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 p-4">
                        <span className="text-xs text-slate-500">3. Módulos completos</span>
                        <p className="mt-1 text-sm font-semibold text-ink">
                          {completedCount}/{activeCourse.modules.length}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50 p-5">
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {allModulesCompleted
                            ? 'Listo para emitir on-chain en Stellar'
                            : 'Completá los módulos para habilitar la emisión'}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          Al emitir la credencial, tu misma billetera Pollar desbloquea el Toolkit
                          Docente automáticamente.
                        </p>
                      </div>

                      {allModulesCompleted ? (
                        <button
                          type="button"
                          disabled={issuingCredential}
                          onClick={() => void handleIssueCredential()}
                          className="inline-flex items-center gap-2 rounded-lg bg-cobalt-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cobalt-700 disabled:opacity-60"
                        >
                          <Sparkles className="h-4 w-4" />
                          {issuingCredential
                            ? 'Registrando en Stellar…'
                            : 'Reclamar credencial en Stellar'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setRoute(coursePurchased ? 'course' : 'marketplace')}
                          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-slate-100"
                        >
                          {coursePurchased ? 'Completar módulos' : 'Ir al catálogo'}
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 space-y-5">
                    <CredentialPassCard
                      credential={credential}
                      onOpenPublicVerify={() => setRoute('verify')}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                      <div className="flex items-center gap-3">
                        <Unlock className="h-5 w-5 text-verify-700" />
                        <div>
                          <p className="text-sm font-semibold text-verify-700">
                            Toolkit Docente desbloqueado con tu billetera Pollar
                          </p>
                          <p className="text-xs text-slate-700">
                            Accedé ahora a rúbricas, plantillas de clase y workflows de IA listos
                            para usar.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRoute('toolkit')}
                        className="rounded-lg bg-verify-600 px-4 py-2 text-sm font-semibold text-white hover:bg-verify-700"
                      >
                        Abrir Toolkit Docente
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ROUTE 4: POST-CHECKOUT WALLET UTILITY (TOOLKIT UNLOCK) */}
          {route === 'toolkit' && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-ink">Toolkit Docente Desbloqueable</h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Utilidad post-checkout: la misma billetera Stellar de Pollar que usaste al
                    comprar el curso habilita tus recursos prácticos de aula.
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    toolkitUnlocked
                      ? 'bg-emerald-50 text-verify-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {toolkitUnlocked ? (
                    <>
                      <Unlock className="h-3.5 w-3.5" /> Desbloqueado
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" /> Requiere credencial Stellar
                    </>
                  )}
                </span>
              </div>

              {!toolkitUnlocked ? (
                <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                  <Lock className="mx-auto h-7 w-7 text-slate-400" />
                  <p className="mt-2 text-sm font-semibold text-ink">
                    Tu Toolkit Docente se desbloquea al emitir tu credencial en Stellar
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Incluye rúbrica analítica de 4 niveles, plantilla de secuencia didáctica de 80
                    minutos y workflow de prompts docentes.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setRoute(
                        allModulesCompleted
                          ? 'credential'
                          : coursePurchased
                            ? 'course'
                            : 'marketplace'
                      )
                    }
                    className="mt-4 rounded-lg bg-cobalt-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-700"
                  >
                    {allModulesCompleted
                      ? 'Reclamar credencial ahora'
                      : coursePurchased
                        ? 'Continuar mi curso'
                        : 'Explorar cursos'}
                  </button>
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  {CLASSROOM_TOOLKIT_RESOURCES.map((resource) => (
                    <article
                      key={resource.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/60 p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-cobalt-700">
                            {resource.category}
                          </span>
                          <h3 className="mt-1.5 text-base font-semibold text-ink">
                            {resource.title}
                          </h3>
                          <p className="mt-1 text-xs text-slate-600">
                            {resource.description} · Ahorro estimado: {resource.estimatedTimeSaved}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleCopyToolkit(resource.id, resource.content)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-slate-100"
                        >
                          {copiedToolkitId === resource.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-verify-600" />
                              Copiado
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copiar recurso
                            </>
                          )}
                        </button>
                      </div>

                      <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-4 font-sans text-xs leading-relaxed text-slate-700">
                        {resource.content}
                      </pre>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ROUTE 5: PUBLIC ZERO-INTEGRATION QR / LINK VERIFICATION */}
          {route === 'verify' && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2.5">
                <QrCode className="h-5 w-5 text-verify-600" />
                <h1 className="text-2xl font-bold text-ink">
                  Verificación Pública de Credencial Docente
                </h1>
              </div>
              <p className="mt-1.5 text-sm text-slate-600">
                Cualquier institución educativa o alianza cultural (como futuros pases de{' '}
                <em>Casa de la Cultura</em>) puede validar la autenticidad de una credencial
                MagistraPass en Stellar sin integraciones complejas.
              </p>

              {credential ? (
                <div className="mt-6 space-y-4">
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-verify-700">
                    <ShieldCheck className="h-5 w-5 shrink-0" />
                    Credencial auténtica registrada en {credential.network} para{' '}
                    {credential.educatorName}.
                  </div>
                  <CredentialPassCard credential={credential} />
                </div>
              ) : (
                <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                  <p className="text-sm font-medium text-ink">
                    Aún no hay una credencial emitida en esta sesión para verificar.
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Completá el flujo (Checkout Pollar → Módulos del curso → Emitir en Stellar) para
                    generar tu enlace y QR verificables.
                  </p>
                  <button
                    type="button"
                    onClick={() => setRoute('marketplace')}
                    className="mt-4 rounded-lg bg-cobalt-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-700"
                  >
                    Iniciar recorrido MVP
                  </button>
                </div>
              )}
            </section>
          )}
        </div>

        {/* Right Rail: Context-Aware AI Teaching Assistant */}
        <div className="lg:sticky lg:top-20">
          <AIAssistantPanel context={aiContext} onNavigate={setRoute} />
        </div>
      </main>

      <PollarAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(newSession) => setSession(newSession)}
      />
    </div>
  );
}
