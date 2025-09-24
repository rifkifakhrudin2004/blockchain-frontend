export interface User {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'user';
  wallet_address?: string;
  created_at?: string;
  updated_at?: string;
}

export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  username: string;
  email: string;
  password: string; 
  confirmPassword: string;
  wallet_address?: string;
}
export interface RegisterData {
  username: string;
  email: string;
  password: string;
  wallet_address?: string;
}
export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}
