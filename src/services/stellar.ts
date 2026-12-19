import type {
  AttestCourseCompletionParams,
  Course,
  EducatorSession,
  LiveStellarVerification,
  RehabilitateCredentialParams,
  RenewCredentialPassParams,
  SorobanInvocationResult,
  SorobanLifecycleMethod,
  SorobanPreparedInvocation,
  SorobanPreparedRevocation,
  SorobanRevocationResult,
  SorobanWalletSigner,
  StellarCredential,
  TransferCredentialIssuerParams,
} from '../types/magistrapass';

const STELLAR_NETWORK =
  import.meta.env.VITE_STELLAR_NETWORK === 'mainnet' ? 'Stellar Mainnet' : 'Stellar Testnet';

export const SOROBAN_CREDENTIALS_CONTRACT_ID =
  import.meta.env.VITE_SOROBAN_CREDENTIALS_CONTRACT_ID?.trim() ||
  'CA3CL3GBA4CMS4RAZ4HLAGCLU22EEZF4BG3ZDBRFR4CWOQF6Z3VBHV6M';

export const SOROBAN_RPC_URL =
  import.meta.env.VITE_STELLAR_RPC_URL?.trim() ||
  (STELLAR_NETWORK === 'Stellar Mainnet'
    ? 'https://soroban-mainnet.stellar.org'
    : 'https://soroban-testnet.stellar.org');

export const SOROBAN_LIFECYCLE_API_ENDPOINT =
  import.meta.env.VITE_SOROBAN_LIFECYCLE_API_ENDPOINT?.trim() ||
  '/api/stellar/soroban-invoke';

const STELLAR_PUBLIC_KEY_RE = /^G[A-Z2-7]{55}$/;
const SOROBAN_CONTRACT_ID_RE = /^C[A-Z2-7]{55}$/;
const SOROBAN_SYMBOL_RE = /^[A-Za-z0-9_]{1,32}$/;
const SOROBAN_DIGEST_HEX_RE = /^[0-9a-f]{64}$/;
const ZERO_DIGEST_HEX = '0'.repeat(64);

const HORIZON_BASE =
  import.meta.env.VITE_STELLAR_HORIZON_URL?.trim() ||
  (STELLAR_NETWORK === 'Stellar Mainnet'
    ? 'https://horizon.stellar.org'
    : 'https://horizon-testnet.stellar.org');

const EXPLORER_BASE =
  STELLAR_NETWORK === 'Stellar Mainnet'
    ? 'https://stellar.expert/explorer/public/tx'
    : 'https://stellar.expert/explorer/testnet/tx';

interface IssueApiResponse {
  verificationCode: string;
  transactionHash: string;
  ledger: number;
  issuerPublicKey: string;
  credentialDigest: string;
  issuedAt: string;
  network: 'Stellar Testnet' | 'Stellar Mainnet';
  explorerUrl: string;
  error?: string;
}

interface HorizonTxResponse {
  hash: string;
  ledger: number;
  created_at: string;
  successful: boolean;
  memo?: string;
  source_account: string;
}

interface HorizonOpRecord {
  type: string;
  name?: string;
  value?: string;
}

function decodeBase64ToUtf8(b64: string): string {
  try {
    return atob(b64);
  } catch {
    return '';
  }
}

function decodeBase64ToHex(b64: string): string {
  try {
    const bin = atob(b64);
    let hex = '';
    for (let i = 0; i < bin.length; i += 1) {
      hex += bin.charCodeAt(i).toString(16).padStart(2, '0');
    }
    return hex;
  } catch {
    return '';
  }
}

/**
 * Issues a REAL verifiable on-chain educator credential on Stellar Testnet
 * through the server-side /api/stellar/issue-credential endpoint (zero private keys in client).
 */
export async function issueStellarCredential(params: {
  session: EducatorSession;
  course: Course;
}): Promise<StellarCredential> {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://magistrapass.vercel.app';

  const response = await fetch('/api/stellar/issue-credential', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      educatorName: params.session.fullName,
      educatorSpecialty: params.session.specialty,
      courseId: params.course.id,
      courseTitle: params.course.title,
      credentialTitle: params.course.credentialTitle,
      stellarPublicKey: params.session.stellarPublicKey,
    }),
  });

  if (!response.ok) {
    let errorDetail = `HTTP ${response.status}`;
    try {
      const errBody = (await response.json()) as { error?: string };
      if (errBody.error) errorDetail = errBody.error;
    } catch {
      // ignore non-json error body
    }
    throw new Error(
      `No se pudo emitir la transacción en Stellar Testnet (${errorDetail}). Verificá que la app esté corriendo en Vercel o con 'vercel dev'.`
    );
  }

  const data = (await response.json()) as IssueApiResponse;

  return {
    verificationCode: data.verificationCode,
    courseId: params.course.id,
    courseTitle: params.course.title,
    credentialTitle: params.course.credentialTitle,
    educatorName: params.session.fullName,
    educatorSpecialty: params.session.specialty,
    stellarPublicKey: params.session.stellarPublicKey,
    issuerPublicKey: data.issuerPublicKey,
    credentialDigest: data.credentialDigest,
    ledger: data.ledger,
    network: data.network,
    transactionHash: data.transactionHash,
    assetCode: 'MPASSCRED',
    issuedAt: data.issuedAt,
    explorerUrl: data.explorerUrl,
    verificationUrl: `${origin}/?tx=${data.transactionHash}`,
    status: 'verified-on-chain',
    onChainMode: 'live-testnet',
  };
}

/**
 * Verifies a MagistraPass credential transaction LIVE against Stellar Horizon.
 * Works zero-integration from any browser or QR scan without local session state.
 */
export async function verifyStellarTransaction(rawTxHash: string): Promise<LiveStellarVerification> {
  const txHash = rawTxHash.trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(txHash)) {
    throw new Error('Ingresá un hash de transacción Stellar válido (64 caracteres hexadecimales).');
  }

  const txRes = await fetch(`${HORIZON_BASE}/transactions/${txHash}`);
  if (txRes.status === 404) {
    throw new Error('No se encontró esa transacción en Stellar Testnet Horizon.');
  }
  if (!txRes.ok) {
    throw new Error(`Error al consultar Stellar Horizon (HTTP ${txRes.status}).`);
  }

  const tx = (await txRes.json()) as HorizonTxResponse;

  let educatorWallet: string | null = null;
  let credentialDigestHex: string | null = null;

  try {
    const opsRes = await fetch(`${HORIZON_BASE}/transactions/${txHash}/operations`);
    if (opsRes.ok) {
      const opsJson = (await opsRes.json()) as {
        _embedded?: { records?: HorizonOpRecord[] };
      };
      const records = opsJson._embedded?.records ?? [];
      for (const op of records) {
        if (op.type === 'manage_data' && op.name && op.value) {
          if (op.name.endsWith(':WALLET')) {
            educatorWallet = decodeBase64ToUtf8(op.value);
          } else if (op.name.startsWith('MP-')) {
            credentialDigestHex = decodeBase64ToHex(op.value);
          }
        }
      }
    }
  } catch {
    // Non-fatal: core transaction proof already loaded from Horizon
  }

  return {
    verified: tx.successful,
    transactionHash: tx.hash,
    ledger: tx.ledger,
    createdAt: tx.created_at,
    memo: tx.memo ?? '',
    issuerPublicKey: tx.source_account,
    educatorWallet,
    credentialDigestHex,
    network: STELLAR_NETWORK,
    explorerUrl: `${EXPLORER_BASE}/${tx.hash}`,
  };
}

/**
 * Normalizes a MagistraPass course identifier (e.g. `ai-inicial-01`) into a valid Soroban `Symbol`
 * (`AI_INICIAL_01`, max 32 alphanumeric/underscore characters).
 */
export function normalizeSorobanCourseSymbol(rawCourseId: string): string {
  return rawCourseId
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32);
}

/**
 * Prepares an unsigned Soroban transaction XDR for `revoke_credential(educator, course_id)`
 * on Stellar Testnet via `/api/stellar/revoke-credential`.
 * Zero private keys are handled in the client or persisted in Supabase.
 */
export async function prepareRevokeSorobanCredential(params: {
  educatorPublicKey: string;
  courseId: string;
  contractId?: string;
}): Promise<SorobanPreparedRevocation> {
  const educatorPublicKey = params.educatorPublicKey.trim();
  const contractId = (params.contractId ?? SOROBAN_CREDENTIALS_CONTRACT_ID).trim();
  const courseSymbol = normalizeSorobanCourseSymbol(params.courseId);

  if (!STELLAR_PUBLIC_KEY_RE.test(educatorPublicKey)) {
    throw new Error('Dirección pública Stellar docente inválida (debe iniciar con G y tener 56 caracteres).');
  }
  if (!SOROBAN_CONTRACT_ID_RE.test(contractId)) {
    throw new Error('Contract ID de Soroban inválido (debe iniciar con C y tener 56 caracteres).');
  }
  if (!SOROBAN_SYMBOL_RE.test(courseSymbol)) {
    throw new Error('Identificador de curso inválido para Soroban Symbol.');
  }

  const response = await fetch('/api/stellar/revoke-credential', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'prepare',
      educatorPublicKey,
      courseId: courseSymbol,
      contractId,
    }),
  });

  if (!response.ok) {
    let errorDetail = `HTTP ${response.status}`;
    try {
      const errBody = (await response.json()) as { error?: string };
      if (errBody.error) errorDetail = errBody.error;
    } catch {
      // ignore non-json error body
    }
    throw new Error(`No se pudo preparar la revocación en Soroban (${errorDetail}).`);
  }

  return (await response.json()) as SorobanPreparedRevocation;
}

/**
 * Submits a wallet-signed Soroban `revoke_credential` XDR to Stellar Testnet RPC.
 */
export async function submitSignedSorobanRevocation(
  signedXdr: string
): Promise<SorobanRevocationResult> {
  const trimmedXdr = signedXdr.trim();
  if (!trimmedXdr) {
    throw new Error('Se requiere una transacción XDR firmada por la billetera docente.');
  }

  const response = await fetch('/api/stellar/revoke-credential', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'submit',
      signedXdr: trimmedXdr,
    }),
  });

  if (!response.ok) {
    let errorDetail = `HTTP ${response.status}`;
    try {
      const errBody = (await response.json()) as { error?: string };
      if (errBody.error) errorDetail = errBody.error;
    } catch {
      // ignore non-json error body
    }
    throw new Error(`No se pudo enviar la revocación en Soroban (${errorDetail}).`);
  }

  return (await response.json()) as SorobanRevocationResult;
}

/**
 * End-to-end Soroban helper to invoke `revoke_credential` on Stellar Testnet:
 * 1. Simulates and prepares the unsigned transaction via Soroban RPC.
 * 2. Delegates signing to the educator's wallet (`signTransaction`, e.g. Pollar).
 * 3. Submits the signed XDR and returns the Stellar Testnet transaction proof.
 */
export async function revokeSorobanCredential(params: {
  educatorPublicKey: string;
  courseId: string;
  contractId?: string;
  signTransaction: (unsignedXdr: string, networkPassphrase: string) => Promise<string>;
}): Promise<SorobanRevocationResult> {
  const prepared = await prepareRevokeSorobanCredential({
    educatorPublicKey: params.educatorPublicKey,
    courseId: params.courseId,
    contractId: params.contractId,
  });

  const signedXdr = await params.signTransaction(
    prepared.unsignedXdr,
    prepared.networkPassphrase
  );

  return submitSignedSorobanRevocation(signedXdr);
}

function assertPublicStellarKey(value: string, label: string): string {
  const trimmed = value.trim();
  if (!STELLAR_PUBLIC_KEY_RE.test(trimmed)) {
    throw new Error(`${label} inválida (debe iniciar con G y tener 56 caracteres; nunca uses claves privadas S...).`);
  }
  return trimmed;
}

function assertSorobanContractId(contractId?: string): string {
  const resolved = (contractId ?? SOROBAN_CREDENTIALS_CONTRACT_ID).trim();
  if (!SOROBAN_CONTRACT_ID_RE.test(resolved)) {
    throw new Error('Contract ID de Soroban inválido (debe iniciar con C y tener 56 caracteres).');
  }
  return resolved;
}

function assertSorobanCourseSymbol(rawCourseId: string): string {
  const courseSymbol = normalizeSorobanCourseSymbol(rawCourseId);
  if (!SOROBAN_SYMBOL_RE.test(courseSymbol)) {
    throw new Error('Identificador de curso inválido para Soroban Symbol.');
  }
  return courseSymbol;
}

function assertNonZeroEvidenceHash(rawHash: string): string {
  const normalized = rawHash.trim().toLowerCase();
  if (!SOROBAN_DIGEST_HEX_RE.test(normalized) || normalized === ZERO_DIGEST_HEX) {
    throw new Error('El digest de evidencia (evidenceHash) debe ser un SHA-256 hexadecimal de 64 caracteres no nulo.');
  }
  return normalized;
}

async function postSorobanLifecycleRequest<T>(
  payload: Record<string, unknown>,
  errorContext: string
): Promise<T> {
  const response = await fetch(SOROBAN_LIFECYCLE_API_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorDetail = `HTTP ${response.status}`;
    try {
      const errBody = (await response.json()) as { error?: string };
      if (errBody.error) errorDetail = errBody.error;
    } catch {
      // ignore non-json error body
    }
    throw new Error(`${errorContext} (${errorDetail}).`);
  }

  return (await response.json()) as T;
}

/**
 * Submits a wallet/Pollar-signed Soroban lifecycle XDR to Stellar RPC via the server endpoint.
 * Zero private keys are ever accepted or stored client-side.
 */
export async function submitSignedSorobanInvocation(
  method: SorobanLifecycleMethod,
  signedXdr: string
): Promise<SorobanInvocationResult> {
  const trimmedXdr = signedXdr.trim();
  if (!trimmedXdr) {
    throw new Error('Se requiere una transacción XDR firmada por la billetera/Pollar.');
  }

  return postSorobanLifecycleRequest<SorobanInvocationResult>(
    {
      action: 'submit',
      method,
      signedXdr: trimmedXdr,
    },
    `No se pudo enviar ${method} en Soroban`
  );
}

/**
 * Prepares an unsigned Soroban transaction XDR for `renew_credential_pass(educator, course_id)`.
 */
export async function prepareRenewCredentialPass(
  params: RenewCredentialPassParams
): Promise<SorobanPreparedInvocation> {
  const educatorPublicKey = assertPublicStellarKey(
    params.educatorPublicKey,
    'Dirección pública Stellar docente'
  );
  const contractId = assertSorobanContractId(params.contractId);
  const courseSymbol = assertSorobanCourseSymbol(params.courseId);

  return postSorobanLifecycleRequest<SorobanPreparedInvocation>(
    {
      action: 'prepare',
      method: 'renew_credential_pass',
      contractId,
      signerPublicKey: educatorPublicKey,
      educatorPublicKey,
      courseId: courseSymbol,
    },
    'No se pudo preparar la renovación en Soroban'
  );
}

/**
 * End-to-end helper for `renew_credential_pass` using wallet/Pollar signing only.
 */
export async function renewSorobanCredentialPass(
  params: RenewCredentialPassParams & { signTransaction: SorobanWalletSigner }
): Promise<SorobanInvocationResult> {
  const prepared = await prepareRenewCredentialPass(params);
  const signedXdr = await params.signTransaction(prepared.unsignedXdr, prepared.networkPassphrase);
  return submitSignedSorobanInvocation('renew_credential_pass', signedXdr);
}

/**
 * Prepares an unsigned Soroban transaction XDR for `rehabilitate_credential(authority, educator, course_id)`.
 */
export async function prepareRehabilitateCredential(
  params: RehabilitateCredentialParams
): Promise<SorobanPreparedInvocation> {
  const authorityPublicKey = assertPublicStellarKey(
    params.authorityPublicKey,
    'Dirección pública Stellar de la autoridad emisora'
  );
  const educatorPublicKey = assertPublicStellarKey(
    params.educatorPublicKey,
    'Dirección pública Stellar docente'
  );
  const contractId = assertSorobanContractId(params.contractId);
  const courseSymbol = assertSorobanCourseSymbol(params.courseId);

  return postSorobanLifecycleRequest<SorobanPreparedInvocation>(
    {
      action: 'prepare',
      method: 'rehabilitate_credential',
      contractId,
      signerPublicKey: authorityPublicKey,
      authorityPublicKey,
      educatorPublicKey,
      courseId: courseSymbol,
    },
    'No se pudo preparar la rehabilitación en Soroban'
  );
}

/**
 * End-to-end helper for `rehabilitate_credential` using wallet/Pollar signing only.
 */
export async function rehabilitateSorobanCredential(
  params: RehabilitateCredentialParams & { signTransaction: SorobanWalletSigner }
): Promise<SorobanInvocationResult> {
  const prepared = await prepareRehabilitateCredential(params);
  const signedXdr = await params.signTransaction(prepared.unsignedXdr, prepared.networkPassphrase);
  return submitSignedSorobanInvocation('rehabilitate_credential', signedXdr);
}

/**
 * Prepares an unsigned Soroban transaction XDR for `transfer_credential_issuer(current_issuer, new_issuer)`.
 */
export async function prepareTransferCredentialIssuer(
  params: TransferCredentialIssuerParams
): Promise<SorobanPreparedInvocation> {
  const currentIssuerPublicKey = assertPublicStellarKey(
    params.currentIssuerPublicKey,
    'Dirección pública Stellar del emisor actual'
  );
  const newIssuerPublicKey = assertPublicStellarKey(
    params.newIssuerPublicKey,
    'Dirección pública Stellar del nuevo emisor'
  );
  if (currentIssuerPublicKey === newIssuerPublicKey) {
    throw new Error('La dirección del nuevo emisor debe ser distinta a la del emisor actual.');
  }
  const contractId = assertSorobanContractId(params.contractId);

  return postSorobanLifecycleRequest<SorobanPreparedInvocation>(
    {
      action: 'prepare',
      method: 'transfer_credential_issuer',
      contractId,
      signerPublicKey: currentIssuerPublicKey,
      currentIssuerPublicKey,
      newIssuerPublicKey,
    },
    'No se pudo preparar la transferencia de emisor en Soroban'
  );
}

/**
 * End-to-end helper for `transfer_credential_issuer` using wallet/Pollar signing only.
 */
export async function transferSorobanCredentialIssuer(
  params: TransferCredentialIssuerParams & { signTransaction: SorobanWalletSigner }
): Promise<SorobanInvocationResult> {
  const prepared = await prepareTransferCredentialIssuer(params);
  const signedXdr = await params.signTransaction(prepared.unsignedXdr, prepared.networkPassphrase);
  return submitSignedSorobanInvocation('transfer_credential_issuer', signedXdr);
}

/**
 * Prepares an unsigned Soroban transaction XDR for
 * `attest_course_completion(issuer, educator, course_id, evidence_hash)`.
 */
export async function prepareAttestCourseCompletion(
  params: AttestCourseCompletionParams
): Promise<SorobanPreparedInvocation> {
  const issuerPublicKey = assertPublicStellarKey(
    params.issuerPublicKey,
    'Dirección pública Stellar del emisor'
  );
  const educatorPublicKey = assertPublicStellarKey(
    params.educatorPublicKey,
    'Dirección pública Stellar docente'
  );
  const contractId = assertSorobanContractId(params.contractId);
  const courseSymbol = assertSorobanCourseSymbol(params.courseId);
  const evidenceHash = assertNonZeroEvidenceHash(params.evidenceHash);

  return postSorobanLifecycleRequest<SorobanPreparedInvocation>(
    {
      action: 'prepare',
      method: 'attest_course_completion',
      contractId,
      signerPublicKey: issuerPublicKey,
      issuerPublicKey,
      educatorPublicKey,
      courseId: courseSymbol,
      evidenceHash,
    },
    'No se pudo preparar la atestación de curso en Soroban'
  );
}

/**
 * End-to-end helper for `attest_course_completion` using wallet/Pollar signing only.
 */
export async function attestSorobanCourseCompletion(
  params: AttestCourseCompletionParams & { signTransaction: SorobanWalletSigner }
): Promise<SorobanInvocationResult> {
  const prepared = await prepareAttestCourseCompletion(params);
  const signedXdr = await params.signTransaction(prepared.unsignedXdr, prepared.networkPassphrase);
  return submitSignedSorobanInvocation('attest_course_completion', signedXdr);
}
