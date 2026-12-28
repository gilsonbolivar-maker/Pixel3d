import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  FileDown,
  Mail,
  MessageCircle,
  Send,
} from 'lucide-react';
import {
  ACCENT_COLORS,
  EXTRA_PIECES,
  PROCESS_STEPS,
  SCREEN_PIECES,
  SERVICES,
  STUDIO_CONTACT,
} from '../data/studioContent';
import { paintPhoneScreenCanvas } from '../scene/phoneScreenTexture';
import { getAccentMeta, validateProposal } from '../state/workshopStore';
import type {
  AccentColorId,
  ButtonStyleId,
  DrawerId,
  ExtraPieceId,
  FontSizeId,
  NavStationId,
  ScreenPieceId,
  ServiceItem,
  StationId,
  ThemeMode,
  WorkshopProposalState,
} from '../types/workshop';
import { downloadProposalPdf } from '../utils/proposalPdf';

interface Fallback2DExperienceProps {
  station: StationId;
  onNavigate: (station: NavStationId) => void;
  selectedServiceId: ServiceItem['id'];
  onSelectService: (id: ServiceItem['id']) => void;
  activeProcessIndex: number;
  onSelectProcessStep: (idx: number) => void;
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
  onUpdateIdentity: (patch: { appName?: string; visitorName?: string }) => void;
  onSubmitProposal: () => void;
  onViewProposal: () => void;
}

/**
 * Elegant 2D fallback experience containing every station and full workshop interactivity
 * if WebGL is unavailable or encounters a runtime context error.
 */
export function Fallback2DExperience({
  station,
  onNavigate,
  selectedServiceId,
  onSelectService,
  activeProcessIndex,
  onSelectProcessStep,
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
  onUpdateIdentity,
  onSubmitProposal,
  onViewProposal,
}: Fallback2DExperienceProps) {
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const [errors, setErrors] = useState<{
    appName?: string;
    visitorName?: string;
    screens?: string;
  }>({});
  const [pdfFeedback, setPdfFeedback] = useState<string | null>(null);
  const [contactFeedback, setContactFeedback] = useState<string | null>(null);

  const accent = getAccentMeta(proposal.style.accentColor);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    paintPhoneScreenCanvas(canvas, proposal);
  }, [proposal, station]);

  const handleProposalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateProposal(proposal);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    onSubmitProposal();
  };

  return (
    <main
      className="min-h-screen bg-gradient-to-b from-[#120E26] via-[#1B1440] to-[#120E26] px-4 pb-16 pt-24 sm:px-8"
      data-testid="pixelnexo-2d-fallback"
    >
      <div className="mx-auto max-w-6xl space-y-16">
        {/* Início */}
        <section id="inicio" className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="font-mono text-xs text-[#FAD440]">
              {STUDIO_CONTACT.city} · Versão visual leve 2D
            </p>
            <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-[#FFF6E5] sm:text-5xl">
              Sua ideia. <span className="text-[#FAD440]">Em movimento.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#D8D3EE]">
              A PixelNexo transforma ideias em sites, aplicativos, painéis e automações.
              Monte com as próprias mãos a proposta visual do seu aplicativo abaixo.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('oficina')}
                className="min-h-[44px] rounded-lg bg-[#FAD440] px-5 py-2.5 font-display text-sm font-bold text-[#120E26] hover:bg-[#FFE066]"
              >
                Montar meu app
              </button>
              <button
                type="button"
                onClick={() => onNavigate('servicos')}
                className="min-h-[44px] rounded-lg border border-[#FFF6E5]/20 bg-[#1B1440] px-5 py-2.5 text-sm font-medium text-[#FFF6E5]"
              >
                Conhecer serviços
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[#FFF6E5]/12 bg-[#161133] p-6">
            <p className="font-mono text-xs text-[#B6B0D2]">
              Estúdio digital · Caetité, Bahia
            </p>
            <p className="mt-3 font-display text-2xl font-bold text-[#FFF6E5]">
              Sites · Aplicativos · Painéis · Rádio e conteúdo
            </p>
            <p className="mt-2 text-sm text-[#D8D3EE]">
              Interface adaptada automaticamente para máxima fluidez neste dispositivo.
            </p>
          </div>
        </section>

        {/* Serviços */}
        <section id="servicos" className="space-y-5">
          <div>
            <p className="font-mono text-xs text-[#FAD440]">02 · Serviços</p>
            <h2 className="mt-1 font-display text-3xl font-extrabold text-[#FFF6E5]">
              O que criamos na PixelNexo
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((srv) => {
              const active = srv.id === selectedServiceId;
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => onSelectService(srv.id)}
                  className={`rounded-xl border p-5 text-left transition-colors ${
                    active
                      ? 'border-[#FAD440] bg-[#241C54]'
                      : 'border-[#FFF6E5]/12 bg-[#171236] hover:border-[#7C3AED]'
                  }`}
                >
                  <h3 className="font-display text-lg font-bold text-[#FFF6E5]">
                    {srv.title}
                  </h3>
                  <p className="mt-2 text-xs font-medium text-[#FAD440]">{srv.tagline}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#D8D3EE]">
                    {srv.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Processo */}
        <section id="processo" className="space-y-5">
          <div>
            <p className="font-mono text-xs text-[#FAD440]">03 · Processo</p>
            <h2 className="mt-1 font-display text-3xl font-extrabold text-[#FFF6E5]">
              Ideia → Desenho → Construção → No ar
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step, idx) => (
              <button
                key={step.id}
                type="button"
                onClick={() => onSelectProcessStep(idx)}
                className={`rounded-xl border p-5 text-left ${
                  idx === activeProcessIndex
                    ? 'border-[#FAD440] bg-[#241C54]'
                    : 'border-[#FFF6E5]/12 bg-[#171236]'
                }`}
              >
                <span className="font-mono text-xs text-[#FAD440]">{step.index}</span>
                <h3 className="mt-1 font-display text-lg font-bold text-[#FFF6E5]">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#D8D3EE]">
                  {step.summary}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* Oficina 2D Completa */}
        <section id="oficina" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-[#FAD440]">04 · Oficina Visual</p>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-[#FFF6E5]">
                Monte a proposta visual do seu aplicativo
              </h2>
            </div>
            <button
              type="button"
              onClick={onViewProposal}
              className="min-h-[42px] rounded-lg bg-[#7C3AED] px-4 py-2 font-display text-xs font-bold text-[#FFF6E5]"
            >
              Ver minha proposta
            </button>
          </div>

          <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
            {/* Live 2D Phone Preview */}
            <div className="flex flex-col items-center">
              <div
                className="rounded-[34px] border-4 p-2.5 shadow-2xl"
                style={{
                  borderColor: accent.hex,
                  backgroundColor: '#1E1747',
                }}
              >
                <canvas
                  ref={previewCanvasRef}
                  width={512}
                  height={1024}
                  className="h-[480px] w-[240px] rounded-[24px] bg-[#120E26]"
                />
              </div>
              <p className="mt-3 font-mono text-xs text-[#B6B0D2]">
                Prévia ao vivo do seu app
              </p>
            </div>

            {/* Interactive Drawers */}
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['telas', 'Gaveta 1 · Telas do app'],
                    ['estilo', 'Gaveta 2 · Estilo visual'],
                    ['extras', 'Gaveta 3 · Extras visuais'],
                  ] as [DrawerId, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onToggleDrawer(id)}
                    className={`min-h-[42px] rounded-lg px-4 py-2 text-xs font-semibold ${
                      openDrawer === id
                        ? 'bg-[#FAD440] text-[#120E26]'
                        : 'bg-[#1D1645] text-[#FFF6E5]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-[#FFF6E5]/12 bg-[#171236] p-5">
                {(openDrawer === 'telas' || openDrawer === null) && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {SCREEN_PIECES.map((piece) => {
                        const selected = proposal.screens.includes(piece.id);
                        return (
                          <button
                            key={piece.id}
                            type="button"
                            onClick={() => onToggleScreen(piece.id)}
                            className={`flex min-h-[52px] items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-semibold ${
                              selected
                                ? 'border-[#FAD440] bg-[#29205E] text-[#FFF6E5]'
                                : 'border-[#FFF6E5]/10 bg-[#120E26] text-[#D8D3EE]'
                            }`}
                          >
                            <span>{piece.shortLabel}</span>
                            {selected && <Check className="h-3.5 w-3.5 text-[#FAD440]" />}
                          </button>
                        );
                      })}
                    </div>

                    {proposal.screens.length > 0 && (
                      <div className="border-t border-[#FFF6E5]/10 pt-3">
                        <p className="mb-2 font-mono text-xs text-[#FAD440]">
                          Ordem das telas escolhidas
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {proposal.screens.map((screenId, idx) => {
                            const meta = SCREEN_PIECES.find((s) => s.id === screenId);
                            return (
                              <div
                                key={screenId}
                                className="flex items-center gap-1.5 rounded-lg border border-[#FFF6E5]/12 bg-[#120E26] px-2.5 py-1.5 text-xs"
                              >
                                <button
                                  type="button"
                                  onClick={() => onSelectScreenPreview(screenId)}
                                  className="font-medium text-[#FFF6E5]"
                                >
                                  {idx + 1}. {meta?.shortLabel}
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => onReorderScreen(idx, idx - 1)}
                                  aria-label={`Subir ${meta?.shortLabel}`}
                                  className="p-1 text-[#B6B0D2] disabled:opacity-30"
                                >
                                  <ArrowUp className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === proposal.screens.length - 1}
                                  onClick={() => onReorderScreen(idx, idx + 1)}
                                  aria-label={`Descer ${meta?.shortLabel}`}
                                  className="p-1 text-[#B6B0D2] disabled:opacity-30"
                                >
                                  <ArrowDown className="h-3 w-3" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {openDrawer === 'estilo' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="mb-2 font-mono text-xs text-[#B6B0D2]">Tema</p>
                      <div className="flex gap-2">
                        {(['escuro', 'claro'] as ThemeMode[]).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => onSetTheme(mode)}
                            className={`min-h-[40px] flex-1 rounded-lg text-xs font-semibold ${
                              proposal.style.theme === mode
                                ? 'bg-[#FAD440] text-[#120E26]'
                                : 'bg-[#120E26] text-[#FFF6E5]'
                            }`}
                          >
                            {mode === 'escuro' ? 'Tema escuro' : 'Tema claro'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 font-mono text-xs text-[#B6B0D2]">Cor principal</p>
                      <div className="flex gap-2">
                        {ACCENT_COLORS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => onSetAccentColor(c.id)}
                            aria-label={`Cor ${c.label}`}
                            className={`h-10 w-10 rounded-lg border-2 ${
                              proposal.style.accentColor === c.id
                                ? 'border-[#FFF6E5]'
                                : 'border-transparent'
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 font-mono text-xs text-[#B6B0D2]">Botões</p>
                      <div className="flex gap-2">
                        {(['arredondados', 'retos'] as ButtonStyleId[]).map((btn) => (
                          <button
                            key={btn}
                            type="button"
                            onClick={() => onSetButtonStyle(btn)}
                            className={`min-h-[40px] flex-1 rounded-lg text-xs font-semibold ${
                              proposal.style.buttonStyle === btn
                                ? 'bg-[#FAD440] text-[#120E26]'
                                : 'bg-[#120E26] text-[#FFF6E5]'
                            }`}
                          >
                            {btn === 'arredondados' ? 'Arredondados' : 'Retos'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 font-mono text-xs text-[#B6B0D2]">Letras</p>
                      <div className="flex gap-2">
                        {(['padrao', 'grandes'] as FontSizeId[]).map((fs) => (
                          <button
                            key={fs}
                            type="button"
                            onClick={() => onSetFontSize(fs)}
                            className={`min-h-[40px] flex-1 rounded-lg text-xs font-semibold ${
                              proposal.style.fontSize === fs
                                ? 'bg-[#FAD440] text-[#120E26]'
                                : 'bg-[#120E26] text-[#FFF6E5]'
                            }`}
                          >
                            {fs === 'padrao' ? 'Letras padrão' : 'Letras grandes'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {openDrawer === 'extras' && (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {EXTRA_PIECES.map((ex) => {
                      const active = proposal.extras.includes(ex.id);
                      return (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={() => onToggleExtra(ex.id)}
                          className={`flex min-h-[50px] items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-semibold ${
                            active
                              ? 'border-[#FAD440] bg-[#29205E] text-[#FFF6E5]'
                              : 'border-[#FFF6E5]/10 bg-[#120E26] text-[#D8D3EE]'
                          }`}
                        >
                          <span>{ex.label}</span>
                          {active && <Check className="h-3.5 w-3.5 text-[#FAD440]" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Resumo da proposta embutido no modo 2D */}
              <form
                id="resumo"
                onSubmit={handleProposalSubmit}
                className="rounded-xl border border-[#FFF6E5]/14 bg-[#1B1440] p-5"
                noValidate
              >
                <h3 className="font-display text-xl font-bold text-[#FFF6E5]">
                  Proposta de layout —{' '}
                  <span className="text-[#FAD440]">
                    {proposal.appName.trim() || 'Seu aplicativo'}
                  </span>
                </h3>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="fallback-app-name"
                      className="mb-1 block text-xs font-semibold text-[#D8D3EE]"
                    >
                      Nome do seu app
                    </label>
                    <input
                      id="fallback-app-name"
                      type="text"
                      value={proposal.appName}
                      onChange={(e) => onUpdateIdentity({ appName: e.target.value })}
                      placeholder="Ex.: Mercado da Praça"
                      className="min-h-[42px] w-full rounded-lg border border-[#FFF6E5]/15 bg-[#120E26] px-3 text-sm text-[#FFF6E5]"
                    />
                    {errors.appName && (
                      <p className="mt-1 text-xs text-[#FCA5A5]">{errors.appName}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="fallback-visitor-name"
                      className="mb-1 block text-xs font-semibold text-[#D8D3EE]"
                    >
                      Seu nome
                    </label>
                    <input
                      id="fallback-visitor-name"
                      type="text"
                      value={proposal.visitorName}
                      onChange={(e) => onUpdateIdentity({ visitorName: e.target.value })}
                      placeholder="Ex.: Ana Clara"
                      className="min-h-[42px] w-full rounded-lg border border-[#FFF6E5]/15 bg-[#120E26] px-3 text-sm text-[#FFF6E5]"
                    />
                    {errors.visitorName && (
                      <p className="mt-1 text-xs text-[#FCA5A5]">{errors.visitorName}</p>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FAD440] px-5 font-display text-sm font-bold text-[#120E26]"
                  >
                    <Send className="h-4 w-4" />
                    <span>Enviar proposta</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const file = downloadProposalPdf(proposal);
                      setPdfFeedback(`PDF gerado e baixado: ${file}`);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#FFF6E5]/20 bg-[#120E26] px-4 text-sm font-semibold text-[#FFF6E5]"
                  >
                    <FileDown className="h-4 w-4" />
                    <span>Baixar PDF</span>
                  </button>
                </div>

                {proposal.submitted && (
                  <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-[#FAD440]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Proposta montada! O envio será ativado em breve.</span>
                  </p>
                )}
                {pdfFeedback && (
                  <p className="mt-2 font-mono text-xs text-[#D8D3EE]">{pdfFeedback}</p>
                )}
              </form>
            </div>
          </div>
        </section>

        {/* Contato */}
        <section
          id="contato"
          className="rounded-xl border border-[#FFF6E5]/12 bg-[#171236] p-6"
        >
          <p className="font-mono text-xs text-[#FAD440]">05 · Contato</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-[#FFF6E5]">
            Fale com a PixelNexo em {STUDIO_CONTACT.city}
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                setContactFeedback(
                  'Atalho de WhatsApp preparado! A ligação direta será ativada em breve.'
                )
              }
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FAD440] px-4 font-display text-sm font-bold text-[#120E26]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setContactFeedback(`E-mail preparado: ${STUDIO_CONTACT.email}`)
              }
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#FFF6E5]/20 bg-[#120E26] px-4 text-sm font-medium text-[#FFF6E5]"
            >
              <Mail className="h-4 w-4" />
              <span>{STUDIO_CONTACT.email}</span>
            </button>
          </div>
          {contactFeedback && (
            <p className="mt-3 text-xs text-[#D8D3EE]">{contactFeedback}</p>
          )}
        </section>
      </div>
    </main>
  );
}
