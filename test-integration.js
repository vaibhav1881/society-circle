#!/usr/bin/env node

/**
 * Society Circle - Comprehensive Integration Test Suite
 * This script tests the entire application functionality
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Test configuration
const CONFIG = {
  API_BASE_URL: 'http://localhost:5000/api',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 2000
};

// Test results
const testResults = {
  passed: 0,
  failed: 0,
  total: 0,
  details: []
};

// Test data
const testData = {
  user: {
    firstName: 'Test',
    lastName: 'User',
    email: 'test@example.com',
    password: 'TestPassword123!',
    apartment: '101',
    invitationCode: 'TEST123'
  },
  item: {
    title: 'Test Item',
    description: 'This is a test item for borrowing',
    category: 'Electronics',
    condition: 'Good',
    deposit: 50,
    pickupInstructions: 'Meet at lobby',
    returnInstructions: 'Return to lobby'
  },
  building: {
    name: 'Test Building',
    address: '123 Test Street',
    totalApartments: 50
  }
};

let authToken = null;
let testUserId = null;
let testItemId = null;
let testRequestId = null;

/**
 * Utility functions
 */
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const log = (message, type = 'info') => {
  const timestamp = new Date().toISOString();
  const prefix = type === 'error' ? '❌' : type === 'success' ? '✅' : 'ℹ️';
  console.log(`${prefix} [${timestamp}] ${message}`);
};

const recordTest = (testName, passed, details = '') => {
  testResults.total++;
  if (passed) {
    testResults.passed++;
    log(`PASS: ${testName}`, 'success');
  } else {
    testResults.failed++;
    log(`FAIL: ${testName}`, 'error');
  }
  testResults.details.push({ testName, passed, details });
};

const retryRequest = async (requestFn, attempts = CONFIG.RETRY_ATTEMPTS) => {
  for (let i = 0; i < attempts; i++) {
    try {
      return await requestFn();
    } catch (error) {
      if (i === attempts - 1) throw error;
      log(`Retry attempt ${i + 1}/${attempts} for request`);
      await sleep(CONFIG.RETRY_DELAY);
    }
  }
};

/**
 * API request helpers
 */
const apiRequest = async (method, endpoint, data = null, token = null) => {
  const config = {
    method,
    url: `${CONFIG.API_BASE_URL}${endpoint}`,
    timeout: CONFIG.TIMEOUT,
    headers: {
      'Content-Type': 'application/json'
    }
  };

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (data) {
    config.data = data;
  }

  return axios(config);
};

/**
 * Test functions
 */
async function testServerHealth() {
  try {
    log('Testing server health...');
    const response = await retryRequest(() => apiRequest('GET', '/health'));
    
    if (response.status === 200 && response.data.status === 'OK') {
      recordTest('Server Health Check', true);
      return true;
    } else {
      recordTest('Server Health Check', false, 'Invalid response format');
      return false;
    }
  } catch (error) {
    recordTest('Server Health Check', false, error.message);
    return false;
  }
}

async function testAuthentication() {
  try {
    log('Testing authentication flow...');
    
    // Test signup
    log('Testing user signup...');
    const signupResponse = await retryRequest(() => 
      apiRequest('POST', '/auth/signup', testData.user)
    );
    
    if (signupResponse.status === 201) {
      recordTest('User Signup', true);
    } else {
      recordTest('User Signup', false, 'Signup failed');
      return false;
    }
    
    // Test login
    log('Testing user login...');
    const loginResponse = await retryRequest(() => 
      apiRequest('POST', '/auth/login', {
        email: testData.user.email,
        password: testData.user.password
      })
    );
    
    if (loginResponse.status === 200 && loginResponse.data.token) {
      authToken = loginResponse.data.token;
      testUserId = loginResponse.data.user._id;
      recordTest('User Login', true);
    } else {
      recordTest('User Login', false, 'Login failed');
      return false;
    }
    
    // Test profile access
    log('Testing profile access...');
    const profileResponse = await retryRequest(() => 
      apiRequest('GET', '/auth/profile', null, authToken)
    );
    
    if (profileResponse.status === 200) {
      recordTest('Profile Access', true);
    } else {
      recordTest('Profile Access', false, 'Profile access failed');
      return false;
    }
    
    return true;
  } catch (error) {
    recordTest('Authentication Flow', false, error.message);
    return false;
  }
}

async function testItemManagement() {
  try {
    log('Testing item management...');
    
    // Test item creation
    log('Testing item creation...');
    const createResponse = await retryRequest(() => 
      apiRequest('POST', '/items', testData.item, authToken)
    );
    
    if (createResponse.status === 201 && createResponse.data._id) {
      testItemId = createResponse.data._id;
      recordTest('Item Creation', true);
    } else {
      recordTest('Item Creation', false, 'Item creation failed');
      return false;
    }
    
    // Test item retrieval
    log('Testing item retrieval...');
    const getResponse = await retryRequest(() => 
      apiRequest('GET', `/items/${testItemId}`, null, authToken)
    );
    
    if (getResponse.status === 200) {
      recordTest('Item Retrieval', true);
    } else {
      recordTest('Item Retrieval', false, 'Item retrieval failed');
      return false;
    }
    
    // Test items list
    log('Testing items list...');
    const listResponse = await retryRequest(() => 
      apiRequest('GET', '/items', null, authToken)
    );
    
    if (listResponse.status === 200 && Array.isArray(listResponse.data)) {
      recordTest('Items List', true);
    } else {
      recordTest('Items List', false, 'Items list failed');
      return false;
    }
    
    return true;
  } catch (error) {
    recordTest('Item Management', false, error.message);
    return false;
  }
}

async function testBorrowRequests() {
  try {
    log('Testing borrow requests...');
    
    // Test borrow request creation
    log('Testing borrow request creation...');
    const requestResponse = await retryRequest(() => 
      apiRequest('POST', `/items/${testItemId}/request`, {
        message: 'I would like to borrow this item',
        deposit: testData.item.deposit
      }, authToken)
    );
    
    if (requestResponse.status === 201 && requestResponse.data._id) {
      testRequestId = requestResponse.data._id;
      recordTest('Borrow Request Creation', true);
    } else {
      recordTest('Borrow Request Creation', false, 'Request creation failed');
      return false;
    }
    
    // Test borrow requests list
    log('Testing borrow requests list...');
    const listResponse = await retryRequest(() => 
      apiRequest('GET', '/borrow-requests', null, authToken)
    );
    
    if (listResponse.status === 200 && Array.isArray(listResponse.data)) {
      recordTest('Borrow Requests List', true);
    } else {
      recordTest('Borrow Requests List', false, 'Requests list failed');
      return false;
    }
    
    // Test request approval (as item owner)
    log('Testing request approval...');
    const approveResponse = await retryRequest(() => 
      apiRequest('PUT', `/borrow-requests/${testRequestId}/approve`, {}, authToken)
    );
    
    if (approveResponse.status === 200) {
      recordTest('Request Approval', true);
    } else {
      recordTest('Request Approval', false, 'Request approval failed');
      return false;
    }
    
    return true;
  } catch (error) {
    recordTest('Borrow Requests', false, error.message);
    return false;
  }
}

async function testErrorHandling() {
  try {
    log('Testing error handling...');
    
    // Test invalid token
    log('Testing invalid token...');
    try {
      await apiRequest('GET', '/auth/profile', null, 'invalid-token');
      recordTest('Invalid Token Handling', false, 'Should have rejected invalid token');
    } catch (error) {
      if (error.response?.status === 401) {
        recordTest('Invalid Token Handling', true);
      } else {
        recordTest('Invalid Token Handling', false, 'Unexpected error response');
      }
    }
    
    // Test invalid endpoint
    log('Testing invalid endpoint...');
    try {
      await apiRequest('GET', '/invalid-endpoint', null, authToken);
      recordTest('Invalid Endpoint Handling', false, 'Should have returned 404');
    } catch (error) {
      if (error.response?.status === 404) {
        recordTest('Invalid Endpoint Handling', true);
      } else {
        recordTest('Invalid Endpoint Handling', false, 'Unexpected error response');
      }
    }
    
    // Test validation errors
    log('Testing validation errors...');
    try {
      await apiRequest('POST', '/auth/login', {
        email: 'invalid-email',
        password: 'short'
      });
      recordTest('Validation Error Handling', false, 'Should have rejected invalid data');
    } catch (error) {
      if (error.response?.status === 400 || error.response?.status === 422) {
        recordTest('Validation Error Handling', true);
      } else {
        recordTest('Validation Error Handling', false, 'Unexpected error response');
      }
    }
    
    return true;
  } catch (error) {
    recordTest('Error Handling', false, error.message);
    return false;
  }
}

async function testPerformance() {
  try {
    log('Testing performance...');
    
    const startTime = Date.now();
    
    // Test multiple concurrent requests
    const promises = Array(10).fill().map(() => 
      apiRequest('GET', '/health')
    );
    
    const responses = await Promise.all(promises);
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    const allSuccessful = responses.every(response => response.status === 200);
    
    if (allSuccessful && duration < 5000) {
      recordTest('Performance Test', true, `Completed in ${duration}ms`);
    } else {
      recordTest('Performance Test', false, `Failed or too slow: ${duration}ms`);
    }
    
    return true;
  } catch (error) {
    recordTest('Performance Test', false, error.message);
    return false;
  }
}

/**
 * Cleanup function
 */
async function cleanup() {
  try {
    log('Cleaning up test data...');
    
    if (testRequestId) {
      try {
        await apiRequest('DELETE', `/borrow-requests/${testRequestId}`, null, authToken);
      } catch (error) {
        // Ignore cleanup errors
      }
    }
    
    if (testItemId) {
      try {
        await apiRequest('DELETE', `/items/${testItemId}`, null, authToken);
      } catch (error) {
        // Ignore cleanup errors
      }
    }
    
    log('Cleanup completed');
  } catch (error) {
    log('Cleanup failed: ' + error.message, 'error');
  }
}

/**
 * Main test runner
 */
async function runAllTests() {
  console.log('🧪 Society Circle - Integration Test Suite\n');
  console.log(`API Base URL: ${CONFIG.API_BASE_URL}`);
  console.log(`Timeout: ${CONFIG.TIMEOUT}ms`);
  console.log(`Retry Attempts: ${CONFIG.RETRY_ATTEMPTS}\n`);
  
  try {
    // Run tests in sequence
    const tests = [
      { name: 'Server Health', fn: testServerHealth },
      { name: 'Authentication', fn: testAuthentication },
      { name: 'Item Management', fn: testItemManagement },
      { name: 'Borrow Requests', fn: testBorrowRequests },
      { name: 'Error Handling', fn: testErrorHandling },
      { name: 'Performance', fn: testPerformance }
    ];
    
    for (const test of tests) {
      log(`\n--- Starting ${test.name} Tests ---`);
      await test.fn();
      log(`--- Completed ${test.name} Tests ---\n`);
    }
    
  } catch (error) {
    log('Test suite failed: ' + error.message, 'error');
  } finally {
    await cleanup();
    
    // Print results
    console.log('\n📊 Test Results Summary:');
    console.log(`Total Tests: ${testResults.total}`);
    console.log(`Passed: ${testResults.passed}`);
    console.log(`Failed: ${testResults.failed}`);
    console.log(`Success Rate: ${((testResults.passed / testResults.total) * 100).toFixed(1)}%`);
    
    if (testResults.failed > 0) {
      console.log('\n❌ Failed Tests:');
      testResults.details
        .filter(test => !test.passed)
        .forEach(test => {
          console.log(`  - ${test.testName}: ${test.details}`);
        });
    }
    
    console.log('\n🎉 Integration testing completed!');
    
    if (testResults.failed === 0) {
      console.log('✅ All tests passed! The application is ready for deployment.');
    } else {
      console.log('⚠️  Some tests failed. Please review and fix the issues before deployment.');
    }
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = {
  runAllTests,
  testResults
}; 