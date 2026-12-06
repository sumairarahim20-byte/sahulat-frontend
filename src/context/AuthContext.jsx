import { createContext, useCallback, useContext, useState } from 'react';
import { api, setApiAccessToken } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState('');
  const [walletBalance, setWalletBalance] = useState(0);
  const [providerProfile, setProviderProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);

  const applySession = useCallback((nextToken, nextUser) => {
    setApiAccessToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!token && !user) return null;
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setWalletBalance(data.walletBalance ?? 0);
      setProviderProfile(data.providerProfile ?? null);
      return data;
    } catch {
      return null;
    }
  }, [token, user]);

  const login = useCallback(async (credentials) => {
    setAuthLoading(true);
    try {
      const { data } = await api.post('/auth/login', credentials);
      applySession(data.token, data.user);
      const meRes = await api.get('/auth/me');
      setWalletBalance(meRes.data.walletBalance ?? 0);
      setProviderProfile(meRes.data.providerProfile ?? null);
      return meRes.data.user;
    } finally {
      setAuthLoading(false);
    }
  }, [applySession]);

  const register = useCallback(async (payload) => {
    setAuthLoading(true);
    try {
      const { data } = await api.post('/auth/register', payload);
      applySession(data.token, data.user);
      const meRes = await api.get('/auth/me');
      setWalletBalance(meRes.data.walletBalance ?? 0);
      setProviderProfile(meRes.data.providerProfile ?? null);
      return meRes.data.user;
    } finally {
      setAuthLoading(false);
    }
  }, [applySession]);

  const logout = useCallback(async () => {
    try {
      if (token) {
        await api.post('/auth/logout');
      }
    } catch {
      // Ignore network errors during logout cleanup
    } finally {
      setApiAccessToken('');
      setToken('');
      setUser(null);
      setWalletBalance(0);
      setProviderProfile(null);
    }
  }, [token]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        walletBalance,
        setWalletBalance,
        providerProfile,
        setProviderProfile,
        authLoading,
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
