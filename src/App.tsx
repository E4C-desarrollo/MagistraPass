import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  HelpCircle,
  Landmark,
  Lock,
  LogOut,
  QrCode,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Unlock,
  Wallet,
} from 'lucide-react';
import { AIAssistantPanel } from './components/AIAssistantPanel';
import { CredentialPassCard } from './components/CredentialPassCard';
import { CulturalPassCard } from './components/CulturalPassCard';
import { FreighterWalletButton } from './components/FreighterWalletButton';
import { PollarAuthModal } from './components/PollarAuthModal';
import { useMagistraPollar } from './components/PollarRootProvider';
import { UserGuideModal } from './components/UserGuideModal';
import {
  CLASSROOM_TOOLKIT_RESOURCES,
  CULTURAL_ALLIANCE_PARTNERS,
  FEATURED_COURSES,
} from './data/catalog';
import { executePollarCheckout, shortenStellarAddress } from './services/pollar';
import {
  convertArsToUsdc,
  DEFAULT_BNA_RATE,
  fetchBnaOfficialRate,
  formatArs,
  formatUsdc,
  type BnaExchangeRate,
} from './services/rates';
import { issueStellarCredential, verifyStellarTransaction } from './services/stellar';
import {
  clearLocalEducatorState,
  isSupabaseConfigured,
  loadLocalEducatorState,
  saveLocalEducatorState,
  syncCredentialToSupabase,
  syncEducatorProfileToSupabase,
  syncEnrollmentToSupabase,
  syncModuleProgressToSupabase,
} from './services/storage';
import {
  buildCulturalPass,
  evaluateCourseProgress,
  toggleCourseModuleCompletion,
} from './services/workflow';
import type {
  AIWorkflowContext,
  AppRoute,
  CheckoutReceipt,
  CourseTrack,
  EducatorSession,
  LiveStellarVerification,
  StellarCredential,
} from './types/magistrapass';

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.has('tx') || params.has('verify')) return 'verify';
    }
    return 'marketplace';
  });

  const pollar = useMagistraPollar();

  const initialPersisted = useMemo(() => loadLocalEducatorState(), []);

  const [session, setSession] = useState<EducatorSession | null>(
    () => initialPersisted?.session ?? null
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [guideModalOpen, setGuideModalOpen] = useState(false);

  // Sync live @pollar/react embedded wallet session when VITE_POLLAR_PUBLISHABLE_KEY is active
  useEffect(() => {
    if (!pollar.isLivePollar) return;

    if (pollar.isAuthenticated && pollar.walletAddress) {
      setSession((prev) => {
        if (prev && prev.stellarPublicKey === pollar.walletAddress && prev.mode === 'live-pollar') {
          return prev;
        }
        return {
          educatorId: `pollar_${pollar.walletAddress!.slice(0, 12)}`,
          fullName: prev?.fullName || 'Docente Verificado (Pollar)',
          email: prev?.email || 'docente@magistrapass.app',
          institution: prev?.institution || 'MagistraPass Educator',
          specialty: prev?.specialty || 'Formación Docente',
          stellarPublicKey: pollar.walletAddress!,
          authProvider: pollar.walletProvider === 'google' ? 'pollar-google' : 'pollar-email',
          mode: 'live-pollar',
        };
      });
    } else if (!pollar.isAuthenticated) {
      setSession((prev) => (prev?.mode === 'live-pollar' ? null : prev));
    }
  }, [pollar.isLivePollar, pollar.isAuthenticated, pollar.walletAddress, pollar.walletProvider]);

  function handleOpenAuth() {
    if (pollar.isLivePollar) {
      pollar.openLoginModal();
      return;
    }
    setAuthModalOpen(true);
  }

  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    () => initialPersisted?.selectedCourseId ?? FEATURED_COURSES[0].id
  );
  const [selectedTrack, setSelectedTrack] = useState<'all' | CourseTrack>('all');
  const [bnaRate, setBnaRate] = useState<BnaExchangeRate>(DEFAULT_BNA_RATE);

  useEffect(() => {
    let active = true;
    void fetchBnaOfficialRate().then((rate) => {
      if (active) setBnaRate(rate);
    });
    return () => {
      active = false;
    };
  }, []);
  const [receipt, setReceipt] = useState<CheckoutReceipt | null>(
    () => initialPersisted?.receipt ?? null
  );
  const [checkingOut, setCheckingOut] = useState(false);

  const [completedModuleIds, setCompletedModuleIds] = useState<string[]>(
    () => initialPersisted?.completedModuleIds ?? []
  );
  const [moduleNotes, setModuleNotes] = useState<Record<string, string>>(
    () => initialPersisted?.moduleNotes ?? {}
  );

  const [credential, setCredential] = useState<StellarCredential | null>(
    () => initialPersisted?.credential ?? null
  );
  const [issuingCredential, setIssuingCredential] = useState(false);
  const [issueError, setIssueError] = useState<string | null>(null);
  const [copiedToolkitId, setCopiedToolkitId] = useState<string | null>(null);

  // Persist non-sensitive educator workflow state across refreshes (zero private keys)
  useEffect(() => {
    saveLocalEducatorState({
      session,
      selectedCourseId,
      receipt,
      completedModuleIds,
      moduleNotes,
      credential,
    });
  }, [session, selectedCourseId, receipt, completedModuleIds, moduleNotes, credential]);

  useEffect(() => {
    if (session) {
      void syncEducatorProfileToSupabase(session);
    }
  }, [session]);

  const [verifyTxInput, setVerifyTxInput] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('tx') ?? '';
    }
    return '';
  });
  const [isCulturalVerifyContext, setIsCulturalVerifyContext] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('pass') === 'cultural';
    }
    return false;
  });
  const [verifyingLive, setVerifyingLive] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [liveVerification, setLiveVerification] = useState<LiveStellarVerification | null>(null);

  async function runLiveHorizonVerification(txHash: string) {
    setVerifyError(null);
    setVerifyingLive(true);
    try {
      const result = await verifyStellarTransaction(txHash);
      setLiveVerification(result);
    } catch (err) {
      setLiveVerification(null);
      setVerifyError(
        err instanceof Error ? err.message : 'No se pudo verificar la transacción en Stellar.'
      );
    } finally {
      setVerifyingLive(false);
    }
  }

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const txParam = new URLSearchParams(window.location.search).get('tx');
    if (txParam) {
      void runLiveHorizonVerification(txParam);
    }
  }, []);

  const filteredCourses = useMemo(
    () =>
      selectedTrack === 'all'
        ? FEATURED_COURSES
        : FEATURED_COURSES.filter((c) => c.track === selectedTrack),
    [selectedTrack]
  );

  const activeCourse = useMemo(
    () => FEATURED_COURSES.find((c) => c.id === selectedCourseId) ?? FEATURED_COURSES[0],
    [selectedCourseId]
  );

  const {
    coursePurchased,
    completedCount,
    allModulesCompleted,
    toolkitUnlocked,
  } = evaluateCourseProgress({
    course: activeCourse,
    receipt,
    completedModuleIds,
    credential,
  });

  const culturalPass = useMemo(() => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://magistrapass.vercel.app';
    return buildCulturalPass(credential, origin);
  }, [credential]);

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
      handleOpenAuth();
      return;
    }

    setCheckingOut(true);
    try {
      let livePaymentHash: string | null = null;
      if (pollar.isLivePollar && pollar.isAuthenticated) {
        const outcome = await pollar.sendCoursePayment('1');
        if (outcome && 'hash' in outcome && typeof outcome.hash === 'string') {
          livePaymentHash = outcome.hash;
        }
      }

      const usdcEquivalent = convertArsToUsdc(course.priceArs, bnaRate.sell);
      const nextReceipt = await executePollarCheckout({
        session,
        courseId: course.id,
        amountArs: course.priceArs,
        amountUsdc: usdcEquivalent,
        exchangeRateArsPerUsd: bnaRate.sell,
        rateSource: bnaRate.source,
      });
      const finalReceipt: CheckoutReceipt = livePaymentHash
        ? {
            ...nextReceipt,
            paymentTxHash: livePaymentHash,
            provider: 'Pollar Checkout (Stellar)',
          }
        : nextReceipt;
      setReceipt(finalReceipt);
      void syncEnrollmentToSupabase(finalReceipt);
      setCompletedModuleIds([]);
      setCredential(null);
      setRoute('course');
    } finally {
      setCheckingOut(false);
    }
  }

  function toggleModuleCompletion(moduleId: string) {
    const nextCompleted = !completedModuleIds.includes(moduleId);
    setCompletedModuleIds((prev) => toggleCourseModuleCompletion(prev, moduleId));
    void syncModuleProgressToSupabase({
      courseId: activeCourse.id,
      moduleId,
      completed: nextCompleted,
      educatorNote: moduleNotes[moduleId] ?? '',
    });
  }

  async function handleIssueCredential() {
    if (!session || !allModulesCompleted) return;
    setIssueError(null);
    setIssuingCredential(true);
    try {
      const issued = await issueStellarCredential({
        session,
        course: activeCourse,
      });
      setCredential(issued);
      void syncCredentialToSupabase(issued);
      setVerifyTxInput(issued.transactionHash);
      void runLiveHorizonVerification(issued.transactionHash);
    } catch (err) {
      setIssueError(
        err instanceof Error ? err.message : 'No se pudo emitir la credencial en Stellar Testnet.'
      );
    } finally {
      setIssuingCredential(false);
    }
  }

  function handleVerifySubmit(e: FormEvent) {
    e.preventDefault();
    void runLiveHorizonVerification(verifyTxInput);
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
    if (pollar.isLivePollar && pollar.isAuthenticated) {
      pollar.logout();
    }
    clearLocalEducatorState();
    setSession(null);
    setReceipt(null);
    setCompletedModuleIds([]);
    setModuleNotes({});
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
    {
      id: 'cultural-pass',
      label: 'Pase Cultural',
      badge: culturalPass ? 'Activo' : undefined,
    },
    { id: 'verify', label: 'Verificar QR' },
  ];

  return (
    <div className="min-h-screen bg-canvas text-slate-100">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/25">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-slate-50">
                MagistraPass
              </span>
              <span className="block text-[11px] text-slate-400">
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
                      ? 'bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/25'
                      : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-verify-400 ring-1 ring-emerald-400/25">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setGuideModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-canvas px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800 hover:text-white"
              title="Abrir manual de usuario paso a paso"
            >
              <HelpCircle className="h-4 w-4 text-blue-400" />
              Guía
            </button>

            <FreighterWalletButton />

            {session ? (
              <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-canvas px-3 py-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (pollar.isLivePollar) pollar.openWalletBalanceModal();
                  }}
                  className="text-right"
                  title={
                    pollar.isLivePollar
                      ? 'Ver balance y billetera en Pollar'
                      : session.stellarPublicKey
                  }
                >
                  <p className="text-xs font-semibold text-slate-100">
                    {session.fullName}
                    {session.mode === 'live-pollar' && (
                      <span className="ml-1.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-verify-400">
                        Pollar Live
                      </span>
                    )}
                  </p>
                  <p className="font-mono text-[11px] text-verify-400">
                    {shortenStellarAddress(session.stellarPublicKey)}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  title="Cerrar sesión"
                  aria-label="Cerrar sesión"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleOpenAuth}
                className="inline-flex items-center gap-2 rounded-lg bg-cobalt-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-cobalt-500"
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
              <section className="rounded-2xl border border-slate-800 bg-surface p-6 shadow-lg shadow-black/20 sm:p-8">
                <div className="max-w-2xl">
                  <h1 className="text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
                    Formación docente práctica con credenciales verificables en Stellar
                  </h1>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                    Adquirí cursos y packs de estudio con tu billetera embebida de{' '}
                    <strong className="font-semibold text-white">Pollar</strong>, reemplazá los PDF
                    estáticos por una credencial verificable on-chain y desbloqueá tu toolkit de
                    aula inmediatamente después de completar la cursada.
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-800 pt-5 sm:grid-cols-4">
                  {[
                    { step: '1', label: 'Acceso y pago con Pollar' },
                    { step: '2', label: 'Cursada guiada con IA' },
                    { step: '3', label: 'Credencial Stellar + QR' },
                    { step: '4', label: 'Desbloqueo del Toolkit' },
                  ].map((item) => (
                    <div key={item.step} className="flex items-center gap-2.5 text-xs text-slate-300">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-500/15 font-semibold text-blue-300 ring-1 ring-blue-400/25">
                        {item.step}
                      </span>
                      <span className="font-medium">{item.label}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-100">
                      Cursos y Packs de Estudio para Docentes Activos
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Precios en Pesos Argentinos (ARS) con equivalencia en vivo en USDC ·{' '}
                      <span className="font-medium text-verify-400">
                        {bnaRate.source}: {formatArs(bnaRate.sell)} / USD
                      </span>
                      {bnaRate.live ? ' (en vivo)' : ''}
                    </p>
                  </div>
                  <span className="text-xs text-slate-400">
                    Uso exclusivo docente · Cero datos de alumnos
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: 'all', label: `Todos (${FEATURED_COURSES.length})` },
                      {
                        id: 'IA',
                        label: `IA (${FEATURED_COURSES.filter((c) => c.track === 'IA').length})`,
                      },
                      {
                        id: 'Blockchain y Tokenización',
                        label: `Blockchain y Tokenización (${FEATURED_COURSES.filter((c) => c.track === 'Blockchain y Tokenización').length})`,
                      },
                      {
                        id: 'Ley 7018 (EDI)',
                        label: `Ley 7018 — EDI (${FEATURED_COURSES.filter((c) => c.track === 'Ley 7018 (EDI)').length})`,
                      },
                    ] as const
                  ).map((tab) => {
                    const active = selectedTrack === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSelectedTrack(tab.id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          active
                            ? 'bg-cobalt-600 text-white'
                            : 'border border-slate-800 bg-surface text-slate-300 hover:bg-slate-800 hover:text-slate-100'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-5">
                  {filteredCourses.map((course) => {
                    const isOwned = receipt?.courseId === course.id;
                    const usdcEquivalent = convertArsToUsdc(course.priceArs, bnaRate.sell);
                    return (
                      <article
                        key={course.id}
                        className="rounded-2xl border border-slate-800 bg-surface p-6 shadow-lg shadow-black/20"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="max-w-xl">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="rounded-md bg-blue-500/15 px-2 py-0.5 font-semibold text-blue-300 ring-1 ring-blue-400/20">
                                {course.track}
                              </span>
                              <span className="rounded-md bg-slate-800 px-2 py-0.5 font-medium text-slate-300">
                                Nivel {course.level}
                              </span>
                              <span className="text-slate-400">
                                {course.durationHours} hs · {course.modules.length} módulos prácticos
                              </span>
                            </div>
                            <h3 className="mt-2 text-xl font-semibold text-slate-50">
                              {course.title}
                            </h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                              {course.subtitle}
                            </p>
                          </div>

                          <div className="rounded-xl border border-slate-700/80 bg-canvas px-4 py-3 text-right">
                            <span className="block text-2xl font-bold text-slate-50">
                              {formatArs(course.priceArs)}
                            </span>
                            <span className="block text-xs font-medium text-verify-400">
                              ≈ {formatUsdc(usdcEquivalent)} USDC (Stellar)
                            </span>
                            <span className="mt-0.5 block text-[10px] text-slate-400">
                              Ref. BNA Oficial Venta
                            </span>
                          </div>
                        </div>

                        <div className="mt-5 rounded-xl border border-slate-800/90 bg-canvas/70 p-4">
                          <p className="text-xs font-semibold text-slate-300">
                            Incluye pack de estudio y credencial verificable:
                          </p>
                          <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
                            {course.studyPackItems.map((item) => (
                              <li key={item} className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-verify-400" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                          <span className="text-xs text-slate-400">
                            Credencial:{' '}
                            <strong className="text-slate-200">{course.credentialTitle}</strong>
                          </span>

                          {isOwned ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCourseId(course.id);
                                setRoute('course');
                              }}
                              className="inline-flex items-center gap-2 rounded-lg bg-verify-600 px-4 py-2 text-sm font-semibold text-white hover:bg-verify-500"
                            >
                              <BookOpen className="h-4 w-4" />
                              Ir a mi curso
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={checkingOut}
                              onClick={() => void handleCheckout(course.id)}
                              className="inline-flex items-center gap-2 rounded-lg bg-cobalt-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cobalt-500 disabled:opacity-60"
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
              <div className="rounded-2xl border border-slate-800 bg-surface p-6 shadow-lg shadow-black/20">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-50">{activeCourse.title}</h1>
                    <p className="mt-1 text-sm text-slate-400">{activeCourse.instructor}</p>
                  </div>
                  {receipt && coursePurchased && (
                    <div className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-verify-400 ring-1 ring-emerald-400/25">
                      Recibo Pollar: <span className="font-mono">{receipt.receiptId}</span>
                    </div>
                  )}
                </div>

                {!coursePurchased ? (
                  <div className="mt-5 rounded-xl border border-dashed border-slate-700 bg-canvas/70 p-6 text-center">
                    <p className="text-sm font-medium text-slate-200">
                      Todavía no adquiriste este curso con tu billetera Pollar.
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Completá el checkout para habilitar los módulos prácticos y registrar tu
                      progreso docente.
                    </p>
                    <button
                      type="button"
                      onClick={() => setRoute('marketplace')}
                      className="mt-4 rounded-lg bg-cobalt-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-500"
                    >
                      Volver al catálogo
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mt-5">
                      <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                        <span>Progreso del recorrido</span>
                        <span>
                          {completedCount} de {activeCourse.modules.length} módulos completados
                        </span>
                      </div>
                      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-cobalt-500 transition-all"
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
                                ? 'border-emerald-500/35 bg-emerald-500/5'
                                : 'border-slate-800 bg-surfaceAlt/60'
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <span className="text-xs font-semibold text-blue-400">
                                  Módulo {idx + 1} · {mod.durationMinutes} min
                                </span>
                                <h3 className="mt-0.5 text-base font-semibold text-slate-100">
                                  {mod.title}
                                </h3>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleModuleCompletion(mod.id)}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                  done
                                    ? 'bg-verify-600 text-white hover:bg-verify-500'
                                    : 'border border-slate-700 bg-canvas text-slate-200 hover:bg-slate-800'
                                }`}
                              >
                                <CheckCircle2 className="h-4 w-4" />
                                {done ? 'Módulo completado' : 'Marcar como completado'}
                              </button>
                            </div>

                            <p className="mt-2 text-sm text-slate-300">{mod.summary}</p>
                            <p className="mt-2 rounded-lg border border-slate-800 bg-canvas/70 px-3 py-2 text-xs text-slate-300">
                              <strong className="text-slate-100">Aplicación en el aula:</strong>{' '}
                              {mod.classroomApplication}
                            </p>

                            <div className="mt-3">
                              <label
                                htmlFor={`note-${mod.id}`}
                                className="block text-xs font-medium text-slate-400"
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
                                className="mt-1 w-full rounded-lg border border-slate-700 bg-canvas px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cobalt-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {allModulesCompleted && (
                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                        <div>
                          <p className="text-sm font-semibold text-verify-400">
                            Completaste todos los módulos del curso
                          </p>
                          <p className="text-xs text-slate-300">
                            Ya podés reclamar tu credencial verificable en Stellar y desbloquear el
                            Toolkit Docente.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setRoute('credential')}
                          className="inline-flex items-center gap-2 rounded-lg bg-verify-600 px-4 py-2 text-sm font-semibold text-white hover:bg-verify-500"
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
              <div className="rounded-2xl border border-slate-800 bg-surface p-6 shadow-lg shadow-black/20">
                <h1 className="text-2xl font-bold text-slate-50">
                  Credencial Verificable en Stellar
                </h1>
                <p className="mt-1.5 text-sm text-slate-300">
                  Reemplazá los certificados PDF locales por una credencial verificable asociada a
                  tu billetera Pollar en la red Stellar, con enlace público y código QR.
                </p>

                {!credential ? (
                  <div className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="rounded-xl border border-slate-800 bg-canvas/70 p-4">
                        <span className="text-xs text-slate-400">1. Billetera Pollar</span>
                        <p className="mt-1 text-sm font-semibold text-slate-100">
                          {session ? 'Conectada' : 'Pendiente'}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-canvas/70 p-4">
                        <span className="text-xs text-slate-400">2. Checkout del curso</span>
                        <p className="mt-1 text-sm font-semibold text-slate-100">
                          {coursePurchased ? 'Confirmado' : 'Pendiente'}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-canvas/70 p-4">
                        <span className="text-xs text-slate-400">3. Módulos completos</span>
                        <p className="mt-1 text-sm font-semibold text-slate-100">
                          {completedCount}/{activeCourse.modules.length}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-canvas/70 p-5">
                      <div>
                        <p className="text-sm font-semibold text-slate-100">
                          {allModulesCompleted
                            ? 'Listo para emitir on-chain en Stellar'
                            : 'Completá los módulos para habilitar la emisión'}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          Al emitir la credencial, tu misma billetera Pollar desbloquea el Toolkit
                          Docente automáticamente.
                        </p>
                      </div>

                      {allModulesCompleted ? (
                        <button
                          type="button"
                          disabled={issuingCredential}
                          onClick={() => void handleIssueCredential()}
                          className="inline-flex items-center gap-2 rounded-lg bg-cobalt-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cobalt-500 disabled:opacity-60"
                        >
                          <Sparkles className="h-4 w-4" />
                          {issuingCredential
                            ? 'Confirmando en Stellar Testnet…'
                            : 'Reclamar credencial en Stellar'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setRoute(coursePurchased ? 'course' : 'marketplace')}
                          className="rounded-lg border border-slate-700 bg-surfaceAlt px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-800"
                        >
                          {coursePurchased ? 'Completar módulos' : 'Ir al catálogo'}
                        </button>
                      )}
                    </div>

                    {issueError && (
                      <p
                        className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300"
                        role="alert"
                      >
                        {issueError}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-6 space-y-5">
                    <CredentialPassCard
                      credential={credential}
                      onOpenPublicVerify={() => setRoute('verify')}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                      <div className="flex items-center gap-3">
                        <Unlock className="h-5 w-5 text-verify-400" />
                        <div>
                          <p className="text-sm font-semibold text-verify-400">
                            Toolkit Docente desbloqueado con tu billetera Pollar
                          </p>
                          <p className="text-xs text-slate-300">
                            Accedé ahora a rúbricas, plantillas de clase y workflows de IA listos
                            para usar.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRoute('toolkit')}
                        className="rounded-lg bg-verify-600 px-4 py-2 text-sm font-semibold text-white hover:bg-verify-500"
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
            <section className="rounded-2xl border border-slate-800 bg-surface p-6 shadow-lg shadow-black/20">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-50">
                    Toolkit Docente Desbloqueable
                  </h1>
                  <p className="mt-1 text-sm text-slate-300">
                    Utilidad post-checkout: la misma billetera Stellar de Pollar que usaste al
                    comprar el curso habilita tus recursos prácticos de aula.
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    toolkitUnlocked
                      ? 'bg-emerald-500/15 text-verify-400 ring-1 ring-emerald-400/25'
                      : 'bg-slate-800 text-slate-400'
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
                <div className="mt-6 rounded-xl border border-dashed border-slate-700 bg-canvas/70 p-6 text-center">
                  <Lock className="mx-auto h-7 w-7 text-slate-500" />
                  <p className="mt-2 text-sm font-semibold text-slate-200">
                    Tu Toolkit Docente se desbloquea al emitir tu credencial en Stellar
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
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
                    className="mt-4 rounded-lg bg-cobalt-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-500"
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
                      className="rounded-xl border border-slate-800 bg-surfaceAlt/60 p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <span className="rounded-md bg-blue-500/15 px-2 py-0.5 text-xs font-semibold text-blue-300 ring-1 ring-blue-400/20">
                            {resource.category}
                          </span>
                          <h3 className="mt-1.5 text-base font-semibold text-slate-100">
                            {resource.title}
                          </h3>
                          <p className="mt-1 text-xs text-slate-400">
                            {resource.description} · Ahorro estimado: {resource.estimatedTimeSaved}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleCopyToolkit(resource.id, resource.content)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-canvas px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                        >
                          {copiedToolkitId === resource.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-verify-400" />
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

                      <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-lg border border-slate-800 bg-canvas p-4 font-sans text-xs leading-relaxed text-slate-300">
                        {resource.content}
                      </pre>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ROUTE 5: EDUCATOR CULTURAL PASS (FUTURE 1 — ZERO-INTEGRATION QR FOR CULTURAL ALLIANCES) */}
          {route === 'cultural-pass' && (
            <section className="space-y-6 rounded-2xl border border-slate-800 bg-surface p-6 shadow-lg shadow-black/20">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <Landmark className="h-5 w-5 text-amber-300" />
                    <h1 className="text-2xl font-bold text-slate-50">
                      Pase Cultural Docente
                    </h1>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-300">
                    Tu misma credencial verificable en Stellar habilita un pase QR sin integraciones
                    para validar tu condición de docente activo en alianzas culturales como{' '}
                    <strong className="font-semibold text-slate-100">Casa de la Cultura</strong>.
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    culturalPass
                      ? 'bg-amber-400/15 text-amber-200 ring-1 ring-amber-300/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {culturalPass ? (
                    <>
                      <Unlock className="h-3.5 w-3.5" /> Pase activo
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" /> Requiere credencial Stellar
                    </>
                  )}
                </span>
              </div>

              {culturalPass ? (
                <CulturalPassCard
                  pass={culturalPass}
                  onOpenPublicVerify={() => {
                    setIsCulturalVerifyContext(true);
                    setVerifyTxInput(culturalPass.transactionHash);
                    setRoute('verify');
                    void runLiveHorizonVerification(culturalPass.transactionHash);
                  }}
                />
              ) : (
                <div className="rounded-xl border border-dashed border-slate-700 bg-canvas/70 p-6 text-center">
                  <Landmark className="mx-auto h-7 w-7 text-amber-300/80" />
                  <p className="mt-2 text-sm font-semibold text-slate-200">
                    Activá tu Pase Cultural emitiendo tu credencial verificable en Stellar
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    No necesitás otra billetera ni trámites en papel: al acreditar cualquier curso de
                    MagistraPass se genera automáticamente tu tarjeta QR verificable en vivo.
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
                    className="mt-4 rounded-lg bg-cobalt-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-500"
                  >
                    {allModulesCompleted
                      ? 'Reclamar credencial en Stellar'
                      : coursePurchased
                        ? 'Continuar mi curso'
                        : 'Explorar cursos docentes'}
                  </button>
                </div>
              )}

              <div className="space-y-3">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
                  Alianzas culturales compatibles (verificación QR sin integración)
                </h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {CULTURAL_ALLIANCE_PARTNERS.map((partner) => (
                    <article
                      key={partner.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-800 bg-canvas/70 p-4"
                    >
                      <div>
                        <span className="inline-block rounded-full bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200 ring-1 ring-amber-300/20">
                          {partner.category}
                        </span>
                        <h3 className="mt-2.5 text-sm font-bold text-slate-100">{partner.name}</h3>
                        <p className="mt-0.5 text-[11px] text-slate-400">{partner.city}</p>
                        <p className="mt-2 text-xs leading-relaxed text-slate-300">
                          {partner.benefit}
                        </p>
                      </div>
                      <p className="mt-3 border-t border-slate-800/80 pt-2.5 text-[11px] font-medium text-verify-400">
                        {partner.verificationMode}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* ROUTE 6: PUBLIC ZERO-INTEGRATION QR / LINK VERIFICATION (LIVE STELLAR HORIZON) */}
          {route === 'verify' && (
            <section className="space-y-5 rounded-2xl border border-slate-800 bg-surface p-6 shadow-lg shadow-black/20">
              {isCulturalVerifyContext && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs text-amber-200">
                  <div className="flex items-center gap-2 font-semibold">
                    <Landmark className="h-4 w-4 shrink-0" />
                    Modo de validación en puerta: Pase Cultural Docente (Casa de la Cultura y red aliada)
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCulturalVerifyContext(false)}
                    className="text-amber-300/80 underline hover:text-amber-100"
                  >
                    Ocultar aviso
                  </button>
                </div>
              )}
              <div>
                <div className="flex items-center gap-2.5">
                  <QrCode className="h-5 w-5 text-verify-400" />
                  <h1 className="text-2xl font-bold text-slate-50">
                    Verificación Pública en Vivo (Stellar Horizon Testnet)
                  </h1>
                </div>
                <p className="mt-1.5 text-sm text-slate-300">
                  Cualquier institución educativa o alianza cultural (como futuros pases de{' '}
                  <em>Casa de la Cultura</em>) puede validar una credencial MagistraPass consultando
                  directamente la red Stellar sin integraciones ni cuentas previas.
                </p>
              </div>

              <form onSubmit={handleVerifySubmit} className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={verifyTxInput}
                  onChange={(e) => setVerifyTxInput(e.target.value)}
                  placeholder="Pegá el hash de transacción Stellar Testnet (64 caracteres hex)…"
                  className="flex-1 rounded-lg border border-slate-700 bg-canvas px-3.5 py-2.5 font-mono text-xs text-slate-100 placeholder:font-sans placeholder:text-slate-500 focus:border-cobalt-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
                <button
                  type="submit"
                  disabled={verifyingLive || !verifyTxInput.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-cobalt-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cobalt-500 disabled:opacity-50"
                >
                  <Search className="h-4 w-4" />
                  {verifyingLive ? 'Consultando Horizon…' : 'Verificar en Stellar'}
                </button>
              </form>

              {verifyError && (
                <p
                  className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300"
                  role="alert"
                >
                  {verifyError}
                </p>
              )}

              {liveVerification && (
                <div className="space-y-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-verify-400">
                      <ShieldCheck className="h-5 w-5 shrink-0" />
                      Transacción verificada en vivo en {liveVerification.network} (Ledger #
                      {liveVerification.ledger})
                    </div>
                    <a
                      href={liveVerification.explorerUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-300 hover:underline"
                    >
                      Abrir en Stellar Expert
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                    <div className="rounded-lg border border-slate-800 bg-canvas/80 p-3">
                      <dt className="text-slate-400">Código de credencial (Memo on-chain)</dt>
                      <dd className="mt-1 font-mono text-sm font-semibold text-slate-100">
                        {liveVerification.memo || '—'}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-canvas/80 p-3">
                      <dt className="text-slate-400">Fecha confirmada en ledger</dt>
                      <dd className="mt-1 font-medium text-slate-100">
                        {new Date(liveVerification.createdAt).toLocaleString('es-AR')}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-canvas/80 p-3">
                      <dt className="text-slate-400">Billetera docente vinculada (manage_data)</dt>
                      <dd className="mt-1 break-all font-mono text-verify-400">
                        {liveVerification.educatorWallet ?? 'No declarada'}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-canvas/80 p-3">
                      <dt className="text-slate-400">Cuenta emisora MagistraPass</dt>
                      <dd className="mt-1 break-all font-mono text-slate-300">
                        {liveVerification.issuerPublicKey}
                      </dd>
                    </div>
                    {liveVerification.credentialDigestHex && (
                      <div className="rounded-lg border border-slate-800 bg-canvas/80 p-3 sm:col-span-2">
                        <dt className="text-slate-400">Digest SHA-256 registrado on-chain</dt>
                        <dd className="mt-1 break-all font-mono text-slate-300">
                          {liveVerification.credentialDigestHex}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}

              {credential && <CredentialPassCard credential={credential} />}

              {!credential && !liveVerification && !verifyingLive && (
                <div className="rounded-xl border border-dashed border-slate-700 bg-canvas/70 p-6 text-center">
                  <p className="text-sm font-medium text-slate-200">
                    Emití una credencial en Stellar Testnet o pegá un hash arriba para consultarlo
                    en vivo contra Stellar Horizon.
                  </p>
                  <button
                    type="button"
                    onClick={() => setRoute('marketplace')}
                    className="mt-4 rounded-lg bg-cobalt-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cobalt-500"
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

      <UserGuideModal
        open={guideModalOpen}
        onClose={() => setGuideModalOpen(false)}
        onNavigate={setRoute}
      />

      <footer className="border-t border-slate-800/80 bg-surface/50 px-4 py-5 text-center text-xs text-slate-400">
        <p className="font-medium text-slate-300">
          © 2026 MagistraPass · Autoría: Elsa Miranda — CEO de MagistraPass · Todos los derechos
          reservados
        </p>
        <p className="mt-1 text-[11px] text-slate-500">
          Plataforma exclusiva para docentes activos ·{' '}
          {isSupabaseConfigured()
            ? 'Persistencia sincronizada con Supabase RLS (sin claves privadas)'
            : 'Progreso guardado automáticamente en este navegador · Listo para Supabase RLS'}
        </p>
      </footer>
    </div>
  );
}
