import { afterEach, describe, expect, it, vi } from 'vitest';
import { FEATURED_COURSES } from '../data/catalog';
import { getContextualQuickPrompts } from '../services/aiAssistant';
import { issueStellarCredential, verifyStellarTransaction } from '../services/stellar';
import { evaluateCourseProgress, toggleCourseModuleCompletion } from '../services/workflow';
import type { CheckoutReceipt, EducatorSession } from '../types/magistrapass';

const EDUCATOR_WALLET = 'GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF';
const ISSUER_WALLET = 'GBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBJ7B';
const SAMPLE_TX_HASH = '0123456789abcdef'.repeat(4);
const SAMPLE_DIGEST_HEX = 'fedcba9876543210'.repeat(4);

const SAMPLE_SESSION: EducatorSession = {
  educatorId: 'edu_elsamiranda',
  fullName: 'Elsa Miranda',
  email: 'elsa@magistrapass.app',
  institution: 'MagistraPass',
  specialty: 'Educación Digital',
  stellarPublicKey: EDUCATOR_WALLET,
  authProvider: 'pollar-email',
  mode: 'testnet-demo',
};

describe('Verifiable credential payload, verification state & course progress transitions', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('transitions cleanly through purchase, module toggles, credential claimability, and toolkit unlock', () => {
    const course = FEATURED_COURSES.find((c) => c.id === 'blockchain-inicial-01')!;
    const receipt: CheckoutReceipt = {
      receiptId: 'RCP-BC000001',
      courseId: course.id,
      amountArs: course.priceArs,
      amountUsdc: 4.35,
      exchangeRateArsPerUsd: 1150,
      rateSource: 'BNA',
      stellarPublicKey: EDUCATOR_WALLET,
      paymentTxHash: SAMPLE_TX_HASH,
      paidAt: '2026-12-13T12:00:00.000Z',
      provider: 'Pollar Checkout (Stellar)',
    };

    let completed: string[] = [];
    completed = toggleCourseModuleCompletion(completed, course.modules[0].id);
    completed = toggleCourseModuleCompletion(completed, course.modules[1].id);
    // Toggling an already completed module removes it
    completed = toggleCourseModuleCompletion(completed, course.modules[1].id);
    expect(completed).toEqual([course.modules[0].id]);

    const partial = evaluateCourseProgress({
      course,
      receipt,
      completedModuleIds: completed,
      credential: null,
    });
    expect(partial).toMatchObject({
      coursePurchased: true,
      completedCount: 1,
      totalModules: 3,
      allModulesCompleted: false,
      canClaimCredential: false,
      toolkitUnlocked: false,
    });

    // Complete remaining modules
    for (const mod of course.modules.slice(1)) {
      completed = toggleCourseModuleCompletion(completed, mod.id);
    }
    const readyToClaim = evaluateCourseProgress({
      course,
      receipt,
      completedModuleIds: completed,
      credential: null,
    });
    expect(readyToClaim).toMatchObject({
      coursePurchased: true,
      completedCount: 3,
      totalModules: 3,
      allModulesCompleted: true,
      canClaimCredential: true,
      toolkitUnlocked: false,
    });

    // Contextual AI prompts reflect the credential-claimable stage
    const prompts = getContextualQuickPrompts({
      route: 'course',
      educatorConnected: true,
      educatorName: SAMPLE_SESSION.fullName,
      stellarPublicKey: SAMPLE_SESSION.stellarPublicKey,
      activeCourseTitle: course.title,
      coursePurchased: readyToClaim.coursePurchased,
      completedModulesCount: readyToClaim.completedCount,
      totalModulesCount: readyToClaim.totalModules,
      credentialIssued: false,
      toolkitUnlocked: false,
    });
    expect(prompts.some((p) => p.toLowerCase().includes('stellar'))).toBe(true);
  });

  it('builds a verifiable StellarCredential payload from the server-side issue endpoint', async () => {
    const course = FEATURED_COURSES[0];
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          verificationCode: 'MP-ABCDE12345',
          transactionHash: SAMPLE_TX_HASH,
          ledger: 1234567,
          issuerPublicKey: ISSUER_WALLET,
          credentialDigest: SAMPLE_DIGEST_HEX,
          issuedAt: '2026-12-13T12:30:00.000Z',
          network: 'Stellar Testnet',
          explorerUrl: `https://stellar.expert/explorer/testnet/tx/${SAMPLE_TX_HASH}`,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );
    vi.stubGlobal('fetch', mockFetch);

    const credential = await issueStellarCredential({
      session: SAMPLE_SESSION,
      course,
    });

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/stellar/issue-credential',
      expect.objectContaining({ method: 'POST' })
    );
    expect(credential).toMatchObject({
      verificationCode: 'MP-ABCDE12345',
      courseId: course.id,
      courseTitle: course.title,
      credentialTitle: course.credentialTitle,
      educatorName: SAMPLE_SESSION.fullName,
      stellarPublicKey: EDUCATOR_WALLET,
      issuerPublicKey: ISSUER_WALLET,
      credentialDigest: SAMPLE_DIGEST_HEX,
      ledger: 1234567,
      transactionHash: SAMPLE_TX_HASH,
      assetCode: 'MPASSCRED',
      status: 'verified-on-chain',
      onChainMode: 'live-testnet',
    });
    expect(credential.verificationUrl).toContain(`?tx=${SAMPLE_TX_HASH}`);
  });

  it('verifies a Stellar Horizon transaction and decodes wallet & SHA-256 digest operations', async () => {
    // Reject malformed transaction hashes deterministically without hitting fetch
    await expect(verifyStellarTransaction('not-a-valid-hash')).rejects.toThrow(
      /hash de transacción Stellar válido/i
    );

    const walletB64 = Buffer.from(EDUCATOR_WALLET, 'utf8').toString('base64');
    const digestB64 = Buffer.from(SAMPLE_DIGEST_HEX, 'hex').toString('base64');

    const mockFetch = vi.fn().mockImplementation((url: string) => {
      if (url.endsWith(`/transactions/${SAMPLE_TX_HASH}`)) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              hash: SAMPLE_TX_HASH,
              ledger: 1234567,
              created_at: '2026-12-13T12:30:00Z',
              successful: true,
              memo: 'MP-ABCDE12345',
              source_account: ISSUER_WALLET,
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );
      }
      if (url.endsWith(`/transactions/${SAMPLE_TX_HASH}/operations`)) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              _embedded: {
                records: [
                  { type: 'manage_data', name: 'MP-ABCDE12345', value: digestB64 },
                  { type: 'manage_data', name: 'MP-ABCDE12345:WALLET', value: walletB64 },
                ],
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );
      }
      return Promise.resolve(new Response('Not Found', { status: 404 }));
    });
    vi.stubGlobal('fetch', mockFetch);

    const verification = await verifyStellarTransaction(SAMPLE_TX_HASH.toUpperCase());

    expect(verification).toMatchObject({
      verified: true,
      transactionHash: SAMPLE_TX_HASH,
      ledger: 1234567,
      memo: 'MP-ABCDE12345',
      issuerPublicKey: ISSUER_WALLET,
      educatorWallet: EDUCATOR_WALLET,
      credentialDigestHex: SAMPLE_DIGEST_HEX,
      network: 'Stellar Testnet',
      explorerUrl: `https://stellar.expert/explorer/testnet/tx/${SAMPLE_TX_HASH}`,
    });
  });
});
