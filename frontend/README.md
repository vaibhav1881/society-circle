# Society Circle Frontend

A React Native mobile application for the Society Circle hyperlocal sharing platform.

## 🚀 Features

### ✅ Completed Features
- **Authentication System**
  - Welcome screen with app introduction
  - Login with email/password
  - Signup with invitation code validation
  - JWT token management
  - Automatic session restoration

- **Navigation & UI**
  - Bottom tab navigation
  - Stack navigation for detailed screens
  - Material Design components
  - Custom theme with Society Circle colors
  - Responsive design

- **Items Management**
  - Browse items with search and filters
  - Item details with full information
  - Category and availability filtering
  - Item ratings and statistics

- **Borrow Requests**
  - Request to borrow items
  - Approve/reject incoming requests
  - Mark pickup and return
  - Cancel requests
  - Status tracking

- **User Profile**
  - User statistics and information
  - Settings management
  - Admin tools (for admin users)
  - Logout functionality

### 🔄 Core Workflows Implemented
1. **Item Sharing**: Users can browse and request to borrow items
2. **Request Management**: Owners can approve/reject requests, borrowers can track status
3. **User Authentication**: Secure login/signup with building invitation codes
4. **Profile Management**: User settings and statistics

## 🛠️ Tech Stack

- **React Native** (Expo SDK 49)
- **React Navigation** v6 (Stack & Tab navigation)
- **React Native Paper** (Material Design components)
- **React Query** (Data fetching and caching)
- **Zustand** (State management)
- **Axios** (HTTP client)
- **Moment.js** (Date handling)
- **React Hook Form** (Form management)

## 📱 Screens Structure

```
App Navigator
├── Auth Navigator
│   ├── Welcome Screen
│   ├── Login Screen
│   └── Signup Screen
└── Main Navigator
    ├── Home Tab
    │   └── Home Screen (Dashboard)
    ├── Items Tab
    │   ├── Items List Screen
    │   ├── Item Detail Screen
    │   └── Create Item Screen (Placeholder)
    ├── Requests Tab
    │   ├── Borrow Requests Screen
    │   └── Request Detail Screen (Placeholder)
    └── Profile Tab
        └── Profile Screen
```

## 🎨 Theme & Design

The app uses a custom theme with Society Circle-specific colors:

- **Primary**: Blue (#2196F3)
- **Community**: Green (#4CAF50)
- **Sharing**: Orange (#FF9800)
- **Safety**: Red (#F44336)
- **Skills**: Cyan (#00BCD4)
- **Timebank**: Brown (#795548)

## 🔧 Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Installation

1. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Environment Configuration**
   - Copy `.env.example` to `.env`
   - Update the backend API URL in `services/api.js`
   - Configure Firebase settings (for future messaging features)

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on device/simulator**
   ```bash
   # For Android
   npm run android
   
   # For iOS
   npm run ios
   
   # For web
   npm run web
   ```

## 📋 API Integration

The frontend integrates with the backend API through the following services:

### Authentication API
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration
- `GET /api/auth/me` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/logout` - User logout

### Items API
- `GET /api/items` - Browse items
- `GET /api/items/:id` - Get item details
- `POST /api/items` - Create new item
- `PUT /api/items/:id` - Update item
- `DELETE /api/items/:id` - Delete item
- `POST /api/items/:id/request` - Request to borrow

### Borrow Requests API
- `GET /api/borrow-requests` - Get user's requests
- `GET /api/borrow-requests/:id` - Get request details
- `PUT /api/borrow-requests/:id/approve` - Approve request
- `PUT /api/borrow-requests/:id/reject` - Reject request
- `PUT /api/borrow-requests/:id/pickup` - Mark pickup
- `PUT /api/borrow-requests/:id/return` - Mark return
- `PUT /api/borrow-requests/:id/cancel` - Cancel request

## 🔐 Authentication Flow

1. **App Launch**: Check for stored JWT token
2. **Token Valid**: Navigate to main app
3. **Token Invalid/Missing**: Show welcome screen
4. **Login/Signup**: Validate credentials and store token
5. **Token Management**: Automatic token refresh and logout on expiry

## 📱 Key Components

### Context Providers
- **AuthContext**: Manages user authentication state
- **ThemeContext**: Handles app theme preferences

### Navigation
- **AppNavigator**: Main navigation controller
- **AuthNavigator**: Authentication flow navigation
- **MainNavigator**: Main app navigation with tabs

### Services
- **API Service**: Centralized API calls with interceptors
- **Auth Service**: Authentication-related API calls

## 🎯 User Roles

### Resident
- Browse and request items
- Manage own items
- Track borrow requests
- Update profile

### Admin
- All resident features
- Building management
- User management
- Analytics access

## 🔮 Future Enhancements

### Phase 2 Features
- **Skill Exchange**: Offer and request skills with time credits
- **Community Feed**: Neighborhood posts and announcements
- **Events & Polls**: Create and manage community events
- **Safety Alerts**: Emergency notifications and reporting
- **Chat System**: Direct messaging between users
- **Push Notifications**: Real-time updates via Firebase

### Technical Improvements
- **Image Upload**: Photo management for items
- **Offline Support**: Cache data for offline usage
- **Performance**: Optimize bundle size and loading
- **Testing**: Unit and integration tests
- **Analytics**: User behavior tracking

## 🐛 Troubleshooting

### Common Issues

1. **Metro bundler issues**
   ```bash
   npx expo start --clear
   ```

2. **Dependencies conflicts**
   ```bash
   rm -rf node_modules
   npm install
   ```

3. **iOS build issues**
   ```bash
   cd ios && pod install
   ```

4. **Android build issues**
   ```bash
   cd android && ./gradlew clean
   ```

## 📄 License

MIT © Vaibhav Bhagwat & Team – 2025

## 🤝 Contributing

1. Follow the existing code style
2. Use TypeScript for new components
3. Add proper error handling
4. Include loading states
5. Test on both platforms
6. Update documentation

---

**Society Circle Frontend** - Building stronger communities through sharing! 🏘️ 