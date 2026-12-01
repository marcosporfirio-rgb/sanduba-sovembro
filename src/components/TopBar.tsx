import React from 'react';
import {
  FileDown,
  Maximize2,
  Minimize2,
  Menu,
  Upload,
  Plus,
  Filter,
} from 'lucide-react';
import { CampaignRecord, MonthlyDataset } from '../types/marketing';
import { formatDateBR } from '../utils/formatters';

interface TopBarProps {
  activeDataset: MonthlyDataset;
  datasets: MonthlyDataset[];
  selectedMonthId: string;
  onSelectMonth: (id: string) => void;
  campaigns: CampaignRecord[];
  selectedCampaignId: string;
  onSelectCampaign: (id: string) => void;
  onOpenImport: (tab?: 'campaigns' | 'creatives') => void;
  onExportPdf: () => void;
  isPresentationMode: boolean;
  onTogglePresentation: () => void;
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeDataset,
  datasets,
  selectedMonthId,
  onSelectMonth,
  campaigns,
  selectedCampaignId,
  onSelectCampaign,
  onOpenImport,
  onExportPdf,
  isPresentationMode,
  onTogglePresentation,
  onOpenMobileMenu,
}) => {
  const periodFormatted = `${formatDateBR(activeDataset.periodStart)} a ${formatDateBR(
    activeDataset.periodEnd
  )}`;

  return (
    <header className="border-b border-zinc-800/80 bg-[#0E0E11]/95 print-surface">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          {/* Header Title & Metadata (Clean unboxed typography) */}
          <div className="flex items-start gap-3 min-w-0">
            {!isPresentationMode && (
              <button
                type="button"
                onClick={onOpenMobileMenu}
                className="lg:hidden mt-0.5 p-2 rounded-lg border border-zinc-800 text-zinc-300 hover:bg-zinc-800/70 transition-colors shrink-0 no-print"
                aria-label="Abrir menu de navegação"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-zinc-100 print-text-dark">
                  Sanduba Secreto
                </h1>
                <span className="text-sm sm:text-base font-medium text-amber-400 print-text-dark">
                  Dashboard de Performance Digital
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-zinc-400 print-text-muted">
                <span className="font-medium text-zinc-200 print-text-dark">
                  {activeDataset.label}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">Período: {periodFormatted}</span>
                <span aria-hidden="true">·</span>
                <span>Fonte: {activeDataset.source}</span>
              </div>
            </div>
          </div>

          {/* Interactive Filters & Actions */}
          <div className="flex flex-wrap items-center gap-2.5 no-print">
            {/* Period Selector */}
            <div className="flex items-center">
              <label htmlFor="period-select" className="sr-only">
                Selecionar mês de referência
              </label>
              <select
                id="period-select"
                value={selectedMonthId}
                onChange={(e) => onSelectMonth(e.target.value)}
                className="h-9 px-3 rounded-lg bg-[#16161A] border border-zinc-800 text-xs sm:text-sm text-zinc-200 focus:outline-none focus:border-amber-500/70 transition-colors cursor-pointer"
              >
                {datasets.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Campaign Filter */}
            <div className="relative flex items-center">
              <Filter className="w-3.5 h-3.5 text-zinc-500 absolute left-3 pointer-events-none" />
              <label htmlFor="campaign-filter" className="sr-only">
                Filtrar por campanha
              </label>
              <select
                id="campaign-filter"
                value={selectedCampaignId}
                onChange={(e) => onSelectCampaign(e.target.value)}
                className="h-9 pl-8 pr-3 rounded-lg bg-[#16161A] border border-zinc-800 text-xs sm:text-sm text-zinc-200 max-w-[210px] truncate focus:outline-none focus:border-amber-500/70 transition-colors cursor-pointer"
              >
                <option value="all">Todas as campanhas ({campaigns.length})</option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {!isPresentationMode && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenImport('campaigns')}
                  className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-[#16161A] hover:bg-zinc-800 border border-zinc-800 text-xs sm:text-sm font-medium text-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Importar CSV de campanhas ou adicionar novo mês"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-400" />
                  <span>Novo Mês / CSV</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenImport('creatives')}
                  className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-[#16161A] hover:bg-zinc-800 border border-zinc-800 text-xs sm:text-sm font-medium text-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-orange-400" />
                  <span>CSV Anúncios</span>
                </button>

                <button
                  type="button"
                  onClick={onExportPdf}
                  className="h-9 inline-flex items-center gap-1.5 px-3 rounded-lg bg-[#16161A] hover:bg-zinc-800 border border-zinc-800 text-xs sm:text-sm font-medium text-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Exportar PDF</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onTogglePresentation}
              className={`h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isPresentationMode
                  ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                  : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30'
              }`}
            >
              {isPresentationMode ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Sair da Apresentação</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Apresentação</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
