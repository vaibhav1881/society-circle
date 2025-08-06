import { Alert } from 'react-native';
import FlashMessage from 'react-native-flash-message';

// Error types
export const ERROR_TYPES = {
  NETWORK: 'NETWORK',
  AUTHENTICATION: 'AUTHENTICATION',
  VALIDATION: 'VALIDATION',
  SERVER: 'SERVER',
  UNKNOWN: 'UNKNOWN'
};

// Error messages mapping
const ERROR_MESSAGES = {
  [ERROR_TYPES.NETWORK]: {
    title: 'Connection Error',
    message: 'Please check your internet connection and try again.'
  },
  [ERROR_TYPES.AUTHENTICATION]: {
    title: 'Authentication Error',
    message: 'Please log in again to continue.'
  },
  [ERROR_TYPES.VALIDATION]: {
    title: 'Invalid Input',
    message: 'Please check your input and try again.'
  },
  [ERROR_TYPES.SERVER]: {
    title: 'Server Error',
    message: 'Something went wrong on our end. Please try again later.'
  },
  [ERROR_TYPES.UNKNOWN]: {
    title: 'Unexpected Error',
    message: 'An unexpected error occurred. Please try again.'
  }
};

// HTTP status code mapping
const HTTP_STATUS_MAPPING = {
  400: ERROR_TYPES.VALIDATION,
  401: ERROR_TYPES.AUTHENTICATION,
  403: ERROR_TYPES.AUTHENTICATION,
  404: ERROR_TYPES.VALIDATION,
  422: ERROR_TYPES.VALIDATION,
  429: ERROR_TYPES.SERVER,
  500: ERROR_TYPES.SERVER,
  502: ERROR_TYPES.SERVER,
  503: ERROR_TYPES.SERVER,
  504: ERROR_TYPES.SERVER
};

/**
 * Determine error type based on error object
 */
export const getErrorType = (error) => {
  if (!error) return ERROR_TYPES.UNKNOWN;
  
  // Network errors
  if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error')) {
    return ERROR_TYPES.NETWORK;
  }
  
  // HTTP status based errors
  if (error.response?.status) {
    return HTTP_STATUS_MAPPING[error.response.status] || ERROR_TYPES.SERVER;
  }
  
  // Validation errors from server
  if (error.response?.data?.errors) {
    return ERROR_TYPES.VALIDATION;
  }
  
  return ERROR_TYPES.UNKNOWN;
};

/**
 * Extract user-friendly error message
 */
export const getErrorMessage = (error) => {
  if (!error) return ERROR_MESSAGES[ERROR_TYPES.UNKNOWN].message;
  
  // Server validation errors
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  
  // Server validation errors array
  if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
    return error.response.data.errors[0].msg || error.response.data.errors[0];
  }
  
  // Network errors
  if (error.code === 'NETWORK_ERROR') {
    return 'Unable to connect to the server. Please check your internet connection.';
  }
  
  // Timeout errors
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please try again.';
  }
  
  // Default error message
  return error.message || ERROR_MESSAGES[ERROR_TYPES.UNKNOWN].message;
};

/**
 * Show error alert
 */
export const showErrorAlert = (error, onRetry = null) => {
  const errorType = getErrorType(error);
  const errorInfo = ERROR_MESSAGES[errorType];
  const message = getErrorMessage(error);
  
  Alert.alert(
    errorInfo.title,
    message,
    onRetry ? [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Retry', onPress: onRetry }
    ] : [
      { text: 'OK' }
    ]
  );
};

/**
 * Show error flash message
 */
export const showErrorFlash = (error, duration = 4000) => {
  const errorType = getErrorType(error);
  const message = getErrorMessage(error);
  
  FlashMessage.show({
    message,
    type: 'danger',
    duration,
    icon: 'danger'
  });
};

/**
 * Show success flash message
 */
export const showSuccessFlash = (message, duration = 3000) => {
  FlashMessage.show({
    message,
    type: 'success',
    duration,
    icon: 'success'
  });
};

/**
 * Show info flash message
 */
export const showInfoFlash = (message, duration = 3000) => {
  FlashMessage.show({
    message,
    type: 'info',
    duration,
    icon: 'info'
  });
};

/**
 * Handle API errors with automatic retry logic
 */
export const handleApiError = async (error, retryFunction = null, maxRetries = 3) => {
  const errorType = getErrorType(error);
  
  // Don't retry authentication errors
  if (errorType === ERROR_TYPES.AUTHENTICATION) {
    showErrorFlash(error);
    return { shouldRetry: false, errorType };
  }
  
  // Don't retry validation errors
  if (errorType === ERROR_TYPES.VALIDATION) {
    showErrorFlash(error);
    return { shouldRetry: false, errorType };
  }
  
  // For network and server errors, offer retry
  if (retryFunction && maxRetries > 0) {
    showErrorAlert(error, () => {
      retryFunction();
    });
    return { shouldRetry: true, errorType };
  }
  
  showErrorFlash(error);
  return { shouldRetry: false, errorType };
};

/**
 * Log error for debugging (in development)
 */
export const logError = (error, context = '') => {
  if (__DEV__) {
    console.error(`[${context}] Error:`, error);
    console.error('Error Type:', getErrorType(error));
    console.error('Error Message:', getErrorMessage(error));
  }
};

/**
 * Validate form fields and return errors
 */
export const validateForm = (fields, values) => {
  const errors = {};
  
  Object.keys(fields).forEach(fieldName => {
    const field = fields[fieldName];
    const value = values[fieldName];
    
    // Required validation
    if (field.required && (!value || value.trim() === '')) {
      errors[fieldName] = `${field.label} is required`;
      return;
    }
    
    // Email validation
    if (field.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        errors[fieldName] = 'Please enter a valid email address';
        return;
      }
    }
    
    // Password validation
    if (field.type === 'password' && value) {
      if (value.length < 8) {
        errors[fieldName] = 'Password must be at least 8 characters long';
        return;
      }
      
      if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value)) {
        errors[fieldName] = 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
        return;
      }
    }
    
    // Min length validation
    if (field.minLength && value && value.length < field.minLength) {
      errors[fieldName] = `${field.label} must be at least ${field.minLength} characters long`;
      return;
    }
    
    // Max length validation
    if (field.maxLength && value && value.length > field.maxLength) {
      errors[fieldName] = `${field.label} must be no more than ${field.maxLength} characters long`;
      return;
    }
    
    // Custom validation
    if (field.validate) {
      const customError = field.validate(value, values);
      if (customError) {
        errors[fieldName] = customError;
      }
    }
  });
  
  return errors;
}; 