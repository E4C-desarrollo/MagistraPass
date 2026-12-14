import * as StellarSdk from '@stellar/stellar-sdk';

const STELLAR_NETWORK =
  process.env.STELLAR_NETWORK?.trim().toLowerCase() === 'mainnet'
    ? 'Stellar Mainnet'
    : 'Stellar Testnet';

const SOROBAN_RPC_URL =
  process.env.STELLAR_RPC_URL?.trim() ||
  (STELLAR_NETWORK === 'Stellar Mainnet'
    ? 'https://soroban-mainnet.stellar.org'
    : 'https://soroban-testnet.stellar.org');

const DEFAULT_CONTRACT_ID =
  process.env.SOROBAN_CREDENTIALS_CONTRACT_ID?.trim() ||
  'CDI5MLOUJOERF6UN5GJPOEHPU4JKRJSXGS4MADG3XFDRJ76G264VLKK2';

const NETWORK_PASSPHRASE =
  STELLAR_NETWORK === 'Stellar Mainnet'
    ? StellarSdk.Networks.PUBLIC
    : StellarSdk.Networks.TESTNET;

const EXPLORER_BASE =
  STELLAR_NETWORK === 'Stellar Mainnet'
    ? 'https://stellar.expert/explorer/public/tx'
    : 'https://stellar.expert/explorer/testnet/tx';

const STELLAR_PUBLIC_KEY_RE = /^G[A-Z2-7]{55}$/;
const SOROBAN_CONTRACT_ID_RE = /^C[A-Z2-7]{55}$/;
const SOROBAN_SYMBOL_RE = /^[A-Za-z0-9_]{1,32}$/;

function sanitizeLine(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, maxLen);
}

function normalizeCourseSymbol(rawCourseId: string): string {
  return rawCourseId
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32);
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

async function pollSorobanTransaction(
  server: StellarSdk.rpc.Server,
  txHash: string,
  maxAttempts = 8
): Promise<{ status: 'SUCCESS' | 'PENDING'; ledger?: number }> {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const result = await server.getTransaction(txHash);
    if (result.status === StellarSdk.rpc.Api.GetTransactionStatus.SUCCESS) {
      return { status: 'SUCCESS', ledger: result.ledger };
    }
    if (result.status === StellarSdk.rpc.Api.GetTransactionStatus.FAILED) {
      throw new Error('La transacción de revocación falló en la red Soroban.');
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return { status: 'PENDING' };
}

/**
 * Prepares or submits a Soroban `revoke_credential(educator, course_id)` invocation on Stellar Testnet.
 * Security invariant: zero private keys or secret seeds are accepted, logged, or stored.
 * Signing is delegated strictly to the educator's wallet (Pollar / Stellar wallet).
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const rawBody = (await request.json()) as Record<string, unknown>;
    const action = sanitizeLine(rawBody.action, 16).toLowerCase() || 'prepare';
    const server = new StellarSdk.rpc.Server(SOROBAN_RPC_URL);

    if (action === 'submit') {
      const signedXdr = sanitizeLine(rawBody.signedXdr, 65536);
      if (!signedXdr) {
        return jsonResponse({ error: 'Falta el XDR firmado por la billetera docente.' }, 400);
      }

      const tx = StellarSdk.TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE);
      const sendRes = await server.sendTransaction(tx);

      if (sendRes.status === 'ERROR') {
        return jsonResponse(
          { error: 'Soroban RPC rechazó la transacción de revocación.' },
          400
        );
      }

      const polled = await pollSorobanTransaction(server, sendRes.hash);
      return jsonResponse({
        transactionHash: sendRes.hash,
        status: polled.status,
        ledger: polled.ledger,
        network: STELLAR_NETWORK,
        explorerUrl: `${EXPLORER_BASE}/${sendRes.hash}`,
      });
    }

    if (action !== 'prepare') {
      return jsonResponse({ error: 'Acción inválida. Usá "prepare" o "submit".' }, 400);
    }

    const educatorPublicKey = sanitizeLine(rawBody.educatorPublicKey, 64);
    const rawCourseId = sanitizeLine(rawBody.courseId, 80);
    const contractId = sanitizeLine(rawBody.contractId, 64) || DEFAULT_CONTRACT_ID;

    if (!STELLAR_PUBLIC_KEY_RE.test(educatorPublicKey)) {
      return jsonResponse(
        { error: 'Dirección pública Stellar docente inválida (debe iniciar con G y tener 56 caracteres).' },
        400
      );
    }

    if (!SOROBAN_CONTRACT_ID_RE.test(contractId)) {
      return jsonResponse(
        { error: 'Contract ID de Soroban inválido (debe iniciar con C y tener 56 caracteres).' },
        400
      );
    }

    const courseSymbol = normalizeCourseSymbol(rawCourseId);
    if (!SOROBAN_SYMBOL_RE.test(courseSymbol)) {
      return jsonResponse({ error: 'Identificador de curso inválido para Soroban Symbol.' }, 400);
    }

    const sourceAccount = await server.getAccount(educatorPublicKey);
    const contract = new StellarSdk.Contract(contractId);

    const builtTx = new StellarSdk.TransactionBuilder(sourceAccount, {
      fee: StellarSdk.BASE_FEE,
      networkPassphrase: NETWORK_PASSPHRASE,
    })
      .addOperation(
        contract.call(
          'revoke_credential',
          StellarSdk.Address.fromString(educatorPublicKey).toScVal(),
          StellarSdk.nativeToScVal(courseSymbol, { type: 'symbol' })
        )
      )
      .setTimeout(60)
      .build();

    const preparedTx = await server.prepareTransaction(builtTx);

    return jsonResponse({
      contractId,
      courseSymbol,
      educatorPublicKey,
      network: STELLAR_NETWORK,
      networkPassphrase: NETWORK_PASSPHRASE,
      unsignedXdr: preparedTx.toXDR(),
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'No se pudo preparar o enviar la revocación de credencial en Soroban.';
    return jsonResponse({ error: message }, 500);
  }
}
