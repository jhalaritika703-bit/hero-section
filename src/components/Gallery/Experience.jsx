import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import * as THREE from 'three';
import {
  EffectComposer,
  Bloom,
  Vignette,
  BrightnessContrast,
  HueSaturation,
  Noise,
} from '@react-three/postprocessing';
import CameraRig from '../Camera/CameraRig';
import GalleryScene from './GalleryScene';
import { useDeviceTier } from '../../hooks/useDeviceTier';

/**
 * Experience
 * ----------
 * Top-level R3F <Canvas> wrapper. Responsible for renderer configuration,
 * device-tier-aware quality settings, and composing the camera rig with
 * the gallery scene. Kept separate from GalleryScene so the Canvas itself
 * never needs to know about content — clean separation of "engine" vs
 * "content".
 *
 * Color pipeline: ACES Filmic tone mapping (film-industry standard for
 * highlight rolloff) with a slightly lifted exposure and a warm/desaturated
 * grade — this is what pushes the render from "generic 3D scene" toward
 * "cinematic gallery photography". A very fine grain pass is layered on
 * top on capable devices to remove the last bit of digital flatness.
 */
export default function Experience() {
  const { dpr, particleCount, enableBloom, tier } = useDeviceTier();

  return (
    <Canvas
      shadows
      dpr={dpr}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 1.7, 9], fov: 40, near: 0.1, far: 70 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.15;
        gl.outputColorSpace = THREE.SRGBColorSpace;
      }}
    >
      <color attach="background" args={['#100e0b']} />
      <Suspense fallback={null}>
        <CameraRig>
          <GalleryScene tier={tier} particleCount={particleCount} />
        </CameraRig>
        <EffectComposer multisampling={0} disableNormalPass>
          {enableBloom && (
            <Bloom
              intensity={0.35}
              luminanceThreshold={0.65}
              luminanceSmoothing={0.3}
              mipmapBlur
            />
          )}
          <HueSaturation hue={0} saturation={-0.06} />
          <BrightnessContrast brightness={0.0} contrast={0.06} />
          <Vignette eskil={false} offset={0.25} darkness={0.6} />
          {tier === 'high' && <Noise premultiply opacity={0.045} />}
        </EffectComposer>
      </Suspense>
    </Canvas>
  );
}
