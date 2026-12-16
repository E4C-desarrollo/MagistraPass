import type {
  CheckoutReceipt,
  Course,
  EducatorSession,
  InPersonCheckInTicket,
} from '../types/magistrapass';

const REDEEMED_CHECKINS_KEY = 'magistrapass:v1:redeemed_checkins';
const TICKET_ID_RE = /^TKT-[A-Z0-9]{8}$/;
const NONCE_RE = /^[a-f0-9]{16,64}$/i;

export interface ParsedCheckInParams {
  ticketId: string;
  nonce: string;
  courseId: string;
}

export interface CheckInRedemptionResult {
  ok: boolean;
  ticketId: string;
  reason?: 'already-used' | 'invalid-format' | 'invalid-token';
  usedAt?: string;
}

function generateSingleUseNonce(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`.padEnd(32, '0').slice(0, 32);
}

function loadRedeemedRegistry(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(REDEEMED_CHECKINS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (TICKET_ID_RE.test(key) && typeof value === 'string') {
        clean[key] = value;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function saveRedeemedRegistry(registry: Record<string, string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(REDEEMED_CHECKINS_KEY, JSON.stringify(registry));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function getCheckInRedeemedAt(ticketId: string): string | null {
  if (!TICKET_ID_RE.test(ticketId)) return null;
  const registry = loadRedeemedRegistry();
  return registry[ticketId] ?? null;
}

/**
 * Generates a single-use venue check-in QR ticket strictly for in-person (`presencial`) courses.
 * Returns null for virtual courses.
 */
export function createInPersonCheckInTicket(params: {
  course: Course;
  session: EducatorSession;
  receipt: CheckoutReceipt;
  origin?: string;
}): InPersonCheckInTicket | null {
  const { course, session, receipt, origin = 'https://magistrapass.vercel.app' } = params;
  if (course.modality !== 'presencial') {
    return null;
  }

  const nonce = generateSingleUseNonce();
  const suffix = receipt.paymentTxHash.replace(/[^a-f0-9]/gi, '').slice(0, 8).toUpperCase().padEnd(8, 'X');
  const ticketId = `TKT-${suffix}`;
  const normalizedOrigin = origin.replace(/\/+$/, '');
  const checkInUrl = `${normalizedOrigin}/?checkin=${encodeURIComponent(ticketId)}&nonce=${encodeURIComponent(nonce)}&course=${encodeURIComponent(course.id)}`;

  return {
    ticketId,
    nonce,
    courseId: course.id,
    courseTitle: course.title,
    venueLabel: course.venueLabel,
    educatorName: session.fullName,
    stellarPublicKey: session.stellarPublicKey,
    receiptId: receipt.receiptId,
    paymentTxHash: receipt.paymentTxHash,
    issuedAt: receipt.paidAt,
    status: 'active',
    checkInUrl,
  };
}

export function parseCheckInSearchParams(search: string): ParsedCheckInParams | null {
  const params = new URLSearchParams(search);
  const ticketId = params.get('checkin')?.trim().toUpperCase() ?? '';
  const nonce = params.get('nonce')?.trim() ?? '';
  const courseId = params.get('course')?.trim() ?? '';

  if (!ticketId || !nonce) return null;
  return { ticketId, nonce, courseId };
}

/**
 * Validates and redeems a single-use reception QR ticket.
 * Once redeemed, any subsequent scan of the same ticketId is permanently rejected.
 */
export function redeemSingleUseCheckInTicket(params: {
  ticketId: string;
  nonce: string;
  expectedTicket?: InPersonCheckInTicket | null;
}): CheckInRedemptionResult {
  const ticketId = params.ticketId.trim().toUpperCase();
  const nonce = params.nonce.trim();

  if (!TICKET_ID_RE.test(ticketId) || !NONCE_RE.test(nonce)) {
    return { ok: false, ticketId, reason: 'invalid-format' };
  }

  const registry = loadRedeemedRegistry();
  if (registry[ticketId]) {
    return {
      ok: false,
      ticketId,
      reason: 'already-used',
      usedAt: registry[ticketId],
    };
  }

  if (
    params.expectedTicket &&
    params.expectedTicket.ticketId === ticketId &&
    params.expectedTicket.nonce !== nonce
  ) {
    return { ok: false, ticketId, reason: 'invalid-token' };
  }

  const usedAt = new Date().toISOString();
  registry[ticketId] = usedAt;
  saveRedeemedRegistry(registry);

  return {
    ok: true,
    ticketId,
    usedAt,
  };
}
