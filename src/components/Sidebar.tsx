import {
  Database,
  GitCompareArrows,
  LayoutDashboard,
  ListChecks,
  Plus,
  Refrigerator,
  SlidersHorizontal,
} from 'lucide-react';
import { NavSection } from '../types/fridge';

interface SidebarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onCreateNew: () => void;
  totalModels: number;
  comparatorCount: number;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  mobileLabel: string;
  icon: typeof LayoutDashboard;
}> = [
  {
    id: 'overview',
    label: 'Visão geral',
    mobileLabel: 'Início',
    icon: LayoutDashboard,
  },
  {
    id: 'models',
    label: 'Modelos cadastrados',
    mobileLabel: 'Modelos',
    icon: Refrigerator,
  },
  {
    id: 'compare',
    label: 'Comparador',
    mobileLabel: 'Comparar',
    icon: GitCompareArrows,
  },
  {
    id: 'criteria',
    label: 'Critérios de compra',
    mobileLabel: 'Critérios',
    icon: SlidersHorizontal,
  },
  {
    id: 'backup',
    label: 'Dados e backup',
    mobileLabel: 'Dados',
    icon: Database,
  },
];

export function Sidebar({
  activeSection,
  onNavigate,
  onCreateNew,
  totalModels,
  comparatorCount,
}: SidebarProps) {
  return (
    <>
      {/* Barra lateral fixa no desktop */}
      <aside className="hidden md:flex md:w-60 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="px-5 h-16 flex items-center border-b border-slate-200">
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="text-left text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            GeladeiraLab
          </button>
        </div>

        <div className="p-4">
          <button
            type="button"
            onClick={onCreateNew}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Cadastrar modelo</span>
          </button>
        </div>

        <nav aria-label="Navegação principal" className="flex-1 px-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeSection === item.id ||
              (activeSection === 'form' && item.id === 'models');

            let countText: string | null = null;
            if (item.id === 'models') countText = String(totalModels);
            if (item.id === 'compare' && comparatorCount > 0) {
              countText = `${comparatorCount}/5`;
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  isActive
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-blue-700' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate whitespace-nowrap">{item.label}</span>
                </span>
                {countText !== null && (
                  <span className="font-mono text-xs tabular-nums text-slate-500 shrink-0">
                    {countText}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 text-xs text-slate-500 flex items-center gap-2">
          <ListChecks className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <span>Dados salvos localmente</span>
        </div>
      </aside>

      {/* Menu inferior compacto no celular (altura <= 15% da viewport) */}
      <nav
        aria-label="Navegação mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 h-14 px-1 grid grid-cols-5"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeSection === item.id ||
            (activeSection === 'form' && item.id === 'models');

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium transition-colors duration-150 cursor-pointer min-h-[44px] ${
                isActive ? 'text-blue-700' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-full whitespace-nowrap">{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
