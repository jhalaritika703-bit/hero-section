import { useEffect } from 'react';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';

/**
 * LightingRig
 * -----------
 * Base illumination for the hall, redesigned around a single idea: soft,
 * mostly-neutral museum daylight from above, with warm gallery spotlights
 * (added per-piece in GalleryScene) doing the accent work. Nothing here
 * is saturated or colorful — restraint is the point.
 */
export default function LightingRig({ length = 30 }) {
  // RectAreaLight requires its LTC uniforms initialized once before use.
  useEffect(() => {
    RectAreaLightUniformsLib.init();
  }, []);

  return (
    <>
      {/* Soft, directionless image-based fill — a neutral warehouse
          preset reads as calm daylight rather than a colorful studio. */}
      <Environment preset="warehouse" environmentIntensity={0.22} />

      {/* Wide, low-intensity overhead skylight — the primary light source
          in the space, matching the recessed skylight strip in
          GalleryHall. Soft white, not warm, so it reads as daylight. */}
      <rectAreaLight
        position={[0, 6.3, -length / 2 + 6]}
        rotation={[Math.PI / 2, 0, 0]}
        width={2.2}
        height={length - 3}
        intensity={2.4}
        color="#fbf6ec"
      />

      {/* Faint warm hemisphere bounce: floor and ceiling never go fully
          black, mimicking indirect light bouncing off stone and concrete. */}
      <hemisphereLight args={['#f3ede0', '#26241f', 0.32]} />

      {/* Minimal ambient lift to keep shadows readable, never flat */}
      <ambientLight intensity={0.08} color="#f7f1e4" />
    </>
  );
}
