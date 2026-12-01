import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { CalendarRange, Plus, Trash2 } from 'lucide-react';
import { MonthlyDataset } from '../types/marketing';
import {
  computeConsolidatedMetrics,
  formatCurrencyBRL,
  formatIntegerBR,
  formatRoasBR,
} from '../utils/formatters';

interface MonthlyComparisonProps {
  datasets: MonthlyDataset[];
  onOpenAddMonth: () => void;
  onRemoveMonth: (id: string) => void;
}

export const MonthlyComparison: React.FC<MonthlyComparisonProps> = ({
  datasets,
  onOpenAddMonth,
  onRemoveMonth,
}) => {
  const monthlySummaries = datasets.map((d) => {
    const metrics = computeConsolidatedMetrics(d.campaigns);
    return {
      id: d.id,
      label: d.label,
      spend: metrics.spend,
      revenue: metrics.revenue,
      purchases: metrics.purchases,
      roas: metrics.roas,
      cpa: metrics.cpa,
      avgTicket: metrics.avgTicket,
    };
  });

  const hasEnoughMonths = monthlySummaries.length >= 2;

  return (
    <section id="comparativo-mensal" className="scroll-mt-6 space-y-5 print-break-inside-avoid">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <CalendarRange className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-zinc-100 print-text-dark">
              Comparativo Mensal
            </h2>
            <p className="text-sm text-zinc-400 print-text-muted">
              Evolução entre períodos conforme novos meses são importados via CSV
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenAddMonth}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#141417] hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-200 transition-colors no-print cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-amber-400" />
          <span>Adicionar novo mês (CSV)</span>
        </button>
      </div>

      {/* Integrity rule: temporal & monthly comparison charts only render when >= 2 months exist */}
      {!hasEnoughMonths ? (
        <div className="rounded-xl bg-[#141417] border border-zinc-800/80 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print-surface">
          <div className="space-y-1 max-w-2xl">
            <h3 className="font-display text-base font-semibold text-zinc-100 print-text-dark">
              Aguardando dados de outros meses para comparação
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed print-text-muted">
              Atualmente há apenas 1 mês carregado ({monthlySummaries[0]?.label}). Os gráficos
              temporais e comparativos mensais serão exibidos automaticamente assim que um segundo
              período for adicionado via importação de CSV.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAddMonth}
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs transition-colors no-print cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Adicionar Mês via CSV</span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Monthly Comparison Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-xl bg-[#141417] border border-zinc-800/80 p-5 print-surface">
              <h3 className="font-display text-sm sm:text-base font-semibold text-zinc-100 mb-4 print-text-dark">
                Evolução de Faturamento e Investimento
              </h3>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlySummaries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: '#A1A1AA', fontSize: 12 }} />
                    <YAxis
                      tick={{ fill: '#A1A1AA', fontSize: 11 }}
                      tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111114',
                        borderColor: '#3F3F46',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(val: unknown, name: unknown) => [
                        formatCurrencyBRL(Number(val)),
                        String(name),
                      ]}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar
                      dataKey="revenue"
                      name="Faturamento atribuído"
                      fill="#22C55E"
                      radius={[5, 5, 0, 0]}
                    />
                    <Bar
                      dataKey="spend"
                      name="Investimento"
                      fill="#EA580C"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl bg-[#141417] border border-zinc-800/80 p-5 print-surface">
              <h3 className="font-display text-sm sm:text-base font-semibold text-zinc-100 mb-4 print-text-dark">
                Evolução de ROAS e CPA Mensal
              </h3>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlySummaries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: '#A1A1AA', fontSize: 12 }} />
                    <YAxis yAxisId="left" tick={{ fill: '#F59E0B', fontSize: 11 }} />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      tick={{ fill: '#38BDF8', fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111114',
                        borderColor: '#3F3F46',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(val: unknown, name: unknown) => {
                        const label = String(name);
                        if (label.includes('ROAS')) return [formatRoasBR(Number(val)), label];
                        return [formatCurrencyBRL(Number(val)), label];
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="roas"
                      name="ROAS (x)"
                      stroke="#F59E0B"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="cpa"
                      name="CPA (R$)"
                      stroke="#38BDF8"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Monthly Summary Table */}
          <div className="rounded-xl bg-[#141417] border border-zinc-800/80 overflow-hidden print-surface">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 bg-[#18181D] text-xs font-medium text-zinc-400">
                    <th className="py-3 px-4 text-left">Mês</th>
                    <th className="py-3 px-4 text-right">Investimento</th>
                    <th className="py-3 px-4 text-right">Faturamento</th>
                    <th className="py-3 px-4 text-right">ROAS</th>
                    <th className="py-3 px-4 text-right">Compras</th>
                    <th className="py-3 px-4 text-right">CPA</th>
                    <th className="py-3 px-4 text-right">Ticket médio</th>
                    <th className="py-3 px-4 text-right no-print">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {monthlySummaries.map((m) => (
                    <tr key={m.id} className="hover:bg-zinc-800/30">
                      <td className="py-3 px-4 font-medium text-zinc-100 print-text-dark">
                        {m.label}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-zinc-200">
                        {formatCurrencyBRL(m.spend)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-emerald-400">
                        {formatCurrencyBRL(m.revenue)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-amber-400">
                        {formatRoasBR(m.roas)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-zinc-200">
                        {formatIntegerBR(m.purchases)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-zinc-200">
                        {formatCurrencyBRL(m.cpa)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular text-zinc-200">
                        {formatCurrencyBRL(m.avgTicket)}
                      </td>
                      <td className="py-3 px-4 text-right no-print">
                        {m.id !== '2026-11' && (
                          <button
                            type="button"
                            onClick={() => onRemoveMonth(m.id)}
                            className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors cursor-pointer"
                            title="Remover mês adicionado"
                            aria-label={`Remover ${m.label}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
