interface BnaRateResponse {
  source: string;
  buy: number;
  sell: number;
  updatedAt: string;
  live: boolean;
}

const FALLBACK_SELL_RATE = 1150;
const FALLBACK_BUY_RATE = 1110;

function jsonResponse(body: BnaRateResponse): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600',
    },
  });
}

async function fetchDolarApiOficial(): Promise<BnaRateResponse | null> {
  const res = await fetch('https://dolarapi.com/v1/dolares/oficial', {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) return null;

  const data = (await res.json()) as {
    compra?: number;
    venta?: number;
    fechaActualizacion?: string;
  };
  if (typeof data.venta !== 'number' || !Number.isFinite(data.venta) || data.venta <= 0) {
    return null;
  }

  return {
    source: 'Banco de la Nación Argentina (Oficial Venta)',
    buy: typeof data.compra === 'number' && data.compra > 0 ? data.compra : data.venta,
    sell: data.venta,
    updatedAt: data.fechaActualizacion || new Date().toISOString(),
    live: true,
  };
}

async function fetchBluelyticsOficial(): Promise<BnaRateResponse | null> {
  const res = await fetch('https://api.bluelytics.com.ar/v2/latest', {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) return null;

  const data = (await res.json()) as {
    oficial?: { value_buy?: number; value_sell?: number };
    last_update?: string;
  };
  const sell = data.oficial?.value_sell;
  if (typeof sell !== 'number' || !Number.isFinite(sell) || sell <= 0) {
    return null;
  }

  return {
    source: 'Banco de la Nación Argentina (Oficial Venta)',
    buy: typeof data.oficial?.value_buy === 'number' ? data.oficial.value_buy : sell,
    sell,
    updatedAt: data.last_update || new Date().toISOString(),
    live: true,
  };
}

export async function GET(): Promise<Response> {
  try {
    const primary = await fetchDolarApiOficial();
    if (primary) return jsonResponse(primary);
  } catch {
    // Try secondary official source
  }

  try {
    const secondary = await fetchBluelyticsOficial();
    if (secondary) return jsonResponse(secondary);
  } catch {
    // Fall back to reference rate
  }

  return jsonResponse({
    source: 'Banco de la Nación Argentina (Referencia)',
    buy: FALLBACK_BUY_RATE,
    sell: FALLBACK_SELL_RATE,
    updatedAt: new Date().toISOString(),
    live: false,
  });
}
