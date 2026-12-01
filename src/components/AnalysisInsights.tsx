import React, { useMemo } from 'react';
import { Lightbulb, ShieldCheck, CheckCircle2, AlertTriangle } from 'lucide-react';
import { CampaignComputed, ConsolidatedMetrics } from '../types/marketing';
import {
  formatCurrencyBRL,
  formatPercentBR,
  formatRoasBR,
} from '../utils/formatters';

interface AnalysisInsightsProps {
  campaigns: CampaignComputed[];
  totals: ConsolidatedMetrics;
  hasCreatives: boolean;
}

export const AnalysisInsights: React.FC<AnalysisInsightsProps> = ({
  campaigns,
  totals,
  hasCreatives,
}) => {
  const insights = useMemo(() => {
    if (campaigns.length === 0) return [];

    const byRevenue = [...campaigns].sort((a, b) => b.revenue - a.revenue);
    const byRoas = [...campaigns].sort((a, b) => b.roas - a.roas);
    const lowestRoas = byRoas[byRoas.length - 1];
    const topRevenue = byRevenue[0];
    const topRoas = byRoas[0];

    const list: { text: string; type: 'positive' | 'warning' | 'action' }[] = [];

    // 1. Top revenue share
    list.push({
      type: 'positive',
      text: `A campanha ${topRevenue.name} representa ${formatPercentBR(
        topRevenue.revenueShare
      )} do faturamento atribuído (${formatCurrencyBRL(topRevenue.revenue)}).`,
    });

    // 2. Best ROAS
    list.push({
      type: 'positive',
      text: `A campanha ${topRoas.name} apresentou o melhor ROAS do período (${formatRoasBR(
        topRoas.roas
      )}).`,
    });

    // 3. CPA comparison between best ROAS campaign and top volume/revenue campaign
    if (topRoas.id !== topRevenue.id && topRevenue.cpa > 0 && topRoas.cpa > 0) {
      const diffPct = ((topRevenue.cpa - topRoas.cpa) / topRevenue.cpa) * 100;
      if (diffPct > 0) {
        list.push({
          type: 'positive',
          text: `${topRoas.name} registrou CPA aproximadamente ${formatPercentBR(
            diffPct
          )} inferior ao da campanha ${topRevenue.name} (${formatCurrencyBRL(
            topRoas.cpa
          )} vs. ${formatCurrencyBRL(topRevenue.cpa)}).`,
        });
      }
    }

    // 4. Lowest relative efficiency
    if (campaigns.length > 1 && lowestRoas.id !== topRoas.id) {
      list.push({
        type: 'warning',
        text: `A campanha ${lowestRoas.name} apresentou a menor eficiência relativa do período (ROAS de ${formatRoasBR(
          lowestRoas.roas
        )} e CPA de ${formatCurrencyBRL(lowestRoas.cpa)}).`,
      });
    }

    // 5. Gradual budget scaling guidance
    list.push({
      type: 'action',
      text: `Avaliar aumento gradual do investimento nas campanhas mais eficientes (${topRoas.name} e ${topRevenue.name}), monitorando a manutenção do ROAS consolidado (${formatRoasBR(
        totals.roas
      )}) e do CPA (${formatCurrencyBRL(totals.cpa)}).`,
    });

    // 6. Creative attribution before scaling
    list.push({
      type: 'action',
      text: hasCreatives
        ? 'Priorizar a verba nos criativos com maior volume de compras e menor CPA identificados no ranking antes de expandir o orçamento.'
        : 'Identificar os criativos responsáveis pelo maior volume de compras (importando o CSV de anúncios) antes de tomar decisões de escala.',
    });

    return list;
  }, [campaigns, totals, hasCreatives]);

  return (
    <section id="analise-insights" className="scroll-mt-6 space-y-4 print-break-inside-avoid">
      <div className="flex items-center gap-2.5">
        <Lightbulb className="w-5 h-5 text-amber-400 shrink-0" />
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-zinc-100 print-text-dark">
            Análise e Insights
          </h2>
          <p className="text-sm text-zinc-400 print-text-muted">
            Leitura estratégica sobre concentração de receita, eficiência de aquisição e próximos passos
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {insights.map((item, idx) => (
          <div
            key={idx}
            className="rounded-xl bg-[#141417] border border-zinc-800/80 p-4 flex items-start gap-3 print-surface"
          >
            {item.type === 'warning' ? (
              <AlertTriangle className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
            ) : item.type === 'positive' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            )}
            <p className="text-sm text-zinc-200 leading-relaxed print-text-dark">
              {item.text}
            </p>
          </div>
        ))}
      </div>

      {/* Data Integrity Disclosure */}
      <div className="rounded-xl bg-[#111114] border border-zinc-800/80 px-4 py-3.5 flex items-start gap-3 print-surface">
        <ShieldCheck className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
        <p className="text-xs text-zinc-400 leading-relaxed print-text-muted">
          <strong className="text-zinc-200 font-medium print-text-dark">
            Nota de integridade dos dados:
          </strong>{' '}
          O faturamento atribuído refere-se exclusivamente às conversões rastreadas pelo Meta Ads e não
          representa o faturamento total da hamburgueria Sanduba Secreto. O indicador ROAS expressa o
          retorno bruto sobre o investimento em mídia paga e não deve ser interpretado como lucro líquido.
        </p>
      </div>
    </section>
  );
};
