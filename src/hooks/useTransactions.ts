import { useState, useCallback } from 'react';
import api from '@/lib/api';
import { API_ENDPOINTS, DEFAULT_PAGE_SIZE } from '@/lib/constants';
import { Transaction, ApiResponseWithPagination } from '@/types/index.types';

export const useTransactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<any>(null);

  const fetchMyTransactions = useCallback(async (page = 1, limit = DEFAULT_PAGE_SIZE) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.get<ApiResponseWithPagination<Transaction[]>>(
        `${API_ENDPOINTS.transactions.my}?page=${page}&limit=${limit}`
      );
      if (response.data?.data) {
        setTransactions(response.data.data);
        setPagination(response.data.pagination);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch your transactions';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAllTransactions = useCallback(async (page = 1, limit = DEFAULT_PAGE_SIZE) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.get<ApiResponseWithPagination<Transaction[]>>(
        `${API_ENDPOINTS.transactions.all}?page=${page}&limit=${limit}`
      );
      if (response.data?.data) {
        setTransactions(response.data.data);
        setPagination(response.data.pagination);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch transactions';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTransactionsByProject = useCallback(async (projectId: string, page = 1, limit = DEFAULT_PAGE_SIZE) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.get<ApiResponseWithPagination<Transaction[]>>(
        `${API_ENDPOINTS.transactions.byProject(projectId)}?page=${page}&limit=${limit}`
      );
      if (response.data?.data) {
        setTransactions(response.data.data);
        setPagination(response.data.pagination);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch project transactions';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAllTransactionsAdmin = useCallback(async (page = 1, limit = DEFAULT_PAGE_SIZE, status?: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });
      
      if (status) {
        queryParams.append('status', status);
      }

      const response = await api.get<ApiResponseWithPagination<Transaction[]>>(
        `${API_ENDPOINTS.transactions.adminAll}?${queryParams.toString()}`
      );
      if (response.data?.data) {
        setTransactions(response.data.data);
        setPagination(response.data.pagination);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch all transactions';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const approveTransaction = useCallback(async (transactionId: string): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);
    setError(null);
    
    try {
      await api.put(API_ENDPOINTS.transactions.approve(transactionId));
      // Refresh the transactions list
      await fetchAllTransactionsAdmin();
      return { success: true };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to approve transaction';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [fetchAllTransactionsAdmin]);

  const rejectTransaction = useCallback(async (transactionId: string, reason?: string): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);
    setError(null);
    
    try {
      await api.put(API_ENDPOINTS.transactions.reject(transactionId), { reason });
      // Refresh the transactions list
      await fetchAllTransactionsAdmin();
      return { success: true };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to reject transaction';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [fetchAllTransactionsAdmin]);

  return {
    transactions,
    loading,
    error,
    pagination,
    fetchMyTransactions,
    fetchAllTransactions,
    fetchTransactionsByProject,
    fetchAllTransactionsAdmin,
    approveTransaction,
    rejectTransaction,
  };
};