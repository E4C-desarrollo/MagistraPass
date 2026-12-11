export interface BnaExchangeRate {
  source: string;
  buy: number;
  sell: number;
  updatedAt: string;
  live: boolean;
}

export const DEFAULT_BNA_RATE: BnaExchangeRate = {
  source: 'Banco de la Nación Argentina (Oficial Venta)',
  buy: 1110,
  sell: 1150,
  updatedAt: new Date().toISOString(),
  live: false,
};

export async function fetchBnaOfficialRate(): Promise<BnaExchangeRate> {
  try {
    const res = await fetch('/api/rates/bna');
    if (res.ok) {
      const data = (await res.json()) as Partial<BnaExchangeRate>;
      if (typeof data.sell === 'number' && Number.isFinite(data.sell) && data.sell > 0) {
        return {
          source: data.source || DEFAULT_BNA_RATE.source,
          buy: typeof data.buy === 'number' ? data.buy : data.sell,
          sell: data.sell,
          updatedAt: data.updatedAt || new Date().toISOString(),
          live: Boolean(data.live),
        };
      }
    }
  } catch {
    // Fallback to direct public BNA official feed if running vite dev without /api
  }

  try {
    const res = await fetch('https://dolarapi.com/v1/dolares/oficial');
    if (res.ok) {
      const data = (await res.json()) as {
        compra?: number;
        venta?: number;
        fechaActualizacion?: string;
      };
      if (typeof data.venta === 'number' && data.venta > 0) {
        return {
          source: 'Banco de la Nación Argentina (Oficial Venta)',
          buy: typeof data.compra === 'number' ? data.compra : data.venta,
          sell: data.venta,
          updatedAt: data.fechaActualizacion || new Date().toISOString(),
          live: true,
        };
      }
    }
  } catch {
    // Use safe reference fallback
  }

  return DEFAULT_BNA_RATE;
}

export function formatArs(amountArs: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amountArs);
}

export function convertArsToUsdc(amountArs: number, bnaSellRate: number): number {
  if (!Number.isFinite(bnaSellRate) || bnaSellRate <= 0) return 0;
  return Number((amountArs / bnaSellRate).toFixed(2));
}

export function formatUsdc(amountUsdc: number): string {
  return new Intl.NumberFormat('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountUsdc);
}
