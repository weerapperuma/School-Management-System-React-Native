import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import TeacherTabNavigator from './TeacherTabNavigator';
import SettingsScreen from '../screens/admin/SettingsScreen';

const Stack = createStackNavigator();

const TeacherStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#4CAF50',
        },
        headerTintColor: '#ffffff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="TeacherTabs" 
        component={TeacherTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
    </Stack.Navigator>
  );
};

export default TeacherStackNavigator;
