import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Card from '../../components/Card';
import client from '../../api/client';

const HomeScreen = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const navigation = useNavigation();
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalTeachers, setTotalTeachers] = useState(0);
  const [adminName, setAdminName] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch actual student count, teachers count, and admin name
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch total students count
        const studentsResponse = await client.get('/api/students');
        if (studentsResponse.data && Array.isArray(studentsResponse.data)) {
          setTotalStudents(studentsResponse.data.length);
        }

        // Fetch total teachers count
        const teachersResponse = await client.get('/api/teachers');
        if (teachersResponse.data && Array.isArray(teachersResponse.data)) {
          setTotalTeachers(teachersResponse.data.length);
        }

        // Fetch admin name if user is admin
        if (user?.role === 'ADMIN' && user?.id) {
          try {
            const adminResponse = await client.get(`/api/admins/${user.id}`);
            if (adminResponse.data && adminResponse.data.fullName) {
              setAdminName(adminResponse.data.fullName);
            }
          } catch (adminError) {
            console.log('Admin name not available, using fallback');
            // Fallback to a generic admin name or keep empty
            setAdminName('');
          }
        }

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        // Fallback to default values
        setTotalStudents(0);
        setTotalTeachers(0);
        setAdminName('');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.id, user?.role]);

  const getRoleColor = () => {
    switch (user?.role) {
      case 'ADMIN': return '#667eea';
      case 'TEACHER': return '#4CAF50';
      case 'STUDENT': return '#FF9800';
      default: return '#667eea';
    }
  };

  const getRoleIcon = () => {
    switch (user?.role) {
      case 'ADMIN': return 'shield';
      case 'TEACHER': return 'school';
      case 'STUDENT': return 'person';
      default: return 'person';
    }
  };

  const getQuickActions = () => {
    switch (user?.role) {
      case 'ADMIN':
        return [
          { title: 'Manage Teachers', icon: 'people', color: '#667eea', onPress: () => navigation.navigate('Teachers' as never) },
          { title: 'Manage Students', icon: 'school', color: '#667eea', onPress: () => navigation.navigate('Students' as never) },
          { title: 'Manage Courses', icon: 'book', color: '#667eea', onPress: () => navigation.navigate('Courses' as never) },
          { title: 'System Settings', icon: 'settings', color: '#667eea', onPress: () => navigation.navigate('Settings' as never) },
        ];
      case 'TEACHER':
        return [
          { title: 'Students', icon: 'people', color: '#4CAF50', onPress: () => navigation.navigate('Students' as never) },
          { title: 'My Courses', icon: 'book', color: '#4CAF50', onPress: () => navigation.navigate('Courses' as never) },
          { title: 'Grades', icon: 'bar-chart', color: '#4CAF50', onPress: () => navigation.navigate('Grades' as never) },
          { title: 'Settings', icon: 'settings', color: '#4CAF50', onPress: () => {
            // Navigate to Settings screen (modal or push navigation)
            navigation.navigate('Settings' as never);
          } },
        ];
      case 'STUDENT':
        return [
          { title: 'My Courses', icon: 'book', color: '#FF9800', onPress: () => {} },
          { title: 'My Grades', icon: 'bar-chart', color: '#FF9800', onPress: () => {} },
          { title: 'Assignments', icon: 'document-text', color: '#FF9800', onPress: () => {} },
          { title: 'Schedule', icon: 'calendar', color: '#FF9800', onPress: () => {} },
        ];
      default:
        return [];
    }
  };

  const quickActions = getQuickActions();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.welcomeSection}>
          <View style={[styles.roleIcon, { backgroundColor: getRoleColor() }]}>
            <Ionicons name={getRoleIcon()} size={24} color="#ffffff" />
          </View>
          <View style={styles.welcomeText}>
            <Text style={styles.welcomeTitle}>Dashboard</Text>
            <Text style={styles.roleText}>
              {user?.role === 'ADMIN' && adminName ? adminName : `${user?.role} #${user?.id}`}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: getRoleColor() }]}>
            {loading ? '...' : (user?.role === 'ADMIN' ? totalStudents : user?.role === 'TEACHER' ? totalStudents : '5')}
          </Text>
          <Text style={styles.statLabel}>
            {user?.role === 'ADMIN' ? 'Total Students' : user?.role === 'TEACHER' ? 'Students' : 'My Courses'}
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: getRoleColor() }]}>
            {loading ? '...' : (user?.role === 'ADMIN' ? totalTeachers : user?.role === 'TEACHER' ? '6' : '3.8')}
          </Text>
          <Text style={styles.statLabel}>
            {user?.role === 'ADMIN' ? 'Total Teachers' : user?.role === 'TEACHER' ? 'Courses' : 'GPA'}
          </Text>
        </View>
      </View>

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((action, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.actionCard}
              onPress={action.onPress || (() => {})}
            >
              <View style={[styles.actionIcon, { backgroundColor: action.color }]}>
                <Ionicons name={action.icon as any} size={24} color="#ffffff" />
              </View>
              <Text style={styles.actionTitle}>{action.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.recentActivity}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <Card style={styles.activityCard}>
          <View style={styles.activityItem}>
            <View style={[styles.activityIcon, { backgroundColor: getRoleColor() }]}>
              <Ionicons name="time" size={16} color="#ffffff" />
            </View>
            <View style={styles.activityDetails}>
              <Text style={styles.activityTitle}>Last login</Text>
              <Text style={styles.activityTime}>Today at 9:30 AM</Text>
            </View>
          </View>
        </Card>
  </View>
    </ScrollView>
);
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  welcomeSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roleIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  welcomeText: {
    flex: 1,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  roleText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
    textAlign: 'center',
  },
  quickActions: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 15,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
  actionCard: {
    width: '47%',
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    textAlign: 'center',
  },
  recentActivity: {
    padding: 20,
  },
  activityCard: {
    marginBottom: 12,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityDetails: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  activityTime: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
});

export default HomeScreen;
