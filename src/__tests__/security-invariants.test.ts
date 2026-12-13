import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { sanitizeEducatorPrompt } from '../services/aiAssistant';
import {
  clearLocalEducatorState,
  loadLocalEducatorState,
  saveLocalEducatorState,
  type PersistedEducatorState,
} from '../services/storage';
import {
  hasForbiddenStateContent,
  isStellarSecretSeed,
  isValidStellarPublicKey,
} from '../services/workflow';

const VALID_PUBLIC_KEY = 'GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF';
const FAKE_SECRET_SEED = 'SAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF';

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

describe('Security & educator-only scope invariants', () => {
  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
  });

  it('persists only public educator workflow state with zero secret seeds or student PII', () => {
    const memoryStorage = createMemoryStorage();
    (globalThis as { window?: { localStorage: Storage } }).window = {
      localStorage: memoryStorage,
    };

    const validState: PersistedEducatorState = {
      session: {
        educatorId: 'edu_elsamiranda',
        fullName: 'Elsa Miranda',
        email: 'elsa@magistrapass.app',
        institution: 'Instituto Superior Docente',
        specialty: 'Educación Digital',
        stellarPublicKey: VALID_PUBLIC_KEY,
        authProvider: 'pollar-email',
        mode: 'testnet-demo',
      },
      selectedCourseId: 'ai-inicial-01',
      receipt: null,
      completedModuleIds: ['ai1-mod-1'],
      moduleNotes: { 'ai1-mod-1': 'Adaptar actividad a nivel secundario.' },
      credential: null,
    };

    saveLocalEducatorState(validState);
    const loaded = loadLocalEducatorState();

    expect(loaded).toEqual(validState);
    expect(isValidStellarPublicKey(loaded!.session!.stellarPublicKey)).toBe(true);
    expect(hasForbiddenStateContent(loaded)).toBe(false);

    // Detector catches both Stellar secret seeds (S...) and student/minor fields
    expect(isStellarSecretSeed(FAKE_SECRET_SEED)).toBe(true);
    expect(hasForbiddenStateContent({ secretSeed: FAKE_SECRET_SEED })).toBe(true);
    expect(hasForbiddenStateContent({ note: FAKE_SECRET_SEED })).toBe(true);
    expect(hasForbiddenStateContent({ student_id: 'stu_01', minor: true })).toBe(true);

    clearLocalEducatorState();
    expect(loadLocalEducatorState()).toBeNull();
  });

  it('enforces RLS, public-key-only Stellar addresses, and zero student/secret columns in supabase/schema.sql', () => {
    const schemaPath = resolve(process.cwd(), 'supabase', 'schema.sql');
    const schemaSql = readFileSync(schemaPath, 'utf8');
    // Strip SQL line comments so we audit actual DDL statements
    const ddlOnly = schemaSql
      .split(/\r?\n/)
      .filter((line) => !line.trim().startsWith('--'))
      .join('\n')
      .toLowerCase();

    const expectedTables = [
      'educator_profiles',
      'course_enrollments',
      'module_progress',
      'stellar_credentials',
      'toolkit_entitlements',
    ];

    for (const table of expectedTables) {
      expect(ddlOnly).toContain(`create table if not exists public.${table}`);
      expect(ddlOnly).toContain(`alter table public.${table} enable row level security`);
    }

    // Must enforce Stellar public key format (G...)
    expect(schemaSql).toContain("stellar_public_key ~ '^G[A-Z2-7]{55}$'");

    // Must never define private key, secret seed, mnemonic, student, or minor tables/columns
    expect(ddlOnly).not.toMatch(/\b(private_key|secret_seed|secret_key|mnemonic|seed_phrase)\b/);
    expect(ddlOnly).not.toMatch(/\b(student|students|student_id|minor|minors|alumno|alumnos)\b/);
  });

  it('sanitizes multiline educator prompts to prevent log/prompt injection (OWASP A03)', () => {
    const dirtyPrompt = '  Ayudame con\r\n\nuna rúbrica   docente\rpara Historia  ';
    expect(sanitizeEducatorPrompt(dirtyPrompt)).toBe('Ayudame con una rúbrica docente para Historia');

    const oversized = 'a'.repeat(800);
    expect(sanitizeEducatorPrompt(oversized)).toHaveLength(600);
  });
});
