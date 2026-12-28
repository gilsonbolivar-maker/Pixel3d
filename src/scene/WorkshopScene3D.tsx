import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ACCENT_COLORS, EXTRA_PIECES, SCREEN_PIECES } from '../data/studioContent';
import { getAccentMeta } from '../state/workshopStore';
import type {
  DrawerId,
  FlyingPieceEvent,
  ScreenPieceId,
  StationId,
  WorkshopProposalState,
} from '../types/workshop';
import {
  createPhoneScreenTexture,
  paintPhoneScreenCanvas,
} from './phoneScreenTexture';

interface WorkshopScene3DProps {
  station: StationId;
  proposal: WorkshopProposalState;
  openDrawer: DrawerId | null;
  onToggleDrawer: (drawer: DrawerId) => void;
  onSelectScreenPreview: (screenId: ScreenPieceId) => void;
  flyingEvents: FlyingPieceEvent[];
  reducedMotion: boolean;
}

const DRAWER_ORDER: DrawerId[] = ['telas', 'estilo', 'extras'];
const DRAWER_Y: Record<DrawerId, number> = {
  telas: 2.35,
  estilo: 1.55,
  extras: 0.75,
};

function FlyingPieceArc({
  event,
  reducedMotion,
}: {
  event: FlyingPieceEvent;
  reducedMotion: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const startTimeRef = useRef<number | null>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    if (startTimeRef.current === null) {
      startTimeRef.current = state.clock.getElapsedTime();
    }
    const duration = reducedMotion ? 0.05 : 0.62;
    const elapsed = state.clock.getElapsedTime() - startTimeRef.current;
    const rawT = Math.min(1, elapsed / duration);
    // Cubic ease-out
    const t = 1 - Math.pow(1 - rawT, 3);

    const drawerPos = new THREE.Vector3(2.45, DRAWER_Y[event.drawer] + 0.15, 0.95);
    const phonePos = new THREE.Vector3(-0.35, 2.08, 0.25);

    const from = event.direction === 'to-phone' ? drawerPos : phonePos;
    const to = event.direction === 'to-phone' ? phonePos : drawerPos;

    meshRef.current.position.lerpVectors(from, to, t);
    // Parabolic lift arc
    meshRef.current.position.y += Math.sin(t * Math.PI) * 0.95;
    meshRef.current.position.z += Math.sin(t * Math.PI) * 0.7;

    meshRef.current.rotation.x = t * Math.PI * 2;
    meshRef.current.rotation.y = t * Math.PI * 3;
    const scale = rawT >= 1 ? 0 : Math.sin(Math.min(1, rawT * 1.15) * Math.PI) * 0.9 + 0.25;
    meshRef.current.scale.setScalar(scale);
  });

  return (
    <mesh ref={meshRef} position={[2.45, DRAWER_Y[event.drawer], 0.8]}>
      <boxGeometry args={[0.32, 0.22, 0.08]} />
      <meshStandardMaterial
        color={event.colorHex}
        emissive={event.colorHex}
        emissiveIntensity={1.6}
        roughness={0.18}
        metalness={0.5}
      />
    </mesh>
  );
}

/**
 * Station 4 (Oficina) & Station 4b (Resumo) —
 * Floating composite 3D smartphone with live dynamic CanvasTexture screen,
 * interactive drag-to-rotate, 3D cabinet with 3 animated drawers,
 * floating screen stack beside the phone, and parabolic flying pieces.
 */
export function WorkshopScene3D({
  station,
  proposal,
  openDrawer,
  onToggleDrawer,
  onSelectScreenPreview,
  flyingEvents,
  reducedMotion,
}: WorkshopScene3DProps) {
  const { gl } = useThree();
  const phoneGroupRef = useRef<THREE.Group>(null);
  const drawerRefs = useRef<Record<DrawerId, THREE.Group | null>>({
    telas: null,
    estilo: null,
    extras: null,
  });

  // Drag-to-rotate state for the 3D smartphone
  const dragStateRef = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    rotY: -0.22,
    rotX: 0.05,
    pulse: 0,
  });

  const accentMeta = getAccentMeta(proposal.style.accentColor);

  // Create dynamic CanvasTexture for the smartphone screen once
  const screenBundle = useMemo(() => {
    const maxAniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
    return createPhoneScreenTexture(proposal, maxAniso);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl]);

  // Repaint screen texture whenever the proposal changes
  useEffect(() => {
    paintPhoneScreenCanvas(screenBundle.canvas, proposal);
    screenBundle.texture.needsUpdate = true;
    dragStateRef.current.pulse = 1;
  }, [proposal, screenBundle]);

  useEffect(() => {
    return () => {
      screenBundle.texture.dispose();
    };
  }, [screenBundle]);

  // Global pointer move/up for smooth phone rotation dragging
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragStateRef.current.dragging) return;
      const dx = e.clientX - dragStateRef.current.lastX;
      const dy = e.clientY - dragStateRef.current.lastY;
      dragStateRef.current.lastX = e.clientX;
      dragStateRef.current.lastY = e.clientY;
      dragStateRef.current.rotY += dx * 0.011;
      dragStateRef.current.rotX = THREE.MathUtils.clamp(
        dragStateRef.current.rotX + dy * 0.006,
        -0.45,
        0.45
      );
    };
    const onUp = () => {
      if (dragStateRef.current.dragging) {
        dragStateRef.current.dragging = false;
        document.body.style.cursor = 'auto';
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.getElapsedTime();

    // Animate 3D Smartphone gentle rotation + drag inertia + arrival pop pulse
    if (phoneGroupRef.current) {
      const ds = dragStateRef.current;
      if (!ds.dragging && !reducedMotion) {
        // Gentle slow showcase oscillation while building
        const gentleSpin = station === 'resumo' ? 0.18 : 0.28;
        ds.rotY += dt * gentleSpin;
        if (ds.rotY > Math.PI * 2) ds.rotY -= Math.PI * 2;
      }

      phoneGroupRef.current.rotation.y = THREE.MathUtils.damp(
        phoneGroupRef.current.rotation.y,
        ds.rotY,
        8,
        dt
      );
      phoneGroupRef.current.rotation.x = THREE.MathUtils.damp(
        phoneGroupRef.current.rotation.x,
        ds.rotX,
        8,
        dt
      );

      const floatY = reducedMotion ? 0 : Math.sin(t * 1.25) * 0.08;
      phoneGroupRef.current.position.y = 2.08 + floatY;

      ds.pulse = Math.max(0, ds.pulse - dt * 3.2);
      const scaleBoost = 1 + Math.sin(ds.pulse * Math.PI) * 0.045;
      phoneGroupRef.current.scale.setScalar(scaleBoost);
    }

    // Animate the 3 physical 3D drawers sliding smoothly open/closed
    DRAWER_ORDER.forEach((drawerId) => {
      const grp = drawerRefs.current[drawerId];
      if (!grp) return;
      const targetZ = openDrawer === drawerId ? 0.92 : 0.02;
      grp.position.z = reducedMotion
        ? targetZ
        : THREE.MathUtils.damp(grp.position.z, targetZ, 7.5, dt);
    });
  });

  return (
    <group position={[0, 0, -65.2]}>
      {/* Grounded Studio Workbench Pedestal under the 3D Smartphone */}
      <group position={[-0.35, 0, 0]}>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[1.45, 1.72, 0.24, 32]} />
          <meshStandardMaterial color="#1A143B" roughness={0.58} metalness={0.48} />
        </mesh>
        <mesh position={[0, 0.26, 0]}>
          <cylinderGeometry args={[1.28, 1.32, 0.04, 32]} />
          <meshStandardMaterial
            color={accentMeta.hex}
            emissive={accentMeta.hex}
            emissiveIntensity={0.85}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2.1, 32]} />
          <meshBasicMaterial color={accentMeta.hex} transparent opacity={0.14} depthWrite={false} />
        </mesh>
      </group>

      {/* Centerpiece: Composite 10-Part Interactive 3D Smartphone */}
      <group
        ref={phoneGroupRef}
        position={[-0.35, 2.08, 0]}
        onPointerDown={(e) => {
          e.stopPropagation();
          dragStateRef.current.dragging = true;
          dragStateRef.current.lastX = e.clientX;
          dragStateRef.current.lastY = e.clientY;
          document.body.style.cursor = 'grabbing';
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!dragStateRef.current.dragging) {
            document.body.style.cursor = 'grab';
          }
        }}
        onPointerOut={() => {
          if (!dragStateRef.current.dragging) {
            document.body.style.cursor = 'auto';
          }
        }}
      >
        {/* 1. Primary Chassis Body (Brushed Anodized Titanium-Violet) */}
        <mesh>
          <boxGeometry args={[1.48, 2.94, 0.16]} />
          <meshStandardMaterial
            color="#201948"
            roughness={0.24}
            metalness={0.86}
          />
        </mesh>

        {/* 2. Chamfered Accent Rim Frame */}
        <mesh position={[0, 0, 0.005]}>
          <boxGeometry args={[1.52, 2.98, 0.1]} />
          <meshStandardMaterial
            color={accentMeta.hex}
            emissive={accentMeta.hex}
            emissiveIntensity={0.22}
            roughness={0.22}
            metalness={0.82}
          />
        </mesh>

        {/* 3. Front Bezel Glass Surround */}
        <mesh position={[0, 0, 0.082]}>
          <boxGeometry args={[1.42, 2.86, 0.015]} />
          <meshStandardMaterial color="#0C091B" roughness={0.1} metalness={0.4} />
        </mesh>

        {/* 4. Live Dynamic Smartphone Display (CanvasTexture) */}
        <mesh position={[0, 0, 0.094]}>
          <planeGeometry args={[1.34, 2.74]} />
          <meshStandardMaterial
            map={screenBundle.texture}
            emissive="#FFFFFF"
            emissiveMap={screenBundle.texture}
            emissiveIntensity={0.26}
            roughness={0.14}
            metalness={0.05}
          />
        </mesh>

        {/* 5. Side Power Button */}
        <mesh position={[0.77, 0.42, 0]}>
          <boxGeometry args={[0.04, 0.34, 0.06]} />
          <meshStandardMaterial color={accentMeta.hex} roughness={0.2} metalness={0.9} />
        </mesh>

        {/* 6 & 7. Volume Up / Down Buttons */}
        <mesh position={[-0.77, 0.56, 0]}>
          <boxGeometry args={[0.04, 0.24, 0.06]} />
          <meshStandardMaterial color="#3A2F78" roughness={0.28} metalness={0.85} />
        </mesh>
        <mesh position={[-0.77, 0.22, 0]}>
          <boxGeometry args={[0.04, 0.24, 0.06]} />
          <meshStandardMaterial color="#3A2F78" roughness={0.28} metalness={0.85} />
        </mesh>

        {/* 8. Rear Camera Module Housing */}
        <mesh position={[-0.32, 0.94, -0.1]}>
          <boxGeometry args={[0.56, 0.58, 0.07]} />
          <meshStandardMaterial color="#171134" roughness={0.22} metalness={0.78} />
        </mesh>

        {/* 9. Rear Camera Lenses (Triple Array) */}
        {[
          [-0.44, 1.07],
          [-0.44, 0.81],
          [-0.2, 0.94],
        ].map(([lx, ly], idx) => (
          <mesh key={idx} position={[lx, ly, -0.145]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.035, 20]} />
            <meshStandardMaterial color="#0A0817" roughness={0.08} metalness={0.95} />
          </mesh>
        ))}

        {/* 10. Rear Luminous PixelNexo Emblem */}
        <mesh position={[0, 0.05, -0.086]}>
          <boxGeometry args={[0.26, 0.26, 0.014]} />
          <meshStandardMaterial
            color="#FAD440"
            emissive="#FAD440"
            emissiveIntensity={0.65}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>
      </group>

      {/* Left Flank: Floating 3D Orderable Stack of Selected Screens */}
      <group position={[-2.55, 1.25, -0.2]} rotation={[0, 0.34, 0]}>
        {proposal.screens.map((screenId, idx) => {
          const meta = SCREEN_PIECES.find((s) => s.id === screenId);
          const isActive = proposal.activePreviewScreen === screenId;
          const yPos = idx * 0.36;
          return (
            <group
              key={screenId}
              position={[0, yPos, idx * 0.05]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectScreenPreview(screenId);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <mesh>
                <boxGeometry args={[1.15, 0.25, 0.06]} />
                <meshStandardMaterial
                  color={isActive ? accentMeta.hex : '#221A4E'}
                  emissive={isActive ? accentMeta.hex : '#7C3AED'}
                  emissiveIntensity={isActive ? 0.55 : 0.18}
                  roughness={0.3}
                  metalness={0.55}
                />
              </mesh>
              <mesh position={[-0.46, 0, 0.04]}>
                <boxGeometry args={[0.1, 0.14, 0.03]} />
                <meshStandardMaterial
                  color={meta?.accentHex ?? '#FAD440'}
                  emissive={meta?.accentHex ?? '#FAD440'}
                  emissiveIntensity={0.9}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Right Flank: Grounded 3D Studio Cabinet with 3 Animated Drawers */}
      <group position={[2.45, 0, -0.2]} rotation={[0, -0.34, 0]}>
        {/* Outer Cabinet Shell (grounded at y=0) */}
        <mesh position={[0, 1.55, -0.05]}>
          <boxGeometry args={[2.05, 3.1, 1.15]} />
          <meshStandardMaterial color="#181238" roughness={0.62} metalness={0.42} />
        </mesh>
        {/* Cabinet Top Cap with Subtle Accent Trim */}
        <mesh position={[0, 3.13, -0.05]}>
          <boxGeometry args={[2.12, 0.08, 1.22]} />
          <meshStandardMaterial color="#251C57" roughness={0.35} metalness={0.7} />
        </mesh>
        <mesh position={[0, 3.18, 0.52]}>
          <boxGeometry args={[1.9, 0.03, 0.04]} />
          <meshStandardMaterial
            color="#FAD440"
            emissive="#FAD440"
            emissiveIntensity={0.85}
          />
        </mesh>

        {/* Three Animated 3D Drawers */}
        {DRAWER_ORDER.map((drawerId, dIdx) => {
          const isOpen = openDrawer === drawerId;
          const yPos = DRAWER_Y[drawerId];
          return (
            <group
              key={drawerId}
              ref={(el) => {
                drawerRefs.current[drawerId] = el;
              }}
              position={[0, yPos, 0.02]}
              onClick={(e) => {
                e.stopPropagation();
                onToggleDrawer(drawerId);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              {/* Drawer Tray Floor */}
              <mesh position={[0, -0.22, 0]}>
                <boxGeometry args={[1.76, 0.08, 0.96]} />
                <meshStandardMaterial color="#21194B" roughness={0.5} metalness={0.4} />
              </mesh>
              {/* Drawer Side Walls */}
              <mesh position={[-0.85, -0.04, 0]}>
                <boxGeometry args={[0.06, 0.38, 0.96]} />
                <meshStandardMaterial color="#1E1745" roughness={0.55} metalness={0.4} />
              </mesh>
              <mesh position={[0.85, -0.04, 0]}>
                <boxGeometry args={[0.06, 0.38, 0.96]} />
                <meshStandardMaterial color="#1E1745" roughness={0.55} metalness={0.4} />
              </mesh>
              {/* Drawer Front Faceplate */}
              <mesh position={[0, 0, 0.5]}>
                <boxGeometry args={[1.86, 0.62, 0.08]} />
                <meshStandardMaterial
                  color={isOpen ? '#2C2266' : '#231B54'}
                  roughness={0.34}
                  metalness={0.62}
                />
              </mesh>
              {/* Metallic Drawer Handle Bar */}
              <mesh position={[0, 0.04, 0.57]}>
                <boxGeometry args={[0.64, 0.07, 0.06]} />
                <meshStandardMaterial
                  color={isOpen ? '#FAD440' : '#9F67FF'}
                  emissive={isOpen ? '#FAD440' : '#7C3AED'}
                  emissiveIntensity={isOpen ? 1.15 : 0.45}
                  roughness={0.2}
                  metalness={0.85}
                />
              </mesh>
              {/* Drawer Number Indicator Pip */}
              <mesh position={[-0.68, 0.16, 0.55]}>
                <boxGeometry args={[0.14, 0.05, 0.03]} />
                <meshStandardMaterial
                  color={dIdx === 0 ? '#FAD440' : dIdx === 1 ? '#7C3AED' : '#38BDF8'}
                  emissive={dIdx === 0 ? '#FAD440' : dIdx === 1 ? '#7C3AED' : '#38BDF8'}
                  emissiveIntensity={0.9}
                />
              </mesh>

              {/* Visible Miniature 3D Pieces Inside Each Drawer */}
              {drawerId === 'telas' &&
                SCREEN_PIECES.slice(0, 6).map((piece, pIdx) => {
                  const col = pIdx % 3;
                  const row = Math.floor(pIdx / 3);
                  const active = proposal.screens.includes(piece.id);
                  return (
                    <mesh
                      key={piece.id}
                      position={[-0.48 + col * 0.48, -0.08, -0.18 + row * 0.34]}
                    >
                      <boxGeometry args={[0.32, 0.14, 0.22]} />
                      <meshStandardMaterial
                        color={active ? '#FAD440' : piece.accentHex}
                        emissive={active ? '#FAD440' : piece.accentHex}
                        emissiveIntensity={active ? 0.9 : 0.3}
                        roughness={0.25}
                      />
                    </mesh>
                  );
                })}

              {drawerId === 'estilo' &&
                ACCENT_COLORS.map((swatch, sIdx) => {
                  const active = proposal.style.accentColor === swatch.id;
                  return (
                    <mesh
                      key={swatch.id}
                      position={[-0.56 + sIdx * 0.28, -0.06, 0.05]}
                    >
                      <sphereGeometry args={[active ? 0.12 : 0.095, 16, 16]} />
                      <meshStandardMaterial
                        color={swatch.hex}
                        emissive={swatch.hex}
                        emissiveIntensity={active ? 1.2 : 0.35}
                        roughness={0.18}
                        metalness={0.5}
                      />
                    </mesh>
                  );
                })}

              {drawerId === 'extras' &&
                EXTRA_PIECES.map((extra, eIdx) => {
                  const col = eIdx % 3;
                  const row = Math.floor(eIdx / 3);
                  const active = proposal.extras.includes(extra.id);
                  return (
                    <mesh
                      key={extra.id}
                      position={[-0.46 + col * 0.46, -0.08, -0.18 + row * 0.34]}
                    >
                      <octahedronGeometry args={[0.11, 0]} />
                      <meshStandardMaterial
                        color={active ? '#FAD440' : '#7C3AED'}
                        emissive={active ? '#FAD440' : '#7C3AED'}
                        emissiveIntensity={active ? 1.1 : 0.35}
                        roughness={0.2}
                        metalness={0.65}
                      />
                    </mesh>
                  );
                })}
            </group>
          );
        })}
      </group>

      {/* Active Flying Piece Arcs Between Cabinet Drawers & 3D Phone */}
      {flyingEvents.map((ev) => (
        <FlyingPieceArc key={ev.id} event={ev} reducedMotion={reducedMotion} />
      ))}
    </group>
  );
}
