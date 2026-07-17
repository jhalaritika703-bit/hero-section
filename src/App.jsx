import { useRef, useState } from 'react';
import Experience from './components/Gallery/Experience';
import HeroOverlay from './components/UI/HeroOverlay';
import ScrollTrack from './components/UI/ScrollTrack';
import LoadingScreen from './components/UI/LoadingScreen';
import GrainOverlay from './components/UI/GrainOverlay';
import CustomCursor from './components/UI/CustomCursor';
import { useLenisScroll } from './hooks/useLenisScroll';

/**
 * App
 * ---
 * Composition root. Structure:
 *  - <canvas-stage>   fixed, full-viewport R3F canvas (the 3D gallery)
 *  - <hero-overlay>   fixed DOM UI layered on top (nav, copy, chapter index)
 *  - <grain-overlay>  fixed film-grain texture, topmost visual layer
 *  - <custom-cursor>  fixed gold ring cursor (fine-pointer devices only)
 *  - <ScrollTrack>    invisible tall DOM element that creates real scroll
 *                      height, measured by Lenis to drive camera progress
 *
 * This "fixed canvas + scroll spacer" pattern is a common, non-proprietary
 * technique for scroll-driven WebGL storytelling — our implementation of
 * the camera/scene/timeline itself is original.
 */
export default function App() {
  const scrollTrackRef = useRef(null);
  const [ready, setReady] = useState(false);

  // Drives Lenis + writes progress into the global scroll store.
  useLenisScroll(scrollTrackRef);

  return (
    <>
      <LoadingScreen onComplete={() => setReady(true)} />

      <div className="canvas-stage" aria-hidden style={{ visibility: ready ? 'visible' : 'hidden' }}>
        <Experience />
      </div>

      <HeroOverlay />
      <GrainOverlay />
      <CustomCursor />

      <ScrollTrack ref={scrollTrackRef} />
    </>
  );
}
