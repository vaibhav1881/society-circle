import { InteractionManager } from 'react-native';

/**
 * Debounce function to limit how often a function can be called
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Throttle function to limit function execution frequency
 */
export const throttle = (func, limit) => {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

/**
 * Memoize function results for expensive computations
 */
export const memoize = (fn) => {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
};

/**
 * Run function after interactions are complete
 */
export const runAfterInteractions = (task) => {
  return new Promise((resolve) => {
    InteractionManager.runAfterInteractions(() => {
      task();
      resolve();
    });
  });
};

/**
 * Optimize list rendering with windowing
 */
export const getItemLayout = (data, index, itemHeight) => ({
  length: itemHeight,
  offset: itemHeight * index,
  index,
});

/**
 * Generate unique keys for list items
 */
export const generateKey = (item, index) => {
  return item.id || item._id || `item-${index}`;
};

/**
 * Optimize image loading
 */
export const preloadImages = (imageUrls) => {
  return Promise.all(
    imageUrls.map(url => {
      return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(url);
        image.onerror = () => reject(url);
        image.src = url;
      });
    })
  );
};

/**
 * Cache management utilities
 */
export class CacheManager {
  constructor(maxSize = 100) {
    this.cache = new Map();
    this.maxSize = maxSize;
    this.accessOrder = [];
  }

  set(key, value) {
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.accessOrder.shift();
      this.cache.delete(oldestKey);
    }
    
    this.cache.set(key, value);
    this.updateAccessOrder(key);
  }

  get(key) {
    const value = this.cache.get(key);
    if (value !== undefined) {
      this.updateAccessOrder(key);
    }
    return value;
  }

  has(key) {
    return this.cache.has(key);
  }

  delete(key) {
    this.cache.delete(key);
    this.accessOrder = this.accessOrder.filter(k => k !== key);
  }

  clear() {
    this.cache.clear();
    this.accessOrder = [];
  }

  updateAccessOrder(key) {
    this.accessOrder = this.accessOrder.filter(k => k !== key);
    this.accessOrder.push(key);
  }

  get size() {
    return this.cache.size;
  }
}

/**
 * Lazy loading utility for components
 */
export const lazyLoad = (importFunc) => {
  return new Promise((resolve) => {
    runAfterInteractions(() => {
      importFunc().then(resolve);
    });
  });
};

/**
 * Optimize search with debouncing
 */
export const createSearchHandler = (searchFunction, delay = 300) => {
  return debounce((searchTerm) => {
    if (searchTerm.trim().length >= 2) {
      searchFunction(searchTerm);
    }
  }, delay);
};

/**
 * Optimize scroll events
 */
export const createScrollHandler = (scrollFunction, throttleMs = 16) => {
  return throttle(scrollFunction, throttleMs);
};

/**
 * Optimize form submissions
 */
export const createSubmitHandler = (submitFunction) => {
  let isSubmitting = false;
  
  return async (...args) => {
    if (isSubmitting) return;
    
    isSubmitting = true;
    try {
      await submitFunction(...args);
    } finally {
      isSubmitting = false;
    }
  };
};

/**
 * Optimize API calls with caching
 */
export class ApiCache {
  constructor(ttl = 5 * 60 * 1000) { // 5 minutes default
    this.cache = new Map();
    this.ttl = ttl;
  }

  set(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() - item.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data;
  }

  invalidate(pattern) {
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
  }

  clear() {
    this.cache.clear();
  }
}

/**
 * Optimize list filtering and sorting
 */
export const optimizeListOperations = {
  filter: memoize((items, filterFn) => {
    return items.filter(filterFn);
  }),
  
  sort: memoize((items, sortFn) => {
    return [...items].sort(sortFn);
  }),
  
  search: memoize((items, searchTerm, searchFields) => {
    if (!searchTerm) return items;
    
    const term = searchTerm.toLowerCase();
    return items.filter(item => 
      searchFields.some(field => 
        item[field]?.toLowerCase().includes(term)
      )
    );
  })
};

/**
 * Optimize image dimensions
 */
export const optimizeImageDimensions = (width, height, maxWidth, maxHeight) => {
  const aspectRatio = width / height;
  
  if (width <= maxWidth && height <= maxHeight) {
    return { width, height };
  }
  
  if (width > maxWidth) {
    return {
      width: maxWidth,
      height: maxWidth / aspectRatio
    };
  }
  
  return {
    width: maxHeight * aspectRatio,
    height: maxHeight
  };
};

/**
 * Optimize text truncation
 */
export const truncateText = (text, maxLength, suffix = '...') => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - suffix.length) + suffix;
};

/**
 * Optimize date formatting
 */
export const formatDate = memoize((date, format = 'short') => {
  const d = new Date(date);
  const now = new Date();
  const diffInHours = (now - d) / (1000 * 60 * 60);
  
  if (format === 'relative') {
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${Math.floor(diffInHours)}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return d.toLocaleDateString();
  }
  
  return d.toLocaleDateString();
}); 