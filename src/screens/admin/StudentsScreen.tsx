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
import { studentService, Student, CreateStudentRequest, UpdateStudentRequest } from '../../services/studentService';

const StudentsScreen = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState<CreateStudentRequest>({
    fullName: '',
    email: '',
    password: '',
    status: 'ACTIVE',
    birthYear: new Date().getFullYear(),
    currentGrade: '10'
  });

  // Generate years from 1990 to current year
  const generateYears = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let year = currentYear; year >= 1990; year--) {
      years.push(year);
    }
    return years;
  };

  const years = generateYears();


  // Load students by birth year
  const loadStudents = async (year: number) => {
    setLoading(true);
    try {
      console.log('🔄 Loading students for year:', year);
      
      // First check if we have a token
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found. Please login first.');
      }
      
      console.log('✅ Auth token found, proceeding with API call...');
      
      // Try the birth year endpoint first
      try {
        const data = await studentService.getStudentsByBirthYear(year);
        console.log('✅ Loaded students data:', data);
        setStudents(data);
        return; // Success, exit early
      } catch (birthYearError: any) {
        console.error('❌ Birth year endpoint failed:', birthYearError);
        console.error('Error response:', birthYearError.response?.data);
        console.error('Error status:', birthYearError.response?.status);
        
        // Try alternative approach - load all students first
        console.log('🔄 Trying to load all students as fallback...');
        const allStudentsResponse = await fetch('http://192.168.8.104:3000/api/students', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        
        console.log('📊 All students response status:', allStudentsResponse.status);
        
        if (allStudentsResponse.ok) {
          const allStudents = await allStudentsResponse.json();
          console.log('✅ All students loaded:', allStudents);
          
          // Set all students for statistics
          setAllStudents(allStudents);
          
          // Filter by birth year
          const filteredStudents = allStudents.filter((student: any) => student.birthYear === year);
          console.log('✅ Filtered students for year', year, ':', filteredStudents);
          setStudents(filteredStudents);
        } else {
          const errorText = await allStudentsResponse.text();
          console.error('❌ All students endpoint failed:', errorText);
          throw new Error(`Failed to load students: ${allStudentsResponse.status} - ${errorText}`);
        }
      }
    } catch (error: any) {
      console.error('❌ Final load students error:', error);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      
      // Show user-friendly error message
      const errorMessage = error.message || error.response?.data?.message || 'Failed to load students';
      Alert.alert(
        'Loading Error',
        errorMessage,
        [
          { text: 'OK' },
          { 
            text: 'Try Load All', 
            onPress: () => loadAllStudents()
          }
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  // Show detailed error information
  const showDetailedError = (error: any, operation: string) => {
    console.error(`${operation} error:`, error);
    console.error('Error response:', error.response?.data);
    console.error('Error status:', error.response?.status);
    console.error('Error headers:', error.response?.headers);
    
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

  // Load all students (fallback function)
  const loadAllStudents = async () => {
    setLoading(true);
    try {
      console.log('🔄 Loading all students...');
      
      // Check if we have a token
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found. Please login first.');
      }
      
      console.log('✅ Auth token found, making API call...');
      
      const response = await fetch('http://192.168.8.104:3000/api/students', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('📊 Response status:', response.status);
      console.log('📊 Response headers:', response.headers);
      
      if (response.ok) {
        const allStudents = await response.json();
        console.log('✅ All students loaded:', allStudents);
        console.log('📊 Students count:', allStudents.length);
        
        if (Array.isArray(allStudents)) {
          setAllStudents(allStudents);
          setStudents(allStudents);
          Alert.alert('Success', `Loaded ${allStudents.length} students`);
        } else {
          console.error('❌ Response is not an array:', allStudents);
          throw new Error('Invalid response format: expected array of students');
        }
      } else {
        const errorText = await response.text();
        console.error('❌ API call failed:', errorText);
        throw new Error(`Failed to load students: ${response.status} - ${errorText}`);
      }
    } catch (error: any) {
      console.error('❌ Load all students error:', error);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      
      Alert.alert(
        'Loading Error',
        error.message || 'Failed to load students',
        [
          { text: 'OK' },
          { 
            text: 'Check Backend', 
            onPress: () => {
              Alert.alert(
                'Backend Check',
                'Please ensure:\n1. Express server is running on port 3000\n2. /api/students endpoint exists\n3. CORS is configured\n4. You are logged in',
                [{ text: 'OK' }]
              );
            }
          }
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  // Refresh data
  const onRefresh = async () => {
    setRefreshing(true);
    await loadStudents(selectedYear);
    await loadAllStudents();
    setRefreshing(false);
  };

  // Load students when year changes
  useEffect(() => {
    loadStudents(selectedYear);
    loadAllStudents();
  }, [selectedYear]);


  // Create student
  const handleCreateStudent = async () => {
    // Validate form data
    if (!formData.fullName.trim()) {
      Alert.alert('Error', 'Full name is required');
      return;
    }
    if (!formData.email.trim()) {
      Alert.alert('Error', 'Email is required');
      return;
    }
    if (!formData.password.trim()) {
      Alert.alert('Error', 'Password is required');
      return;
    }
    if (!formData.currentGrade.trim()) {
      Alert.alert('Error', 'Current grade is required');
      return;
    }
    if (!formData.birthYear || formData.birthYear < 1990 || formData.birthYear > new Date().getFullYear()) {
      Alert.alert('Error', 'Please enter a valid birth year');
      return;
    }
    
    try {
      const createData = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password.trim(),
        status: formData.status,
        birthYear: formData.birthYear,
        currentGrade: formData.currentGrade.trim()
      };
      
      console.log('Creating student with data:', createData);
      
      await studentService.createStudent(createData);
      setShowCreateModal(false);
      // Reset form data
      setFormData({
        fullName: '',
        email: '',
        password: '',
        status: 'ACTIVE',
        birthYear: selectedYear,
        currentGrade: '10'
      });
      await loadStudents(selectedYear);
      Alert.alert('Success', 'Student created successfully');
    } catch (error: any) {
      console.error('Create error:', error);
      console.error('Error response:', error.response?.data);
      Alert.alert('Error', error.response?.data?.message || 'Failed to create student');
    }
  };

  // Update student
  const handleUpdateStudent = async () => {
    if (!selectedStudent) return;
    
    // Validate form data
    if (!formData.fullName.trim()) {
      Alert.alert('Error', 'Full name is required');
      return;
    }
    if (!formData.email.trim()) {
      Alert.alert('Error', 'Email is required');
      return;
    }
    if (!formData.currentGrade.trim()) {
      Alert.alert('Error', 'Current grade is required');
      return;
    }
    if (!formData.birthYear || formData.birthYear < 1990 || formData.birthYear > new Date().getFullYear()) {
      Alert.alert('Error', 'Please enter a valid birth year');
      return;
    }
    
    try {
      const updateData: UpdateStudentRequest = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        status: formData.status,
        birthYear: formData.birthYear,
        currentGrade: formData.currentGrade.trim()
      };
      
      console.log('Updating student with ID:', selectedStudent.studentId);
      console.log('Update data:', updateData);
      
      await studentService.updateStudent(selectedStudent.studentId, updateData);
      setShowUpdateModal(false);
      setSelectedStudent(null);
      await loadStudents(selectedYear);
      Alert.alert('Success', 'Student updated successfully');
    } catch (error: any) {
      showDetailedError(error, 'Update Student');
    }
  };

  // Activate student
  const handleActivateStudent = async (id: number) => {
    Alert.alert(
      'Activate Student',
      'Are you sure you want to activate this student?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Activate', 
          style: 'default',
          onPress: async () => {
            try {
              console.log('Activating student with ID:', id);
              const result = await studentService.activateStudent(id);
              console.log('Activate result:', result);
              await loadStudents(selectedYear);
              Alert.alert('Success', 'Student activated successfully');
            } catch (error: any) {
              showDetailedError(error, 'Activate Student');
            }
          }
        }
      ]
    );
  };

  // Deactivate student
  const handleDeactivateStudent = async (id: number) => {
    Alert.alert(
      'Deactivate Student',
      'Are you sure you want to deactivate this student?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Deactivate', 
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('Deactivating student with ID:', id);
              const result = await studentService.deactivateStudent(id);
              console.log('Deactivate result:', result);
              await loadStudents(selectedYear);
              Alert.alert('Success', 'Student deactivated successfully');
            } catch (error: any) {
              showDetailedError(error, 'Deactivate Student');
            }
          }
        }
      ]
    );
  };

  // Open update modal
  const openUpdateModal = (student: Student) => {
    setSelectedStudent(student);
    setFormData({
      fullName: student.fullName,
      email: student.email,
      password: '',
      status: student.status,
      birthYear: student.birthYear,
      currentGrade: student.currentGrade
    });
    setShowUpdateModal(true);
  };

  // Close create modal and reset form
  const closeCreateModal = () => {
    setShowCreateModal(false);
    setFormData({
      fullName: '',
      email: '',
      password: '',
      status: 'ACTIVE',
      birthYear: selectedYear,
      currentGrade: '10'
    });
  };

  // Close update modal and reset form
  const closeUpdateModal = () => {
    setShowUpdateModal(false);
    setSelectedStudent(null);
    setFormData({
      fullName: '',
      email: '',
      password: '',
      status: 'ACTIVE',
      birthYear: selectedYear,
      currentGrade: '10'
    });
  };

  // Calculate statistics
  const totalStudents = allStudents.length;
  const activeStudents = allStudents.filter(student => student.status === 'ACTIVE').length;
  const inactiveStudents = allStudents.filter(student => student.status === 'INACTIVE').length;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.titleContainer}>
            <Ionicons name="school-outline" size={28} color="#667eea" />
            <Text style={styles.title}>Students Management</Text>
          </View>
          <Text style={styles.subtitle}>Manage student records and information</Text>
        </View>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {/* Statistics Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Ionicons name="people" size={24} color="#667eea" />
          </View>
          <Text style={styles.statNumber}>{totalStudents}</Text>
          <Text style={styles.statLabel}>Total Students</Text>
        </View>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
          </View>
          <Text style={styles.statNumber}>{activeStudents}</Text>
          <Text style={styles.statLabel}>Active Students</Text>
        </View>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Ionicons name="pause-circle" size={24} color="#EF4444" />
          </View>
          <Text style={styles.statNumber}>{inactiveStudents}</Text>
          <Text style={styles.statLabel}>Inactive Students</Text>
        </View>
      </View>

      {/* Year Selector */}
      <View style={styles.yearSelector}>
        <View style={styles.yearSelectorHeader}>
          <View style={styles.selectorLabelContainer}>
            <Ionicons name="calendar-outline" size={18} color="#667eea" />
            <Text style={styles.selectorLabel}>Filter by Birth Year</Text>
          </View>
          <View style={styles.studentCount}>
            <Ionicons name="people-outline" size={16} color="#6b7280" />
            <Text style={styles.studentCountText}>{students.length} students</Text>
          </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.yearScroll}>
          {years.map((year) => (
            <TouchableOpacity
              key={year}
              style={[
                styles.yearButton,
                selectedYear === year && styles.selectedYearButton
              ]}
              onPress={() => setSelectedYear(year)}
            >
              <Text style={[
                styles.yearButtonText,
                selectedYear === year && styles.selectedYearButtonText
              ]}>
                {year}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Students Table */}
      <ScrollView 
        style={styles.tableContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#667eea" />
            <Text style={styles.loadingText}>Loading students...</Text>
          </View>
        ) : (
          <View style={styles.table}>
            {/* Table Header */}
            <View style={styles.tableHeader}>
              <View style={styles.headerCell}>
                <Ionicons name="person-outline" size={16} color="#6b7280" />
                <Text style={styles.headerCellText}>Name</Text>
              </View>
              <View style={styles.headerCell}>
                <Ionicons name="mail-outline" size={16} color="#6b7280" />
                <Text style={styles.headerCellText}>Email</Text>
              </View>
              <View style={styles.headerCell}>
                <Ionicons name="school-outline" size={16} color="#6b7280" />
                <Text style={styles.headerCellText}>Grade</Text>
              </View>
              <View style={styles.headerCell}>
                <Ionicons name="checkmark-circle-outline" size={16} color="#6b7280" />
                <Text style={styles.headerCellText}>Status</Text>
              </View>
              <View style={styles.headerCell}>
                <Ionicons name="settings-outline" size={16} color="#6b7280" />
                <Text style={styles.headerCellText}>Actions</Text>
              </View>
            </View>

            {/* Table Rows */}
            {students.map((student) => (
              <View key={student.studentId} style={styles.tableRow}>
                <Text style={styles.cell}>{student.fullName}</Text>
                <Text style={styles.cell}>{student.email}</Text>
                <Text style={styles.cell}>{student.currentGrade}</Text>
                <View style={styles.statusCell}>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: student.status === 'ACTIVE' ? '#10B981' : '#EF4444' }
                  ]}>
                    <Text style={styles.statusText}>{student.status}</Text>
                  </View>
                </View>
                <View style={styles.actionsCell}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.editButton]}
                    onPress={() => openUpdateModal(student)}
                  >
                    <Ionicons name="create-outline" size={16} color="#667eea" />
                  </TouchableOpacity>
                  {student.status === 'ACTIVE' ? (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.deactivateButton]}
                      onPress={() => handleDeactivateStudent(student.studentId)}
                    >
                      <Ionicons name="pause-circle-outline" size={16} color="#EF4444" />
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.activateButton]}
                      onPress={() => handleActivateStudent(student.studentId)}
                    >
                      <Ionicons name="play-circle-outline" size={16} color="#10B981" />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}

            {students.length === 0 && (
              <View style={styles.emptyState}>
                <View style={styles.emptyIconContainer}>
                  <Ionicons name="people-outline" size={48} color="#9CA3AF" />
                </View>
                <Text style={styles.emptyTitle}>No Students Found</Text>
                <Text style={styles.emptyText}>No students found for birth year {selectedYear}</Text>
                <TouchableOpacity 
                  style={styles.emptyActionButton}
                  onPress={() => setShowCreateModal(true)}
                >
                  <Ionicons name="person-add-outline" size={20} color="#667eea" />
                  <Text style={styles.emptyActionText}>Add First Student</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Create Student Modal */}
      <Modal visible={showCreateModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create New Student</Text>
            <TouchableOpacity onPress={closeCreateModal}>
              <Ionicons name="close" size={24} color="#667eea" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput
                style={styles.input}
                value={formData.fullName}
                onChangeText={(text) => setFormData({...formData, fullName: text})}
                placeholder="Enter full name"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={styles.input}
                value={formData.email}
                onChangeText={(text) => setFormData({...formData, email: text})}
                placeholder="Enter email"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <TextInput
                style={styles.input}
                value={formData.password}
                onChangeText={(text) => setFormData({...formData, password: text})}
                placeholder="Enter password"
                secureTextEntry
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Birth Year</Text>
              <TextInput
                style={styles.input}
                value={formData.birthYear.toString()}
                onChangeText={(text) => setFormData({...formData, birthYear: parseInt(text) || 0})}
                placeholder="Enter birth year"
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Current Grade</Text>
              <TextInput
                style={styles.input}
                value={formData.currentGrade}
                onChangeText={(text) => setFormData({...formData, currentGrade: text})}
                placeholder="Enter current grade"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Status</Text>
              <View style={styles.statusSelector}>
                <TouchableOpacity
                  style={[
                    styles.statusOption,
                    formData.status === 'ACTIVE' && styles.selectedStatusOption
                  ]}
                  onPress={() => setFormData({...formData, status: 'ACTIVE'})}
                >
                  <Text style={[
                    styles.statusOptionText,
                    formData.status === 'ACTIVE' && styles.selectedStatusOptionText
                  ]}>Active</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.statusOption,
                    formData.status === 'INACTIVE' && styles.selectedStatusOption
                  ]}
                  onPress={() => setFormData({...formData, status: 'INACTIVE'})}
                >
                  <Text style={[
                    styles.statusOptionText,
                    formData.status === 'INACTIVE' && styles.selectedStatusOptionText
                  ]}>Inactive</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
          
          <View style={styles.modalFooter}>
            <Button
              title="Cancel"
              onPress={closeCreateModal}
              variant="secondary"
            />
            <Button
              title="Create Student"
              onPress={handleCreateStudent}
            />
          </View>
        </View>
      </Modal>

      {/* Update Student Modal */}
      <Modal visible={showUpdateModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Update Student</Text>
            <TouchableOpacity onPress={closeUpdateModal}>
              <Ionicons name="close" size={24} color="#667eea" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput
                style={styles.input}
                value={formData.fullName}
                onChangeText={(text) => setFormData({...formData, fullName: text})}
                placeholder="Enter full name"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={styles.input}
                value={formData.email}
                onChangeText={(text) => setFormData({...formData, email: text})}
                placeholder="Enter email"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Birth Year</Text>
              <TextInput
                style={styles.input}
                value={formData.birthYear.toString()}
                onChangeText={(text) => setFormData({...formData, birthYear: parseInt(text) || 0})}
                placeholder="Enter birth year"
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Current Grade</Text>
              <TextInput
                style={styles.input}
                value={formData.currentGrade}
                onChangeText={(text) => setFormData({...formData, currentGrade: text})}
                placeholder="Enter current grade"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Status</Text>
              <View style={styles.statusSelector}>
                <TouchableOpacity
                  style={[
                    styles.statusOption,
                    formData.status === 'ACTIVE' && styles.selectedStatusOption
                  ]}
                  onPress={() => setFormData({...formData, status: 'ACTIVE'})}
                >
                  <Text style={[
                    styles.statusOptionText,
                    formData.status === 'ACTIVE' && styles.selectedStatusOptionText
                  ]}>Active</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.statusOption,
                    formData.status === 'INACTIVE' && styles.selectedStatusOption
                  ]}
                  onPress={() => setFormData({...formData, status: 'INACTIVE'})}
                >
                  <Text style={[
                    styles.statusOptionText,
                    formData.status === 'INACTIVE' && styles.selectedStatusOptionText
                  ]}>Inactive</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
          
          <View style={styles.modalFooter}>
            <Button
              title="Cancel"
              onPress={closeUpdateModal}
              variant="secondary"
            />
            <Button
              title="Update Student"
              onPress={handleUpdateStudent}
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
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 15,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    fontWeight: '500',
  },
  yearSelector: {
    backgroundColor: '#ffffff',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  yearSelectorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  studentCount: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  studentCountText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
    fontWeight: '500',
  },
  yearScroll: {
    flexDirection: 'row',
  },
  yearButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  selectedYearButton: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  yearButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  selectedYearButtonText: {
    color: '#ffffff',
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
  statusCell: {
    flex: 1,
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
  actionsCell: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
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
  activateButton: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#dcfce7',
  },
  deactivateButton: {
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
    marginBottom: 20,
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
    color: '#667eea',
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
  statusSelector: {
    flexDirection: 'row',
    gap: 10,
  },
  statusOption: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
  },
  selectedStatusOption: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  statusOptionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6b7280',
  },
  selectedStatusOptionText: {
    color: '#ffffff',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    gap: 15,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
});

export default StudentsScreen;
