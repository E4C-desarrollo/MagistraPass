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
});
