import {
  CampaignComputed,
  CampaignRecord,
  ConsolidatedMetrics,
  CreativeComputed,
  CreativeRecord,
} from '../types/marketing';

export function formatCurrencyBRL(value: number): string {
  if (!Number.isFinite(value)) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatIntegerBR(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatDecimalBR(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0,00';
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatRoasBR(value: number): string {
  return `${formatDecimalBR(value, 2)}x`;
}

export function formatPercentBR(value: number, decimals = 2): string {
  return `${formatDecimalBR(value, decimals)}%`;
}

export function formatDateBR(isoDate?: string): string {
  if (!isoDate) return '—';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/**
 * Calculates consolidated metrics strictly from sums (never averaging individual ratios).
 */
export function computeConsolidatedMetrics(
  campaigns: CampaignRecord[]
): ConsolidatedMetrics {
  const spend = campaigns.reduce((acc, c) => acc + c.spend, 0);
  const revenue = campaigns.reduce((acc, c) => acc + c.revenue, 0);
  const purchases = campaigns.reduce((acc, c) => acc + c.purchases, 0);
  const impressions = campaigns.reduce((acc, c) => acc + c.impressions, 0);

  const roas = spend > 0 ? revenue / spend : 0;
  const cpa = purchases > 0 ? spend / purchases : 0;
  const avgTicket = purchases > 0 ? revenue / purchases : 0;

  return {
    spend,
    revenue,
    purchases,
    impressions,
    roas,
    cpa,
    avgTicket,
    returnPerReal: roas,
  };
}

/**
 * Enriches campaigns with calculated ROAS, CPA, avgTicket, and share of revenue/purchases.
 */
export function computeCampaignMetrics(
  campaigns: CampaignRecord[],
  totalRevenueOverride?: number,
  totalPurchasesOverride?: number
): CampaignComputed[] {
  const totalRevenue =
    totalRevenueOverride ?? campaigns.reduce((acc, c) => acc + c.revenue, 0);
  const totalPurchases =
    totalPurchasesOverride ?? campaigns.reduce((acc, c) => acc + c.purchases, 0);

  return campaigns.map((c) => ({
    ...c,
    cpa: c.purchases > 0 ? c.spend / c.purchases : 0,
    roas: c.spend > 0 ? c.revenue / c.spend : 0,
    avgTicket: c.purchases > 0 ? c.revenue / c.purchases : 0,
    revenueShare: totalRevenue > 0 ? (c.revenue / totalRevenue) * 100 : 0,
    purchaseShare: totalPurchases > 0 ? (c.purchases / totalPurchases) * 100 : 0,
  }));
}

/**
 * Enriches creatives with CPA, ROAS, and share of total creative purchases.
 */
export function computeCreativeMetrics(
  creatives: CreativeRecord[]
): CreativeComputed[] {
  const totalPurchases = creatives.reduce((acc, c) => acc + c.purchases, 0);

  return creatives.map((c) => ({
    ...c,
    cpa: c.purchases > 0 ? c.spend / c.purchases : 0,
    roas: c.spend > 0 ? c.revenue / c.spend : 0,
    salesShare: totalPurchases > 0 ? (c.purchases / totalPurchases) * 100 : 0,
  }));
}
