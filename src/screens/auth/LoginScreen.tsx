import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Alert, 
  KeyboardAvoidingView, 
  Platform, 
  StatusBar,
  Dimensions,
  TouchableOpacity
} from 'react-native';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../../redux/slices/authSlice';
import client from '../../api/client';
import { API } from '../../api/endpoint';

const { width, height } = Dimensions.get('window');

const LoginScreen = () => {
  const [email, setEmail] = useState('grb123@yahoo.com');
  const [password, setPassword] = useState('newpass123');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  // Test backend connection
  const testBackendConnection = async () => {
    try {
      console.log('🧪 Testing backend connection...');
      
      // Test both URLs
      const urls = [
        'http://192.168.8.104:3000',
        'http://localhost:3000'
      ];
      
      let workingUrl = null;
      
      for (const url of urls) {
        try {
          console.log(`🔍 Testing ${url}/health...`);
          const response = await fetch(`${url}/health`, {
            method: 'GET',
            timeout: 5000
          });
          
          if (response.ok) {
            const data = await response.text();
            console.log(`✅ ${url} is working! Response:`, data);
            workingUrl = url;
            break;
          } else {
            console.log(`❌ ${url} returned status: ${response.status}`);
          }
        } catch (error: any) {
          console.log(`❌ ${url} failed:`, error.message);
        }
      }
      
      if (workingUrl) {
        Alert.alert(
          'Connection Test',
          `✅ Backend is reachable at:\n${workingUrl}\n\nCurrent app is using:\n${client.defaults.baseURL}`,
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Connection Test Failed',
          '❌ Cannot connect to backend on any URL.\n\nPlease check:\n1. Express server is running\n2. Server is on port 3000\n3. CORS is configured\n4. Network connection',
          [{ text: 'OK' }]
        );
      }
    } catch (error: any) {
      console.error('Connection test error:', error);
      Alert.alert('Test Error', error.message || 'Failed to test connection');
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      console.log('🔄 Attempting login...');
      console.log('📧 Email:', email);
      console.log('🔗 API Endpoint:', API.LOGIN);
      console.log('🌐 Base URL:', client.defaults.baseURL);
      
      const response = await client.post(API.LOGIN, {
        email,
        password,
      });

      console.log('✅ Login response:', response.data);
      console.log('📊 Response status:', response.status);

      if (response.data && response.data.token) {
        const { id, role, token } = response.data;
        console.log('🎯 Login successful:', { id, role, token: token ? 'Present' : 'Missing' });
        
        dispatch(loginSuccess({ 
          user: { id, role }, 
          token 
        }));
        
        Alert.alert('Success', 'Login successful!');
      } else {
        console.error('❌ Invalid response structure:', response.data);
        Alert.alert('Error', 'Invalid response from server');
      }
    } catch (error: any) {
      console.error('❌ Login error:', error);
      console.error('❌ Error response:', error.response?.data);
      console.error('❌ Error status:', error.response?.status);
      console.error('❌ Error config:', error.config);
      
      let errorMessage = 'Login failed. Please try again.';
      
      if (error.response?.status === 401) {
        errorMessage = 'Invalid email or password';
      } else if (error.response?.status === 404) {
        errorMessage = 'Login endpoint not found. Check backend configuration.';
      } else if (error.response?.status === 500) {
        errorMessage = 'Server error. Please try again later.';
      } else if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
        errorMessage = 'Cannot connect to server. Check your connection and backend status.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      Alert.alert(
        'Login Failed', 
        errorMessage,
        [
          { text: 'OK' },
          { 
            text: 'Test Connection', 
            onPress: () => testBackendConnection()
          }
        ]
      );
    } finally {
      setLoading(false);
    }
  };


  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#667eea" />
      
      {/* Background Gradient Effect */}
      <View style={styles.backgroundGradient} />
      
      <KeyboardAvoidingView 
        style={styles.keyboardView} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.content}>
          {/* Header Section */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoIcon}>🎓</Text>
            </View>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Sign in to your account</Text>
          </View>

          {/* Form Section */}
          <View style={styles.formContainer}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <Input 
                placeholder="Enter your email" 
                value={email} 
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Password</Text>
              <Input 
                placeholder="Enter your password" 
                value={password} 
                onChangeText={setPassword} 
                secureTextEntry 
              />
            </View>

            {/* Login Button */}
            <View style={styles.buttonContainer}>
              <Button 
                title="Sign In" 
                onPress={handleLogin} 
                loading={loading}
                disabled={loading}
              />
            </View>

            {/* Test Connection Button */}
            <View style={styles.testButtonContainer}>
              <TouchableOpacity 
                style={styles.testButton}
                onPress={testBackendConnection}
              >
                <Text style={styles.testButtonText}>Test Backend Connection</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>School Management System</Text>
            <Text style={styles.versionText}>v1.0.0</Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#667eea',
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#667eea',
    opacity: 0.9,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 50,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  logoIcon: {
    fontSize: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    fontWeight: '400',
  },
  formContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    padding: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 15,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginLeft: 4,
  },
  buttonContainer: {
    marginTop: 10,
  },
  testButtonContainer: {
    marginTop: 15,
    alignItems: 'center',
  },
  testButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(102, 126, 234, 0.3)',
  },
  testButtonText: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: '500',
  },
  footer: {
    alignItems: 'center',
    marginTop: 40,
  },
  footerText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
    marginBottom: 4,
  },
  versionText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '400',
  },
});

export default LoginScreen;
