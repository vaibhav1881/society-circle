// Test script for frontend API connectivity
// This can be run in a Node.js environment to test API endpoints

const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

// Test configuration
const testConfig = {
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json'
  }
};

// Test data
const testUser = {
  firstName: 'Test',
  lastName: 'User',
  email: 'test@example.com',
  password: 'TestPassword123!',
  apartment: '101',
  invitationCode: 'TEST123'
};

let authToken = null;

// Test functions
async function testHealthCheck() {
  console.log('🏥 Testing health check...');
  try {
    const response = await axios.get(`${API_BASE_URL}/health`, testConfig);
    console.log('✅ Health check passed:', response.data);
    return true;
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    return false;
  }
}

async function testAuthEndpoints() {
  console.log('\n🔐 Testing authentication endpoints...');
  
  // Test signup
  try {
    console.log('📝 Testing signup...');
    const signupResponse = await axios.post(`${API_BASE_URL}/auth/signup`, testUser, testConfig);
    console.log('✅ Signup test passed');
    
    // Test login
    console.log('🔑 Testing login...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: testUser.email,
      password: testUser.password
    }, testConfig);
    
    authToken = loginResponse.data.token;
    console.log('✅ Login test passed');
    
    return true;
  } catch (error) {
    console.error('❌ Auth test failed:', error.response?.data || error.message);
    return false;
  }
}

async function testProtectedEndpoints() {
  if (!authToken) {
    console.log('⚠️  Skipping protected endpoints - no auth token');
    return false;
  }
  
  console.log('\n🔒 Testing protected endpoints...');
  
  const protectedConfig = {
    ...testConfig,
    headers: {
      ...testConfig.headers,
      'Authorization': `Bearer ${authToken}`
    }
  };
  
  try {
    // Test profile endpoint
    console.log('👤 Testing profile endpoint...');
    const profileResponse = await axios.get(`${API_BASE_URL}/auth/profile`, protectedConfig);
    console.log('✅ Profile endpoint passed');
    
    // Test items endpoint
    console.log('📦 Testing items endpoint...');
    const itemsResponse = await axios.get(`${API_BASE_URL}/items`, protectedConfig);
    console.log('✅ Items endpoint passed');
    
    // Test borrow requests endpoint
    console.log('📋 Testing borrow requests endpoint...');
    const requestsResponse = await axios.get(`${API_BASE_URL}/borrow-requests`, protectedConfig);
    console.log('✅ Borrow requests endpoint passed');
    
    return true;
  } catch (error) {
    console.error('❌ Protected endpoints test failed:', error.response?.data || error.message);
    return false;
  }
}

async function runAllTests() {
  console.log('🧪 Starting Society Circle API Integration Tests...\n');
  
  const healthCheck = await testHealthCheck();
  if (!healthCheck) {
    console.log('\n❌ Health check failed. Please ensure the backend server is running.');
    return;
  }
  
  const authTest = await testAuthEndpoints();
  const protectedTest = await testProtectedEndpoints();
  
  console.log('\n📊 Test Results:');
  console.log(`Health Check: ${healthCheck ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Authentication: ${authTest ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Protected Endpoints: ${protectedTest ? '✅ PASS' : '❌ FAIL'}`);
  
  if (healthCheck && authTest && protectedTest) {
    console.log('\n🎉 All tests passed! Frontend can successfully connect to backend.');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the backend server and configuration.');
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = {
  testHealthCheck,
  testAuthEndpoints,
  testProtectedEndpoints,
  runAllTests
}; 