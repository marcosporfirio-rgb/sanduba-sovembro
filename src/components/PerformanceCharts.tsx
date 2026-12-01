import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  ReferenceLine,
} from 'recharts';
import { CampaignComputed, ConsolidatedMetrics } from '../types/marketing';
import {
  formatCurrencyBRL,
  formatIntegerBR,
  formatPercentBR,
  formatRoasBR,
} from '../utils/formatters';

interface PerformanceChartsProps {
  campaigns: CampaignComputed[];
  totals: ConsolidatedMetrics;
}

const PALETTE = ['#F59E0B', '#22C55E', '#EA580C', '#38BDF8', '#A855F7', '#F43F5E'];

interface TooltipEntry {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
  payload?: CampaignComputed;
}

const CustomChartTooltip: React.FC<{
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
  mode: 'currency' | 'invest_rev' | 'roas' | 'cpa' | 'purchases' | 'share';
}> = ({ active, payload, label, mode }) => {
  if (!active || !payload || payload.length === 0) return null;

  const row = payload[0]?.payload;
  const title = label || row?.name || payload[0]?.name || '';

  return (
    <div className="rounded-lg bg-[#111114] border border-zinc-700/90 px-3.5 py-2.5 shadow-xl text-xs">
      <p className="font-semibold text-zinc-100 mb-1.5">{title}</p>
      {mode === 'currency' && row && (
        <div className="space-y-1 font-mono-tabular">
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-400">Faturamento:</span>
            <span className="text-emerald-400 font-semibold">
              {formatCurrencyBRL(row.revenue)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-400">Participação:</span>
            <span className="text-amber-400">{formatPercentBR(row.revenueShare)}</span>
          </div>
        </div>
      )}

      {mode === 'invest_rev' && row && (
        <div className="space-y-1 font-mono-tabular">
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-400">Investimento:</span>
            <span className="text-orange-400 font-medium">
              {formatCurrencyBRL(row.spend)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-400">Faturamento:</span>
            <span className="text-emerald-400 font-semibold">
              {formatCurrencyBRL(row.revenue)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 pt-1 border-t border-zinc-800">
            <span className="text-zinc-400">ROAS:</span>
            <span className="text-amber-400">{formatRoasBR(row.roas)}</span>
          </div>
        </div>
      )}

      {mode === 'roas' && row && (
        <div className="space-y-1 font-mono-tabular">
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-400">ROAS:</span>
            <span className="text-amber-400 font-semibold">
              {formatRoasBR(row.roas)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-400">Retorno por real:</span>
            <span className="text-emerald-400">{formatCurrencyBRL(row.roas)}</span>
          </div>
        </div>
      )}

      {mode === 'cpa' && row && (
        <div className="space-y-1 font-mono-tabular">
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-400">Custo por compra:</span>
            <span className="text-amber-400 font-semibold">
              {formatCurrencyBRL(row.cpa)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-400">Compras:</span>
            <span className="text-zinc-200">{formatIntegerBR(row.purchases)}</span>
          </div>
        </div>
      )}

      {mode === 'purchases' && row && (
        <div className="space-y-1 font-mono-tabular">
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-400">Compras:</span>
            <span className="text-zinc-100 font-semibold">
              {formatIntegerBR(row.purchases)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-400">Part. nas compras:</span>
            <span className="text-amber-400">{formatPercentBR(row.purchaseShare)}</span>
          </div>
        </div>
      )}

      {mode === 'share' && row && (
        <div className="space-y-1 font-mono-tabular">
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-400">Participação no total:</span>
            <span className="text-amber-400 font-semibold">
              {formatPercentBR(row.revenueShare)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-400">Faturamento:</span>
            <span className="text-emerald-400">{formatCurrencyBRL(row.revenue)}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export const PerformanceCharts: React.FC<PerformanceChartsProps> = ({
  campaigns,
  totals,
}) => {
  const sortedByRevenue = [...campaigns].sort((a, b) => b.revenue - a.revenue);

  return (
    <section id="graficos-performance" className="scroll-mt-6 space-y-5">
      <div>
        <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-zinc-100 print-text-dark">
          Gráficos de Performance
        </h2>
        <p className="text-sm text-zinc-400 print-text-muted">
          Visualização comparativa de receita atribuída, eficiência de mídia e volume de compras por campanha
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. Gráfico de rosca com distribuição do faturamento por campanha */}
        <div className="rounded-xl bg-[#141417] border border-zinc-800/80 p-5 print-surface print-break-inside-avoid">
          <div className="mb-4">
            <h3 className="font-display text-sm sm:text-base font-semibold text-zinc-100 print-text-dark">
              Distribuição do Faturamento por Campanha
            </h3>
            <p className="text-xs text-zinc-400 print-text-muted">
              Composição da receita atribuída no período
            </p>
          </div>
          <div className="h-[270px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sortedByRevenue}
                  dataKey="revenue"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={64}
                  outerRadius={94}
                  paddingAngle={3}
                  stroke="#141417"
                  strokeWidth={2}
                >
                  {sortedByRevenue.map((entry, idx) => (
                    <Cell key={entry.id} fill={PALETTE[idx % PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomChartTooltip mode="currency" />} />
              </PieChart>
            </ResponsiveContainer>
            {/* Donut center readout */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[11px] text-zinc-400">Total</span>
              <span className="font-mono-tabular text-sm font-bold text-emerald-400">
                {formatCurrencyBRL(totals.revenue)}
              </span>
            </div>
          </div>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 pt-3 border-t border-zinc-800/70">
            {sortedByRevenue.map((c, idx) => (
              <div key={c.id} className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
                  />
                  <span className="text-zinc-300 truncate print-text-dark">{c.name}</span>
                </div>
                <span className="font-mono-tabular text-zinc-400 shrink-0">
                  {formatPercentBR(c.revenueShare, 1)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Gráfico de barras comparando investimento e faturamento */}
        <div className="rounded-xl bg-[#141417] border border-zinc-800/80 p-5 print-surface print-break-inside-avoid">
          <div className="mb-4">
            <h3 className="font-display text-sm sm:text-base font-semibold text-zinc-100 print-text-dark">
              Investimento vs. Faturamento Atribuído
            </h3>
            <p className="text-xs text-zinc-400 print-text-muted">
              Eixo esquerdo: Faturamento (R$) · Eixo direito: Investimento (R$)
            </p>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sortedByRevenue}
                margin={{ top: 10, right: 8, left: 0, bottom: 10 }}
                barGap={6}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#A1A1AA', fontSize: 12 }}
                  axisLine={{ stroke: '#27272A' }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fill: '#10B981', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: '#FB923C', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `R$${v}`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  content={<CustomChartTooltip mode="invest_rev" />}
                />
                <Legend
                  wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                  formatter={(value) => <span className="text-zinc-300">{value}</span>}
                />
                <Bar
                  yAxisId="right"
                  dataKey="spend"
                  name="Investimento (R$)"
                  fill="#EA580C"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={42}
                />
                <Bar
                  yAxisId="left"
                  dataKey="revenue"
                  name="Faturamento (R$)"
                  fill="#22C55E"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Gráfico de barras comparando ROAS por campanha */}
        <div className="rounded-xl bg-[#141417] border border-zinc-800/80 p-5 print-surface print-break-inside-avoid">
          <div className="mb-4">
            <h3 className="font-display text-sm sm:text-base font-semibold text-zinc-100 print-text-dark">
              ROAS por Campanha
            </h3>
            <p className="text-xs text-zinc-400 print-text-muted">
              Retorno bruto sobre investimento publicitário (linha tracejada = média consolidada {formatRoasBR(totals.roas)})
            </p>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sortedByRevenue}
                margin={{ top: 12, right: 12, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#A1A1AA', fontSize: 12 }}
                  axisLine={{ stroke: '#27272A' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#A1A1AA', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}x`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  content={<CustomChartTooltip mode="roas" />}
                />
                <ReferenceLine
                  y={totals.roas}
                  stroke="#FBBF24"
                  strokeDasharray="4 4"
                  strokeOpacity={0.7}
                />
                <Bar dataKey="roas" name="ROAS" radius={[6, 6, 0, 0]} maxBarSize={56}>
                  {sortedByRevenue.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={entry.roas >= totals.roas ? '#F59E0B' : '#71717A'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Gráfico comparativo de custo por compra */}
        <div className="rounded-xl bg-[#141417] border border-zinc-800/80 p-5 print-surface print-break-inside-avoid">
          <div className="mb-4">
            <h3 className="font-display text-sm sm:text-base font-semibold text-zinc-100 print-text-dark">
              Custo por Compra (CPA) por Campanha
            </h3>
            <p className="text-xs text-zinc-400 print-text-muted">
              Quanto menor o CPA, maior a eficiência de aquisição (consolidado: {formatCurrencyBRL(totals.cpa)})
            </p>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sortedByRevenue}
                margin={{ top: 12, right: 12, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#A1A1AA', fontSize: 12 }}
                  axisLine={{ stroke: '#27272A' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#A1A1AA', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `R$${v}`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  content={<CustomChartTooltip mode="cpa" />}
                />
                <ReferenceLine
                  y={totals.cpa}
                  stroke="#22C55E"
                  strokeDasharray="4 4"
                  strokeOpacity={0.65}
                />
                <Bar dataKey="cpa" name="CPA (R$)" radius={[6, 6, 0, 0]} maxBarSize={56}>
                  {sortedByRevenue.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={entry.cpa <= totals.cpa ? '#22C55E' : '#EA580C'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 5. Gráfico de volume de compras por campanha */}
        <div className="rounded-xl bg-[#141417] border border-zinc-800/80 p-5 print-surface print-break-inside-avoid">
          <div className="mb-4">
            <h3 className="font-display text-sm sm:text-base font-semibold text-zinc-100 print-text-dark">
              Volume de Compras por Campanha
            </h3>
            <p className="text-xs text-zinc-400 print-text-muted">
              Total de pedidos atribuídos ({formatIntegerBR(totals.purchases)} compras)
            </p>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sortedByRevenue}
                margin={{ top: 12, right: 12, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#A1A1AA', fontSize: 12 }}
                  axisLine={{ stroke: '#27272A' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#A1A1AA', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  content={<CustomChartTooltip mode="purchases" />}
                />
                <Bar
                  dataKey="purchases"
                  name="Compras"
                  fill="#FBBF24"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={56}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 6. Gráfico de participação de cada campanha no faturamento total */}
        <div className="rounded-xl bg-[#141417] border border-zinc-800/80 p-5 print-surface print-break-inside-avoid">
          <div className="mb-4">
            <h3 className="font-display text-sm sm:text-base font-semibold text-zinc-100 print-text-dark">
              Participação no Faturamento Total (%)
            </h3>
            <p className="text-xs text-zinc-400 print-text-muted">
              Representatividade percentual de cada campanha na receita atribuída
            </p>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sortedByRevenue}
                layout="vertical"
                margin={{ top: 8, right: 24, left: 16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: '#A1A1AA', fontSize: 11 }}
                  axisLine={{ stroke: '#27272A' }}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={125}
                  tick={{ fill: '#E4E4E7', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  content={<CustomChartTooltip mode="share" />}
                />
                <Bar
                  dataKey="revenueShare"
                  name="Participação (%)"
                  radius={[0, 6, 6, 0]}
                  barSize={26}
                >
                  {sortedByRevenue.map((entry, idx) => (
                    <Cell key={entry.id} fill={PALETTE[idx % PALETTE.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
};
