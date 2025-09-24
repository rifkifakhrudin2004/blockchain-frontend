export interface Project {
  id: number;
  project_id: string;
  name: string;
  description: string;
  total_tokens: number;
  available_tokens: number;
  token_price: number;
  initial_capital: number;
  admin_id: number;
  admin_name?: string;
  admin_email?: string;
  status: 'active' | 'completed' | 'cancelled';
  created_at: string;
  updated_at?: string;
}

export interface CreateProjectData {
  name: string;
  description: string;
  total_tokens: number;
  token_price: number;
  initial_capital: number;
}

export interface PurchaseTokenData {
  project_id: string;
  amount: number;
}
