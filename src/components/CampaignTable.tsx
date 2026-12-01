import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from 'lucide-react';
import {
  CampaignComputed,
  CampaignSortKey,
  ConsolidatedMetrics,
  SortDirection,
} from '../types/marketing';
import {
  formatCurrencyBRL,
  formatIntegerBR,
  formatPercentBR,
  formatRoasBR,
} from '../utils/formatters';

interface CampaignTableProps {
  campaigns: CampaignComputed[];
  totals: ConsolidatedMetrics;
  selectedCampaignId: string;
  onSelectCampaign: (id: string) => void;
}

const COLUMNS: {
  key: CampaignSortKey;
  label: string;
  align: 'left' | 'right';
}[] = [
  { key: 'name', label: 'Campanha', align: 'left' },
  { key: 'spend', label: 'Investimento', align: 'right' },
  { key: 'revenue', label: 'Faturamento', align: 'right' },
  { key: 'revenueShare', label: 'Participação', align: 'right' },
  { key: 'purchases', label: 'Compras', align: 'right' },
  { key: 'cpa', label: 'CPA', align: 'right' },
  { key: 'roas', label: 'ROAS', align: 'right' },
  { key: 'avgTicket', label: 'Ticket médio', align: 'right' },
  { key: 'impressions', label: 'Impressões', align: 'right' },
];

export const CampaignTable: React.FC<CampaignTableProps> = ({
  campaigns,
  totals,
  selectedCampaignId,
  onSelectCampaign,
}) => {
  const [sortKey, setSortKey] = useState<CampaignSortKey>('revenue');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [query, setQuery] = useState('');

  const handleSort = (key: CampaignSortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' ? 'asc' : 'desc');
    }
  };

  const sortedCampaigns = useMemo(() => {
    const filtered = query.trim()
      ? campaigns.filter(
          (c) =>
            c.name.toLowerCase().includes(query.toLowerCase()) ||
            c.rawName.toLowerCase().includes(query.toLowerCase())
        )
      : campaigns;

    return [...filtered].sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortKey === 'name') {
        return a.name.localeCompare(b.name, 'pt-BR') * dir;
      }
      return (a[sortKey] - b[sortKey]) * dir;
    });
  }, [campaigns, query, sortKey, sortDir]);

  return (
    <section id="desempenho-campanha" className="scroll-mt-6 space-y-4 print-break-inside-avoid">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-zinc-100 print-text-dark">
            Desempenho por Campanha
          </h2>
          <p className="text-sm text-zinc-400 print-text-muted">
            Clique nos cabeçalhos para ordenar por qualquer métrica ou selecione uma linha para filtrar
          </p>
        </div>

        <div className="relative w-full sm:w-64 no-print">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar campanha..."
            aria-label="Buscar campanha na tabela"
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#141417] border border-zinc-800 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500/70 transition-colors"
          />
        </div>
      </div>

      <div className="rounded-xl bg-[#141417] border border-zinc-800/80 overflow-hidden print-surface">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-zinc-800 bg-[#18181D] text-xs font-medium text-zinc-400">
                {COLUMNS.map((col) => {
                  const isActive = sortKey === col.key;
                  return (
                    <th
                      key={col.key}
                      scope="col"
                      className={`py-3 px-4 whitespace-nowrap ${
                        col.align === 'right' ? 'text-right' : 'text-left'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        className={`inline-flex items-center gap-1.5 hover:text-zinc-100 transition-colors cursor-pointer ${
                          col.align === 'right' ? 'flex-row-reverse' : ''
                        } ${isActive ? 'text-amber-400 font-semibold' : ''}`}
                      >
                        <span>{col.label}</span>
                        {isActive ? (
                          sortDir === 'asc' ? (
                            <ArrowUp className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 shrink-0" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
                        )}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {sortedCampaigns.length === 0 ? (
                <tr>
                  <td colSpan={COLUMNS.length} className="py-8 text-center text-zinc-400">
                    Nenhuma campanha corresponde à busca informada.
                  </td>
                </tr>
              ) : (
                sortedCampaigns.map((c) => {
                  const isSelected = selectedCampaignId === c.id;
                  return (
                    <tr
                      key={c.id}
                      onClick={() =>
                        onSelectCampaign(isSelected ? 'all' : c.id)
                      }
                      className={`transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-amber-500/10 hover:bg-amber-500/15'
                          : 'hover:bg-zinc-800/40'
                      }`}
                      title="Clique para filtrar o dashboard por esta campanha"
                    >
                      <td className="py-3.5 px-4 text-left min-w-[210px]">
                        <div className="font-medium text-zinc-100 print-text-dark">
                          {c.name}
                        </div>
                        {c.rawName !== c.name && (
                          <div className="text-[11px] text-zinc-500 truncate max-w-[260px]">
                            {c.rawName}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-zinc-200 whitespace-nowrap print-text-dark">
                        {formatCurrencyBRL(c.spend)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold text-emerald-400 whitespace-nowrap">
                        {formatCurrencyBRL(c.revenue)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-zinc-300 whitespace-nowrap print-text-dark">
                        {formatPercentBR(c.revenueShare)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-zinc-200 whitespace-nowrap print-text-dark">
                        {formatIntegerBR(c.purchases)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-zinc-200 whitespace-nowrap print-text-dark">
                        {formatCurrencyBRL(c.cpa)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold text-amber-400 whitespace-nowrap">
                        {formatRoasBR(c.roas)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-zinc-200 whitespace-nowrap print-text-dark">
                        {formatCurrencyBRL(c.avgTicket)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular text-zinc-300 whitespace-nowrap print-text-dark">
                        {formatIntegerBR(c.impressions)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr className="border-t border-zinc-700 bg-[#18181D] font-semibold">
                <td className="py-3.5 px-4 text-left text-zinc-100 print-text-dark">
                  Total Consolidado
                </td>
                <td className="py-3.5 px-4 text-right font-mono-tabular text-zinc-100 whitespace-nowrap print-text-dark">
                  {formatCurrencyBRL(totals.spend)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono-tabular text-emerald-400 whitespace-nowrap">
                  {formatCurrencyBRL(totals.revenue)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono-tabular text-zinc-200 whitespace-nowrap print-text-dark">
                  100,00%
                </td>
                <td className="py-3.5 px-4 text-right font-mono-tabular text-zinc-100 whitespace-nowrap print-text-dark">
                  {formatIntegerBR(totals.purchases)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono-tabular text-zinc-100 whitespace-nowrap print-text-dark">
                  {formatCurrencyBRL(totals.cpa)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono-tabular text-amber-400 whitespace-nowrap">
                  {formatRoasBR(totals.roas)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono-tabular text-zinc-100 whitespace-nowrap print-text-dark">
                  {formatCurrencyBRL(totals.avgTicket)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono-tabular text-zinc-100 whitespace-nowrap print-text-dark">
                  {formatIntegerBR(totals.impressions)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  );
};
