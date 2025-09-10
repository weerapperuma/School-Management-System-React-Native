export interface User {
  id: number;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
  email?: string;
  fullName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  id: number;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
}
