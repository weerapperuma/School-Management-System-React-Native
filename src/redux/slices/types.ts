export interface AuthState {
  user: null | { id: number; role: 'ADMIN' | 'TEACHER' | 'STUDENT' };
  token: string | null;
}

export interface RootState {
  auth: AuthState;
}

export interface LoginSuccessPayload {
  user: { id: number; role: 'ADMIN' | 'TEACHER' | 'STUDENT' };
  token: string;
}
