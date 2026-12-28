import { useState } from 'react';
import { Menu, Volume2, VolumeX, X } from 'lucide-react';
import { APP_VERSION, NAV_STATIONS } from '../data/studioContent';
import type { NavStationId, StationId } from '../types/workshop';

interface HeaderProps {
  station: StationId;
  onNavigate: (station: NavStationId) => void;
  muted: boolean;
  onToggleMute: () => void;
  is2DMode: boolean;
}

export function Header({
  station,
  onNavigate,
  muted,
  onToggleMute,
  is2DMode,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const activeNav: NavStationId = station === 'resumo' ? 'oficina' : station;

  const handleSelect = (id: NavStationId) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-[#FFF6E5]/10 bg-[#120E26]/92">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6">
        {/* Zone 1: Brand Wordmark + Requested Version */}
        <button
          type="button"
          onClick={() => handleSelect('inicio')}
          className="flex shrink-0 items-baseline gap-2 whitespace-nowrap text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FAD440]"
          aria-label="Voltar para o início da PixelNexo"
        >
          <span className="font-display text-lg font-extrabold tracking-tight text-[#FFF6E5] sm:text-xl">
            PIXEL <span className="text-[#FAD440]">NEXO</span>
          </span>
          <span className="font-mono text-[11px] text-[#B6B0D2]">{APP_VERSION}</span>
        </button>

        {/* Zone 2: Desktop Single-Line Station Navigation */}
        <nav
          aria-label="Estações do ambiente PixelNexo"
          className="hidden items-center gap-6 md:flex"
        >
          {NAV_STATIONS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'text-[#FAD440]'
                    : 'text-[#B6B0D2] hover:text-[#FFF6E5]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#FAD440]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Mute Toggle + Primary CTA + Mobile Menu */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? 'Ativar sons do estúdio' : 'Silenciar sons do estúdio'}
            title={muted ? 'Ativar som' : 'Silenciar som'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#FFF6E5]/15 bg-[#1B1440] text-[#FFF6E5] transition-colors duration-150 hover:border-[#FAD440]/60 hover:text-[#FAD440]"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => handleSelect('oficina')}
            className="hidden shrink-0 whitespace-nowrap rounded-lg bg-[#FAD440] px-4 py-2 font-display text-xs font-bold tracking-wide text-[#120E26] transition-transform duration-150 hover:bg-[#FFE066] active:scale-[0.98] sm:inline-flex"
          >
            Montar meu app
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#FFF6E5]/15 bg-[#1B1440] text-[#FFF6E5] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <nav
          aria-label="Menu de navegação móvel"
          className="border-t border-[#FFF6E5]/10 bg-[#120E26] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_STATIONS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 text-left text-sm font-medium ${
                    isActive
                      ? 'bg-[#1F1844] text-[#FAD440]'
                      : 'text-[#FFF6E5] hover:bg-[#1B1440]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="font-mono text-xs text-[#FAD440]">Atual</span>
                  )}
                </button>
              );
            })}
            {is2DMode && (
              <p className="px-3 pt-2 font-mono text-xs text-[#B6B0D2]">
                Modo visual simplificado 2D ativo
              </p>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
