// src/lib/api.ts
import axios, { AxiosResponse } from 'axios';
import { 
  APIResponse, 
  LoginForm, 
  RegisterData, 
  CreateProjectData, 
  PurchaseTokenData, 
  DistributeProfitData,
  PaginationParams,
  UpdateProjectData
} from '@/types/index.types';
import { TOKEN_KEY, USER_KEY } from './constants';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        window.location.href = '/auth/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (data: LoginForm): Promise<AxiosResponse<APIResponse<any>>> =>
    api.post('/auth/login', data),
    
  register: (data: RegisterData): Promise<AxiosResponse<APIResponse<any>>> =>
    api.post('/auth/register', data),
};

// Projects API
export const projectsAPI = {
  getAll: (params?: PaginationParams): Promise<AxiosResponse<APIResponse<any>>> =>
    api.get('/projects', { params }),
    
  getById: (id: string): Promise<AxiosResponse<APIResponse<any>>> =>
    api.get(`/projects/${id}`),
    
  create: (data: CreateProjectData): Promise<AxiosResponse<APIResponse<any>>> =>
    api.post('/projects/create', data),
    
  getMyProjects: (): Promise<AxiosResponse<APIResponse<any>>> =>
    api.get('/projects/admin/my-projects'),

  getInvestorCount: (projectId: string): Promise<AxiosResponse<APIResponse<any>>> =>
    api.get(`/projects/${projectId}/investors/count`),

  getStats: (projectId: string): Promise<AxiosResponse<APIResponse<any>>> =>
    api.get(`/projects/${projectId}/stats`),

  getInvestors: (projectId: string): Promise<AxiosResponse<APIResponse<any>>> =>
    api.get(`/projects/${projectId}/investors`),

getTokenHolders: (projectId: string): Promise<AxiosResponse<APIResponse<any>>> =>
    api.get(`/projects/${projectId}/token-holders`),

getInvestorStats: (projectId: string): Promise<AxiosResponse<APIResponse<any>>> =>
    api.get(`/projects/${projectId}/investor-stats`),

updateProject: (projectId: string, data: UpdateProjectData): Promise<AxiosResponse<APIResponse<any>>> =>
    api.put(`/projects/admin/${projectId}`, data),
};

// Tokens API
export const tokensAPI = {
  purchase: (data: PurchaseTokenData): Promise<AxiosResponse<APIResponse<any>>> =>
    api.post('/tokens/purchase', data),
    
  getMyTokens: (): Promise<AxiosResponse<APIResponse<any>>> =>
    api.get('/tokens/my-tokens'),
    
  getByProject: (projectId: string): Promise<AxiosResponse<APIResponse<any>>> =>
    api.get(`/tokens/project/${projectId}`),
};

// Transactions API
export const transactionsAPI = {
  getAll: (params?: PaginationParams): Promise<AxiosResponse<APIResponse<any>>> =>
    api.get('/transactions', { params }),
    
  getMy: (params?: PaginationParams): Promise<AxiosResponse<APIResponse<any>>> =>
    api.get('/transactions/my', { params }),
    
  getByProject: (projectId: string, params?: PaginationParams): Promise<AxiosResponse<APIResponse<any>>> =>
    api.get(`/transactions/project/${projectId}`, { params }),
    
  getAllAdmin: (params?: PaginationParams): Promise<AxiosResponse<APIResponse<any>>> =>
    api.get('/transactions/admin/all', { params }),
    
  approve: (transactionId: string): Promise<AxiosResponse<APIResponse<any>>> =>
    api.put(`/transactions/${transactionId}/approve`),
    
  reject: (transactionId: string, reason?: string): Promise<AxiosResponse<APIResponse<any>>> =>
    api.put(`/transactions/${transactionId}/reject`, { reason }),
};

// Profits API
export const profitsAPI = {
  distribute: (data: DistributeProfitData): Promise<AxiosResponse<APIResponse<any>>> =>
    api.post('/profits/distribute', data),
    
  getHistory: (projectId: string): Promise<AxiosResponse<APIResponse<any>>> =>
    api.get(`/profits/history/${projectId}`),
    
  getMyProfits: (projectId?: string): Promise<AxiosResponse<APIResponse<any>>> =>
    api.get('/profits/my-profits', { params: projectId ? { projectId } : {} }),
};

export default api;