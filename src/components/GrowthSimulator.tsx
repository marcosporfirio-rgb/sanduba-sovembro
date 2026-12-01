import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, AlertCircle, RotateCcw } from 'lucide-react';
import {
  formatCurrencyBRL,
  formatDecimalBR,
  formatIntegerBR,
  formatRoasBR,
} from '../utils/formatters';

interface GrowthSimulatorProps {
  baselineSpend: number;
  baselineRoas: number;
  baselineTicket: number;
}

export const GrowthSimulator: React.FC<GrowthSimulatorProps> = ({
  baselineSpend,
  baselineRoas,
  baselineTicket,
}) => {
  const [monthlySpend, setMonthlySpend] = useState<number>(
    Number(baselineSpend.toFixed(2)) || 1148.09
  );
  const [expectedRoas, setExpectedRoas] = useState<number>(25.57);
  const [ticketInput, setTicketInput] = useState<string>('53,97');

  useEffect(() => {
    // Keep initial defaults aligned with the prompt (R$ 53,97 and 25,57x) unless user edits
    if (baselineSpend > 0) {
      setMonthlySpend(Number(baselineSpend.toFixed(2)));
    }
    if (baselineTicket > 0) {
      setTicketInput(formatDecimalBR(baselineTicket, 2));
    }
  }, [baselineSpend, baselineTicket]);

  const parsedTicket = useMemo(() => {
    const cleaned = ticketInput.replace(/[R$\s]/g, '').replace(/\./g, '').replace(',', '.');
    const val = Number(cleaned);
    return Number.isFinite(val) && val > 0 ? val : 0;
  }, [ticketInput]);

  const roasScenarios = [
    { label: 'Conservador', value: 15 },
    {
      label: 'Performance atual',
      value: Number((baselineRoas > 0 ? baselineRoas : 25.57).toFixed(2)),
    },
    { label: 'Referência Festival Novembro', value: 29.28 },
  ];

  const projectedRevenue = monthlySpend * expectedRoas;
  const estimatedPurchases =
    parsedTicket > 0 ? Math.round(projectedRevenue / parsedTicket) : 0;
  const projectedCpa =
    estimatedPurchases > 0 ? monthlySpend / estimatedPurchases : 0;

  const handleReset = () => {
    setMonthlySpend(Number(baselineSpend.toFixed(2)) || 1148.09);
    setExpectedRoas(Number((baselineRoas > 0 ? baselineRoas : 25.57).toFixed(2)));
    setTicketInput(formatDecimalBR(baselineTicket > 0 ? baselineTicket : 53.97, 2));
  };

  return (
    <section id="simulador-crescimento" className="scroll-mt-6 space-y-5 print-break-inside-avoid">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Calculator className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-zinc-100 print-text-dark">
              Simulador de Crescimento
            </h2>
            <p className="text-sm text-zinc-400 print-text-muted">
              Simule cenários de orçamento mensal, ROAS esperado e ticket médio
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141417] hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 transition-colors no-print cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
          <span>Restaurar referência atual</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Controls Column */}
        <div className="lg:col-span-7 rounded-xl bg-[#141417] border border-zinc-800/80 p-5 sm:p-6 space-y-6 print-surface">
          {/* Investimento Mensal */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="sim-spend"
                className="text-sm font-medium text-zinc-200 print-text-dark"
              >
                Investimento mensal (R$)
              </label>
              <div className="flex items-center gap-1.5 bg-[#0E0E11] border border-zinc-700/80 rounded-lg px-2.5 py-1">
                <span className="text-xs text-zinc-400">R$</span>
                <input
                  id="sim-spend"
                  type="number"
                  min={100}
                  max={100000}
                  step={50}
                  value={monthlySpend}
                  onChange={(e) => setMonthlySpend(Math.max(0, Number(e.target.value)))}
                  className="w-28 bg-transparent font-mono-tabular text-sm font-semibold text-amber-400 text-right focus:outline-none"
                />
              </div>
            </div>
            <input
              type="range"
              aria-label="Controle deslizante de investimento mensal"
              min={300}
              max={20000}
              step={50}
              value={Math.min(20000, Math.max(300, monthlySpend))}
              onChange={(e) => setMonthlySpend(Number(e.target.value))}
              className="w-full amber-slider cursor-pointer no-print"
            />
            <div className="flex justify-between text-[11px] font-mono-tabular text-zinc-500">
              <span>R$ 300</span>
              <span>R$ 5.000</span>
              <span>R$ 10.000</span>
              <span>R$ 20.000</span>
            </div>
          </div>

          {/* Cenários de ROAS */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="sim-roas"
                className="text-sm font-medium text-zinc-200 print-text-dark"
              >
                ROAS esperado (retorno sobre mídia)
              </label>
              <div className="flex items-center gap-1 bg-[#0E0E11] border border-zinc-700/80 rounded-lg px-2.5 py-1">
                <input
                  id="sim-roas"
                  type="number"
                  min={1}
                  max={60}
                  step={0.1}
                  value={expectedRoas}
                  onChange={(e) => setExpectedRoas(Math.max(0.1, Number(e.target.value)))}
                  className="w-20 bg-transparent font-mono-tabular text-sm font-semibold text-amber-400 text-right focus:outline-none"
                />
                <span className="text-xs text-zinc-400">x</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 no-print">
              {roasScenarios.map((scenario) => {
                const isSelected = Math.abs(expectedRoas - scenario.value) < 0.02;
                return (
                  <button
                    key={scenario.label}
                    type="button"
                    onClick={() => setExpectedRoas(scenario.value)}
                    className={`px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                        : 'bg-[#18181D] border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <span className="block text-xs text-zinc-400 truncate">
                      {scenario.label}
                    </span>
                    <span className="mt-0.5 block font-mono-tabular text-sm font-bold">
                      {formatRoasBR(scenario.value)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ticket Médio Editável */}
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <label
                  htmlFor="sim-ticket"
                  className="block text-sm font-medium text-zinc-200 print-text-dark"
                >
                  Ticket médio estimado (R$)
                </label>
                <span className="text-xs text-zinc-500">
                  Valor inicial baseado na média consolidada (R$ 53,97)
                </span>
              </div>
              <div className="flex items-center gap-1.5 bg-[#0E0E11] border border-zinc-700/80 rounded-lg px-3 py-2 self-start sm:self-auto">
                <span className="text-xs text-zinc-400">R$</span>
                <input
                  id="sim-ticket"
                  type="text"
                  inputMode="decimal"
                  value={ticketInput}
                  onChange={(e) => setTicketInput(e.target.value)}
                  className="w-24 bg-transparent font-mono-tabular text-sm font-semibold text-zinc-100 text-right focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Projected Results Column */}
        <div className="lg:col-span-5 rounded-xl bg-[#141417] border border-amber-500/25 p-5 sm:p-6 flex flex-col justify-between space-y-5 print-surface">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
              <h3 className="font-display text-sm font-semibold text-zinc-200 print-text-dark">
                Projeção Estimada
              </h3>
              <span className="font-mono-tabular text-xs text-amber-400">
                Cenário {formatRoasBR(expectedRoas)}
              </span>
            </div>

            <div>
              <span className="text-xs text-zinc-400 print-text-muted">
                Faturamento atribuído projetado
              </span>
              <p className="mt-1 font-mono-tabular text-2xl sm:text-3xl font-bold text-emerald-400">
                {formatCurrencyBRL(projectedRevenue)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-zinc-800/80">
              <div>
                <span className="text-xs text-zinc-400 print-text-muted">
                  Compras estimadas
                </span>
                <p className="mt-1 font-mono-tabular text-xl font-bold text-zinc-100 print-text-dark">
                  {formatIntegerBR(estimatedPurchases)}
                </p>
              </div>
              <div>
                <span className="text-xs text-zinc-400 print-text-muted">
                  CPA projetado
                </span>
                <p className="mt-1 font-mono-tabular text-xl font-bold text-amber-400">
                  {formatCurrencyBRL(projectedCpa)}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-[#0E0E11] border border-zinc-800/80 p-3.5 flex items-start gap-2.5 print-surface">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs text-zinc-400 leading-relaxed print-text-muted">
              Projeções baseadas em hipóteses matemáticas (Investimento × ROAS e Ticket Médio) não
              representam garantia de resultados futuros, pois a performance varia conforme leilão,
              sazonalidade e saturação de público.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
