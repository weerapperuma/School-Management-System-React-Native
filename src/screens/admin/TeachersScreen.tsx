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
import { teacherService, Teacher, CreateTeacherRequest, UpdateTeacherRequest } from '../../services/teacherService';

const TeachersScreen = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [formData, setFormData] = useState<CreateTeacherRequest>({
    fullName: '',
    email: '',
    password: '',
    status: 'ACTIVE',
    subjectTeach: ''
  });

  // Available subjects (will be populated from actual teachers)
  const [availableSubjects, setAvailableSubjects] = useState<string[]>(['All']);

  // Load teachers
  const loadTeachers = async () => {
    setLoading(true);
    try {
      console.log('🔄 Loading teachers...');
      
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found. Please login first.');
      }
      
      console.log('✅ Auth token found, proceeding with API call...');
      
      const data = await teacherService.getAllTeachers();
      console.log('✅ Loaded teachers data:', data);
      
      // Sort teachers alphabetically by name
      const sortedTeachers = data.sort((a, b) => a.fullName.localeCompare(b.fullName));
      setTeachers(sortedTeachers);
      
      // Update available subjects
      const subjects = ['All', ...new Set(data.map(teacher => teacher.subjectTeach))];
      setAvailableSubjects(subjects);
    } catch (error: any) {
      console.error('❌ Load teachers error:', error);
      const errorMessage = error.message || error.response?.data?.message || 'Failed to load teachers';
      Alert.alert('Loading Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Load teachers on component mount
  useEffect(() => {
    loadTeachers();
  }, []);

  // Refresh data
  const onRefresh = async () => {
    setRefreshing(true);
    await loadTeachers();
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

  // Create teacher
  const handleCreateTeacher = async () => {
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
    if (!formData.subjectTeach.trim()) {
      Alert.alert('Error', 'Subject is required');
      return;
    }
    
    try {
      const createData = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password.trim(),
        status: formData.status,
        subjectTeach: formData.subjectTeach.trim()
      };
      
      console.log('Creating teacher with data:', createData);
      
      await teacherService.createTeacher(createData);
      setShowCreateModal(false);
      // Reset form data
      setFormData({
        fullName: '',
        email: '',
        password: '',
        status: 'ACTIVE',
        subjectTeach: ''
      });
      await loadTeachers();
      Alert.alert('Success', 'Teacher created successfully');
    } catch (error: any) {
      console.error('Create error:', error);
      console.error('Error response:', error.response?.data);
      Alert.alert('Error', error.response?.data?.message || 'Failed to create teacher');
    }
  };

  // Update teacher
  const handleUpdateTeacher = async () => {
    if (!selectedTeacher) return;
    
    // Validate form data
    if (!formData.fullName.trim()) {
      Alert.alert('Error', 'Full name is required');
      return;
    }
    if (!formData.email.trim()) {
      Alert.alert('Error', 'Email is required');
      return;
    }
    if (!formData.subjectTeach.trim()) {
      Alert.alert('Error', 'Subject is required');
      return;
    }
    
    try {
      const updateData: UpdateTeacherRequest = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        status: formData.status,
        subjectTeach: formData.subjectTeach.trim()
      };
      
      console.log('Updating teacher with ID:', selectedTeacher.teacherId);
      console.log('Update data:', updateData);
      
      await teacherService.updateTeacher(selectedTeacher.teacherId, updateData);
      setShowUpdateModal(false);
      setSelectedTeacher(null);
      await loadTeachers();
      Alert.alert('Success', 'Teacher updated successfully');
    } catch (error: any) {
      showDetailedError(error, 'Update Teacher');
    }
  };

  // Activate teacher
  const handleActivateTeacher = async (id: number) => {
    Alert.alert(
      'Activate Teacher',
      'Are you sure you want to activate this teacher?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Activate', 
          style: 'default',
          onPress: async () => {
            try {
              console.log('Activating teacher with ID:', id);
              const result = await teacherService.activateTeacher(id);
              console.log('Activate result:', result);
              await loadTeachers();
              Alert.alert('Success', 'Teacher activated successfully');
            } catch (error: any) {
              showDetailedError(error, 'Activate Teacher');
            }
          }
        }
      ]
    );
  };

  // Deactivate teacher
  const handleDeactivateTeacher = async (id: number) => {
    Alert.alert(
      'Deactivate Teacher',
      'Are you sure you want to deactivate this teacher?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Deactivate', 
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('Deactivating teacher with ID:', id);
              const result = await teacherService.deactivateTeacher(id);
              console.log('Deactivate result:', result);
              await loadTeachers();
              Alert.alert('Success', 'Teacher deactivated successfully');
            } catch (error: any) {
              showDetailedError(error, 'Deactivate Teacher');
            }
          }
        }
      ]
    );
  };

  // Open update modal
  const openUpdateModal = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setFormData({
      fullName: teacher.fullName,
      email: teacher.email,
      password: '',
      status: teacher.status,
      subjectTeach: teacher.subjectTeach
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
      subjectTeach: ''
    });
  };

  // Close update modal and reset form
  const closeUpdateModal = () => {
    setShowUpdateModal(false);
    setSelectedTeacher(null);
    setFormData({
      fullName: '',
      email: '',
      password: '',
      status: 'ACTIVE',
      subjectTeach: ''
    });
  };

  // Filter teachers by subject
  const filteredTeachers = selectedSubject === 'All' 
    ? teachers 
    : teachers.filter(teacher => teacher.subjectTeach === selectedSubject);

  // Calculate statistics
  const totalTeachers = teachers.length;
  const activeTeachers = teachers.filter(teacher => teacher.status === 'ACTIVE').length;
  const uniqueSubjects = [...new Set(teachers.map(teacher => teacher.subjectTeach))].length;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.titleContainer}>
            <Ionicons name="people-outline" size={28} color="#667eea" />
            <Text style={styles.title}>Teachers Management</Text>
          </View>
          <Text style={styles.subtitle}>Manage teacher records and information</Text>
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
          <Text style={styles.statNumber}>{totalTeachers}</Text>
          <Text style={styles.statLabel}>Total Teachers</Text>
        </View>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
          </View>
          <Text style={styles.statNumber}>{activeTeachers}</Text>
          <Text style={styles.statLabel}>Active Teachers</Text>
        </View>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Ionicons name="book" size={24} color="#F59E0B" />
          </View>
          <Text style={styles.statNumber}>{uniqueSubjects}</Text>
          <Text style={styles.statLabel}>Subjects</Text>
        </View>
      </View>

      {/* Subject Selector */}
      <View style={styles.departmentSelector}>
        <View style={styles.departmentSelectorHeader}>
          <View style={styles.selectorLabelContainer}>
            <Ionicons name="book-outline" size={18} color="#667eea" />
            <Text style={styles.selectorLabel}>Filter by Subject</Text>
          </View>
          <View style={styles.teacherCount}>
            <Ionicons name="people-outline" size={16} color="#6b7280" />
            <Text style={styles.teacherCountText}>{filteredTeachers.length} teachers</Text>
          </View>
        </View>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.departmentScroll}
          contentContainerStyle={styles.departmentScrollContent}
        >
          {availableSubjects.map((subject) => (
            <TouchableOpacity
              key={subject}
              style={[
                styles.departmentButton,
                selectedSubject === subject && styles.selectedDepartmentButton
              ]}
              onPress={() => setSelectedSubject(subject)}
            >
              <Text style={[
                styles.departmentButtonText,
                selectedSubject === subject && styles.selectedDepartmentButtonText
              ]}>
                {subject}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Teachers Table */}
      <ScrollView 
        style={styles.tableContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#667eea" />
            <Text style={styles.loadingText}>Loading teachers...</Text>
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
                <Ionicons name="book-outline" size={16} color="#6b7280" />
                <Text style={styles.headerCellText}>Subject</Text>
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
            {filteredTeachers.map((teacher) => (
              <View key={teacher.teacherId} style={styles.tableRow}>
                <Text style={styles.cell}>{teacher.fullName}</Text>
                <Text style={styles.cell}>{teacher.email}</Text>
                <Text style={styles.cell}>{teacher.subjectTeach}</Text>
                <View style={styles.statusCell}>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: teacher.status === 'ACTIVE' ? '#10B981' : '#EF4444' }
                  ]}>
                    <Text style={styles.statusText}>{teacher.status}</Text>
                  </View>
                </View>
                <View style={styles.actionsCell}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.editButton]}
                    onPress={() => openUpdateModal(teacher)}
                  >
                    <Ionicons name="create-outline" size={16} color="#667eea" />
                  </TouchableOpacity>
                  {teacher.status === 'ACTIVE' ? (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.deactivateButton]}
                      onPress={() => handleDeactivateTeacher(teacher.teacherId)}
                    >
                      <Ionicons name="pause-circle-outline" size={16} color="#EF4444" />
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.activateButton]}
                      onPress={() => handleActivateTeacher(teacher.teacherId)}
                    >
                      <Ionicons name="play-circle-outline" size={16} color="#10B981" />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}

            {filteredTeachers.length === 0 && (
              <View style={styles.emptyState}>
                <View style={styles.emptyIconContainer}>
                  <Ionicons name="people-outline" size={48} color="#9CA3AF" />
                </View>
                <Text style={styles.emptyTitle}>No Teachers Found</Text>
                <Text style={styles.emptyText}>No teachers found for subject {selectedSubject}</Text>
                <TouchableOpacity 
                  style={styles.emptyActionButton}
                  onPress={() => setShowCreateModal(true)}
                >
                  <Ionicons name="person-add-outline" size={20} color="#667eea" />
                  <Text style={styles.emptyActionText}>Add First Teacher</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Create Teacher Modal */}
      <Modal visible={showCreateModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create New Teacher</Text>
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
              <Text style={styles.inputLabel}>Subject</Text>
              <TextInput
                style={styles.input}
                value={formData.subjectTeach}
                onChangeText={(text) => setFormData({...formData, subjectTeach: text})}
                placeholder="Enter subject (e.g., Mathematics, Science, ICT)"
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
              title="Create Teacher"
              onPress={handleCreateTeacher}
            />
          </View>
        </View>
      </Modal>

      {/* Update Teacher Modal */}
      <Modal visible={showUpdateModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Update Teacher</Text>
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
              <Text style={styles.inputLabel}>Subject</Text>
              <TextInput
                style={styles.input}
                value={formData.subjectTeach}
                onChangeText={(text) => setFormData({...formData, subjectTeach: text})}
                placeholder="Enter subject (e.g., Mathematics, Science, ICT)"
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
              title="Update Teacher"
              onPress={handleUpdateTeacher}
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
  departmentSelector: {
    backgroundColor: '#ffffff',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  departmentSelectorHeader: {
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
  teacherCount: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  teacherCountText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
    fontWeight: '500',
  },
  departmentScroll: {
    flexDirection: 'row',
  },
  departmentScrollContent: {
    paddingRight: 15,
  },
  departmentButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    minWidth: 80,
    alignItems: 'center',
  },
  selectedDepartmentButton: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  departmentButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  selectedDepartmentButtonText: {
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
  departmentSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  departmentOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
  },
  selectedDepartmentOption: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  departmentOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  selectedDepartmentOptionText: {
    color: '#ffffff',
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

export default TeachersScreen;
