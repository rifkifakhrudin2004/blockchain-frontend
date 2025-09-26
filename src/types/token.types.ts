export interface Token {
  id: number;
  token_id: string;
  project_id: string;
  project_name?: string;
  project_description?: string;
  user_id: number;
  amount: number;
  price_per_token: number;
  total_value: number;
  status: 'active' | 'sold' | 'transferred';
  blockchain_hash?: string;
  created_at: string;
}
export interface TokenHolder {
  id: number;
  user_id: number;
  username: string;
  email: string;
  amount: number;
  total_value: number;
  price_per_token: number;
  percentage_ownership: number;
  purchase_date: string;
}


