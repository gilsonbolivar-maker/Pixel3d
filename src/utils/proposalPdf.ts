import { jsPDF } from 'jspdf';
import {
  APP_VERSION,
  EXTRA_PIECES,
  SCREEN_PIECES,
  STUDIO_CONTACT,
} from '../data/studioContent';
import { getAccentMeta, slugifyFilename } from '../state/workshopStore';
import type { WorkshopProposalState } from '../types/workshop';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function downloadProposalPdf(proposal: WorkshopProposalState): string {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const accent = getAccentMeta(proposal.style.accentColor);
  const [ar, ag, ab] = hexToRgb(accent.hex);
  const appTitle = proposal.appName.trim() || 'Meu Aplicativo';
  const visitor = proposal.visitorName.trim() || 'Visitante';
  const dateStr = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date());

  // Header band
  doc.setFillColor(18, 14, 38);
  doc.rect(0, 0, pageWidth, 42, 'F');

  // Accent stripe under header
  doc.setFillColor(250, 212, 64);
  doc.rect(0, 42, pageWidth, 1.8, 'F');

  // Brand lockup
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(255, 246, 229);
  doc.text('PIXEL', 18, 19);
  const pixelWidth = doc.getTextWidth('PIXEL ');
  doc.setTextColor(250, 212, 64);
  doc.text('NEXO', 18 + pixelWidth, 19);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(182, 176, 210);
  doc.text(
    `${STUDIO_CONTACT.slogan}  |  ${STUDIO_CONTACT.city}  |  ${STUDIO_CONTACT.email}`,
    18,
    27
  );
  doc.text(`Oficina Visual ${APP_VERSION}  |  Gerado em ${dateStr}`, 18, 34);

  // Proposal title block
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(18, 14, 38);
  doc.text(`Proposta de layout — ${appTitle}`, 18, 56);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(75, 70, 102);
  doc.text(`Solicitante: ${visitor}`, 18, 63);

  // Divider
  doc.setDrawColor(226, 224, 238);
  doc.setLineWidth(0.4);
  doc.line(18, 68, pageWidth - 18, 68);

  // Left column (details) x: 18..126, Right column (phone mockup) x: 136..192
  let y = 78;

  // Section 1: Telas escolhidas
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(18, 14, 38);
  doc.text('1. Telas escolhidas (ordem de navegação)', 18, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  if (proposal.screens.length === 0) {
    doc.setTextColor(120, 115, 145);
    doc.text('Nenhuma tela selecionada.', 22, y);
    y += 7;
  } else {
    proposal.screens.forEach((screenId, index) => {
      const meta = SCREEN_PIECES.find((s) => s.id === screenId);
      if (!meta) return;
      doc.setTextColor(124, 58, 237);
      doc.setFont('helvetica', 'bold');
      doc.text(`${String(index + 1).padStart(2, '0')}.`, 20, y);

      doc.setTextColor(28, 24, 54);
      doc.setFont('helvetica', 'bold');
      doc.text(meta.label, 29, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(96, 92, 122);
      doc.text(meta.description, 29, y + 4.2);

      doc.setFontSize(10);
      y += 10.5;
    });
  }

  y += 4;

  // Section 2: Estilo visual
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(18, 14, 38);
  doc.text('2. Estilo visual', 18, y);
  y += 7;

  const styleRows: [string, string][] = [
    ['Tema', proposal.style.theme === 'escuro' ? 'Tema escuro' : 'Tema claro'],
    ['Cor principal', `${accent.label} (${accent.hex})`],
    [
      'Formato dos botões',
      proposal.style.buttonStyle === 'arredondados'
        ? 'Botões arredondados'
        : 'Botões retos',
    ],
    [
      'Tamanho das letras',
      proposal.style.fontSize === 'grandes' ? 'Letras grandes' : 'Letras padrão',
    ],
  ];

  styleRows.forEach(([label, value], idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(75, 70, 102);
    doc.text(`${label}:`, 20, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(18, 14, 38);
    if (idx === 1) {
      doc.setFillColor(ar, ag, ab);
      doc.roundedRect(58, y - 3.2, 4, 4, 1, 1, 'F');
      doc.text(value, 64, y);
    } else {
      doc.text(value, 58, y);
    }
    y += 6.5;
  });

  y += 5;

  // Section 3: Extras visuais
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(18, 14, 38);
  doc.text('3. Extras visuais na tela inicial', 18, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.8);
  if (proposal.extras.length === 0) {
    doc.setTextColor(120, 115, 145);
    doc.text('Nenhum extra visual selecionado.', 20, y);
  } else {
    proposal.extras.forEach((extraId) => {
      const meta = EXTRA_PIECES.find((e) => e.id === extraId);
      if (!meta) return;
      doc.setFillColor(ar, ag, ab);
      doc.circle(21.5, y - 1.2, 1.2, 'F');
      doc.setTextColor(18, 14, 38);
      doc.text(`${meta.label}`, 25.5, y);
      doc.setFontSize(8.5);
      doc.setTextColor(110, 105, 136);
      doc.text(`(${meta.positionHint})`, 25.5 + doc.getTextWidth(meta.label) + 3, y);
      doc.setFontSize(9.8);
      y += 6.5;
    });
  }

  // Right column: Vector Miniature Mockup of the configured phone
  const px = 136;
  const py = 76;
  const pw = 56;
  const ph = 112;
  const isDark = proposal.style.theme === 'escuro';
  const btnRadius = proposal.style.buttonStyle === 'arredondados' ? 3.5 : 0.8;

  // Outer chassis
  doc.setFillColor(27, 20, 64);
  doc.roundedRect(px, py, pw, ph, 7, 7, 'F');
  doc.setDrawColor(124, 58, 237);
  doc.setLineWidth(0.5);
  doc.roundedRect(px, py, pw, ph, 7, 7, 'S');

  // Inner display
  const sx = px + 3;
  const sy = py + 4;
  const sw = pw - 6;
  const sh = ph - 8;
  doc.setFillColor(isDark ? 18 : 250, isDark ? 15 : 249, isDark ? 36 : 252);
  doc.roundedRect(sx, sy, sw, sh, 4.5, 4.5, 'F');

  // Dynamic island
  doc.setFillColor(12, 10, 24);
  doc.roundedRect(sx + sw / 2 - 7, sy + 2.2, 14, 2.6, 1.3, 1.3, 'F');

  // App top bar inside phone
  let cy = sy + 9.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(proposal.style.fontSize === 'grandes' ? 8.5 : 7.5);
  doc.setTextColor(isDark ? 255 : 22, isDark ? 246 : 18, isDark ? 229 : 46);
  doc.text(appTitle.slice(0, 18), sx + 4, cy);

  if (proposal.extras.includes('notificacoes')) {
    doc.setFillColor(ar, ag, ab);
    doc.circle(sx + sw - 5.5, cy - 1.2, 2.2, 'F');
  }
  cy += 4;

  // Search bar extra
  if (proposal.extras.includes('busca')) {
    doc.setFillColor(isDark ? 34 : 236, isDark ? 28 : 234, isDark ? 64 : 244);
    doc.roundedRect(sx + 4, cy, sw - 8, 6.2, btnRadius, btnRadius, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.2);
    doc.setTextColor(145, 140, 170);
    doc.text('Buscar no aplicativo...', sx + 6.5, cy + 4.1);
    cy += 8.8;
  }

  // Promo banner extra
  if (proposal.extras.includes('banner')) {
    doc.setFillColor(ar, ag, ab);
    doc.roundedRect(sx + 4, cy, sw - 8, 14, btnRadius, btnRadius, 'F');
    const [tr, tg, tb] = hexToRgb(accent.contrastTextHex);
    doc.setTextColor(tr, tg, tb);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(proposal.style.fontSize === 'grandes' ? 7.8 : 6.8);
    doc.text('Destaque & Promoção', sx + 7, cy + 6.2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(5.8);
    doc.text('Ofertas especiais para clientes', sx + 7, cy + 10.6);
    cy += 17;
  }

  // Quick screen cards
  doc.setFillColor(isDark ? 31 : 238, isDark ? 25 : 236, isDark ? 58 : 246);
  doc.roundedRect(sx + 4, cy, (sw - 10) / 2, 13, btnRadius, btnRadius, 'F');
  doc.roundedRect(
    sx + 6 + (sw - 10) / 2,
    cy,
    (sw - 10) / 2,
    13,
    btnRadius,
    btnRadius,
    'F'
  );
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.8);
  doc.setTextColor(isDark ? 235 : 35, isDark ? 230 : 30, isDark ? 250 : 60);
  const firstScreen =
    SCREEN_PIECES.find((s) => s.id === proposal.screens[0])?.shortLabel ?? 'Início';
  const secondScreen =
    SCREEN_PIECES.find((s) => s.id === proposal.screens[1])?.shortLabel ?? 'Catálogo';
  doc.text(firstScreen, sx + 6.5, cy + 7.5);
  doc.text(secondScreen, sx + 8.5 + (sw - 10) / 2, cy + 7.5);
  cy += 16;

  // Map extra
  if (proposal.extras.includes('mapa') && cy < sy + sh - 22) {
    doc.setFillColor(isDark ? 26 : 224, isDark ? 42 : 238, isDark ? 62 : 236);
    doc.roundedRect(sx + 4, cy, sw - 8, 15, btnRadius, btnRadius, 'F');
    doc.setDrawColor(ar, ag, ab);
    doc.setLineWidth(0.3);
    doc.line(sx + 8, cy + 12, sx + sw - 10, cy + 4);
    doc.setFillColor(ar, ag, ab);
    doc.circle(sx + sw / 2, cy + 7.5, 2, 'F');
    doc.setFontSize(5.5);
    doc.setTextColor(isDark ? 210 : 40, isDark ? 225 : 60, isDark ? 245 : 80);
    doc.text('Mapa interativo', sx + 6.5, cy + 4.5);
    cy += 17.5;
  }

  // Photo gallery extra
  if (proposal.extras.includes('galeria') && cy < sy + sh - 16) {
    const thumbW = (sw - 12) / 3;
    for (let i = 0; i < 3; i++) {
      doc.setFillColor(
        isDark ? 42 + i * 10 : 220 - i * 10,
        isDark ? 32 + i * 6 : 218 - i * 8,
        isDark ? 76 + i * 12 : 238
      );
      doc.roundedRect(sx + 4 + i * (thumbW + 2), cy, thumbW, 11, btnRadius, btnRadius, 'F');
    }
    cy += 13.5;
  }

  // Primary CTA button inside phone
  const btnY = Math.min(cy + 1, sy + sh - 18);
  doc.setFillColor(ar, ag, ab);
  doc.roundedRect(sx + 4, btnY, sw - 8, 7.5, btnRadius, btnRadius, 'F');
  const [cr, cg, cb] = hexToRgb(accent.contrastTextHex);
  doc.setTextColor(cr, cg, cb);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.2);
  doc.text('Ação principal', sx + sw / 2, btnY + 4.8, { align: 'center' });

  // Floating WhatsApp button
  if (proposal.extras.includes('whatsapp')) {
    doc.setFillColor(37, 211, 102);
    doc.circle(sx + sw - 7.5, sy + sh - 12.5, 3.6, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(5.5);
    doc.text('W', sx + sw - 7.5, sy + sh - 11.1, { align: 'center' });
  }

  // Bottom nav bar inside phone
  doc.setFillColor(isDark ? 25 : 238, isDark ? 20 : 236, isDark ? 48 : 246);
  doc.rect(sx + 2, sy + sh - 7, sw - 4, 5.5, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(115, 110, 145);
  doc.text('Prévia visual do layout', px + pw / 2, py + ph + 6, { align: 'center' });

  // Footer
  doc.setDrawColor(226, 224, 238);
  doc.line(18, pageHeight - 20, pageWidth - 18, pageHeight - 20);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(110, 105, 136);
  doc.text(
    `Documento gerado na Oficina PixelNexo (${APP_VERSION}) — proposta visual de layout sem compromisso técnico.`,
    18,
    pageHeight - 13
  );
  doc.text(STUDIO_CONTACT.email, pageWidth - 18, pageHeight - 13, { align: 'right' });

  const filename = `proposta-pixelnexo-${slugifyFilename(appTitle)}.pdf`;
  doc.save(filename);
  return filename;
}
