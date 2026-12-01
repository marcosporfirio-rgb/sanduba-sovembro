import { useCallback, useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { NOVEMBER_2026_DATASET } from './data/november2026';
import {
  CampaignRecord,
  CreativeRecord,
  MonthlyDataset,
} from './types/marketing';
import {
  computeCampaignMetrics,
  computeConsolidatedMetrics,
} from './utils/formatters';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ExecutiveSummary } from './components/ExecutiveSummary';
import { CampaignTable } from './components/CampaignTable';
import { PerformanceCharts } from './components/PerformanceCharts';
import { PerformanceHighlights } from './components/PerformanceHighlights';
import { TopCreativesSection } from './components/TopCreativesSection';
import { AnalysisInsights } from './components/AnalysisInsights';
import { GrowthSimulator } from './components/GrowthSimulator';
import { MonthlyComparison } from './components/MonthlyComparison';
import { CsvImportModal } from './components/CsvImportModal';

const SECTION_IDS = [
  'resumo-executivo',
  'desempenho-campanha',
  'graficos-performance',
  'destaques-performance',
  'principais-criativos',
  'analise-insights',
  'simulador-crescimento',
  'comparativo-mensal',
];

export default function App() {
  const [datasets, setDatasets] = useState<MonthlyDataset[]>([NOVEMBER_2026_DATASET]);
  const [selectedMonthId, setSelectedMonthId] = useState<string>(NOVEMBER_2026_DATASET.id);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('all');
  const [activeSection, setActiveSection] = useState<string>('resumo-executivo');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isPresentationMode, setIsPresentationMode] = useState(false);

  const [importModalState, setImportModalState] = useState<{
    isOpen: boolean;
    tab: 'campaigns' | 'creatives';
  }>({ isOpen: false, tab: 'campaigns' });

  const activeDataset = useMemo(
    () => datasets.find((d) => d.id === selectedMonthId) || datasets[0],
    [datasets, selectedMonthId]
  );

  // Reset campaign filter if switching to a month where that campaign ID doesn't exist
  useEffect(() => {
    if (
      selectedCampaignId !== 'all' &&
      !activeDataset.campaigns.some((c) => c.id === selectedCampaignId)
    ) {
      setSelectedCampaignId('all');
    }
  }, [activeDataset, selectedCampaignId]);

  // Track active section on scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: [0.1, 0.35] }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [datasets.length]);

  // Sync fullscreen escape
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsPresentationMode(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isPresentationMode) {
        setIsPresentationMode(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPresentationMode]);

  const handleTogglePresentation = useCallback(async () => {
    const next = !isPresentationMode;
    setIsPresentationMode(next);
    try {
      if (next && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      } else if (!next && document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback to CSS presentation mode if iframe blocks native Fullscreen API
    }
  }, [isPresentationMode]);

  const handleNavigate = (sectionId: string) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleExportPdf = () => {
    window.print();
  };

  // Period totals (for true revenue share calculation)
  const periodTotals = useMemo(
    () => computeConsolidatedMetrics(activeDataset.campaigns),
    [activeDataset.campaigns]
  );

  const filteredCampaignRecords = useMemo(() => {
    if (selectedCampaignId === 'all') return activeDataset.campaigns;
    return activeDataset.campaigns.filter((c) => c.id === selectedCampaignId);
  }, [activeDataset.campaigns, selectedCampaignId]);

  const filteredTotals = useMemo(
    () => computeConsolidatedMetrics(filteredCampaignRecords),
    [filteredCampaignRecords]
  );

  const computedCampaigns = useMemo(
    () =>
      computeCampaignMetrics(
        filteredCampaignRecords,
        periodTotals.revenue,
        periodTotals.purchases
      ),
    [filteredCampaignRecords, periodTotals.revenue, periodTotals.purchases]
  );

  const allComputedCampaigns = useMemo(
    () => computeCampaignMetrics(activeDataset.campaigns),
    [activeDataset.campaigns]
  );

  const activeCampaignName =
    selectedCampaignId !== 'all'
      ? activeDataset.campaigns.find((c) => c.id === selectedCampaignId)?.name
      : undefined;

  const filteredCreatives = useMemo(() => {
    if (!activeCampaignName) return activeDataset.creatives;
    return activeDataset.creatives.filter(
      (ad) =>
        ad.campaignName.toLowerCase() === activeCampaignName.toLowerCase()
    );
  }, [activeDataset.creatives, activeCampaignName]);

  const handleImportCampaigns = (payload: {
    mode: 'replace' | 'new_month';
    monthLabel: string;
    periodStart: string;
    periodEnd: string;
    campaigns: CampaignRecord[];
  }) => {
    if (payload.mode === 'replace') {
      setDatasets((prev) =>
        prev.map((d) =>
          d.id === activeDataset.id
            ? {
                ...d,
                campaigns: payload.campaigns,
                periodStart: payload.periodStart || d.periodStart,
                periodEnd: payload.periodEnd || d.periodEnd,
              }
            : d
        )
      );
      setSelectedCampaignId('all');
    } else {
      const newId = `month-${Date.now()}`;
      const newDataset: MonthlyDataset = {
        id: newId,
        label: payload.monthLabel,
        periodStart: payload.periodStart,
        periodEnd: payload.periodEnd,
        source: 'Meta Ads',
        campaigns: payload.campaigns,
        creatives: [],
      };
      setDatasets((prev) => [...prev, newDataset]);
      setSelectedMonthId(newId);
      setSelectedCampaignId('all');
    }
  };

  const handleImportCreatives = (creatives: CreativeRecord[]) => {
    setDatasets((prev) =>
      prev.map((d) =>
        d.id === activeDataset.id ? { ...d, creatives } : d
      )
    );
  };

  const handleAttachCreativeMedia = (
    creativeId: string,
    url: string,
    type: 'image' | 'video'
  ) => {
    setDatasets((prev) =>
      prev.map((d) =>
        d.id === activeDataset.id
          ? {
              ...d,
              creatives: d.creatives.map((c) =>
                c.id === creativeId ? { ...c, mediaUrl: url, mediaType: type } : c
              ),
            }
          : d
      )
    );
  };

  const handleRemoveMonth = (id: string) => {
    setDatasets((prev) => {
      const remaining = prev.filter((d) => d.id !== id);
      if (selectedMonthId === id && remaining.length > 0) {
        setSelectedMonthId(remaining[0].id);
      }
      return remaining;
    });
  };

  return (
    <div className="min-h-screen flex bg-[#0B0B0D] text-zinc-100">
      {!isPresentationMode && (
        <Sidebar
          activeSection={activeSection}
          onNavigate={handleNavigate}
          onOpenImport={(tab = 'campaigns') =>
            setImportModalState({ isOpen: true, tab })
          }
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
          monthCount={datasets.length}
          hasCreatives={activeDataset.creatives.length > 0}
        />
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeDataset={activeDataset}
          datasets={datasets}
          selectedMonthId={selectedMonthId}
          onSelectMonth={setSelectedMonthId}
          campaigns={activeDataset.campaigns}
          selectedCampaignId={selectedCampaignId}
          onSelectCampaign={setSelectedCampaignId}
          onOpenImport={(tab = 'campaigns') =>
            setImportModalState({ isOpen: true, tab })
          }
          onExportPdf={handleExportPdf}
          isPresentationMode={isPresentationMode}
          onTogglePresentation={handleTogglePresentation}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />

        <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10 sm:space-y-12">
          {/* Active single-campaign filter banner */}
          {activeCampaignName && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3 no-print">
              <p className="text-xs sm:text-sm text-amber-200">
                Visualizando filtro por campanha:{' '}
                <strong className="font-semibold text-amber-400">
                  {activeCampaignName}
                </strong>
              </p>
              <button
                type="button"
                onClick={() => setSelectedCampaignId('all')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700 text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Limpar filtro</span>
              </button>
            </div>
          )}

          {/* Seção 1: Resumo Executivo */}
          <ExecutiveSummary
            metrics={filteredTotals}
            activeCampaignName={activeCampaignName}
          />

          {/* Seção 2: Desempenho por Campanha */}
          <CampaignTable
            campaigns={allComputedCampaigns}
            totals={periodTotals}
            selectedCampaignId={selectedCampaignId}
            onSelectCampaign={setSelectedCampaignId}
          />

          {/* Seção 3: Gráficos de Performance */}
          <PerformanceCharts
            campaigns={computedCampaigns}
            totals={filteredTotals}
          />

          {/* Seção 4: Destaques de Performance */}
          <PerformanceHighlights campaigns={allComputedCampaigns} />

          {/* Seção 5: Principais Criativos */}
          <TopCreativesSection
            creatives={filteredCreatives}
            onOpenImportCreatives={() =>
              setImportModalState({ isOpen: true, tab: 'creatives' })
            }
            onAttachCreativeMedia={handleAttachCreativeMedia}
          />

          {/* Seção 6: Análise e Insights */}
          <AnalysisInsights
            campaigns={allComputedCampaigns}
            totals={periodTotals}
            hasCreatives={activeDataset.creatives.length > 0}
          />

          {/* Seção 7: Simulador de Crescimento */}
          <GrowthSimulator
            baselineSpend={filteredTotals.spend}
            baselineRoas={filteredTotals.roas}
            baselineTicket={filteredTotals.avgTicket}
          />

          {/* Seção 8: Comparativo Mensal */}
          <MonthlyComparison
            datasets={datasets}
            onOpenAddMonth={() =>
              setImportModalState({ isOpen: true, tab: 'campaigns' })
            }
            onRemoveMonth={handleRemoveMonth}
          />

          {/* Quiet Footer */}
          <footer className="pt-6 pb-4 border-t border-zinc-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-zinc-500">
            <span>Sanduba Secreto · Relatório de Performance Digital (Meta Ads)</span>
            <span>
              Indicadores consolidados calculados pelas somas do período · Faturamento atribuído ≠ faturamento total
            </span>
          </footer>
        </main>
      </div>

      {/* CSV Import Modal */}
      <CsvImportModal
        isOpen={importModalState.isOpen}
        initialTab={importModalState.tab}
        activeMonthLabel={activeDataset.label}
        onClose={() => setImportModalState((prev) => ({ ...prev, isOpen: false }))}
        onImportCampaigns={handleImportCampaigns}
        onImportCreatives={handleImportCreatives}
      />
    </div>
  );
}
