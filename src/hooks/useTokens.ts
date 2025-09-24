// src/hooks/useTokens.ts
import { useState, useCallback } from 'react';
import api from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/constants';
import { Token, PurchaseTokenData, APIResponse } from '@/types/index.types';

export const useTokens = () => {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMyTokens = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.get<APIResponse<Token[]>>(API_ENDPOINTS.tokens.myTokens);
      if (response.data?.data) {
        setTokens(response.data.data);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch your tokens';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTokensByProject = useCallback(async (projectId: string): Promise<Token[]> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.get<APIResponse<Token[]>>(API_ENDPOINTS.tokens.byProject(projectId));
      if (response.data?.data) {
        return response.data.data;
      }
      return [];
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch project tokens';
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const purchaseTokens = useCallback(async (data: PurchaseTokenData): Promise<{ success: boolean; error?: string; token?: any }> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.post<APIResponse<any>>(API_ENDPOINTS.tokens.purchase, data);
      if (response.data?.token) {
        // Refresh tokens list
        await fetchMyTokens();
        return { success: true, token: response.data.token };
      }
      return { success: false, error: 'Failed to purchase tokens' };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to purchase tokens';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [fetchMyTokens]);

  const calculateTotalValue = useCallback((tokens: Token[]): number => {
    return tokens.reduce((total, token) => total + token.total_value, 0);
  }, []);

  const calculateTotalTokens = useCallback((tokens: Token[]): number => {
    return tokens.reduce((total, token) => total + token.amount, 0);
  }, []);

  const getTokensByProject = useCallback((tokens: Token[], projectId: string): Token[] => {
    return tokens.filter(token => token.project_id === projectId);
  }, []);

  return {
    tokens,
    loading,
    error,
    fetchMyTokens,
    fetchTokensByProject,
    purchaseTokens,
    calculateTotalValue,
    calculateTotalTokens,
    getTokensByProject,
  };
};