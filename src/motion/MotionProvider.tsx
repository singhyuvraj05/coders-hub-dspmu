import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { MotionContext, type MotionContextValue } from './motionContext';
import {
  readStoredMotionPreference,
  resolveMotionState,
  writeStoredMotionPreference,
  type StoredMotionPreference,
} from './tokens';

function getInitialOsReduced(): boolean {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getInitialTabHidden(): boolean {
  if (typeof document === 'undefined') return false;
  return document.visibilityState === 'hidden';
}

interface MotionProviderProps {
  children: ReactNode;
}

export function MotionProvider({ children }: MotionProviderProps) {
  const [isReducedByOs, setIsReducedByOs] = useState<boolean>(getInitialOsReduced);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(getInitialTabHidden);
  const [storedPreference, setStoredPreferenceState] =
    useState<StoredMotionPreference>(() => readStoredMotionPreference());

  // Persists across SPA navigations and Strict Mode double-effects without triggering re-renders.
  const heroTraceConsumedRef = useRef(false);
  const heroEntranceStartRef = useRef<number | null>(null);
  const revealedSectionsRef = useRef<Set<string>>(new Set());

  // Live OS reduced-motion preference listener
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setIsReducedByOs(mql.matches);
    handleChange();
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  // Background tab visibility suspension listener
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibility = () => {
      setIsTabHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const resolution = useMemo(
    () =>
      resolveMotionState({
        isReducedByOs,
        storedPreference,
        isTabHidden,
      }),
    [isReducedByOs, storedPreference, isTabHidden]
  );

  // Sync effective motion state to <html> so CSS animations and scroll-behavior stay coordinated.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.motionState = resolution.mode;
    document.documentElement.dataset.tabHidden = resolution.isTabHidden
      ? 'true'
      : 'false';
  }, [resolution.mode, resolution.isTabHidden]);

  const setStoredPreference = useCallback(
    (preference: StoredMotionPreference) => {
      setStoredPreferenceState(preference);
      writeStoredMotionPreference(preference);
    },
    []
  );

  const toggleMotionPaused = useCallback(() => {
    if (isReducedByOs) return;
    setStoredPreferenceState((prev) => {
      const next: StoredMotionPreference =
        prev === 'paused' ? 'auto' : 'paused';
      writeStoredMotionPreference(next);
      return next;
    });
  }, [isReducedByOs]);

  const hasHeroTracePlayed = useCallback(
    () => heroTraceConsumedRef.current,
    []
  );

  const consumeHeroTrace = useCallback(() => {
    heroTraceConsumedRef.current = true;
  }, []);

  const recordHeroEntranceStart = useCallback(() => {
    if (heroEntranceStartRef.current === null) {
      heroEntranceStartRef.current =
        typeof performance !== 'undefined' ? performance.now() : Date.now();
    }
    return heroEntranceStartRef.current;
  }, []);

  const getHeroEntranceStart = useCallback(
    () => heroEntranceStartRef.current,
    []
  );

  const hasSectionRevealed = useCallback(
    (sectionId: string) => revealedSectionsRef.current.has(sectionId),
    []
  );

  const markSectionRevealed = useCallback((sectionId: string) => {
    revealedSectionsRef.current.add(sectionId);
  }, []);

  const value = useMemo<MotionContextValue>(
    () => ({
      ...resolution,
      storedPreference,
      toggleMotionPaused,
      setStoredPreference,
      hasHeroTracePlayed,
      consumeHeroTrace,
      recordHeroEntranceStart,
      getHeroEntranceStart,
      hasSectionRevealed,
      markSectionRevealed,
    }),
    [
      resolution,
      storedPreference,
      toggleMotionPaused,
      setStoredPreference,
      hasHeroTracePlayed,
      consumeHeroTrace,
      recordHeroEntranceStart,
      getHeroEntranceStart,
      hasSectionRevealed,
      markSectionRevealed,
    ]
  );

  return (
    <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
  );
}
