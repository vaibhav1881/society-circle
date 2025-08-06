
# 📱 Society Circle: The Hyperlocal Sharing Hub

Society Circle is a mobile-first, community-powered app designed for high-density apartment complexes to promote neighborly bonding, sharing, and safety. It allows verified residents of a building to lend items, exchange skills, post alerts, plan events, and much more.

---

## 🛠️ Tech Stack

| Layer        | Technology              |
|--------------|--------------------------|
| Frontend     | React Native (Expo/CLI) |
| Backend      | Node.js + Express.js     |
| Database     | MongoDB (Mongoose)       |
| Auth         | JWT-based Authentication |
| Messaging    | Firebase Cloud Messaging |
| Monorepo     | Yes (via single GitHub repo) |

---

## 📁 Folder Structure (Monorepo)

```
society-circle/
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middlewares/
│   ├── utils/
│   ├── app.js
│   └── config/
├── frontend/
│   ├── assets/
│   ├── components/
│   ├── screens/
│   ├── navigation/
│   ├── services/
│   └── App.js
├── .env
└── README.md
```

---

## 🔐 Authentication Workflow

- Admin registers building and generates **invitation codes**.
- Resident signs up using invitation code + email/password.
- Backend issues a **JWT token** on login.
- Auth-protected APIs for profile access, item borrow/lend, chat, etc.

---

## 👥 User Roles

- **Admin**:
  - Create building
  - Approve/decline resident join requests
  - Post announcements
  - Moderate feed
  - View analytics
- **Resident**:
  - Create profile
  - Borrow/lend items
  - Offer/request skills
  - RSVP to events
  - Report incidents

---

## 🔄 Core Workflows

### 🛠️ Borrow/Lend Library
- **Post Item**: Resident adds an item → sets availability, pickup instructions.
- **Request Item**: Other resident sends request → owner approves → app schedules lending → push reminder sent before return.

### 💬 Skill Exchange & Timebank
- Residents post skills (e.g., “math tutor”, “carpenter”).
- Residents request services → tracked with **simple time credit (1hr = 1pt)**.
- Time credits logged in backend.

### 🧵 Community Feed & Messaging
- **Neighborhood Feed** for public posts: text, photos, short videos.
- **Group Forums**: Form subgroups (e.g., Plant Lovers).
- **Private Messaging**: Secure 1-on-1 chat (Firebase Firestore + FCM).

### 📅 Events & Polls
- Create public/private events with RSVP.
- Send reminders (via FCM).
- Create polls for group decisions (e.g., "Should we add CCTV in lobby?").

### 🚨 Safety Alerts
- Geo-fenced push notifications on incidents.
- Report suspicious activity, fire, break-ins.
- Store emergency contacts in-app.

---

## 🔗 API Endpoints (Backend)

```http
POST   /api/auth/signup         // Signup via invitation
POST   /api/auth/login          // Login (returns JWT)
GET    /api/users/me            // Get own profile
POST   /api/items               // Create item listing
GET    /api/items               // Browse items
POST   /api/items/:id/request   // Request an item
POST   /api/skills              // List a skill
POST   /api/events              // Create event
POST   /api/alerts              // Post safety alert
POST   /api/polls               // Create a poll
```

> Protected routes require JWT token in headers.

---

## 🔔 Firebase Cloud Messaging (FCM)

Integrated for:
- New item/listing requests
- Chat message alerts
- Event reminders
- Emergency alerts

Uses Firebase tokens stored in user profile during app login.

---

## ⚙️ Setup Instructions

### ✅ Backend

```bash
cd backend
npm install
cp .env.example .env
# Fill in MongoDB URI, JWT_SECRET, etc.
npm start
```

### ✅ Frontend (React Native)

```bash
cd frontend
npm install
# For Expo projects:
npx expo start
# OR for bare React Native CLI:
npx react-native run-android
```

### ✅ Firebase Setup
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a project.
3. Enable **Cloud Messaging** and **Firestore**.
4. Add Firebase config to frontend `firebase.js`
5. Upload FCM server key to backend `.env`

---

## 🧠 Admin Panel Features

- User approval / invitation code management
- Event creation
- Building documents upload
- Maintenance issue tracking
- View analytics:
  - Most lent items
  - Time credits exchanged
  - Active users

---

## 🚀 Deployment

- **Backend**: Host on Render / Railway / Heroku / VPS
- **Frontend**: Publish via Expo or build APK
- **DB**: MongoDB Atlas or self-hosted
- **Firebase**: Used only for messaging and Firestore chat

---

## 📈 Future Enhancements (Phase 2)

- AI-powered smart matching (for lending & skills)
- Environmental impact tracker (waste saved)
- Multilingual support
- AR-based local discovery (e.g., point to door for listing info)
- Blockchain-based verification (optional)

---

## ✅ Contribution Guidelines

- Follow the monorepo structure.
- Use PRs for all features.
- Format code using Prettier + ESLint.
- All backend routes must be protected with JWT middleware.
- Use Firebase functions only for push delivery (FCM only).

---

## 📄 License

MIT © Vaibhav Bhagwat & Team – 2025
