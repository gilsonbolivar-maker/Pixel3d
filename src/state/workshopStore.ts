import { ACCENT_COLORS, STATION_CAMERA_POSES, STATION_ORDER } from '../data/studioContent';
import type {
  AccentColorId,
  AccentColorMeta,
  ButtonStyleId,
  CameraPose,
  ExtraPieceId,
  FontSizeId,
  NavStationId,
  ScreenPieceId,
  StationId,
  ThemeMode,
  WorkshopProposalState,
} from '../types/workshop';

export function createInitialProposal(): WorkshopProposalState {
  return {
    screens: ['inicial', 'catalogo'],
    activePreviewScreen: 'inicial',
    style: {
      theme: 'escuro',
      accentColor: 'amarelo',
      buttonStyle: 'arredondados',
      fontSize: 'padrao',
    },
    extras: ['busca', 'whatsapp'],
    appName: '',
    visitorName: '',
    submitted: false,
  };
}

export function toggleScreenPiece(
  state: WorkshopProposalState,
  screenId: ScreenPieceId
): { next: WorkshopProposalState; action: 'added' | 'removed' } {
  const exists = state.screens.includes(screenId);
  if (exists) {
    const nextScreens = state.screens.filter((id) => id !== screenId);
    const nextActive =
      state.activePreviewScreen === screenId
        ? nextScreens[0] ?? 'inicial'
        : state.activePreviewScreen;
    return {
      action: 'removed',
      next: {
        ...state,
        screens: nextScreens,
        activePreviewScreen: nextActive,
        submitted: false,
      },
    };
  }

  return {
    action: 'added',
    next: {
      ...state,
      screens: [...state.screens, screenId],
      activePreviewScreen: screenId,
      submitted: false,
    },
  };
}

export function reorderScreenPiece(
  state: WorkshopProposalState,
  fromIndex: number,
  toIndex: number
): WorkshopProposalState {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= state.screens.length ||
    toIndex >= state.screens.length ||
    fromIndex === toIndex
  ) {
    return state;
  }

  const nextScreens = [...state.screens];
  const [moved] = nextScreens.splice(fromIndex, 1);
  nextScreens.splice(toIndex, 0, moved);

  return {
    ...state,
    screens: nextScreens,
    submitted: false,
  };
}

export function setActivePreviewScreen(
  state: WorkshopProposalState,
  screenId: ScreenPieceId
): WorkshopProposalState {
  return {
    ...state,
    activePreviewScreen: screenId,
  };
}

export function setThemeMode(
  state: WorkshopProposalState,
  theme: ThemeMode
): WorkshopProposalState {
  return {
    ...state,
    style: { ...state.style, theme },
    submitted: false,
  };
}

export function setAccentColor(
  state: WorkshopProposalState,
  accentColor: AccentColorId
): WorkshopProposalState {
  return {
    ...state,
    style: { ...state.style, accentColor },
    submitted: false,
  };
}

export function setButtonStyle(
  state: WorkshopProposalState,
  buttonStyle: ButtonStyleId
): WorkshopProposalState {
  return {
    ...state,
    style: { ...state.style, buttonStyle },
    submitted: false,
  };
}

export function setFontSize(
  state: WorkshopProposalState,
  fontSize: FontSizeId
): WorkshopProposalState {
  return {
    ...state,
    style: { ...state.style, fontSize },
    submitted: false,
  };
}

export function toggleExtraPiece(
  state: WorkshopProposalState,
  extraId: ExtraPieceId
): { next: WorkshopProposalState; action: 'added' | 'removed' } {
  const exists = state.extras.includes(extraId);
  if (exists) {
    return {
      action: 'removed',
      next: {
        ...state,
        extras: state.extras.filter((id) => id !== extraId),
        submitted: false,
      },
    };
  }

  return {
    action: 'added',
    next: {
      ...state,
      extras: [...state.extras, extraId],
      activePreviewScreen: 'inicial',
      submitted: false,
    },
  };
}

export function updateProposalIdentity(
  state: WorkshopProposalState,
  patch: { appName?: string; visitorName?: string }
): WorkshopProposalState {
  return {
    ...state,
    appName: patch.appName !== undefined ? patch.appName : state.appName,
    visitorName: patch.visitorName !== undefined ? patch.visitorName : state.visitorName,
    submitted: false,
  };
}

export interface ProposalValidationResult {
  valid: boolean;
  errors: {
    appName?: string;
    visitorName?: string;
    screens?: string;
  };
}

export function validateProposal(state: WorkshopProposalState): ProposalValidationResult {
  const errors: ProposalValidationResult['errors'] = {};
  if (!state.appName.trim()) {
    errors.appName = 'Informe o nome do seu aplicativo.';
  }
  if (!state.visitorName.trim()) {
    errors.visitorName = 'Informe o seu nome para identificar a proposta.';
  }
  if (state.screens.length === 0) {
    errors.screens = 'Escolha pelo menos uma tela na Gaveta 1.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function getAccentMeta(accentId: AccentColorId): AccentColorMeta {
  return ACCENT_COLORS.find((item) => item.id === accentId) ?? ACCENT_COLORS[0];
}

export function getCameraPoseForStation(
  station: StationId,
  isMobile: boolean
): CameraPose {
  const base = STATION_CAMERA_POSES[station];
  if (!isMobile) {
    return base;
  }

  // Mobile: camera slightly closer on hero/workshop and wider framing on services/process
  if (station === 'inicio') {
    return {
      position: [0, 2.25, 10.2],
      target: [0, 1.8, 0],
    };
  }
  if (station === 'servicos') {
    return {
      position: [0, 2.9, -6.5],
      target: [0, 1.75, -19.8],
    };
  }
  if (station === 'oficina') {
    return {
      position: [0, 2.25, -58.2],
      target: [0, 1.9, -65.2],
    };
  }
  if (station === 'resumo') {
    return {
      position: [0, 2.35, -58.4],
      target: [0, 2.0, -65.2],
    };
  }
  return base;
}

export function getAdjacentStation(
  current: StationId,
  direction: 1 | -1
): NavStationId {
  const normalized: NavStationId = current === 'resumo' ? 'oficina' : current;
  const idx = STATION_ORDER.indexOf(normalized);
  const nextIdx = Math.max(0, Math.min(STATION_ORDER.length - 1, idx + direction));
  return STATION_ORDER[nextIdx];
}

export function slugifyFilename(name: string): string {
  const normalized = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return normalized || 'meu-app';
}
