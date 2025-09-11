import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../../components/Card';

const TeacherGradesScreen = () => {
  const grades = [
    { id: 1, student: 'John Smith', subject: 'Mathematics', grade: 'A+', score: 95 },
    { id: 2, student: 'Emma Wilson', subject: 'Physics', grade: 'A', score: 88 },
    { id: 3, student: 'David Brown', subject: 'Chemistry', grade: 'B+', score: 82 },
    { id: 4, student: 'Sarah Johnson', subject: 'Biology', grade: 'A-', score: 90 },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Grades Management</Text>
        <TouchableOpacity style={styles.addButton}>
          <Ionicons name="add" size={24} color="#4CAF50" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>45</Text>
          <Text style={styles.statLabel}>Total Grades</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>87%</Text>
          <Text style={styles.statLabel}>Avg Score</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>12</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
      </View>

      <View style={styles.gradesList}>
        <Text style={styles.sectionTitle}>Recent Grades</Text>
        {grades.map((grade) => (
          <Card key={grade.id} style={styles.gradeCard}>
            <View style={styles.gradeInfo}>
              <View style={styles.gradeIcon}>
                <Ionicons name="school" size={24} color="#4CAF50" />
              </View>
              <View style={styles.gradeDetails}>
                <Text style={styles.studentName}>{grade.student}</Text>
                <Text style={styles.subjectName}>{grade.subject}</Text>
                <View style={styles.gradeScore}>
                  <Text style={styles.scoreText}>Score: {grade.score}%</Text>
                  <View style={[styles.gradeBadge, { backgroundColor: getGradeColor(grade.grade) }]}>
                    <Text style={styles.gradeText}>{grade.grade}</Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity style={styles.moreButton}>
                <Ionicons name="ellipsis-vertical" size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
};

const getGradeColor = (grade: string) => {
  switch (grade) {
    case 'A+':
    case 'A':
      return '#10B981';
    case 'A-':
    case 'B+':
      return '#3B82F6';
    case 'B':
    case 'B-':
      return '#F59E0B';
    default:
      return '#EF4444';
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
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
  gradeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  gradeDetails: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  subjectName: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  gradeScore: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 10,
  },
  scoreText: {
    fontSize: 12,
    color: '#9ca3af',
  },
  gradeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  gradeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
  moreButton: {
    padding: 8,
  },
});

export default TeacherGradesScreen;
