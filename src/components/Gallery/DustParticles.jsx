import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * DustParticles
 * -------------
 * Instanced points drifting almost imperceptibly through the gallery air,
 * catching the spotlight beams. Count is configurable so it can be scaled
 * down on lower-tier devices (see useDeviceTier).
 */
export default function DustParticles({ count = 300, length = 24 }) {
  const pointsRef = useRef();

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 0] = (Math.random() - 0.5) * 14;
      arr[i * 3 + 1] = Math.random() * 6;
      arr[i * 3 + 2] = -Math.random() * length + 6;
    }
    return arr;
  }, [count, length]);

  const speeds = useMemo(
    () => new Float32Array(count).map(() => 0.014 + Math.random() * 0.032),
    [count]
  );

  useFrame((state) => {
    if (!pointsRef.current) return;
    const posAttr = pointsRef.current.geometry.attributes.position;
    for (let i = 0; i < count; i++) {
      const y = posAttr.getY(i);
      const newY = y + speeds[i] * 0.016;
      posAttr.setY(i, newY > 6 ? 0 : newY);
      // Gentle horizontal drift using a sine offset per-particle
      const x = posAttr.getX(i);
      posAttr.setX(i, x + Math.sin(state.clock.elapsedTime * 0.1 + i) * 0.0006);
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.012}
        color="#f4ecd8"
        transparent
        opacity={0.5}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}
