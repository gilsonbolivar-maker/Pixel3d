import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PROCESS_STEPS } from '../data/studioContent';

interface ProcessMilestones3DProps {
  activeStepIndex: number;
  onSelectStep: (idx: number) => void;
  reducedMotion: boolean;
}

/**
 * Station 3 (Processo) — 4 illuminated architectural milestones along the studio path:
 * 01 Ideia -> 02 Desenho -> 03 Construção -> 04 No ar
 */
export function ProcessMilestones3D({
  activeStepIndex,
  onSelectStep,
  reducedMotion,
}: ProcessMilestones3DProps) {
  const iconsRef = useRef<(THREE.Group | null)[]>([]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.1);
    iconsRef.current.forEach((grp, idx) => {
      if (!grp) return;
      grp.rotation.y += dt * (idx === activeStepIndex ? 0.9 : 0.35);
      grp.position.y = 2.65 + Math.sin(t * 1.5 + idx) * 0.08;
    });
  });

  return (
    <group>
      {/* Connecting Illuminated Path Beam between the 4 milestones */}
      <mesh position={[0, 0.06, -43.75]} rotation={[0, -0.45, 0]}>
        <boxGeometry args={[9.6, 0.06, 0.16]} />
        <meshStandardMaterial
          color="#7C3AED"
          emissive="#7C3AED"
          emissiveIntensity={0.8}
          roughness={0.3}
        />
      </mesh>

      {PROCESS_STEPS.map((step, idx) => {
        const isLit = idx <= activeStepIndex;
        const isCurrent = idx === activeStepIndex;

        return (
          <group
            key={step.id}
            position={[step.worldX, 0, step.worldZ]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectStep(idx);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
            }}
          >
            {/* Grounded Totem Base */}
            <mesh position={[0, 0.15, 0]}>
              <cylinderGeometry args={[0.78, 0.92, 0.3, 24]} />
              <meshStandardMaterial color="#1B1440" roughness={0.6} metalness={0.45} />
            </mesh>

            {/* Vertical Architectural Column */}
            <mesh position={[0, 1.15, 0]}>
              <boxGeometry args={[0.42, 1.75, 0.42]} />
              <meshStandardMaterial color="#231B54" roughness={0.45} metalness={0.55} />
            </mesh>

            {/* Luminous Accent Band that Lights Up When Reached */}
            <mesh position={[0, 1.98, 0]}>
              <boxGeometry args={[0.52, 0.12, 0.52]} />
              <meshStandardMaterial
                color={isCurrent ? '#FAD440' : isLit ? '#9F67FF' : '#352A6E'}
                emissive={isCurrent ? '#FAD440' : isLit ? '#7C3AED' : '#000000'}
                emissiveIntensity={isCurrent ? 1.8 : isLit ? 0.9 : 0}
                roughness={0.2}
              />
            </mesh>

            {/* Custom Symbolic Top Sculpture per Milestone */}
            <group
              ref={(el) => {
                iconsRef.current[idx] = el;
              }}
              position={[0, 2.65, 0]}
            >
              {idx === 0 && (
                // Ideia — Radiant Octahedron Spark
                <mesh>
                  <octahedronGeometry args={[0.42, 0]} />
                  <meshStandardMaterial
                    color={isLit ? '#FAD440' : '#4E438A'}
                    emissive={isLit ? '#FAD440' : '#1E1747'}
                    emissiveIntensity={isCurrent ? 1.4 : isLit ? 0.5 : 0.1}
                    roughness={0.18}
                    metalness={0.7}
                  />
                </mesh>
              )}
              {idx === 1 && (
                // Desenho — Intersecting Frame Blueprint
                <group>
                  <mesh>
                    <torusGeometry args={[0.38, 0.06, 12, 4]} />
                    <meshStandardMaterial
                      color={isLit ? '#FAD440' : '#4E438A'}
                      emissive={isLit ? '#FAD440' : '#1E1747'}
                      emissiveIntensity={isCurrent ? 1.4 : isLit ? 0.5 : 0.1}
                      roughness={0.2}
                      metalness={0.75}
                    />
                  </mesh>
                  <mesh rotation={[0, Math.PI / 2, 0]}>
                    <boxGeometry args={[0.44, 0.44, 0.08]} />
                    <meshStandardMaterial color="#7C3AED" roughness={0.3} metalness={0.5} />
                  </mesh>
                </group>
              )}
              {idx === 2 && (
                // Construção — Modular Stacked Blocks
                <group>
                  <mesh position={[-0.18, -0.14, 0]}>
                    <boxGeometry args={[0.3, 0.3, 0.3]} />
                    <meshStandardMaterial color="#7C3AED" roughness={0.35} metalness={0.55} />
                  </mesh>
                  <mesh position={[0.18, -0.14, 0]}>
                    <boxGeometry args={[0.3, 0.3, 0.3]} />
                    <meshStandardMaterial color="#2D2266" roughness={0.35} metalness={0.6} />
                  </mesh>
                  <mesh position={[0, 0.2, 0]}>
                    <boxGeometry args={[0.32, 0.32, 0.32]} />
                    <meshStandardMaterial
                      color={isLit ? '#FAD440' : '#4E438A'}
                      emissive={isLit ? '#FAD440' : '#1E1747'}
                      emissiveIntensity={isCurrent ? 1.4 : isLit ? 0.5 : 0.1}
                      roughness={0.2}
                      metalness={0.8}
                    />
                  </mesh>
                </group>
              )}
              {idx === 3 && (
                // No ar — Launch Beacon Cone & Orbit Ring
                <group>
                  <mesh position={[0, 0.12, 0]}>
                    <coneGeometry args={[0.26, 0.62, 6]} />
                    <meshStandardMaterial
                      color={isLit ? '#FAD440' : '#4E438A'}
                      emissive={isLit ? '#FAD440' : '#1E1747'}
                      emissiveIntensity={isCurrent ? 1.5 : isLit ? 0.6 : 0.1}
                      roughness={0.18}
                      metalness={0.8}
                    />
                  </mesh>
                  <mesh position={[0, -0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.42, 0.04, 12, 24]} />
                    <meshStandardMaterial
                      color="#7C3AED"
                      emissive="#7C3AED"
                      emissiveIntensity={isLit ? 1.0 : 0.2}
                    />
                  </mesh>
                </group>
              )}
            </group>
          </group>
        );
      })}
    </group>
  );
}
