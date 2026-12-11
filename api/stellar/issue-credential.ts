import { createHash } from 'node:crypto';
import * as StellarSdk from '@stellar/stellar-sdk';

const HORIZON_URL =
  process.env.STELLAR_HORIZON_URL?.trim() || 'https://horizon-testnet.stellar.org';
const FRIENDBOT_URL = 'https://friendbot.stellar.org';
const STELLAR_PUBLIC_KEY_RE = /^G[A-Z2-7]{55}$/;
const COURSE_ID_RE = /^[a-zA-Z0-9_-]{2,80}$/;

function sanitizeLine(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, maxLen);
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

async function resolveTestnetIssuer(): Promise<StellarSdk.Keypair> {
  const configuredSecret = process.env.STELLAR_ISSUER_SECRET?.trim();
  if (configuredSecret) {
    return StellarSdk.Keypair.fromSecret(configuredSecret);
  }

  // In Testnet mode without a static secret, provision an ephemeral issuer via Friendbot.
  // Secret keys never leave this serverless execution context.
  const ephemeral = StellarSdk.Keypair.random();
  const fundRes = await fetch(`${FRIENDBOT_URL}?addr=${encodeURIComponent(ephemeral.publicKey())}`);
  if (!fundRes.ok) {
    throw new Error(`Friendbot Testnet funding failed (HTTP ${fundRes.status}).`);
  }
  return ephemeral;
}

export async function POST(request: Request): Promise<Response> {
  try {
    const rawBody = (await request.json()) as Record<string, unknown>;

    const educatorName = sanitizeLine(rawBody.educatorName, 120);
    const educatorSpecialty = sanitizeLine(rawBody.educatorSpecialty, 120);
    const courseId = sanitizeLine(rawBody.courseId, 80);
    const courseTitle = sanitizeLine(rawBody.courseTitle, 160);
    const credentialTitle = sanitizeLine(rawBody.credentialTitle, 160);
    const stellarPublicKey = sanitizeLine(rawBody.stellarPublicKey, 64);

    if (!educatorName || educatorName.length < 2) {
      return jsonResponse({ error: 'Nombre docente inválido.' }, 400);
    }
    if (!COURSE_ID_RE.test(courseId)) {
      return jsonResponse({ error: 'Identificador de curso inválido.' }, 400);
    }
    if (!courseTitle || !credentialTitle) {
      return jsonResponse({ error: 'Faltan metadatos del curso o credencial.' }, 400);
    }
    if (!STELLAR_PUBLIC_KEY_RE.test(stellarPublicKey)) {
      return jsonResponse(
        { error: 'Dirección pública Stellar inválida (debe iniciar con G y tener 56 caracteres).' },
        400
      );
    }

    const issuedAt = new Date().toISOString();
    const credentialDigest = createHash('sha256')
      .update(
        JSON.stringify({
          courseId,
          credentialTitle,
          educatorName,
          educatorSpecialty,
          stellarPublicKey,
          issuedAt,
        })
      )
      .digest('hex');

    const verificationCode = `MP-${credentialDigest.slice(0, 10).toUpperCase()}`;

    const server = new StellarSdk.Horizon.Server(HORIZON_URL);
    const issuerKeypair = await resolveTestnetIssuer();
    const issuerAccount = await server.loadAccount(issuerKeypair.publicKey());
    const baseFee = await server.fetchBaseFee();

    const transaction = new StellarSdk.TransactionBuilder(issuerAccount, {
      fee: String(Math.max(baseFee, 1000)),
      networkPassphrase: StellarSdk.Networks.TESTNET,
    })
      .addMemo(StellarSdk.Memo.text(verificationCode))
      .addOperation(
        StellarSdk.Operation.manageData({
          name: verificationCode,
          value: Buffer.from(credentialDigest, 'hex'),
        })
      )
      .addOperation(
        StellarSdk.Operation.manageData({
          name: `${verificationCode}:WALLET`,
          value: stellarPublicKey,
        })
      )
      .setTimeout(60)
      .build();

    transaction.sign(issuerKeypair);
    const submitted = await server.submitTransaction(transaction);

    return jsonResponse({
      verificationCode,
      transactionHash: submitted.hash,
      ledger: submitted.ledger,
      issuerPublicKey: issuerKeypair.publicKey(),
      credentialDigest,
      issuedAt,
      network: 'Stellar Testnet',
      explorerUrl: `https://stellar.expert/explorer/testnet/tx/${submitted.hash}`,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'No se pudo emitir la credencial en Stellar Testnet.';
    return jsonResponse({ error: message }, 500);
  }
}
