const TEST_ORIGIN = 'http://localhost:8000';

export function corsHeadersFor(origin: string): Record<string, string> | null {
  const environment = Deno.env.get('VH_ENVIRONMENT')?.trim().toLowerCase();
  const configured = (Deno.env.get('VH_ALLOWED_ORIGINS') || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  if (!configured.length || new Set(configured).size !== configured.length) return null;

  if (environment === 'test') {
    if (configured.some((value) => value !== TEST_ORIGIN) || origin !== TEST_ORIGIN) return null;
  } else if (environment === 'production') {
    if (configured.some((value) => {
      try {
        const parsed = new URL(value);
        return parsed.protocol !== 'https:' || parsed.origin !== value || parsed.hostname.endsWith('.supabase.co');
      } catch { return true; }
    }) || !configured.includes(origin)) return null;
  } else {
    return null;
  }

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
}
