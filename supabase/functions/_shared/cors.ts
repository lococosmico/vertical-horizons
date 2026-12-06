const PRODUCTION_ORIGINS = new Set(['https://verticalhorizons.ch']);

export function corsHeadersFor(origin: string): Record<string, string> | null {
  if (!PRODUCTION_ORIGINS.has(origin)) return null;

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
}
