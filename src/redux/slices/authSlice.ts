import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AuthState {
  user: null | { id: number; role: 'ADMIN' | 'TEACHER' | 'STUDENT' };
  token: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action: PayloadAction<{ user: { id: number; role: 'ADMIN' | 'TEACHER' | 'STUDENT' }; token: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      // Store auth data in AsyncStorage
      AsyncStorage.setItem('authToken', action.payload.token);
      AsyncStorage.setItem('userData', JSON.stringify(action.payload.user));
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      // Clear auth data from AsyncStorage
      AsyncStorage.removeItem('authToken');
      AsyncStorage.removeItem('userData');
    },
    restoreAuth: (state, action: PayloadAction<{ user: { id: number; role: 'ADMIN' | 'TEACHER' | 'STUDENT' }; token: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
  },
});

export const { loginSuccess, logout, restoreAuth } = authSlice.actions;
export default authSlice.reducer;
