import { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Laptop,
  Layers,
  MapPin,
  ShoppingBag,
} from 'lucide-react';
import { convertArsToUsdc, formatArs, formatUsdc } from '../services/rates';
import type { Course, CourseTrack } from '../types/magistrapass';

interface CourseCardProps {
  course: Course;
  bnaSellRate: number;
  isOwned: boolean;
  isCheckingOut: boolean;
  isAuthenticated: boolean;
  onCheckout: (courseId: string) => void;
  onOpenCourse: (courseId: string) => void;
}

const TRACK_STYLES: Record<CourseTrack, { badge: string; border: string }> = {
  IA: {
    badge: 'bg-brandCyan-400/15 text-brandCyan-300 ring-1 ring-brandCyan-400/30',
    border: 'hover:border-brandCyan-400/45',
  },
  'Blockchain y Tokenización': {
    badge: 'bg-cobalt-500/15 text-cobalt-400 ring-1 ring-cobalt-400/30',
    border: 'hover:border-cobalt-400/45',
  },
  'Ley 7018 (EDI)': {
    badge: 'bg-brandGold-400/15 text-brandGold-300 ring-1 ring-brandGold-400/35',
    border: 'hover:border-brandGold-400/45',
  },
};

export function CourseCard({
  course,
  bnaSellRate,
  isOwned,
  isCheckingOut,
  isAuthenticated,
  onCheckout,
  onOpenCourse,
}: CourseCardProps) {
  const [expanded, setExpanded] = useState(false);
  const usdcEquivalent = convertArsToUsdc(course.priceArs, bnaSellRate);
  const trackStyle = TRACK_STYLES[course.track];

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border border-[#1E2E5C]/80 bg-surface p-5 shadow-lg shadow-black/25 transition ${trackStyle.border}`}
    >
      <div>
        {/* Top meta row */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`rounded-md px-2 py-0.5 font-semibold ${trackStyle.badge}`}>
              {course.track}
            </span>
            <span className="rounded-md bg-slate-800/90 px-2 py-0.5 font-medium text-slate-300">
              {course.level}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            {course.durationHours} hs
          </span>
        </div>

        {/* Title & concise description */}
        <h3 className="mt-3 text-lg font-bold leading-snug text-slate-50">{course.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-300">
          {course.subtitle}
        </p>

        {/* Scannable highlights */}
        <div className="mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1 text-slate-300">
            {course.modality === 'presencial' ? (
              <MapPin className="h-3.5 w-3.5 text-amber-300" />
            ) : (
              <Laptop className="h-3.5 w-3.5 text-blue-300" />
            )}
            {course.venueLabel}
          </span>
          <span className="inline-flex items-center gap-1">
            <Layers className="h-3.5 w-3.5 text-slate-500" />
            {course.modules.length} módulos
          </span>
          <span className="inline-flex items-center gap-1">
            <Award className="h-3.5 w-3.5 text-verify-400" />
            Credencial QR + Toolkit
          </span>
        </div>

        {/* Progressive disclosure: expand pack & credential details on demand */}
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-blue-300 transition hover:text-blue-200"
        >
          {expanded ? (
            <>
              Ocultar detalles
              <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Ver qué incluye ({course.studyPackItems.length} recursos)
              <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>

        {expanded && (
          <div className="mt-3 space-y-2.5 rounded-xl border border-slate-800 bg-canvas/70 p-3.5 text-xs">
            <ul className="space-y-1.5 text-slate-300">
              {course.studyPackItems.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-verify-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="border-t border-slate-800/80 pt-2 text-[11px] text-slate-400">
              Credencial:{' '}
              <strong className="font-medium text-slate-200">{course.credentialTitle}</strong>
            </p>
          </div>
        )}
      </div>

      {/* Footer: Price + Action */}
      <div className="mt-5 flex items-end justify-between gap-3 border-t border-slate-800/80 pt-4">
        <div>
          <span className="block text-xl font-bold tracking-tight text-slate-50">
            {formatArs(course.priceArs)}
          </span>
          <span className="block text-[11px] font-medium text-verify-400">
            ≈ {formatUsdc(usdcEquivalent)} USDC
          </span>
        </div>

        {isOwned ? (
          <button
            type="button"
            onClick={() => onOpenCourse(course.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-verify-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-verify-500"
          >
            <BookOpen className="h-4 w-4" />
            Ir a mi curso
          </button>
        ) : (
          <button
            type="button"
            disabled={isCheckingOut}
            onClick={() => onCheckout(course.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cobalt-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-cobalt-500 disabled:opacity-60"
          >
            <ShoppingBag className="h-4 w-4" />
            {isCheckingOut
              ? 'Procesando…'
              : isAuthenticated
                ? 'Empezar curso'
                : 'Ingresar y empezar'}
          </button>
        )}
      </div>
    </article>
  );
}
