# StudZens

An AI-powered college intelligence and recommendation platform for Indian students. Enter your entrance exam scores, get colleges ranked by how well they match — no spreadsheets, no guessing.

**[Live Web App](https://studzens.vercel.app)** · **[Firestore Rules](./firestore.rules)**

---

## 🎯 The Problem

Every year, millions of Indian students take entrance exams like JEE Advanced, JEE Main, NEET, BITSAT, and UGEE. After results come out, they face a stressful question: *which colleges can I actually get into?*

StudZens eliminates manual spreadsheet cross-referencing by matching students with colleges using entrance exam scores, budget, location preferences, and target stream.

---

## ✨ Features

| Feature | Description |
|---|---|
| **Match Scoring** | Ranks colleges 0–100 based on eligibility, budget fit, and stream alignment |
| **Dream / Target / Safety** | Instant admission fit classification for every college |
| **College Search & Filter** | Real-time filtering by state, city, tier (`TIER_1`, `TIER_2`, `TIER_3`), ownership, and fee |
| **Side-by-Side Compare** | Compare colleges on programmes, fees, placements, and facilities |
| **Exam Hub** | National and state entrance exams with deadlines, patterns, and levels |
| **Career Explorer** | Discover career paths, required exams, and connected colleges |
| **Interactive Map** | MapLibre GL map with state-wise college density |
| **Personalized Dashboard** | Exam countdowns, match recommendations, readiness score, and daily priorities |
| **Admin Portal** | Role-based `/admin-dashboard` for platform stats and college management |
| **Firebase Authentication** | Email/Password sign-up/login and Google OAuth via Firebase Auth |

---

## 🏗️ Architecture

StudZens runs as a serverless **React + Firebase** application:

```text
Browser  ──HTTPS──▶  React 19 + Vite 8 SPA (Vercel)
Browser  ──SDK────▶  Firebase Authentication (Email/Password + Google)
Browser  ──SDK────▶  Cloud Firestore (users, colleges, exams, bookmarks, reviews)
```

* `frontend/` — React 19, TypeScript, Tailwind CSS v4, Vite 8, React Router v7, MapLibre GL, Firebase Web SDK
* `firestore.rules` — Cloud Firestore security rules for user-scoped data and admin-only college/exam writes
* `backend/` — Legacy Django + DRF backend (retained for reference/migration)

---

## ⚡ Running Locally

### Prerequisites
* **Node.js 18+** (`node -v`)
* **Firebase Project** with **Authentication** (Email/Password + Google) and **Cloud Firestore** enabled

### Setup & Run
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure Firebase environment variables:**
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
3. **Publish Firestore Rules:**
   Copy `firestore.rules` into **Firebase Console → Firestore Database → Rules** and click **Publish**.
4. **Start the frontend dev server:**
   ```bash
   npm run dev --workspace=@studzens/frontend
   ```
   The app will run at `http://localhost:3000` (or `5173`).

---

## ☁️ Deploying to Vercel

1. Set the Vercel project **Root Directory** to `frontend`.
2. Add all `VITE_FIREBASE_*` variables in **Vercel → Project Settings → Environment Variables**.
3. Add your Vercel domain (e.g., `studzens.vercel.app`) to **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works in production.
4. Push to `main` — Vercel automatically builds and deploys `frontend/`.

---

## 📄 License

MIT — use it freely, just give credit.
