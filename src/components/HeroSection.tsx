import {
  ArrowDown,
  Award,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  Landmark,
  QrCode,
  ShieldCheck,
  Sparkles,
  Unlock,
  Wallet,
} from 'lucide-react';
import type { AppRoute, EducatorSession } from '../types/magistrapass';

interface HeroSectionProps {
  session: EducatorSession | null;
  coursePurchased: boolean;
  onOpenAuth: () => void;
  onNavigate: (route: AppRoute) => void;
  onOpenAssistant: () => void;
}

export function HeroSection({
  session,
  coursePurchased,
  onOpenAuth,
  onNavigate,
  onOpenAssistant,
}: HeroSectionProps) {
  function scrollToCatalog() {
    const el = document.getElementById('catalogo-cursos');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface via-[#0D1633] to-canvas p-6 shadow-2xl shadow-black/40 sm:p-10">
      {/* Subtle ambient glows matched to the MagistraPass cyan + gold logo */}
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brandCyan-400/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-brandGold-400/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        {/* Left: Teacher-first value proposition */}
        <div>
          <div className="mb-5 inline-flex items-center gap-3 rounded-2xl border border-[#1E2E5C] bg-canvas/80 px-3.5 py-2 shadow-inner shadow-black/30">
            <img
              src="/logo.jpeg"
              alt="MagistraPass — Credenciales Docentes"
              className="h-10 w-10 rounded-xl object-cover ring-1 ring-brandGold-400/35"
            />
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-ink">
                Magistra<span className="text-brandGold-400">Pass</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-brandCyan-300/90">
                Credenciales Docentes en Stellar
              </span>
            </div>
          </div>

          <h1 className="font-serif text-3xl font-medium leading-[1.12] tracking-tight text-ink sm:text-5xl">
            Formación docente con respaldo real, no un PDF más.
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Cursos cortos de IA, Tecnología y Ley 7018 que terminan en una credencial verificable
            por QR, recursos listos para el aula y tu Pase Cultural.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={scrollToCatalog}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cobalt-600 to-brandCyan-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cobalt-600/30 transition hover:from-cobalt-500 hover:to-brandCyan-400"
            >
              Explorar cursos
              <ArrowDown className="h-4 w-4" />
            </button>

            {session ? (
              session.role === 'organizador' ? (
                <button
                  type="button"
                  onClick={() => onNavigate('organizer')}
                  className="inline-flex items-center gap-2 rounded-xl border border-brandGold-400/40 bg-brandGold-400/10 px-5 py-3 text-sm font-semibold text-brandGold-300 transition hover:bg-brandGold-400/20"
                >
                  <Briefcase className="h-4 w-4 text-brandGold-400" />
                  Panel Organizador
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate(coursePurchased ? 'course' : 'credential')}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#1E2E5C] bg-canvas/80 px-5 py-3 text-sm font-semibold text-ink transition hover:border-brandCyan-400/40 hover:bg-surfaceAlt"
                >
                  <BookOpen className="h-4 w-4 text-brandCyan-400" />
                  {coursePurchased ? 'Continuar mi curso' : 'Ver mi credencial'}
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex items-center gap-2 rounded-xl border border-[#1E2E5C] bg-canvas/80 px-5 py-3 text-sm font-semibold text-ink transition hover:border-brandGold-400/45 hover:bg-surfaceAlt"
              >
                <Wallet className="h-4 w-4 text-brandGold-400" />
                Ingresar con correo o Google
              </button>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-verify-400" />
              Exclusivo para docentes activos (+18)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-verify-400" />
              Sin claves ni frases semilla
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-verify-400" />
              Cero datos de alumnos
            </span>
          </div>
        </div>

        {/* Right: Visual focal point — tangible preview of what the educator earns */}
        <div className="relative">
          <div className="overflow-hidden rounded-2xl border border-[#24376B]/90 bg-canvas/95 shadow-2xl shadow-black/50 backdrop-blur">
            <div className="border-b border-[#1E2E5C] bg-gradient-to-r from-[#10214B] via-[#122657] to-[#1A2644] px-5 py-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brandCyan-400/15 px-2.5 py-1 text-[11px] font-semibold text-brandCyan-300 ring-1 ring-brandCyan-400/30">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Credencial verificable
                </span>
                <span className="font-mono text-[11px] text-brandGold-300/90">
                  Verificable por QR
                </span>
              </div>

              <div className="mt-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="font-serif text-xl font-medium leading-snug text-ink">
                    Docente Certificado en IA
                  </p>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Validación pública instantánea para tu CV
                  </p>
                </div>
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-ink text-canvas shadow-inner ring-1 ring-brandGold-400/40"
                  aria-hidden="true"
                >
                  <QrCode className="h-9 w-9" />
                </div>
              </div>
            </div>

            <div className="space-y-2.5 p-4">
              <p className="text-[11px] font-medium text-slate-400">
                Al completar tu curso, desbloqueás automáticamente:
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="flex items-center gap-2.5 rounded-xl border border-[#1E2E5C] bg-surfaceAlt/70 px-3 py-2.5">
                  <Unlock className="h-4 w-4 shrink-0 text-brandCyan-400" />
                  <div>
                    <p className="text-xs font-semibold text-ink">Toolkit de Aula</p>
                    <p className="text-[11px] text-slate-400">Rúbricas y prompts</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl border border-brandGold-400/25 bg-brandGold-400/5 px-3 py-2.5">
                  <Landmark className="h-4 w-4 shrink-0 text-brandGold-400" />
                  <div>
                    <p className="text-xs font-semibold text-ink">Pase Cultural</p>
                    <p className="text-[11px] text-slate-400">Casa de la Cultura</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive nudge to try the AI assistant */}
          <button
            type="button"
            onClick={onOpenAssistant}
            className="mt-3 flex w-full items-center justify-between gap-3 rounded-xl border border-brandCyan-400/25 bg-brandCyan-400/10 px-4 py-2.5 text-left transition hover:border-brandCyan-400/45 hover:bg-brandCyan-400/15"
          >
            <div className="flex items-center gap-2.5">
              <Bot className="h-4 w-4 shrink-0 text-brandCyan-300" />
              <span className="text-xs font-medium text-slate-200">
                ¿Dudas sobre qué curso elegir? Consultá al Asistente IA
              </span>
            </div>
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-brandGold-400" />
          </button>
        </div>
      </div>

      {/* Compact 4-step journey */}
      <div className="relative mt-8 grid grid-cols-2 gap-3 border-t border-[#1E2E5C]/80 pt-6 sm:grid-cols-4">
        {[
          { icon: BookOpen, step: '1', label: 'Elegís tu curso' },
          { icon: Bot, step: '2', label: 'Aplicás con IA' },
          { icon: Award, step: '3', label: 'Recibís tu QR' },
          { icon: Unlock, step: '4', label: 'Usás tu Toolkit' },
        ].map(({ icon: Icon, step, label }) => (
          <div key={step} className="flex items-center gap-2.5 text-xs text-slate-300">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surfaceAlt/90 text-brandCyan-300 ring-1 ring-brandCyan-400/25">
              <Icon className="h-3.5 w-3.5" />
            </span>
            <div>
              <span className="block text-[10px] font-medium text-brandGold-400/80">
                Paso {step}
              </span>
              <span className="font-semibold text-ink">{label}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
