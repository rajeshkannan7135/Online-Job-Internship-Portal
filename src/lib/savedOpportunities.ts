import { useCallback, useEffect, useState } from 'react';

const SAVED_KEY = 'cc_saved_opportunities_v1';

export interface SavedState {
  jobs: string[];
  internships: string[];
}

function readSaved(): SavedState {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return { jobs: [], internships: [] };
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    return {
      jobs: Array.isArray(parsed.jobs) ? parsed.jobs.filter((x) => typeof x === 'string') : [],
      internships: Array.isArray(parsed.internships)
        ? parsed.internships.filter((x) => typeof x === 'string')
        : [],
    };
  } catch {
    return { jobs: [], internships: [] };
  }
}

function writeSaved(next: SavedState): void {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('cc-saved-updated', { detail: next }));
  } catch {
    // Ignore storage quota errors
  }
}

export function useSavedOpportunities() {
  const [saved, setSaved] = useState<SavedState>(() => readSaved());

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<SavedState>;
      if (custom.detail) setSaved(custom.detail);
      else setSaved(readSaved());
    };
    window.addEventListener('cc-saved-updated', handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener('cc-saved-updated', handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  const isSaved = useCallback(
    (type: 'job' | 'internship', id: string) => {
      return type === 'job' ? saved.jobs.includes(id) : saved.internships.includes(id);
    },
    [saved]
  );

  const toggleSaved = useCallback((type: 'job' | 'internship', id: string) => {
    const current = readSaved();
    const key = type === 'job' ? 'jobs' : 'internships';
    const exists = current[key].includes(id);
    const nextList = exists ? current[key].filter((x) => x !== id) : [id, ...current[key]];
    const next: SavedState = { ...current, [key]: nextList };
    setSaved(next);
    writeSaved(next);
  }, []);

  return {
    savedJobs: saved.jobs,
    savedInternships: saved.internships,
    totalSaved: saved.jobs.length + saved.internships.length,
    isSaved,
    toggleSaved,
  };
}
