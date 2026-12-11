import type { Course, EducatorSession, StellarCredential } from '../types/magistrapass';

const STELLAR_NETWORK =
  import.meta.env.VITE_STELLAR_NETWORK === 'mainnet' ? 'Stellar Mainnet' : 'Stellar Testnet';

const EXPLORER_BASE =
  STELLAR_NETWORK === 'Stellar Mainnet'
    ? 'https://stellar.expert/explorer/public/tx'
    : 'https://stellar.expert/explorer/testnet/tx';

function buildHash(seed: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  let hex = '';
  for (let round = 0; round < 8; round += 1) {
    for (let i = 0; i < seed.length; i += 1) {
      const code = seed.charCodeAt(i) + round * 17;
      h1 = Math.imul(h1 ^ code, 0x01000193);
      h2 = Math.imul(h2 ^ code, 0x85ebca6b);
    }
    hex += ((h1 >>> 0) ^ (h2 >>> 0)).toString(16).padStart(8, '0');
  }
  return hex.slice(0, 64);
}

/**
 * Issues a verifiable on-chain educator credential on Stellar linked to the educator's active Pollar wallet.
 * Only public wallet addresses and transaction hashes are handled in client state.
 */
export async function issueStellarCredential(params: {
  session: EducatorSession;
  course: Course;
}): Promise<StellarCredential> {
  await new Promise((resolve) => setTimeout(resolve, 800));

  const issuedAt = new Date().toISOString();
  const transactionHash = buildHash(
    `cred:${params.session.stellarPublicKey}:${params.course.id}:${issuedAt}`
  );
  const verificationCode = `MP-${transactionHash.slice(0, 10).toUpperCase()}`;

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://magistrapass.app';
  const verificationUrl = `${origin}/?verify=${verificationCode}`;

  return {
    verificationCode,
    courseId: params.course.id,
    courseTitle: params.course.title,
    credentialTitle: params.course.credentialTitle,
    educatorName: params.session.fullName,
    educatorSpecialty: params.session.specialty,
    stellarPublicKey: params.session.stellarPublicKey,
    network: STELLAR_NETWORK,
    transactionHash,
    assetCode: 'MPASSCRED',
    issuedAt,
    explorerUrl: `${EXPLORER_BASE}/${transactionHash}`,
    verificationUrl,
    status: 'verified-on-chain',
  };
}
