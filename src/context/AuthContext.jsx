import { useCallback, useMemo, useState } from 'react';
import { DEMO_AUTH_CONFIG } from '../config/demoAuth';
import { AuthContext } from './contexts';

function readInitialSession() {
  try {
    const rawSession = sessionStorage.getItem(DEMO_AUTH_CONFIG.sessionStorageKey);
    if (rawSession) {
      const parsed = JSON.parse(rawSession);
      if (parsed?.authenticated) return parsed;
    }
    const rawLocal = localStorage.getItem(DEMO_AUTH_CONFIG.localStorageKey);
    if (rawLocal) {
      const parsed = JSON.parse(rawLocal);
      if (parsed?.authenticated) return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readInitialSession);

  const login = useCallback(({ username, password, rememberMe }) => {
    const cleanUser = String(username || '').trim();
    if (
      cleanUser === DEMO_AUTH_CONFIG.username &&
      password === DEMO_AUTH_CONFIG.password
    ) {
      const payload = {
        authenticated: true,
        username: cleanUser,
        role: 'Demo Store Manager',
        rememberMe: Boolean(rememberMe),
        loggedInAt: new Date().toISOString(),
      };
      sessionStorage.setItem(DEMO_AUTH_CONFIG.sessionStorageKey, JSON.stringify(payload));
      if (rememberMe) {
        localStorage.setItem(DEMO_AUTH_CONFIG.localStorageKey, JSON.stringify(payload));
      } else {
        localStorage.removeItem(DEMO_AUTH_CONFIG.localStorageKey);
      }
      setSession(payload);
      return { ok: true };
    }
    return {
      ok: false,
      error: 'Invalid demo credentials. Use the credentials shown in the Demo access box below.',
    };
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(DEMO_AUTH_CONFIG.sessionStorageKey);
    localStorage.removeItem(DEMO_AUTH_CONFIG.localStorageKey);
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({
      session,
      isAuthenticated: Boolean(session?.authenticated),
      login,
      logout,
    }),
    [session, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
