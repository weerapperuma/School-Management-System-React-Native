import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../redux/store';
import Button from '../../components/Button';
import { logout } from '../../redux/slices/authSlice';

const TeacherDashboard = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Teacher Dashboard</Text>
        <Text style={styles.subtitle}>Welcome, Teacher #{user?.id}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Teaching Functions</Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>My Courses</Text>
          <Text style={styles.cardDescription}>View and manage your courses</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Student Management</Text>
          <Text style={styles.cardDescription}>Manage your students</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Assignments</Text>
          <Text style={styles.cardDescription}>Create and grade assignments</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Attendance</Text>
          <Text style={styles.cardDescription}>Track student attendance</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Grades</Text>
          <Text style={styles.cardDescription}>Manage student grades</Text>
        </View>
      </View>

      <Button title="Logout" onPress={handleLogout} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#4CAF50',
    padding: 20,
    paddingTop: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    marginTop: 5,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  card: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  cardDescription: {
    fontSize: 14,
    color: '#666',
  },
});

export default TeacherDashboard;
