import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import Card from '../../components/Card';
import { gradeService, Grade } from '../../services/gradeService';

const StudentGradesScreen = () => {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const user = useSelector((state: RootState) => state.auth.user);

  // Load grades for the logged-in student
  const loadGrades = async () => {
    if (!user?.id) {
      console.log('No user ID found');
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      console.log(`🔄 Loading grades for student ID: ${user.id}`);
      
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found. Please login first.');
      }
      
      console.log('✅ Auth token found, proceeding with API call...');
      
      // Get grades by student ID
      const studentGrades = await gradeService.getGradesByStudentId(user.id);
      console.log('✅ Loaded student grades:', studentGrades);
      
      // Sort grades by exam name
      const sortedGrades = studentGrades.sort((a, b) => a.examName.localeCompare(b.examName));
      setGrades(sortedGrades);
    } catch (error: any) {
      console.error('❌ Load grades error:', error);
      const errorMessage = error.message || error.response?.data?.message || 'Failed to load grades';
      console.error('Error details:', errorMessage);
      setGrades([]);
    } finally {
      setLoading(false);
    }
  };

  // Refresh data
  const onRefresh = async () => {
    setRefreshing(true);
    await loadGrades();
    setRefreshing(false);
  };

  // Load grades on component mount
  useEffect(() => {
    loadGrades();
  }, [user?.id]);

  // Calculate average grade
  const calculateAverage = () => {
    if (grades.length === 0) return 0;
    const total = grades.reduce((sum, grade) => sum + grade.result, 0);
    return (total / grades.length).toFixed(1);
  };

  // Get grade letter
  const getGradeLetter = (result: number) => {
    if (result >= 90) return 'A+';
    if (result >= 85) return 'A';
    if (result >= 80) return 'A-';
    if (result >= 75) return 'B+';
    if (result >= 70) return 'B';
    if (result >= 65) return 'B-';
    if (result >= 60) return 'C+';
    if (result >= 55) return 'C';
    if (result >= 50) return 'C-';
    if (result >= 40) return 'D';
    return 'F';
  };

  // Get grade color
  const getGradeColor = (result: number) => {
    if (result >= 80) return '#10B981';
    if (result >= 60) return '#F59E0B';
    return '#EF4444';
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
          <Ionicons name="bar-chart-outline" size={28} color="#FF9800" />
          <Text style={styles.title}>My Grades</Text>
        </View>
        <Text style={styles.subtitle}>View all your exam results</Text>
      </View>

      {/* Statistics Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Ionicons name="trophy-outline" size={24} color="#FF9800" />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statNumber}>{calculateAverage()}%</Text>
            <Text style={styles.statLabel}>Average Grade</Text>
          </View>
        </View>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Ionicons name="document-text-outline" size={24} color="#10B981" />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statNumber}>{grades.length}</Text>
            <Text style={styles.statLabel}>Total Exams</Text>
          </View>
        </View>
      </View>

      {/* Grades List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF9800" />
          <Text style={styles.loadingText}>Loading your grades...</Text>
        </View>
      ) : (
        <View style={styles.gradesList}>
          <Text style={styles.sectionTitle}>Exam Results</Text>
          
          {grades.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconContainer}>
                <Ionicons name="bar-chart-outline" size={48} color="#9CA3AF" />
              </View>
              <Text style={styles.emptyTitle}>No Grades Found</Text>
              <Text style={styles.emptyText}>
                You don't have any grades recorded yet. Check back after your exams.
              </Text>
            </View>
          ) : (
            grades.map((grade) => (
              <Card key={grade.examId} style={styles.gradeCard}>
                <View style={styles.gradeInfo}>
                  <View style={styles.examIcon}>
                    <Ionicons name="document-text" size={24} color="#FF9800" />
                  </View>
                  <View style={styles.gradeDetails}>
                    <Text style={styles.examName}>{grade.examName}</Text>
                    <View style={styles.courseInfo}>
                      <Ionicons name="book-outline" size={16} color="#6B7280" />
                      <Text style={styles.courseText}>
                        {grade.course?.courseName || `Course #${grade.courseId}`}
                      </Text>
                    </View>
                    <View style={styles.gradeScore}>
                      <Text style={styles.scoreText}>Score: {grade.result}%</Text>
                      <View style={[styles.gradeBadge, { backgroundColor: getGradeColor(grade.result) }]}>
                        <Text style={styles.gradeText}>{getGradeLetter(grade.result)}</Text>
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
  gradesList: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 15,
  },
  gradeCard: {
    marginBottom: 12,
  },
  gradeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  examIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fef3c7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  gradeDetails: {
    flex: 1,
  },
  examName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  courseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  courseText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 6,
  },
  gradeScore: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scoreText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  gradeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  gradeText: {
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

export default StudentGradesScreen;
