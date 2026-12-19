import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  attestSorobanCourseCompletion,
  prepareAttestCourseCompletion,
  prepareRehabilitateCredential,
  prepareRenewCredentialPass,
  prepareTransferCredentialIssuer,
  rehabilitateSorobanCredential,
  renewSorobanCredentialPass,
  SOROBAN_CREDENTIALS_CONTRACT_ID,
  submitSignedSorobanInvocation,
  transferSorobanCredentialIssuer,
} from '../services/stellar';

const EDUCATOR_PUBLIC_KEY = 'GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF';
const ISSUER_PUBLIC_KEY = 'GCPNTUBAJTLPV2CLL6OZKWPT7C3U5CPAWYACDXYRNJCLOWFO5GOMXR23';
const NEW_ISSUER_PUBLIC_KEY = 'GBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBQ2M';
const FAKE_SECRET_SEED = 'SAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF';
const VALID_EVIDENCE_HASH = 'ab'.repeat(32);
const ZERO_EVIDENCE_HASH = '0'.repeat(64);

function makePreparedResponse(method: string, signerPublicKey: string) {
  return new Response(
    JSON.stringify({
      method,
      contractId: SOROBAN_CREDENTIALS_CONTRACT_ID,
      signerPublicKey,
      network: 'Stellar Testnet',
      networkPassphrase: 'Test SDF Network ; September 2015',
      unsignedXdr: `UNSIGNED_${method}`,
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}

function makeSubmitResponse(method: string) {
  const txHash = 'c'.repeat(64);
  return new Response(
    JSON.stringify({
      method,
      transactionHash: txHash,
      status: 'SUCCESS',
      ledger: 6325001,
      network: 'Stellar Testnet',
      explorerUrl: `https://stellar.expert/explorer/testnet/tx/${txHash}`,
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}

describe('Soroban lifecycle, governance, and attestation RPC helpers', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates inputs client-side and rejects secret seeds, bad hashes, and self-transfers', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    await expect(
      prepareRenewCredentialPass({
        educatorPublicKey: FAKE_SECRET_SEED,
        courseId: 'ai-inicial-01',
      })
    ).rejects.toThrow(/Dirección pública Stellar docente inválida/);

    await expect(
      prepareRehabilitateCredential({
        authorityPublicKey: FAKE_SECRET_SEED,
        educatorPublicKey: EDUCATOR_PUBLIC_KEY,
        courseId: 'ai-inicial-01',
      })
    ).rejects.toThrow(/autoridad emisora inválida/);

    await expect(
      prepareTransferCredentialIssuer({
        currentIssuerPublicKey: ISSUER_PUBLIC_KEY,
        newIssuerPublicKey: ISSUER_PUBLIC_KEY,
      })
    ).rejects.toThrow(/debe ser distinta/);

    await expect(
      prepareAttestCourseCompletion({
        issuerPublicKey: ISSUER_PUBLIC_KEY,
        educatorPublicKey: EDUCATOR_PUBLIC_KEY,
        courseId: 'ai-inicial-01',
        evidenceHash: ZERO_EVIDENCE_HASH,
      })
    ).rejects.toThrow(/SHA-256 hexadecimal de 64 caracteres no nulo/);

    await expect(
      prepareAttestCourseCompletion({
        issuerPublicKey: ISSUER_PUBLIC_KEY,
        educatorPublicKey: EDUCATOR_PUBLIC_KEY,
        courseId: '!!!',
        evidenceHash: VALID_EVIDENCE_HASH,
      })
    ).rejects.toThrow(/Identificador de curso inválido/);

    await expect(
      submitSignedSorobanInvocation('renew_credential_pass', '   ')
    ).rejects.toThrow(/transacción XDR firmada/);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('orchestrates renew_credential_pass with normalized Symbol and Pollar wallet signing', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(makePreparedResponse('renew_credential_pass', EDUCATOR_PUBLIC_KEY))
      .mockResolvedValueOnce(makeSubmitResponse('renew_credential_pass'));

    const signTransaction = vi.fn(async (unsignedXdr: string) => `SIGNED_${unsignedXdr}`);

    const result = await renewSorobanCredentialPass({
      educatorPublicKey: EDUCATOR_PUBLIC_KEY,
      courseId: 'ai-inicial-01',
      signTransaction,
    });

    const firstBody = JSON.parse(String(fetchSpy.mock.calls[0][1]?.body));
    expect(firstBody).toMatchObject({
      action: 'prepare',
      method: 'renew_credential_pass',
      educatorPublicKey: EDUCATOR_PUBLIC_KEY,
      courseId: 'AI_INICIAL_01',
    });
    expect(signTransaction).toHaveBeenCalledTimes(1);
    expect(result.method).toBe('renew_credential_pass');
    expect(result.status).toBe('SUCCESS');
  });

  it('orchestrates rehabilitate_credential with authority signer and educator target', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(makePreparedResponse('rehabilitate_credential', ISSUER_PUBLIC_KEY))
      .mockResolvedValueOnce(makeSubmitResponse('rehabilitate_credential'));

    const signTransaction = vi.fn(async (unsignedXdr: string) => `SIGNED_${unsignedXdr}`);

    const result = await rehabilitateSorobanCredential({
      authorityPublicKey: ISSUER_PUBLIC_KEY,
      educatorPublicKey: EDUCATOR_PUBLIC_KEY,
      courseId: 'ley-7018-edi',
      signTransaction,
    });

    const firstBody = JSON.parse(String(fetchSpy.mock.calls[0][1]?.body));
    expect(firstBody).toMatchObject({
      action: 'prepare',
      method: 'rehabilitate_credential',
      signerPublicKey: ISSUER_PUBLIC_KEY,
      authorityPublicKey: ISSUER_PUBLIC_KEY,
      educatorPublicKey: EDUCATOR_PUBLIC_KEY,
      courseId: 'LEY_7018_EDI',
    });
    expect(signTransaction).toHaveBeenCalledTimes(1);
    expect(result.method).toBe('rehabilitate_credential');
    expect(result.status).toBe('SUCCESS');
  });

  it('orchestrates transfer_credential_issuer with current and new issuer public keys', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(makePreparedResponse('transfer_credential_issuer', ISSUER_PUBLIC_KEY))
      .mockResolvedValueOnce(makeSubmitResponse('transfer_credential_issuer'));

    const signTransaction = vi.fn(async (unsignedXdr: string) => `SIGNED_${unsignedXdr}`);

    const result = await transferSorobanCredentialIssuer({
      currentIssuerPublicKey: ISSUER_PUBLIC_KEY,
      newIssuerPublicKey: NEW_ISSUER_PUBLIC_KEY,
      signTransaction,
    });

    const firstBody = JSON.parse(String(fetchSpy.mock.calls[0][1]?.body));
    expect(firstBody).toMatchObject({
      action: 'prepare',
      method: 'transfer_credential_issuer',
      signerPublicKey: ISSUER_PUBLIC_KEY,
      currentIssuerPublicKey: ISSUER_PUBLIC_KEY,
      newIssuerPublicKey: NEW_ISSUER_PUBLIC_KEY,
    });
    expect(signTransaction).toHaveBeenCalledTimes(1);
    expect(result.method).toBe('transfer_credential_issuer');
    expect(result.status).toBe('SUCCESS');
  });

  it('orchestrates attest_course_completion with lowercase non-PII SHA-256 digest', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(makePreparedResponse('attest_course_completion', ISSUER_PUBLIC_KEY))
      .mockResolvedValueOnce(makeSubmitResponse('attest_course_completion'));

    const signTransaction = vi.fn(async (unsignedXdr: string) => `SIGNED_${unsignedXdr}`);

    const result = await attestSorobanCourseCompletion({
      issuerPublicKey: ISSUER_PUBLIC_KEY,
      educatorPublicKey: EDUCATOR_PUBLIC_KEY,
      courseId: 'blockchain-inicial-01',
      evidenceHash: VALID_EVIDENCE_HASH.toUpperCase(),
      signTransaction,
    });

    const firstBody = JSON.parse(String(fetchSpy.mock.calls[0][1]?.body));
    expect(firstBody).toMatchObject({
      action: 'prepare',
      method: 'attest_course_completion',
      signerPublicKey: ISSUER_PUBLIC_KEY,
      issuerPublicKey: ISSUER_PUBLIC_KEY,
      educatorPublicKey: EDUCATOR_PUBLIC_KEY,
      courseId: 'BLOCKCHAIN_INICIAL_01',
      evidenceHash: VALID_EVIDENCE_HASH,
    });
    expect(signTransaction).toHaveBeenCalledTimes(1);
    expect(result.method).toBe('attest_course_completion');
    expect(result.status).toBe('SUCCESS');
  });
});
