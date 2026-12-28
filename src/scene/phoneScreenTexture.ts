import * as THREE from 'three';
import { SCREEN_PIECES } from '../data/studioContent';
import { getAccentMeta } from '../state/workshopStore';
import type { ScreenPieceId, WorkshopProposalState } from '../types/workshop';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function paintPhoneScreenCanvas(
  canvas: HTMLCanvasElement,
  proposal: WorkshopProposalState
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;
  const isDark = proposal.style.theme === 'escuro';
  const accent = getAccentMeta(proposal.style.accentColor);
  const btnRadius = proposal.style.buttonStyle === 'arredondados' ? 22 : 6;
  const cardRadius = proposal.style.buttonStyle === 'arredondados' ? 24 : 8;
  const large = proposal.style.fontSize === 'grandes';
  const fontScale = large ? 1.16 : 1;

  const bg = isDark ? '#14102B' : '#F8F7FC';
  const surface = isDark ? '#211B44' : '#FFFFFF';
  const surfaceAlt = isDark ? '#2B2358' : '#ECEAF6';
  const ink = isDark ? '#FFF6E5' : '#171230';
  const muted = isDark ? '#ABA4CA' : '#655F85';
  const border = isDark ? 'rgba(255,246,229,0.12)' : 'rgba(23,18,48,0.1)';

  // Background fill
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle top glow matching accent color
  const topGlow = ctx.createLinearGradient(0, 0, W, 220);
  topGlow.addColorStop(0, accent.hex + (isDark ? '28' : '1E'));
  topGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, W, 220);

  // Status bar
  ctx.fillStyle = muted;
  ctx.font = `600 ${Math.round(18 * fontScale)}px "DM Sans", sans-serif`;
  ctx.fillText('09:41', 34, 46);

  // Dynamic Island pill
  drawRoundedRect(ctx, W / 2 - 58, 22, 116, 30, 15);
  ctx.fillStyle = '#090713';
  ctx.fill();

  // Battery/signal indicators
  drawRoundedRect(ctx, W - 78, 30, 42, 18, 5);
  ctx.strokeStyle = muted;
  ctx.lineWidth = 2;
  ctx.stroke();
  drawRoundedRect(ctx, W - 74, 34, 28, 10, 2);
  ctx.fillStyle = accent.hex;
  ctx.fill();

  // Header title row
  const appLabel = proposal.appName.trim() || 'Seu Aplicativo';
  const activeScreen: ScreenPieceId = proposal.activePreviewScreen || 'inicial';
  const activeMeta =
    SCREEN_PIECES.find((s) => s.id === activeScreen) ?? SCREEN_PIECES[1];

  let y = 98;
  ctx.fillStyle = ink;
  ctx.font = `800 ${Math.round(28 * fontScale)}px "Archivo", sans-serif`;
  ctx.fillText(appLabel.slice(0, 18), 32, y);

  ctx.fillStyle = muted;
  ctx.font = `500 ${Math.round(16 * fontScale)}px "DM Sans", sans-serif`;
  ctx.fillText(activeMeta.shortLabel, 32, y + 26);

  // Extra: Notificações (sino) in top-right
  if (proposal.extras.includes('notificacoes')) {
    drawRoundedRect(ctx, W - 82, y - 28, 50, 50, btnRadius);
    ctx.fillStyle = surface;
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Bell silhouette
    ctx.fillStyle = accent.hex;
    ctx.beginPath();
    ctx.arc(W - 57, y - 5, 10, Math.PI, 0);
    ctx.lineTo(W - 44, y + 7);
    ctx.lineTo(W - 70, y + 7);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(W - 57, y + 10, 4, 0, Math.PI * 2);
    ctx.fill();

    // Unread indicator badge
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(W - 42, y - 16, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  y += 50;

  // Render screen-specific layout or Home + Extras
  if (activeScreen === 'login') {
    // Login screen preview
    y += 40;
    drawRoundedRect(ctx, W / 2 - 42, y, 84, 84, cardRadius);
    ctx.fillStyle = accent.hex;
    ctx.fill();
    ctx.fillStyle = accent.contrastTextHex;
    ctx.font = '800 34px "Archivo", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(appLabel.slice(0, 2).toUpperCase(), W / 2, y + 54);
    ctx.textAlign = 'left';

    y += 116;
    ctx.fillStyle = ink;
    ctx.font = `700 ${Math.round(24 * fontScale)}px "Archivo", sans-serif`;
    ctx.fillText('Entrar na conta', 32, y);
    y += 30;

    // Input fields
    ['E-mail ou telefone', 'Sua senha'].forEach((placeholder) => {
      drawRoundedRect(ctx, 32, y, W - 64, 62, btnRadius);
      ctx.fillStyle = surface;
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = muted;
      ctx.font = `500 ${Math.round(17 * fontScale)}px "DM Sans", sans-serif`;
      ctx.fillText(placeholder, 52, y + 38);
      y += 80;
    });

    // Primary button
    drawRoundedRect(ctx, 32, y + 8, W - 64, 66, btnRadius);
    ctx.fillStyle = accent.hex;
    ctx.fill();
    ctx.fillStyle = accent.contrastTextHex;
    ctx.font = `700 ${Math.round(20 * fontScale)}px "Archivo", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('Entrar agora', W / 2, y + 48);
    ctx.textAlign = 'left';
  } else if (activeScreen === 'agenda') {
    // Calendar / schedule preview
    ctx.fillStyle = ink;
    ctx.font = `700 ${Math.round(21 * fontScale)}px "Archivo", sans-serif`;
    ctx.fillText('Próximos horários', 32, y + 18);
    y += 36;

    const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'];
    const dayW = (W - 64 - 32) / 5;
    days.forEach((d, idx) => {
      const dx = 32 + idx * (dayW + 8);
      drawRoundedRect(ctx, dx, y, dayW, 88, cardRadius * 0.7);
      ctx.fillStyle = idx === 2 ? accent.hex : surface;
      ctx.fill();
      ctx.fillStyle = idx === 2 ? accent.contrastTextHex : muted;
      ctx.font = `600 ${Math.round(14 * fontScale)}px "DM Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(d, dx + dayW / 2, y + 30);
      ctx.fillStyle = idx === 2 ? accent.contrastTextHex : ink;
      ctx.font = `800 ${Math.round(22 * fontScale)}px "Archivo", sans-serif`;
      ctx.fillText(String(12 + idx), dx + dayW / 2, y + 64);
    });
    ctx.textAlign = 'left';
    y += 112;

    const slots = [
      ['09:00', 'Atendimento inicial'],
      ['11:30', 'Revisão de pedido'],
      ['15:00', 'Entrega agendada'],
    ];
    slots.forEach(([time, title]) => {
      drawRoundedRect(ctx, 32, y, W - 64, 86, cardRadius);
      ctx.fillStyle = surface;
      ctx.fill();
      ctx.fillStyle = accent.hex;
      ctx.font = `700 ${Math.round(18 * fontScale)}px "Space Mono", monospace`;
      ctx.fillText(time, 52, y + 36);
      ctx.fillStyle = ink;
      ctx.font = `600 ${Math.round(18 * fontScale)}px "DM Sans", sans-serif`;
      ctx.fillText(title, 52, y + 64);
      y += 102;
    });
  } else if (activeScreen === 'catalogo' || activeScreen === 'pedidos') {
    const isCart = activeScreen === 'pedidos';
    ctx.fillStyle = ink;
    ctx.font = `700 ${Math.round(21 * fontScale)}px "Archivo", sans-serif`;
    ctx.fillText(isCart ? 'Seu carrinho' : 'Destaques do catálogo', 32, y + 18);
    y += 38;

    const items = isCart
      ? [
          ['Combo Especial', '1x · R$ 48,00'],
          ['Entrega Expressa', 'Hoje · R$ 8,00'],
        ]
      : [
          ['Item Destaque 01', 'R$ 49,90'],
          ['Serviço Completo', 'R$ 120,00'],
          ['Kit Personalizado', 'R$ 85,00'],
        ];

    items.forEach(([name, price], i) => {
      drawRoundedRect(ctx, 32, y, W - 64, 112, cardRadius);
      ctx.fillStyle = surface;
      ctx.fill();
      drawRoundedRect(ctx, 48, y + 16, 80, 80, cardRadius * 0.65);
      ctx.fillStyle = i % 2 === 0 ? accent.hex : '#7C3AED';
      ctx.fill();

      ctx.fillStyle = ink;
      ctx.font = `700 ${Math.round(19 * fontScale)}px "Archivo", sans-serif`;
      ctx.fillText(name, 146, y + 48);

      ctx.fillStyle = muted;
      ctx.font = `600 ${Math.round(16 * fontScale)}px "DM Sans", sans-serif`;
      ctx.fillText(price, 146, y + 80);
      y += 128;
    });

    drawRoundedRect(ctx, 32, y + 12, W - 64, 64, btnRadius);
    ctx.fillStyle = accent.hex;
    ctx.fill();
    ctx.fillStyle = accent.contrastTextHex;
    ctx.font = `700 ${Math.round(19 * fontScale)}px "Archivo", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(isCart ? 'Finalizar pedido' : 'Ver todos os itens', W / 2, y + 51);
    ctx.textAlign = 'left';
  } else if (activeScreen === 'pagamentos') {
    ctx.fillStyle = ink;
    ctx.font = `700 ${Math.round(21 * fontScale)}px "Archivo", sans-serif`;
    ctx.fillText('Forma de pagamento', 32, y + 18);
    y += 42;

    // Stylized card
    drawRoundedRect(ctx, 32, y, W - 64, 175, cardRadius);
    const cardGrad = ctx.createLinearGradient(32, y, W - 32, y + 175);
    cardGrad.addColorStop(0, '#7C3AED');
    cardGrad.addColorStop(1, '#26185C');
    ctx.fillStyle = cardGrad;
    ctx.fill();

    ctx.fillStyle = '#FFF6E5';
    ctx.font = '700 18px "Space Mono", monospace';
    ctx.fillText('PIX  ·  CARTÃO', 56, y + 44);
    ctx.font = '700 26px "Space Mono", monospace';
    ctx.fillText('•••• 4029', 56, y + 108);
    ctx.fillStyle = '#FAD440';
    ctx.font = '700 18px "Archivo", sans-serif';
    ctx.fillText('Aprovação instantânea', 56, y + 146);
    y += 205;

    ['Pix com 5% de desconto', 'Cartão de crédito em 3x'].forEach((opt, i) => {
      drawRoundedRect(ctx, 32, y, W - 64, 72, btnRadius);
      ctx.fillStyle = surface;
      ctx.fill();
      ctx.strokeStyle = i === 0 ? accent.hex : border;
      ctx.lineWidth = i === 0 ? 3 : 2;
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.font = `600 ${Math.round(17 * fontScale)}px "DM Sans", sans-serif`;
      ctx.fillText(opt, 54, y + 42);
      y += 90;
    });
  } else if (activeScreen === 'perfil' || activeScreen === 'contato') {
    const isProfile = activeScreen === 'perfil';
    drawRoundedRect(ctx, 32, y + 8, W - 64, 148, cardRadius);
    ctx.fillStyle = surface;
    ctx.fill();

    ctx.fillStyle = accent.hex;
    ctx.beginPath();
    ctx.arc(92, y + 82, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = ink;
    ctx.font = `700 ${Math.round(21 * fontScale)}px "Archivo", sans-serif`;
    ctx.fillText(
      isProfile ? proposal.visitorName.trim() || 'Cliente PixelNexo' : 'Atendimento direto',
      146,
      y + 72
    );
    ctx.fillStyle = muted;
    ctx.font = `500 ${Math.round(16 * fontScale)}px "DM Sans", sans-serif`;
    ctx.fillText(isProfile ? 'Caetité, Bahia' : 'Resposta rápida no WhatsApp', 146, y + 102);
    y += 180;

    const rows = isProfile
      ? ['Meus pedidos recentes', 'Endereços salvos', 'Preferências do app']
      : ['Chamar no WhatsApp', 'Ver horário de funcionamento', 'Traçar rota até a loja'];
    rows.forEach((row) => {
      drawRoundedRect(ctx, 32, y, W - 64, 68, btnRadius);
      ctx.fillStyle = surface;
      ctx.fill();
      ctx.fillStyle = ink;
      ctx.font = `600 ${Math.round(17 * fontScale)}px "DM Sans", sans-serif`;
      ctx.fillText(row, 54, y + 41);
      y += 84;
    });
  } else {
    // HOME SCREEN ('inicial') with live positioned Visual Extras!
    // Extra 1: Busca no topo
    if (proposal.extras.includes('busca')) {
      drawRoundedRect(ctx, 32, y, W - 64, 58, btnRadius);
      ctx.fillStyle = surface;
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Magnifier icon
      ctx.strokeStyle = accent.hex;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(62, y + 27, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(69, y + 34);
      ctx.lineTo(75, y + 40);
      ctx.stroke();

      ctx.fillStyle = muted;
      ctx.font = `500 ${Math.round(17 * fontScale)}px "DM Sans", sans-serif`;
      ctx.fillText('O que você procura hoje?', 90, y + 35);
      y += 78;
    }

    // Extra 2: Banner de promoção
    if (proposal.extras.includes('banner')) {
      drawRoundedRect(ctx, 32, y, W - 64, 134, cardRadius);
      ctx.fillStyle = accent.hex;
      ctx.fill();

      ctx.fillStyle = accent.contrastTextHex;
      ctx.font = `800 ${Math.round(23 * fontScale)}px "Archivo", sans-serif`;
      ctx.fillText('Oferta da semana', 54, y + 52);
      ctx.font = `500 ${Math.round(16 * fontScale)}px "DM Sans", sans-serif`;
      ctx.fillText('Condições especiais no aplicativo', 54, y + 84);

      drawRoundedRect(ctx, 54, y + 96, 132, 26, btnRadius * 0.5);
      ctx.fillStyle = 'rgba(18,14,38,0.18)';
      ctx.fill();
      ctx.fillStyle = accent.contrastTextHex;
      ctx.font = '700 13px "Space Mono", monospace';
      ctx.fillText('APROVEITAR', 74, y + 114);
      y += 154;
    }

    // Screen shortcut cards (reflecting user's chosen screens)
    const quickScreens = proposal.screens.slice(0, 2);
    const tileW = (W - 64 - 16) / 2;
    for (let i = 0; i < 2; i++) {
      const scrId = quickScreens[i];
      const meta = SCREEN_PIECES.find((s) => s.id === scrId);
      const tx = 32 + i * (tileW + 16);
      drawRoundedRect(ctx, tx, y, tileW, 114, cardRadius);
      ctx.fillStyle = surface;
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.stroke();

      drawRoundedRect(ctx, tx + 18, y + 18, 36, 10, 5);
      ctx.fillStyle = i === 0 ? accent.hex : '#7C3AED';
      ctx.fill();

      ctx.fillStyle = ink;
      ctx.font = `700 ${Math.round(18 * fontScale)}px "Archivo", sans-serif`;
      ctx.fillText(meta ? meta.shortLabel : 'Atalho', tx + 18, y + 66);
      ctx.fillStyle = muted;
      ctx.font = `500 ${Math.round(13.5 * fontScale)}px "DM Sans", sans-serif`;
      ctx.fillText('Acesso rápido', tx + 18, y + 92);
    }
    y += 134;

    // Extra 3: Mapa
    if (proposal.extras.includes('mapa') && y < H - 250) {
      drawRoundedRect(ctx, 32, y, W - 64, 138, cardRadius);
      ctx.fillStyle = isDark ? '#1B2D45' : '#DCEEF5';
      ctx.fill();

      // Road grid lines
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(18,14,38,0.12)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(40, y + 36);
      ctx.lineTo(W - 40, y + 94);
      ctx.moveTo(140, y + 8);
      ctx.lineTo(240, y + 132);
      ctx.moveTo(320, y + 10);
      ctx.lineTo(280, y + 130);
      ctx.stroke();

      // Map pin
      ctx.fillStyle = accent.hex;
      ctx.beginPath();
      ctx.arc(W / 2, y + 64, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = accent.contrastTextHex;
      ctx.beginPath();
      ctx.arc(W / 2, y + 64, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = ink;
      ctx.font = `700 ${Math.round(15 * fontScale)}px "Archivo", sans-serif`;
      ctx.fillText('Mapa e localização', 50, y + 118);
      y += 156;
    }

    // Extra 4: Galeria de fotos
    if (proposal.extras.includes('galeria') && y < H - 190) {
      ctx.fillStyle = ink;
      ctx.font = `700 ${Math.round(16 * fontScale)}px "Archivo", sans-serif`;
      ctx.fillText('Galeria de fotos', 32, y + 16);
      y += 28;

      const photoW = (W - 64 - 24) / 3;
      const swatches = [accent.hex, '#7C3AED', '#38BDF8'];
      for (let i = 0; i < 3; i++) {
        const gx = 32 + i * (photoW + 12);
        drawRoundedRect(ctx, gx, y, photoW, 96, cardRadius * 0.7);
        ctx.fillStyle = surfaceAlt;
        ctx.fill();

        // Stylized geometric mountain/sun artwork inside photo frame
        ctx.fillStyle = swatches[i];
        ctx.beginPath();
        ctx.arc(gx + photoW - 26, y + 26, 11, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isDark ? 'rgba(255,246,229,0.22)' : 'rgba(23,18,48,0.16)';
        ctx.beginPath();
        ctx.moveTo(gx + 10, y + 86);
        ctx.lineTo(gx + photoW * 0.45, y + 44);
        ctx.lineTo(gx + photoW - 10, y + 86);
        ctx.closePath();
        ctx.fill();
      }
      y += 116;
    }

    // Primary Action Button
    const ctaY = Math.min(y + 4, H - 178);
    drawRoundedRect(ctx, 32, ctaY, W - 64, 60, btnRadius);
    ctx.fillStyle = accent.hex;
    ctx.fill();
    ctx.fillStyle = accent.contrastTextHex;
    ctx.font = `700 ${Math.round(19 * fontScale)}px "Archivo", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('Começar agora', W / 2, ctaY + 37);
    ctx.textAlign = 'left';
  }

  // Extra 5: Botão de WhatsApp flutuante (always visible on bottom-right corner!)
  if (proposal.extras.includes('whatsapp')) {
    const wx = W - 66;
    const wy = H - 150;
    ctx.save();
    ctx.shadowColor = 'rgba(37, 211, 102, 0.45)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#25D366';
    ctx.beginPath();
    ctx.arc(wx, wy, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Chat bubble icon
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(wx, wy - 1, 13, 0.35 * Math.PI, 2.05 * Math.PI);
    ctx.lineTo(wx - 11, wy + 13);
    ctx.closePath();
    ctx.stroke();
  }

  // Bottom Navigation Bar showing up to 4 selected screens
  const navH = 92;
  ctx.fillStyle = surface;
  ctx.fillRect(0, H - navH, W, navH);
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, H - navH);
  ctx.lineTo(W, H - navH);
  ctx.stroke();

  const navItems = (
    proposal.screens.length > 0 ? proposal.screens : (['inicial'] as ScreenPieceId[])
  ).slice(0, 4);
  const slotW = W / navItems.length;

  navItems.forEach((screenId, idx) => {
    const meta = SCREEN_PIECES.find((s) => s.id === screenId);
    const isActive = screenId === activeScreen;
    const cx = idx * slotW + slotW / 2;

    drawRoundedRect(ctx, cx - 18, H - navH + 18, 36, 8, 4);
    ctx.fillStyle = isActive ? accent.hex : muted;
    ctx.fill();

    ctx.fillStyle = isActive ? ink : muted;
    ctx.font = `${isActive ? '700' : '500'} ${Math.round(13.5 * fontScale)}px "DM Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText((meta?.shortLabel ?? screenId).slice(0, 10), cx, H - navH + 54);
  });
  ctx.textAlign = 'left';

  // Home indicator bar
  drawRoundedRect(ctx, W / 2 - 64, H - 18, 128, 6, 3);
  ctx.fillStyle = muted;
  ctx.fill();
}

export function createPhoneScreenTexture(
  proposal: WorkshopProposalState,
  maxAnisotropy: number
): { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture } {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  paintPhoneScreenCanvas(canvas, proposal);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(1, maxAnisotropy);
  texture.needsUpdate = true;
  return { canvas, texture };
}
