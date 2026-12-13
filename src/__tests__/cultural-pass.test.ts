import { describe, expect, it } from 'vitest';
import { CULTURAL_ALLIANCE_PARTNERS } from '../data/catalog';
import { buildCulturalPass, hasForbiddenStateContent } from '../services/workflow';
import type { StellarCredential } from '../types/magistrapass';

const VALID_WALLET = 'GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF';
const SAMPLE_TX_HASH = 'abcdef0123456789'.repeat(4);

const SAMPLE_CREDENTIAL: StellarCredential = {
  verificationCode: 'MP-CULTURAL01',
  courseId: 'ley-7018-edi-integral',
  courseTitle: 'Ley 7018 (EDI) — Curso Integral para Docentes',
  credentialTitle: 'Docente Certificado en Ley 7018 — Educación Digital Integral (EDI)',
  educatorName: 'Elsa Miranda',
  educatorSpecialty: 'Educación Digital',
  stellarPublicKey: VALID_WALLET,
  network: 'Stellar Testnet',
  transactionHash: SAMPLE_TX_HASH,
  assetCode: 'MPASSCRED',
  issuedAt: '2026-12-13T15:00:00.000Z',
  explorerUrl: `https://stellar.expert/explorer/testnet/tx/${SAMPLE_TX_HASH}`,
  verificationUrl: `https://magistrapass.vercel.app/?tx=${SAMPLE_TX_HASH}`,
  status: 'verified-on-chain',
  onChainMode: 'live-testnet',
};

describe('Educator Cultural Pass (Casa de la Cultura & zero-integration QR alliances)', () => {
  it('returns null when no verified on-chain credential or valid public key is present', () => {
    expect(buildCulturalPass(null)).toBeNull();
    expect(
      buildCulturalPass({
        ...SAMPLE_CREDENTIAL,
        stellarPublicKey: 'SAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF',
      })
    ).toBeNull();
  });

  it('derives a deterministic, zero-secret cultural pass QR payload from a Stellar credential', () => {
    const pass = buildCulturalPass(SAMPLE_CREDENTIAL, 'https://magistrapass.vercel.app/');

    expect(pass).not.toBeNull();
    expect(pass).toMatchObject({
      passCode: 'CULT-MP-CULTURAL01',
      eligible: true,
      educatorName: 'Elsa Miranda',
      educatorSpecialty: 'Educación Digital',
      stellarPublicKey: VALID_WALLET,
      transactionHash: SAMPLE_TX_HASH,
      verificationUrl: `https://magistrapass.vercel.app/?tx=${SAMPLE_TX_HASH}&pass=cultural`,
      network: 'Stellar Testnet',
    });
    expect(hasForbiddenStateContent(pass)).toBe(false);
  });

  it('lists Casa de la Cultura and zero-integration Stellar Horizon verification partners', () => {
    expect(CULTURAL_ALLIANCE_PARTNERS.length).toBeGreaterThanOrEqual(3);
    expect(CULTURAL_ALLIANCE_PARTNERS.some((p) => p.name === 'Casa de la Cultura')).toBe(true);
    for (const partner of CULTURAL_ALLIANCE_PARTNERS) {
      expect(partner.verificationMode).toBe('QR sin integración (Stellar Horizon)');
    }
  });
});
