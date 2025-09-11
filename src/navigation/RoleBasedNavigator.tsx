import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import AdminTabNavigator from './AdminTabNavigator';
import TeacherTabNavigator from './TeacherTabNavigator';
import StudentTabNavigator from './StudentTabNavigator';

const RoleBasedNavigator = () => {
  const user = useSelector((state: RootState) => state.auth.user);

  const getTabNavigator = () => {
    switch (user?.role) {
      case 'ADMIN':
        return <AdminTabNavigator />;
      case 'TEACHER':
        return <TeacherTabNavigator />;
      case 'STUDENT':
        return <StudentTabNavigator />;
      default:
        return <StudentTabNavigator />; // fallback
    }
  };

  return getTabNavigator();
};

export default RoleBasedNavigator;
