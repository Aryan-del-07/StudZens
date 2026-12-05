# 🌱 StudZens - Firestore Seeding Guide

This guide will help you populate your Firestore database with college and exam data.

> **Before running the seed:** the current sample data still includes NITs and stale exam dates. Use a separate development Firebase project, and update/verify `seed-firestore.js` before seeding. Do not treat this sample dataset as production-ready.

---

## 📋 Prerequisites

Before seeding, make sure you have:
- ✅ Firebase project created
- ✅ Cloud Firestore enabled
- ✅ Node.js 22+ installed
- ✅ npm installed

---

## 🚀 Quick Start (3 Steps)

### Step 1: Install Dependencies
```bash
cd c:\PROJECTS\PROJECT11
npm install
```

### Step 2: Get Firebase Service Account

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project (studzen-79d0a)
3. Click **⚙️ Settings** → **Service Accounts** tab
4. Click **Generate New Private Key** button
5. A `serviceAccountKey.json` file will download
6. Move it to the project root: `c:\PROJECTS\PROJECT11\serviceAccountKey.json`

**Important:** Keep this file secure! Never commit it to Git.

### Step 3: Run the Seeding Script

```bash
node seed-firestore.js
```

You should see output like:
```
🌱 Starting Firestore seeding...

📚 Adding colleges...
  ✅ IIT Bombay
  ✅ IIT Delhi
  ✅ IIT Madras
  ... (more colleges)
✅ 10 colleges added

📝 Adding exams...
  ✅ JEE Advanced
  ✅ JEE Main
  ... (more exams)
✅ 6 exams added

🎉 Firestore seeding completed successfully!
```

---

## 📊 What Gets Seeded?

### Colleges (10 colleges)

| College | Tier | City | Fee/Year | Avg Package |
|---------|------|------|----------|-------------|
| IIT Bombay | TIER_1 | Mumbai | 2.3L | 23.5L |
| IIT Delhi | TIER_1 | Delhi | 2.3L | 22.8L |
| IIT Madras | TIER_1 | Chennai | 2.3L | 21.5L |
| IIT Kanpur | TIER_1 | Kanpur | 2.3L | 20.8L |
| NIT Trichy | TIER_1 | Tirupati | 1.6L | 14.5L |
| NIT Bangalore | TIER_1 | Surathkal | 1.6L | 14.2L |
| BITS Pilani | TIER_2 | Pilani | 7.5L | 16.5L |
| VIT Vellore | TIER_2 | Vellore | 4.5L | 12.5L |
| Manipal | TIER_2 | Manipal | 4.2L | 11.8L |
| JUIT | TIER_3 | Solan | 3.8L | 9.2L |

### Exams (6 exams)

- JEE Advanced (National, Hard)
- JEE Main (National, Medium)
- BITSAT (National, Hard)
- VITEEE (National, Medium)
- NEET (National, Hard)
- GATE (National, Hard)

---

## ✅ Verification

After seeding, verify the data in Firebase Console:

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select project → **Firestore Database** → **Data** tab
3. You should see two new collections:
   - 📁 `colleges` (10 documents)
   - 📁 `exams` (6 documents)

---

## 🧹 Cleanup

### To Delete All Data and Reseed

If you want to start fresh:

```bash
# Option 1: Delete via Firebase Console
# Firestore Database → Select all in colleges collection → Delete

# Option 2: Run seed script again
# It will overwrite existing data with same IDs
node seed-firestore.js
```

### To Keep serviceAccountKey.json Secure

Add to `.gitignore`:
```
serviceAccountKey.json
```

Verify it's in `.gitignore`:
```bash
cat .gitignore | grep serviceAccountKey
```

---

## 🔧 Customization

### Add More Colleges

Edit `seed-firestore.js` and add to `collegesData`:

```javascript
{
  id: 'custom-college',
  name: 'Your College Name',
  short_name: 'YCN',
  city: 'City',
  state: 'State',
  tier: 'TIER_1', // TIER_1, TIER_2, TIER_3
  ownership: 'Government', // Government, Private
  NIRF_rank: 50,
  annual_fee_lpa: 2.5,
  avg_package_lpa: 12.5,
  // ... other fields
}
```

Then run:
```bash
node seed-firestore.js
```

### Add More Exams

Similarly, add to `examsData` array:

```javascript
{
  id: 'your-exam',
  name: 'Your Exam Name',
  full_name: 'Full Name',
  level: 'National', // National, State
  mode: 'Online', // Online, Offline
  difficulty: 'Hard', // Easy, Medium, Hard
  // ... other fields
}
```

---

## ❌ Troubleshooting

### Error: "serviceAccountKey.json not found"

**Solution:**
1. Download the file from Firebase Console (see Step 2 above)
2. Place it in project root: `c:\PROJECTS\PROJECT11\serviceAccountKey.json`
3. Run script again

### Error: "Firebase admin not initialized"

**Solution:**
```bash
npm install firebase-admin dotenv
```

### Error: "Permission denied"

**Solution:**
1. Check Firestore Security Rules are published
2. Verify service account has permissions
3. Try re-generating service account in Firebase

### Script seems stuck

**Solution:**
- Check internet connection
- Verify Firebase project is accessible
- Check Cloud Firestore is enabled in Firebase Console

---

## 📝 Next Steps

After seeding:

1. ✅ Login to your app: https://studzens.vercel.app
2. ✅ Search for colleges
3. ✅ Bookmark colleges
4. ✅ Create reviews
5. ✅ Test all features

---

## 🎓 Data Schema Reference

### Colleges Collection
```
colleges/{collegeId}
  ├── name: string
  ├── short_name: string
  ├── city: string
  ├── state: string
  ├── tier: string (TIER_1|TIER_2|TIER_3)
  ├── ownership: string (Government|Private)
  ├── NIRF_rank: number
  ├── annual_fee_lpa: number (fees in Lakh per year)
  ├── avg_package_lpa: number (average package in Lakh)
  ├── median_package_lpa: number
  ├── highest_package_lpa: number
  ├── placement_rate: number (percentage)
  ├── programs: array (B.Tech, M.Tech, etc.)
  ├── placements: object
  │   ├── total_offers: number
  │   ├── unique_companies: number
  │   └── top_recruiters: array
  ├── facilities: array
  ├── examsAccepted: array (exam IDs)
  ├── website: string (URL)
  ├── contact: string (phone)
  └── created_at: timestamp
```

### Exams Collection
```
exams/{examId}
  ├── name: string
  ├── full_name: string
  ├── level: string (National|State)
  ├── mode: string (Online|Offline)
  ├── duration: number (minutes)
  ├── difficulty: string (Easy|Medium|Hard)
  ├── total_seats: number or string
  ├── cutoff: string
  ├── exam_date: string (YYYY-MM-DD)
  ├── application_deadline: string
  ├── eligibility: string
  ├── website: string (URL)
  └── created_at: timestamp
```

---

## 🆘 Need Help?

If you encounter issues:

1. Check error message carefully
2. Verify all prerequisites are met
3. Check Firebase Console → Firestore → Rules (should be published)
4. Verify serviceAccountKey.json is in correct location
5. Try re-running the script

---

**Made with ❤️ for StudZens** 🚀
