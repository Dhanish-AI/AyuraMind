'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { AuthUser } from '@/types';
import { api } from '@/lib/api';

const AUTH_KEY = 'ayuramind_auth_user';

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const stored = localStorage.getItem(AUTH_KEY);
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
      try {
        const data = await api.login({ email, password });
        localStorage.setItem(AUTH_KEY, JSON.stringify(data.user));
        localStorage.setItem('ayuramind_token', data.token);
        setUser(data.user);
        return { success: true };
      } catch (e: any) {
        return { success: false, error: e.response?.data?.detail || 'Invalid credentials' };
      }
    },
    []
  );

  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string
    ): Promise<{ success: boolean; error?: string }> => {
      try {
        const data = await api.register({ name, email, password });
        localStorage.setItem(AUTH_KEY, JSON.stringify(data.user));
        localStorage.setItem('ayuramind_token', data.token);
        setUser(data.user);
        return { success: true };
      } catch (e: any) {
        return { success: false, error: e.response?.data?.detail || 'Registration failed' };
      }
    },
    []
  );

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem('ayuramind_token');
    setUser(null);
    router.push('/auth/login');
  }, [router]);

  const isAuthenticated = !!user && !isLoading;

  return { user, isLoading, isAuthenticated, login, register, logout };
}
