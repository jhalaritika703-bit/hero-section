import { create } from 'zustand';

/**
 * scrollStore
 * -----------
 * Single source of truth for scroll progress (0 → 1) across the whole
 * experience. Both the DOM overlay (chapter index, copy fades) and the
 * R3F canvas (camera rig, artwork parallax) read from this store instead
 * of listening to native scroll events directly — this keeps everything
 * perfectly in sync and avoids duplicate scroll listeners fighting Lenis.
 */
export const useScrollStore = create((set) => ({
  progress: 0, // raw 0..1 across the whole scrollable track
  velocity: 0, // signed scroll velocity, useful for subtle motion-blur style effects
  activeChapter: 0,
  setProgress: (progress, velocity = 0) => set({ progress, velocity }),
  setActiveChapter: (activeChapter) => set({ activeChapter }),
}));
