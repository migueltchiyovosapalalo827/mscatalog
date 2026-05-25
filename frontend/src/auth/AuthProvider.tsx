import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import apiClient from '../api/apiClient';
import { clearAccessToken, clearMe, getAccessToken, getMe, setAccessToken, setMe } from './authStorage';
import type { Me } from './authStorage';

type AuthContextValue = {
  token: string | null;
  me: Me | null;
  loading: boolean;
  login: (token: string, me: Me) => void;
  logout: () => void;
  refreshMe: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(() => getAccessToken());
  const [me, setMeState] = useState<Me | null>(() => getMe());
  const [loading, setLoading] = useState(false);

  const refreshMe = async () => {
    if (!token) return;

    setLoading(true);
    try {
      const res = await apiClient.get('/api/auth/me');
      setMeState(res.data as Me);
      setMe(res.data as Me);
    } catch {
      clearAccessToken();
      clearMe();
      setTokenState(null);
      setMeState(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && !me) {
      void refreshMe();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      me,
      loading,
      login: (nextToken, nextMe) => {
        setAccessToken(nextToken);
        setMe(nextMe);
        setTokenState(nextToken);
        setMeState(nextMe);
      },
      logout: () => {
        clearAccessToken();
        clearMe();
        setTokenState(null);
        setMeState(null);
      },
      refreshMe,
    }),
    [loading, me, token],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

