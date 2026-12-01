import React from 'react';
import {
  BarChart3,
  Award,
  Layers,
  Lightbulb,
  Calculator,
  CalendarRange,
  LayoutDashboard,
  TableProperties,
  Upload,
  X,
} from 'lucide-react';

interface SidebarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onOpenImport: (tab?: 'campaigns' | 'creatives') => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  monthCount: number;
  hasCreatives: boolean;
}

const NAV_ITEMS = [
  { id: 'resumo-executivo', label: 'Resumo Executivo', icon: LayoutDashboard },
  { id: 'desempenho-campanha', label: 'Desempenho por Campanha', icon: TableProperties },
  { id: 'graficos-performance', label: 'Gráficos de Performance', icon: BarChart3 },
  { id: 'destaques-performance', label: 'Destaques de Performance', icon: Award },
  { id: 'principais-criativos', label: 'Principais Criativos', icon: Layers },
  { id: 'analise-insights', label: 'Análise e Insights', icon: Lightbulb },
  { id: 'simulador-crescimento', label: 'Simulador de Crescimento', icon: Calculator },
  { id: 'comparativo-mensal', label: 'Comparativo Mensal', icon: CalendarRange },
];

export const BrandEmblem: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="36" height="36" rx="8" fill="#18181B" stroke="#F59E0B" strokeOpacity="0.35" />
    {/* Top artisanal bun */}
    <path
      d="M8.5 15.5C8.5 11.3579 12.7533 8.5 18 8.5C23.2467 8.5 27.5 11.3579 27.5 15.5H8.5Z"
      fill="#F59E0B"
    />
    {/* Sesame seeds */}
    <circle cx="14" cy="12" r="0.8" fill="#18181B" />
    <circle cx="18" cy="11" r="0.8" fill="#18181B" />
    <circle cx="22" cy="12.2" r="0.8" fill="#18181B" />
    {/* Cheddar / grill sear */}
    <path d="M7.5 18.5H28.5L26 21H10L7.5 18.5Z" fill="#EA580C" />
    {/* Patty */}
    <rect x="8.5" y="21.5" width="19" height="3" rx="1.5" fill="#FBBF24" />
    {/* Bottom bun */}
    <path
      d="M9 26H27C27 27.3807 25.8807 28.5 24.5 28.5H11.5C10.1193 28.5 9 27.3807 9 26Z"
      fill="#D97706"
    />
  </svg>
);

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onNavigate,
  onOpenImport,
  isOpenMobile,
  onCloseMobile,
  monthCount,
  hasCreatives,
}) => {
  const handleSelect = (id: string) => {
    onNavigate(id);
    onCloseMobile();
  };

  const content = (
    <div className="flex flex-col h-full bg-[#0E0E11] border-r border-zinc-800/80 select-none">
      {/* Brand Lockup */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-zinc-800/80">
        <div className="flex items-center gap-3 min-w-0">
          <BrandEmblem className="w-9 h-9 shrink-0" />
          <div className="min-w-0">
            <span className="block font-display text-base font-bold tracking-tight text-zinc-100 truncate">
              Sanduba Secreto
            </span>
            <span className="block text-xs text-zinc-400 truncate">
              Performance Digital
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 transition-colors"
          aria-label="Fechar menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Navegação do dashboard">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-amber-500/12 text-amber-400 font-medium border border-amber-500/25'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50 border border-transparent'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-zinc-500'}`} />
              <span className="truncate">{item.label}</span>
              {item.id === 'principais-criativos' && !hasCreatives && (
                <span className="ml-auto text-[11px] font-mono-tabular text-amber-400/80 shrink-0">
                  Pendente
                </span>
              )}
              {item.id === 'comparativo-mensal' && monthCount > 1 && (
                <span className="ml-auto text-[11px] font-mono-tabular text-zinc-400 shrink-0">
                  {monthCount}m
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Data Import Utility */}
      <div className="p-4 border-t border-zinc-800/80 space-y-2.5">
        <button
          type="button"
          onClick={() => {
            onOpenImport('campaigns');
            onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs transition-colors whitespace-nowrap cursor-pointer"
        >
          <Upload className="w-4 h-4 shrink-0" />
          <span>Importar Dados CSV</span>
        </button>
        <p className="text-[11px] text-zinc-500 leading-relaxed text-center">
          Meta Ads · Atualização dinâmica local
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen no-print">
        {content}
      </aside>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">
            {content}
          </aside>
        </div>
      )}
    </>
  );
};
