import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert, 
  Modal,
  TextInput,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { gradeService, Grade, CreateGradeRequest, UpdateGradeRequest } from '../../services/gradeService';

const GradesScreen = () => {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedView, setSelectedView] = useState('student');
  const [searchId, setSearchId] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState<Grade | null>(null);
  const [formData, setFormData] = useState<CreateGradeRequest>({
    examName: '',
    result: 0,
    studentId: 0,
    courseId: 0
  });

  // View options
  const viewOptions = [
    { key: 'student', label: 'By Student ID', icon: 'person' },
    { key: 'course', label: 'By Course ID', icon: 'book' },
    { key: 'id', label: 'By Grade ID', icon: 'document-text' }
  ];

  // Load grades based on selected view and search ID
  const loadGrades = async () => {
    if (!searchId.trim()) {
      setGrades([]);
      return;
    }

    // Validate that search ID is a valid integer
    const numericId = parseInt(searchId);
    if (isNaN(numericId) || numericId <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid positive number');
      setGrades([]);
      return;
    }

    setLoading(true);
    try {
      console.log(`🔄 Loading grades by ${selectedView} ID: ${numericId}`);
      
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found. Please login first.');
      }
      
      console.log('✅ Auth token found, proceeding with API call...');
      
      let data: Grade[] | Grade;
      
      switch (selectedView) {
        case 'student':
          data = await gradeService.getGradesByStudentId(numericId);
          break;
        case 'course':
          data = await gradeService.getGradesByCourseId(numericId);
          break;
        case 'id':
          data = await gradeService.getGradeById(numericId);
          data = [data]; // Convert single grade to array for consistent display
          break;
        default:
          throw new Error('Invalid view type');
      }
      
      console.log('✅ Loaded grades data:', data);
      
      // Sort grades by exam name
      const sortedGrades = Array.isArray(data) ? data.sort((a, b) => a.examName.localeCompare(b.examName)) : [];
      setGrades(sortedGrades);
    } catch (error: any) {
      console.error('❌ Load grades error:', error);
      
      // Handle specific error cases
      if (error.response?.status === 404) {
        // Grade not found - show empty state instead of error
        setGrades([]);
        return;
      }
      
      const errorMessage = error.message || error.response?.data?.message || 'Failed to load grades';
      Alert.alert('Loading Error', errorMessage);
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

  // Show detailed error information
  const showDetailedError = (error: any, operation: string) => {
    console.error(`${operation} error:`, error);
    console.error('Error response:', error.response?.data);
    console.error('Error status:', error.response?.status);
    
    const errorMessage = error.response?.data?.message || error.message || `Failed to ${operation.toLowerCase()}`;
    const statusCode = error.response?.status;
    
    Alert.alert(
      `${operation} Failed`,
      `Status: ${statusCode}\nMessage: ${errorMessage}`,
      [
        { text: 'OK' },
        { 
          text: 'View Details', 
          onPress: () => {
            console.log('Full error object:', error);
            Alert.alert('Full Error', JSON.stringify(error.response?.data, null, 2));
          }
        }
      ]
    );
  };

  // Create grade
  const handleCreateGrade = async () => {
    // Validate form data
    if (!formData.examName.trim()) {
      Alert.alert('Error', 'Exam name is required');
      return;
    }
    
    if (formData.result < 0 || formData.result > 100) {
      Alert.alert('Error', 'Result must be between 0 and 100');
      return;
    }
    
    if (formData.studentId <= 0) {
      Alert.alert('Error', 'Valid student ID is required');
      return;
    }
    
    if (formData.courseId <= 0) {
      Alert.alert('Error', 'Valid course ID is required');
      return;
    }
    
    try {
      const createData = {
        examName: formData.examName.trim(),
        result: formData.result,
        studentId: formData.studentId,
        courseId: formData.courseId
      };
      
      console.log('Creating grade with data:', createData);
      
      await gradeService.createGrade(createData);
      setShowCreateModal(false);
      // Reset form data
      setFormData({
        examName: '',
        result: 0,
        studentId: 0,
        courseId: 0
      });
      await loadGrades();
      Alert.alert('Success', 'Grade created successfully');
    } catch (error: any) {
      console.error('Create error:', error);
      console.error('Error response:', error.response?.data);
      Alert.alert('Error', error.response?.data?.message || 'Failed to create grade');
    }
  };

  // Update grade
  const handleUpdateGrade = async () => {
    if (!selectedGrade) return;
    
    // Validate form data
    if (!formData.examName.trim()) {
      Alert.alert('Error', 'Exam name is required');
      return;
    }
    
    if (formData.result < 0 || formData.result > 100) {
      Alert.alert('Error', 'Result must be between 0 and 100');
      return;
    }
    
    try {
      const updateData: UpdateGradeRequest = {
        examName: formData.examName.trim(),
        result: formData.result
      };
      
      console.log('Updating grade with ID:', selectedGrade.examId);
      console.log('Update data:', updateData);
      
      await gradeService.updateGrade(selectedGrade.examId, updateData);
      setShowUpdateModal(false);
      setSelectedGrade(null);
      await loadGrades();
      Alert.alert('Success', 'Grade updated successfully');
    } catch (error: any) {
      showDetailedError(error, 'Update Grade');
    }
  };

  // Delete grade
  const handleDeleteGrade = async (id: number) => {
    Alert.alert(
      'Delete Grade',
      'Are you sure you want to delete this grade? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('Deleting grade with ID:', id);
              await gradeService.deleteGrade(id);
              await loadGrades();
              Alert.alert('Success', 'Grade deleted successfully');
            } catch (error: any) {
              showDetailedError(error, 'Delete Grade');
            }
          }
        }
      ]
    );
  };

  // Open update modal
  const openUpdateModal = (grade: Grade) => {
    setSelectedGrade(grade);
    setFormData({
      examName: grade.examName,
      result: grade.result,
      studentId: grade.studentId,
      courseId: grade.courseId
    });
    setShowUpdateModal(true);
  };

  // Close create modal and reset form
  const closeCreateModal = () => {
    setShowCreateModal(false);
    setFormData({
      examName: '',
      result: 0,
      studentId: 0,
      courseId: 0
    });
  };

  // Close update modal and reset form
  const closeUpdateModal = () => {
    setShowUpdateModal(false);
    setSelectedGrade(null);
    setFormData({
      examName: '',
      result: 0,
      studentId: 0,
      courseId: 0
    });
  };

  // Load grades when search ID changes
  useEffect(() => {
    if (searchId.trim()) {
      loadGrades();
    } else {
      setGrades([]);
    }
  }, [searchId, selectedView]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.titleContainer}>
            <Ionicons name="bar-chart-outline" size={28} color="#4CAF50" />
            <Text style={styles.title}>Grades Management</Text>
          </View>
          <Text style={styles.subtitle}>Manage student grades and exam results</Text>
        </View>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {/* View Selector */}
      <View style={styles.viewSelector}>
        <View style={styles.viewSelectorHeader}>
          <View style={styles.selectorLabelContainer}>
            <Ionicons name="search-outline" size={18} color="#4CAF50" />
            <Text style={styles.selectorLabel}>View Grades By</Text>
          </View>
        </View>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.viewScroll}
          contentContainerStyle={styles.viewScrollContent}
        >
          {viewOptions.map((option) => (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.viewButton,
                selectedView === option.key && styles.selectedViewButton
              ]}
              onPress={() => setSelectedView(option.key)}
            >
              <Ionicons 
                name={option.icon as any} 
                size={16} 
                color={selectedView === option.key ? '#ffffff' : '#4CAF50'} 
              />
              <Text style={[
                styles.viewButtonText,
                selectedView === option.key && styles.selectedViewButtonText
              ]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#6b7280" />
          <TextInput
            style={styles.searchInput}
            value={searchId}
            onChangeText={(text) => {
              // Only allow numeric input
              const numericText = text.replace(/[^0-9]/g, '');
              setSearchId(numericText);
            }}
            placeholder={`Enter ${selectedView === 'student' ? 'Student' : selectedView === 'course' ? 'Course' : 'Grade'} ID`}
            keyboardType="numeric"
          />
        </View>
        <TouchableOpacity 
          style={styles.searchButton}
          onPress={loadGrades}
        >
          <Ionicons name="arrow-forward" size={20} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {/* Grades Table */}
      <ScrollView 
        style={styles.tableContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4CAF50" />
            <Text style={styles.loadingText}>Loading grades...</Text>
          </View>
        ) : (
          <View style={styles.table}>
            {/* Table Header */}
            <View style={styles.tableHeader}>
              <View style={styles.headerCell}>
                <Ionicons name="document-text-outline" size={16} color="#6b7280" />
                <Text style={styles.headerCellText}>Exam</Text>
              </View>
              <View style={styles.headerCell}>
                <Ionicons name="trophy-outline" size={16} color="#6b7280" />
                <Text style={styles.headerCellText}>Result</Text>
              </View>
              <View style={styles.headerCell}>
                <Ionicons name="person-outline" size={16} color="#6b7280" />
                <Text style={styles.headerCellText}>Student</Text>
              </View>
              <View style={styles.headerCell}>
                <Ionicons name="book-outline" size={16} color="#6b7280" />
                <Text style={styles.headerCellText}>Course</Text>
              </View>
              <View style={styles.headerCell}>
                <Ionicons name="settings-outline" size={16} color="#6b7280" />
                <Text style={styles.headerCellText}>Actions</Text>
              </View>
            </View>

            {/* Table Rows */}
            {grades.map((grade) => (
              <View key={grade.examId} style={styles.tableRow}>
                <Text style={styles.cell}>{grade.examName}</Text>
                <View style={styles.resultCell}>
                  <View style={[
                    styles.resultBadge,
                    { backgroundColor: grade.result >= 80 ? '#10B981' : grade.result >= 60 ? '#F59E0B' : '#EF4444' }
                  ]}>
                    <Text style={styles.resultText}>{grade.result}%</Text>
                  </View>
                </View>
                <Text style={styles.cell}>#{grade.studentId}</Text>
                <Text style={styles.cell}>
                  {grade.course?.courseName || `Course #${grade.courseId}`}
                </Text>
                <View style={styles.actionsCell}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.editButton]}
                    onPress={() => openUpdateModal(grade)}
                  >
                    <Ionicons name="create-outline" size={16} color="#4CAF50" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => handleDeleteGrade(grade.examId)}
                  >
                    <Ionicons name="trash-outline" size={16} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            {grades.length === 0 && !loading && (
              <View style={styles.emptyState}>
                <View style={styles.emptyIconContainer}>
                  <Ionicons name="bar-chart-outline" size={48} color="#9CA3AF" />
                </View>
                <Text style={styles.emptyTitle}>No Grades Found</Text>
                <Text style={styles.emptyText}>
                  {searchId ? 
                    `No grades found for ${selectedView === 'student' ? 'Student' : selectedView === 'course' ? 'Course' : 'Grade'} ID: ${searchId}` : 
                    'Enter an ID to search for grades'
                  }
                </Text>
                {searchId && (
                  <Text style={styles.emptySubText}>
                    The {selectedView === 'student' ? 'student' : selectedView === 'course' ? 'course' : 'grade'} with this ID may not exist or have no grades recorded.
                  </Text>
                )}
                <TouchableOpacity 
                  style={styles.emptyActionButton}
                  onPress={() => setShowCreateModal(true)}
                >
                  <Ionicons name="add-circle-outline" size={20} color="#4CAF50" />
                  <Text style={styles.emptyActionText}>Add New Grade</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Create Grade Modal */}
      <Modal visible={showCreateModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add New Grade</Text>
            <TouchableOpacity onPress={closeCreateModal}>
              <Ionicons name="close" size={24} color="#4CAF50" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Exam Name</Text>
              <TextInput
                style={styles.input}
                value={formData.examName}
                onChangeText={(text) => setFormData({...formData, examName: text})}
                placeholder="Enter exam name"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Result (%)</Text>
              <TextInput
                style={styles.input}
                value={formData.result.toString()}
                onChangeText={(text) => setFormData({...formData, result: parseInt(text) || 0})}
                placeholder="Enter result (0-100)"
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Student ID</Text>
              <TextInput
                style={styles.input}
                value={formData.studentId.toString()}
                onChangeText={(text) => setFormData({...formData, studentId: parseInt(text) || 0})}
                placeholder="Enter student ID"
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Course ID</Text>
              <TextInput
                style={styles.input}
                value={formData.courseId.toString()}
                onChangeText={(text) => setFormData({...formData, courseId: parseInt(text) || 0})}
                placeholder="Enter course ID"
                keyboardType="numeric"
              />
            </View>
          </ScrollView>
          
          <View style={styles.modalFooter}>
            <Button
              title="Cancel"
              onPress={closeCreateModal}
              variant="secondary"
            />
            <Button
              title="Add Grade"
              onPress={handleCreateGrade}
            />
          </View>
        </View>
      </Modal>

      {/* Update Grade Modal */}
      <Modal visible={showUpdateModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Update Grade</Text>
            <TouchableOpacity onPress={closeUpdateModal}>
              <Ionicons name="close" size={24} color="#4CAF50" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Exam Name</Text>
              <TextInput
                style={styles.input}
                value={formData.examName}
                onChangeText={(text) => setFormData({...formData, examName: text})}
                placeholder="Enter exam name"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Result (%)</Text>
              <TextInput
                style={styles.input}
                value={formData.result.toString()}
                onChangeText={(text) => setFormData({...formData, result: parseInt(text) || 0})}
                placeholder="Enter result (0-100)"
                keyboardType="numeric"
              />
            </View>
          </ScrollView>
          
          <View style={styles.modalFooter}>
            <Button
              title="Cancel"
              onPress={closeUpdateModal}
              variant="secondary"
            />
            <Button
              title="Update Grade"
              onPress={handleUpdateGrade}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerLeft: {
    flex: 1,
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
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  viewSelector: {
    backgroundColor: '#ffffff',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  viewSelectorHeader: {
    marginBottom: 10,
  },
  selectorLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectorLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginLeft: 6,
  },
  viewScroll: {
    flexDirection: 'row',
  },
  viewScrollContent: {
    paddingRight: 15,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#e0f2fe',
    minWidth: 120,
  },
  selectedViewButton: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#4CAF50',
    marginLeft: 6,
  },
  selectedViewButtonText: {
    color: '#ffffff',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    fontSize: 16,
    color: '#1f2937',
  },
  searchButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tableContainer: {
    flex: 1,
    padding: 15,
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
  table: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCellText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 4,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    alignItems: 'center',
  },
  cell: {
    flex: 1,
    fontSize: 14,
    color: '#1f2937',
    textAlign: 'center',
  },
  resultCell: {
    flex: 1,
    alignItems: 'center',
  },
  resultBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  resultText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
  actionsCell: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
    marginHorizontal: 2,
  },
  editButton: {
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#e0f2fe',
  },
  deleteButton: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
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
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  emptyActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#e0f2fe',
  },
  emptyActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
    marginLeft: 6,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    gap: 15,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
});

export default GradesScreen;