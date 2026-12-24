import { createContext, useContext } from 'react';
import type { MotionResolution, StoredMotionPreference } from './tokens';

export interface MotionContextValue extends MotionResolution {
  storedPreference: StoredMotionPreference;
  toggleMotionPaused: () => void;
  setStoredPreference: (preference: StoredMotionPreference) => void;
  /** Session-scoped guard ensuring the homepage entrance plays at most once per page load. */
  hasHeroTracePlayed: () => boolean;
  consumeHeroTrace: () => void;
  /** Records and reads the shared performance.now() timestamp so WebGL joins or skips cleanly. */
  recordHeroEntranceStart: () => number;
  getHeroEntranceStart: () => number | null;
  /** Session-scoped one-shot scroll reveal registry persisting across SPA route returns. */
  hasSectionRevealed: (sectionId: string) => boolean;
  markSectionRevealed: (sectionId: string) => void;
}

const defaultValue: MotionContextValue = {
  isReducedByOs: false,
  isPausedByUser: false,
  isTabHidden: false,
  mode: 'active',
  canAnimate: true,
  prefersStaticFallback: false,
  storedPreference: 'auto',
  toggleMotionPaused: () => undefined,
  setStoredPreference: () => undefined,
  hasHeroTracePlayed: () => false,
  consumeHeroTrace: () => undefined,
  recordHeroEntranceStart: () => 0,
  getHeroEntranceStart: () => null,
  hasSectionRevealed: () => false,
  markSectionRevealed: () => undefined,
};

export const MotionContext = createContext<MotionContextValue>(defaultValue);

export function useMotionPreference(): MotionContextValue {
  return useContext(MotionContext);
}
