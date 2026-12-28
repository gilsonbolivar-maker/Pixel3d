import { useState } from 'react';
import { ArrowLeft, CheckCircle2, FileDown, Send } from 'lucide-react';
import { EXTRA_PIECES, SCREEN_PIECES } from '../data/studioContent';
import { getAccentMeta, validateProposal } from '../state/workshopStore';
import type { WorkshopProposalState } from '../types/workshop';
import { downloadProposalPdf } from '../utils/proposalPdf';

interface ProposalSummaryOverlayProps {
  proposal: WorkshopProposalState;
  onUpdateIdentity: (patch: { appName?: string; visitorName?: string }) => void;
  onSubmitProposal: () => void;
  onBackToWorkshop: () => void;
}

export function ProposalSummaryOverlay({
  proposal,
  onUpdateIdentity,
  onSubmitProposal,
  onBackToWorkshop,
}: ProposalSummaryOverlayProps) {
  const [errors, setErrors] = useState<{
    appName?: string;
    visitorName?: string;
    screens?: string;
  }>({});
  const [pdfFeedback, setPdfFeedback] = useState<string | null>(null);

  const accent = getAccentMeta(proposal.style.accentColor);
  const displayAppName = proposal.appName.trim() || 'Seu aplicativo';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateProposal(proposal);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    onSubmitProposal();
  };

  const handleDownloadPdf = () => {
    try {
      const filename = downloadProposalPdf(proposal);
      setPdfFeedback(`PDF gerado e baixado: ${filename}`);
    } catch {
      setPdfFeedback('Não foi possível gerar o PDF neste navegador.');
    }
  };

  return (
    <main className="pointer-events-none fixed inset-0 z-20 flex items-center justify-end px-4 pb-5 pt-20 sm:px-8 sm:pt-24">
      <section
        aria-label="Resumo da proposta de layout"
        className="studio-panel-strong custom-scrollbar pointer-events-auto max-h-[calc(100vh-112px)] w-full max-w-xl overflow-y-auto rounded-xl p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToWorkshop}
            className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-[#D8D3EE] hover:text-[#FAD440]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar para a Oficina</span>
          </button>
          <span className="font-mono text-[11px] text-[#B6B0D2]">
            Resumo visual · sem envio externo
          </span>
        </div>

        <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight text-[#FFF6E5] sm:text-3xl">
          Proposta de layout — <span className="text-[#FAD440]">{displayAppName}</span>
        </h2>

        {/* Form for App Name & Visitor Name */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="proposal-app-name"
                className="mb-1.5 block text-xs font-semibold text-[#D8D3EE]"
              >
                Nome do seu app
              </label>
              <input
                id="proposal-app-name"
                type="text"
                value={proposal.appName}
                onChange={(e) => {
                  onUpdateIdentity({ appName: e.target.value });
                  if (errors.appName) setErrors((prev) => ({ ...prev, appName: undefined }));
                }}
                placeholder="Ex.: Mercado da Praça"
                className="min-h-[42px] w-full rounded-lg border border-[#FFF6E5]/15 bg-[#120E26] px-3 py-2 text-sm text-[#FFF6E5] placeholder:text-[#8E87B3] focus:border-[#FAD440] focus:outline-none"
              />
              {errors.appName && (
                <p className="mt-1 text-xs text-[#FCA5A5]">{errors.appName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="proposal-visitor-name"
                className="mb-1.5 block text-xs font-semibold text-[#D8D3EE]"
              >
                Seu nome
              </label>
              <input
                id="proposal-visitor-name"
                type="text"
                value={proposal.visitorName}
                onChange={(e) => {
                  onUpdateIdentity({ visitorName: e.target.value });
                  if (errors.visitorName)
                    setErrors((prev) => ({ ...prev, visitorName: undefined }));
                }}
                placeholder="Ex.: Ana Clara"
                className="min-h-[42px] w-full rounded-lg border border-[#FFF6E5]/15 bg-[#120E26] px-3 py-2 text-sm text-[#FFF6E5] placeholder:text-[#8E87B3] focus:border-[#FAD440] focus:outline-none"
              />
              {errors.visitorName && (
                <p className="mt-1 text-xs text-[#FCA5A5]">{errors.visitorName}</p>
              )}
            </div>
          </div>

          {errors.screens && (
            <p className="text-xs text-[#FCA5A5]">{errors.screens}</p>
          )}

          {/* Chosen Pieces Breakdown */}
          <div className="space-y-4 border-t border-[#FFF6E5]/10 pt-4">
            {/* Telas */}
            <div>
              <h3 className="font-mono text-xs text-[#FAD440]">
                Telas escolhidas ({proposal.screens.length})
              </h3>
              {proposal.screens.length === 0 ? (
                <p className="mt-1 text-xs text-[#B6B0D2]">
                  Nenhuma tela selecionada. Volte à Oficina para adicionar.
                </p>
              ) : (
                <ol className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {proposal.screens.map((screenId, idx) => {
                    const meta = SCREEN_PIECES.find((s) => s.id === screenId);
                    return (
                      <li
                        key={screenId}
                        className="flex items-baseline gap-2 text-xs text-[#FFF6E5]"
                      >
                        <span className="font-mono text-[11px] text-[#9F67FF] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{meta?.label ?? screenId}</span>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>

            {/* Estilo visual */}
            <div className="border-t border-[#FFF6E5]/10 pt-3">
              <h3 className="font-mono text-xs text-[#FAD440]">Estilo visual</h3>
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                <div>
                  <dt className="text-[#B6B0D2]">Tema</dt>
                  <dd className="font-medium text-[#FFF6E5]">
                    {proposal.style.theme === 'escuro' ? 'Tema escuro' : 'Tema claro'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#B6B0D2]">Cor principal</dt>
                  <dd className="flex items-center gap-2 font-medium text-[#FFF6E5]">
                    <span
                      aria-hidden="true"
                      className="inline-block h-3 w-3 rounded-sm"
                      style={{ backgroundColor: accent.hex }}
                    />
                    <span>{accent.label}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[#B6B0D2]">Botões</dt>
                  <dd className="font-medium text-[#FFF6E5]">
                    {proposal.style.buttonStyle === 'arredondados'
                      ? 'Botões arredondados'
                      : 'Botões retos'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#B6B0D2]">Letras</dt>
                  <dd className="font-medium text-[#FFF6E5]">
                    {proposal.style.fontSize === 'grandes'
                      ? 'Letras grandes'
                      : 'Letras padrão'}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Extras */}
            <div className="border-t border-[#FFF6E5]/10 pt-3">
              <h3 className="font-mono text-xs text-[#FAD440]">
                Extras visuais ({proposal.extras.length})
              </h3>
              {proposal.extras.length === 0 ? (
                <p className="mt-1 text-xs text-[#B6B0D2]">
                  Nenhum extra visual selecionado.
                </p>
              ) : (
                <p className="mt-1.5 text-xs leading-relaxed text-[#FFF6E5]">
                  {proposal.extras
                    .map(
                      (id) => EXTRA_PIECES.find((e) => e.id === id)?.label ?? id
                    )
                    .join(' · ')}
                </p>
              )}
            </div>
          </div>

          {/* Actions: Download PDF + Prepared Send Proposal */}
          <div className="flex flex-wrap items-center gap-3 border-t border-[#FFF6E5]/10 pt-4">
            <button
              type="submit"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#FAD440] px-5 py-2.5 font-display text-sm font-bold text-[#120E26] transition-transform hover:bg-[#FFE066] active:scale-[0.98]"
            >
              <Send className="h-4 w-4" />
              <span>Enviar proposta</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#FFF6E5]/20 bg-[#1B1440] px-4 py-2.5 text-sm font-semibold text-[#FFF6E5] transition-colors hover:border-[#FAD440] hover:text-[#FAD440]"
            >
              <FileDown className="h-4 w-4" />
              <span>Baixar PDF</span>
            </button>
          </div>

          {proposal.submitted && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-lg border border-[#FAD440]/45 bg-[#231B54] p-3.5 text-sm text-[#FFF6E5]"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#FAD440]" />
              <div>
                <p className="font-semibold text-[#FAD440]">
                  Proposta montada! O envio será ativado em breve.
                </p>
                <p className="mt-0.5 text-xs text-[#D8D3EE]">
                  Nenhum dado saiu desta página. Você já pode baixar o resumo em PDF para
                  guardar ou compartilhar.
                </p>
              </div>
            </div>
          )}

          {pdfFeedback && (
            <p role="status" className="font-mono text-xs text-[#D8D3EE]">
              {pdfFeedback}
            </p>
          )}
        </form>
      </section>
    </main>
  );
}
