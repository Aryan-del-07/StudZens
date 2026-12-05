/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { UserProfile } from '../types/user';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

export type StudentProfile = Omit<UserProfile, 'id' | 'name' | 'email'> & {
  targetCareers: string[];
  trackedExams: string[];
  jeeMainTarget: number | null;
  neetTarget: number | null;
};

const defaultProfile: StudentProfile = {
  academicProfile: {},
  examScores: {},
  preferences: {
    preferredStates: [],
    preferredCities: [],
    goals: [],
    favoriteSubjects: [],
    careerInterests: []
  },
  savedColleges: [],
  pinnedExams: [],
  targetCareers: [],
  trackedExams: [],
  jeeMainTarget: null,
  neetTarget: null,
  customRoadmaps: [],
};

interface StudentProfileContextType {
  profile: StudentProfile;
  updateProfile: (updates: Partial<StudentProfile>) => void;
  trackExam: (examId: string) => void;
  untrackExam: (examId: string) => void;
  targetCareer: (careerId: string) => void;
  untargetCareer: (careerId: string) => void;
  saveRoadmap: (roadmap: NonNullable<StudentProfile['customRoadmaps']>[0]) => void;
  deleteRoadmap: (roadmapId: string) => void;
  syncError: string;
}

const StudentProfileContext = createContext<StudentProfileContextType | undefined>(undefined);

export function StudentProfileProvider({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const [profile, setProfile] = useState<StudentProfile>(defaultProfile);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [syncError, setSyncError] = useState('');

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      if (isLoading) return;
      if (!user) {
        setProfile(defaultProfile);
        setLoadedUserId(null);
        return;
      }

      setProfile(defaultProfile);
      setLoadedUserId(null);
      try {
        const remoteProfile = await api.studentProfile.get();
        if (!active) return;
        const storedProfile = localStorage.getItem(`studzens-profile-${user.id}`);
        const localProfile = storedProfile ? JSON.parse(storedProfile) as Partial<StudentProfile> : null;
        const savedProfile = (remoteProfile || localProfile || {}) as Partial<StudentProfile>;
        setProfile({
          ...defaultProfile,
          ...savedProfile,
          preferences: { ...defaultProfile.preferences, ...savedProfile.preferences },
          academicProfile: { ...defaultProfile.academicProfile, ...savedProfile.academicProfile },
          examScores: savedProfile.examScores || defaultProfile.examScores,
          trackedExams: savedProfile.trackedExams || defaultProfile.trackedExams,
          targetCareers: savedProfile.targetCareers || defaultProfile.targetCareers,
          customRoadmaps: savedProfile.customRoadmaps || defaultProfile.customRoadmaps,
        });
        setLoadedUserId(user.id);
        setSyncError('');
      } catch (error) {
        if (!active) return;
        setSyncError(error instanceof Error ? error.message : 'Could not load your profile.');
      }
    };

    void Promise.resolve().then(loadProfile);
    return () => { active = false; };
  }, [isLoading, user]);

  useEffect(() => {
    if (!user || loadedUserId !== user.id) return;
    const storageKey = `studzens-profile-${user.id}`;
    try {
      localStorage.setItem(storageKey, JSON.stringify(profile));
    } catch (error) {
      console.error('Could not save your local profile:', error);
    }

    const timeout = window.setTimeout(() => {
      api.studentProfile.save(profile)
        .then(() => setSyncError(''))
        .catch((error: unknown) => {
          setSyncError(error instanceof Error ? error.message : 'Could not sync your profile to Firebase.');
        });
    }, 400);
    return () => window.clearTimeout(timeout);
  }, [profile, user, loadedUserId]);

  const updateProfile = (updates: Partial<StudentProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  };

  const trackExam = (examId: string) => {
    setProfile(prev => ({
      ...prev,
      trackedExams: prev.trackedExams.includes(examId) ? prev.trackedExams : [...prev.trackedExams, examId]
    }));
  };

  const untrackExam = (examId: string) => {
    setProfile(prev => ({ ...prev, trackedExams: prev.trackedExams.filter(id => id !== examId) }));
  };

  const targetCareer = (careerId: string) => {
    setProfile(prev => ({
      ...prev,
      targetCareers: prev.targetCareers.includes(careerId) ? prev.targetCareers : [...prev.targetCareers, careerId]
    }));
  };

  const untargetCareer = (careerId: string) => {
    setProfile(prev => ({ ...prev, targetCareers: prev.targetCareers.filter(id => id !== careerId) }));
  };

  const saveRoadmap = (roadmap: NonNullable<StudentProfile['customRoadmaps']>[0]) => {
    setProfile(prev => ({ ...prev, customRoadmaps: [...(prev.customRoadmaps || []), roadmap] }));
  };

  const deleteRoadmap = (roadmapId: string) => {
    setProfile(prev => ({ ...prev, customRoadmaps: (prev.customRoadmaps || []).filter(r => r.id !== roadmapId) }));
  };

  return (
    <StudentProfileContext.Provider value={{ profile, updateProfile, trackExam, untrackExam, targetCareer, untargetCareer, saveRoadmap, deleteRoadmap, syncError }}>
      {children}
    </StudentProfileContext.Provider>
  );
}

export function useStudentProfile() {
  const context = useContext(StudentProfileContext);
  if (context === undefined) {
    throw new Error('useStudentProfile must be used within a StudentProfileProvider');
  }
  return context;
}
