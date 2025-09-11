import client from '../api/client';

export interface Course {
  courseId: number;
  courseName: string;
  status: 'AVAILABLE' | 'UNAVAILABLE';
  teacherId: number;
  teacher?: {
    teacherId: number;
    fullName: string;
    subjectTeach: string;
  };
}

export interface CreateCourseRequest {
  courseName: string;
  status: 'AVAILABLE' | 'UNAVAILABLE';
  teacherId: number;
}

export interface UpdateCourseRequest {
  courseName: string;
  status: 'AVAILABLE' | 'UNAVAILABLE';
  teacherId: number;
}

export const courseService = {
  // Get all courses
  getAllCourses: async (): Promise<Course[]> => {
    const response = await client.get('/api/courses');
    return response.data;
  },

  // Get active courses
  getActiveCourses: async (status: string = 'AVAILABLE'): Promise<Course[]> => {
    const response = await client.get(`/api/courses/active/${status}`);
    return response.data;
  },

  // Get courses by teacher ID
  getCoursesByTeacherId: async (teacherId: number): Promise<Course[]> => {
    const response = await client.get(`/api/courses/teacher/${teacherId}`);
    return response.data;
  },

  // Get course by ID
  getCourseById: async (id: number): Promise<Course> => {
    const response = await client.get(`/api/courses/${id}`);
    return response.data;
  },

  // Create new course
  createCourse: async (courseData: CreateCourseRequest): Promise<Course> => {
    const response = await client.post('/api/courses', courseData);
    return response.data;
  },

  // Update course
  updateCourse: async (id: number, courseData: UpdateCourseRequest): Promise<Course> => {
    console.log('Updating course:', id, 'with data:', courseData);
    const response = await client.put(`/api/courses/${id}`, courseData);
    console.log('Update response:', response.data);
    return response.data;
  },


  // Activate course
  activateCourse: async (id: number): Promise<Course> => {
    console.log('Activating course:', id);
    const response = await client.patch(`/api/courses/${id}/activate`);
    console.log('Activate response:', response.data);
    return response.data;
  },

  // Deactivate course
  deactivateCourse: async (id: number): Promise<Course> => {
    console.log('Deactivating course:', id);
    const response = await client.patch(`/api/courses/${id}/inactive`);
    console.log('Deactivate response:', response.data);
    return response.data;
  },
};
