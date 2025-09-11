import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Card from '../../components/Card';
import { courseService } from '../../services/courseService';

interface Course {
  courseId: number;
  courseName: string;
  status: string;
  teacherId: number;
  teacher?: {
    teacherId: number;
    fullName: string;
    subjectTeach: string;
  };
}

const StudentCoursesScreen = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load all active courses
  const loadCourses = async () => {
    setLoading(true);
    try {
      console.log('🔄 Loading active courses for student...');
      
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found. Please login first.');
      }
      
      console.log('✅ Auth token found, proceeding with API call...');
      
      // Get all courses and filter for active ones
      const allCourses = await courseService.getAllCourses();
      console.log('✅ Loaded all courses:', allCourses);
      
      // Filter for active courses only
      const activeCourses = allCourses.filter(course => course.status === 'AVAILABLE');
      console.log('✅ Filtered active courses:', activeCourses);
      
      // Sort courses by name
      const sortedCourses = activeCourses.sort((a, b) => a.courseName.localeCompare(b.courseName));
      setCourses(sortedCourses);
    } catch (error: any) {
      console.error('❌ Load courses error:', error);
      const errorMessage = error.message || error.response?.data?.message || 'Failed to load courses';
      console.error('Error details:', errorMessage);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  // Refresh data
  const onRefresh = async () => {
    setRefreshing(true);
    await loadCourses();
    setRefreshing(false);
  };

  // Load courses on component mount
  useEffect(() => {
    loadCourses();
  }, []);

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return '#10B981';
      case 'UNAVAILABLE':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  // Get status text
  const getStatusText = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return 'Available';
      case 'UNAVAILABLE':
        return 'Unavailable';
      default:
        return status;
    }
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Ionicons name="book-outline" size={28} color="#FF9800" />
          <Text style={styles.title}>My Courses</Text>
        </View>
        <Text style={styles.subtitle}>View all available courses</Text>
      </View>

      {/* Statistics */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Ionicons name="book" size={24} color="#FF9800" />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statNumber}>{courses.length}</Text>
            <Text style={styles.statLabel}>Total Courses</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statNumber}>
              {courses.filter(course => course.status === 'AVAILABLE').length}
            </Text>
            <Text style={styles.statLabel}>Available</Text>
          </View>
        </View>
      </View>

      {/* Courses List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF9800" />
          <Text style={styles.loadingText}>Loading courses...</Text>
        </View>
      ) : (
        <View style={styles.coursesList}>
          <Text style={styles.sectionTitle}>Available Courses</Text>
          
          {courses.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconContainer}>
                <Ionicons name="book-outline" size={48} color="#9CA3AF" />
              </View>
              <Text style={styles.emptyTitle}>No Courses Available</Text>
              <Text style={styles.emptyText}>
                There are currently no available courses. Please check back later.
              </Text>
            </View>
          ) : (
            courses.map((course) => (
              <Card key={course.courseId} style={styles.courseCard}>
                <View style={styles.courseInfo}>
                  <View style={styles.courseIcon}>
                    <Ionicons name="book" size={24} color="#FF9800" />
                  </View>
                  <View style={styles.courseDetails}>
                    <Text style={styles.courseName}>{course.courseName}</Text>
                    <View style={styles.courseMeta}>
                      <View style={styles.teacherInfo}>
                        <Ionicons name="person-outline" size={16} color="#6B7280" />
                        <Text style={styles.teacherText}>
                          {course.teacher?.fullName || `Teacher #${course.teacherId}`}
                        </Text>
                      </View>
                      {course.teacher?.subjectTeach && (
                        <View style={styles.subjectInfo}>
                          <Ionicons name="library-outline" size={16} color="#6B7280" />
                          <Text style={styles.subjectText}>{course.teacher.subjectTeach}</Text>
                        </View>
                      )}
                    </View>
                    <View style={styles.statusContainer}>
                      <View style={[
                        styles.statusBadge, 
                        { backgroundColor: getStatusColor(course.status) }
                      ]}>
                        <Text style={styles.statusText}>
                          {getStatusText(course.status)}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </Card>
            ))
          )}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginLeft: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 36,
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
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fef3c7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  statContent: {
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF9800',
  },
  statLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6b7280',
  },
  coursesList: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 15,
  },
  courseCard: {
    marginBottom: 12,
  },
  courseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  courseIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fef3c7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  courseDetails: {
    flex: 1,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  courseMeta: {
    marginBottom: 8,
  },
  teacherInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  teacherText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 6,
  },
  subjectInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subjectText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 6,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default StudentCoursesScreen;
