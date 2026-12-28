import { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Mail,
  MessageCircle,
} from 'lucide-react';
import {
  PROCESS_STEPS,
  SERVICES,
  STUDIO_CONTACT,
} from '../data/studioContent';
import type { NavStationId, ServiceItem, StationId } from '../types/workshop';

interface StationOverlaysProps {
  station: StationId;
  onNavigate: (station: NavStationId) => void;
  selectedServiceId: ServiceItem['id'];
  onSelectService: (id: ServiceItem['id']) => void;
  activeProcessIndex: number;
  onSelectProcessStep: (idx: number) => void;
}

export function StationOverlays({
  station,
  onNavigate,
  selectedServiceId,
  onSelectService,
  activeProcessIndex,
  onSelectProcessStep,
}: StationOverlaysProps) {
  const [contactFeedback, setContactFeedback] = useState<string | null>(null);

  if (station === 'oficina' || station === 'resumo') {
    return null;
  }

  const activeService =
    SERVICES.find((s) => s.id === selectedServiceId) ?? SERVICES[0];
  const activeStep = PROCESS_STEPS[activeProcessIndex] ?? PROCESS_STEPS[0];

  return (
    <main className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between px-4 pb-5 pt-20 sm:px-8 sm:pb-7 sm:pt-24">
      {/* Station 1: Início */}
      {station === 'inicio' && (
        <>
          <div className="mx-auto w-full max-w-6xl">
            <p className="font-mono text-xs tracking-wide text-[#D8D3EE]">
              Caetité, Bahia · Sites, aplicativos, painéis e automações
            </p>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 bottom-0 -z-10 h-72 bg-gradient-to-t from-[#120E26] via-[#120E26]/75 to-transparent"
          />

          <div className="pointer-events-auto mx-auto flex w-full max-w-6xl flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <h1 className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-[#FFF6E5] sm:text-6xl">
                Sua ideia. <span className="text-[#FAD440]">Em movimento.</span>
              </h1>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#E7E3F5] sm:text-base">
                Transformamos projetos locais em sites, aplicativos e sistemas sob medida.
                Viaje pelo nosso estúdio ou monte agora o visual do seu aplicativo.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('oficina')}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#FAD440] px-5 py-2.5 font-display text-sm font-bold text-[#120E26] transition-transform duration-150 hover:bg-[#FFE066] active:scale-[0.98]"
                >
                  <span>Montar meu app</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('servicos')}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-[#FFF6E5]/20 bg-[#1B1440]/90 px-4 py-2.5 text-sm font-medium text-[#FFF6E5] transition-colors duration-150 hover:border-[#FAD440]/50 hover:text-[#FAD440]"
                >
                  <span>Explorar serviços</span>
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="hidden text-right font-mono text-xs text-[#B6B0D2] sm:block">
              <p>Use o menu ou a roda do mouse</p>
              <p className="mt-1 text-[#FAD440]">Estação 01 / 05</p>
            </div>
          </div>
        </>
      )}

      {/* Station 2: Serviços */}
      {station === 'servicos' && (
        <>
          <div className="mx-auto flex w-full max-w-6xl items-start justify-between">
            <div>
              <p className="font-mono text-xs text-[#FAD440]">Estação 02 · Serviços</p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#FFF6E5] sm:text-4xl">
                O que criamos na PixelNexo
              </h2>
            </div>
            <p className="hidden max-w-xs text-right text-xs text-[#B6B0D2] md:block">
              Passe o mouse ou toque nos objetos 3D para conhecer cada frente de trabalho.
            </p>
          </div>

          <div className="pointer-events-auto mx-auto w-full max-w-4xl">
            <div className="studio-panel rounded-xl p-4 sm:p-5">
              <div
                className="flex flex-wrap gap-1.5 border-b border-[#FFF6E5]/10 pb-3"
                role="tablist"
                aria-label="Lista de serviços da PixelNexo"
              >
                {SERVICES.map((srv) => {
                  const active = srv.id === selectedServiceId;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onSelectService(srv.id)}
                      className={`min-h-[40px] whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                        active
                          ? 'bg-[#FAD440] text-[#120E26]'
                          : 'bg-[#1B1440] text-[#D8D3EE] hover:bg-[#261D59]'
                      }`}
                    >
                      {srv.title}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-2xl">
                  <h3 className="font-display text-xl font-bold text-[#FFF6E5] sm:text-2xl">
                    {activeService.title}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#FAD440]">
                    {activeService.tagline}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#D8D3EE]">
                    {activeService.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('processo')}
                  className="inline-flex min-h-[42px] shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-lg border border-[#FFF6E5]/20 bg-[#1B1440] px-4 py-2 text-xs font-semibold text-[#FFF6E5] transition-colors hover:border-[#FAD440] hover:text-[#FAD440] sm:self-end"
                >
                  <span>Ver processo</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Station 3: Processo */}
      {station === 'processo' && (
        <>
          <div className="mx-auto flex w-full max-w-6xl items-start justify-between">
            <div>
              <p className="font-mono text-xs text-[#FAD440]">Estação 03 · Processo</p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#FFF6E5] sm:text-4xl">
                Quatro passos até o seu projeto ir ao ar
              </h2>
            </div>
          </div>

          <div className="pointer-events-auto mx-auto w-full max-w-4xl">
            <div className="studio-panel rounded-xl p-4 sm:p-5">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {PROCESS_STEPS.map((step, idx) => {
                  const isCurrent = idx === activeProcessIndex;
                  const isPassed = idx < activeProcessIndex;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => onSelectProcessStep(idx)}
                      aria-pressed={isCurrent}
                      className={`flex min-h-[54px] flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors ${
                        isCurrent
                          ? 'border-[#FAD440] bg-[#261D57] text-[#FFF6E5]'
                          : isPassed
                            ? 'border-[#7C3AED]/60 bg-[#1B1440] text-[#D8D3EE]'
                            : 'border-[#FFF6E5]/10 bg-[#161133] text-[#B6B0D2] hover:border-[#FFF6E5]/25'
                      }`}
                    >
                      <span
                        className={`font-mono text-[11px] ${
                          isCurrent ? 'text-[#FAD440]' : 'text-[#9F67FF]'
                        }`}
                      >
                        {step.index}
                      </span>
                      <span className="font-display text-sm font-bold">{step.title}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-col gap-4 border-t border-[#FFF6E5]/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-xl">
                  <p className="font-mono text-xs text-[#FAD440]">
                    Etapa {activeStep.index} · {activeStep.title}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#FFF6E5]">
                    {activeStep.summary}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectProcessStep(Math.max(0, activeProcessIndex - 1))
                    }
                    disabled={activeProcessIndex === 0}
                    aria-label="Etapa anterior do processo"
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#FFF6E5]/15 bg-[#1B1440] text-[#FFF6E5] disabled:opacity-35"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (activeProcessIndex < PROCESS_STEPS.length - 1) {
                        onSelectProcessStep(activeProcessIndex + 1);
                      } else {
                        onNavigate('oficina');
                      }
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#FAD440] px-4 py-2 font-display text-xs font-bold text-[#120E26] hover:bg-[#FFE066]"
                  >
                    <span>
                      {activeProcessIndex < PROCESS_STEPS.length - 1
                        ? 'Próximo marco'
                        : 'Ir para a Oficina'}
                    </span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Station 5: Contato */}
      {station === 'contato' && (
        <>
          <div className="mx-auto w-full max-w-6xl">
            <p className="font-mono text-xs text-[#FAD440]">Estação 05 · Contato</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#FFF6E5] sm:text-4xl">
              Vamos tirar sua ideia do papel
            </h2>
          </div>

          <div className="pointer-events-auto mx-auto w-full max-w-3xl">
            <div className="studio-panel rounded-xl p-5 sm:p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-display text-lg font-bold text-[#FFF6E5]">
                    PixelNexo · {STUDIO_CONTACT.city}
                  </p>
                  <p className="mt-1 text-sm text-[#D8D3EE]">
                    Atendimento direto para sites, aplicativos, painéis e automações.
                  </p>
                  <p className="mt-2 font-mono text-xs text-[#FAD440]">
                    {STUDIO_CONTACT.email}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setContactFeedback(
                        'Atalho de WhatsApp preparado! A ligação direta será ativada em breve.'
                      )
                    }
                    className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#FAD440] px-4 py-2.5 font-display text-sm font-bold text-[#120E26] hover:bg-[#FFE066]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Conversar no WhatsApp</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setContactFeedback(
                        `E-mail de contato pronto: ${STUDIO_CONTACT.email} (envio direto será ativado em breve).`
                      )
                    }
                    className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-[#FFF6E5]/20 bg-[#1B1440] px-4 py-2.5 text-sm font-medium text-[#FFF6E5] hover:border-[#FAD440] hover:text-[#FAD440]"
                  >
                    <Mail className="h-4 w-4" />
                    <span>{STUDIO_CONTACT.email}</span>
                  </button>
                </div>
              </div>

              {contactFeedback && (
                <p
                  role="status"
                  className="mt-4 rounded-lg border border-[#FAD440]/35 bg-[#231B4F] px-3.5 py-2.5 text-xs text-[#FFF6E5]"
                >
                  {contactFeedback}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-[#FFF6E5]/10 pt-3 text-xs text-[#B6B0D2]">
                <span>Quer montar o visual antes de falar com a gente?</span>
                <button
                  type="button"
                  onClick={() => onNavigate('oficina')}
                  className="font-semibold text-[#FAD440] hover:underline"
                >
                  Voltar à Oficina
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
