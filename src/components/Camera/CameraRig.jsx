import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useScrollStore } from '../../lib/scrollStore';
import * as THREE from 'three';

/**
 * CameraRig
 * ---------
 * An entirely original scroll-driven camera controller. Rather than binding
 * the camera directly to scroll (which produces jitter), we maintain a
 * "target" pose derived from scroll progress and critically-damped-lerp the
 * actual camera toward it every frame. This is what produces the smooth,
 * gliding, never-snaps sensation associated with high-end cinematic sites.
 *
 * The camera path is defined as a Catmull-Rom spline through a handful of
 * authored waypoints ("stations") representing rooms/moments in the gallery.
 * This is our own path — not extracted from any reference site.
 */

// Authored camera stations: [x, y, z] position and a look-at target.
// Rewritten for the redesigned architecture — a longer, wider hall with
// a single sculptural centerpiece and two floating partition walls.
// Feel free to add more stations as more "rooms" are added to the gallery.
const STATIONS = [
  { pos: [0, 1.7, 9], look: [0, 1.5, 1], fov: 40 },
  { pos: [-2.2, 1.8, 4], look: [-1.4, 1.6, 2.5], fov: 38 },
  { pos: [2.6, 1.7, -0.5], look: [0.4, 1.5, -2], fov: 36 },
  { pos: [-1.6, 1.9, -6], look: [-2.8, 1.8, -9.5], fov: 34 },
  { pos: [2.2, 1.9, -13], look: [3, 1.8, -16.5], fov: 33 },
  { pos: [0, 2, -21], look: [0, 1.9, -25.4], fov: 30 },
];

function catmullRomVec3Array(points) {
  return new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    'catmullrom',
    0.5
  );
}

export default function CameraRig({ children }) {
  const groupRef = useRef();
  const progress = useScrollStore((s) => s.progress);

  const positionCurve = useMemo(
    () => catmullRomVec3Array(STATIONS.map((s) => s.pos)),
    []
  );
  const lookCurve = useMemo(
    () => catmullRomVec3Array(STATIONS.map((s) => s.look)),
    []
  );

  // Reused vectors to avoid per-frame allocations (perf-critical in R3F).
  const targetPos = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3());
  const currentLook = useRef(new THREE.Vector3(0, 1.4, 0));
  const smoothedProgress = useRef(0);

  // Pointer parallax state lives here (rather than in a sibling component)
  // so the small "head turn" offset can be applied in the same frame pass,
  // immediately after lookAt(). Applying it as a fresh rotate() call every
  // frame — instead of a persistent `+=` on camera.rotation — means it can
  // never accumulate/drift: lookAt() fully re-derives orientation each
  // frame, and the offset is layered on top of that, not onto itself.
  const pointerTarget = useRef({ x: 0, y: 0 });
  const pointerCurrent = useRef({ x: 0, y: 0 });

  const enableParallax = useRef(true);

  // Subscribe once on mount. Kept as a plain DOM listener (not R3F's
  // pointer events) since we want raw viewport coordinates, not
  // scene-relative ones, and we want it active even when the pointer is
  // over DOM overlay content. Disabled on coarse (touch) pointers, where
  // a "cursor parallax" has no meaning and would only fight with drag
  // gestures used for scrolling.
  useEffect(() => {
    enableParallax.current = !window.matchMedia('(pointer: coarse)').matches;
    if (!enableParallax.current) return;

    function handlePointerMove(e) {
      pointerTarget.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    }
    window.addEventListener('pointermove', handlePointerMove);
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  useFrame((state, delta) => {
    // Critically damped smoothing of scroll progress itself — this is what
    // decouples camera motion from raw wheel/touch input noise. Slower
    // lambda than a typical web interaction — this should feel like a
    // professional dolly, not a responsive UI control.
    smoothedProgress.current = THREE.MathUtils.damp(
      smoothedProgress.current,
      progress,
      2.6,
      delta
    );
    const t = THREE.MathUtils.clamp(smoothedProgress.current, 0, 1);

    positionCurve.getPointAt(t, targetPos.current);
    lookCurve.getPointAt(t, targetLook.current);

    const cam = state.camera;

    // Damp position (frame-rate independent exponential smoothing).
    cam.position.x = THREE.MathUtils.damp(cam.position.x, targetPos.current.x, 2.0, delta);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, targetPos.current.y, 2.0, delta);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, targetPos.current.z, 2.0, delta);

    // Gentle idle sway — a slow, almost imperceptible breathing motion so
    // the camera never feels perfectly static, even mid-scroll pause.
    // Kept very small: this should read as a handheld-on-a-dolly hush,
    // never as a wobble.
    const sway = Math.sin(state.clock.elapsedTime * 0.1) * 0.014;
    const bob = Math.cos(state.clock.elapsedTime * 0.08) * 0.009;

    currentLook.current.x = THREE.MathUtils.damp(
      currentLook.current.x,
      targetLook.current.x + sway,
      2.0,
      delta
    );
    currentLook.current.y = THREE.MathUtils.damp(
      currentLook.current.y,
      targetLook.current.y + bob,
      2.0,
      delta
    );
    currentLook.current.z = THREE.MathUtils.damp(
      currentLook.current.z,
      targetLook.current.z,
      2.0,
      delta
    );

    cam.lookAt(currentLook.current);

    // Extremely subtle pointer-driven "head turn" — a luxury cinematic
    // camera should barely acknowledge the cursor, never chase it. This
    // is roughly a third of the previous strength and damps in slowly.
    if (enableParallax.current) {
      const strength = 0.016;
      pointerCurrent.current.x = THREE.MathUtils.damp(
        pointerCurrent.current.x,
        pointerTarget.current.x,
        1.6,
        delta
      );
      pointerCurrent.current.y = THREE.MathUtils.damp(
        pointerCurrent.current.y,
        pointerTarget.current.y,
        1.6,
        delta
      );
      cam.rotateY(pointerCurrent.current.x * strength);
      cam.rotateX(-pointerCurrent.current.y * strength * 0.6);
    }

    // Interpolate FOV across stations for a subtle "lens breathing" effect
    // as the camera moves deeper into the gallery (mimics a slow dolly zoom).
    const stationFloat = t * (STATIONS.length - 1);
    const idx = Math.min(Math.floor(stationFloat), STATIONS.length - 2);
    const localT = stationFloat - idx;
    const fovA = STATIONS[idx].fov;
    const fovB = STATIONS[idx + 1].fov;
    const targetFov = THREE.MathUtils.lerp(fovA, fovB, localT);
    cam.fov = THREE.MathUtils.damp(cam.fov, targetFov, 1.6, delta);
    cam.updateProjectionMatrix();
  });

  return <group ref={groupRef}>{children}</group>;
}
