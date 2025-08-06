#!/usr/bin/env node

/**
 * Society Circle Deployment Preparation Script
 * This script helps prepare the application for production deployment
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 Society Circle - Deployment Preparation\n');

// Check if required files exist
const requiredFiles = [
  'backend/package.json',
  'frontend/package.json',
  'backend/app.js',
  'frontend/App.js',
  'README.md'
];

console.log('📋 Checking required files...');
let allFilesExist = true;

requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING`);
    allFilesExist = false;
  }
});

if (!allFilesExist) {
  console.log('\n❌ Some required files are missing. Please ensure all files are created before deployment.');
  process.exit(1);
}

console.log('\n✅ All required files found!\n');

// Environment setup instructions
console.log('🔧 Environment Setup Instructions:\n');

console.log('1. Backend Environment Variables (.env):');
console.log('   Create a .env file in the backend directory with:');
console.log('   - MONGODB_URI (production MongoDB connection string)');
console.log('   - JWT_SECRET (strong secret key)');
console.log('   - FIREBASE_* (Firebase configuration)');
console.log('   - PORT (server port, default: 5000)');
console.log('   - NODE_ENV=production\n');

console.log('2. Frontend Environment Variables:');
console.log('   Update frontend/services/api.js with production API URL');
console.log('   Configure Firebase settings in frontend/app.json\n');

console.log('3. Database Setup:');
console.log('   - Ensure MongoDB is running and accessible');
console.log('   - Create production database');
console.log('   - Set up proper indexes for performance\n');

console.log('4. Firebase Setup:');
console.log('   - Configure Firebase project');
console.log('   - Set up Cloud Messaging');
console.log('   - Configure authentication methods\n');

// Production checklist
console.log('\n📝 Production Deployment Checklist:\n');

const checklist = [
  'Environment variables configured',
  'Database connection tested',
  'Firebase configuration complete',
  'API endpoints tested',
  'Authentication flow verified',
  'Error handling implemented',
  'Performance optimizations applied',
  'Security measures in place',
  'SSL certificate configured',
  'Domain and DNS configured',
  'Monitoring and logging setup',
  'Backup strategy implemented'
];

checklist.forEach((item, index) => {
  console.log(`${index + 1}. ${item}`);
});

// Build commands
console.log('\n🔨 Build Commands:\n');

console.log('Backend:');
console.log('  cd backend');
console.log('  npm install --production');
console.log('  npm start\n');

console.log('Frontend:');
console.log('  cd frontend');
console.log('  npm install');
console.log('  npx expo build:android  # or expo build:ios\n');

// Docker setup (optional)
console.log('\n🐳 Docker Setup (Optional):\n');

const dockerfileBackend = `FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["npm", "start"]`;

const dockerfileFrontend = `FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 19000

CMD ["npx", "expo", "start", "--web"]`;

const dockerCompose = `version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/society-circle
    depends_on:
      - mongo

  frontend:
    build: ./frontend
    ports:
      - "19000:19000"
    depends_on:
      - backend

  mongo:
    image: mongo:latest
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:`;

// Create Docker files if requested
const createDockerFiles = process.argv.includes('--docker');

if (createDockerFiles) {
  console.log('Creating Docker files...\n');
  
  fs.writeFileSync('backend/Dockerfile', dockerfileBackend);
  console.log('✅ Created backend/Dockerfile');
  
  fs.writeFileSync('frontend/Dockerfile', dockerfileFrontend);
  console.log('✅ Created frontend/Dockerfile');
  
  fs.writeFileSync('docker-compose.yml', dockerCompose);
  console.log('✅ Created docker-compose.yml');
  
  console.log('\n🐳 Docker files created!');
  console.log('Run: docker-compose up --build');
}

// Security recommendations
console.log('\n🔒 Security Recommendations:\n');

const securityItems = [
  'Use HTTPS in production',
  'Implement rate limiting',
  'Validate all inputs',
  'Sanitize user data',
  'Use environment variables for secrets',
  'Regular security updates',
  'Monitor for suspicious activity',
  'Implement proper CORS policies',
  'Use secure session management',
  'Regular backup testing'
];

securityItems.forEach((item, index) => {
  console.log(`${index + 1}. ${item}`);
});

// Performance recommendations
console.log('\n⚡ Performance Recommendations:\n');

const performanceItems = [
  'Enable gzip compression',
  'Use CDN for static assets',
  'Implement caching strategies',
  'Optimize database queries',
  'Use image optimization',
  'Minimize bundle size',
  'Enable HTTP/2',
  'Use connection pooling',
  'Implement lazy loading',
  'Monitor performance metrics'
];

performanceItems.forEach((item, index) => {
  console.log(`${index + 1}. ${item}`);
});

console.log('\n🎉 Deployment preparation complete!');
console.log('Review the checklist above and ensure all items are completed before deploying to production.');

if (!createDockerFiles) {
  console.log('\n💡 Tip: Run with --docker flag to create Docker configuration files');
} 