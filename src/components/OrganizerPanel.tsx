import { useState, type FormEvent } from 'react';
import {
  Briefcase,
  Calendar,
  Check,
  Copy,
  MapPin,
  Plus,
  QrCode,
  Users,
} from 'lucide-react';
import { createOrganizerCohort } from '../services/organizer';
import type { CourseTrack, EducatorSession, OrganizerCohort } from '../types/magistrapass';
import { OrganizerAnalyticsGraphics } from './DashboardVisualGraphics';

interface OrganizerPanelProps {
  session: EducatorSession;
  cohorts: OrganizerCohort[];
  onCreateCohort: (cohort: OrganizerCohort) => void;
  onOpenGateVerify: () => void;
}

const TRACK_OPTIONS: CourseTrack[] = ['IA', 'Blockchain y Tokenización', 'Ley 7018 (EDI)'];

export function OrganizerPanel({
  session,
  cohorts,
  onCreateCohort,
  onOpenGateVerify,
}: OrganizerPanelProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [track, setTrack] = useState<CourseTrack>('IA');
  const [dateLabel, setDateLabel] = useState('');
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState('40');
  const [error, setError] = useState<string | null>(null);
  const [copiedCohortId, setCopiedCohortId] = useState<string | null>(null);

  const totalEnrolled = cohorts.reduce((acc, item) => acc + item.enrolledEducators, 0);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const nextCohort = createOrganizerCohort({
        title,
        track,
        dateLabel,
        location,
        capacity: Number(capacity),
        createdBy: session.fullName,
      });
      onCreateCohort(nextCohort);
      setTitle('');
      setDateLabel('');
      setLocation('');
      setCapacity('40');
      setFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la cohorte.');
    }
  }

  async function handleCopyCohortLink(cohortId: string) {
    if (typeof window === 'undefined' || !navigator.clipboard) return;
    const shareUrl = `${window.location.origin}/?verify=1&cohort=${encodeURIComponent(cohortId)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedCohortId(cohortId);
      setTimeout(() => setCopiedCohortId(null), 2000);
    } catch {
      setCopiedCohortId(null);
    }
  }

  return (
    <section className="space-y-6">
      <OrganizerAnalyticsGraphics cohorts={cohorts} />

      <div className="rounded-2xl border border-brandGold-400/25 bg-surface p-6 shadow-lg shadow-black/20">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/25">
              <Briefcase className="h-3.5 w-3.5" />
              Perfil Organizador
            </div>
            <h1 className="mt-2.5 font-serif text-2xl font-medium text-slate-50 sm:text-3xl">
              Gestión de Cohortes y Validación QR
            </h1>
            <p className="mt-1 max-w-xl text-sm text-slate-300">
              Creá formaciones para docentes activos y validá credenciales verificables en puerta
              sin integraciones previas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenGateVerify}
              className="inline-flex items-center gap-1.5 rounded-xl bg-verify-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-verify-500"
            >
              <QrCode className="h-4 w-4" />
              Validar QR en puerta
            </button>
            <button
              type="button"
              onClick={() => setFormOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cobalt-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-cobalt-500"
            >
              <Plus className="h-4 w-4" />
              {formOpen ? 'Cerrar formulario' : 'Nueva cohorte'}
            </button>
          </div>
        </div>

        {/* Compact metrics */}
        <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-800 pt-5 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-canvas/70 px-4 py-3">
            <span className="text-xs text-slate-400">Cohortes activas</span>
            <p className="mt-0.5 text-xl font-bold text-slate-50">{cohorts.length}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-canvas/70 px-4 py-3">
            <span className="text-xs text-slate-400">Docentes inscriptos</span>
            <p className="mt-0.5 text-xl font-bold text-verify-400">{totalEnrolled}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-canvas/70 px-4 py-3">
            <span className="text-xs text-slate-400">Organizador responsable</span>
            <p className="mt-0.5 truncate text-sm font-semibold text-slate-100">
              {session.fullName}
            </p>
          </div>
        </div>

        {/* Create cohort collapsible form */}
        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="mt-5 space-y-4 rounded-xl border border-slate-700/80 bg-canvas/80 p-5"
          >
            <h2 className="text-sm font-semibold text-slate-100">
              Publicar nueva formación docente
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="cohort-title" className="block text-xs font-medium text-slate-300">
                  Título de la cohorte o taller
                </label>
                <input
                  id="cohort-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Taller Práctico de IA para Docentes de Secundaria"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-surface px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cobalt-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label htmlFor="cohort-track" className="block text-xs font-medium text-slate-300">
                  Eje temático
                </label>
                <select
                  id="cohort-track"
                  value={track}
                  onChange={(e) => setTrack(e.target.value as CourseTrack)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-surface px-3 py-2 text-sm text-slate-100 focus:border-cobalt-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                >
                  {TRACK_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="cohort-date" className="block text-xs font-medium text-slate-300">
                  Fecha y horario
                </label>
                <input
                  id="cohort-date"
                  type="text"
                  value={dateLabel}
                  onChange={(e) => setDateLabel(e.target.value)}
                  placeholder="Ej. Jue 28 Dic · 18:00 hs"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-surface px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cobalt-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label htmlFor="cohort-location" className="block text-xs font-medium text-slate-300">
                  Lugar o modalidad
                </label>
                <input
                  id="cohort-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ej. Casa de la Cultura / Virtual"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-surface px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cobalt-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label htmlFor="cohort-capacity" className="block text-xs font-medium text-slate-300">
                  Cupo docente
                </label>
                <input
                  id="cohort-capacity"
                  type="number"
                  min={5}
                  max={500}
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-surface px-3 py-2 text-sm text-slate-100 focus:border-cobalt-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300"
              >
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-cobalt-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cobalt-500"
              >
                Crear cohorte
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Cohorts grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {cohorts.map((cohort) => (
          <article
            key={cohort.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-surface p-5 shadow-lg shadow-black/20"
          >
            <div>
              <span className="inline-block rounded-md bg-blue-500/15 px-2 py-0.5 text-xs font-semibold text-blue-300 ring-1 ring-blue-400/20">
                {cohort.track}
              </span>
              <h3 className="mt-2.5 text-base font-bold text-slate-50">{cohort.title}</h3>

              <div className="mt-3 space-y-1.5 text-xs text-slate-400">
                <p className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-slate-500" />
                  {cohort.dateLabel}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-slate-500" />
                  {cohort.location}
                </p>
                <p className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5 text-verify-400" />
                  <span>
                    <strong className="text-slate-200">{cohort.enrolledEducators}</strong> /{' '}
                    {cohort.capacity} docentes
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3.5">
              <button
                type="button"
                onClick={onOpenGateVerify}
                className="inline-flex items-center gap-1.5 rounded-lg bg-verify-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-verify-500"
              >
                <QrCode className="h-3.5 w-3.5" />
                Escanear / Validar QR
              </button>
              <button
                type="button"
                onClick={() => void handleCopyCohortLink(cohort.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-canvas px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                {copiedCohortId === cohort.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-verify-400" />
                    Enlace copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copiar enlace
                  </>
                )}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
