export type StationId =
  | 'inicio'
  | 'servicos'
  | 'processo'
  | 'oficina'
  | 'resumo'
  | 'contato';

export type NavStationId = 'inicio' | 'servicos' | 'processo' | 'oficina' | 'contato';

export type DrawerId = 'telas' | 'estilo' | 'extras';

export type ScreenPieceId =
  | 'login'
  | 'inicial'
  | 'agenda'
  | 'catalogo'
  | 'pedidos'
  | 'pagamentos'
  | 'perfil'
  | 'contato';

export type ThemeMode = 'escuro' | 'claro';

export type AccentColorId = 'amarelo' | 'violeta' | 'verde' | 'azul' | 'vermelho';

export type ButtonStyleId = 'arredondados' | 'retos';

export type FontSizeId = 'padrao' | 'grandes';

export type ExtraPieceId =
  | 'mapa'
  | 'galeria'
  | 'whatsapp'
  | 'notificacoes'
  | 'busca'
  | 'banner';

export interface VisualStyleConfig {
  theme: ThemeMode;
  accentColor: AccentColorId;
  buttonStyle: ButtonStyleId;
  fontSize: FontSizeId;
}

export interface WorkshopProposalState {
  screens: ScreenPieceId[];
  activePreviewScreen: ScreenPieceId;
  style: VisualStyleConfig;
  extras: ExtraPieceId[];
  appName: string;
  visitorName: string;
  submitted: boolean;
}

export interface ScreenPieceMeta {
  id: ScreenPieceId;
  label: string;
  shortLabel: string;
  description: string;
  accentHex: string;
}

export interface AccentColorMeta {
  id: AccentColorId;
  label: string;
  hex: string;
  contrastTextHex: string;
}

export interface ExtraPieceMeta {
  id: ExtraPieceId;
  label: string;
  shortLabel: string;
  positionHint: string;
}

export interface ServiceItem {
  id: 'sites' | 'aplicativos' | 'paineis' | 'radio';
  title: string;
  tagline: string;
  description: string;
  worldX: number;
}

export interface ProcessStep {
  id: 'ideia' | 'desenho' | 'construcao' | 'no-ar';
  index: string;
  title: string;
  summary: string;
  worldX: number;
  worldZ: number;
}

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

export interface FlyingPieceEvent {
  id: string;
  drawer: DrawerId;
  direction: 'to-phone' | 'to-drawer';
  colorHex: string;
  createdAt: number;
}
