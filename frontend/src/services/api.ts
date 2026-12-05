/**
 * src/services/api.ts — Firestore & Firebase Auth API client for Studzens
 */

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from '../firebase';

function normalizeCollege(id: string, data: Record<string, any>): any {
  const tierValue = String(data.tier ?? '');
  const ownershipValue = String(data.ownership ?? '');
  const tierMatch = tierValue.match(/tier[_\s-]?([123])/i);

  return {
    ...data,
    id,
    shortName: data.shortName || data.short_name || data.name || '',
    nirfRank: data.nirfRank ?? data.nirf_rank ?? data.NIRF_rank ?? null,
    nirfYear: data.nirfYear ?? data.nirf_year ?? data.NIRF_year ?? null,
    annualFeeLpa: data.annualFeeLpa ?? data.annual_fee_lpa ?? null,
    avgPackageLpa: data.avgPackageLpa ?? data.avg_package_lpa ?? null,
    highestPackageLpa: data.highestPackageLpa ?? data.highest_package_lpa ?? null,
    primaryCategory: data.primaryCategory || data.primary_category || '',
    entranceExams: data.entranceExams || data.examsAccepted || data.exams_accepted || [],
    streams: data.streams || [],
    categories: data.categories || [],
    programs: data.programs || [],
    facilities: data.facilities || [],
    lat: data.lat ?? data.latitude ?? null,
    lng: data.lng ?? data.longitude ?? null,
    tier: tierMatch ? `Tier ${tierMatch[1]}` : tierValue,
    ownership: ownershipValue
      ? ownershipValue.toLowerCase() === 'government'
        ? 'Government'
        : ownershipValue.toLowerCase() === 'private'
          ? 'Private'
          : ownershipValue
      : '',
  };
}

function normalizeExam(id: string, data: Record<string, any>): any {
  const rawDates = data.importantDates || {};
  const difficulty = String(data.difficulty ?? '').toLowerCase();
  const rawDifficultyLevel = Number(data.difficultyLevel);
  const difficultyLevel = rawDifficultyLevel ||
    (difficulty === 'hard' ? 4 : difficulty === 'medium' ? 3 : difficulty === 'easy' ? 2 : null);
  const rawEligibility = data.eligibility;

  return {
    ...data,
    id,
    fullName: data.fullName || data.full_name || data.name || '',
    examDateNote: data.examDateNote || data.exam_date_note || '',
    datesTentative: data.datesTentative ?? data.dates_tentative ?? false,
    category: data.category || 'General',
    level: data.level || 'National',
    conductingBody: data.conductingBody || data.conducting_body || '',
    officialWebsite: data.officialWebsite || data.official_website || data.website || '',
    description: data.description || '',
    eligibility: Array.isArray(rawEligibility)
      ? rawEligibility
      : rawEligibility
        ? [String(rawEligibility)]
        : [],
    pattern: data.pattern || {
      mode: data.mode || '',
      durationMinutes: Number(data.durationMinutes ?? data.duration) || 0,
      totalMarks: Number(data.totalMarks ?? data.total_marks) || 0,
      totalQuestions: Number(data.totalQuestions ?? data.total_questions) || 0,
      sections: [],
    },
    markingScheme: data.markingScheme || {
      correct: 0,
      incorrect: 0,
      unanswered: 0,
    },
    syllabusOverview: data.syllabusOverview || data.syllabus_overview || '',
    importantDates: {
      registrationStart: rawDates.registrationStart || data.registration_start || 'Awaiting official update',
      registrationEnd: rawDates.registrationEnd || data.registration_deadline || data.application_deadline || 'Awaiting official update',
      admitCard: rawDates.admitCard || data.admit_card_date || 'Awaiting official update',
      examStart: rawDates.examStart || data.exam_date || 'Awaiting official update',
      examEnd: rawDates.examEnd || data.exam_end_date,
      resultExpected: rawDates.resultExpected || data.result_date || 'Awaiting official update',
      counselingStart: rawDates.counselingStart || data.counseling_start,
    },
    acceptedBy: data.acceptedBy || data.accepted_by || [],
    difficultyLevel: difficultyLevel === null
      ? null
      : Math.min(5, Math.max(1, difficultyLevel)),
  };
}

function requireCurrentUser() {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Authentication required. Please sign in.');
  }
  return user;
}

export const api = {
  // Auth / Current User Profile
  auth: {
    me: async () => {
      const user = requireCurrentUser();
      const snap = await getDoc(doc(db, 'users', user.uid));
      const data = snap.exists() ? snap.data() : {};
      return {
        id: user.uid,
        email: data.email || user.email || '',
        name: data.name || user.displayName || 'Student',
        role: data.role || 'STUDENT',
        profile: data.profile || {},
      };
    },

    updateProfile: async (data: any) => {
      const user = requireCurrentUser();
      const userRef = doc(db, 'users', user.uid);
      const snap = await getDoc(userRef);
      const existing = snap.exists() ? snap.data() : {};
      const updated = {
        ...existing,
        ...(data.name ? { name: data.name } : {}),
        ...(data.profile
          ? { profile: { ...(existing.profile || {}), ...data.profile } }
          : {}),
      };
      await setDoc(userRef, updated, { merge: true });
      return { id: user.uid, ...updated };
    },
  },

  studentProfile: {
    get: async () => {
      const user = requireCurrentUser();
      const snap = await getDoc(doc(db, 'users', user.uid));
      return snap.exists() ? snap.data().studentProfile ?? null : null;
    },

    save: async (profile: Record<string, unknown>) => {
      const user = requireCurrentUser();
      await setDoc(doc(db, 'users', user.uid), { studentProfile: profile }, { merge: true });
    },
  },

  // Colleges
  colleges: {
    list: async (params?: Record<string, string>) => {
      const snap = await getDocs(collection(db, 'colleges'));
      let results = snap.docs.map((d) => normalizeCollege(d.id, d.data()));

      if (params?.search) {
        const q = params.search.toLowerCase();
        results = results.filter(
          (c) =>
            c.name?.toLowerCase().includes(q) ||
            c.short_name?.toLowerCase().includes(q) ||
            c.city?.toLowerCase().includes(q) ||
            c.state?.toLowerCase().includes(q)
        );
      }
      if (params?.ownership) {
        const ownership = params.ownership.toLowerCase();
        results = results.filter((c) => c.ownership?.toLowerCase() === ownership);
      }
      if (params?.tier) {
        results = results.filter((c) => c.tier === params.tier);
      }
      if (params?.state) {
        const s = params.state.toLowerCase();
        results = results.filter((c) => c.state?.toLowerCase() === s);
      }
      if (params?.city) {
        const city = params.city.toLowerCase();
        results = results.filter((c) => c.city?.toLowerCase() === city);
      }
      if (params?.ordering) {
        const desc = params.ordering.startsWith('-');
        const field = desc ? params.ordering.slice(1) : params.ordering;
        const aliases: Record<string, string> = {
          annual_fee_lpa: 'annualFeeLpa',
          avg_package_lpa: 'avgPackageLpa',
          nirf_rank: 'nirfRank',
        };
        const normalizedField = aliases[field] || field;
        results.sort((a, b) => {
          const av = Number(a[normalizedField] ?? 0);
          const bv = Number(b[normalizedField] ?? 0);
          return desc ? bv - av : av - bv;
        });
      }

      return {
        count: results.length,
        next: null,
        previous: null,
        results,
      };
    },

    get: async (id: string) => {
      const snap = await getDoc(doc(db, 'colleges', id));
      if (!snap.exists()) {
        throw new Error('College not found');
      }
      return normalizeCollege(snap.id, snap.data());
    },

    create: async (data: any) => {
      requireCurrentUser();
      const docRef = await addDoc(collection(db, 'colleges'), {
        ...data,
        created_at: serverTimestamp(),
      });
      return normalizeCollege(docRef.id, data);
    },

    delete: async (id: string) => {
      requireCurrentUser();
      await deleteDoc(doc(db, 'colleges', id));
      return {};
    },

    stats: async () => {
      const [collegesSnap, examsSnap] = await Promise.all([
        getDocs(collection(db, 'colleges')),
        getDocs(collection(db, 'exams')),
      ]);
      const colleges = collegesSnap.docs.map((d) => d.data());
      const tier_distribution: Record<string, number> = {};
      let pkgSum = 0;
      let pkgCount = 0;

      for (const c of colleges) {
        if (c.tier) {
          tier_distribution[c.tier] = (tier_distribution[c.tier] || 0) + 1;
        }
        if (typeof c.avg_package_lpa === 'number') {
          pkgSum += c.avg_package_lpa;
          pkgCount++;
        }
      }

      return {
        total_colleges: colleges.length,
        avg_package_lpa: pkgCount > 0 ? Number((pkgSum / pkgCount).toFixed(2)) : 0,
        total_exams: examsSnap.size,
        tier_distribution,
      };
    },
  },

  // Admin
  admin: {
    stats: async () => {
      requireCurrentUser();
      const [usersSnap, collegesSnap, reviewsSnap, bookmarksSnap, examsSnap] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'colleges')),
        getDocs(collection(db, 'reviews')),
        getDocs(collection(db, 'bookmarks')),
        getDocs(collection(db, 'exams')),
      ]);

      let students = 0;
      let admins = 0;
      for (const u of usersSnap.docs) {
        const role = u.data().role;
        if (role === 'ADMIN' || role === 'admin') admins++;
        else students++;
      }

      const tier_counts: Record<string, number> = {};
      for (const c of collegesSnap.docs) {
        const tier = c.data().tier;
        if (tier) {
          tier_counts[tier] = (tier_counts[tier] || 0) + 1;
        }
      }

      return {
        total_users: usersSnap.size,
        students,
        admins,
        total_colleges: collegesSnap.size,
        tier_counts,
        total_reviews: reviewsSnap.size,
        total_bookmarks: bookmarksSnap.size,
        total_exams: examsSnap.size,
      };
    },
  },

  // Exams
  exams: {
    list: async () => {
      const snap = await getDocs(collection(db, 'exams'));
      const results = snap.docs.map((d) => normalizeExam(d.id, d.data()));
      return { count: results.length, results };
    },

    get: async (id: string) => {
      const snap = await getDoc(doc(db, 'exams', id));
      if (!snap.exists()) {
        throw new Error('Exam not found');
      }
      return normalizeExam(snap.id, snap.data());
    },
  },

  // Bookmarks
  bookmarks: {
    list: async () => {
      const user = requireCurrentUser();
      const q = query(collection(db, 'bookmarks'), where('user_id', '==', user.uid));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    add: async (collegeId: string, category: string = 'Target', notes?: string) => {
      const user = requireCurrentUser();
      const bookmarkId = `${user.uid}_${collegeId}`;
      const payload = {
        user_id: user.uid,
        college: collegeId,
        category,
        ...(notes !== undefined ? { notes } : {}),
        created_at: serverTimestamp(),
      };
      await setDoc(doc(db, 'bookmarks', bookmarkId), payload, { merge: true });
      return { id: bookmarkId, ...payload };
    },

    remove: async (id: string) => {
      requireCurrentUser();
      await deleteDoc(doc(db, 'bookmarks', id));
      return {};
    },
  },

  // Reviews
  reviews: {
    list: async (collegeId?: string) => {
      const ref = collection(db, 'reviews');
      const snap = collegeId
        ? await getDocs(query(ref, where('college', '==', collegeId)))
        : await getDocs(ref);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    create: async (collegeId: string, rating: number, content: string) => {
      const user = requireCurrentUser();
      const payload = {
        user: user.uid,
        user_name: user.displayName || 'Student',
        college: collegeId,
        rating,
        content,
        created_at: serverTimestamp(),
      };
      const docRef = await addDoc(collection(db, 'reviews'), payload);
      return { id: docRef.id, ...payload };
    },
  },

  // AI Counseling (Cloud Function or external endpoint if configured)
  ai: {
    counsel: async (message: string) => {
      const aiEndpoint = import.meta.env.VITE_AI_COUNSEL_URL;
      if (!aiEndpoint) {
        return {
          reply:
            'AI Counselor is not connected yet. Configure VITE_AI_COUNSEL_URL (Firebase Cloud Function) to enable live Gemini responses.',
          provider: 'Firebase Setup Needed',
        };
      }
      const res = await fetch(aiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });
      if (!res.ok) {
        throw new Error('Failed to get AI response');
      }
      return res.json() as Promise<{ reply: string; provider: string }>;
    },
  },
};

export { updateDoc };
