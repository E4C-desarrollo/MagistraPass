import type { CourseTrack, OrganizerCohort } from '../types/magistrapass';

const ORGANIZER_COHORTS_KEY = 'magistrapass:v1:organizer_cohorts';

export const DEFAULT_ORGANIZER_COHORTS: OrganizerCohort[] = [
  {
    id: 'coh-ia-caba-01',
    title: 'Jornada Práctica: IA para Planificación Docente',
    track: 'IA',
    dateLabel: 'Sáb 20 Dic · 10:00 hs',
    location: 'Casa de la Cultura / Híbrido',
    capacity: 40,
    enrolledEducators: 28,
    createdBy: 'Equipo Organizador MagistraPass',
  },
  {
    id: 'coh-edi-7018-02',
    title: 'Taller Ley 7018 (EDI) para Directivos y FPD',
    track: 'Ley 7018 (EDI)',
    dateLabel: 'Mar 23 Dic · 18:30 hs',
    location: 'Encuentro Virtual en Vivo',
    capacity: 60,
    enrolledEducators: 41,
    createdBy: 'Equipo Organizador MagistraPass',
  },
];

export interface CreateCohortInput {
  title: string;
  track: CourseTrack;
  dateLabel: string;
  location: string;
  capacity: number;
  createdBy: string;
}

export function createOrganizerCohort(input: CreateCohortInput): OrganizerCohort {
  const title = input.title.trim();
  const dateLabel = input.dateLabel.trim() || 'Fecha a confirmar';
  const location = input.location.trim() || 'Modalidad híbrida';
  const capacity = Number.isFinite(input.capacity) ? Math.min(Math.max(Math.round(input.capacity), 5), 500) : 30;

  if (title.length < 4) {
    throw new Error('Ingresá un título de al menos 4 caracteres para la formación.');
  }

  return {
    id: `coh_${Date.now().toString(36)}`,
    title: title.slice(0, 120),
    track: input.track,
    dateLabel: dateLabel.slice(0, 60),
    location: location.slice(0, 80),
    capacity,
    enrolledEducators: 0,
    createdBy: input.createdBy.trim() || 'Organizador MagistraPass',
  };
}

export function loadOrganizerCohorts(): OrganizerCohort[] {
  if (typeof window === 'undefined') return DEFAULT_ORGANIZER_COHORTS;
  try {
    const raw = window.localStorage.getItem(ORGANIZER_COHORTS_KEY);
    if (!raw) return DEFAULT_ORGANIZER_COHORTS;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_ORGANIZER_COHORTS;
    }
    return parsed as OrganizerCohort[];
  } catch {
    return DEFAULT_ORGANIZER_COHORTS;
  }
}

export function saveOrganizerCohorts(cohorts: OrganizerCohort[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ORGANIZER_COHORTS_KEY, JSON.stringify(cohorts));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}
