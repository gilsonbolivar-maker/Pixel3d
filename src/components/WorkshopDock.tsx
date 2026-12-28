import { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Layers,
  Palette,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import {
  ACCENT_COLORS,
  EXTRA_PIECES,
  SCREEN_PIECES,
} from '../data/studioContent';
import type {
  AccentColorId,
  ButtonStyleId,
  DrawerId,
  ExtraPieceId,
  FontSizeId,
  ScreenPieceId,
  ThemeMode,
  WorkshopProposalState,
} from '../types/workshop';

interface WorkshopDockProps {
  proposal: WorkshopProposalState;
  openDrawer: DrawerId | null;
  onToggleDrawer: (drawer: DrawerId) => void;
  onToggleScreen: (screenId: ScreenPieceId) => void;
  onReorderScreen: (fromIdx: number, toIdx: number) => void;
  onSelectScreenPreview: (screenId: ScreenPieceId) => void;
  onSetTheme: (theme: ThemeMode) => void;
  onSetAccentColor: (color: AccentColorId) => void;
  onSetButtonStyle: (style: ButtonStyleId) => void;
  onSetFontSize: (size: FontSizeId) => void;
  onToggleExtra: (extraId: ExtraPieceId) => void;
  onViewProposal: () => void;
}

const DRAWER_TABS: { id: DrawerId; number: string; title: string; icon: typeof Layers }[] = [
  { id: 'telas', number: 'Gaveta 1', title: 'Telas do app', icon: Layers },
  { id: 'estilo', number: 'Gaveta 2', title: 'Estilo visual', icon: Palette },
  { id: 'extras', number: 'Gaveta 3', title: 'Extras visuais', icon: Sparkles },
];

export function WorkshopDock({
  proposal,
  openDrawer,
  onToggleDrawer,
  onToggleScreen,
  onReorderScreen,
  onSelectScreenPreview,
  onSetTheme,
  onSetAccentColor,
  onSetButtonStyle,
  onSetFontSize,
  onToggleExtra,
  onViewProposal,
}: WorkshopDockProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {/* Top-Left Compact Workshop Header (keeps center 3D phone & cabinet unobstructed) */}
      <div className="pointer-events-none fixed left-4 right-4 top-16 z-20 mx-auto flex max-w-6xl items-center justify-between pt-2 sm:top-20">
        <div className="rounded-lg bg-[#120E26]/80 px-3 py-1.5">
          <p className="font-mono text-[11px] text-[#FAD440]">
            Estação 04 · Oficina Visual
          </p>
          <h2 className="font-display text-lg font-extrabold text-[#FFF6E5] sm:text-2xl">
            Monte o layout do seu aplicativo
          </h2>
        </div>

        <div className="hidden items-center gap-2 rounded-lg border border-[#FFF6E5]/10 bg-[#120E26]/85 px-3 py-1.5 font-mono text-xs text-[#E7E3F5] md:flex">
          <RotateCw className="h-3.5 w-3.5 text-[#FAD440]" />
          <span>Arraste o celular 3D para girar · Clique nas gavetas</span>
        </div>
      </div>

      {/* Unified Collapsible Bottom Workshop Dock */}
      <section
        aria-label="Oficina de montagem visual do aplicativo"
        className="fixed inset-x-0 bottom-3 z-20 mx-auto w-[min(960px,95vw)]"
      >
        {/* Collapse / Expand Tab */}
        <div className="mb-1.5 flex items-center justify-between px-1">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-expanded={!collapsed}
            className="studio-panel inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium text-[#D8D3EE] hover:text-[#FAD440]"
          >
            {collapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Abrir gavetas</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Recolher painel</span>
              </>
            )}
          </button>

          <p className="font-mono text-xs text-[#D8D3EE] tabular-nums">
            {proposal.screens.length}{' '}
            {proposal.screens.length === 1 ? 'tela' : 'telas'} ·{' '}
            {proposal.extras.length}{' '}
            {proposal.extras.length === 1 ? 'extra' : 'extras'}
          </p>
        </div>

        {!collapsed && (
          <div className="studio-panel-strong overflow-hidden rounded-xl shadow-2xl">
            {/* Drawer Selector Bar + Ver minha proposta CTA */}
            <div className="flex flex-col gap-2 border-b border-[#FFF6E5]/10 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
              <div
                className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center"
                role="tablist"
                aria-label="Gavetas da oficina"
              >
                {DRAWER_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isOpen = openDrawer === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isOpen}
                      onClick={() => onToggleDrawer(tab.id)}
                      className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors sm:justify-start sm:gap-2 sm:px-3 sm:text-sm ${
                        isOpen
                          ? 'bg-[#FAD440] text-[#120E26]'
                          : 'bg-[#1D1645] text-[#D8D3EE] hover:bg-[#28205D] hover:text-[#FFF6E5]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                      <span className="hidden font-mono text-[11px] opacity-80 md:inline">
                        {tab.number} ·
                      </span>
                      <span className="truncate">{tab.title}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onViewProposal}
                className="inline-flex min-h-[40px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#7C3AED] px-4 py-2 font-display text-xs font-bold text-[#FFF6E5] transition-colors hover:bg-[#8E52F5] sm:w-auto sm:text-sm"
              >
                <span>Ver minha proposta</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Active Drawer Tray Content */}
            {openDrawer === null ? (
              <div className="px-4 py-4 text-center text-xs text-[#B6B0D2] sm:text-sm">
                Clique em uma das 3 gavetas acima (ou direto no móvel 3D) para abrir e
                escolher as peças do seu app.
              </div>
            ) : (
              <div className="custom-scrollbar max-h-[26vh] overflow-y-auto px-3 py-3 sm:max-h-[250px] sm:px-4 sm:py-3.5">
                {/* GAVETA 1 — Telas do app */}
                {openDrawer === 'telas' && (
                  <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
                    <div>
                      <p className="mb-2 text-xs text-[#B6B0D2]">
                        Clique em uma tela para enviá-la ao celular. Clique de novo para
                        devolver à gaveta.
                      </p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {SCREEN_PIECES.map((piece) => {
                          const selected = proposal.screens.includes(piece.id);
                          return (
                            <button
                              key={piece.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => onToggleScreen(piece.id)}
                              className={`flex min-h-[54px] flex-col items-start justify-between rounded-lg border px-2.5 py-2 text-left transition-colors ${
                                selected
                                  ? 'border-[#FAD440] bg-[#29205E] text-[#FFF6E5]'
                                  : 'border-[#FFF6E5]/10 bg-[#171236] text-[#D8D3EE] hover:border-[#FFF6E5]/30'
                              }`}
                            >
                              <div className="flex w-full items-center justify-between gap-1">
                                <span className="font-display text-xs font-bold leading-snug">
                                  {piece.shortLabel}
                                </span>
                                {selected && (
                                  <Check className="h-3.5 w-3.5 shrink-0 text-[#FAD440]" />
                                )}
                              </div>
                              <span className="mt-1 line-clamp-1 text-[11px] text-[#B6B0D2]">
                                {piece.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Orderable Stack of Chosen Screens */}
                    <div className="border-t border-[#FFF6E5]/10 pt-3 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                      <p className="mb-2 font-mono text-[11px] text-[#FAD440]">
                        Pilha do app ({proposal.screens.length}) · Ordenar telas
                      </p>
                      {proposal.screens.length === 0 ? (
                        <p className="text-xs text-[#B6B0D2]">
                          Nenhuma tela encaixada ainda.
                        </p>
                      ) : (
                        <ul className="flex flex-col gap-1.5">
                          {proposal.screens.map((screenId, idx) => {
                            const meta = SCREEN_PIECES.find((s) => s.id === screenId);
                            const isPreview = proposal.activePreviewScreen === screenId;
                            return (
                              <li
                                key={screenId}
                                className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 ${
                                  isPreview
                                    ? 'border-[#FAD440]/60 bg-[#251C55]'
                                    : 'border-[#FFF6E5]/10 bg-[#171236]'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => onSelectScreenPreview(screenId)}
                                  className="min-w-0 flex-1 truncate text-left text-xs font-medium text-[#FFF6E5] hover:text-[#FAD440]"
                                >
                                  <span className="mr-1.5 font-mono text-[11px] text-[#B6B0D2] tabular-nums">
                                    {idx + 1}.
                                  </span>
                                  {meta?.shortLabel}
                                </button>
                                <div className="flex shrink-0 items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={() => onReorderScreen(idx, idx - 1)}
                                    aria-label={`Subir tela ${meta?.shortLabel}`}
                                    className="flex h-7 w-7 items-center justify-center rounded border border-[#FFF6E5]/15 text-[#D8D3EE] hover:border-[#FAD440] hover:text-[#FAD440] disabled:opacity-30"
                                  >
                                    <ArrowUp className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === proposal.screens.length - 1}
                                    onClick={() => onReorderScreen(idx, idx + 1)}
                                    aria-label={`Descer tela ${meta?.shortLabel}`}
                                    className="flex h-7 w-7 items-center justify-center rounded border border-[#FFF6E5]/15 text-[#D8D3EE] hover:border-[#FAD440] hover:text-[#FAD440] disabled:opacity-30"
                                  >
                                    <ArrowDown className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </div>
                )}

                {/* GAVETA 2 — Estilo visual */}
                {openDrawer === 'estilo' && (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Tema */}
                    <div>
                      <p className="mb-2 font-mono text-[11px] text-[#B6B0D2]">Tema da tela</p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            ['escuro', 'Tema escuro'],
                            ['claro', 'Tema claro'],
                          ] as [ThemeMode, string][]
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            aria-pressed={proposal.style.theme === id}
                            onClick={() => onSetTheme(id)}
                            className={`min-h-[42px] rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                              proposal.style.theme === id
                                ? 'border-[#FAD440] bg-[#FAD440] text-[#120E26]'
                                : 'border-[#FFF6E5]/12 bg-[#171236] text-[#FFF6E5] hover:border-[#FFF6E5]/30'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Cor principal */}
                    <div>
                      <p className="mb-2 font-mono text-[11px] text-[#B6B0D2]">
                        Cor principal
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {ACCENT_COLORS.map((swatch) => {
                          const active = proposal.style.accentColor === swatch.id;
                          return (
                            <button
                              key={swatch.id}
                              type="button"
                              aria-pressed={active}
                              aria-label={`Cor principal ${swatch.label}`}
                              title={swatch.label}
                              onClick={() => onSetAccentColor(swatch.id)}
                              className={`flex h-10 w-10 items-center justify-center rounded-lg border-2 transition-transform ${
                                active
                                  ? 'scale-105 border-[#FFF6E5]'
                                  : 'border-transparent hover:scale-105'
                              }`}
                              style={{ backgroundColor: swatch.hex }}
                            >
                              {active && (
                                <Check
                                  className="h-4 w-4"
                                  style={{ color: swatch.contrastTextHex }}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Formato dos botões */}
                    <div>
                      <p className="mb-2 font-mono text-[11px] text-[#B6B0D2]">Botões</p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            ['arredondados', 'Arredondados'],
                            ['retos', 'Retos'],
                          ] as [ButtonStyleId, string][]
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            aria-pressed={proposal.style.buttonStyle === id}
                            onClick={() => onSetButtonStyle(id)}
                            className={`min-h-[42px] rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                              proposal.style.buttonStyle === id
                                ? 'border-[#FAD440] bg-[#FAD440] text-[#120E26]'
                                : 'border-[#FFF6E5]/12 bg-[#171236] text-[#FFF6E5] hover:border-[#FFF6E5]/30'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Tamanho das letras */}
                    <div>
                      <p className="mb-2 font-mono text-[11px] text-[#B6B0D2]">
                        Tamanho das letras
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            ['padrao', 'Letras padrão'],
                            ['grandes', 'Letras grandes'],
                          ] as [FontSizeId, string][]
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            aria-pressed={proposal.style.fontSize === id}
                            onClick={() => onSetFontSize(id)}
                            className={`min-h-[42px] rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                              proposal.style.fontSize === id
                                ? 'border-[#FAD440] bg-[#FAD440] text-[#120E26]'
                                : 'border-[#FFF6E5]/12 bg-[#171236] text-[#FFF6E5] hover:border-[#FFF6E5]/30'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* GAVETA 3 — Extras visuais */}
                {openDrawer === 'extras' && (
                  <div>
                    <p className="mb-2 text-xs text-[#B6B0D2]">
                      Cada peça entra direto na posição certa dentro da tela inicial do
                      celular 3D.
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {EXTRA_PIECES.map((extra) => {
                        const selected = proposal.extras.includes(extra.id);
                        return (
                          <button
                            key={extra.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => onToggleExtra(extra.id)}
                            className={`flex min-h-[56px] flex-col items-start justify-between rounded-lg border px-3 py-2 text-left transition-colors ${
                              selected
                                ? 'border-[#FAD440] bg-[#29205E] text-[#FFF6E5]'
                                : 'border-[#FFF6E5]/10 bg-[#171236] text-[#D8D3EE] hover:border-[#FFF6E5]/30'
                            }`}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span className="font-display text-xs font-bold sm:text-sm">
                                {extra.label}
                              </span>
                              {selected && (
                                <Check className="h-4 w-4 shrink-0 text-[#FAD440]" />
                              )}
                            </div>
                            <span className="mt-1 text-[11px] text-[#B6B0D2]">
                              {extra.positionHint}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}
