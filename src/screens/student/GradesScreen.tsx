import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../../components/Card';

const StudentGradesScreen = () => {
  const grades = [
    { id: 1, subject: 'Mathematics', grade: 'A+', score: 95, credits: 4 },
    { id: 2, subject: 'Physics', grade: 'A', score: 88, credits: 3 },
    { id: 3, subject: 'Chemistry', grade: 'B+', score: 82, credits: 3 },
    { id: 4, subject: 'English', grade: 'A-', score: 90, credits: 3 },
    { id: 5, subject: 'History', grade: 'B', score: 78, credits: 2 },
  ];

  const calculateGPA = () => {
    const totalCredits = grades.reduce((sum, grade) => sum + grade.credits, 0);
    const weightedSum = grades.reduce((sum, grade) => {
      const gradePoints = getGradePoints(grade.grade);
      return sum + (gradePoints * grade.credits);
    }, 0);
    return (weightedSum / totalCredits).toFixed(2);
  };

  const getGradePoints = (grade: string) => {
    switch (grade) {
      case 'A+': return 4.0;
      case 'A': return 4.0;
      case 'A-': return 3.7;
      case 'B+': return 3.3;
      case 'B': return 3.0;
      case 'B-': return 2.7;
      case 'C+': return 2.3;
      case 'C': return 2.0;
      case 'C-': return 1.7;
      case 'D': return 1.0;
      default: return 0.0;
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Grades</Text>
      </View>

      <View style={styles.gpaContainer}>
        <View style={styles.gpaCard}>
          <Text style={styles.gpaLabel}>Current GPA</Text>
          <Text style={styles.gpaValue}>{calculateGPA()}</Text>
          <Text style={styles.gpaScale}>out of 4.0</Text>
        </View>
        <View style={styles.gpaCard}>
          <Text style={styles.gpaLabel}>Total Credits</Text>
          <Text style={styles.gpaValue}>{grades.reduce((sum, grade) => sum + grade.credits, 0)}</Text>
          <Text style={styles.gpaScale}>credits</Text>
        </View>
      </View>

      <View style={styles.gradesList}>
        <Text style={styles.sectionTitle}>Subject Grades</Text>
        {grades.map((grade) => (
          <Card key={grade.id} style={styles.gradeCard}>
            <View style={styles.gradeInfo}>
              <View style={styles.subjectIcon}>
                <Ionicons name="book" size={24} color="#FF9800" />
              </View>
              <View style={styles.gradeDetails}>
                <Text style={styles.subjectName}>{grade.subject}</Text>
                <Text style={styles.creditsText}>{grade.credits} credits</Text>
                <View style={styles.gradeScore}>
                  <Text style={styles.scoreText}>Score: {grade.score}%</Text>
                  <View style={[styles.gradeBadge, { backgroundColor: getGradeColor(grade.grade) }]}>
                    <Text style={styles.gradeText}>{grade.grade}</Text>
                  </View>
                </View>
              </View>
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
  gpaContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 15,
  },
  gpaCard: {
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
  gpaLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  gpaValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF9800',
  },
  gpaScale: {
    fontSize: 12,
    color: '#9ca3af',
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
  subjectIcon: {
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
  subjectName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  creditsText: {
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
});

export default StudentGradesScreen;
