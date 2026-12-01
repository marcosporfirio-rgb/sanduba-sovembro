import { CampaignRecord, CreativeRecord } from '../types/marketing';

/**
 * Normalizes known Sanduba Secreto Meta Ads campaign names to clean labels,
 * while preserving original names for custom CSV imports.
 */
export function normalizeCampaignDisplayName(rawName: string): string {
  const lower = rawName.toLowerCase();
  if (lower.includes('vendas 15/07') || lower.includes('vendas contínuas') || lower.includes('vendas continuas')) {
    return 'Vendas contínuas';
  }
  if (lower.includes('festival') && lower.includes('outubro')) {
    return 'Festival Outubro';
  }
  if (lower.includes('festival') && lower.includes('novembro')) {
    return 'Festival Novembro';
  }
  return rawName.trim();
}

/**
 * Parses numeric strings in either US (1234.56) or BR (1.234,56) format, stripping R$ or %.
 */
export function parseLocaleNumber(raw: string | undefined): number {
  if (!raw) return 0;
  let cleaned = raw.replace(/[R$\s%]/g, '').trim();
  if (!cleaned) return 0;

  const hasComma = cleaned.includes(',');
  const hasDot = cleaned.includes('.');

  if (hasComma && hasDot) {
    // Whichever appears last is the decimal separator
    if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
      cleaned = cleaned.replace(/\./g, '').replace(',', '.');
    } else {
      cleaned = cleaned.replace(/,/g, '');
    }
  } else if (hasComma) {
    // Only comma: treat as decimal separator if <= 2 digits or not thousands-grouped
    const parts = cleaned.split(',');
    if (parts.length === 2 && parts[1].length !== 3) {
      cleaned = cleaned.replace(',', '.');
    } else if (parts.length === 2 && parts[1].length === 3 && parts[0].length <= 3) {
      // Ambiguous like "1,234" vs "1,722" — Meta Ads BR uses comma decimal
      cleaned = cleaned.replace(',', '.');
    } else {
      cleaned = cleaned.replace(/,/g, '');
    }
  }

  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

/**
 * RFC-4180 compliant CSV parser with auto-detection for comma vs semicolon delimiter.
 */
export function parseCsvRows(csvText: string): string[][] {
  const sanitized = csvText.replace(/^\uFEFF/, '').trim();
  if (!sanitized) return [];

  // Detect delimiter from first line outside quotes
  const firstNewline = sanitized.search(/\r?\n/);
  const headerLine = firstNewline >= 0 ? sanitized.slice(0, firstNewline) : sanitized;
  let commaCount = 0;
  let semiCount = 0;
  let inQuotesHeader = false;
  for (let i = 0; i < headerLine.length; i++) {
    const ch = headerLine[i];
    if (ch === '"') inQuotesHeader = !inQuotesHeader;
    else if (!inQuotesHeader) {
      if (ch === ',') commaCount++;
      if (ch === ';') semiCount++;
    }
  }
  const delimiter = semiCount > commaCount ? ';' : ',';

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < sanitized.length; i++) {
    const char = sanitized[i];
    const nextChar = sanitized[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentField += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === delimiter) {
        currentRow.push(currentField.trim());
        currentField = '';
      } else if (char === '\r' && nextChar === '\n') {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
        i++;
      } else if (char === '\n' || char === '\r') {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else {
        currentField += char;
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    rows.push(currentRow);
  }

  return rows.filter((row) => row.some((cell) => cell !== ''));
}

function normalizeHeader(header: string): string {
  return header
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function findColumnIndex(headers: string[], candidates: string[]): number {
  const normalized = headers.map(normalizeHeader);
  for (const candidate of candidates) {
    const idx = normalized.findIndex((h) => h === candidate || h.includes(candidate));
    if (idx !== -1) return idx;
  }
  return -1;
}

export interface ParsedCampaignCsvResult {
  campaigns: CampaignRecord[];
  periodStart?: string;
  periodEnd?: string;
  detectedMonthLabel?: string;
}

const PT_MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export function inferMonthLabelFromDate(isoDate?: string): string | undefined {
  if (!isoDate) return undefined;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) return undefined;
  const year = match[1];
  const monthIdx = parseInt(match[2], 10) - 1;
  if (monthIdx < 0 || monthIdx > 11) return undefined;
  return `${PT_MONTHS[monthIdx]} de ${year}`;
}

export function parseCampaignCsv(csvText: string): ParsedCampaignCsvResult {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    throw new Error('O arquivo CSV não contém cabeçalho e linhas de campanhas.');
  }

  const headers = rows[0];
  const idxName = findColumnIndex(headers, [
    'nome da campanha',
    'campaign name',
    'campanha',
    'campaign',
  ]);
  const idxSpend = findColumnIndex(headers, [
    'valor gasto',
    'amount spent',
    'investimento',
    'spend',
  ]);
  const idxRevenue = findColumnIndex(headers, [
    'valor de conversao da compra',
    'purchase conversion value',
    'faturamento',
    'receita',
    'revenue',
    'conversion value',
  ]);
  const idxPurchases = findColumnIndex(headers, [
    'compras',
    'purchases',
    'conversoes',
    'vendas',
  ]);
  const idxImpressions = findColumnIndex(headers, [
    'impressoes',
    'impressions',
  ]);
  const idxViews = findColumnIndex(headers, ['visualizacoes', 'views', 'reach', 'alcance']);
  const idxStart = findColumnIndex(headers, ['inicio dos relatorios', 'reporting starts', 'inicio']);
  const idxEnd = findColumnIndex(headers, ['encerramento dos relatorios', 'reporting ends', 'fim']);

  if (idxName === -1 || idxSpend === -1) {
    throw new Error(
      'Colunas obrigatórias não encontradas. Certifique-se de incluir "Nome da campanha" e "Valor gasto (BRL)".'
    );
  }

  let periodStart: string | undefined;
  let periodEnd: string | undefined;
  const campaigns: CampaignRecord[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const rawName = row[idxName]?.trim();
    if (!rawName || rawName.toLowerCase() === 'total' || rawName.toLowerCase() === 'resultados') {
      continue;
    }

    const spend = parseLocaleNumber(row[idxSpend]);
    const revenue = idxRevenue !== -1 ? parseLocaleNumber(row[idxRevenue]) : 0;
    const purchases = idxPurchases !== -1 ? Math.round(parseLocaleNumber(row[idxPurchases])) : 0;
    const impressions = idxImpressions !== -1 ? Math.round(parseLocaleNumber(row[idxImpressions])) : 0;
    const views = idxViews !== -1 ? Math.round(parseLocaleNumber(row[idxViews])) : undefined;
    const startDate = idxStart !== -1 ? row[idxStart] : undefined;
    const endDate = idxEnd !== -1 ? row[idxEnd] : undefined;

    if (!periodStart && startDate) periodStart = startDate;
    if (!periodEnd && endDate) periodEnd = endDate;

    campaigns.push({
      id: `cmp-${r}-${rawName.slice(0, 12).replace(/\W+/g, '-')}`,
      name: normalizeCampaignDisplayName(rawName),
      rawName,
      spend,
      revenue,
      purchases,
      impressions,
      views,
      startDate,
      endDate,
    });
  }

  if (campaigns.length === 0) {
    throw new Error('Nenhuma linha de campanha válida foi encontrada no CSV.');
  }

  return {
    campaigns,
    periodStart,
    periodEnd,
    detectedMonthLabel: inferMonthLabelFromDate(periodStart),
  };
}

export function parseCreativeCsv(csvText: string): CreativeRecord[] {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    throw new Error('O arquivo CSV de anúncios não contém dados suficientes.');
  }

  const headers = rows[0];
  const idxAdName = findColumnIndex(headers, [
    'nome do anuncio',
    'ad name',
    'anuncio',
    'criativo',
    'creative',
  ]);
  const idxCampaign = findColumnIndex(headers, [
    'nome da campanha',
    'campaign name',
    'campanha',
    'campaign',
  ]);
  const idxSpend = findColumnIndex(headers, [
    'valor gasto',
    'amount spent',
    'investimento',
    'spend',
  ]);
  const idxRevenue = findColumnIndex(headers, [
    'valor de conversao da compra',
    'purchase conversion value',
    'faturamento',
    'receita',
    'revenue',
  ]);
  const idxPurchases = findColumnIndex(headers, [
    'compras',
    'purchases',
    'vendas',
  ]);
  const idxImpressions = findColumnIndex(headers, [
    'impressoes',
    'impressions',
  ]);
  const idxClicks = findColumnIndex(headers, [
    'cliques no link',
    'cliques (todos)',
    'link clicks',
    'clicks',
    'cliques',
  ]);
  const idxCtr = findColumnIndex(headers, [
    'ctr (todos)',
    'ctr (taxa de cliques no link)',
    'ctr',
  ]);
  const idxMedia = findColumnIndex(headers, [
    'url da imagem',
    'url do video',
    'url da midia',
    'image url',
    'media url',
    'link da imagem',
    'thumbnail',
  ]);

  if (idxAdName === -1 || idxSpend === -1) {
    throw new Error(
      'Colunas obrigatórias não encontradas. Inclua ao menos "Nome do anúncio" e "Valor gasto (BRL)".'
    );
  }

  const creatives: CreativeRecord[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const adName = row[idxAdName]?.trim();
    if (!adName || adName.toLowerCase() === 'total') continue;

    const rawCampaign = idxCampaign !== -1 ? row[idxCampaign]?.trim() || 'Não informada' : 'Não informada';
    const spend = parseLocaleNumber(row[idxSpend]);
    const revenue = idxRevenue !== -1 ? parseLocaleNumber(row[idxRevenue]) : 0;
    const purchases = idxPurchases !== -1 ? Math.round(parseLocaleNumber(row[idxPurchases])) : 0;
    const impressions = idxImpressions !== -1 ? Math.round(parseLocaleNumber(row[idxImpressions])) : 0;
    const clicks = idxClicks !== -1 ? Math.round(parseLocaleNumber(row[idxClicks])) : 0;

    let ctr = idxCtr !== -1 ? parseLocaleNumber(row[idxCtr]) : 0;
    if (ctr === 0 && impressions > 0 && clicks > 0) {
      ctr = (clicks / impressions) * 100;
    }

    const mediaUrl = idxMedia !== -1 && row[idxMedia] ? row[idxMedia].trim() : undefined;
    const mediaType =
      mediaUrl && /\.(mp4|mov|webm)(\?|$)/i.test(mediaUrl)
        ? 'video'
        : mediaUrl
        ? 'image'
        : undefined;

    creatives.push({
      id: `ad-${r}-${adName.slice(0, 12).replace(/\W+/g, '-')}`,
      adName,
      campaignName: normalizeCampaignDisplayName(rawCampaign),
      spend,
      revenue,
      purchases,
      impressions,
      clicks,
      ctr,
      mediaUrl,
      mediaType,
    });
  }

  if (creatives.length === 0) {
    throw new Error('Nenhum anúncio válido encontrado no arquivo CSV.');
  }

  return creatives;
}
