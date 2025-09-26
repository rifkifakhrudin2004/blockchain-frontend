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

export interface UpdateProjectData {
  name: string;
  description: string;
  status: 'active' | 'completed' | 'cancelled';
}


export interface PurchaseTokenData {
  project_id: string;
  amount: number;
}
export interface ProjectInvestor {
  user_id: number;
  username: string;
  email: string;
  total_tokens: number;
  total_investment: number;
  percentage_ownership: number;
  first_purchase: string;
  last_purchase: string;
  purchase_count: number;
}

