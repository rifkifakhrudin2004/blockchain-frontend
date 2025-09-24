// src/lib/constants.ts
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const TOKEN_KEY = 'blockchain_app_token';
export const USER_KEY = 'blockchain_app_user';

// API Endpoints
export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
  },
  projects: {
    all: '/projects',
    create: '/projects',
    byId: (id: string) => `/projects/${id}`,
    myProjects: '/projects/admin/my-projects',
  },
  tokens: {
    purchase: '/tokens/purchase',
    myTokens: '/tokens/my-tokens',
    byProject: (projectId: string) => `/tokens/project/${projectId}`,
  },
  transactions: {
    all: '/transactions',
    my: '/transactions/my',
    byProject: (projectId: string) => `/transactions/project/${projectId}`,
    adminAll: '/transactions/admin/all',
    approve: (transactionId: string) => `/transactions/${transactionId}/approve`,
    reject: (transactionId: string) => `/transactions/${transactionId}/reject`,
  },
  profits: {
    distribute: '/profits/distribute',
    history: (projectId: string) => `/profits/history/${projectId}`,
    myProfits: '/profits/my-profits',
  },
} as const;

// Status mappings
export const STATUS_COLORS = {
  active: 'bg-green-100 text-green-800',
  completed: 'bg-blue-100 text-blue-800',
  cancelled: 'bg-red-100 text-red-800',
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  sold: 'bg-gray-100 text-gray-800',
  transferred: 'bg-purple-100 text-purple-800',
} as const;

export const STATUS_LABELS = {
  active: 'Active',
  completed: 'Completed',
  cancelled: 'Cancelled',
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  sold: 'Sold',
  transferred: 'Transferred',
} as const;

export const TRANSACTION_TYPE_LABELS = {
  purchase: 'Purchase',
  transfer: 'Transfer',
  profit_distribution: 'Profit Distribution',
} as const;

export const USER_ROLES = {
  admin: 'Administrator',
  user: 'User',
} as const;

// Pagination defaults
export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 50;

// Toast types
export const TOAST_TYPES = {
  success: 'success',
  error: 'error',
  warning: 'warning',
  info: 'info',
} as const;

// Form validation
export const VALIDATION_RULES = {
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Please enter a valid email address',
  },
  password: {
    minLength: 6,
    message: 'Password must be at least 6 characters long',
  },
  username: {
    minLength: 3,
    maxLength: 50,
    pattern: /^[a-zA-Z0-9_-]+$/,
    message: 'Username must be 3-50 characters and contain only letters, numbers, underscores, and hyphens',
  },
  walletAddress: {
    pattern: /^0x[a-fA-F0-9]{40}$/,
    message: 'Please enter a valid Ethereum wallet address',
  },
} as const;

// Blockchain constants
export const BLOCKCHAIN = {
  CONFIRMATION_BLOCKS: 1,
  GAS_LIMIT: 200000,
} as const;

// Date formats
export const DATE_FORMATS = {
  short: 'MMM dd, yyyy',
  long: 'MMMM dd, yyyy HH:mm',
  time: 'HH:mm:ss',
} as const;