import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  normalizeSorobanCourseSymbol,
  prepareRevokeSorobanCredential,
  revokeSorobanCredential,
  SOROBAN_CREDENTIALS_CONTRACT_ID,
} from '../services/stellar';

const VALID_EDUCATOR_PUBLIC_KEY = 'GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF';
const FAKE_SECRET_SEED = 'SAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF';

describe('Soroban credential revocation client helper', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('normalizes MagistraPass course IDs into valid Soroban Symbol identifiers', () => {
    expect(normalizeSorobanCourseSymbol('ai-inicial-01')).toBe('AI_INICIAL_01');
    expect(normalizeSorobanCourseSymbol('  ley-7018-edi  ')).toBe('LEY_7018_EDI');
    expect(normalizeSorobanCourseSymbol('a'.repeat(50))).toHaveLength(32);
  });

  it('rejects secret seeds, malformed Stellar addresses, and invalid contract IDs client-side', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    await expect(
      prepareRevokeSorobanCredential({
        educatorPublicKey: FAKE_SECRET_SEED,
        courseId: 'ai-inicial-01',
      })
    ).rejects.toThrow(/Dirección pública Stellar docente inválida/);

    await expect(
      prepareRevokeSorobanCredential({
        educatorPublicKey: VALID_EDUCATOR_PUBLIC_KEY,
        courseId: 'ai-inicial-01',
        contractId: 'INVALID_CONTRACT',
      })
    ).rejects.toThrow(/Contract ID de Soroban inválido/);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('orchestrates prepare -> wallet sign -> submit on Stellar Testnet with zero private keys', async () => {
    const mockFetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            contractId: SOROBAN_CREDENTIALS_CONTRACT_ID,
            courseSymbol: 'AI_INICIAL_01',
            educatorPublicKey: VALID_EDUCATOR_PUBLIC_KEY,
            network: 'Stellar Testnet',
            networkPassphrase: 'Test SDF Network ; September 2015',
            unsignedXdr: 'AAAA_UNSIGNED_XDR',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            transactionHash: 'a'.repeat(64),
            status: 'SUCCESS',
            ledger: 123456,
            network: 'Stellar Testnet',
            explorerUrl: `https://stellar.expert/explorer/testnet/tx/${'a'.repeat(64)}`,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

    const signTransaction = vi.fn(async (unsignedXdr: string, networkPassphrase: string) => {
      expect(unsignedXdr).toBe('AAAA_UNSIGNED_XDR');
      expect(networkPassphrase).toBe('Test SDF Network ; September 2015');
      return 'AAAA_SIGNED_BY_POLLAR_WALLET';
    });

    const result = await revokeSorobanCredential({
      educatorPublicKey: VALID_EDUCATOR_PUBLIC_KEY,
      courseId: 'ai-inicial-01',
      signTransaction,
    });

    expect(signTransaction).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(result.status).toBe('SUCCESS');
    expect(result.network).toBe('Stellar Testnet');
    expect(result.transactionHash).toBe('a'.repeat(64));
  });

  it('aligns active Soroban Testnet defaults to CBWCUPZ3... and keeps footer leadership attribution accurate', () => {
    const ACTIVE_CONTRACT_ID = 'CBWCUPZ3TWO2IT6CKIBAVLYJCCHX57GB3VMP7EGTK5FNRV4CDZXDWK54';
    const STALE_CONTRACT_ID = 'CDI5MLOUJOERF6UN5GJPOEHPU4JKRJSXGS4MADG3XFDRJ76G264VLKK2';

    expect(SOROBAN_CREDENTIALS_CONTRACT_ID).toBe(ACTIVE_CONTRACT_ID);

    const apiRevokeSrc = readFileSync(
      resolve(process.cwd(), 'api', 'stellar', 'revoke-credential.ts'),
      'utf8'
    );
    const envExampleSrc = readFileSync(resolve(process.cwd(), '.env.example'), 'utf8');
    const appSrc = readFileSync(resolve(process.cwd(), 'src', 'App.tsx'), 'utf8');

    expect(apiRevokeSrc).toContain(ACTIVE_CONTRACT_ID);
    expect(apiRevokeSrc).not.toContain(STALE_CONTRACT_ID);
    expect(envExampleSrc).toContain(`VITE_SOROBAN_CREDENTIALS_CONTRACT_ID=${ACTIVE_CONTRACT_ID}`);
    expect(envExampleSrc).toContain(`SOROBAN_CREDENTIALS_CONTRACT_ID=${ACTIVE_CONTRACT_ID}`);
    expect(envExampleSrc).not.toContain(STALE_CONTRACT_ID);

    expect(appSrc).toContain('Pablo Sebastián Gómez — Founder &amp; CTO');
    expect(appSrc).toContain('Elsa Gisela Miranda');
    expect(appSrc).toContain('Liderazgo Pedagógico y Comunicaciones');
    expect(appSrc).toContain('docentes activos (+18)');
  });
});
