import { afterEach, describe, expect, it } from 'vitest';
import {
  createOrganizerCohort,
  DEFAULT_ORGANIZER_COHORTS,
  loadOrganizerCohorts,
  saveOrganizerCohorts,
} from '../services/organizer';
import { hasForbiddenStateContent } from '../services/workflow';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('Organizer cohort management & educator-only invariants', () => {
  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
  });

  it('validates and creates an educator cohort with bounded capacity and zero forbidden fields', () => {
    expect(() =>
      createOrganizerCohort({
        title: 'IA',
        track: 'IA',
        dateLabel: 'Sáb 20 Dic',
        location: 'Virtual',
        capacity: 30,
        createdBy: 'Elsa Miranda',
      })
    ).toThrow();

    const cohort = createOrganizerCohort({
      title: 'Taller de IA Generativa para Docentes',
      track: 'IA',
      dateLabel: 'Vie 26 Dic · 18:00 hs',
      location: 'Casa de la Cultura',
      capacity: 999,
      createdBy: 'Elsa Miranda',
    });

    expect(cohort.capacity).toBe(500);
    expect(cohort.enrolledEducators).toBe(0);
    expect(hasForbiddenStateContent(cohort)).toBe(false);
  });

  it('persists and reloads organizer cohorts cleanly', () => {
    const memoryStorage = createMemoryStorage();
    (globalThis as { window?: { localStorage: Storage } }).window = {
      localStorage: memoryStorage,
    };

    expect(loadOrganizerCohorts()).toEqual(DEFAULT_ORGANIZER_COHORTS);

    const custom = createOrganizerCohort({
      title: 'Jornada Ley 7018 (EDI)',
      track: 'Ley 7018 (EDI)',
      dateLabel: 'Lun 29 Dic · 17:00 hs',
      location: 'Híbrido',
      capacity: 45,
      createdBy: 'Elsa Miranda',
    });

    const updated = [custom, ...DEFAULT_ORGANIZER_COHORTS];
    saveOrganizerCohorts(updated);
    expect(loadOrganizerCohorts()).toEqual(updated);
  });
});
