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
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { courseService, Course, CreateCourseRequest, UpdateCourseRequest } from '../../services/courseService';
import { teacherService } from '../../services/teacherService';

const CoursesScreen = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [courses, setCourses] = useState<Course[]>([]);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState<CreateCourseRequest>({
    courseName: '',
    status: 'AVAILABLE',
    teacherId: user?.role === 'TEACHER' ? (user?.id || 1) : 1 // Use logged-in teacher's ID or default to 1
  });

  // Available status options
  const statusOptions = ['All', 'AVAILABLE', 'UNAVAILABLE'];

  // Load all courses for statistics
  const loadAllCourses = async () => {
    try {
      console.log('🔄 Loading all courses for statistics...');
      
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found. Please login first.');
      }
      
      console.log('✅ Auth token found, proceeding with API call...');
      
      const response = await fetch('http://192.168.8.104:3000/api/courses', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ All courses loaded for statistics:', data);
        setAllCourses(data);
      } else {
        const errorText = await response.text();
        console.error('❌ Failed to load all courses:', errorText);
        throw new Error(`Failed to load all courses: ${response.status} - ${errorText}`);
      }
    } catch (error: any) {
      console.error('❌ Load all courses error:', error);
      setAllCourses([]);
    }
  };

  // Load courses
  const loadCourses = async () => {
    setLoading(true);
    try {
      console.log('🔄 Loading courses...');
      
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found. Please login first.');
      }
      
      console.log('✅ Auth token found, proceeding with API call...');
      
      const data = await courseService.getAllCourses();
      console.log('✅ Loaded courses data:', data);
      
      // Sort courses alphabetically by name
      const sortedCourses = data.sort((a, b) => a.courseName.localeCompare(b.courseName));
      setCourses(sortedCourses);
      setAllCourses(sortedCourses);
    } catch (error: any) {
      console.error('❌ Load courses error:', error);
      const errorMessage = error.message || error.response?.data?.message || 'Failed to load courses';
      Alert.alert('Loading Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Load teachers for dropdown
  const loadTeachers = async () => {
    try {
      const data = await teacherService.getAllTeachers();
      setTeachers(data);
    } catch (error: any) {
      console.error('❌ Load teachers error:', error);
    }
  };

  // Load courses on component mount
  useEffect(() => {
    loadCourses();
    loadTeachers();
  }, []);

  // Refresh data
  const onRefresh = async () => {
    setRefreshing(true);
    await loadCourses();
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

  // Create course
  const handleCreateCourse = async () => {
    // Validate form data
    if (!formData.courseName.trim()) {
      Alert.alert('Error', 'Course name is required');
      return;
    }
    
    try {
      const createData = {
        courseName: formData.courseName.trim(),
        status: formData.status,
        teacherId: formData.teacherId
      };
      
      console.log('Creating course with data:', createData);
      
      await courseService.createCourse(createData);
      setShowCreateModal(false);
      // Reset form data
      setFormData({
        courseName: '',
        status: 'AVAILABLE',
        teacherId: 1
      });
      await loadCourses();
      Alert.alert('Success', 'Course created successfully');
    } catch (error: any) {
      console.error('Create error:', error);
      console.error('Error response:', error.response?.data);
      Alert.alert('Error', error.response?.data?.message || 'Failed to create course');
    }
  };

  // Update course
  const handleUpdateCourse = async () => {
    if (!selectedCourse) return;
    
    // Validate form data
    if (!formData.courseName.trim()) {
      Alert.alert('Error', 'Course name is required');
      return;
    }
    
    try {
      const updateData: UpdateCourseRequest = {
        courseName: formData.courseName.trim(),
        status: formData.status,
        teacherId: formData.teacherId
      };
      
      console.log('Updating course with ID:', selectedCourse.courseId);
      console.log('Update data:', updateData);
      
      await courseService.updateCourse(selectedCourse.courseId, updateData);
      setShowUpdateModal(false);
      setSelectedCourse(null);
      await loadCourses();
      Alert.alert('Success', 'Course updated successfully');
    } catch (error: any) {
      showDetailedError(error, 'Update Course');
    }
  };

  // Activate course
  const handleActivateCourse = async (id: number) => {
    Alert.alert(
      'Activate Course',
      'Are you sure you want to activate this course?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Activate', 
          style: 'default',
          onPress: async () => {
            try {
              console.log('Activating course with ID:', id);
              const result = await courseService.activateCourse(id);
              console.log('Activate result:', result);
              await loadCourses();
              Alert.alert('Success', 'Course activated successfully');
            } catch (error: any) {
              showDetailedError(error, 'Activate Course');
            }
          }
        }
      ]
    );
  };

  // Deactivate course
  const handleDeactivateCourse = async (id: number) => {
    Alert.alert(
      'Deactivate Course',
      'Are you sure you want to deactivate this course?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Deactivate', 
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('Deactivating course with ID:', id);
              const result = await courseService.deactivateCourse(id);
              console.log('Deactivate result:', result);
              await loadCourses();
              Alert.alert('Success', 'Course deactivated successfully');
            } catch (error: any) {
              showDetailedError(error, 'Deactivate Course');
            }
          }
        }
      ]
    );
  };


  // Open update modal
  const openUpdateModal = (course: Course) => {
    setSelectedCourse(course);
    setFormData({
      courseName: course.courseName,
      status: course.status,
      teacherId: course.teacherId
    });
    setShowUpdateModal(true);
  };

  // Close create modal and reset form
  const closeCreateModal = () => {
    setShowCreateModal(false);
    setFormData({
      courseName: '',
      status: 'AVAILABLE',
      teacherId: user?.role === 'TEACHER' ? (user?.id || 1) : 1
    });
  };

  // Close update modal and reset form
  const closeUpdateModal = () => {
    setShowUpdateModal(false);
    setSelectedCourse(null);
    setFormData({
      courseName: '',
      status: 'AVAILABLE',
      teacherId: user?.role === 'TEACHER' ? (user?.id || 1) : 1
    });
  };

  // Filter courses by status
  const filteredCourses = selectedStatus === 'All' 
    ? courses 
    : courses.filter(course => course.status === selectedStatus);

  // Calculate statistics
  const totalCourses = allCourses.length;
  const availableCourses = allCourses.filter(course => course.status === 'AVAILABLE').length;
  const unavailableCourses = allCourses.filter(course => course.status === 'UNAVAILABLE').length;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.titleContainer}>
            <Ionicons name="book-outline" size={28} color="#667eea" />
            <Text style={styles.title}>
              {user?.role === 'TEACHER' ? 'My Courses' : 'Courses Management'}
            </Text>
          </View>
          <Text style={styles.subtitle}>
            {user?.role === 'TEACHER' ? 'Manage your course records' : 'Manage course records and information'}
          </Text>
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
            <Ionicons name="book" size={24} color="#667eea" />
          </View>
          <Text style={styles.statNumber}>{totalCourses}</Text>
          <Text style={styles.statLabel}>Total Courses</Text>
        </View>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
          </View>
          <Text style={styles.statNumber}>{availableCourses}</Text>
          <Text style={styles.statLabel}>Available</Text>
        </View>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Ionicons name="pause-circle" size={24} color="#EF4444" />
          </View>
          <Text style={styles.statNumber}>{unavailableCourses}</Text>
          <Text style={styles.statLabel}>Unavailable</Text>
        </View>
      </View>

      {/* Status Selector */}
      <View style={styles.statusSelector}>
        <View style={styles.statusSelectorHeader}>
          <View style={styles.selectorLabelContainer}>
            <Ionicons name="filter-outline" size={18} color="#667eea" />
            <Text style={styles.selectorLabel}>Filter by Status</Text>
          </View>
          <View style={styles.courseCount}>
            <Ionicons name="book-outline" size={16} color="#6b7280" />
            <Text style={styles.courseCountText}>{filteredCourses.length} courses</Text>
          </View>
        </View>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.statusScroll}
          contentContainerStyle={styles.statusScrollContent}
        >
          {statusOptions.map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.statusButton,
                selectedStatus === status && styles.selectedStatusButton
              ]}
              onPress={() => setSelectedStatus(status)}
            >
              <Text style={[
                styles.statusButtonText,
                selectedStatus === status && styles.selectedStatusButtonText
              ]}>
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Courses Table */}
      <ScrollView 
        style={styles.tableContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#667eea" />
            <Text style={styles.loadingText}>Loading courses...</Text>
          </View>
        ) : (
          <View style={styles.table}>
            {/* Table Header */}
            <View style={styles.tableHeader}>
              <View style={styles.headerCell}>
                <Ionicons name="book-outline" size={16} color="#6b7280" />
                <Text style={styles.headerCellText}>Course Name</Text>
              </View>
              <View style={styles.headerCell}>
                <Ionicons name="person-outline" size={16} color="#6b7280" />
                <Text style={styles.headerCellText}>Teacher</Text>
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
            {filteredCourses.map((course) => (
              <View key={course.courseId} style={styles.tableRow}>
                <Text style={styles.cell}>{course.courseName}</Text>
                <Text style={styles.cell}>
                  {course.teacher?.fullName || `Teacher #${course.teacherId}`}
                </Text>
                <View style={styles.statusCell}>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: course.status === 'AVAILABLE' ? '#10B981' : '#EF4444' }
                  ]}>
                    <Text style={styles.statusText}>{course.status}</Text>
                  </View>
                </View>
                <View style={styles.actionsCell}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.editButton]}
                    onPress={() => openUpdateModal(course)}
                  >
                    <Ionicons name="create-outline" size={16} color="#667eea" />
                  </TouchableOpacity>
                  {course.status === 'AVAILABLE' ? (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.deactivateButton]}
                      onPress={() => handleDeactivateCourse(course.courseId)}
                    >
                      <Ionicons name="pause-circle-outline" size={16} color="#EF4444" />
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.activateButton]}
                      onPress={() => handleActivateCourse(course.courseId)}
                    >
                      <Ionicons name="play-circle-outline" size={16} color="#10B981" />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}

            {filteredCourses.length === 0 && (
              <View style={styles.emptyState}>
                <View style={styles.emptyIconContainer}>
                  <Ionicons name="book-outline" size={48} color="#9CA3AF" />
                </View>
                <Text style={styles.emptyTitle}>No Courses Found</Text>
                <Text style={styles.emptyText}>No courses found for status {selectedStatus}</Text>
                <TouchableOpacity 
                  style={styles.emptyActionButton}
                  onPress={() => setShowCreateModal(true)}
                >
                  <Ionicons name="add-circle-outline" size={20} color="#667eea" />
                  <Text style={styles.emptyActionText}>Add First Course</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Create Course Modal */}
      <Modal visible={showCreateModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create New Course</Text>
            <TouchableOpacity onPress={closeCreateModal}>
              <Ionicons name="close" size={24} color="#667eea" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Course Name</Text>
              <TextInput
                style={styles.input}
                value={formData.courseName}
                onChangeText={(text) => setFormData({...formData, courseName: text})}
                placeholder="Enter course name"
              />
            </View>
            
            {user?.role === 'ADMIN' && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Teacher</Text>
                <View style={styles.teacherSelector}>
                  {teachers.map((teacher) => (
                    <TouchableOpacity
                      key={teacher.teacherId}
                      style={[
                        styles.teacherOption,
                        formData.teacherId === teacher.teacherId && styles.selectedTeacherOption
                      ]}
                      onPress={() => setFormData({...formData, teacherId: teacher.teacherId})}
                    >
                      <Text style={[
                        styles.teacherOptionText,
                        formData.teacherId === teacher.teacherId && styles.selectedTeacherOptionText
                      ]}>
                        {teacher.fullName} ({teacher.subjectTeach})
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Status</Text>
              <View style={styles.statusSelector}>
                <TouchableOpacity
                  style={[
                    styles.statusOption,
                    formData.status === 'AVAILABLE' && styles.selectedStatusOption
                  ]}
                  onPress={() => setFormData({...formData, status: 'AVAILABLE'})}
                >
                  <Text style={[
                    styles.statusOptionText,
                    formData.status === 'AVAILABLE' && styles.selectedStatusOptionText
                  ]}>Available</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.statusOption,
                    formData.status === 'UNAVAILABLE' && styles.selectedStatusOption
                  ]}
                  onPress={() => setFormData({...formData, status: 'UNAVAILABLE'})}
                >
                  <Text style={[
                    styles.statusOptionText,
                    formData.status === 'UNAVAILABLE' && styles.selectedStatusOptionText
                  ]}>Unavailable</Text>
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
              title="Create Course"
              onPress={handleCreateCourse}
            />
          </View>
        </View>
      </Modal>

      {/* Update Course Modal */}
      <Modal visible={showUpdateModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Update Course</Text>
            <TouchableOpacity onPress={closeUpdateModal}>
              <Ionicons name="close" size={24} color="#667eea" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Course Name</Text>
              <TextInput
                style={styles.input}
                value={formData.courseName}
                onChangeText={(text) => setFormData({...formData, courseName: text})}
                placeholder="Enter course name"
              />
            </View>
            
            {user?.role === 'ADMIN' && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Teacher</Text>
                <View style={styles.teacherSelector}>
                  {teachers.map((teacher) => (
                    <TouchableOpacity
                      key={teacher.teacherId}
                      style={[
                        styles.teacherOption,
                        formData.teacherId === teacher.teacherId && styles.selectedTeacherOption
                      ]}
                      onPress={() => setFormData({...formData, teacherId: teacher.teacherId})}
                    >
                      <Text style={[
                        styles.teacherOptionText,
                        formData.teacherId === teacher.teacherId && styles.selectedTeacherOptionText
                      ]}>
                        {teacher.fullName} ({teacher.subjectTeach})
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Status</Text>
              <View style={styles.statusSelector}>
                <TouchableOpacity
                  style={[
                    styles.statusOption,
                    formData.status === 'AVAILABLE' && styles.selectedStatusOption
                  ]}
                  onPress={() => setFormData({...formData, status: 'AVAILABLE'})}
                >
                  <Text style={[
                    styles.statusOptionText,
                    formData.status === 'AVAILABLE' && styles.selectedStatusOptionText
                  ]}>Available</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.statusOption,
                    formData.status === 'UNAVAILABLE' && styles.selectedStatusOption
                  ]}
                  onPress={() => setFormData({...formData, status: 'UNAVAILABLE'})}
                >
                  <Text style={[
                    styles.statusOptionText,
                    formData.status === 'UNAVAILABLE' && styles.selectedStatusOptionText
                  ]}>Unavailable</Text>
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
              title="Update Course"
              onPress={handleUpdateCourse}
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
  statusSelector: {
    backgroundColor: '#ffffff',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  statusSelectorHeader: {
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
  courseCount: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  courseCountText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
    fontWeight: '500',
  },
  statusScroll: {
    flexDirection: 'row',
  },
  statusScrollContent: {
    paddingRight: 15,
  },
  statusButton: {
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
  selectedStatusButton: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  selectedStatusButtonText: {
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
  teacherSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  teacherOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
  },
  selectedTeacherOption: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  teacherOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  selectedTeacherOptionText: {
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

export default CoursesScreen;
