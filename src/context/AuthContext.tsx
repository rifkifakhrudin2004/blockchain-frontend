// src/context/AuthContext.tsx
'use client';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { User, LoginForm, RegisterForm, AuthResponse, RegisterData } from '@/types/index.types';
import { authAPI } from '@/lib/api';
import { TOKEN_KEY, USER_KEY } from '@/lib/constants';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (data: LoginForm) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterForm) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  getCurrentUser: () => User | null;
  getToken: () => string | null;
  isAuthenticated: () => boolean;
  isAdmin: () => boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Load user and token from localStorage on mount
    const savedUser = localStorage.getItem(USER_KEY);
    const savedToken = localStorage.getItem(TOKEN_KEY);
    
    if (savedUser && savedToken) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        setToken(savedToken);
        console.log('Auth restored:', { user: parsedUser, hasToken: !!savedToken });
      } catch (error) {
        console.error('Error parsing saved user data:', error);
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(TOKEN_KEY);
      }
    }
    
    setIsLoading(false);
  }, []);

  const login = async (data: LoginForm): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('Attempting login with:', { email: data.email });
      const response = await authAPI.login(data);
      
      console.log('Login response:', {
        status: response.status,
        data: response.data
      });

      // Handle direct response structure (not wrapped in data object)
      if (response.data?.user && response.data?.token) {
        const userData = response.data.user;
        const userToken = response.data.token;
        
        // Store user data and token
        localStorage.setItem(TOKEN_KEY, userToken);
        localStorage.setItem(USER_KEY, JSON.stringify(userData));
        
        console.log('Data stored in localStorage:', {
          tokenKey: TOKEN_KEY,
          userKey: USER_KEY,
          tokenExists: !!localStorage.getItem(TOKEN_KEY),
          userExists: !!localStorage.getItem(USER_KEY)
        });
        
        // Update state
        setUser(userData);
        setToken(userToken);
        
        console.log('Login successful, user data:', {
          role: userData.role,
          id: userData.id,
          username: userData.username
        });
        
        console.log('Token stored:', userToken.substring(0, 20) + '...');
        
        // Redirect based on role with a small delay to ensure state is updated
        setTimeout(() => {
          const targetRoute = userData.role === 'admin' ? '/dashboard/admin' : '/dashboard/user';
          console.log(`Attempting redirect to: ${targetRoute}`);
          
          try {
            router.push(targetRoute);
            console.log(`Router.push(${targetRoute}) called successfully`);
          } catch (error) {
            console.error('Router.push failed:', error);
          }
        }, 100);
        
        return { success: true };
      }
      
      return { success: false, error: 'Login failed - Invalid response format' };
    } catch (err: any) {
      console.error('Login error:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Login failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterForm): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);
    setError(null);
    
    if (data.password !== data.confirmPassword) {
      const errorMessage = 'Passwords do not match';
      setError(errorMessage);
      setLoading(false);
      return { success: false, error: errorMessage };
    }

    try {
      const { confirmPassword, ...registerData }: { confirmPassword: string } & RegisterData = data;
      const response = await authAPI.register(registerData);
      
      // Handle direct response structure (not wrapped in data object)
      if (response.data?.user && response.data?.token) {
        const userData = response.data.user;
        const userToken = response.data.token;
        
        // Store user data and token
        localStorage.setItem(TOKEN_KEY, userToken);
        localStorage.setItem(USER_KEY, JSON.stringify(userData));
        
        // Update state
        setUser(userData);
        setToken(userToken);
        
        // Redirect based on role
        setTimeout(() => {
          if (userData.role === 'admin') {
            router.push('/dashboard/admin');
          } else {
            router.push('/dashboard/user');
          }
        }, 100);
        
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
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    router.push('/auth/login');
  };

  const getCurrentUser = (): User | null => {
    return user;
  };

  const getToken = (): string | null => {
    return token;
  };

  const isAuthenticated = (): boolean => {
    return !!token && !!user;
  };

  const isAdmin = (): boolean => {
    return user?.role === 'admin';
  };

  const value = {
    user,
    token,
    loading,
    error,
    login,
    register,
    logout,
    getCurrentUser,
    getToken,
    isAuthenticated,
    isAdmin,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};