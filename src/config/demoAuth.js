/**
 * Isolated demo admin authentication settings.
 * IMPORTANT: Client-side credentials are for demo walkthroughs ONLY and provide
 * zero real security. A production deployment MUST use a backend auth service.
 */
export const DEMO_AUTH_CONFIG = {
  username: 'admin',
  password: 'Seafood@2026',
  sessionStorageKey: 'nsb_admin_session_v1',
  localStorageKey: 'nsb_admin_session_persist_v1',
  securityDisclaimer:
    'Demo authentication only: credentials live in client-side code. A production launch requires a backend with server-side authentication and access control.',
};
