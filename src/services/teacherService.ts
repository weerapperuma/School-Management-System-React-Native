import client from '../api/client';

export interface Teacher {
  teacherId: number;
  fullName: string;
  email: string;
  status: 'ACTIVE' | 'INACTIVE';
  subjectTeach: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTeacherRequest {
  fullName: string;
  email: string;
  password: string;
  status: 'ACTIVE' | 'INACTIVE';
  subjectTeach: string;
}

export interface UpdateTeacherRequest {
  fullName: string;
  email: string;
  status: 'ACTIVE' | 'INACTIVE';
  subjectTeach: string;
}

export const teacherService = {
  // Get all teachers
  getAllTeachers: async (): Promise<Teacher[]> => {
    const response = await client.get('/api/teachers');
    return response.data;
  },

  // Get teachers by subject
  getTeachersBySubject: async (subject: string): Promise<Teacher[]> => {
    const response = await client.get(`/api/teachers/subject/${subject}`);
    return response.data;
  },

  // Get teacher by ID
  getTeacherById: async (id: number): Promise<Teacher> => {
    const response = await client.get(`/api/teachers/${id}`);
    return response.data;
  },

  // Create new teacher
  createTeacher: async (teacherData: CreateTeacherRequest): Promise<Teacher> => {
    const response = await client.post('/api/teachers', teacherData);
    return response.data;
  },

  // Update teacher
  updateTeacher: async (id: number, teacherData: UpdateTeacherRequest): Promise<Teacher> => {
    console.log('Updating teacher:', id, 'with data:', teacherData);
    const response = await client.put(`/api/teachers/${id}`, teacherData);
    console.log('Update response:', response.data);
    return response.data;
  },

  // Activate teacher
  activateTeacher: async (id: number): Promise<Teacher> => {
    console.log('Activating teacher:', id);
    const response = await client.patch(`/api/teachers/${id}/activate`);
    console.log('Activate response:', response.data);
    return response.data;
  },

  // Deactivate teacher
  deactivateTeacher: async (id: number): Promise<Teacher> => {
    console.log('Deactivating teacher:', id);
    const response = await client.patch(`/api/teachers/${id}/inactive`);
    console.log('Deactivate response:', response.data);
    return response.data;
  },
};
