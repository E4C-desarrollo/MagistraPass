import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { PollarProvider, usePollar } from '@pollar/react';
import '@pollar/react/styles.css';
import type { StellarNetwork, SubmitOutcome } from '@pollar/core';

const POLLAR_API_KEY = import.meta.env.VITE_POLLAR_PUBLISHABLE_KEY?.trim() || '';
const STELLAR_NETWORK: StellarNetwork =
  import.meta.env.VITE_STELLAR_NETWORK === 'mainnet' ? 'mainnet' : 'testnet';
const TREASURY_ADDRESS = import.meta.env.VITE_MAGISTRAPASS_TREASURY_ADDRESS?.trim() || '';

export interface MagistraPollarBridge {
  isLivePollar: boolean;
  isAuthenticated: boolean;
  walletAddress: string | null;
  walletCustody: string | null;
  walletProvider: string | null;
  openLoginModal: () => void;
  openWalletBalanceModal: () => void;
  logout: () => void;
  sendCoursePayment: (amountXlm: string) => Promise<SubmitOutcome | null>;
}

const FALLBACK_BRIDGE: MagistraPollarBridge = {
  isLivePollar: false,
  isAuthenticated: false,
  walletAddress: null,
  walletCustody: null,
  walletProvider: null,
  openLoginModal: () => {},
  openWalletBalanceModal: () => {},
  logout: () => {},
  sendCoursePayment: async () => null,
};

const MagistraPollarContext = createContext<MagistraPollarBridge>(FALLBACK_BRIDGE);

function LivePollarBridgeProvider({ children }: { children: ReactNode }) {
  const pollar = usePollar();

  const bridge = useMemo<MagistraPollarBridge>(
    () => ({
      isLivePollar: true,
      isAuthenticated: pollar.isAuthenticated,
      walletAddress: pollar.wallet?.address ?? null,
      walletCustody: pollar.wallet?.custody ?? null,
      walletProvider: pollar.wallet?.provider ? String(pollar.wallet.provider) : null,
      openLoginModal: pollar.openLoginModal,
      openWalletBalanceModal: pollar.openWalletBalanceModal,
      logout: pollar.logout,
      sendCoursePayment: async (amountXlm: string) => {
        if (!TREASURY_ADDRESS || !/^G[A-Z2-7]{55}$/.test(TREASURY_ADDRESS)) {
          return null;
        }
        return pollar.sendPayment({
          chain: 'STELLAR',
          destination: TREASURY_ADDRESS,
          amount: amountXlm,
          asset: { type: 'native' },
        });
      },
    }),
    [pollar]
  );

  return (
    <MagistraPollarContext.Provider value={bridge}>{children}</MagistraPollarContext.Provider>
  );
}

export function PollarRootProvider({ children }: { children: ReactNode }) {
  if (!POLLAR_API_KEY) {
    return (
      <MagistraPollarContext.Provider value={FALLBACK_BRIDGE}>
        {children}
      </MagistraPollarContext.Provider>
    );
  }

  return (
    <PollarProvider
      client={{
        apiKey: POLLAR_API_KEY,
        stellarNetwork: STELLAR_NETWORK,
      }}
    >
      <LivePollarBridgeProvider>{children}</LivePollarBridgeProvider>
    </PollarProvider>
  );
}

export function useMagistraPollar(): MagistraPollarBridge {
  return useContext(MagistraPollarContext);
}
