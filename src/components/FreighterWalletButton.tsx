import { useCallback, useState } from 'react';
import { Check, Copy, Link2, RefreshCw, Unplug, AlertCircle } from 'lucide-react';
import {
  connectFreighterWallet,
  createConnectedWalletState,
  createDisconnectedWalletState,
  fetchTestnetXlmBalance,
  formatWalletAddress,
  type ExternalWalletState,
} from '../services/freighterWallet';

/**
 * External Stellar Wallet (Freighter) connector for Mission 04.
 * Strictly isolated from Pollar checkout/custody state and never touches or stores private keys.
 */
export function FreighterWalletButton() {
  const [wallet, setWallet] = useState<ExternalWalletState>(() => createDisconnectedWalletState());
  const [copied, setCopied] = useState(false);

  const loadBalance = useCallback(async (publicAddress: string) => {
    setWallet((prev) => ({ ...prev, loadingBalance: true, error: null }));
    try {
      const balance = await fetchTestnetXlmBalance(publicAddress);
      setWallet((prev) => {
        if (prev.publicAddress !== publicAddress) return prev;
        return {
          ...prev,
          xlmBalance: balance.xlmBalance,
          formattedBalance: balance.formattedBalance,
          funded: balance.funded,
          loadingBalance: false,
          error: null,
        };
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'No se pudo consultar el balance en Stellar Testnet.';
      setWallet((prev) => {
        if (prev.publicAddress !== publicAddress) return prev;
        return {
          ...prev,
          loadingBalance: false,
          error: message,
        };
      });
    }
  }, []);

  async function handleConnect() {
    setWallet((prev) => ({ ...prev, status: 'connecting', error: null }));
    try {
      const { publicAddress, freighterNetwork } = await connectFreighterWallet();
      setWallet(createConnectedWalletState({ publicAddress, freighterNetwork }));
      await loadBalance(publicAddress);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'No se pudo conectar la billetera Freighter.';
      setWallet(createDisconnectedWalletState(message));
    }
  }

  function handleDisconnect() {
    setCopied(false);
    setWallet(createDisconnectedWalletState());
  }

  async function handleCopyAddress() {
    if (!wallet.publicAddress || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(wallet.publicAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked by browser permissions
    }
  }

  return (
    <div className="relative flex flex-col items-end">
      {wallet.status === 'connected' && wallet.publicAddress ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-canvas px-2.5 py-1.5">
          <div className="text-right">
            <div className="flex items-center justify-end gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
              <span className="font-mono text-[11px] font-semibold text-slate-100" title={wallet.publicAddress}>
                {formatWalletAddress(wallet.publicAddress)}
              </span>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="rounded p-0.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
                title={copied ? 'Dirección copiada' : 'Copiar dirección pública Stellar'}
                aria-label={copied ? 'Dirección copiada' : 'Copiar dirección pública Stellar'}
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
            <div className="mt-0.5 flex items-center justify-end gap-1.5 text-[10px]">
              <span className="font-semibold text-verify-400">
                {wallet.loadingBalance
                  ? 'Consultando XLM…'
                  : wallet.funded === false
                    ? '0.00 XLM (Sin fondear)'
                    : (wallet.formattedBalance ?? '0.00 XLM')}
              </span>
              <span className="text-slate-500">· Testnet</span>
              <button
                type="button"
                onClick={() => void loadBalance(wallet.publicAddress!)}
                disabled={wallet.loadingBalance}
                className="rounded p-0.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-200 disabled:opacity-50"
                title="Actualizar balance XLM en Stellar Testnet"
                aria-label="Actualizar balance XLM en Stellar Testnet"
              >
                <RefreshCw className={`h-3 w-3 ${wallet.loadingBalance ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDisconnect}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-rose-300"
            title="Desconectar wallet Freighter"
            aria-label="Desconectar wallet Freighter"
          >
            <Unplug className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleConnect}
          disabled={wallet.status === 'connecting'}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 hover:text-emerald-200 disabled:opacity-60"
          title="Conectar billetera Stellar (Freighter) para consultar dirección y balance en Testnet"
        >
          <Link2 className="h-3.5 w-3.5" />
          {wallet.status === 'connecting' ? 'Conectando…' : 'Conectar wallet'}
        </button>
      )}

      {wallet.error && (
        <div
          role="alert"
          className="absolute right-0 top-full z-40 mt-2 w-72 rounded-xl border border-amber-500/35 bg-surface p-3 text-xs text-amber-200 shadow-xl shadow-black/40"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div className="space-y-1">
              <p className="leading-relaxed">{wallet.error}</p>
              <button
                type="button"
                onClick={() => setWallet((prev) => ({ ...prev, error: null }))}
                className="text-[11px] font-semibold text-amber-300 underline hover:text-amber-100"
              >
                Cerrar aviso
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
