import { afterEach, describe, expect, it } from 'vitest';
import { getDeterministicPollarPublicKeyForEmail, signInWithPollar } from '../services/pollar';
import {
  clearLocalEducatorState,
  getSavedPollarUserRole,
  isValidUserRole,
  savePollarUserRole,
} from '../services/storage';
import { isValidStellarPublicKey } from '../services/workflow';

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

describe('Pollar login first-time role onboarding (organizador | asistente)', () => {
  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
  });

  it('requires role selection only on first registration and remembers it after sign-out', () => {
    const memoryStorage = createMemoryStorage();
    (globalThis as { window?: { localStorage: Storage } }).window = {
      localStorage: memoryStorage,
    };

    const walletKey = getDeterministicPollarPublicKeyForEmail('elsa@magistrapass.app');
    expect(isValidStellarPublicKey(walletKey)).toBe(true);

    // First-time user has no saved role yet
    expect(getSavedPollarUserRole(walletKey)).toBeNull();

    // User picks 'organizador' on first sign-up
    savePollarUserRole(walletKey, 'organizador');
    expect(getSavedPollarUserRole(walletKey)).toBe('organizador');

    // Clearing active session state (sign-out) must preserve the registered role
    clearLocalEducatorState();
    expect(getSavedPollarUserRole(walletKey)).toBe('organizador');

    // A different account still starts with no saved role
    const otherKey = getDeterministicPollarPublicKeyForEmail('docente2@magistrapass.app');
    expect(getSavedPollarUserRole(otherKey)).toBeNull();
    savePollarUserRole(otherKey, 'asistente');
    expect(getSavedPollarUserRole(otherKey)).toBe('asistente');
  });

  it('validates allowed roles and attaches role to Pollar session', async () => {
    expect(isValidUserRole('organizador')).toBe(true);
    expect(isValidUserRole('asistente')).toBe(true);
    expect(isValidUserRole('admin')).toBe(false);
    expect(isValidUserRole('student')).toBe(false);
    expect(isValidUserRole(null)).toBe(false);

    const session = await signInWithPollar({
      fullName: 'Prof. Laura Fernández',
      email: 'laura@docente.edu.ar',
      institution: 'ISFD',
      specialty: 'Educación Digital',
      provider: 'pollar-email',
      role: 'organizador',
    });

    expect(session.role).toBe('organizador');
    expect(isValidStellarPublicKey(session.stellarPublicKey)).toBe(true);
  });
});
