import { afterEach, describe, expect, it } from 'vitest';
import { FEATURED_COURSES } from '../data/catalog';
import {
  createInPersonCheckInTicket,
  getCheckInRedeemedAt,
  parseCheckInSearchParams,
  redeemSingleUseCheckInTicket,
} from '../services/checkInTicket';
import { hasForbiddenStateContent } from '../services/workflow';
import type { CheckoutReceipt, EducatorSession } from '../types/magistrapass';

const SAMPLE_WALLET = 'GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF';

const SAMPLE_SESSION: EducatorSession = {
  educatorId: 'edu_elsamiranda',
  fullName: 'Elsa Miranda',
  email: 'elsa@magistrapass.app',
  institution: 'ISFD',
  specialty: 'Educación Digital',
  role: 'asistente',
  stellarPublicKey: SAMPLE_WALLET,
  authProvider: 'pollar-email',
  mode: 'testnet-demo',
};

const SAMPLE_RECEIPT: CheckoutReceipt = {
  receiptId: 'RCP-1234ABCD',
  courseId: 'ai-inicial-01',
  amountArs: 5000,
  amountUsdc: 4.35,
  exchangeRateArsPerUsd: 1150,
  rateSource: 'BNA Oficial Venta',
  stellarPublicKey: SAMPLE_WALLET,
  paymentTxHash: 'abcdef1234567890'.repeat(4),
  paidAt: '2026-12-16T18:55:00.000Z',
  provider: 'Pollar Checkout (Stellar)',
};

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

describe('Single-use reception QR ticket for in-person courses', () => {
  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
  });

  it('generates a single-use ticket only for presencial courses and returns null for virtual courses', () => {
    const inPersonCourse = FEATURED_COURSES.find((c) => c.modality === 'presencial')!;
    const virtualCourse = FEATURED_COURSES.find((c) => c.modality === 'virtual')!;

    const ticket = createInPersonCheckInTicket({
      course: inPersonCourse,
      session: SAMPLE_SESSION,
      receipt: SAMPLE_RECEIPT,
      origin: 'https://magistrapass.vercel.app',
    });

    expect(ticket).not.toBeNull();
    expect(ticket!.ticketId).toMatch(/^TKT-[A-Z0-9]{8}$/);
    expect(ticket!.status).toBe('active');
    expect(ticket!.checkInUrl).toContain(`checkin=${ticket!.ticketId}`);
    expect(hasForbiddenStateContent(ticket)).toBe(false);

    const parsed = parseCheckInSearchParams(new URL(ticket!.checkInUrl).search);
    expect(parsed).toEqual({
      ticketId: ticket!.ticketId,
      nonce: ticket!.nonce,
      courseId: inPersonCourse.id,
    });

    const virtualTicket = createInPersonCheckInTicket({
      course: virtualCourse,
      session: SAMPLE_SESSION,
      receipt: { ...SAMPLE_RECEIPT, courseId: virtualCourse.id },
    });
    expect(virtualTicket).toBeNull();
  });

  it('allows redemption exactly once and blocks replay or tampered tokens', () => {
    const memoryStorage = createMemoryStorage();
    (globalThis as { window?: { localStorage: Storage } }).window = {
      localStorage: memoryStorage,
    };

    const inPersonCourse = FEATURED_COURSES.find((c) => c.modality === 'presencial')!;
    const ticket = createInPersonCheckInTicket({
      course: inPersonCourse,
      session: SAMPLE_SESSION,
      receipt: SAMPLE_RECEIPT,
    })!;

    // Reject tampered nonce before redeeming
    const badNonce = redeemSingleUseCheckInTicket({
      ticketId: ticket.ticketId,
      nonce: '0'.repeat(32),
      expectedTicket: ticket,
    });
    expect(badNonce.ok).toBe(false);
    expect(badNonce.reason).toBe('invalid-token');
    expect(getCheckInRedeemedAt(ticket.ticketId)).toBeNull();

    // First valid redemption succeeds
    const firstRedeem = redeemSingleUseCheckInTicket({
      ticketId: ticket.ticketId,
      nonce: ticket.nonce,
      expectedTicket: ticket,
    });
    expect(firstRedeem.ok).toBe(true);
    expect(firstRedeem.usedAt).toBeTruthy();
    expect(getCheckInRedeemedAt(ticket.ticketId)).toBe(firstRedeem.usedAt);

    // Second redemption attempt is blocked (single-use enforcement)
    const secondRedeem = redeemSingleUseCheckInTicket({
      ticketId: ticket.ticketId,
      nonce: ticket.nonce,
      expectedTicket: ticket,
    });
    expect(secondRedeem.ok).toBe(false);
    expect(secondRedeem.reason).toBe('already-used');
  });
});
