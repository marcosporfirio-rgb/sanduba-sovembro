export interface CampaignRecord {
  id: string;
  /** Friendly display name (e.g., "Vendas contínuas") */
  name: string;
  /** Original Meta Ads campaign name from CSV */
  rawName: string;
  spend: number;
  revenue: number;
  purchases: number;
  impressions: number;
  views?: number;
  startDate?: string;
  endDate?: string;
}

export interface CampaignComputed extends CampaignRecord {
  cpa: number;
  roas: number;
  avgTicket: number;
  revenueShare: number;
  purchaseShare: number;
}

export interface CreativeRecord {
  id: string;
  adName: string;
  campaignName: string;
  spend: number;
  revenue: number;
  purchases: number;
  impressions: number;
  clicks: number;
  ctr: number; // percentage, e.g., 2.45 for 2.45%
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
}

export interface CreativeComputed extends CreativeRecord {
  cpa: number;
  roas: number;
  salesShare: number;
}

export interface ConsolidatedMetrics {
  spend: number;
  revenue: number;
  purchases: number;
  impressions: number;
  roas: number;
  cpa: number;
  avgTicket: number;
  returnPerReal: number;
}

export interface MonthlyDataset {
  id: string;
  label: string; // e.g., "Novembro de 2026"
  periodStart: string; // YYYY-MM-DD
  periodEnd: string; // YYYY-MM-DD
  source: string; // "Meta Ads"
  campaigns: CampaignRecord[];
  creatives: CreativeRecord[];
}

export type CampaignSortKey =
  | 'name'
  | 'spend'
  | 'revenue'
  | 'revenueShare'
  | 'purchases'
  | 'cpa'
  | 'roas'
  | 'avgTicket'
  | 'impressions';

export type CreativeSortKey = 'revenue' | 'purchases' | 'roas' | 'cpa';

export type SortDirection = 'asc' | 'desc';
