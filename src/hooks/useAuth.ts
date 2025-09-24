// src/hooks/useAuth.ts
import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import api from "@/lib/api"
import { API_ENDPOINTS } from '@/lib/constants';
import { LoginForm, RegisterForm, AuthResponse, User } from '@/types/index.types';

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const login = useCallback(async (data: LoginForm): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.post<AuthResponse>(API_ENDPOINTS.auth.login, data);
      
      if (response.data?.user && response.data?.token) {
        // Store user data and token
        localStorage.setItem('blockchain_app_token', response.data.token);
        localStorage.setItem('blockchain_app_user', JSON.stringify(response.data.user));
        
        // Redirect based on role
        if (response.data.user.role === 'admin') {
          router.push('/dashboard/admin');
        } else {
          router.push('/dashboard/user');
        }
        
        return { success: true };
      }
      
      return { success: false, error: 'Login failed' };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Login failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [router]);

  const register = useCallback(async (data: RegisterForm): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);
    setError(null);
    
    if (data.password !== data.confirmPassword) {
      const errorMessage = 'Passwords do not match';
      setError(errorMessage);
      setLoading(false);
      return { success: false, error: errorMessage };
    }

    try {
      const { confirmPassword, ...registerData } = data;
      const response = await api.post<AuthResponse>(API_ENDPOINTS.auth.register, registerData);
      
      if (response.data?.user && response.data?.token) {  
        // Store user data and token
        localStorage.setItem('blockchain_app_token', response.data.token);
        localStorage.setItem('blockchain_app_user', JSON.stringify(response.data.user));
        
        // Redirect based on role
        if (response.data.user.role === 'admin') {
          router.push('/dashboard/admin');
        } else {
          router.push('/dashboard/user');
        }
        
        return { success: true };
      }
      
      return { success: false, error: 'Registration failed' };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Registration failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [router]);

  const logout = useCallback(() => {
    localStorage.removeItem('blockchain_app_token');
    localStorage.removeItem('blockchain_app_user');
    router.push('/auth/login');
  }, [router]);

  const getCurrentUser = useCallback((): User | null => {
    if (typeof window === 'undefined') return null;
    
    try {
      const userStr = localStorage.getItem('blockchain_app_user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  }, []);

  const getToken = useCallback((): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('blockchain_app_token');
  }, []);

  const isAuthenticated = useCallback((): boolean => {
    return !!getToken() && !!getCurrentUser();
  }, [getToken, getCurrentUser]);

  const isAdmin = useCallback((): boolean => {
    const user = getCurrentUser();
    return user?.role === 'admin';
  }, [getCurrentUser]);

  return {
    loading,
    error,
    login,
    register,
    logout,
    getCurrentUser,
    getToken,
    isAuthenticated,
    isAdmin,
  };
};