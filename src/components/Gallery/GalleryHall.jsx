import { useMemo } from 'react';
import { MeshReflectorMaterial, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

/**
 * GalleryHall
 * -----------
 * The architectural shell of the exhibition. Redesigned around the
 * language of contemporary museum architecture (Tadao Ando-adjacent):
 * soft board-formed concrete walls, a dark polished stone floor with a
 * real (if inexpensive) reflection via drei's MeshReflectorMaterial, a
 * tall coffered void with a central recessed skylight strip, and two
 * free-standing "floating" partition walls that hold feature pieces —
 * detached from both floor and ceiling, the way partitions in modern
 * galleries are hung from a structural grid rather than built as rooms.
 *
 * Kept geometrically simple (large planes/boxes) — the luxury reads
 * through proportion, material response and light, not polycount.
 */
export default function GalleryHall({ length = 30 }) {
  const WIDTH = 16;
  const HEIGHT = 6.6;

  // Procedural board-formed concrete texture for the walls: faint vertical
  // formwork seams and subtle tonal variation rather than a flat color.
  const concreteTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e7e2d8';
    ctx.fillRect(0, 0, 1024, 1024);
    // Faint formwork board seams
    ctx.strokeStyle = 'rgba(90,85,75,0.08)';
    ctx.lineWidth = 2;
    for (let x = 0; x < 1024; x += 1024 / 9) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 1024);
      ctx.stroke();
    }
    // Very soft tonal blotching for a poured-concrete feel
    for (let i = 0; i < 60; i++) {
      const r = 30 + Math.random() * 90;
      ctx.fillStyle = `rgba(${170 + Math.random() * 20},${165 + Math.random() * 20},${150 + Math.random() * 15},0.035)`;
      ctx.beginPath();
      ctx.ellipse(Math.random() * 1024, Math.random() * 1024, r, r * 0.6, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, length / 10);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [length]);

  // Travertine-like texture for the deep feature wall — warmer, more
  // veined than the board-formed concrete on the long walls.
  const travertineTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ded4c2';
    ctx.fillRect(0, 0, 1024, 512);
    ctx.strokeStyle = 'rgba(140,120,95,0.12)';
    for (let i = 0; i < 26; i++) {
      ctx.beginPath();
      ctx.lineWidth = 0.6 + Math.random();
      ctx.moveTo(0, Math.random() * 512);
      ctx.bezierCurveTo(
        341, Math.random() * 512,
        682, Math.random() * 512,
        1024, Math.random() * 512
      );
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  return (
    <group>
      {/* Floor: dark polished stone with a genuine (cheap) planar
          reflection — this single material swap does more for perceived
          luxury than almost anything else in the scene. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -length / 2 + 6]} receiveShadow>
        <planeGeometry args={[WIDTH, length]} />
        <MeshReflectorMaterial
          blur={[300, 100]}
          resolution={1024}
          mixBlur={1}
          mixStrength={35}
          roughness={0.92}
          depthScale={1}
          minDepthThreshold={0.85}
          color="#0d0c0a"
          metalness={0.4}
          mirror={0}
        />
      </mesh>

      {/* Ceiling void, set high for museum-scale proportions */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HEIGHT, -length / 2 + 6]}>
        <planeGeometry args={[WIDTH, length]} />
        <meshStandardMaterial color="#141310" roughness={0.95} />
      </mesh>

      {/* Recessed central skylight strip: a warm emissive channel running
          the length of the hall, standing in for a soft overhead skylight
          without the cost of a real area-light-lit glass surface. Paired
          with an actual RectAreaLight in LightingRig for illumination. */}
      <mesh position={[0, HEIGHT - 0.04, -length / 2 + 6]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, length - 2]} />
        <meshBasicMaterial color="#fff6e6" toneMapped={false} />
      </mesh>

      {/* Left wall */}
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-WIDTH / 2, HEIGHT / 2, -length / 2 + 6]} receiveShadow>
        <planeGeometry args={[length, HEIGHT]} />
        <meshStandardMaterial map={concreteTexture} color="#efe9dd" roughness={0.88} />
      </mesh>

      {/* Right wall */}
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[WIDTH / 2, HEIGHT / 2, -length / 2 + 6]} receiveShadow>
        <planeGeometry args={[length, HEIGHT]} />
        <meshStandardMaterial map={concreteTexture} color="#efe9dd" roughness={0.88} />
      </mesh>

      {/* Far wall in travertine — closes the hall at its deepest point
          and reads distinctly warmer than the concrete side walls,
          marking it as the "feature room". */}
      <mesh position={[0, HEIGHT / 2, -length + 4]} receiveShadow>
        <planeGeometry args={[12, HEIGHT]} />
        <meshStandardMaterial map={travertineTexture} color="#e6dccb" roughness={0.75} />
      </mesh>

      {/* Slender bronze reveal at the floor/wall junction — a precise
          architectural line rather than a decorative skirting board. */}
      <mesh position={[-WIDTH / 2 + 0.015, 0.02, -length / 2 + 6]}>
        <boxGeometry args={[0.03, 0.04, length]} />
        <meshStandardMaterial color="#8c7752" roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh position={[WIDTH / 2 - 0.015, 0.02, -length / 2 + 6]}>
        <boxGeometry args={[0.03, 0.04, length]} />
        <meshStandardMaterial color="#8c7752" roughness={0.3} metalness={0.85} />
      </mesh>

      {/* Floating partition walls: detached from both floor and ceiling,
          suspended on a slim structural fin, in the manner of modern
          gallery partitions. Each carries a single piece and casts a soft
          shadow onto the floor beneath it, reinforcing that it floats. */}
      <FloatingWall position={[-3.6, 2.6, -9.5]} rotation={[0, 0.5, 0]} />
      <FloatingWall position={[3.4, 2.6, -16.5]} rotation={[0, -0.4, 0]} />
    </group>
  );
}

/**
 * FloatingWall
 * ------------
 * A single free-standing partition panel, visibly gapped from the floor
 * and ceiling, hung from a thin bronze structural fin. Purely
 * architectural — artworks are positioned onto it separately from
 * GalleryScene, using the same world coordinates.
 */
function FloatingWall({ position, rotation = [0, 0, 0], width = 3.2, height = 3.4 }) {
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[width, height, 0.12]} radius={0.01} smoothness={2} castShadow receiveShadow>
        <meshStandardMaterial color="#e2ddd2" roughness={0.85} />
      </RoundedBox>
      {/* Structural fin suspending the panel from the ceiling void */}
      <mesh position={[0, height / 2 + 1.1, 0]}>
        <boxGeometry args={[0.05, 2.2, 0.05]} />
        <meshStandardMaterial color="#8c7752" roughness={0.3} metalness={0.85} />
      </mesh>
    </group>
  );
}
