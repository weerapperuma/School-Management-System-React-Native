import client from '../api/client';

export interface Admin {
  adminId: number;
  fullName: string;
  email: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAdminRequest {
  fullName: string;
  email: string;
  password: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface UpdateAdminRequest {
  fullName?: string;
  email?: string;
  status?: 'ACTIVE' | 'INACTIVE';
}

export interface UpdatePasswordRequest {
  password: string;
}

export const adminService = {
  // Get all admins
  getAllAdmins: async (): Promise<Admin[]> => {
    try {
      const response = await client.get('/api/admins');
      return response.data;
    } catch (error) {
      console.error('Error fetching all admins:', error);
      throw error;
    }
  },

  // Get active admins
  getActiveAdmins: async (status: string = 'ACTIVE'): Promise<Admin[]> => {
    try {
      const response = await client.get(`/api/admins/active/${status}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching active admins:', error);
      throw error;
    }
  },

  // Get admin by ID
  getAdminById: async (adminId: number): Promise<Admin> => {
    try {
      const response = await client.get(`/api/admins/${adminId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching admin by ID:', error);
      throw error;
    }
  },

  // Create new admin
  createAdmin: async (adminData: CreateAdminRequest): Promise<Admin> => {
    try {
      const response = await client.post('/api/admins', adminData);
      return response.data;
    } catch (error) {
      console.error('Error creating admin:', error);
      throw error;
    }
  },

  // Update admin
  updateAdmin: async (adminId: number, adminData: UpdateAdminRequest): Promise<Admin> => {
    try {
      const response = await client.put(`/api/admins/${adminId}`, adminData);
      return response.data;
    } catch (error) {
      console.error('Error updating admin:', error);
      throw error;
    }
  },

  // Update admin password
  updateAdminPassword: async (adminId: number, passwordData: UpdatePasswordRequest): Promise<void> => {
    try {
      await client.put(`/api/admins/${adminId}/password`, passwordData);
    } catch (error) {
      console.error('Error updating admin password:', error);
      throw error;
    }
  },

  // Delete admin
  deleteAdmin: async (adminId: number): Promise<void> => {
    try {
      await client.delete(`/api/admins/${adminId}`);
    } catch (error) {
      console.error('Error deleting admin:', error);
      throw error;
    }
  },

  // Set admin as inactive
  inactiveAdmin: async (adminId: number): Promise<Admin> => {
    try {
      const response = await client.patch(`/api/admins/${adminId}/inactive`);
      return response.data;
    } catch (error) {
      console.error('Error setting admin as inactive:', error);
      throw error;
    }
  },

  // Activate admin
  activateAdmin: async (adminId: number): Promise<Admin> => {
    try {
      const response = await client.patch(`/api/admins/${adminId}/activate`);
      return response.data;
    } catch (error) {
      console.error('Error activating admin:', error);
      throw error;
    }
  },
};
