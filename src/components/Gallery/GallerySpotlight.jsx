import { useRef } from 'react';
import { SpotLight } from '@react-three/drei';

/**
 * GallerySpotlight
 * -----------------
 * Wraps drei's SpotLight with defaults tuned for calm, warm gallery
 * accent lighting. Deliberately static — the design brief for this pass
 * is restraint: the only things allowed to move are dust, light shafts,
 * the sculpture's turntable, the camera, and scroll-driven artwork
 * reveal. A "breathing" light, however subtle, reads as animation for
 * animation's sake and works against that calm.
 */
export default function GallerySpotlight({
  position = [0, 3.6, 0],
  target = [0, 1.4, 0],
  intensity = 7,
  color = '#fff1da',
  angle = 0.45,
  penumbra = 0.85,
}) {
  const lightRef = useRef();

  return (
    <SpotLight
      ref={lightRef}
      position={position}
      target-position={target}
      angle={angle}
      penumbra={penumbra}
      intensity={intensity}
      color={color}
      distance={10}
      castShadow
      shadow-mapSize={[512, 512]}
      shadow-bias={-0.0005}
      attenuation={6}
      anglePower={5}
    />
  );
}
