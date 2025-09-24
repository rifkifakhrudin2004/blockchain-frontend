// src/hooks/useProfits.ts
import { useState, useCallback } from 'react';
import api from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/constants';
import {
  ProfitDistribution,
  UserProfitRecord,
  DistributeProfitData,
  APIResponse,
} from '@/types/index.types';

export const useProfits = () => {
  const [profitDistributions, setProfitDistributions] = useState<ProfitDistribution[]>([]);
  const [userProfits, setUserProfits] = useState<UserProfitRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const distributeProfit = useCallback(
    async (
      data: DistributeProfitData
    ): Promise<{ success: boolean; error?: string; data?: any }> => {
      setLoading(true);
      setError(null);

      try {
        const response = await api.post<APIResponse<any>>(
          API_ENDPOINTS.profits.distribute,
          data
        );
        if (response.data?.data) {
          return { success: true, data: response.data.data };
        }
        return { success: false, error: 'Failed to distribute profit' };
      } catch (err: any) {
        const errorMessage =
          err.response?.data?.message || 'Failed to distribute profit';
        setError(errorMessage);
        return { success: false, error: errorMessage };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const fetchProfitHistory = useCallback(async (projectId: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<APIResponse<ProfitDistribution[]>>(
        API_ENDPOINTS.profits.history(projectId)
      );
      if (response.data?.data) {
        setProfitDistributions(response.data.data);
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || 'Failed to fetch profit history';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMyProfits = useCallback(async (projectId?: string) => {
    setLoading(true);
    setError(null);

    try {
      const queryParams = projectId ? `?projectId=${projectId}` : '';
      const response = await api.get<APIResponse<UserProfitRecord[]>>(
        `${API_ENDPOINTS.profits.myProfits}${queryParams}`
      );
      if (response.data?.data) {
        setUserProfits(response.data.data);
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || 'Failed to fetch your profit history';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const calculateTotalProfits = useCallback(
    (profits: UserProfitRecord[]): number => {
      return profits.reduce((total, profit) => total + profit.profit_amount, 0);
    },
    []
  );

  const getProfitsByProject = useCallback(
    (profits: UserProfitRecord[], projectId: string): UserProfitRecord[] => {
      return profits.filter((profit) => profit.project_id === projectId);
    },
    []
  );

  return {
    profitDistributions,
    userProfits,
    loading,
    error,
    distributeProfit,
    fetchProfitHistory,
    fetchMyProfits,
    calculateTotalProfits,
    getProfitsByProject,
  };
};
