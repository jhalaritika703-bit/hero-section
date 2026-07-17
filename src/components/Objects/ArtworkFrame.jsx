import { useRef, useMemo, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useScrollStore } from '../../lib/scrollStore';

/**
 * ArtworkFrame
 * ------------
 * A museum-quality "canvas on a wall" primitive. By default the canvas
 * surface is a generated abstract composition — original, procedural
 * "art" requiring no external assets. Pass `imageUrl` to display a real
 * photograph instead; it loads behind its own local <Suspense> boundary
 * so only that one frame pauses while the image fetches (falling back to
 * the procedural texture in the meantime), rather than suspending the
 * whole gallery.
 *
 * depthFactor controls how strongly this piece parallaxes relative to
 * the camera's scroll progress — foreground pieces should use a higher
 * value than background pieces to sell the sense of scale/depth.
 */
export default function ArtworkFrame({
  position = [0, 1.6, 0],
  rotation = [0, 0, 0],
  size = [1.4, 1.9],
  depthFactor = 0.15,
  hue = 32,
  frameColor = '#2a251f',
  frameMetalness = 0.55,
  imageUrl,
}) {
  const groupRef = useRef();
  const progress = useScrollStore((s) => s.progress);
  const basePos = useMemo(() => new THREE.Vector3(...position), [position]);

  // Procedurally generated abstract composition — used directly when no
  // `imageUrl` is given, and as the loading fallback when one is.
  const proceduralTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 512, 640);
    grad.addColorStop(0, `hsl(${hue}, 28%, 14%)`);
    grad.addColorStop(0.5, `hsl(${hue + 12}, 24%, 24%)`);
    grad.addColorStop(1, `hsl(${hue - 10}, 20%, 10%)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 640);

    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.strokeStyle = `hsla(${hue + i * 8}, 30%, 62%, ${0.06 + i * 0.02})`;
      ctx.lineWidth = 34 - i * 5;
      ctx.moveTo(Math.random() * 512, Math.random() * 640);
      ctx.bezierCurveTo(
        Math.random() * 512,
        Math.random() * 640,
        Math.random() * 512,
        Math.random() * 640,
        Math.random() * 512,
        Math.random() * 640
      );
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [hue]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const offset = progress * depthFactor * 1.6;
    const targetZ = basePos.z + offset;
    groupRef.current.position.z = THREE.MathUtils.damp(
      groupRef.current.position.z,
      targetZ,
      2.2,
      delta
    );
  });

  const [w, h] = size;

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      {/* Outer frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w + 0.14, h + 0.14, 0.055]} />
        <meshStandardMaterial color={frameColor} roughness={0.42} metalness={frameMetalness} />
      </mesh>
      {/* Ivory mat board (passe-partout) */}
      <mesh position={[0, 0, 0.026]}>
        <planeGeometry args={[w + 0.07, h + 0.07]} />
        <meshStandardMaterial color="#efe9db" roughness={0.95} metalness={0} />
      </mesh>
      {/* Canvas surface */}
      <mesh position={[0, 0, 0.033]}>
        <planeGeometry args={[w, h]} />
        {imageUrl ? (
          <Suspense
            fallback={<meshStandardMaterial map={proceduralTexture} roughness={0.92} metalness={0} />}
          >
            <RemoteArtworkMaterial url={imageUrl} width={w} height={h} />
          </Suspense>
        ) : (
          <meshStandardMaterial map={proceduralTexture} roughness={0.92} metalness={0} />
        )}
      </mesh>
      {/* Museum glass */}
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[w + 0.02, h + 0.02]} />
        <meshPhysicalMaterial
          transparent
          opacity={0.05}
          roughness={0.06}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.05}
          transmission={0.9}
          thickness={0.01}
          color="#ffffff"
        />
      </mesh>
      {/* Gallery placard */}
      <mesh position={[0, -h / 2 - 0.15, 0.033]}>
        <planeGeometry args={[0.34, 0.08]} />
        <meshStandardMaterial color="#eee8db" roughness={0.6} />
      </mesh>
    </group>
  );
}

/**
 * RemoteArtworkMaterial
 * ----------------------
 * Loads a real image via drei's useTexture (suspends until ready) and
 * applies an "object-fit: cover" style crop so the photo fills the frame's
 * aspect ratio exactly, without stretching or distorting it.
 *
 * Note: the image host must serve CORS headers
 * (Access-Control-Allow-Origin) for the texture to upload to the GPU in
 * production browsers — same-origin/self-hosted assets always work.
 */
function RemoteArtworkMaterial({ url, width, height }) {
  const texture = useTexture(url);

  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
    const frameAspect = width / height;
    const imgAspect = texture.image.width / texture.image.height;
    if (imgAspect > frameAspect) {
      const scale = frameAspect / imgAspect;
      texture.repeat.set(scale, 1);
      texture.offset.set((1 - scale) / 2, 0);
    } else {
      const scale = imgAspect / frameAspect;
      texture.repeat.set(1, scale);
      texture.offset.set(0, (1 - scale) / 2);
    }
    texture.needsUpdate = true;
  }, [texture, width, height]);

  return <meshStandardMaterial map={texture} roughness={0.85} metalness={0} />;
}