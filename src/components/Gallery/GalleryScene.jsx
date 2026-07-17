import { memo } from 'react';
import GalleryHall from './GalleryHall';
import LightingRig from './LightingRig';
import GallerySpotlight from './GallerySpotlight';
import DustParticles from './DustParticles';
import VolumetricRay from './VolumetricRay';
import ArtworkFrame from '../Objects/ArtworkFrame';
import Sculpture from '../Objects/Sculpture';

function GalleryScene({ tier = 'high', particleCount = 300 }) {
  const HALL_LENGTH = 30;
  const WALL_X = 7.6; // just inside the 16-wide hall's walls (see GalleryHall)

  return (
    <>
      <LightingRig length={HALL_LENGTH} />
      <GalleryHall length={HALL_LENGTH} />

      {/* ---- Entrance: two restrained pieces framing the approach ---- */}
      <ArtworkFrame
        position={[-3, 1.7, 4]}
        rotation={[0, 0.32, 0]}
        size={[1.3, 1.7]}
        hue={30}
        depthFactor={0.4}
        imageUrl="https://picsum.photos/id/1075/1200/1600"
      />
      <ArtworkFrame
        position={[3, 1.7, 4]}
        rotation={[0, -0.32, 0]}
        size={[1.3, 1.7]}
        hue={26}
        depthFactor={0.4}
        imageUrl="https://picsum.photos/id/1075/1200/1600"
      />
      <GallerySpotlight position={[-3, 4.2, 4.5]} target={[-3, 1.7, 4]} />
      <GallerySpotlight position={[3, 4.2, 4.5]} target={[3, 1.7, 4]} />
      {tier === 'high' && <VolumetricRay position={[-3, 4.4, 4.2]} />}
      {tier === 'high' && <VolumetricRay position={[3, 4.4, 4.2]} />}

      {/* ---- The centerpiece: a single sculptural monolith, flanked by
           two quiet pieces on the long walls for context, not competition. ---- */}
      <Sculpture position={[0, 0, -2]} color="#221f1d" />
      <ArtworkFrame
        position={[-WALL_X, 1.75, -2]}
        rotation={[0, Math.PI / 2, 0]}
        size={[1.5, 1.95]}
        hue={40}
        depthFactor={0.22}
        imageUrl="https://picsum.photos/id/1075/1200/1600"
      />
      <ArtworkFrame
        position={[WALL_X, 1.75, -2]}
        rotation={[0, -Math.PI / 2, 0]}
        size={[1.5, 1.95]}
        hue={22}
        depthFactor={0.22}
        imageUrl="https://picsum.photos/id/1075/1200/1600"
      />
      <GallerySpotlight position={[0, 4.4, -2]} target={[0, 1.5, -2]} intensity={11} />

      {/* ---- Floating wall I ---- */}
      <ArtworkFrame
        position={[-3.557, 2.6, -9.421]}
        rotation={[0, 0.5, 0]}
        size={[1.4, 1.85]}
        hue={34}
        depthFactor={0.14}
        imageUrl="https://picsum.photos/id/1075/1200/1600"
      />
      <GallerySpotlight position={[-3.9, 4.7, -8.5]} target={[-3.557, 2.6, -9.421]} intensity={9} />
      {tier === 'high' && <VolumetricRay position={[-3.9, 4.9, -8.6]} />}

      {/* ---- Floating wall II ---- */}
      <ArtworkFrame
        position={[3.365, 2.6, -16.417]}
        rotation={[0, -0.4, 0]}
        size={[1.4, 1.85]}
        hue={18}
        depthFactor={0.12}
        imageUrl="https://picsum.photos/id/1075/1200/1600"
      />
      <GallerySpotlight position={[3.7, 4.7, -15.5]} target={[3.365, 2.6, -16.417]} intensity={9} />
      {tier === 'high' && <VolumetricRay position={[3.7, 4.9, -15.6]} />}

      {/* ---- Feature wall (deepest point): the single largest, most
           dominant piece in the hall, on the warm travertine wall ---- */}
      <ArtworkFrame
        position={[0, 2.0, -25.4]}
        size={[2.8, 3.3]}
        hue={24}
        depthFactor={0.06}
        imageUrl="https://picsum.photos/id/1075/1200/1600"
      />
      <GallerySpotlight position={[0, 4.7, -24.4]} target={[0, 2.0, -25.4]} intensity={15} angle={0.4} />
      {tier === 'high' && <VolumetricRay position={[0, 5, -24.6]} radius={1.5} height={4.6} />}

      {/* Atmosphere */}
      <DustParticles count={particleCount} length={HALL_LENGTH} />

      {/* Distant fog, tuned to the warmer stone-grey palette, fading the
          far wall gracefully and reinforcing the hall's scale. */}
      <fog attach="fog" args={['#141210', 10, 34]} />
    </>
  );
}

export default memo(GalleryScene);