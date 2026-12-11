import type {
  Course,
  EducatorSession,
  LiveStellarVerification,
  StellarCredential,
} from '../types/magistrapass';

const STELLAR_NETWORK =
  import.meta.env.VITE_STELLAR_NETWORK === 'mainnet' ? 'Stellar Mainnet' : 'Stellar Testnet';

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
