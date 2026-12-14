import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createConnectedWalletState,
  createDisconnectedWalletState,
  extractNativeXlmBalance,
  fetchTestnetXlmBalance,
  formatWalletAddress,
  formatXlmBalance,
  isValidPublicStellarAddress,
} from '../services/freighterWallet';

const VALID_PUBLIC_KEY = 'GCPNTUBAJTLPV2CLL6OZKWPT7C3U5CPAWYACDXYRNJCLOWFO5GOMXR23';
const FAKE_SECRET_SEED = 'SAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF';

describe('Freighter external Stellar wallet helper (Mission 04)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates Stellar public addresses (G...) and rejects secret seeds (S...)', () => {
    expect(isValidPublicStellarAddress(VALID_PUBLIC_KEY)).toBe(true);
    expect(isValidPublicStellarAddress(FAKE_SECRET_SEED)).toBe(false);
    expect(isValidPublicStellarAddress('INVALID_KEY')).toBe(false);
    expect(formatWalletAddress(VALID_PUBLIC_KEY)).toBe('GCPNTU…OMXR23');
  });

  it('extracts and formats native XLM balances deterministically', () => {
    const balance = extractNativeXlmBalance([
      { asset_type: 'credit_alphanum4', asset_code: 'USDC', balance: '25.5000000' },
      { asset_type: 'native', balance: '9998.4521000' },
    ]);
    expect(balance).toBe('9998.4521000');
    expect(formatXlmBalance(balance)).toBe('9,998.45 XLM');
    expect(formatXlmBalance('0')).toBe('0.00 XLM');
    expect(formatXlmBalance('not-a-number')).toBe('0.00 XLM');
    expect(extractNativeXlmBalance(undefined)).toBe('0');
  });

  it('fetches Testnet XLM balance from Horizon for funded and unfunded (404) accounts', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            balances: [{ asset_type: 'native', balance: '10000.0000000' }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ status: 404 }), { status: 404 }));

    const fundedResult = await fetchTestnetXlmBalance(VALID_PUBLIC_KEY);
    expect(fundedResult).toEqual({
      funded: true,
      xlmBalance: '10000.0000000',
      formattedBalance: '10,000.00 XLM',
      network: 'Stellar Testnet',
    });

    const unfundedResult = await fetchTestnetXlmBalance(VALID_PUBLIC_KEY);
    expect(unfundedResult).toEqual({
      funded: false,
      xlmBalance: '0',
      formattedBalance: '0.00 XLM',
      network: 'Stellar Testnet',
    });

    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('builds isolated connected/disconnected wallet states and refuses secret seeds', () => {
    const disconnected = createDisconnectedWalletState();
    expect(disconnected.status).toBe('disconnected');
    expect(disconnected.publicAddress).toBeNull();

    const connected = createConnectedWalletState({
      publicAddress: VALID_PUBLIC_KEY,
      freighterNetwork: 'TESTNET',
      balance: {
        funded: true,
        xlmBalance: '250.5000000',
        formattedBalance: '250.50 XLM',
        network: 'Stellar Testnet',
      },
    });

    expect(connected.status).toBe('connected');
    expect(connected.provider).toBe('freighter');
    expect(connected.publicAddress).toBe(VALID_PUBLIC_KEY);
    expect(connected.formattedBalance).toBe('250.50 XLM');

    expect(() =>
      createConnectedWalletState({
        publicAddress: FAKE_SECRET_SEED,
        freighterNetwork: 'TESTNET',
      })
    ).toThrow(/clave pública Stellar/);
  });
});
