import { forwardRef } from 'react';

/**
 * ScrollTrack
 * -----------
 * A transparent DOM element purely responsible for creating scrollable
 * height. It has no visible content — the visuals all come from the fixed
 * canvas + overlay — but its scrollHeight is what useLenisScroll measures
 * to compute progress (0..1). Each <section> corresponds roughly to one
 * "chapter"/station in the camera path for readability, though the
 * mapping is continuous, not discrete.
 */
const ScrollTrack = forwardRef(function ScrollTrack(_, ref) {
  return (
    <div className="scroll-spacer" ref={ref}>
      <section aria-label="Entrance" />
      <section aria-label="The Monolith" />
      <section aria-label="Floating Wall" />
      <section aria-label="Feature Room" />
      <section aria-label="Closing" />
    </div>
  );
});

export default ScrollTrack;
