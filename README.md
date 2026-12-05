# 🚀 StudZens - AI-Powered College Intelligence Platform

<p align="center">
  <img src="https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Firebase-ffca28?style=for-the-badge&logo=firebase" alt="Firebase" />
  <img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel" alt="Vercel" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License" />
</p>

<p align="center">
  <strong>🌐 Live Demo:</strong> <a href="https://studzens.vercel.app">studzens.vercel.app</a>
</p>

---

## 📋 Table of Contents

1. [About the Project](#about-the-project)
2. [Key Features](#key-features)
3. [Technology Stack](#technology-stack)
4. [System Architecture](#system-architecture)
5. [Getting Started](#getting-started)
6. [Deployment](#deployment)
7. [Project Structure](#project-structure)
8. [Security](#security)
9. [Contributing](#contributing)
10. [License](#license)

---

## 📖 About the Project

### 🎯 The Problem

Every year, **millions of Indian students** appear for entrance exams like **JEE Advanced, JEE Main, NEET, BITSAT, and UGEE**. After results are announced, they face a challenging question:

> *"Which colleges can I actually get into?"*

Manual spreadsheet analysis, guesswork, and unreliable guidance lead to:
- ❌ Missed admission windows
- ❌ Wrong college selections
- ❌ Poor budget utilization
- ❌ Anxiety and stress during crucial decision-making

### 💡 Our Solution

**StudZens** is an AI-powered college intelligence and recommendation platform that:

- 🔍 **Analyzes** entrance exam scores and eligibility criteria
- 📊 **Ranks** colleges based on match percentage (0-100 score)
- 🏆 **Categorizes** colleges as Dream, Target, or Safety choices
- 🗺️ **Visualizes** college density across Indian states via interactive maps
- 🤖 **Provides AI counseling** for personalized guidance

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| **🤖 AI College Matching** | Get personalized college recommendations based on exam scores, budget, location preferences, and target stream |
| **📈 Match Scoring System** | proprietary 0-100 scoring algorithm that ranks colleges by eligibility, budget fit, and stream alignment |
| **🏅 Dream/Target/Safety Classification** | Instant admission probability assessment for every college in your list |
| **🔎 Advanced College Search** | Real-time filtering by state, city, tier (TIER_1/TIER_2/TIER_3), ownership (Government/Private), and fee range |
| **⚖️ Side-by-Side Comparison** | Compare colleges on programmes, fees, placements,Cutoffs, and facilities |
| **📝 Exam Hub** | Comprehensive database of national and state entrance exams with deadlines, patterns, and difficulty levels |
| **🧭 Career Explorer** | Discover career paths, required exams, and connected colleges |
| **🗺️ Interactive Map** | MapLibre GL-powered visualization with state-wise college density |
| **📊 Personalized Dashboard** | Exam countdowns, match recommendations, readiness score, and daily priorities |
| **👨‍💼 Admin Portal** | Role-based admin dashboard for platform statistics and college management |
| **🔐 Secure Authentication** | Email/Password registration and Google OAuth via Firebase Authentication |

---

## 🛠️ Technology Stack

### 📊 Technology Stack Overview

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| **Frontend** | React | 19.x | UI Framework |
| | TypeScript | 5.x | Type Safety |
| | Vite | 8.x | Build Tool & Dev Server |
| | Tailwind CSS | 4.x | Styling Framework |
| | React Router | 7.x | Client-side Routing |
| | MapLibre GL | - | Interactive Maps |
| **Backend** | Firebase Auth | - | Authentication Service |
| | Firebase Firestore | - | NoSQL Database |
| | Firebase Cloud Functions | - | Serverless Functions (Optional) |
| **Deployment** | Vercel | - | Frontend Hosting |
| | Firebase Console | - | Backend Management |
| **Development** | npm | 10.x | Package Manager |
| | ESLint | - | Code Linting |

### 🔄 Frontend Technologies

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND STACK                        │
├─────────────────────────────────────────────────────────┤
│  🎨 UI Library:        React 19                         │
│  📝 Language:          TypeScript 5.x                   │
│  🎯 Build Tool:        Vite 8.x                         │
|  💄 Styling:           Tailwind CSS 4.x                 │
|  🛣️  Routing:           React Router v7                  │
|  🗺️  Maps:              MapLibre GL                      │
|  🔥 Firebase SDK:      @firebase/auth, @firebase/firestore│
|  📦 Package Manager:   npm 10.x                         │
│  ✅ Testing:           Vitest (optional)                │
│  🔍 Linting:           ESLint                           │
└─────────────────────────────────────────────────────────┘
```

### 🔐 Backend Technologies (Serverless)

```
┌─────────────────────────────────────────────────────────┐
│                   BACKEND STACK                          │
├─────────────────────────────────────────────────────────┤
│  🔑 Authentication:    Firebase Authentication          │
│     - Email/Password Login                              │
│     - Google OAuth 2.0                                  │
│     - Session Management                                │
│                                                          │
│  💾 Database:          Cloud Firestore (NoSQL)          │
│     - Real-time sync                                    │
│     - Offline support                                   │
│     - Security rules                                    │
│                                                          │
│  ⚡ Serverless:        Firebase Cloud Functions         │
│     - AI Counselor endpoint (optional)                 │
│     - Cron jobs (optional)                              │
│                                                          │
│  🎯 AI Integration:   Google Gemini API                 │
│     - AI Counseling service (optional)                 │
└─────────────────────────────────────────────────────────┘
```

### 🗄️ Database Schema (Cloud Firestore)

```
┌─────────────────────────────────────────────────────────┐
│                   DATABASE SCHEMA                       │
├─────────────────────────────────────────────────────────┤
│  📁 users/{uid}                                         │
│     - email: string                                     │
│     - name: string                                      │
│     - role: "STUDENT" | "ADMIN"                        │
│     - profile: { target_stream, target_year, city, state }│
│     - created_at: timestamp                             │
│                                                          │
│  📁 colleges/{collegeId}                                │
│     - name, short_name, city, state                     │
│     - ownership, tier, NIRF ranking                     │
│     - fees, programs[], placements                      │
│     - examsAccepted[], facilities[]                    │
│                                                          │
│  📁 exams/{examId}                                      │
│     - name, full_name, level                           │
│     - mode, duration, difficulty                       │
│                                                          │
│  📁 bookmarks/{bookmarkId}                              │
│     - user_id, college, category                       │
│     - created_at                                        │
│                                                          │
│  📁 reviews/{reviewId}                                  │
│     - user, user_name, college, rating, content        │
│     - created_at                                        │
└─────────────────────────────────────────────────────────┘
```

---

## 🏗️ System Architecture

```
                                    ┌─────────────────────┐
                                    │   USER BROWSER      │
                                    │  (React + Vite SPA) │
                                    └──────────┬──────────┘
                                               │
                         ┌──────────────────────┼──────────────────────┐
                         │                      │                      │
                         ▼                      ▼                      ▼
              ┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
              │   VERCEL CDN     │   │ FIREBASE AUTH    │   │ FIREBASE         │
              │   (Static Host)  │   │ (Authentication) │   │ FIRESTORE        │
              │                  │   │                  │   │ (Database)       │
              │ - index.html     │   │ - Email/Password │   │                  │
              │ - JS bundles     │   │ - Google OAuth   │   │ - users          │
              │ - CSS assets     │   │ - Session mgmt   │   │ - colleges       │
              │ - Images         │   │                  │   │ - exams          │
              └──────────────────┘   └──────────────────┘   │ - bookmarks      │
                                                             │ - reviews        │
                                                             └──────────────────┘
                                              │
                                              ▼
                               ┌──────────────────────────┐
                               │  FIREBASE CLOUD FUNCTIONS │
                               │  (Optional - AI Counselor) │
                               │                           │
                               │ - Gemini AI Integration   │
                               │ - Secure API Key Storage  │
                               └──────────────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

| Requirement | Version | Notes |
|-------------|---------|-------|
| Node.js | 22+ | Required for Firestore seed tooling; run `node -v` to check |
| npm | 10.x | Comes with Node.js |
| Firebase Account | - | Free tier sufficient |
| Git | - | For version control |

### Installation Steps

#### 1️⃣ Clone the Repository
```bash
git clone https://github.com/your-username/studzens.git
cd studzens
```

#### 2️⃣ Install Dependencies
```bash
npm install
```

#### 3️⃣ Configure Firebase

**Step A:** Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project (e.g., `studzens`)
3. Enable **Authentication** (Email/Password + Google)
4. Enable **Cloud Firestore** (Start in Production mode)

**Step B:** Register Web App
1. In Firebase Console → Project Settings → Add App → Web (</>)
2. Copy the `firebaseConfig` object

**Step C:** Create Environment Variables
Create `frontend/.env.local`:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

#### 4️⃣ Deploy Firestore Security Rules
Copy contents from `firebase/database/firestore.rules` to **Firebase Console → Firestore Database → Rules** and click **Publish**.

#### 5️⃣ Start Development Server
```bash
npm run dev
```
The application will be available at:
- **Frontend:** http://localhost:3000

---

## ☁️ Deployment

### Vercel Deployment (Frontend)

1. **Connect to Vercel:**
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Import your GitHub repository
   - Keep **Root Directory** at the repository root so Vercel uses the root `vercel.json` and npm workspace scripts

2. **Configure Environment Variables:**
   Add these in Vercel → Project Settings → Environment Variables:
   ```
   VITE_FIREBASE_API_KEY
   VITE_FIREBASE_AUTH_DOMAIN
   VITE_FIREBASE_PROJECT_ID
   VITE_FIREBASE_STORAGE_BUCKET
   VITE_FIREBASE_MESSAGING_SENDER_ID
   VITE_FIREBASE_APP_ID
   VITE_FIREBASE_MEASUREMENT_ID
   ```

3. **Authorize Domain:**
   Add your Vercel domain (e.g., `studzens.vercel.app`) to **Firebase Console → Authentication → Settings → Authorized Domains**

4. **Deploy:**
   Push to `main` branch - Vercel will automatically build and deploy.

---

## 📂 Project Structure

```
studzens/
├── .env                          # Environment variables (Firebase config)
├── .gitignore                    # Git ignore rules
├── package.json                  # Root package.json (workspaces)
├── README.md                     # This file
├── vercel.json                   # Vercel deployment config
├── firebase/
│   ├── backend/
│   │   ├── functions/             # Firebase Functions source
│   │   └── seed-firestore.js      # Firestore seed script
│   └── database/
│       └── firestore.rules        # Firestore security rules
│
└── frontend/                     # React + Vite application
    ├── .env.local                # Local environment variables
    ├── dist/                     # Production build output
    ├── index.html                # HTML entry point
    ├── package.json              # Frontend dependencies
    ├── public/                   # Static assets
    ├── src/                      # Source code
    │   ├── app/                  # App configuration & routing
    │   ├── components/           # Reusable React components
    │   │   ├── ai/               # AI Counselor widget
    │   │   ├── common/           # Error boundary, etc.
    │   │   └── layout/           # Page shell, navigation
    │   ├── contexts/             # React Context providers
    │   │   ├── AuthContext.tsx   # Firebase auth state
    │   │   ├── BookmarkContext.tsx
    │   │   ├── NotificationContext.tsx
    │   │   └── StudentProfileContext.tsx
    │   ├── features/             # Feature-based modules
    │   │   └── authentication/   # Login/Register pages
    │   ├── firebase.ts           # Firebase initialization
    │   ├── hooks/                # Custom React hooks
    │   ├── pages/                # Page components
    │   ├── services/             # API layer (Firestore)
    │   ├── styles/               # Global styles
    │   ├── types/                # TypeScript type definitions
    │   └── utils/                # Utility functions
    ├── tsconfig.json             # TypeScript configuration
    ├── vite.config.ts            # Vite configuration
    └── vercel.json               # Vercel SPA configuration
```

---

## 🔒 Security

### Firestore Security Rules

The application uses comprehensive security rules to protect user data:

- ✅ **Users** can read/update their own profiles only
- ✅ **Admins** can manage colleges, exams, and view statistics
- ✅ **Bookmarks** are scoped to the authenticated user
- ✅ **Reviews** are readable by all, writable by authenticated users
- ✅ **Colleges & Exams** are publicly readable, admin-writable only

### Best Practices Implemented

- 🔐 **Authentication:** Firebase Auth with secure session management
- 🔒 **Data Validation:** Input validation on all forms
- 🚫 **No Server-Side Secrets:** All sensitive operations handled by Firebase
- 🛡️ **CORS:** Properly configured for production domains
- 📝 **Environment Variables:** Sensitive data stored in `.env.local` (gitignored)

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add some amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** - see the LICENSE file for details.

---

## 🙏 Acknowledgments

- [Firebase](https://firebase.google.com) - Authentication & Database
- [Vercel](https://vercel.com) - Frontend Hosting
- [React](https://react.dev) - UI Framework
- [Tailwind CSS](https://tailwindcss.com) - Styling
- [MapLibre](https://maplibre.org) - Open-source maps

---

<p align="center">
  Made with ❤️ for Indian students
</p>