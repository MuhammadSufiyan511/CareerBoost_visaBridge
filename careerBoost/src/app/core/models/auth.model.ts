export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: 'job_seeker' | 'employer' | 'admin';
  phone?: string;
  avatarUrl?: string;
  createdAt?: string;
  // Additional fields from profiles
  title?: string;
  bio?: string;
  companyName?: string;
  companyLogo?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'job_seeker' | 'employer';
  phone?: string;
  companyName?: string;
}

export interface LoginResponse {
  message: string;
  user: User;
  token: string;
}

export interface ApiResponse<T = any> {
  message?: string;
  data?: T;
  errors?: any[];
}