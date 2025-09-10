import client from '../api/client';

export interface ConnectionStatus {
  isConnected: boolean;
  message: string;
  error?: string;
}

export const testBackendConnection = async (): Promise<ConnectionStatus> => {
  try {
    // Test with the health endpoint that exists in your Express server
    const response = await client.get('/health', { timeout: 5000 });
    
    return {
      isConnected: true,
      message: 'Backend connected successfully!',
    };
  } catch (error: any) {
    console.error('Backend connection test failed:', error);
    
    if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      return {
        isConnected: false,
        message: 'Cannot connect to backend server',
        error: 'Make sure your Express server is running on http://localhost:3000',
      };
    }
    
    if (error.response?.status === 404) {
      return {
        isConnected: true,
        message: 'Backend is running but health endpoint not found',
        error: 'This is normal - backend is connected but health endpoint may not exist',
      };
    }
    
    return {
      isConnected: false,
      message: 'Backend connection failed',
      error: error.message || 'Unknown error occurred',
    };
  }
};

export const testLoginEndpoint = async (): Promise<ConnectionStatus> => {
  try {
    // Test with a simple POST request to login endpoint (without credentials)
    const response = await client.post('/api/auth/login', {
      email: 'test@test.com',
      password: 'test'
    }, { timeout: 5000 });
    
    return {
      isConnected: true,
      message: 'Login endpoint is accessible',
    };
  } catch (error: any) {
    console.error('Login endpoint test failed:', error);
    
    if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      return {
        isConnected: false,
        message: 'Cannot connect to backend server',
        error: 'Make sure your Express server is running on http://localhost:3000',
      };
    }
    
    if (error.response?.status === 400 || error.response?.status === 401) {
      return {
        isConnected: true,
        message: 'Login endpoint is working (invalid credentials expected)',
      };
    }
    
    return {
      isConnected: false,
      message: 'Login endpoint test failed',
      error: error.message || 'Unknown error occurred',
    };
  }
};

export const testAPIEndpoint = async (): Promise<ConnectionStatus> => {
  try {
    // Test with the API info endpoint that exists in your Express server
    const response = await client.get('/api', { timeout: 5000 });
    
    return {
      isConnected: true,
      message: 'API endpoint is accessible',
    };
  } catch (error: any) {
    console.error('API endpoint test failed:', error);
    
    if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      return {
        isConnected: false,
        message: 'Cannot connect to backend server',
        error: 'Make sure your Express server is running on http://localhost:3000',
      };
    }
    
    return {
      isConnected: false,
      message: 'API endpoint test failed',
      error: error.message || 'Unknown error occurred',
    };
  }
};
