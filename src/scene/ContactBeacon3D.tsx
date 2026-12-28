import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ContactBeacon3DProps {
  reducedMotion: boolean;
}

/**
 * Station 5 (Contato) — Sculptural PixelNexo signal beacon at the far end of the corridor.
 */
export function ContactBeacon3D({ reducedMotion }: ContactBeacon3DProps) {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const orbRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.1);
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.45;
      ring1Ref.current.rotation.x = Math.PI / 4 + Math.sin(t * 0.6) * 0.15;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= dt * 0.35;
      ring2Ref.current.rotation.y += dt * 0.5;
    }
    if (orbRef.current) {
      orbRef.current.position.y = 2.4 + Math.sin(t * 1.2) * 0.12;
    }
  });

  return (
    <group position={[0, 0, -91.8]}>
      {/* Grounded Base */}
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[2.0, 2.4, 0.3, 32]} />
        <meshStandardMaterial color="#1A143B" roughness={0.6} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[1.6, 1.75, 0.05, 32]} />
        <meshStandardMaterial
          color="#FAD440"
          emissive="#FAD440"
          emissiveIntensity={0.8}
          roughness={0.22}
        />
      </mesh>

      {/* Luminous Signal Core & Rings */}
      <mesh ref={orbRef} position={[0, 2.4, 0]}>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial
          color="#FAD440"
          emissive="#FAD440"
          emissiveIntensity={0.6}
          roughness={0.18}
          metalness={0.85}
        />
      </mesh>
      <mesh ref={ring1Ref} position={[0, 2.4, 0]}>
        <torusGeometry args={[1.45, 0.04, 16, 48]} />
        <meshStandardMaterial
          color="#7C3AED"
          emissive="#7C3AED"
          emissiveIntensity={1.2}
          roughness={0.2}
        />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 2.4, 0]} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[1.9, 0.03, 16, 48]} />
        <meshStandardMaterial
          color="#FAD440"
          emissive="#FAD440"
          emissiveIntensity={0.85}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}
