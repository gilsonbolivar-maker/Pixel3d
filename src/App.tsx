import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { Fallback2DExperience } from './components/Fallback2DExperience';
import { Header } from './components/Header';
import { LoadingSplash } from './components/LoadingSplash';
import { ProposalSummaryOverlay } from './components/ProposalSummaryOverlay';
import { StationOverlays } from './components/StationOverlays';
import { WorkshopDock } from './components/WorkshopDock';
import { SCREEN_PIECES } from './data/studioContent';
import {
  detectWebGLCapabilities,
  prefersReducedMotion,
} from './scene/detectWebGL';
import { PixelNexoCanvas } from './scene/PixelNexoCanvas';
import {
  createInitialProposal,
  getAccentMeta,
  getAdjacentStation,
  reorderScreenPiece,
  setAccentColor,
  setActivePreviewScreen,
  setButtonStyle,
  setFontSize,
  setThemeMode,
  toggleExtraPiece,
  toggleScreenPiece,
  updateProposalIdentity,
} from './state/workshopStore';
import type {
  AccentColorId,
  ButtonStyleId,
  DrawerId,
  ExtraPieceId,
  FlyingPieceEvent,
  FontSizeId,
  NavStationId,
  ScreenPieceId,
  ServiceItem,
  StationId,
  ThemeMode,
  WorkshopProposalState,
} from './types/workshop';

export default function App() {
  const queryParams = useMemo(() => {
    if (typeof window === 'undefined') return new URLSearchParams();
    return new URLSearchParams(window.location.search);
  }, []);

  const autostart = queryParams.get('autostart') === '1';
  const forced2D = queryParams.get('mode') === '2d';

  const webglCaps = useMemo(() => detectWebGLCapabilities(), []);
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );
  const [webglFailed, setWebglFailed] = useState(() => !webglCaps.supported || forced2D);
  const [loading, setLoading] = useState(() => !autostart);

  // Navigation & station state
  const [station, setStation] = useState<StationId>('inicio');
  const [selectedServiceId, setSelectedServiceId] =
    useState<ServiceItem['id']>('aplicativos');
  const [activeProcessIndex, setActiveProcessIndex] = useState(0);

  // Centralized Workshop Proposal State (single source of truth for easy future integration)
  const [proposal, setProposal] = useState<WorkshopProposalState>(() =>
    createInitialProposal()
  );
  const [openDrawer, setOpenDrawer] = useState<DrawerId | null>('telas');
  const [flyingEvents, setFlyingEvents] = useState<FlyingPieceEvent[]>([]);
  const [muted, setMuted] = useState(false);

  const wheelLockRef = useRef(0);

  // Sync viewport mobile flag & prefers-reduced-motion media query
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMqChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq?.addEventListener?.('change', onMqChange);

    return () => {
      window.removeEventListener('resize', onResize);
      mq?.removeEventListener?.('change', onMqChange);
    };
  }, []);

  // Unlock subtle Web Audio ambient studio hum on first user gesture
  useEffect(() => {
    const unlock = () => {
      soundEngine.unlockAndStartAmbient();
    };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Expose station & mode on document body for accessibility & testing hooks
  useEffect(() => {
    document.body.dataset.station = station;
    document.body.dataset.renderMode = webglFailed ? '2d' : '3d';
  }, [station, webglFailed]);

  const spawnFlyingPiece = useCallback(
    (drawer: DrawerId, direction: 'to-phone' | 'to-drawer', colorHex: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const ev: FlyingPieceEvent = {
        id,
        drawer,
        direction,
        colorHex,
        createdAt: Date.now(),
      };
      setFlyingEvents((prev) => [...prev.slice(-4), ev]);
      window.setTimeout(() => {
        setFlyingEvents((prev) => prev.filter((item) => item.id !== id));
      }, 720);
    },
    []
  );

  const navigateToStation = useCallback(
    (next: StationId) => {
      setStation(next);
      soundEngine.playStationGlide();
      if (webglFailed) {
        const el = document.getElementById(next);
        el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion, webglFailed]
  );

  const handleNavClick = useCallback(
    (target: NavStationId) => {
      navigateToStation(target);
    },
    [navigateToStation]
  );

  // Wheel scroll navigation between 3D stations (only when scrolling outside scrollable panels)
  useEffect(() => {
    if (webglFailed) return;
    const onWheel = (e: WheelEvent) => {
      if (loading) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('.custom-scrollbar')) return;
      if (Math.abs(e.deltaY) < 34) return;

      const now = Date.now();
      if (now - wheelLockRef.current < 750) return;
      wheelLockRef.current = now;

      const dir: 1 | -1 = e.deltaY > 0 ? 1 : -1;
      const next = getAdjacentStation(station, dir);
      if (next !== station) {
        navigateToStation(next);
      }
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [loading, navigateToStation, station, webglFailed]);

  // Keyboard navigation between stations (PageDown/PageUp)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'PageDown') {
        const next = getAdjacentStation(station, 1);
        if (next !== station) navigateToStation(next);
      } else if (e.key === 'PageUp') {
        const prev = getAdjacentStation(station, -1);
        if (prev !== station) navigateToStation(prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigateToStation, station]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handleToggleDrawer = useCallback((drawer: DrawerId) => {
    setOpenDrawer((prev) => {
      const next = prev === drawer ? null : drawer;
      soundEngine.playDrawerClick(next !== null);
      return next;
    });
  }, []);

  const handleToggleScreen = useCallback(
    (screenId: ScreenPieceId) => {
      const meta = SCREEN_PIECES.find((s) => s.id === screenId);
      setProposal((prev) => {
        const { next, action } = toggleScreenPiece(prev, screenId);
        if (action === 'added') {
          soundEngine.playPieceDrop();
          spawnFlyingPiece('telas', 'to-phone', meta?.accentHex ?? '#FAD440');
        } else {
          soundEngine.playPieceRemove();
          spawnFlyingPiece('telas', 'to-drawer', meta?.accentHex ?? '#7C3AED');
        }
        return next;
      });
    },
    [spawnFlyingPiece]
  );

  const handleReorderScreen = useCallback((fromIdx: number, toIdx: number) => {
    soundEngine.playStyleSwitch();
    setProposal((prev) => reorderScreenPiece(prev, fromIdx, toIdx));
  }, []);

  const handleSelectScreenPreview = useCallback((screenId: ScreenPieceId) => {
    soundEngine.playStyleSwitch();
    setProposal((prev) => setActivePreviewScreen(prev, screenId));
  }, []);

  const handleSetTheme = useCallback(
    (theme: ThemeMode) => {
      soundEngine.playStyleSwitch();
      setProposal((prev) => {
        spawnFlyingPiece(
          'estilo',
          'to-phone',
          theme === 'escuro' ? '#7C3AED' : '#FFF6E5'
        );
        return setThemeMode(prev, theme);
      });
    },
    [spawnFlyingPiece]
  );

  const handleSetAccentColor = useCallback(
    (color: AccentColorId) => {
      soundEngine.playPieceDrop();
      const hex = getAccentMeta(color).hex;
      spawnFlyingPiece('estilo', 'to-phone', hex);
      setProposal((prev) => setAccentColor(prev, color));
    },
    [spawnFlyingPiece]
  );

  const handleSetButtonStyle = useCallback(
    (style: ButtonStyleId) => {
      soundEngine.playStyleSwitch();
      spawnFlyingPiece('estilo', 'to-phone', '#FAD440');
      setProposal((prev) => setButtonStyle(prev, style));
    },
    [spawnFlyingPiece]
  );

  const handleSetFontSize = useCallback(
    (size: FontSizeId) => {
      soundEngine.playStyleSwitch();
      spawnFlyingPiece('estilo', 'to-phone', '#FAD440');
      setProposal((prev) => setFontSize(prev, size));
    },
    [spawnFlyingPiece]
  );

  const handleToggleExtra = useCallback(
    (extraId: ExtraPieceId) => {
      setProposal((prev) => {
        const { next, action } = toggleExtraPiece(prev, extraId);
        if (action === 'added') {
          soundEngine.playPieceDrop();
          spawnFlyingPiece('extras', 'to-phone', '#FAD440');
        } else {
          soundEngine.playPieceRemove();
          spawnFlyingPiece('extras', 'to-drawer', '#7C3AED');
        }
        return next;
      });
    },
    [spawnFlyingPiece]
  );

  const handleUpdateIdentity = useCallback(
    (patch: { appName?: string; visitorName?: string }) => {
      setProposal((prev) => updateProposalIdentity(prev, patch));
    },
    []
  );

  const handleSubmitProposal = useCallback(() => {
    soundEngine.playPieceDrop();
    setProposal((prev) => ({ ...prev, submitted: true }));
  }, []);

  const handleSelectService = useCallback((id: ServiceItem['id']) => {
    setSelectedServiceId((prev) => {
      if (prev !== id) soundEngine.playStyleSwitch();
      return id;
    });
  }, []);

  const handleSelectProcessStep = useCallback((idx: number) => {
    setActiveProcessIndex((prev) => {
      if (prev !== idx) soundEngine.playStyleSwitch();
      return idx;
    });
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-[#120E26] text-[#FFF6E5]">
      {loading && (
        <LoadingSplash
          onComplete={() => setLoading(false)}
          reducedMotion={reducedMotion}
        />
      )}

      <Header
        station={station}
        onNavigate={handleNavClick}
        muted={muted}
        onToggleMute={handleToggleMute}
        is2DMode={webglFailed}
      />

      {webglFailed ? (
        <Fallback2DExperience
          station={station}
          onNavigate={handleNavClick}
          selectedServiceId={selectedServiceId}
          onSelectService={handleSelectService}
          activeProcessIndex={activeProcessIndex}
          onSelectProcessStep={handleSelectProcessStep}
          proposal={proposal}
          openDrawer={openDrawer}
          onToggleDrawer={handleToggleDrawer}
          onToggleScreen={handleToggleScreen}
          onReorderScreen={handleReorderScreen}
          onSelectScreenPreview={handleSelectScreenPreview}
          onSetTheme={handleSetTheme}
          onSetAccentColor={handleSetAccentColor}
          onSetButtonStyle={handleSetButtonStyle}
          onSetFontSize={handleSetFontSize}
          onToggleExtra={handleToggleExtra}
          onUpdateIdentity={handleUpdateIdentity}
          onSubmitProposal={handleSubmitProposal}
          onViewProposal={() => navigateToStation('resumo')}
        />
      ) : (
        <>
          <PixelNexoCanvas
            station={station}
            isMobile={isMobile}
            isSoftwareGl={webglCaps.isSoftwareGl}
            reducedMotion={reducedMotion}
            selectedServiceId={selectedServiceId}
            onSelectService={handleSelectService}
            activeProcessIndex={activeProcessIndex}
            onSelectProcessStep={handleSelectProcessStep}
            proposal={proposal}
            openDrawer={openDrawer}
            onToggleDrawer={handleToggleDrawer}
            onSelectScreenPreview={handleSelectScreenPreview}
            flyingEvents={flyingEvents}
            onContextLost={() => setWebglFailed(true)}
          />

          <StationOverlays
            station={station}
            onNavigate={handleNavClick}
            selectedServiceId={selectedServiceId}
            onSelectService={handleSelectService}
            activeProcessIndex={activeProcessIndex}
            onSelectProcessStep={handleSelectProcessStep}
          />

          {station === 'oficina' && (
            <WorkshopDock
              proposal={proposal}
              openDrawer={openDrawer}
              onToggleDrawer={handleToggleDrawer}
              onToggleScreen={handleToggleScreen}
              onReorderScreen={handleReorderScreen}
              onSelectScreenPreview={handleSelectScreenPreview}
              onSetTheme={handleSetTheme}
              onSetAccentColor={handleSetAccentColor}
              onSetButtonStyle={handleSetButtonStyle}
              onSetFontSize={handleSetFontSize}
              onToggleExtra={handleToggleExtra}
              onViewProposal={() => navigateToStation('resumo')}
            />
          )}

          {station === 'resumo' && (
            <ProposalSummaryOverlay
              proposal={proposal}
              onUpdateIdentity={handleUpdateIdentity}
              onSubmitProposal={handleSubmitProposal}
              onBackToWorkshop={() => navigateToStation('oficina')}
            />
          )}
        </>
      )}
    </div>
  );
}
