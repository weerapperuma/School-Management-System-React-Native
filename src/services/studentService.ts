import client from '../api/client';

export interface Student {
  studentId: number;
  fullName: string;
  email: string;
  status: 'ACTIVE' | 'INACTIVE';
  birthYear: number;
  currentGrade: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateStudentRequest {
  fullName: string;
  email: string;
  password: string;
  status: 'ACTIVE' | 'INACTIVE';
  birthYear: number;
  currentGrade: string;
}

export interface UpdateStudentRequest {
  fullName: string;
  email: string;
  status: 'ACTIVE' | 'INACTIVE';
  birthYear: number;
  currentGrade: string;
}

export const studentService = {
  // Get students by birth year
  getStudentsByBirthYear: async (birthYear: number): Promise<Student[]> => {
    const response = await client.get(`/api/students/birthYear/${birthYear}`);
    return response.data;
  },

  // Get students by grade
  getStudentsByGrade: async (grade: string): Promise<Student[]> => {
    const response = await client.get(`/api/students/gradeLevel/${grade}`);
    return response.data;
  },

  // Get student by ID
  getStudentById: async (studentId: number): Promise<Student> => {
      const response = await client.get(`/api/students/${studentId}`);
    return response.data;
  },

  // Create new student
  createStudent: async (studentData: CreateStudentRequest): Promise<Student> => {
    const response = await client.post('/api/students', studentData);
    return response.data;
  },

  // Update student
  updateStudent: async (studentId: number, studentData: UpdateStudentRequest): Promise<Student> => {
    console.log('Updating student:', studentId, 'with data:', studentData);
    const response = await client.put(`/api/students/${studentId}`, studentData);
    console.log('Update response:', response.data);
    return response.data;
  },

  // Activate student
  activateStudent: async (studentId: number): Promise<Student> => {
    console.log('Activating student:', studentId);
    const response = await client.patch(`/api/students/${studentId}/activate`);
    console.log('Activate response:', response.data);
    return response.data;
  },

  // Deactivate student
  deactivateStudent: async (studentId: number): Promise<Student> => {
    console.log('Deactivating student:', studentId);
    const response = await client.patch(`/api/students/${studentId}/inactive`);
    console.log('Deactivate response:', response.data);
    return response.data;
  },
};
