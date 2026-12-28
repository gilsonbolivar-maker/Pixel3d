import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type {
  DrawerId,
  FlyingPieceEvent,
  ScreenPieceId,
  ServiceItem,
  StationId,
  WorkshopProposalState,
} from '../types/workshop';
import { CameraRig } from './CameraRig';
import { ContactBeacon3D } from './ContactBeacon3D';
import { HeroEmblem3D } from './HeroEmblem3D';
import { ProcessMilestones3D } from './ProcessMilestones3D';
import { ServiceObjects3D } from './ServiceObjects3D';
import { StudioEnvironment } from './StudioEnvironment';
import { WorkshopScene3D } from './WorkshopScene3D';

interface PixelNexoCanvasProps {
  station: StationId;
  isMobile: boolean;
  isSoftwareGl: boolean;
  reducedMotion: boolean;
  selectedServiceId: ServiceItem['id'];
  onSelectService: (id: ServiceItem['id']) => void;
  activeProcessIndex: number;
  onSelectProcessStep: (idx: number) => void;
  proposal: WorkshopProposalState;
  openDrawer: DrawerId | null;
  onToggleDrawer: (drawer: DrawerId) => void;
  onSelectScreenPreview: (screenId: ScreenPieceId) => void;
  flyingEvents: FlyingPieceEvent[];
  onContextLost: () => void;
}

interface BoundaryProps {
  onError: () => void;
  children: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  public state: BoundaryState = { hasError: false };

  public static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(_error: Error, _info: ErrorInfo) {
    this.props.onError();
  }

  public render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export function PixelNexoCanvas({
  station,
  isMobile,
  isSoftwareGl,
  reducedMotion,
  selectedServiceId,
  onSelectService,
  activeProcessIndex,
  onSelectProcessStep,
  proposal,
  openDrawer,
  onToggleDrawer,
  onSelectScreenPreview,
  flyingEvents,
  onContextLost,
}: PixelNexoCanvasProps) {
  return (
    <CanvasErrorBoundary onError={onContextLost}>
      <div
        className="fixed inset-0 z-0 h-full w-full"
        data-testid="pixelnexo-3d-viewport"
        aria-hidden="true"
      >
        <Canvas
          frameloop={isSoftwareGl ? 'demand' : 'always'}
          dpr={isSoftwareGl ? 1 : [1, 2]}
          shadows={!isSoftwareGl}
          camera={{ fov: isMobile ? 54 : 44, near: 0.1, far: 160, position: [0, 2.35, 11.4] }}
          gl={{
            antialias: !isSoftwareGl,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              onContextLost();
            };
            canvas.addEventListener('webglcontextlost', handleLost, false);
          }}
        >
          <StudioEnvironment
            isSoftwareGl={isSoftwareGl}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />
          <CameraRig
            station={station}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            activeProcessIndex={activeProcessIndex}
          />

          <HeroEmblem3D reducedMotion={reducedMotion} />
          <ServiceObjects3D
            selectedServiceId={selectedServiceId}
            onSelectService={onSelectService}
            reducedMotion={reducedMotion}
          />
          <ProcessMilestones3D
            activeStepIndex={activeProcessIndex}
            onSelectStep={onSelectProcessStep}
            reducedMotion={reducedMotion}
          />
          <WorkshopScene3D
            station={station}
            proposal={proposal}
            openDrawer={openDrawer}
            onToggleDrawer={onToggleDrawer}
            onSelectScreenPreview={onSelectScreenPreview}
            flyingEvents={flyingEvents}
            reducedMotion={reducedMotion}
          />
          <ContactBeacon3D reducedMotion={reducedMotion} />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
