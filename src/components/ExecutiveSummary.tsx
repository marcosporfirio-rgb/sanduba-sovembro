import React from 'react';
import {
  TrendingUp,
  ShoppingBag,
  DollarSign,
  Eye,
  Receipt,
  Wallet,
  Coins,
  Info,
} from 'lucide-react';
import { ConsolidatedMetrics } from '../types/marketing';
import {
  formatCurrencyBRL,
  formatIntegerBR,
  formatRoasBR,
} from '../utils/formatters';

interface ExecutiveSummaryProps {
  metrics: ConsolidatedMetrics;
  activeCampaignName?: string;
}

export const ExecutiveSummary: React.FC<ExecutiveSummaryProps> = ({
  metrics,
  activeCampaignName,
}) => {
  return (
    <section id="resumo-executivo" className="scroll-mt-6 space-y-5 print-break-inside-avoid">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-zinc-100 print-text-dark">
            Resumo Executivo
          </h2>
          <p className="text-sm text-zinc-400 print-text-muted">
            {activeCampaignName
              ? `Indicadores consolidados da campanha: ${activeCampaignName}`
              : 'Indicadores consolidados calculados a partir da soma das campanhas ativas'}
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs text-zinc-400 print-text-muted">
          <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>Faturamento atribuído ao Meta Ads (não representa receita total da loja)</span>
        </div>
      </div>

      {/* Primary Focal Tier: Faturamento atribuído, ROAS, Compras */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Faturamento atribuído */}
        <div className="rounded-xl bg-[#151519] border border-amber-500/30 p-5 sm:p-6 flex flex-col justify-between print-surface">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-medium text-zinc-300 print-text-muted">
              Faturamento atribuído
            </span>
            <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4">
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold tracking-tight text-emerald-400">
              {formatCurrencyBRL(metrics.revenue)}
            </p>
            <p className="mt-1.5 text-xs text-zinc-400 print-text-muted">
              Conversões de compra registradas via Meta Ads
            </p>
          </div>
        </div>

        {/* ROAS */}
        <div className="rounded-xl bg-[#151519] border border-amber-500/30 p-5 sm:p-6 flex flex-col justify-between print-surface">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-medium text-zinc-300 print-text-muted">
              ROAS
            </span>
            <span className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4">
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold tracking-tight text-amber-400">
              {formatRoasBR(metrics.roas)}
            </p>
            <p className="mt-1.5 text-xs text-zinc-400 print-text-muted">
              Retorno bruto sobre investimento em mídia (não equivale a lucro líquido)
            </p>
          </div>
        </div>

        {/* Compras */}
        <div className="rounded-xl bg-[#151519] border border-amber-500/30 p-5 sm:p-6 flex flex-col justify-between print-surface">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-medium text-zinc-300 print-text-muted">
              Compras
            </span>
            <span className="p-2 rounded-lg bg-orange-500/10 text-orange-400 border border-orange-500/20">
              <ShoppingBag className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4">
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100 print-text-dark">
              {formatIntegerBR(metrics.purchases)}
            </p>
            <p className="mt-1.5 text-xs text-zinc-400 print-text-muted">
              Pedidos atribuídos às campanhas no período
            </p>
          </div>
        </div>
      </div>

      {/* Secondary Tier: Investimento, Custo por compra, Ticket médio, Impressões, Retorno por real investido */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="rounded-xl bg-[#141417] border border-zinc-800/80 p-4 print-surface">
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-400 print-text-muted">
            <span>Investimento</span>
            <Wallet className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
          </div>
          <p className="mt-2.5 font-mono-tabular text-lg sm:text-xl font-semibold text-zinc-100 print-text-dark">
            {formatCurrencyBRL(metrics.spend)}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">Valor gasto em Meta Ads</p>
        </div>

        <div className="rounded-xl bg-[#141417] border border-zinc-800/80 p-4 print-surface">
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-400 print-text-muted">
            <span>Custo por compra</span>
            <Receipt className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
          </div>
          <p className="mt-2.5 font-mono-tabular text-lg sm:text-xl font-semibold text-zinc-100 print-text-dark">
            {formatCurrencyBRL(metrics.cpa)}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">CPA médio consolidado</p>
        </div>

        <div className="rounded-xl bg-[#141417] border border-zinc-800/80 p-4 print-surface">
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-400 print-text-muted">
            <span>Ticket médio</span>
            <ShoppingBag className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
          </div>
          <p className="mt-2.5 font-mono-tabular text-lg sm:text-xl font-semibold text-zinc-100 print-text-dark">
            {formatCurrencyBRL(metrics.avgTicket)}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">Faturamento / compras</p>
        </div>

        <div className="rounded-xl bg-[#141417] border border-zinc-800/80 p-4 print-surface">
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-400 print-text-muted">
            <span>Impressões</span>
            <Eye className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
          </div>
          <p className="mt-2.5 font-mono-tabular text-lg sm:text-xl font-semibold text-zinc-100 print-text-dark">
            {formatIntegerBR(metrics.impressions)}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">Exibições totais dos anúncios</p>
        </div>

        <div className="col-span-2 sm:col-span-1 rounded-xl bg-[#141417] border border-zinc-800/80 p-4 print-surface">
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-400 print-text-muted">
            <span>Retorno por real investido</span>
            <Coins className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          </div>
          <p className="mt-2.5 font-mono-tabular text-lg sm:text-xl font-semibold text-emerald-400">
            {formatCurrencyBRL(metrics.returnPerReal)}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">Para cada R$ 1,00 investido</p>
        </div>
      </div>
    </section>
  );
};
