import React, { useState } from 'react';
import { X, Upload, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';
import { parseCampaignCsv, parseCreativeCsv } from '../utils/csvParser';
import { CampaignRecord, CreativeRecord } from '../types/marketing';

interface CsvImportModalProps {
  isOpen: boolean;
  initialTab: 'campaigns' | 'creatives';
  activeMonthLabel: string;
  onClose: () => void;
  onImportCampaigns: (payload: {
    mode: 'replace' | 'new_month';
    monthLabel: string;
    periodStart: string;
    periodEnd: string;
    campaigns: CampaignRecord[];
  }) => void;
  onImportCreatives: (creatives: CreativeRecord[]) => void;
}

export const CsvImportModal: React.FC<CsvImportModalProps> = ({
  isOpen,
  initialTab,
  activeMonthLabel,
  onClose,
  onImportCampaigns,
  onImportCreatives,
}) => {
  const [tab, setTab] = useState<'campaigns' | 'creatives'>(initialTab);
  const [campaignMode, setCampaignMode] = useState<'new_month' | 'replace'>('new_month');
  const [monthLabel, setMonthLabel] = useState('Dezembro de 2026');
  const [periodStart, setPeriodStart] = useState('2026-12-01');
  const [periodEnd, setPeriodEnd] = useState('2026-12-31');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setError(null);
      setSuccessMsg(null);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSuccessMsg(null);

    try {
      const text = await file.text();

      if (tab === 'campaigns') {
        const parsed = parseCampaignCsv(text);
        const resolvedLabel =
          campaignMode === 'replace'
            ? activeMonthLabel
            : parsed.detectedMonthLabel || monthLabel.trim() || 'Novo Período';
        const resolvedStart = parsed.periodStart || periodStart;
        const resolvedEnd = parsed.periodEnd || periodEnd;

        onImportCampaigns({
          mode: campaignMode,
          monthLabel: resolvedLabel,
          periodStart: resolvedStart,
          periodEnd: resolvedEnd,
          campaigns: parsed.campaigns,
        });
        setSuccessMsg(
          `${parsed.campaigns.length} campanhas importadas para "${resolvedLabel}".`
        );
        setTimeout(() => onClose(), 850);
      } else {
        const creatives = parseCreativeCsv(text);
        onImportCreatives(creatives);
        setSuccessMsg(
          `${creatives.length} criativos importados para "${activeMonthLabel}".`
        );
        setTimeout(() => onClose(), 850);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível ler o arquivo CSV selecionado.'
      );
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="csv-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#141417] border border-zinc-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-amber-400" />
            <h2 id="csv-modal-title" className="font-display text-base font-bold text-zinc-100">
              Importar Relatório Meta Ads (CSV)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Fechar modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-6 pt-4">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#0E0E11] border border-zinc-800">
            <button
              type="button"
              onClick={() => {
                setTab('campaigns');
                setError(null);
              }}
              className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'campaigns'
                  ? 'bg-amber-500 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Campanhas / Novo Mês
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('creatives');
                setError(null);
              }}
              className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'creatives'
                  ? 'bg-amber-500 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Anúncios / Criativos
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {tab === 'campaigns' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setCampaignMode('new_month')}
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    campaignMode === 'new_month'
                      ? 'bg-amber-500/12 border-amber-500/50 text-zinc-100'
                      : 'bg-[#18181D] border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <span className="block text-xs font-semibold">Adicionar novo mês</span>
                  <span className="block text-[11px] text-zinc-400 mt-0.5">
                    Habilita comparativo mensal
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setCampaignMode('replace')}
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    campaignMode === 'replace'
                      ? 'bg-amber-500/12 border-amber-500/50 text-zinc-100'
                      : 'bg-[#18181D] border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <span className="block text-xs font-semibold">Atualizar mês atual</span>
                  <span className="block text-[11px] text-zinc-400 mt-0.5 truncate">
                    Substitui {activeMonthLabel}
                  </span>
                </button>
              </div>

              {campaignMode === 'new_month' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-1">
                    <label className="block text-xs text-zinc-400 mb-1">Rótulo do mês</label>
                    <input
                      type="text"
                      value={monthLabel}
                      onChange={(e) => setMonthLabel(e.target.value)}
                      placeholder="Ex: Dezembro de 2026"
                      className="w-full h-9 px-2.5 rounded-lg bg-[#0E0E11] border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-amber-500/70"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Início</label>
                    <input
                      type="date"
                      value={periodStart}
                      onChange={(e) => setPeriodStart(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-lg bg-[#0E0E11] border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-amber-500/70"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Fim</label>
                    <input
                      type="date"
                      value={periodEnd}
                      onChange={(e) => setPeriodEnd(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-lg bg-[#0E0E11] border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-amber-500/70"
                    />
                  </div>
                </div>
              )}

              <p className="text-xs text-zinc-400 leading-relaxed">
                Colunas reconhecidas: <span className="text-zinc-200">Nome da campanha</span>,{' '}
                <span className="text-zinc-200">Valor gasto (BRL)</span>,{' '}
                <span className="text-zinc-200">Valor de conversão da compra</span>,{' '}
                <span className="text-zinc-200">Compras</span> e{' '}
                <span className="text-zinc-200">Impressões</span>. Se o CSV possuir datas de
                relatório, o período será detectado automaticamente.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-zinc-400 leading-relaxed">
                Os anúncios serão vinculados ao período ativo ({activeMonthLabel}) e atualizarão
                automaticamente o ranking dos Top 5 Criativos.
              </p>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Colunas reconhecidas: <span className="text-zinc-200">Nome do anúncio</span>,{' '}
                <span className="text-zinc-200">Nome da campanha</span>,{' '}
                <span className="text-zinc-200">Valor gasto (BRL)</span>,{' '}
                <span className="text-zinc-200">Valor de conversão da compra</span>,{' '}
                <span className="text-zinc-200">Compras</span>,{' '}
                <span className="text-zinc-200">CTR</span> e{' '}
                <span className="text-zinc-200">URL da mídia</span> (opcional).
              </p>
            </div>
          )}

          {/* File Upload Dropzone */}
          <label className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-700 hover:border-amber-500/60 bg-[#0E0E11] p-6 text-center cursor-pointer transition-colors">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Upload className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-zinc-200">
              Selecionar arquivo CSV do computador
            </span>
            <span className="text-xs text-zinc-500">
              Suporte a separador vírgula (,) ou ponto e vírgula (;) em UTF-8
            </span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>

          {error && (
            <div className="rounded-lg bg-red-500/10 border border-red-500/30 p-3 flex items-start gap-2.5 text-xs text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-3 flex items-start gap-2.5 text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
