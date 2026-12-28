import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SERVICES } from '../data/studioContent';
import type { ServiceItem } from '../types/workshop';

interface ServiceObjects3DProps {
  selectedServiceId: ServiceItem['id'];
  onSelectService: (id: ServiceItem['id']) => void;
  reducedMotion: boolean;
}

interface SculptureWrapperProps {
  service: ServiceItem;
  isSelected: boolean;
  onSelect: () => void;
  reducedMotion: boolean;
  children: React.ReactNode;
}

function SculptureWrapper({
  service,
  isSelected,
  onSelect,
  reducedMotion,
  children,
}: SculptureWrapperProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const active = hovered || isSelected;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = reducedMotion ? 0 : state.clock.getElapsedTime();
    if (!groupRef.current) return;

    const targetScale = active ? 1.18 : 1.0;
    const nextScale = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 7, dt);
    groupRef.current.scale.setScalar(nextScale);

    const floatOffset = reducedMotion ? 0 : Math.sin(t * 1.4 + service.worldX) * 0.09;
    groupRef.current.position.y = 1.95 + (active ? 0.16 : 0) + floatOffset;

    if (!reducedMotion) {
      groupRef.current.rotation.y = Math.sin(t * 0.65 + service.worldX) * 0.24;
    }
  });

  return (
    <group position={[service.worldX, 0, -19.8]}>
      {/* Grounded Studio Plinth */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.92, 1.08, 0.32, 24]} />
        <meshStandardMaterial color="#1A143B" roughness={0.62} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.33, 0]}>
        <cylinderGeometry args={[0.84, 0.86, 0.04, 24]} />
        <meshStandardMaterial
          color={active ? '#FAD440' : '#7C3AED'}
          emissive={active ? '#FAD440' : '#7C3AED'}
          emissiveIntensity={active ? 1.4 : 0.45}
          roughness={0.25}
        />
      </mesh>

      {/* Interactive 3D Sculpture */}
      <group
        ref={groupRef}
        position={[0, 1.95, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onSelect();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {children}
      </group>
    </group>
  );
}

/**
 * Station 2 (Serviços) — 4 composite procedural 3D service sculptures:
 * 1. Sites (Editorial News / Web Card Sculpture)
 * 2. Aplicativos (3D Smartphone)
 * 3. Painéis e sistemas (3D Dashboard with chart columns)
 * 4. Rádio e conteúdo (Concentric glowing radio wave rings + broadcast core)
 */
export function ServiceObjects3D({
  selectedServiceId,
  onSelectService,
  reducedMotion,
}: ServiceObjects3DProps) {
  return (
    <group>
      {/* 1. Sites — Multi-layered News / Web Card */}
      <SculptureWrapper
        service={SERVICES[0]}
        isSelected={selectedServiceId === 'sites'}
        onSelect={() => onSelectService('sites')}
        reducedMotion={reducedMotion}
      >
        <mesh>
          <boxGeometry args={[1.55, 1.15, 0.12]} />
          <meshStandardMaterial color="#231B52" roughness={0.4} metalness={0.5} />
        </mesh>
        {/* Top browser bar */}
        <mesh position={[0, 0.46, 0.08]}>
          <boxGeometry args={[1.42, 0.14, 0.04]} />
          <meshStandardMaterial
            color="#FAD440"
            emissive="#FAD440"
            emissiveIntensity={selectedServiceId === 'sites' ? 0.9 : 0.35}
            roughness={0.2}
            metalness={0.6}
          />
        </mesh>
        {/* Featured editorial visual block */}
        <mesh position={[-0.36, -0.02, 0.08]}>
          <boxGeometry args={[0.62, 0.62, 0.05]} />
          <meshStandardMaterial
            color="#7C3AED"
            emissive="#7C3AED"
            emissiveIntensity={0.65}
            roughness={0.25}
          />
        </mesh>
        {/* Headline & text lines */}
        <mesh position={[0.35, 0.16, 0.09]}>
          <boxGeometry args={[0.58, 0.12, 0.04]} />
          <meshStandardMaterial color="#FFF6E5" roughness={0.3} />
        </mesh>
        <mesh position={[0.35, -0.04, 0.09]}>
          <boxGeometry args={[0.58, 0.07, 0.04]} />
          <meshStandardMaterial color="#B6B0D2" roughness={0.5} />
        </mesh>
        <mesh position={[0.25, -0.2, 0.09]}>
          <boxGeometry args={[0.38, 0.07, 0.04]} />
          <meshStandardMaterial color="#B6B0D2" roughness={0.5} />
        </mesh>
      </SculptureWrapper>

      {/* 2. Aplicativos — Composite 3D Smartphone */}
      <SculptureWrapper
        service={SERVICES[1]}
        isSelected={selectedServiceId === 'aplicativos'}
        onSelect={() => onSelectService('aplicativos')}
        reducedMotion={reducedMotion}
      >
        {/* Phone chassis */}
        <mesh>
          <boxGeometry args={[0.88, 1.62, 0.14]} />
          <meshStandardMaterial color="#211A4C" roughness={0.25} metalness={0.82} />
        </mesh>
        {/* Illuminated screen face */}
        <mesh position={[0, 0, 0.08]}>
          <boxGeometry args={[0.76, 1.46, 0.02]} />
          <meshStandardMaterial color="#120E26" roughness={0.12} metalness={0.3} />
        </mesh>
        {/* Floating UI header card */}
        <mesh position={[0, 0.36, 0.13]}>
          <boxGeometry args={[0.58, 0.36, 0.04]} />
          <meshStandardMaterial
            color="#FAD440"
            emissive="#FAD440"
            emissiveIntensity={selectedServiceId === 'aplicativos' ? 0.9 : 0.4}
            roughness={0.2}
          />
        </mesh>
        {/* Floating UI tiles */}
        <mesh position={[-0.16, -0.1, 0.12]}>
          <boxGeometry args={[0.26, 0.28, 0.04]} />
          <meshStandardMaterial
            color="#7C3AED"
            emissive="#7C3AED"
            emissiveIntensity={0.65}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0.16, -0.1, 0.12]}>
          <boxGeometry args={[0.26, 0.28, 0.04]} />
          <meshStandardMaterial color="#3B2F7A" roughness={0.35} />
        </mesh>
        {/* Floating CTA button */}
        <mesh position={[0, -0.46, 0.13]}>
          <boxGeometry args={[0.56, 0.14, 0.04]} />
          <meshStandardMaterial color="#FFF6E5" roughness={0.25} />
        </mesh>
      </SculptureWrapper>

      {/* 3. Painéis e sistemas — 3D Dashboard Console */}
      <SculptureWrapper
        service={SERVICES[2]}
        isSelected={selectedServiceId === 'paineis'}
        onSelect={() => onSelectService('paineis')}
        reducedMotion={reducedMotion}
      >
        {/* Dashboard base board */}
        <mesh rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[1.64, 1.12, 0.1]} />
          <meshStandardMaterial color="#1E1747" roughness={0.38} metalness={0.62} />
        </mesh>
        {/* Rising 3D Bar Chart Columns */}
        {[
          { x: -0.5, h: 0.34, color: '#7C3AED' },
          { x: -0.22, h: 0.56, color: '#9F67FF' },
          { x: 0.06, h: 0.44, color: '#7C3AED' },
          { x: 0.34, h: 0.72, color: '#FAD440' },
        ].map((bar) => (
          <mesh key={bar.x} position={[bar.x, -0.34 + bar.h / 2, 0.12]}>
            <boxGeometry args={[0.18, bar.h, 0.12]} />
            <meshStandardMaterial
              color={bar.color}
              emissive={bar.color}
              emissiveIntensity={bar.color === '#FAD440' ? 0.85 : 0.45}
              roughness={0.22}
            />
          </mesh>
        ))}
        {/* Gauge Ring Accent */}
        <mesh position={[0.56, 0.26, 0.12]}>
          <torusGeometry args={[0.17, 0.04, 12, 24]} />
          <meshStandardMaterial
            color="#FAD440"
            emissive="#FAD440"
            emissiveIntensity={0.8}
            roughness={0.2}
          />
        </mesh>
      </SculptureWrapper>

      {/* 4. Rádio e conteúdo — Concentric Radio Wave Rings + Broadcast Core */}
      <SculptureWrapper
        service={SERVICES[3]}
        isSelected={selectedServiceId === 'radio'}
        onSelect={() => onSelectService('radio')}
        reducedMotion={reducedMotion}
      >
        {/* Broadcast microphone / core emitter */}
        <mesh>
          <cylinderGeometry args={[0.2, 0.2, 0.58, 20]} />
          <meshStandardMaterial
            color="#FAD440"
            emissive="#FAD440"
            emissiveIntensity={selectedServiceId === 'radio' ? 0.9 : 0.45}
            roughness={0.2}
            metalness={0.85}
          />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial color="#FFF6E5" roughness={0.25} metalness={0.6} />
        </mesh>
        {/* 3 Concentric Radio Wave Rings */}
        {[0.56, 0.82, 1.08].map((radius, idx) => (
          <mesh key={radius} rotation={[0, 0, idx * 0.2]}>
            <torusGeometry args={[radius, 0.032, 12, 36]} />
            <meshStandardMaterial
              color={idx === 1 ? '#FAD440' : '#7C3AED'}
              emissive={idx === 1 ? '#FAD440' : '#7C3AED'}
              emissiveIntensity={1.1 - idx * 0.18}
              roughness={0.2}
            />
          </mesh>
        ))}
      </SculptureWrapper>
    </group>
  );
}
