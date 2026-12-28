import type {
  AccentColorMeta,
  CameraPose,
  ExtraPieceMeta,
  NavStationId,
  ProcessStep,
  ScreenPieceMeta,
  ServiceItem,
  StationId,
} from '../types/workshop';

export const APP_VERSION = 'v0.1.0';

export const STUDIO_CONTACT = {
  city: 'Caetité, Bahia',
  email: 'contato@pixelnexo.com.br',
  whatsappDisplay: '(77) 99999-0100',
  slogan: 'Sua ideia. Em movimento.',
};

export const NAV_STATIONS: { id: NavStationId; label: string }[] = [
  { id: 'inicio', label: 'Início' },
  { id: 'servicos', label: 'Serviços' },
  { id: 'processo', label: 'Processo' },
  { id: 'oficina', label: 'Oficina' },
  { id: 'contato', label: 'Contato' },
];

export const STATION_ORDER: NavStationId[] = [
  'inicio',
  'servicos',
  'processo',
  'oficina',
  'contato',
];

export const STATION_CAMERA_POSES: Record<StationId, CameraPose> = {
  inicio: {
    position: [0, 2.35, 11.4],
    target: [0, 1.85, 0],
  },
  servicos: {
    position: [0, 2.55, -8.8],
    target: [0, 1.8, -19.8],
  },
  processo: {
    position: [0.4, 2.75, -31.8],
    target: [0, 1.65, -43.5],
  },
  oficina: {
    position: [0.3, 2.35, -58.4],
    target: [0.25, 1.55, -65.2],
  },
  resumo: {
    position: [1.55, 2.15, -58.8],
    target: [1.3, 1.98, -65.2],
  },
  contato: {
    position: [0, 2.35, -81.8],
    target: [0, 1.85, -91.5],
  },
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'sites',
    title: 'Sites',
    tagline: 'Páginas rápidas, bonitas e feitas para converter visitas em contatos.',
    description:
      'Portais institucionais, páginas de lançamento e vitrines digitais pensadas para o celular e o computador.',
    worldX: -4.2,
  },
  {
    id: 'aplicativos',
    title: 'Aplicativos',
    tagline: 'Seu negócio na palma da mão do cliente, simples de usar todo dia.',
    description:
      'Catálogos, agendamentos, pedidos e áreas exclusivas desenhados sob medida para a sua rotina.',
    worldX: -1.4,
  },
  {
    id: 'paineis',
    title: 'Painéis e sistemas',
    tagline: 'Controle visual de vendas, equipe e tarefas em um só lugar.',
    description:
      'Sistemas internos e automações sob medida que eliminam planilhas soltas e retrabalho.',
    worldX: 1.4,
  },
  {
    id: 'radio',
    title: 'Rádio e conteúdo',
    tagline: 'Presença digital para emissoras, portais de notícias e produtores.',
    description:
      'Player ao vivo, grade de programação, notícias atualizadas e integração direta com a audiência.',
    worldX: 4.2,
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    id: 'ideia',
    index: '01',
    title: 'Ideia',
    summary: 'Conversamos sobre o seu objetivo e organizamos o que o projeto precisa resolver primeiro.',
    worldX: -4.35,
    worldZ: -41.5,
  },
  {
    id: 'desenho',
    index: '02',
    title: 'Desenho',
    summary: 'Montamos o visual das telas com cores, botões e caminhos claros antes de escrever uma linha.',
    worldX: -1.45,
    worldZ: -43.0,
  },
  {
    id: 'construcao',
    index: '03',
    title: 'Construção',
    summary: 'Transformamos o desenho em site, aplicativo ou painel rápido, seguro e fácil de manter.',
    worldX: 1.45,
    worldZ: -44.5,
  },
  {
    id: 'no-ar',
    index: '04',
    title: 'No ar',
    summary: 'Publicamos com acompanhamento de perto para você começar a usar com tranquilidade.',
    worldX: 4.35,
    worldZ: -46.0,
  },
];

export const SCREEN_PIECES: ScreenPieceMeta[] = [
  {
    id: 'login',
    label: 'Tela de entrada (login)',
    shortLabel: 'Entrada',
    description: 'Acesso com e-mail, senha ou telefone',
    accentHex: '#FAD440',
  },
  {
    id: 'inicial',
    label: 'Tela inicial',
    shortLabel: 'Início',
    description: 'Vitrine principal com destaques e atalhos',
    accentHex: '#7C3AED',
  },
  {
    id: 'agenda',
    label: 'Agenda / calendário',
    shortLabel: 'Agenda',
    description: 'Escolha de dias, horários e compromissos',
    accentHex: '#38BDF8',
  },
  {
    id: 'catalogo',
    label: 'Catálogo / lista de produtos ou serviços',
    shortLabel: 'Catálogo',
    description: 'Vitrine organizada com fotos e preços',
    accentHex: '#34D399',
  },
  {
    id: 'pedidos',
    label: 'Tela de pedidos / carrinho',
    shortLabel: 'Pedidos',
    description: 'Itens escolhidos, quantidades e resumo',
    accentHex: '#FB923C',
  },
  {
    id: 'pagamentos',
    label: 'Pagamentos',
    shortLabel: 'Pagamentos',
    description: 'Pix, cartão e confirmação do pedido',
    accentHex: '#A78BFA',
  },
  {
    id: 'perfil',
    label: 'Perfil do cliente',
    shortLabel: 'Perfil',
    description: 'Dados salvos, histórico e preferências',
    accentHex: '#F472B6',
  },
  {
    id: 'contato',
    label: 'Fale conosco / WhatsApp',
    shortLabel: 'Fale conosco',
    description: 'Atendimento direto, endereço e horários',
    accentHex: '#4ADE80',
  },
];

export const ACCENT_COLORS: AccentColorMeta[] = [
  {
    id: 'amarelo',
    label: 'Amarelo',
    hex: '#FAD440',
    contrastTextHex: '#120E26',
  },
  {
    id: 'violeta',
    label: 'Violeta',
    hex: '#7C3AED',
    contrastTextHex: '#FFF6E5',
  },
  {
    id: 'verde',
    label: 'Verde',
    hex: '#10B981',
    contrastTextHex: '#07241B',
  },
  {
    id: 'azul',
    label: 'Azul',
    hex: '#3B82F6',
    contrastTextHex: '#FFF6E5',
  },
  {
    id: 'vermelho',
    label: 'Vermelho',
    hex: '#EF4444',
    contrastTextHex: '#FFF6E5',
  },
];

export const EXTRA_PIECES: ExtraPieceMeta[] = [
  {
    id: 'busca',
    label: 'Busca no topo',
    shortLabel: 'Busca',
    positionHint: 'Topo da tela inicial',
  },
  {
    id: 'notificacoes',
    label: 'Notificações (sino)',
    shortLabel: 'Sino',
    positionHint: 'Canto superior direito',
  },
  {
    id: 'banner',
    label: 'Banner de promoção',
    shortLabel: 'Banner',
    positionHint: 'Destaque logo abaixo do topo',
  },
  {
    id: 'mapa',
    label: 'Mapa',
    shortLabel: 'Mapa',
    positionHint: 'Bloco de localização na tela inicial',
  },
  {
    id: 'galeria',
    label: 'Galeria de fotos',
    shortLabel: 'Galeria',
    positionHint: 'Grade visual de imagens na tela inicial',
  },
  {
    id: 'whatsapp',
    label: 'Botão de WhatsApp flutuante',
    shortLabel: 'WhatsApp',
    positionHint: 'Canto inferior direito flutuante',
  },
];
