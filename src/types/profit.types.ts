export interface ProfitDistribution {
id: number;
  project_id: string;
  total_profit: number;
  admin_share: number;
  user_share: number;
  profit_per_token: number;
  blockchain_hash: string;
  status: 'pending' | 'completed';
  distribution_date: string;
  created_at: string;
}

export interface UserProfitRecord {
  id: number;
  user_id: number;
  project_id: string;
  token_amount: number;
  profit_amount: number;
  distribution_id: number;
  created_at: string;
  distribution_date: string;
  project_name: string;
}

export interface DistributeProfitData {
  projectId: string;
  initialCapital: number;
  totalRevenue: number;
  newProfit: number;
}

interface ProfitHistoryProps {
  userRole?: 'admin' | 'user';
  projectId?: string;
  userId?: number;
}
