import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  getCurrentUser,
  loginUser,
  logoutSession,
  refreshSession,
  registerUser,
  type AuthResponse,
  type AuthUser,
} from "../api/client";

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const ACCESS_TOKEN_KEY = "lifefit_access_token";
const REFRESH_TOKEN_KEY = "lifefit_refresh_token";

function storeSession(session: AuthResponse) {
  localStorage.setItem(ACCESS_TOKEN_KEY, session.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
}

function clearSession() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem(ACCESS_TOKEN_KEY));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      const savedAccess = localStorage.getItem(ACCESS_TOKEN_KEY);
      const savedRefresh = localStorage.getItem(REFRESH_TOKEN_KEY);
      if (!savedAccess && !savedRefresh) {
        setLoading(false);
        return;
      }
      try {
        const me = savedAccess ? await getCurrentUser(savedAccess) : null;
        if (!cancelled && me) {
          setToken(savedAccess);
          setUser(me);
          setLoading(false);
          return;
        }
      } catch {
        // try refresh below
      }

      try {
        if (!savedRefresh) throw new Error("missing refresh token");
        const session = await refreshSession(savedRefresh);
        storeSession(session);
        const me = await getCurrentUser(session.accessToken);
        if (!cancelled) {
          setToken(session.accessToken);
          setUser(me);
        }
      } catch {
        clearSession();
        if (!cancelled) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      async login(email, password) {
        const session = await loginUser({ email, password });
        storeSession(session);
        setToken(session.accessToken);
        setUser(session.user);
      },
      async register(name, email, password) {
        const session = await registerUser({ name, email, password });
        storeSession(session);
        setToken(session.accessToken);
        setUser(session.user);
      },
      logout() {
        const currentRefresh = localStorage.getItem(REFRESH_TOKEN_KEY);
        void logoutSession(currentRefresh).catch(() => {
          // no-op: local logout always proceeds
        });
        clearSession();
        setToken(null);
        setUser(null);
      },
    }),
    [loading, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
