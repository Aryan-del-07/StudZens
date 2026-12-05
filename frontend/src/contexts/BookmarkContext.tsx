/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

export type FitType = 'Dream' | 'Target' | 'Safe' | 'Uncategorized';

export interface SavedCollege {
  collegeId: string;
  fit: FitType;
  notes?: string;
  savedAt: string;
}

interface BookmarkContextType {
  savedColleges: SavedCollege[];
  syncError: string;
  saveCollege: (collegeId: string, fit?: FitType) => void;
  removeCollege: (collegeId: string) => void;
  updateFit: (collegeId: string, fit: FitType) => void;
  updateNotes: (collegeId: string, notes: string) => void;
  isSaved: (collegeId: string) => boolean;
}

const BookmarkContext = createContext<BookmarkContextType | undefined>(undefined);
const STORAGE_PREFIX = 'studzens-bookmarks-';
const CATEGORY_BY_FIT: Record<FitType, string> = {
  Dream: 'Dream',
  Target: 'Target',
  Safe: 'Safety',
  Uncategorized: 'Target',
};
const FIT_BY_CATEGORY: Record<string, FitType> = {
  Dream: 'Dream',
  Target: 'Target',
  Safety: 'Safe',
  Safe: 'Safe',
};

function readLocalBookmarks(key: string): SavedCollege[] {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) as SavedCollege[] : [];
  } catch (error) {
    console.warn('Could not read locally saved colleges:', error);
    return [];
  }
}

function mapRemoteBookmark(bookmark: Record<string, any>): SavedCollege {
  const timestamp = bookmark.created_at;
  const savedAt = timestamp?.toDate instanceof Function
    ? timestamp.toDate().toISOString()
    : new Date().toISOString();
  return {
    collegeId: String(bookmark.college),
    fit: FIT_BY_CATEGORY[bookmark.category] || 'Uncategorized',
    notes: typeof bookmark.notes === 'string' ? bookmark.notes : undefined,
    savedAt,
  };
}

export function BookmarkProvider({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const [savedColleges, setSavedColleges] = useState<SavedCollege[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [syncError, setSyncError] = useState('');
  const storageKey = `${STORAGE_PREFIX}${user?.id || 'guest'}`;

  useEffect(() => {
    let active = true;
    const loadBookmarks = async () => {
      if (isLoading) return;
      if (!user) {
        setSavedColleges(readLocalBookmarks(`${STORAGE_PREFIX}guest`));
        setLoadedUserId(null);
        setSyncError('');
        return;
      }

      setSavedColleges([]);
      setLoadedUserId(null);
      try {
        const remote = await api.bookmarks.list();
        if (!active) return;
        const remoteBookmarks = remote.map(bookmark => mapRemoteBookmark(bookmark as Record<string, any>));
        setSavedColleges(remoteBookmarks);
        setLoadedUserId(user.id);
        setSyncError('');
      } catch (error) {
        if (!active) return;
        setSavedColleges(readLocalBookmarks(`${STORAGE_PREFIX}${user.id}`));
        setSyncError(error instanceof Error ? error.message : 'Could not load saved colleges.');
      }
    };

    void Promise.resolve().then(loadBookmarks);
    return () => { active = false; };
  }, [isLoading, user]);

  useEffect(() => {
    if (user && loadedUserId !== user.id) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(savedColleges));
    } catch (error) {
      console.error('Could not save your bookmarks locally:', error);
    }
  }, [savedColleges, storageKey, user, loadedUserId]);

  const saveCollege = (collegeId: string, fit: FitType = 'Uncategorized') => {
    setSavedColleges(previous => {
      if (previous.some(college => college.collegeId === collegeId)) return previous;
      return [...previous, { collegeId, fit, savedAt: new Date().toISOString() }];
    });

    if (user) {
      api.bookmarks.add(collegeId, CATEGORY_BY_FIT[fit])
        .then(() => setSyncError(''))
        .catch((error: unknown) => setSyncError(error instanceof Error ? error.message : 'Could not save this college.'));
    }
  };

  const removeCollege = (collegeId: string) => {
    setSavedColleges(previous => previous.filter(college => college.collegeId !== collegeId));
    if (user) {
      api.bookmarks.remove(`${user.id}_${collegeId}`)
        .then(() => setSyncError(''))
        .catch((error: unknown) => setSyncError(error instanceof Error ? error.message : 'Could not remove this college.'));
    }
  };

  const updateFit = (collegeId: string, fit: FitType) => {
    setSavedColleges(previous => previous.map(college =>
      college.collegeId === collegeId ? { ...college, fit } : college
    ));
    if (user) {
      const current = savedColleges.find(college => college.collegeId === collegeId);
      api.bookmarks.add(collegeId, CATEGORY_BY_FIT[fit], current?.notes)
        .then(() => setSyncError(''))
        .catch((error: unknown) => setSyncError(error instanceof Error ? error.message : 'Could not update this college.'));
    }
  };

  const updateNotes = (collegeId: string, notes: string) => {
    setSavedColleges(previous => previous.map(college =>
      college.collegeId === collegeId ? { ...college, notes } : college
    ));
    if (user) {
      const current = savedColleges.find(college => college.collegeId === collegeId);
      api.bookmarks.add(collegeId, CATEGORY_BY_FIT[current?.fit || 'Uncategorized'], notes)
        .then(() => setSyncError(''))
        .catch((error: unknown) => setSyncError(error instanceof Error ? error.message : 'Could not update this college.'));
    }
  };

  const isSaved = (collegeId: string) => savedColleges.some(college => college.collegeId === collegeId);

  return (
    <BookmarkContext.Provider value={{ savedColleges, syncError, saveCollege, removeCollege, updateFit, updateNotes, isSaved }}>
      {children}
    </BookmarkContext.Provider>
  );
}

export function useBookmarks() {
  const context = useContext(BookmarkContext);
  if (context === undefined) {
    throw new Error('useBookmarks must be used within a BookmarkProvider');
  }
  return context;
}
