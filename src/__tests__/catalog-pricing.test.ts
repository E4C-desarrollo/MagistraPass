import { describe, expect, it } from 'vitest';
import { CLASSROOM_TOOLKIT_RESOURCES, FEATURED_COURSES } from '../data/catalog';
import { convertArsToUsdc } from '../services/rates';
import { evaluateCourseProgress } from '../services/workflow';
import type { CheckoutReceipt, StellarCredential } from '../types/magistrapass';

const SAMPLE_WALLET = 'GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF';

describe('Course catalog, pricing rules & toolkit unlock eligibility', () => {
  it('enforces exact ARS pricing for IA, Blockchain & Tokenización, and Ley 7018 (EDI)', () => {
    const aiCourses = FEATURED_COURSES.filter((c) => c.track === 'IA');
    expect(aiCourses).toHaveLength(3);
    expect(aiCourses.map((c) => ({ level: c.level, priceArs: c.priceArs }))).toEqual([
      { level: 'Inicial', priceArs: 5000 },
      { level: 'Intermedio', priceArs: 15000 },
      { level: 'Avanzado', priceArs: 25000 },
    ]);

    const blockchainCourses = FEATURED_COURSES.filter(
      (c) => c.track === 'Blockchain y Tokenización'
    );
    expect(blockchainCourses).toHaveLength(3);
    expect(blockchainCourses.map((c) => ({ level: c.level, priceArs: c.priceArs }))).toEqual([
      { level: 'Inicial', priceArs: 5000 },
      { level: 'Intermedio', priceArs: 15000 },
      { level: 'Avanzado', priceArs: 25000 },
    ]);

    const ediCourses = FEATURED_COURSES.filter((c) => c.track === 'Ley 7018 (EDI)');
    expect(ediCourses).toHaveLength(1);
    expect(ediCourses[0]).toMatchObject({
      id: 'ley-7018-edi-integral',
      level: 'Integral',
      priceArs: 20000,
    });
    expect(ediCourses[0].modules.length).toBeGreaterThanOrEqual(4);

    // Both in-person (presencial) and virtual sections must be populated with venue labels
    const inPerson = FEATURED_COURSES.filter((c) => c.modality === 'presencial');
    const virtual = FEATURED_COURSES.filter((c) => c.modality === 'virtual');
    expect(inPerson.length).toBeGreaterThan(0);
    expect(virtual.length).toBeGreaterThan(0);
    expect(FEATURED_COURSES.every((c) => c.venueLabel.trim().length > 0)).toBe(true);
  });

  it('converts ARS prices to USDC deterministically and guards against invalid rates', () => {
    expect(convertArsToUsdc(5000, 1000)).toBe(5);
    expect(convertArsToUsdc(20000, 1150)).toBe(17.39);
    expect(convertArsToUsdc(15000, 0)).toBe(0);
    expect(convertArsToUsdc(15000, -100)).toBe(0);
    expect(convertArsToUsdc(15000, Number.NaN)).toBe(0);
  });

  it('unlocks the classroom toolkit only after verifiable credential completion for the active course', () => {
    const course = FEATURED_COURSES.find((c) => c.id === 'ley-7018-edi-integral')!;
    const receipt: CheckoutReceipt = {
      receiptId: 'RCP-12345678',
      courseId: course.id,
      amountArs: course.priceArs,
      amountUsdc: 17.39,
      exchangeRateArsPerUsd: 1150,
      rateSource: 'Banco de la Nación Argentina (Oficial Venta)',
      stellarPublicKey: SAMPLE_WALLET,
      paymentTxHash: 'a'.repeat(64),
      paidAt: '2026-12-13T12:00:00.000Z',
      provider: 'Pollar Checkout (Stellar)',
    };

    // Locked before purchase
    expect(
      evaluateCourseProgress({
        course,
        receipt: null,
        completedModuleIds: [],
        credential: null,
      }).toolkitUnlocked
    ).toBe(false);

    // Locked after all modules completed but before credential is issued
    const allModules = course.modules.map((m) => m.id);
    const beforeClaim = evaluateCourseProgress({
      course,
      receipt,
      completedModuleIds: allModules,
      credential: null,
    });
    expect(beforeClaim.allModulesCompleted).toBe(true);
    expect(beforeClaim.canClaimCredential).toBe(true);
    expect(beforeClaim.toolkitUnlocked).toBe(false);

    // Locked if credential belongs to a different course
    const otherCourseCredential: StellarCredential = {
      verificationCode: 'MP-OTHER00001',
      courseId: 'ai-inicial-01',
      courseTitle: 'IA Inicial',
      credentialTitle: 'Docente Certificado en Inteligencia Artificial Inicial',
      educatorName: 'Elsa Miranda',
      educatorSpecialty: 'Educación Digital',
      stellarPublicKey: SAMPLE_WALLET,
      network: 'Stellar Testnet',
      transactionHash: 'b'.repeat(64),
      assetCode: 'MPASSCRED',
      issuedAt: '2026-12-13T12:10:00.000Z',
      explorerUrl: `https://stellar.expert/explorer/testnet/tx/${'b'.repeat(64)}`,
      verificationUrl: `https://magistrapass.vercel.app/?tx=${'b'.repeat(64)}`,
      status: 'verified-on-chain',
      onChainMode: 'live-testnet',
    };
    expect(
      evaluateCourseProgress({
        course,
        receipt,
        completedModuleIds: allModules,
        credential: otherCourseCredential,
      }).toolkitUnlocked
    ).toBe(false);

    // Unlocked immediately when matching course credential is issued on Stellar
    const matchingCredential: StellarCredential = {
      ...otherCourseCredential,
      verificationCode: 'MP-EDI7018001',
      courseId: course.id,
      courseTitle: course.title,
      credentialTitle: course.credentialTitle,
    };
    const afterClaim = evaluateCourseProgress({
      course,
      receipt,
      completedModuleIds: allModules,
      credential: matchingCredential,
    });
    expect(afterClaim.toolkitUnlocked).toBe(true);
    expect(afterClaim.canClaimCredential).toBe(false);

    // Toolkit includes all 3 required educator resource categories
    const categories = CLASSROOM_TOOLKIT_RESOURCES.map((r) => r.category);
    expect(categories).toEqual(
      expect.arrayContaining(['Rúbrica', 'Plantilla de Clase', 'Workflow de IA'])
    );
  });
});
