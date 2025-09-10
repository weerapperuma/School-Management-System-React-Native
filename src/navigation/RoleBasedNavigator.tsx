import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import AdminDashboard from '../screens/dashboard/AdminDashboard';
import TeacherDashboard from '../screens/dashboard/TeacherDashboard';
import StudentDashboard from '../screens/dashboard/StudentDashboard';

const Stack = createNativeStackNavigator();

const RoleBasedNavigator = () => {
  const user = useSelector((state: RootState) => state.auth.user);

  const getDashboardComponent = () => {
    switch (user?.role) {
      case 'ADMIN':
        return AdminDashboard;
      case 'TEACHER':
        return TeacherDashboard;
      case 'STUDENT':
        return StudentDashboard;
      default:
        return StudentDashboard; // fallback
    }
  };

  const getScreenTitle = () => {
    switch (user?.role) {
      case 'ADMIN':
        return 'Admin Dashboard';
      case 'TEACHER':
        return 'Teacher Dashboard';
      case 'STUDENT':
        return 'Student Dashboard';
      default:
        return 'Dashboard';
    }
  };

  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Dashboard" 
        component={getDashboardComponent()}
        options={{
          title: getScreenTitle(),
          headerShown: false, // We have custom headers in our dashboard components
        }}
      />
    </Stack.Navigator>
  );
};

export default RoleBasedNavigator;
