import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import AuthStack from './AuthStack';
import RoleBasedNavigator from './RoleBasedNavigator';

const AppNavigator = () => {
  const token = useSelector((state: RootState) => state.auth.token);
  return (
    <NavigationContainer>
      {token ? <RoleBasedNavigator /> : <AuthStack />}
    </NavigationContainer>
  );
};

export default AppNavigator;
