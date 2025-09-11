import client from '../api/client';

export interface Grade {
  examId: number;
  examName: string;
  result: number;
  studentId: number;
  courseId: number;
  course?: {
    courseId: number;
    courseName: string;
    status: string;
    teacherId: number;
  };
}

export interface CreateGradeRequest {
  examName: string;
  result: number;
  studentId: number;
  courseId: number;
}

export interface UpdateGradeRequest {
  examName: string;
  result: number;
}

export const gradeService = {
  // Get grades by student ID
  getGradesByStudentId: async (studentId: number): Promise<Grade[]> => {
    const response = await client.get(`/api/grades/student/${studentId}`);
    return response.data;
  },

  // Get grades by course ID
  getGradesByCourseId: async (courseId: number): Promise<Grade[]> => {
    const response = await client.get(`/api/grades/course/${courseId}`);
    return response.data;
  },

  // Get grade by ID
  getGradeById: async (id: number): Promise<Grade> => {
    const response = await client.get(`/api/grades/${id}`);
    return response.data;
  },

  // Create new grade
  createGrade: async (gradeData: CreateGradeRequest): Promise<Grade> => {
    console.log('Creating grade with data:', gradeData);
    const response = await client.post('/api/grades', gradeData);
    console.log('Create grade response:', response.data);
    return response.data;
  },

  // Update grade
  updateGrade: async (id: number, gradeData: UpdateGradeRequest): Promise<Grade> => {
    console.log('Updating grade:', id, 'with data:', gradeData);
    const response = await client.put(`/api/grades/${id}`, gradeData);
    console.log('Update grade response:', response.data);
    return response.data;
  },

  // Delete grade
  deleteGrade: async (id: number): Promise<void> => {
    console.log('Deleting grade:', id);
    const response = await client.delete(`/api/grades/${id}`);
    console.log('Delete grade response:', response.data);
    return response.data;
  },
};
