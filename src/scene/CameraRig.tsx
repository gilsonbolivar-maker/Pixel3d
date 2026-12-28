import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getCameraPoseForStation } from '../state/workshopStore';
import type { StationId } from '../types/workshop';

interface CameraRigProps {
  station: StationId;
  isMobile: boolean;
  reducedMotion: boolean;
  activeProcessIndex: number;
}

const _desiredPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _currentTarget = new THREE.Vector3(0, 1.85, 0);

export function CameraRig({
  station,
  isMobile,
  reducedMotion,
  activeProcessIndex,
}: CameraRigProps) {
  const { camera } = useThree();
  const initializedRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  useFrame((state, delta) => {
    const clampedDt = Math.min(delta, 0.12);
    const pose = getCameraPoseForStation(station, isMobile);

    let px = pose.position[0];
    let py = pose.position[1];
    let pz = pose.position[2];
    let tx = pose.target[0];
    let ty = pose.target[1];
    let tz = pose.target[2];

    // Subtle milestone shift when exploring the 4 Process landmarks
    if (station === 'processo') {
      const offsetX = (activeProcessIndex - 1.5) * 1.15;
      const offsetZ = -activeProcessIndex * 0.9;
      px += offsetX;
      pz += offsetZ;
      tx += offsetX * 1.1;
      tz += offsetZ;
    }

    // Gentle camera breathing sway (disabled on reduced motion)
    if (!reducedMotion) {
      const t = state.clock.getElapsedTime();
      const swayAmp = station === 'oficina' || station === 'resumo' ? 0.08 : 0.16;
      px += Math.sin(t * 0.55) * swayAmp + pointerRef.current.x * (station === 'oficina' ? 0.18 : 0.35);
      py += Math.cos(t * 0.42) * (swayAmp * 0.5) + pointerRef.current.y * 0.15;
    }

    _desiredPos.set(px, py, pz);
    _desiredTarget.set(tx, ty, tz);

    if (!initializedRef.current || reducedMotion) {
      camera.position.copy(_desiredPos);
      _currentTarget.copy(_desiredTarget);
      camera.lookAt(_currentTarget);
      initializedRef.current = true;
      return;
    }

    // Smooth exponential camera flight
    const alpha = 1 - Math.exp(-5.2 * clampedDt);
    camera.position.lerp(_desiredPos, alpha);
    _currentTarget.lerp(_desiredTarget, alpha);
    camera.lookAt(_currentTarget);
  });

  return null;
}
