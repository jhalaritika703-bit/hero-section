import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';

/**
 * Sculpture — "Monolith"
 * -----------------------
 * The single centerpiece installation for the gallery. Deliberately not
 * an abstract toy-like shape: a tall, precision-cut dark stone monolith
 * on a low travertine plinth, with a single inlaid bronze reveal marking
 * where the block was "cut" — the kind of restrained, machined gesture
 * you'd see in a Cartier or Bvlgari flagship rather than a Three.js demo.
 *
 * Rotation is intentionally almost imperceptible — a real installation
 * turntable moves slowly enough that a visitor notices the piece has
 * turned only if they look away and back, never mid-glance.
 */
export default function Sculpture({
  position = [0, 0, 0],
  scale = 1,
  color = '#232120',
  rotationSpeed = 0.006,
}) {
  const turntableRef = useRef();

  useFrame((_, delta) => {
    if (turntableRef.current) {
      turntableRef.current.rotation.y += rotationSpeed * delta;
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* Low travertine plinth — wide and quiet, so it reads as
          architecture the monolith sits within rather than a "base". */}
      <RoundedBox args={[1.6, 0.22, 1.6]} radius={0.02} smoothness={2} position={[0, 0.11, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#e6dccb" roughness={0.6} metalness={0.02} />
      </RoundedBox>

      {/* The monolith itself, on a slow turntable */}
      <group ref={turntableRef} position={[0, 0.22, 0]}>
        <RoundedBox
          args={[0.62, 2.2, 0.4]}
          radius={0.012}
          smoothness={3}
          position={[0, 1.1, 0]}
          castShadow
        >
          <meshStandardMaterial color={color} roughness={0.38} metalness={0.18} />
        </RoundedBox>

        {/* A single precise bronze inlay reveal — the "cut" — two thirds
            of the way up the block. This is the one detail allowed to
            catch the eye; everything else about the piece is restrained. */}
        <mesh position={[0, 1.62, 0.201]}>
          <boxGeometry args={[0.62, 0.02, 0.006]} />
          <meshStandardMaterial color="#b9a06a" roughness={0.25} metalness={0.9} />
        </mesh>
      </group>
    </group>
  );
}
