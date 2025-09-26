import { User } from './auth.types';
import { Project } from './project.types';


export interface APIResponse<T> {
  message: string;
  data?: T;
  user?: User;
  token?: string;
  project?: Project;
  pagination?: PaginationInfo;
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalTransactions: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}


export interface PaginationParams {
  page?: number;
  limit?: number;
  status?: string;
}

export interface ApiResponseWithPagination<T = any> extends APIResponse<T> {
  pagination: PaginationInfo;
}

export interface InvestorStats {
  total_investors: number;
  total_tokens_sold: number;
  total_investment: number;
  average_investment: number;
  first_investment: string;
  latest_investment: string;
}