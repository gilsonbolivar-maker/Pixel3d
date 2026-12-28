import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface StudioEnvironmentProps {
  isSoftwareGl: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

const _dummy = new THREE.Object3D();

/**
 * Software WebGL pacer using WebGL2 fenceSync + 80ms pause between frames
 * so headless Chromium / SwiftShader renders smoothly without starving clicks or DOM.
 */
export function SoftwareGlPacer({ isSoftwareGl }: { isSoftwareGl: boolean }) {
  const { gl, invalidate } = useThree();

  useEffect(() => {
    if (!isSoftwareGl) return;
    let alive = true;
    let timerId = 0;

    const scheduleNext = () => {
      if (!alive) return;
      const ctx = gl.getContext() as WebGL2RenderingContext;
      if (ctx && typeof ctx.fenceSync === 'function') {
        const sync = ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0);
        ctx.flush();
        const poll = () => {
          if (!alive) {
            if (sync) ctx.deleteSync(sync);
            return;
          }
          const status = sync
            ? ctx.getSyncParameter(sync, ctx.SYNC_STATUS)
            : ctx.SIGNALED;
          if (status === ctx.UNSIGNALED) {
            timerId = window.setTimeout(poll, 8);
          } else {
            if (sync) ctx.deleteSync(sync);
            timerId = window.setTimeout(() => {
              if (!alive) return;
              invalidate();
              scheduleNext();
            }, 85);
          }
        };
        timerId = window.setTimeout(poll, 8);
      } else {
        timerId = window.setTimeout(() => {
          if (!alive) return;
          invalidate();
          scheduleNext();
        }, 120);
      }
    };

    invalidate();
    scheduleNext();

    return () => {
      alive = false;
      window.clearTimeout(timerId);
    };
  }, [gl, invalidate, isSoftwareGl]);

  return null;
}

export function StudioEnvironment({
  isSoftwareGl,
  isMobile,
  reducedMotion,
}: StudioEnvironmentProps) {
  const { gl, scene } = useThree();
  const yellowParticlesRef = useRef<THREE.InstancedMesh>(null);
  const violetParticlesRef = useRef<THREE.InstancedMesh>(null);

  // Studio PBR Environment reflection map via RoomEnvironment
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const renderTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = renderTarget.texture;
    scene.environmentIntensity = 0.42;
    roomEnv.dispose();
    pmrem.dispose();

    return () => {
      scene.environment = null;
      renderTarget.dispose();
    };
  }, [gl, scene]);

  // Procedural subtle luminous floor grid CanvasTexture
  const floorTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0D0920';
      ctx.fillRect(0, 0, 512, 512);

      // Subtle dark tile contrast
      ctx.fillStyle = 'rgba(27, 20, 64, 0.35)';
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillRect(256, 256, 256, 256);

      // Fine violet grid lines
      ctx.strokeStyle = 'rgba(124, 58, 237, 0.34)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, 510, 510);

      // Subtle inner sub-grid
      ctx.strokeStyle = 'rgba(250, 212, 64, 0.09)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(256, 0);
      ctx.lineTo(256, 512);
      ctx.moveTo(0, 256);
      ctx.lineTo(512, 256);
      ctx.stroke();

      // Corner luminous cross points
      ctx.fillStyle = 'rgba(250, 212, 64, 0.55)';
      ctx.fillRect(0, 0, 8, 8);
      ctx.fillRect(504, 0, 8, 8);
      ctx.fillRect(0, 504, 8, 8);
      ctx.fillRect(504, 504, 8, 8);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 48);
    tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    return tex;
  }, [gl]);

  useEffect(() => {
    return () => {
      floorTexture.dispose();
    };
  }, [floorTexture]);

  // Corridor architectural light arches along Z from +10 to -102
  const archPositions = useMemo(() => {
    const list: number[] = [];
    for (let z = 8; z >= -100; z -= 12) {
      list.push(z);
    }
    return list;
  }, []);

  // Deterministic floating dust particles (scaled down on mobile)
  const particleCount = isMobile ? 48 : 110;
  const particleSeeds = useMemo(() => {
    const seeds: {
      x: number;
      y: number;
      z: number;
      scale: number;
      speed: number;
      phase: number;
    }[] = [];
    let s = 4217;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < particleCount * 2; i++) {
      seeds.push({
        x: (rand() - 0.5) * 20,
        y: 0.4 + rand() * 6.5,
        z: 14 - rand() * 116,
        scale: 0.028 + rand() * 0.048,
        speed: 0.25 + rand() * 0.45,
        phase: rand() * Math.PI * 2,
      });
    }
    return seeds;
  }, [particleCount]);

  useFrame((state) => {
    const t = reducedMotion ? 0 : state.clock.getElapsedTime();
    const yMesh = yellowParticlesRef.current;
    const vMesh = violetParticlesRef.current;

    if (yMesh) {
      for (let i = 0; i < particleCount; i++) {
        const p = particleSeeds[i];
        _dummy.position.set(
          p.x + Math.sin(t * p.speed + p.phase) * 0.28,
          p.y + Math.cos(t * p.speed * 0.8 + p.phase) * 0.22,
          p.z
        );
        _dummy.scale.setScalar(p.scale);
        _dummy.updateMatrix();
        yMesh.setMatrixAt(i, _dummy.matrix);
      }
      yMesh.instanceMatrix.needsUpdate = true;
    }

    if (vMesh) {
      for (let i = 0; i < particleCount; i++) {
        const p = particleSeeds[particleCount + i];
        _dummy.position.set(
          p.x + Math.cos(t * p.speed + p.phase) * 0.3,
          p.y + Math.sin(t * p.speed * 0.7 + p.phase) * 0.24,
          p.z
        );
        _dummy.scale.setScalar(p.scale * 1.15);
        _dummy.updateMatrix();
        vMesh.setMatrixAt(i, _dummy.matrix);
      }
      vMesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <color attach="background" args={['#120E26']} />
      <fogExp2 attach="fog" args={['#120E26', 0.025]} />

      {/* Warm/Cool Studio Lighting Rig */}
      <hemisphereLight args={['#8E84C9', '#120C28', 0.52]} />

      {/* Warm Yellow Key Light */}
      <directionalLight
        position={[7, 11, 6]}
        intensity={1.75}
        color="#FFE27A"
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
      />

      {/* Violet Rim / Fill Light */}
      <directionalLight position={[-9, 6, -16]} intensity={1.15} color="#8B5CF6" />

      {/* Station Local Studio Accent Lights (capped to 4) */}
      <pointLight position={[0, 4.4, 2]} intensity={8} distance={16} color="#FAD440" />
      <pointLight position={[0, 4.5, -19]} intensity={10} distance={20} color="#7C3AED" />
      <pointLight position={[1.5, 4.2, -63]} intensity={11} distance={20} color="#FAD440" />
      <pointLight position={[-2.5, 3.6, -64]} intensity={9} distance={16} color="#7C3AED" />

      {/* Reflective Dark Studio Corridor Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, -45]}
        receiveShadow={!isSoftwareGl}
      >
        <planeGeometry args={[42, 145]} />
        <meshStandardMaterial
          map={floorTexture}
          color="#FFFFFF"
          roughness={0.62}
          metalness={0.22}
        />
      </mesh>

      {/* Center Guiding Floor Runway Strips */}
      <mesh position={[-5.6, 0.018, -45]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.07, 130]} />
        <meshStandardMaterial
          color="#FAD440"
          emissive="#FAD440"
          emissiveIntensity={0.85}
          roughness={0.3}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>
      <mesh position={[5.6, 0.018, -45]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.07, 130]} />
        <meshStandardMaterial
          color="#7C3AED"
          emissive="#7C3AED"
          emissiveIntensity={0.95}
          roughness={0.3}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      {/* Architectural Studio Corridor Arches */}
      {archPositions.map((z, idx) => (
        <group key={z} position={[0, 0, z]}>
          {/* Left Pillar */}
          <mesh position={[-8.8, 3.8, 0]}>
            <boxGeometry args={[0.38, 7.6, 0.48]} />
            <meshStandardMaterial color="#1B1440" roughness={0.62} metalness={0.35} />
          </mesh>
          {/* Right Pillar */}
          <mesh position={[8.8, 3.8, 0]}>
            <boxGeometry args={[0.38, 7.6, 0.48]} />
            <meshStandardMaterial color="#1B1440" roughness={0.62} metalness={0.35} />
          </mesh>
          {/* Top Beam */}
          <mesh position={[0, 7.5, 0]}>
            <boxGeometry args={[18.0, 0.36, 0.48]} />
            <meshStandardMaterial color="#19133B" roughness={0.58} metalness={0.4} />
          </mesh>
          {/* Subtle Luminous Overhead Trim */}
          <mesh position={[0, 7.28, 0]}>
            <boxGeometry args={[12.4, 0.06, 0.1]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#FAD440' : '#7C3AED'}
              emissive={idx % 2 === 0 ? '#FAD440' : '#7C3AED'}
              emissiveIntensity={idx % 2 === 0 ? 1.1 : 1.4}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}

      {/* Floating Yellow Dust Motes (InstancedMesh) */}
      <instancedMesh
        ref={yellowParticlesRef}
        args={[undefined, undefined, particleCount]}
        frustumCulled={false}
      >
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#FAD440"
          emissive="#FAD440"
          emissiveIntensity={1.6}
          roughness={0.2}
        />
      </instancedMesh>

      {/* Floating Violet Dust Motes (InstancedMesh) */}
      <instancedMesh
        ref={violetParticlesRef}
        args={[undefined, undefined, particleCount]}
        frustumCulled={false}
      >
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#9F67FF"
          emissive="#7C3AED"
          emissiveIntensity={1.7}
          roughness={0.25}
        />
      </instancedMesh>

      <SoftwareGlPacer isSoftwareGl={isSoftwareGl} />
    </>
  );
}
