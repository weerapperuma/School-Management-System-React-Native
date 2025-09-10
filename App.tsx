import React, { useEffect } from 'react';
import { Provider, useDispatch } from 'react-redux';
import { store } from './src/redux/store';
import AppNavigator from './src/navigation/AppNavigator';
import { restoreAuth } from './src/redux/slices/authSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AppContent = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const restoreAuthState = async () => {
      try {
        const token = await AsyncStorage.getItem('authToken');
        const userData = await AsyncStorage.getItem('userData');
        
        if (token && userData) {
          const user = JSON.parse(userData);
          dispatch(restoreAuth({ user, token }));
        }
      } catch (error) {
        console.error('Error restoring auth state:', error);
      }
    };

    restoreAuthState();
  }, [dispatch]);

  return <AppNavigator />;
};

export default function App() {
    return (
        <Provider store={store}>
            <AppContent />
        </Provider>
    );
}