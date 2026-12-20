import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Award,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  HelpCircle,
  Landmark,
  Laptop,
  Lock,
  LogOut,
  MapPin,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Unlock,
  Wallet,
} from 'lucide-react';
import { AIAssistantPanel } from './components/AIAssistantPanel';
import { CourseCard } from './components/CourseCard';
import { CredentialPassCard } from './components/CredentialPassCard';
import { CulturalPassCard } from './components/CulturalPassCard';
import {
  CourseProgressGraphics,
  CredentialLifecycleGraphics,
  CulturalPassGraphics,
  ToolkitUtilityGraphics,
  VerificationNetworkGraphics,
} from './components/DashboardVisualGraphics';
import { EducatorImpactGraphics } from './components/EducatorImpactGraphics';
import { EducatorPhotoUploader } from './components/EducatorPhotoUploader';
import { FreighterWalletButton } from './components/FreighterWalletButton';
import { HeroSection } from './components/HeroSection';
import { OrganizerPanel } from './components/OrganizerPanel';
import { PollarAuthModal } from './components/PollarAuthModal';
import { PollarRoleOnboardingModal } from './components/PollarRoleOnboardingModal';
import { useMagistraPollar } from './components/PollarRootProvider';
import { UserGuideModal } from './components/UserGuideModal';
import { VenueCheckInTicketCard } from './components/VenueCheckInTicketCard';
import {
  CLASSROOM_TOOLKIT_RESOURCES,
  CULTURAL_ALLIANCE_PARTNERS,
  FEATURED_COURSES,
} from './data/catalog';
import {
  createInPersonCheckInTicket,
  getCheckInRedeemedAt,
  parseCheckInSearchParams,
  redeemSingleUseCheckInTicket,
  type CheckInRedemptionResult,
  type ParsedCheckInParams,
} from './services/checkInTicket';
import { loadOrganizerCohorts, saveOrganizerCohorts } from './services/organizer';
import { executePollarCheckout, shortenStellarAddress } from './services/pollar';
import {
  convertArsToUsdc,
  DEFAULT_BNA_RATE,
  fetchBnaOfficialRate,
  formatArs,
  type BnaExchangeRate,
} from './services/rates';
import { issueStellarCredential, verifyStellarTransaction } from './services/stellar';
import {
  clearLocalEducatorState,
  getSavedPollarUserRole,
  isSupabaseConfigured,
  loadLocalEducatorState,
  saveLocalEducatorState,
  savePollarUserRole,
  signOutSupabase,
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
  InPersonCheckInTicket,
  LiveStellarVerification,
  OrganizerCohort,
  StellarCredential,
  UserRole,
} from './types/magistrapass';

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.has('tx') || params.has('verify') || params.has('checkin')) return 'verify';
    }
    return 'marketplace';
  });

  const pollar = useMagistraPollar();

  const initialPersisted = useMemo(() => loadLocalEducatorState(), []);

  const [session, setSession] = useState<EducatorSession | null>(
    () => initialPersisted?.session ?? null
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [roleOnboardingOpen, setRoleOnboardingOpen] = useState(false);
  const [guideModalOpen, setGuideModalOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [expandedToolkitIds, setExpandedToolkitIds] = useState<string[]>([]);
  const [organizerCohorts, setOrganizerCohorts] = useState<OrganizerCohort[]>(() =>
    loadOrganizerCohorts()
  );

  function handleCreateOrganizerCohort(cohort: OrganizerCohort) {
    setOrganizerCohorts((prev) => {
      const next = [cohort, ...prev];
      saveOrganizerCohorts(next);
      return next;
    });
  }

  // Sync live @pollar/react embedded wallet session when VITE_POLLAR_PUBLISHABLE_KEY is active
  useEffect(() => {
    if (!pollar.isLivePollar) return;

    if (pollar.isAuthenticated && pollar.walletAddress) {
      const savedRole = getSavedPollarUserRole(pollar.walletAddress);
      if (!savedRole) {
        setRoleOnboardingOpen(true);
      }

      setSession((prev) => {
        if (
          prev &&
          prev.stellarPublicKey === pollar.walletAddress &&
          prev.mode === 'live-pollar' &&
          (prev.role === savedRole || !savedRole)
        ) {
          return prev;
        }
        return {
          educatorId: `pollar_${pollar.walletAddress!.slice(0, 12)}`,
          fullName: prev?.fullName || 'Docente Verificado (Pollar)',
          email: prev?.email || 'docente@magistrapass.app',
          institution: prev?.institution || 'MagistraPass Educator',
          specialty: prev?.specialty || 'Formación Docente',
          ...(savedRole ? { role: savedRole } : prev?.role ? { role: prev.role } : {}),
          stellarPublicKey: pollar.walletAddress!,
          authProvider: pollar.walletProvider === 'google' ? 'pollar-google' : 'pollar-email',
          mode: 'live-pollar',
        };
      });
    } else if (!pollar.isAuthenticated) {
      setRoleOnboardingOpen(false);
      setSession((prev) => (prev?.mode === 'live-pollar' ? null : prev));
    }
  }, [pollar.isLivePollar, pollar.isAuthenticated, pollar.walletAddress, pollar.walletProvider]);

  function handleCompleteRoleOnboarding(params: { role: UserRole; fullName: string }) {
    if (!session) return;
    savePollarUserRole(session.stellarPublicKey, params.role);
    setSession((prev) =>
      prev
        ? {
            ...prev,
            role: params.role,
            fullName: params.fullName,
          }
        : prev
    );
    setRoleOnboardingOpen(false);
  }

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
  const [educatorPhotoUrl, setEducatorPhotoUrl] = useState<string | null>(
    () => initialPersisted?.educatorPhotoUrl ?? initialPersisted?.credential?.educatorPhotoUrl ?? null
  );
  const [issuingCredential, setIssuingCredential] = useState(false);
  const [issueError, setIssueError] = useState<string | null>(null);
  const [copiedToolkitId, setCopiedToolkitId] = useState<string | null>(null);
  const [logoutNotice, setLogoutNotice] = useState<string | null>(null);

  // Persist non-sensitive educator workflow state across refreshes (zero private keys)
  useEffect(() => {
    saveLocalEducatorState({
      session,
      selectedCourseId,
      receipt,
      completedModuleIds,
      moduleNotes,
      credential,
      ...(educatorPhotoUrl ? { educatorPhotoUrl } : {}),
    });
  }, [session, selectedCourseId, receipt, completedModuleIds, moduleNotes, credential, educatorPhotoUrl]);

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
  const [pendingCheckIn, setPendingCheckIn] = useState<ParsedCheckInParams | null>(() => {
    if (typeof window !== 'undefined') {
      return parseCheckInSearchParams(window.location.search);
    }
    return null;
  });
  const [checkInResult, setCheckInResult] = useState<CheckInRedemptionResult | null>(null);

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

  const inPersonCourses = useMemo(
    () => filteredCourses.filter((c) => c.modality === 'presencial'),
    [filteredCourses]
  );

  const virtualCourses = useMemo(
    () => filteredCourses.filter((c) => c.modality === 'virtual'),
    [filteredCourses]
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
      const baseReceipt: CheckoutReceipt = livePaymentHash
        ? {
            ...nextReceipt,
            paymentTxHash: livePaymentHash,
            provider: 'Pollar Checkout (Stellar)',
          }
        : nextReceipt;
      const origin =
        typeof window !== 'undefined' ? window.location.origin : 'https://magistrapass.vercel.app';
      const checkInTicket = createInPersonCheckInTicket({
        course,
        session,
        receipt: baseReceipt,
        origin,
      });
      const finalReceipt: CheckoutReceipt = checkInTicket
        ? { ...baseReceipt, checkInTicket }
        : baseReceipt;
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

  function handleEducatorPhotoChange(nextPhotoUrl: string | null) {
    setEducatorPhotoUrl(nextPhotoUrl);
    setCredential((prev) => {
      if (!prev) return prev;
      if (nextPhotoUrl) {
        return { ...prev, educatorPhotoUrl: nextPhotoUrl };
      }
      const { educatorPhotoUrl: _removed, ...rest } = prev;
      return rest;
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
      const credentialWithPhoto: StellarCredential = educatorPhotoUrl
        ? { ...issued, educatorPhotoUrl }
        : issued;
      setCredential(credentialWithPhoto);
      void syncCredentialToSupabase(credentialWithPhoto);
      setVerifyTxInput(credentialWithPhoto.transactionHash);
      void runLiveHorizonVerification(credentialWithPhoto.transactionHash);
    } catch (err) {
      setIssueError(
        err instanceof Error ? err.message : 'No se pudo emitir la credencial en Stellar Testnet.'
      );
    } finally {
      setIssuingCredential(false);
    }
  }

  function handleSimulateReceptionScan(ticket: InPersonCheckInTicket) {
    setPendingCheckIn({
      ticketId: ticket.ticketId,
      nonce: ticket.nonce,
      courseId: ticket.courseId,
    });
    setCheckInResult(null);
    setRoute('verify');
  }

  function handleRedeemCheckInAtReception() {
    if (!pendingCheckIn) return;
    const result = redeemSingleUseCheckInTicket({
      ticketId: pendingCheckIn.ticketId,
      nonce: pendingCheckIn.nonce,
      expectedTicket: receipt?.checkInTicket ?? null,
    });
    setCheckInResult(result);
    if (result.ok && result.usedAt && receipt?.checkInTicket?.ticketId === result.ticketId) {
      setReceipt((prev) =>
        prev && prev.checkInTicket
          ? {
              ...prev,
              checkInTicket: {
                ...prev.checkInTicket,
                status: 'used',
                usedAt: result.usedAt,
              },
            }
          : prev
      );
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

  function toggleToolkitPreview(id: string) {
    setExpandedToolkitIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleSignOut() {
    if (pollar.isLivePollar && pollar.isAuthenticated) {
      pollar.logout();
    }
    void signOutSupabase();
    clearLocalEducatorState();
    setRoleOnboardingOpen(false);
    setAssistantOpen(false);
    setSession(null);
    setReceipt(null);
    setCompletedModuleIds([]);
    setModuleNotes({});
    setCredential(null);
    setEducatorPhotoUrl(null);
    setRoute('marketplace');
    setLogoutNotice('Sesión cerrada correctamente.');
    window.setTimeout(() => setLogoutNotice(null), 3500);
  }

  const navItems: Array<{ id: AppRoute; label: string; badge?: string }> = [
    { id: 'marketplace', label: 'Catálogo' },
    {
      id: 'course',
      label: 'Mi Curso',
      badge: coursePurchased ? `${completedCount}/${activeCourse.modules.length}` : undefined,
    },
    {
      id: 'credential',
      label: 'Credencial',
      badge: credential ? 'Lista' : undefined,
    },
    {
      id: 'toolkit',
      label: 'Toolkit',
      badge: toolkitUnlocked ? 'Activo' : undefined,
    },
    {
      id: 'cultural-pass',
      label: 'Pase Cultural',
      badge: culturalPass ? 'Activo' : undefined,
    },
    ...(session?.role === 'organizador'
      ? [{ id: 'organizer' as AppRoute, label: 'Organizador', badge: 'Org' }]
      : []),
    { id: 'verify', label: 'Verificar' },
  ];

  return (
    <div className="min-h-screen bg-canvas text-slate-100">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-cobalt-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Saltar al contenido principal
      </a>
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#1E2E5C]/80 bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setRoute('marketplace')}
            className="flex items-center gap-2.5 text-left transition hover:opacity-95"
          >
            <img
              src="/logo.jpeg"
              alt="Logo de MagistraPass"
              className="h-10 w-10 rounded-xl object-cover ring-1 ring-brandCyan-400/35 shadow-md shadow-black/40"
            />
            <div className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-ink">
                Magistra<span className="text-brandGold-400">Pass</span>
              </span>
              <span className="hidden text-[9px] font-semibold uppercase tracking-[0.16em] text-brandCyan-300/80 sm:block">
                Credenciales Docentes
              </span>
            </div>
          </button>

          <nav className="flex flex-wrap items-center gap-1" aria-label="Flujo principal">
            {navItems.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRoute(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition sm:text-sm ${
                    active
                      ? 'bg-brandCyan-400/15 text-brandCyan-300 ring-1 ring-brandCyan-400/30'
                      : 'text-slate-400 hover:bg-surfaceAlt/80 hover:text-ink'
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2E5C] bg-canvas px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-brandGold-400/40 hover:bg-surfaceAlt hover:text-white"
              title="Abrir Centro de Ayuda y temas frecuentes"
            >
              <HelpCircle className="h-4 w-4 text-brandGold-400" />
              <span className="hidden sm:inline">Ayuda</span>
            </button>

            <FreighterWalletButton />

            {session ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (pollar.isLivePollar) pollar.openWalletBalanceModal();
                  }}
                  className="rounded-xl border border-slate-800 bg-canvas px-2.5 py-1 text-right transition hover:border-slate-700"
                  title={
                    pollar.isLivePollar
                      ? 'Ver balance y billetera en Pollar'
                      : session.stellarPublicKey
                  }
                >
                  <p className="text-xs font-semibold text-slate-100">
                    {session.fullName}
                    {session.role && (
                      <span
                        className={`ml-1.5 rounded px-1.5 py-0.5 text-[10px] font-semibold capitalize ${
                          session.role === 'organizador'
                            ? 'bg-amber-400/15 text-amber-200 ring-1 ring-amber-300/25'
                            : 'bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/25'
                        }`}
                      >
                        {session.role}
                      </span>
                    )}
                    {session.mode === 'live-pollar' && (
                      <span className="ml-1.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-verify-400">
                        Live
                      </span>
                    )}
                  </p>
                  <p className="font-mono text-[10px] text-verify-400">
                    {shortenStellarAddress(session.stellarPublicKey)}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-canvas px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200"
                  title="Cerrar sesión"
                  aria-label="Cerrar sesión"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Salir</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleOpenAuth}
                className="inline-flex items-center gap-1.5 rounded-lg bg-cobalt-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-cobalt-500 sm:text-sm"
              >
                <Wallet className="h-4 w-4" />
                Ingresar
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content — spacious single column, AI Assistant available on demand */}
      <main id="contenido-principal" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {logoutNotice && (
          <div
            role="status"
            className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-verify-400"
          >
            <span>{logoutNotice}</span>
            <button
              type="button"
              onClick={() => setLogoutNotice(null)}
              className="text-slate-400 hover:text-slate-200"
            >
              Cerrar
            </button>
          </div>
        )}
        <div className="space-y-10">
          {/* ROUTE 1: MARKETPLACE & CHECKOUT */}
          {route === 'marketplace' && (
            <>
              <HeroSection
                session={session}
                coursePurchased={coursePurchased}
                onOpenAuth={handleOpenAuth}
                onNavigate={setRoute}
                onOpenAssistant={() => setAssistantOpen(true)}
              />

              <EducatorImpactGraphics courses={FEATURED_COURSES} />

              <section id="catalogo-cursos" className="scroll-mt-24 space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl font-medium tracking-tight text-slate-50 sm:text-3xl">
                      Elegí tu próximo curso
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Valores en pesos argentinos · Ref. BNA:{' '}
                      <span className="font-medium text-verify-400">
                        {formatArs(bnaRate.sell)} / USD
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: `Todos (${FEATURED_COURSES.length})` },
                        {
                          id: 'IA',
                          label: `IA (${FEATURED_COURSES.filter((c) => c.track === 'IA').length})`,
                        },
                        {
                          id: 'Blockchain y Tokenización',
                          label: `Blockchain (${FEATURED_COURSES.filter((c) => c.track === 'Blockchain y Tokenización').length})`,
                        },
                        {
                          id: 'Ley 7018 (EDI)',
                          label: `Ley 7018 (${FEATURED_COURSES.filter((c) => c.track === 'Ley 7018 (EDI)').length})`,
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
                </div>

                <div className="space-y-9">
                  {/* Sección 1: Cursos Presenciales */}
                  {inPersonCourses.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-300/25">
                            <MapPin className="h-4 w-4" />
                          </span>
                          <div>
                            <h3 className="text-base font-semibold text-slate-100">
                              Cursos Presenciales
                            </h3>
                            <p className="text-xs text-slate-400">
                              Talleres prácticos en sede con acreditación QR en persona
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full bg-amber-400/10 px-2.5 py-0.5 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/20">
                          {inPersonCourses.length}{' '}
                          {inPersonCourses.length === 1 ? 'curso' : 'cursos'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        {inPersonCourses.map((course) => (
                          <CourseCard
                            key={course.id}
                            course={course}
                            bnaSellRate={bnaRate.sell}
                            isOwned={receipt?.courseId === course.id}
                            isCheckingOut={checkingOut && selectedCourseId === course.id}
                            isAuthenticated={Boolean(session)}
                            onCheckout={(courseId) => void handleCheckout(courseId)}
                            onOpenCourse={(courseId) => {
                              setSelectedCourseId(courseId);
                              setRoute('course');
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sección 2: Cursos Virtuales */}
                  {virtualCourses.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/25">
                            <Laptop className="h-4 w-4" />
                          </span>
                          <div>
                            <h3 className="text-base font-semibold text-slate-100">
                              Cursos Virtuales
                            </h3>
                            <p className="text-xs text-slate-400">
                              100% online a tu ritmo, con acompañamiento de IA y credencial QR
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-semibold text-blue-300 ring-1 ring-blue-400/25">
                          {virtualCourses.length}{' '}
                          {virtualCourses.length === 1 ? 'curso' : 'cursos'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        {virtualCourses.map((course) => (
                          <CourseCard
                            key={course.id}
                            course={course}
                            bnaSellRate={bnaRate.sell}
                            isOwned={receipt?.courseId === course.id}
                            isCheckingOut={checkingOut && selectedCourseId === course.id}
                            isAuthenticated={Boolean(session)}
                            onCheckout={(courseId) => void handleCheckout(courseId)}
                            onOpenCourse={(courseId) => {
                              setSelectedCourseId(courseId);
                              setRoute('course');
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </>
          )}

          {/* ROUTE 2: COURSE PLAYER */}
          {route === 'course' && (
            <section className="space-y-5">
              <CourseProgressGraphics
                course={activeCourse}
                completedCount={completedCount}
                coursePurchased={coursePurchased}
                hasCredential={Boolean(credential)}
              />

              {coursePurchased && receipt?.checkInTicket && (() => {
                const redeemedAt = getCheckInRedeemedAt(receipt.checkInTicket.ticketId);
                const syncedTicket: InPersonCheckInTicket = redeemedAt
                  ? { ...receipt.checkInTicket, status: 'used', usedAt: redeemedAt }
                  : receipt.checkInTicket;
                return (
                  <VenueCheckInTicketCard
                    ticket={syncedTicket}
                    onSimulateReceptionScan={handleSimulateReceptionScan}
                  />
                );
              })()}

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
              <CredentialLifecycleGraphics
                hasSession={Boolean(session)}
                coursePurchased={coursePurchased}
                courseCompleted={completedCount === activeCourse.modules.length}
                credential={credential}
              />

              <div className="rounded-2xl border border-[#1E2E5C]/80 bg-surface p-6 shadow-lg shadow-black/20">
                <h1 className="font-serif text-2xl font-medium text-slate-50 sm:text-3xl">
                  Credencial Verificable
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
                  Respaldo oficial en Stellar con enlace público y código QR para tu CV o
                  institución.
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

                    <EducatorPhotoUploader
                      educatorName={session?.fullName ?? 'Docente MagistraPass'}
                      photoUrl={educatorPhotoUrl}
                      onChange={handleEducatorPhotoChange}
                    />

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
                      onPhotoChange={handleEducatorPhotoChange}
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
            <div className="space-y-5">
              <ToolkitUtilityGraphics
                resources={CLASSROOM_TOOLKIT_RESOURCES}
                unlocked={toolkitUnlocked}
              />
              <section className="rounded-2xl border border-[#1E2E5C]/80 bg-surface p-6 shadow-lg shadow-black/20">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="font-serif text-2xl font-medium text-slate-50 sm:text-3xl">
                    Toolkit Docente
                  </h1>
                  <p className="mt-1 max-w-xl text-sm text-slate-300">
                    Rúbricas, secuencias didácticas y prompts listos para llevar mañana a tu aula.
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
                <div className="mt-6 space-y-3">
                  {CLASSROOM_TOOLKIT_RESOURCES.map((resource) => {
                    const isExpanded = expandedToolkitIds.includes(resource.id);
                    return (
                      <article
                        key={resource.id}
                        className="rounded-xl border border-slate-800 bg-surfaceAlt/60 p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="max-w-2xl">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-md bg-blue-500/15 px-2 py-0.5 text-xs font-semibold text-blue-300 ring-1 ring-blue-400/20">
                                {resource.category}
                              </span>
                              <span className="text-xs text-slate-400">
                                Ahorro: {resource.estimatedTimeSaved}
                              </span>
                            </div>
                            <h3 className="mt-1.5 text-base font-semibold text-slate-100">
                              {resource.title}
                            </h3>
                            <p className="mt-1 text-xs text-slate-400">{resource.description}</p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleToolkitPreview(resource.id)}
                              aria-expanded={isExpanded}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-canvas px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                            >
                              {isExpanded ? (
                                <>
                                  Ocultar
                                  <ChevronUp className="h-3.5 w-3.5" />
                                </>
                              ) : (
                                <>
                                  Ver plantilla
                                  <ChevronDown className="h-3.5 w-3.5" />
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleCopyToolkit(resource.id, resource.content)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-cobalt-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-cobalt-500"
                            >
                              {copiedToolkitId === resource.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-emerald-200" />
                                  Copiado
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  Copiar
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-lg border border-slate-800 bg-canvas p-4 font-sans text-xs leading-relaxed text-slate-300">
                            {resource.content}
                          </pre>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
              </section>
            </div>
          )}

          {/* ROUTE 5: EDUCATOR CULTURAL PASS (FUTURE 1 — ZERO-INTEGRATION QR FOR CULTURAL ALLIANCES) */}
          {route === 'cultural-pass' && (
            <div className="space-y-5">
              <CulturalPassGraphics
                partners={CULTURAL_ALLIANCE_PARTNERS}
                isActive={Boolean(culturalPass)}
              />
              <section className="space-y-6 rounded-2xl border border-[#1E2E5C]/80 bg-surface p-6 shadow-lg shadow-black/20">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <Landmark className="h-5 w-5 text-amber-300" />
                    <h1 className="font-serif text-2xl font-medium text-slate-50 sm:text-3xl">
                      Pase Cultural Docente
                    </h1>
                  </div>
                  <p className="mt-1.5 max-w-xl text-sm text-slate-300">
                    Validá tu condición de docente activo con un QR en{' '}
                    <strong className="font-semibold text-slate-100">Casa de la Cultura</strong> y
                    espacios aliados.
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
            </div>
          )}

          {/* ROUTE 7: ORGANIZER PANEL (ONLY FOR ORGANIZADOR ROLE) */}
          {route === 'organizer' && session?.role === 'organizador' && (
            <OrganizerPanel
              session={session}
              cohorts={organizerCohorts}
              onCreateCohort={handleCreateOrganizerCohort}
              onOpenGateVerify={() => {
                setIsCulturalVerifyContext(true);
                setRoute('verify');
              }}
            />
          )}

          {/* ROUTE 6: PUBLIC ZERO-INTEGRATION QR / LINK VERIFICATION (LIVE STELLAR HORIZON) */}
          {route === 'verify' && (
            <div className="space-y-5">
              <VerificationNetworkGraphics
                hasLiveResult={Boolean(liveVerification)}
                isVerified={Boolean(liveVerification?.verified)}
              />
              <section className="space-y-5 rounded-2xl border border-[#1E2E5C]/80 bg-surface p-6 shadow-lg shadow-black/20">
              {pendingCheckIn && (() => {
                const matchedCourse = FEATURED_COURSES.find((c) => c.id === pendingCheckIn.courseId);
                const alreadyUsedAt = getCheckInRedeemedAt(pendingCheckIn.ticketId);
                return (
                  <div className="space-y-3 rounded-xl border border-amber-400/35 bg-amber-400/10 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-amber-200">
                          Control de Recepción · QR de Uso Único
                        </p>
                        <h2 className="mt-1 text-base font-bold text-slate-50">
                          Entrada {pendingCheckIn.ticketId}
                          {matchedCourse ? ` — ${matchedCourse.title}` : ''}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPendingCheckIn(null);
                          setCheckInResult(null);
                        }}
                        className="text-xs text-amber-200/80 underline hover:text-amber-100"
                      >
                        Cerrar control
                      </button>
                    </div>

                    {checkInResult ? (
                      checkInResult.ok ? (
                        <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-4 py-3 text-xs text-emerald-200">
                          <strong className="font-semibold text-verify-400">
                            Ingreso registrado con éxito.
                          </strong>{' '}
                          Este QR quedó invalidado permanentemente (
                          {checkInResult.usedAt
                            ? new Date(checkInResult.usedAt).toLocaleString('es-AR')
                            : 'ahora'}
                          ).
                        </div>
                      ) : (
                        <div
                          role="alert"
                          className="rounded-lg border border-red-500/35 bg-red-500/15 px-4 py-3 text-xs text-red-200"
                        >
                          {checkInResult.reason === 'already-used'
                            ? `Acceso denegado: este QR de uso único ya fue utilizado el ${
                                checkInResult.usedAt
                                  ? new Date(checkInResult.usedAt).toLocaleString('es-AR')
                                  : 'registro previo'
                              }.`
                            : 'QR inválido o manipulado. Solicitá al docente mostrar su entrada original desde MagistraPass.'}
                        </div>
                      )
                    ) : alreadyUsedAt ? (
                      <div
                        role="alert"
                        className="rounded-lg border border-red-500/35 bg-red-500/15 px-4 py-3 text-xs text-red-200"
                      >
                        Este QR ya fue utilizado en recepción el{' '}
                        <strong>{new Date(alreadyUsedAt).toLocaleString('es-AR')}</strong>. No puede
                        volver a escanearse.
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-canvas/80 px-4 py-3">
                        <p className="text-xs text-slate-300">
                          Código válido y sin usar. Al confirmar, se registra la asistencia presencial
                          y el QR queda inutilizado.
                        </p>
                        <button
                          type="button"
                          onClick={handleRedeemCheckInAtReception}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-verify-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-verify-500"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Registrar ingreso (invalidar QR)
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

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
                  <h1 className="font-serif text-2xl font-medium text-slate-50 sm:text-3xl">
                    Verificación Pública
                  </h1>
                </div>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
                  Comprobá al instante si una credencial de MagistraPass es auténtica y está vigente
                  en el registro oficial de Stellar, sin crear cuentas ni pagar nada.
                </p>
              </div>

              <form onSubmit={handleVerifySubmit} className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={verifyTxInput}
                  onChange={(e) => setVerifyTxInput(e.target.value)}
                  aria-label="Código o hash de la credencial a verificar"
                  placeholder="Pegá el código o hash de la credencial (64 caracteres)…"
                  className="flex-1 rounded-lg border border-slate-700 bg-canvas px-3.5 py-2.5 font-mono text-xs text-slate-100 placeholder:font-sans placeholder:text-slate-500 focus:border-cobalt-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
                <button
                  type="submit"
                  disabled={verifyingLive || !verifyTxInput.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-cobalt-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cobalt-500 disabled:opacity-50"
                >
                  <Search className="h-4 w-4" />
                  {verifyingLive ? 'Verificando…' : 'Verificar credencial'}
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
                      <dt className="text-slate-400">Código de credencial</dt>
                      <dd className="mt-1 font-mono text-sm font-semibold text-slate-100">
                        {liveVerification.memo || '—'}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-canvas/80 p-3">
                      <dt className="text-slate-400">Fecha de emisión oficial</dt>
                      <dd className="mt-1 font-medium text-slate-100">
                        {new Date(liveVerification.createdAt).toLocaleString('es-AR')}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-canvas/80 p-3">
                      <dt className="text-slate-400">Cuenta docente verificada</dt>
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
                        <dt className="text-slate-400">Huella digital oficial (SHA-256)</dt>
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
            </div>
          )}
        </div>
      </main>

      {/* Floating Context-Aware AI Teaching Assistant */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
        {assistantOpen && (
          <div className="w-[min(380px,calc(100vw-2.5rem))]">
            <AIAssistantPanel
              context={aiContext}
              onNavigate={(target) => {
                setRoute(target);
                setAssistantOpen(false);
              }}
              onClose={() => setAssistantOpen(false)}
            />
          </div>
        )}

        <button
          type="button"
          onClick={() => setAssistantOpen((prev) => !prev)}
          aria-expanded={assistantOpen}
          className="inline-flex items-center gap-2 rounded-full border border-brandCyan-400/40 bg-gradient-to-r from-cobalt-600 to-brandCyan-500 px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-black/40 transition hover:from-cobalt-500 hover:to-brandCyan-400"
        >
          <Bot className="h-4 w-4" />
          <span>{assistantOpen ? 'Ocultar Asistente IA' : 'Asistente IA'}</span>
        </button>
      </div>

      <PollarAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(newSession) => setSession(newSession)}
      />

      <PollarRoleOnboardingModal
        open={roleOnboardingOpen && Boolean(session)}
        stellarPublicKey={session?.stellarPublicKey ?? ''}
        initialName={session?.fullName}
        onComplete={handleCompleteRoleOnboarding}
      />

      <UserGuideModal
        open={guideModalOpen}
        onClose={() => setGuideModalOpen(false)}
        onNavigate={setRoute}
      />

      <footer className="border-t border-[#1E2E5C]/80 bg-surface/60 px-4 py-6 text-center text-xs text-slate-400">
        <div className="mb-2.5 flex flex-wrap items-center justify-center gap-3">
          <div className="flex items-center gap-2">
            <img
              src="/logo.jpeg"
              alt="MagistraPass"
              className="h-7 w-7 rounded-lg object-cover ring-1 ring-brandCyan-400/30"
            />
            <span className="text-sm font-bold tracking-tight text-ink">
              Magistra<span className="text-brandGold-400">Pass</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setGuideModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-brandGold-400/30 bg-brandGold-400/10 px-3 py-1 text-xs font-semibold text-brandGold-300 transition hover:bg-brandGold-400/20"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Centro de Ayuda
          </button>
        </div>
        <p className="font-medium text-slate-300">
          © 2026 MagistraPass · Pablo Sebastián Gómez — Founder &amp; CTO · Elsa Gisela Miranda —
          Liderazgo Pedagógico y Comunicaciones · Todos los derechos reservados
        </p>
        <p className="mt-1 text-[11px] text-slate-500">
          Plataforma exclusiva para docentes activos (+18) ·{' '}
          {isSupabaseConfigured()
            ? 'Persistencia sincronizada con Supabase RLS (sin claves privadas)'
            : 'Progreso guardado automáticamente en este navegador · Listo para Supabase RLS'}
        </p>
      </footer>
    </div>
  );
}
