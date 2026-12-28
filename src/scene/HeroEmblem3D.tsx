import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HeroEmblem3DProps {
  reducedMotion: boolean;
}

/**
 * Station 1 (Início) — Composite 8-part procedural PixelNexo sculptural emblem
 * anchored above a dark metallic studio pedestal.
 */
export function HeroEmblem3D({ reducedMotion }: HeroEmblem3DProps) {
  const coreGroupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.1);
    if (coreGroupRef.current) {
      coreGroupRef.current.position.y = 2.55 + Math.sin(t * 1.1) * 0.14;
      coreGroupRef.current.rotation.y += dt * 0.32;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z -= dt * 0.25;
      outerRingRef.current.rotation.x = Math.PI / 6 + Math.sin(t * 0.6) * 0.12;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z += dt * 0.42;
      innerRingRef.current.rotation.y += dt * 0.35;
    }
  });

  return (
    <group position={[0, 0, -0.8]}>
      {/* Grounded Studio Pedestal (bottom at y=0) */}
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[2.1, 2.5, 0.28, 32]} />
        <meshStandardMaterial color="#1A143B" roughness={0.6} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[1.65, 1.85, 0.06, 32]} />
        <meshStandardMaterial
          color="#FAD440"
          emissive="#FAD440"
          emissiveIntensity={0.65}
          roughness={0.22}
          metalness={0.75}
        />
      </mesh>

      {/* Contact Glow Disc */}
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.4, 32]} />
        <meshBasicMaterial color="#7C3AED" transparent opacity={0.18} depthWrite={false} />
      </mesh>

      {/* Floating Sculptural PixelNexo Emblem */}
      <group ref={coreGroupRef} position={[0, 2.55, 0]}>
        {/* Outer Violet Orbital Ring */}
        <mesh ref={outerRingRef}>
          <torusGeometry args={[1.75, 0.055, 16, 48]} />
          <meshStandardMaterial
            color="#7C3AED"
            emissive="#7C3AED"
            emissiveIntensity={0.9}
            roughness={0.22}
            metalness={0.7}
          />
        </mesh>

        {/* Inner Brushed Gold-Yellow Kinetic Ring */}
        <mesh ref={innerRingRef} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[1.28, 0.045, 16, 48]} />
          <meshStandardMaterial
            color="#FAD440"
            emissive="#FAD440"
            emissiveIntensity={0.85}
            roughness={0.18}
            metalness={0.85}
          />
        </mesh>

        {/* Interlocking Pixel Blocks (Primary & Secondary Silhouette) */}
        <mesh position={[-0.36, 0.34, 0]}>
          <boxGeometry args={[0.64, 0.64, 0.64]} />
          <meshStandardMaterial
            color="#FAD440"
            emissive="#FAD440"
            emissiveIntensity={0.38}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>
        <mesh position={[0.38, -0.32, 0.14]}>
          <boxGeometry args={[0.68, 0.68, 0.68]} />
          <meshStandardMaterial color="#251C57" roughness={0.35} metalness={0.75} />
        </mesh>
        <mesh position={[0.42, 0.42, -0.22]}>
          <boxGeometry args={[0.38, 0.38, 0.38]} />
          <meshStandardMaterial
            color="#7C3AED"
            emissive="#7C3AED"
            emissiveIntensity={0.7}
            roughness={0.25}
            metalness={0.6}
          />
        </mesh>
        <mesh position={[-0.45, -0.44, 0.28]}>
          <boxGeometry args={[0.3, 0.3, 0.3]} />
          <meshStandardMaterial
            color="#FFF6E5"
            emissive="#FAD440"
            emissiveIntensity={0.5}
            roughness={0.15}
            metalness={0.4}
          />
        </mesh>
      </group>
    </group>
  );
}
