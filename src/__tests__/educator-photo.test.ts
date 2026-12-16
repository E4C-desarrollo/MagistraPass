import { describe, expect, it } from 'vitest';
import {
  getEducatorInitials,
  isSafeEducatorPhotoDataUrl,
  MAX_RAW_PHOTO_BYTES,
  validateEducatorPhotoFile,
} from '../services/educatorPhoto';
import { buildCulturalPass } from '../services/workflow';
import type { StellarCredential } from '../types/magistrapass';

const SAMPLE_WALLET = 'GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF';
const SAMPLE_JPEG_DATA_URL = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/';

describe('Educator credential photo validation & pass integration', () => {
  it('accepts JPG, PNG, and WebP files within 5 MB and rejects SVG or oversized files', () => {
    expect(validateEducatorPhotoFile({ type: 'image/jpeg', size: 120_000 })).toBeNull();
    expect(validateEducatorPhotoFile({ type: 'image/png', size: 500_000 })).toBeNull();
    expect(validateEducatorPhotoFile({ type: 'image/webp', size: 80_000 })).toBeNull();

    // Reject SVG (XSS vector) and non-image MIME types
    expect(validateEducatorPhotoFile({ type: 'image/svg+xml', size: 1024 })).not.toBeNull();
    expect(validateEducatorPhotoFile({ type: 'application/pdf', size: 1024 })).not.toBeNull();
    expect(validateEducatorPhotoFile({ type: '', size: 1024 })).not.toBeNull();

    // Reject empty or oversized files
    expect(validateEducatorPhotoFile({ type: 'image/jpeg', size: 0 })).not.toBeNull();
    expect(
      validateEducatorPhotoFile({ type: 'image/jpeg', size: MAX_RAW_PHOTO_BYTES + 1 })
    ).not.toBeNull();
  });

  it('strictly validates safe raster base64 data URLs and blocks unsafe schemes', () => {
    expect(isSafeEducatorPhotoDataUrl(SAMPLE_JPEG_DATA_URL)).toBe(true);
    expect(isSafeEducatorPhotoDataUrl('data:image/png;base64,iVBORw0KGgo=')).toBe(true);
    expect(isSafeEducatorPhotoDataUrl('data:image/webp;base64,UklGRh4AAABXRUJQ')).toBe(true);

    expect(isSafeEducatorPhotoDataUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false);
    expect(isSafeEducatorPhotoDataUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeEducatorPhotoDataUrl('https://evil.example/photo.jpg')).toBe(false);
    expect(isSafeEducatorPhotoDataUrl('')).toBe(false);
    expect(isSafeEducatorPhotoDataUrl(null)).toBe(false);
  });

  it('derives clean educator initials and forwards educatorPhotoUrl to CulturalPassSummary', () => {
    expect(getEducatorInitials('Elsa Miranda')).toBe('EM');
    expect(getEducatorInitials('Docente')).toBe('DO');
    expect(getEducatorInitials('   ')).toBe('MP');

    const credential: StellarCredential = {
      verificationCode: 'MP-PHOTO001',
      courseId: 'ai-inicial-01',
      courseTitle: 'IA Inicial',
      credentialTitle: 'Docente Certificado en Inteligencia Artificial Inicial',
      educatorName: 'Elsa Miranda',
      educatorSpecialty: 'Educación Digital',
      educatorPhotoUrl: SAMPLE_JPEG_DATA_URL,
      stellarPublicKey: SAMPLE_WALLET,
      network: 'Stellar Testnet',
      transactionHash: 'c'.repeat(64),
      assetCode: 'MPASSCRED',
      issuedAt: '2026-12-16T18:00:00.000Z',
      explorerUrl: `https://stellar.expert/explorer/testnet/tx/${'c'.repeat(64)}`,
      verificationUrl: `https://magistrapass.vercel.app/?tx=${'c'.repeat(64)}`,
      status: 'verified-on-chain',
      onChainMode: 'live-testnet',
    };

    const culturalPass = buildCulturalPass(credential, 'https://magistrapass.vercel.app');
    expect(culturalPass).not.toBeNull();
    expect(culturalPass!.educatorPhotoUrl).toBe(SAMPLE_JPEG_DATA_URL);
  });
});
