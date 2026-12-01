import React, { useMemo } from 'react';
import { Award, DollarSign, ShoppingBag, TrendingUp, Target, Receipt } from 'lucide-react';
import { CampaignComputed } from '../types/marketing';
import {
  formatCurrencyBRL,
  formatIntegerBR,
  formatRoasBR,
} from '../utils/formatters';

interface PerformanceHighlightsProps {
  campaigns: CampaignComputed[];
}

export const PerformanceHighlights: React.FC<PerformanceHighlightsProps> = ({
  campaigns,
}) => {
  const highlights = useMemo(() => {
    if (campaigns.length === 0) return [];

    const maxRevenue = [...campaigns].sort((a, b) => b.revenue - a.revenue)[0];
    const maxPurchases = [...campaigns].sort((a, b) => b.purchases - a.purchases)[0];
    const bestRoas = [...campaigns].sort((a, b) => b.roas - a.roas)[0];
    const withPurchases = campaigns.filter((c) => c.purchases > 0);
    const lowestCpa =
      withPurchases.length > 0
        ? [...withPurchases].sort((a, b) => a.cpa - b.cpa)[0]
        : campaigns[0];
    const maxTicket = [...campaigns].sort((a, b) => b.avgTicket - a.avgTicket)[0];

    return [
      {
        title: 'Maior faturamento',
        campaign: maxRevenue.name,
        value: formatCurrencyBRL(maxRevenue.revenue),
        icon: DollarSign,
        accentClass: 'text-emerald-400',
        iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
      },
      {
        title: 'Maior volume de vendas',
        campaign: maxPurchases.name,
        value: `${formatIntegerBR(maxPurchases.purchases)} compras`,
        icon: ShoppingBag,
        accentClass: 'text-amber-400',
        iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/25',
      },
      {
        title: 'Melhor ROAS',
        campaign: bestRoas.name,
        value: formatRoasBR(bestRoas.roas),
        icon: TrendingUp,
        accentClass: 'text-amber-400',
        iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/25',
      },
      {
        title: 'Menor custo por compra',
        campaign: lowestCpa.name,
        value: formatCurrencyBRL(lowestCpa.cpa),
        icon: Target,
        accentClass: 'text-emerald-400',
        iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
      },
      {
        title: 'Maior ticket médio',
        campaign: maxTicket.name,
        value: formatCurrencyBRL(maxTicket.avgTicket),
        icon: Receipt,
        accentClass: 'text-orange-400',
        iconBg: 'bg-orange-500/10 text-orange-400 border-orange-500/25',
      },
    ];
  }, [campaigns]);

  if (highlights.length === 0) return null;

  return (
    <section id="destaques-performance" className="scroll-mt-6 space-y-4 print-break-inside-avoid">
      <div className="flex items-center gap-2.5">
        <Award className="w-5 h-5 text-amber-400 shrink-0" />
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-zinc-100 print-text-dark">
            Destaques de Performance
          </h2>
          <p className="text-sm text-zinc-400 print-text-muted">
            Campanhas líderes em cada indicador-chave no período selecionado
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {highlights.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-xl bg-[#141417] border border-zinc-800/80 p-4 flex flex-col justify-between hover:border-amber-500/35 transition-colors print-surface"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-medium text-zinc-400 print-text-muted">
                  {item.title}
                </span>
                <span className={`p-1.5 rounded-lg border shrink-0 ${item.iconBg}`}>
                  <Icon className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="mt-4">
                <p className="text-sm font-semibold text-zinc-100 truncate print-text-dark">
                  {item.campaign}
                </p>
                <p className={`mt-1 font-mono-tabular text-lg font-bold ${item.accentClass}`}>
                  {item.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
