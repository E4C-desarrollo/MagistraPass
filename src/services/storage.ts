import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  CheckoutReceipt,
  EducatorSession,
  StellarCredential,
  UserRole,
} from '../types/magistrapass';
import { isSafeEducatorPhotoDataUrl } from './educatorPhoto';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';
const STORAGE_KEY = 'magistrapass:v1:educator_state';
const ROLE_REGISTRY_KEY = 'magistrapass:v1:pollar_user_roles';

let cachedSupabaseClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return SUPABASE_URL.length > 0 && SUPABASE_ANON_KEY.length > 0;
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedSupabaseClient) {
    cachedSupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return cachedSupabaseClient;
}

/**
 * Strictly public & educator-scoped persisted state.
 * Security rule: NEVER store private keys, secret seeds, mnemonics, or student PII.
 */
export interface PersistedEducatorState {
  session: EducatorSession | null;
  selectedCourseId: string | null;
  receipt: CheckoutReceipt | null;
  completedModuleIds: string[];
  moduleNotes: Record<string, string>;
  credential: StellarCredential | null;
  educatorPhotoUrl?: string;
}

export function loadLocalEducatorState(): PersistedEducatorState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedEducatorState>;
    if (!parsed || typeof parsed !== 'object') return null;

    const safePhoto = isSafeEducatorPhotoDataUrl(parsed.educatorPhotoUrl)
      ? parsed.educatorPhotoUrl
      : undefined;

    return {
      session: parsed.session ?? null,
      selectedCourseId: typeof parsed.selectedCourseId === 'string' ? parsed.selectedCourseId : null,
      receipt: parsed.receipt ?? null,
      completedModuleIds: Array.isArray(parsed.completedModuleIds)
        ? parsed.completedModuleIds.filter((id): id is string => typeof id === 'string')
        : [],
      moduleNotes:
        parsed.moduleNotes && typeof parsed.moduleNotes === 'object' ? parsed.moduleNotes : {},
      credential: parsed.credential ?? null,
      ...(safePhoto ? { educatorPhotoUrl: safePhoto } : {}),
    };
  } catch {
    return null;
  }
}

export function saveLocalEducatorState(state: PersistedEducatorState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function clearLocalEducatorState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export async function signOutSupabase(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    await client.auth.signOut();
  } catch {
    // Non-blocking
  }
}

export function isValidUserRole(value: unknown): value is UserRole {
  return value === 'organizador' || value === 'asistente';
}

function loadRoleRegistry(): Record<string, UserRole> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ROLE_REGISTRY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: Record<string, UserRole> = {};
    for (const [key, val] of Object.entries(parsed)) {
      if (isValidUserRole(val)) {
        clean[key] = val;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

/**
 * Looks up whether a Pollar public Stellar address has already completed first-time role onboarding.
 * Persists across sign-outs so returning users are NOT asked to pick their role again.
 */
export function getSavedPollarUserRole(stellarPublicKey: string): UserRole | null {
  const normalized = stellarPublicKey.trim();
  if (!normalized) return null;
  const registry = loadRoleRegistry();
  return registry[normalized] ?? null;
}

export function savePollarUserRole(stellarPublicKey: string, role: UserRole): void {
  if (typeof window === 'undefined') return;
  const normalized = stellarPublicKey.trim();
  if (!normalized || !isValidUserRole(role)) return;
  try {
    const registry = loadRoleRegistry();
    registry[normalized] = role;
    window.localStorage.setItem(ROLE_REGISTRY_KEY, JSON.stringify(registry));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

/**
 * Best-effort RLS-protected sync to Supabase when VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
 * are configured and an authenticated Supabase user session exists.
 */
export async function syncEducatorProfileToSupabase(session: EducatorSession): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    const {
      data: { user },
    } = await client.auth.getUser();
    if (!user) return;

    await client.from('educator_profiles').upsert(
      {
        id: user.id,
        full_name: session.fullName,
        email: session.email,
        institution: session.institution,
        specialty: session.specialty,
        stellar_public_key: session.stellarPublicKey,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
  } catch {
    // Non-blocking: local persistence guarantees continuity
  }
}

export async function syncEnrollmentToSupabase(receipt: CheckoutReceipt): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    const {
      data: { user },
    } = await client.auth.getUser();
    if (!user) return;

    await client.from('course_enrollments').upsert(
      {
        educator_id: user.id,
        course_id: receipt.courseId,
        amount_usdc: receipt.amountUsdc,
        payment_tx_hash: receipt.paymentTxHash,
        paid_at: receipt.paidAt,
      },
      { onConflict: 'educator_id,course_id' }
    );
  } catch {
    // Non-blocking
  }
}

export async function syncModuleProgressToSupabase(params: {
  courseId: string;
  moduleId: string;
  completed: boolean;
  educatorNote: string;
}): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    const {
      data: { user },
    } = await client.auth.getUser();
    if (!user) return;

    await client.from('module_progress').upsert(
      {
        educator_id: user.id,
        course_id: params.courseId,
        module_id: params.moduleId,
        completed: params.completed,
        educator_note: params.educatorNote,
        completed_at: params.completed ? new Date().toISOString() : null,
      },
      { onConflict: 'educator_id,course_id,module_id' }
    );
  } catch {
    // Non-blocking
  }
}

export async function syncCredentialToSupabase(credential: StellarCredential): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    const {
      data: { user },
    } = await client.auth.getUser();
    if (!user) return;

    const { data: credRow } = await client
      .from('stellar_credentials')
      .upsert(
        {
          verification_code: credential.verificationCode,
          educator_id: user.id,
          course_id: credential.courseId,
          credential_title: credential.credentialTitle,
          stellar_public_key: credential.stellarPublicKey,
          stellar_network: credential.network === 'Stellar Mainnet' ? 'mainnet' : 'testnet',
          transaction_hash: credential.transactionHash,
          issued_at: credential.issuedAt,
        },
        { onConflict: 'educator_id,course_id' }
      )
      .select('id')
      .single();

    if (credRow?.id) {
      await client.from('toolkit_entitlements').upsert(
        {
          educator_id: user.id,
          credential_id: credRow.id,
          toolkit_slug: `${credential.courseId}-classroom-toolkit`,
          unlocked_at: new Date().toISOString(),
        },
        { onConflict: 'educator_id,toolkit_slug' }
      );
    }
  } catch {
    // Non-blocking
  }
}
