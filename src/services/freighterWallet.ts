import { getNetwork, isConnected, requestAccess } from '@stellar/freighter-api';

const TESTNET_HORIZON_URL =
  import.meta.env.VITE_STELLAR_HORIZON_URL?.trim() || 'https://horizon-testnet.stellar.org';

const STELLAR_PUBLIC_KEY_RE = /^G[A-Z2-7]{55}$/;

export interface HorizonBalanceRecord {
  asset_type: string;
  balance: string;
  asset_code?: string;
}

export interface WalletBalanceResult {
  funded: boolean;
  xlmBalance: string;
  formattedBalance: string;
  network: 'Stellar Testnet';
}

export interface ExternalWalletState {
  status: 'disconnected' | 'connecting' | 'connected';
  provider: 'freighter' | null;
  publicAddress: string | null;
  freighterNetwork: string | null;
  xlmBalance: string | null;
  formattedBalance: string | null;
  funded: boolean | null;
  loadingBalance: boolean;
  error: string | null;
}

export function createDisconnectedWalletState(error: string | null = null): ExternalWalletState {
  return {
    status: 'disconnected',
    provider: null,
    publicAddress: null,
    freighterNetwork: null,
    xlmBalance: null,
    formattedBalance: null,
    funded: null,
    loadingBalance: false,
    error,
  };
}

export function createConnectedWalletState(params: {
  publicAddress: string;
  freighterNetwork: string | null;
  balance?: WalletBalanceResult | null;
}): ExternalWalletState {
  if (!isValidPublicStellarAddress(params.publicAddress)) {
    throw new Error('La dirección devuelta por la billetera no es una clave pública Stellar (G...) válida.');
  }

  return {
    status: 'connected',
    provider: 'freighter',
    publicAddress: params.publicAddress,
    freighterNetwork: params.freighterNetwork,
    xlmBalance: params.balance?.xlmBalance ?? null,
    formattedBalance: params.balance?.formattedBalance ?? null,
    funded: params.balance?.funded ?? null,
    loadingBalance: !params.balance,
    error: null,
  };
}

/**
 * Validates a Stellar public address (G...). Explicitly rejects secret seeds (S...).
 */
export function isValidPublicStellarAddress(address: string): boolean {
  return STELLAR_PUBLIC_KEY_RE.test(address.trim());
}

/**
 * Formats a public Stellar address for compact UI display (e.g. `GCPNTU…OMXR23`).
 */
export function formatWalletAddress(address: string): string {
  const trimmed = address.trim();
  if (trimmed.length <= 12) return trimmed;
  return `${trimmed.slice(0, 6)}…${trimmed.slice(-6)}`;
}

/**
 * Extracts the native XLM balance string from a Stellar Horizon account balances array.
 */
export function extractNativeXlmBalance(balances: HorizonBalanceRecord[] | undefined): string {
  if (!Array.isArray(balances)) return '0';
  const native = balances.find((item) => item.asset_type === 'native');
  return native?.balance ?? '0';
}

/**
 * Deterministically formats an XLM balance string (e.g. `'10000.0000000'` -> `'10,000.00 XLM'`).
 */
export function formatXlmBalance(rawBalance: string | null | undefined): string {
  const parsed = Number.parseFloat(rawBalance ?? '0');
  if (!Number.isFinite(parsed) || parsed < 0) {
    return '0.00 XLM';
  }
  const formatted = parsed.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${formatted} XLM`;
}

/**
 * Fetches the native XLM balance for a public Stellar address from Stellar Testnet Horizon.
 * Read-only public query — never uses or stores private keys.
 */
export async function fetchTestnetXlmBalance(
  publicAddress: string,
  horizonUrl: string = TESTNET_HORIZON_URL
): Promise<WalletBalanceResult> {
  const trimmed = publicAddress.trim();
  if (!isValidPublicStellarAddress(trimmed)) {
    throw new Error('Dirección pública Stellar inválida (debe iniciar con G y tener 56 caracteres).');
  }

  const baseUrl = horizonUrl.replace(/\/+$/, '');
  const response = await fetch(`${baseUrl}/accounts/${encodeURIComponent(trimmed)}`);

  if (response.status === 404) {
    return {
      funded: false,
      xlmBalance: '0',
      formattedBalance: formatXlmBalance('0'),
      network: 'Stellar Testnet',
    };
  }

  if (!response.ok) {
    throw new Error(`No se pudo consultar el balance en Stellar Horizon (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as { balances?: HorizonBalanceRecord[] };
  const xlmBalance = extractNativeXlmBalance(data.balances);

  return {
    funded: true,
    xlmBalance,
    formattedBalance: formatXlmBalance(xlmBalance),
    network: 'Stellar Testnet',
  };
}

/**
 * Connects to the user's Freighter browser extension and requests their public Stellar address (G...).
 * Kept completely separate from Pollar embedded wallet auth/checkout state.
 */
export async function connectFreighterWallet(): Promise<{
  publicAddress: string;
  freighterNetwork: string | null;
}> {
  const connection = await isConnected();
  if (connection.error) {
    throw new Error(connection.error.message || 'No se pudo detectar la extensión Freighter.');
  }
  if (!connection.isConnected) {
    throw new Error(
      'Freighter no está instalado o habilitado en este navegador. Instalá Freighter en freighter.app para conectar tu wallet.'
    );
  }

  const access = await requestAccess();
  if (access.error) {
    throw new Error(access.error.message || 'Conexión cancelada en Freighter.');
  }

  const publicAddress = access.address?.trim() ?? '';
  if (!isValidPublicStellarAddress(publicAddress)) {
    throw new Error('Freighter no devolvió una dirección pública Stellar (G...) válida.');
  }

  let freighterNetwork: string | null = null;
  try {
    const net = await getNetwork();
    if (!net.error && net.network) {
      freighterNetwork = net.network;
    }
  } catch {
    // Non-fatal: address already obtained
  }

  return { publicAddress, freighterNetwork };
}
