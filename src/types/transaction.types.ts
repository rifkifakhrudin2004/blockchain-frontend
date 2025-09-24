export interface Transaction {
  id: number;
  transaction_id: string;
  from_user_id: number;
  to_user_id: number;
  from_username?: string;
  to_username?: string;
  from_email?: string;
  to_email?: string;
  project_id: string;
  project_name?: string;
  token_amount: number;
  total_value: number;
  transaction_type: 'purchase' | 'transfer' | 'profit_distribution';
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  blockchain_hash?: string;
  created_at: string;
  approved_at?: string;
}