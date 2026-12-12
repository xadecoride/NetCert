"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { authApi } from "@/lib/api";
import { getToken, setToken, clearToken } from "@/lib/auth-token";

/** Пользователь в токенной модели — только производный идентификатор. */
interface User {
  id: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  /** Ввести существующий токен: сохранить и проверить вызовом /auth/me. */
  loginWithToken: (token: string) => Promise<void>;
  /** Выпустить новый токен на сервере (ещё не сохранять — показать пользователю один раз). */
  createToken: () => Promise<{ token: string; user_id: string }>;
  /** Сохранить свежевыпущенный токен и войти под ним. */
  adoptToken: (token: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    try {
      const profile = await authApi.getProfile();
      setUser({ id: profile.user_id });
    } catch {
      clearToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (getToken()) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [fetchProfile]);

  const loginWithToken = async (token: string) => {
    setToken(token);
    try {
      const profile = await authApi.getProfile();
      setUser({ id: profile.user_id });
    } catch (err) {
      clearToken();
      setUser(null);
      throw err;
    }
  };

  const createToken = async () => authApi.createToken();

  const adoptToken = async (token: string) => {
    setToken(token);
    const profile = await authApi.getProfile();
    setUser({ id: profile.user_id });
  };

  const logout = () => {
    clearToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, loginWithToken, createToken, adoptToken, logout, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
