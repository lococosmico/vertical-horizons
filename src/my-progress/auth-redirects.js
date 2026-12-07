const PRODUCTION_APP_BASE_URL = 'https://verticalhorizons.ch/my-progress/';
const AUTH_REDIRECT_PAGES = new Set(['app.html', 'reset.html', 'login.html']);

/**
 * Build a safe callback URL for the active Supabase environment.
 * Production always returns to the canonical public website, even if the
 * production bundle is accidentally opened from a local development server.
 * TEST is deliberately restricted to the isolated localhost:8000 preview.
 */
export function getAuthRedirectUrl(page, environment, currentOrigin) {
  if (!AUTH_REDIRECT_PAGES.has(page)) {
    throw new TypeError('Unsupported authentication redirect page.');
  }

  if (environment === 'production') {
    return new URL(page, PRODUCTION_APP_BASE_URL).href;
  }

  if (environment === 'test') {
    let origin;
    try {
      origin = new URL(currentOrigin);
    } catch {
      throw new TypeError('A valid TEST origin is required for authentication redirects.');
    }
    if (origin.origin !== 'http://localhost:8000') {
      throw new TypeError('The TEST environment may only redirect to http://localhost:8000.');
    }
    return new URL(page, 'http://localhost:8000/my-progress/').href;
  }

  throw new TypeError('Unknown Supabase environment; authentication redirect blocked.');
}
