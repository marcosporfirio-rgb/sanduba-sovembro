import { MonthlyDataset } from '../types/marketing';

/**
 * Official verified Meta Ads data for Sanduba Secreto — November 2026
 * Source: CA01---Sandu-aSecreto-Campanhas-1-de-nov-de-2026-30-de-nov-de-2026
 */
export const NOVEMBER_2026_DATASET: MonthlyDataset = {
  id: '2026-11',
  label: 'Novembro de 2026',
  periodStart: '2026-11-01',
  periodEnd: '2026-11-30',
  source: 'Meta Ads',
  campaigns: [
    {
      id: 'nov-2026-vendas-continuas',
      name: 'Vendas contínuas',
      rawName: '🟢MP-SLR-VENDAS 15/07  [170] - 7 Dias',
      spend: 835.97,
      revenue: 21663.54,
      purchases: 392,
      impressions: 126442,
      views: 124355,
      startDate: '2026-11-01',
      endDate: '2026-11-30',
    },
    {
      id: 'nov-2026-festival-outubro',
      name: 'Festival Outubro',
      rawName: 'MP-SLM-[SAZONAL]- festival — Outubro',
      spend: 71.02,
      revenue: 635.52,
      purchases: 12,
      impressions: 41295,
      views: 39343,
      startDate: '2026-11-01',
      endDate: '2026-11-30',
    },
    {
      id: 'nov-2026-festival-novembro',
      name: 'Festival Novembro',
      rawName: 'MP-SLM-[SAZONAL]- festival — Novembro',
      spend: 241.1,
      revenue: 7058.68,
      purchases: 140,
      impressions: 34194,
      views: 34130,
      startDate: '2026-11-01',
      endDate: '2026-11-30',
    },
  ],
  // Creative metrics must remain empty until user imports an Ads CSV.
  creatives: [],
};
