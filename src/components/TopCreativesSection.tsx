import React, { useMemo, useState } from 'react';
import {
  Image as ImageIcon,
  Upload,
  FileSpreadsheet,
  ArrowUpDown,
  Download,
  Film,
} from 'lucide-react';
import { CreativeRecord, CreativeSortKey } from '../types/marketing';
import {
  computeCreativeMetrics,
  formatCurrencyBRL,
  formatIntegerBR,
  formatPercentBR,
  formatRoasBR,
} from '../utils/formatters';

interface TopCreativesSectionProps {
  creatives: CreativeRecord[];
  onOpenImportCreatives: () => void;
  onAttachCreativeMedia: (creativeId: string, url: string, type: 'image' | 'video') => void;
}

const SORT_OPTIONS: { key: CreativeSortKey; label: string }[] = [
  { key: 'revenue', label: 'Maior faturamento' },
  { key: 'purchases', label: 'Mais compras' },
  { key: 'roas', label: 'Melhor ROAS' },
  { key: 'cpa', label: 'Menor CPA' },
];

export const TopCreativesSection: React.FC<TopCreativesSectionProps> = ({
  creatives,
  onOpenImportCreatives,
  onAttachCreativeMedia,
}) => {
  const [sortBy, setSortBy] = useState<CreativeSortKey>('revenue');
  const [showAll, setShowAll] = useState(false);

  const computed = useMemo(() => computeCreativeMetrics(creatives), [creatives]);

  const ranked = useMemo(() => {
    const sorted = [...computed].sort((a, b) => {
      if (sortBy === 'cpa') {
        const cpaA = a.purchases > 0 ? a.cpa : Number.POSITIVE_INFINITY;
        const cpaB = b.purchases > 0 ? b.cpa : Number.POSITIVE_INFINITY;
        return cpaA - cpaB;
      }
      return b[sortBy] - a[sortBy];
    });
    return showAll ? sorted : sorted.slice(0, 5);
  }, [computed, sortBy, showAll]);

  const handleDownloadBlankTemplate = () => {
    const headers = [
      'Nome do anúncio',
      'Nome da campanha',
      'Valor gasto (BRL)',
      'Valor de conversão da compra',
      'Compras',
      'Impressões',
      'Cliques no link',
      'CTR (todos)',
      'URL da mídia',
    ].join(',');
    const blob = new Blob([`\uFEFF${headers}\n`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'modelo-anuncios-meta-ads.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleLocalMediaSelect = (
    creativeId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    const mediaType = file.type.startsWith('video/') ? 'video' : 'image';
    onAttachCreativeMedia(creativeId, objectUrl, mediaType);
  };

  return (
    <section id="principais-criativos" className="scroll-mt-6 space-y-5 print-break-inside-avoid">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-zinc-100 print-text-dark">
            Principais Criativos (Top 5 Anúncios)
          </h2>
          <p className="text-sm text-zinc-400 print-text-muted">
            Ranking dos anúncios com melhor desempenho importados do Meta Ads
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          {creatives.length > 0 && (
            <div className="inline-flex items-center gap-1 bg-[#141417] border border-zinc-800 rounded-lg p-1">
              <ArrowUpDown className="w-3.5 h-3.5 text-zinc-500 ml-2 mr-1" />
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setSortBy(opt.key)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    sortBy === opt.key
                      ? 'bg-amber-500 text-zinc-950 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={onOpenImportCreatives}
            className="h-9 inline-flex items-center gap-2 px-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs transition-colors whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{creatives.length > 0 ? 'Atualizar CSV de Anúncios' : 'Importar CSV de Anúncios'}</span>
          </button>
        </div>
      </div>

      {/* Pending State when no creative CSV has been imported */}
      {creatives.length === 0 ? (
        <div className="rounded-xl bg-[#141417] border border-dashed border-zinc-700/80 p-8 sm:p-10 text-center print-surface">
          <div className="mx-auto w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 mb-4">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <h3 className="font-display text-base sm:text-lg font-semibold text-zinc-100 print-text-dark">
            Dados dos criativos pendentes
          </h3>
          <p className="mt-2 max-w-xl mx-auto text-sm text-zinc-400 leading-relaxed print-text-muted">
            O arquivo de campanhas importado não contém detalhamento por anúncio individual.
            Para exibir o ranking dos cinco melhores criativos (com imagem/vídeo, compras, CPA,
            ROAS, CTR e participação nas vendas), importe o relatório de anúncios exportado do Meta Ads.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 no-print">
            <button
              type="button"
              onClick={onOpenImportCreatives}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Importar CSV de Anúncios</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadBlankTemplate}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1A1A1F] hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-medium text-sm transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-zinc-400" />
              <span>Baixar modelo de cabeçalho CSV</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
            {ranked.map((ad, index) => (
              <article
                key={ad.id}
                className="rounded-xl bg-[#141417] border border-zinc-800/80 overflow-hidden flex flex-col justify-between print-surface"
              >
                {/* Media Slot (Image or Video) */}
                <div className="relative aspect-4/3 bg-[#0E0E11] border-b border-zinc-800/80 flex items-center justify-center overflow-hidden">
                  {ad.mediaUrl ? (
                    ad.mediaType === 'video' ? (
                      <video
                        src={ad.mediaUrl}
                        controls
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={ad.mediaUrl}
                        alt={ad.adName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : (
                    <div className="flex flex-col items-center justify-center px-4 text-center">
                      <div className="w-10 h-10 rounded-lg bg-zinc-800/80 border border-zinc-700/70 flex items-center justify-center text-zinc-400 mb-2">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                      <span className="text-xs text-zinc-400">
                        Espaço para imagem ou vídeo
                      </span>
                      <label className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-400 hover:text-amber-300 cursor-pointer no-print">
                        <Film className="w-3 h-3" />
                        <span>Anexar mídia local</span>
                        <input
                          type="file"
                          accept="image/*,video/*"
                          className="sr-only"
                          onChange={(e) => handleLocalMediaSelect(ad.id, e)}
                        />
                      </label>
                    </div>
                  )}

                  <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-zinc-950/85 border border-zinc-700/80 font-mono-tabular text-xs font-bold text-amber-400">
                    #{index + 1}
                  </div>
                </div>

                {/* Creative Content & Metrics */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3
                      className="font-display text-sm font-semibold text-zinc-100 line-clamp-2 print-text-dark"
                      title={ad.adName}
                    >
                      {ad.adName}
                    </h3>
                    <p
                      className="mt-0.5 text-xs text-zinc-400 truncate print-text-muted"
                      title={ad.campaignName}
                    >
                      {ad.campaignName}
                    </p>
                  </div>

                  <dl className="grid grid-cols-2 gap-x-3 gap-y-2 pt-3 border-t border-zinc-800/80 text-xs">
                    <div>
                      <dt className="text-zinc-500">Faturamento</dt>
                      <dd className="font-mono-tabular font-semibold text-emerald-400">
                        {formatCurrencyBRL(ad.revenue)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500">Investimento</dt>
                      <dd className="font-mono-tabular text-zinc-200 print-text-dark">
                        {formatCurrencyBRL(ad.spend)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500">Compras</dt>
                      <dd className="font-mono-tabular font-semibold text-zinc-100 print-text-dark">
                        {formatIntegerBR(ad.purchases)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500">ROAS</dt>
                      <dd className="font-mono-tabular font-semibold text-amber-400">
                        {formatRoasBR(ad.roas)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500">CPA</dt>
                      <dd className="font-mono-tabular text-zinc-200 print-text-dark">
                        {formatCurrencyBRL(ad.cpa)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500">CTR</dt>
                      <dd className="font-mono-tabular text-zinc-200 print-text-dark">
                        {formatPercentBR(ad.ctr)}
                      </dd>
                    </div>
                    <div className="col-span-2 pt-1 border-t border-zinc-800/60 flex items-center justify-between">
                      <dt className="text-zinc-400">Part. nas vendas</dt>
                      <dd className="font-mono-tabular font-semibold text-amber-300">
                        {formatPercentBR(ad.salesShare)}
                      </dd>
                    </div>
                  </dl>
                </div>
              </article>
            ))}
          </div>

          {creatives.length > 5 && (
            <div className="flex justify-center no-print">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="px-4 py-2 rounded-lg bg-[#141417] hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 transition-colors cursor-pointer"
              >
                {showAll
                  ? 'Exibir apenas Top 5'
                  : `Exibir todos os ${creatives.length} criativos importados`}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
