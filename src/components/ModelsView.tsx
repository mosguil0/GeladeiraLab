import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Eye,
  GitCompareArrows,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import {
  EvaluationResult,
  EvaluationStatus,
  FridgeModel,
  MATERIAL_LABELS,
} from '../types/fridge';
import { formatCurrencyBrl } from '../utils/evaluator';
import { StatusBadge } from './StatusBadge';

interface EvaluatedEntry {
  model: FridgeModel;
  evaluation: EvaluationResult;
}

interface ModelsViewProps {
  entries: EvaluatedEntry[];
  comparatorIds: string[];
  onCreateNew: () => void;
  onEditModel: (id: string) => void;
  onDeleteModel: (id: string) => void;
  onInspectModel: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleComparator: (id: string) => void;
  onOpenComparator: () => void;
}

type StatusFilter = 'todos' | EvaluationStatus | 'favoritos';

type SortKey =
  | 'model'
  | 'totalLiters'
  | 'freezerLiters'
  | 'heightCm'
  | 'evaporator'
  | 'lowestPrice'
  | 'status';

type SortDirection = 'asc' | 'desc';

interface SortConfig {
  key: SortKey;
  direction: SortDirection;
}

const SORT_LABELS: Record<SortKey, string> = {
  model: 'Modelo',
  totalLiters: 'Capacidade total',
  freezerLiters: 'Freezer',
  heightCm: 'Altura',
  evaporator: 'Evaporador',
  lowestPrice: 'Menor preço',
  status: 'Status',
};

const STATUS_SORT_RANK: Record<EvaluationStatus, number> = {
  aprovado: 0,
  pendente: 1,
  eliminado: 2,
};

function getModelDisplayName(model: FridgeModel): string {
  return `${model.manufacturer} ${model.commercialName} ${model.modelCode}`.trim();
}

function compareEntries(
  a: EvaluatedEntry,
  b: EvaluatedEntry,
  key: SortKey,
  direction: SortDirection
): number {
  const factor = direction === 'asc' ? 1 : -1;

  switch (key) {
    case 'model': {
      const aName = getModelDisplayName(a.model);
      const bName = getModelDisplayName(b.model);
      const aMissing = aName.length === 0;
      const bMissing = bName.length === 0;
      if (aMissing && bMissing) return 0;
      if (aMissing) return 1;
      if (bMissing) return -1;
      return aName.localeCompare(bName, 'pt-BR', { sensitivity: 'base' }) * factor;
    }

    case 'totalLiters':
    case 'freezerLiters':
    case 'heightCm': {
      const aVal = a.model[key];
      const bVal = b.model[key];
      const aMissing = aVal === null || !Number.isFinite(aVal);
      const bMissing = bVal === null || !Number.isFinite(bVal);
      if (aMissing && bMissing) return 0;
      if (aMissing) return 1;
      if (bMissing) return -1;
      return ((aVal as number) - (bVal as number)) * factor;
    }

    case 'lowestPrice': {
      const aVal = a.evaluation.lowestPrice;
      const bVal = b.evaluation.lowestPrice;
      const aMissing = aVal === null || !Number.isFinite(aVal);
      const bMissing = bVal === null || !Number.isFinite(bVal);
      if (aMissing && bMissing) return 0;
      if (aMissing) return 1;
      if (bMissing) return -1;
      return ((aVal as number) - (bVal as number)) * factor;
    }

    case 'evaporator': {
      const aMat = a.model.evaporator.material;
      const bMat = b.model.evaporator.material;
      const aMissing = aMat === 'nao_informado';
      const bMissing = bMat === 'nao_informado';
      if (aMissing && bMissing) {
        return getModelDisplayName(a.model).localeCompare(
          getModelDisplayName(b.model),
          'pt-BR',
          { sensitivity: 'base' }
        );
      }
      if (aMissing) return 1;
      if (bMissing) return -1;

      const matCmp = MATERIAL_LABELS[aMat].localeCompare(MATERIAL_LABELS[bMat], 'pt-BR', {
        sensitivity: 'base',
      });
      if (matCmp !== 0) return matCmp * factor;

      // Mantém itens do mesmo material agrupados e ordenados alfabeticamente por modelo
      return getModelDisplayName(a.model).localeCompare(
        getModelDisplayName(b.model),
        'pt-BR',
        { sensitivity: 'base' }
      );
    }

    case 'status': {
      const rankCmp =
        STATUS_SORT_RANK[a.evaluation.status] - STATUS_SORT_RANK[b.evaluation.status];
      if (rankCmp !== 0) return rankCmp * factor;
      return getModelDisplayName(a.model).localeCompare(
        getModelDisplayName(b.model),
        'pt-BR',
        { sensitivity: 'base' }
      );
    }
  }
}

interface SortHeaderButtonProps {
  label: string;
  sortKey: SortKey;
  sortConfig: SortConfig | null;
  align?: 'left' | 'right';
  onToggleSort: (key: SortKey) => void;
}

function SortHeaderButton({
  label,
  sortKey,
  sortConfig,
  align = 'left',
  onToggleSort,
}: SortHeaderButtonProps) {
  const isActive = sortConfig?.key === sortKey;
  const direction = isActive ? sortConfig.direction : null;

  const Icon =
    direction === 'asc'
      ? ArrowUp
      : direction === 'desc'
        ? ArrowDown
        : ArrowUpDown;

  const stateHint =
    direction === 'asc'
      ? 'ordenado crescente; clique para decrescente'
      : direction === 'desc'
        ? 'ordenado decrescente; clique para ordem padrão'
        : 'clique para ordenar crescente';

  return (
    <button
      type="button"
      onClick={() => onToggleSort(sortKey)}
      aria-label={`${label}: ${stateHint}`}
      className={`group inline-flex items-center gap-1.5 w-full py-3 ${
        align === 'right' ? 'justify-end text-right' : 'justify-start text-left'
      } text-xs font-semibold transition-colors cursor-pointer ${
        isActive ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'
      }`}
    >
      <span className="whitespace-nowrap">{label}</span>
      <Icon
        className={`h-3.5 w-3.5 shrink-0 transition-colors ${
          isActive
            ? 'text-blue-700'
            : 'text-slate-400 group-hover:text-slate-600'
        }`}
        aria-hidden="true"
      />
    </button>
  );
}

export function ModelsView({
  entries,
  comparatorIds,
  onCreateNew,
  onEditModel,
  onDeleteModel,
  onInspectModel,
  onToggleFavorite,
  onToggleComparator,
  onOpenComparator,
}: ModelsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos');
  const [manufacturerFilter, setManufacturerFilter] = useState('todos');
  const [minCapacityFilter, setMinCapacityFilter] = useState('');
  const [maxPriceFilter, setMaxPriceFilter] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const handleToggleSort = (key: SortKey) => {
    setSortConfig((prev) => {
      if (!prev || prev.key !== key) {
        return { key, direction: 'asc' };
      }
      if (prev.direction === 'asc') {
        return { key, direction: 'desc' };
      }
      return null;
    });
  };

  const manufacturers = useMemo(() => {
    const set = new Set(entries.map((e) => e.model.manufacturer).filter(Boolean));
    return [...set].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [entries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const minCap = minCapacityFilter ? Number(minCapacityFilter) : null;
    const maxPrice = maxPriceFilter ? Number(maxPriceFilter) : null;

    return entries.filter(({ model, evaluation }) => {
      if (statusFilter === 'favoritos' && !model.favorite) return false;
      if (
        statusFilter !== 'todos' &&
        statusFilter !== 'favoritos' &&
        evaluation.status !== statusFilter
      ) {
        return false;
      }

      if (manufacturerFilter !== 'todos' && model.manufacturer !== manufacturerFilter) {
        return false;
      }

      if (minCap !== null && Number.isFinite(minCap)) {
        if (model.totalLiters === null || model.totalLiters < minCap) return false;
      }

      if (maxPrice !== null && Number.isFinite(maxPrice)) {
        if (evaluation.lowestPrice === null || evaluation.lowestPrice > maxPrice) {
          return false;
        }
      }

      if (q) {
        const haystack =
          `${model.manufacturer} ${model.commercialName} ${model.modelCode} ${model.variant}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [entries, search, statusFilter, manufacturerFilter, minCapacityFilter, maxPriceFilter]);

  const sortedAndFiltered = useMemo(() => {
    if (!sortConfig) return filtered;
    return [...filtered].sort((a, b) =>
      compareEntries(a, b, sortConfig.key, sortConfig.direction)
    );
  }, [filtered, sortConfig]);

  const statusTabs: Array<{ id: StatusFilter; label: string }> = [
    { id: 'todos', label: 'Todos' },
    { id: 'aprovado', label: 'Aprovados' },
    { id: 'eliminado', label: 'Eliminados' },
    { id: 'pendente', label: 'Pendentes' },
    { id: 'favoritos', label: 'Favoritos' },
  ];

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('todos');
    setManufacturerFilter('todos');
    setMinCapacityFilter('');
    setMaxPriceFilter('');
  };

  const getAriaSort = (key: SortKey): 'ascending' | 'descending' | 'none' => {
    if (!sortConfig || sortConfig.key !== key) return 'none';
    return sortConfig.direction === 'asc' ? 'ascending' : 'descending';
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Modelos cadastrados
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Gerencie sua base de pesquisa, inspecione motivos técnicos e selecione até 5 modelos para comparar.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {comparatorIds.length >= 2 && (
            <button
              type="button"
              onClick={onOpenComparator}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-sm font-medium hover:bg-blue-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <GitCompareArrows className="h-4 w-4 shrink-0" />
              <span>Comparar ({comparatorIds.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Novo modelo</span>
          </button>
        </div>
      </div>

      {/* Barra de filtros */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full">
            {statusTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar fabricante ou código..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label htmlFor="filter-manufacturer" className="block text-xs font-medium text-slate-600 mb-1">
              Fabricante
            </label>
            <select
              id="filter-manufacturer"
              value={manufacturerFilter}
              onChange={(e) => setManufacturerFilter(e.target.value)}
              className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-blue-600"
            >
              <option value="todos">Todos os fabricantes</option>
              {manufacturers.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-capacity" className="block text-xs font-medium text-slate-600 mb-1">
              Capacidade total mínima (L)
            </label>
            <input
              id="filter-capacity"
              type="number"
              min={0}
              value={minCapacityFilter}
              onChange={(e) => setMinCapacityFilter(e.target.value)}
              placeholder="Ex.: 450"
              className="w-full px-3 py-1.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="filter-price" className="block text-xs font-medium text-slate-600 mb-1">
              Preço máximo encontrado (R$)
            </label>
            <input
              id="filter-price"
              type="number"
              min={0}
              value={maxPriceFilter}
              onChange={(e) => setMaxPriceFilter(e.target.value)}
              placeholder="Ex.: 3500"
              className="w-full px-3 py-1.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </section>

      {/* Tabela desktop e cartões mobile */}
      {sortedAndFiltered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-900">
            Nenhum modelo encontrado com os filtros aplicados.
          </p>
          <p className="text-xs text-slate-500">
            Ajuste os filtros acima ou cadastre uma nova geladeira para começar.
          </p>
          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Limpar filtros
            </button>
            <button
              type="button"
              onClick={onCreateNew}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
            >
              Cadastrar modelo
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Tabela para desktop */}
          <div className="hidden lg:block bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th
                      aria-sort={getAriaSort('model')}
                      className={`px-4 transition-colors ${
                        sortConfig?.key === 'model' ? 'bg-slate-100/80' : ''
                      }`}
                    >
                      <SortHeaderButton
                        label="Modelo"
                        sortKey="model"
                        sortConfig={sortConfig}
                        onToggleSort={handleToggleSort}
                      />
                    </th>
                    <th
                      aria-sort={getAriaSort('totalLiters')}
                      className={`px-3 text-right transition-colors ${
                        sortConfig?.key === 'totalLiters' ? 'bg-slate-100/80' : ''
                      }`}
                    >
                      <SortHeaderButton
                        label="Total"
                        sortKey="totalLiters"
                        sortConfig={sortConfig}
                        align="right"
                        onToggleSort={handleToggleSort}
                      />
                    </th>
                    <th
                      aria-sort={getAriaSort('freezerLiters')}
                      className={`px-3 text-right transition-colors ${
                        sortConfig?.key === 'freezerLiters' ? 'bg-slate-100/80' : ''
                      }`}
                    >
                      <SortHeaderButton
                        label="Freezer"
                        sortKey="freezerLiters"
                        sortConfig={sortConfig}
                        align="right"
                        onToggleSort={handleToggleSort}
                      />
                    </th>
                    <th
                      aria-sort={getAriaSort('heightCm')}
                      className={`px-3 text-right transition-colors ${
                        sortConfig?.key === 'heightCm' ? 'bg-slate-100/80' : ''
                      }`}
                    >
                      <SortHeaderButton
                        label="Altura"
                        sortKey="heightCm"
                        sortConfig={sortConfig}
                        align="right"
                        onToggleSort={handleToggleSort}
                      />
                    </th>
                    <th
                      aria-sort={getAriaSort('evaporator')}
                      className={`px-3 transition-colors ${
                        sortConfig?.key === 'evaporator' ? 'bg-slate-100/80' : ''
                      }`}
                    >
                      <SortHeaderButton
                        label="Evaporador"
                        sortKey="evaporator"
                        sortConfig={sortConfig}
                        onToggleSort={handleToggleSort}
                      />
                    </th>
                    <th
                      aria-sort={getAriaSort('lowestPrice')}
                      className={`px-3 text-right transition-colors ${
                        sortConfig?.key === 'lowestPrice' ? 'bg-slate-100/80' : ''
                      }`}
                    >
                      <SortHeaderButton
                        label="Menor preço"
                        sortKey="lowestPrice"
                        sortConfig={sortConfig}
                        align="right"
                        onToggleSort={handleToggleSort}
                      />
                    </th>
                    <th
                      aria-sort={getAriaSort('status')}
                      className={`px-3 transition-colors ${
                        sortConfig?.key === 'status' ? 'bg-slate-100/80' : ''
                      }`}
                    >
                      <SortHeaderButton
                        label="Status e motivo"
                        sortKey="status"
                        sortConfig={sortConfig}
                        onToggleSort={handleToggleSort}
                      />
                    </th>
                    <th className="py-3 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {sortedAndFiltered.map(({ model, evaluation }) => {
                    const isSelected = comparatorIds.includes(model.id);
                    const mainReason =
                      evaluation.eliminationReasons[0] ||
                      evaluation.pendingReasons[0] ||
                      'Atende aos critérios obrigatórios';

                    return (
                      <tr
                        key={model.id}
                        className="hover:bg-slate-50/70 transition-colors duration-100"
                      >
                        <td className="py-3 px-4 max-w-[230px]">
                          <div className="flex items-start gap-2">
                            <button
                              type="button"
                              onClick={() => onToggleFavorite(model.id)}
                              aria-label={model.favorite ? 'Remover dos favoritos' : 'Marcar como favorito'}
                              className="mt-0.5 text-slate-400 hover:text-amber-500 cursor-pointer shrink-0"
                            >
                              <Star
                                className={`h-4 w-4 ${
                                  model.favorite ? 'fill-amber-400 text-amber-500' : ''
                                }`}
                              />
                            </button>
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => onInspectModel(model.id)}
                                className="font-semibold text-slate-900 hover:text-blue-700 text-left truncate block max-w-full cursor-pointer"
                              >
                                {model.manufacturer} {model.commercialName}
                              </button>
                              <p className="text-xs text-slate-500 truncate">
                                <span className="font-mono">{model.modelCode || '—'}</span>
                                {model.isPreliminaryResearch ? ' · Preliminar' : ''}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-slate-800 whitespace-nowrap">
                          {model.totalLiters !== null ? `${model.totalLiters} L` : '—'}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-slate-800 whitespace-nowrap">
                          {model.freezerLiters !== null ? `${model.freezerLiters} L` : '—'}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-slate-800 whitespace-nowrap">
                          {model.heightCm !== null ? `${model.heightCm} cm` : '—'}
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-700 whitespace-nowrap">
                          {MATERIAL_LABELS[model.evaporator.material]}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-slate-800 whitespace-nowrap">
                          {evaluation.lowestPrice !== null
                            ? formatCurrencyBrl(evaluation.lowestPrice)
                            : '—'}
                        </td>
                        <td className="py-3 px-3 max-w-[260px]">
                          <div className="flex flex-col items-start gap-1">
                            <StatusBadge status={evaluation.status} compact />
                            <span className="text-xs text-slate-600 line-clamp-1" title={mainReason}>
                              {mainReason}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          {pendingDeleteId === model.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteModel(model.id);
                                  setPendingDeleteId(null);
                                }}
                                className="px-2 py-1 rounded bg-red-600 text-white text-xs font-medium hover:bg-red-700 cursor-pointer"
                              >
                                Confirmar
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(null)}
                                className="px-2 py-1 rounded border border-slate-200 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onToggleComparator(model.id)}
                                title={isSelected ? 'Remover do comparador' : 'Adicionar ao comparador'}
                                className={`p-1.5 rounded-md border text-xs cursor-pointer ${
                                  isSelected
                                    ? 'bg-blue-50 border-blue-200 text-blue-700'
                                    : 'border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                                }`}
                              >
                                <GitCompareArrows className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onInspectModel(model.id)}
                                title="Ver dossiê técnico"
                                className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onEditModel(model.id)}
                                title="Editar modelo"
                                className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(model.id)}
                                title="Excluir modelo"
                                className="p-1.5 rounded-md text-slate-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Lista para telas menores */}
          <div className="lg:hidden space-y-3">
            {/* Controle de ordenação responsivo */}
            <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <label
                  htmlFor="mobile-sort-key"
                  className="text-xs font-medium text-slate-600 whitespace-nowrap shrink-0"
                >
                  Ordenar por
                </label>
                <select
                  id="mobile-sort-key"
                  value={sortConfig?.key ?? ''}
                  onChange={(e) => {
                    const val = e.target.value as SortKey | '';
                    if (!val) {
                      setSortConfig(null);
                    } else {
                      setSortConfig({ key: val, direction: 'asc' });
                    }
                  }}
                  className="w-full max-w-[200px] px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-blue-600"
                >
                  <option value="">Ordem padrão</option>
                  {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                    <option key={key} value={key}>
                      {SORT_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>

              {sortConfig && (
                <button
                  type="button"
                  onClick={() => handleToggleSort(sortConfig.key)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-medium cursor-pointer shrink-0"
                >
                  {sortConfig.direction === 'asc' ? (
                    <>
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Crescente</span>
                    </>
                  ) : (
                    <>
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Decrescente</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {sortedAndFiltered.map(({ model, evaluation }) => {
              const isSelected = comparatorIds.includes(model.id);
              const mainReason =
                evaluation.eliminationReasons[0] ||
                evaluation.pendingReasons[0] ||
                'Atende aos critérios obrigatórios';

              return (
                <article
                  key={model.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onInspectModel(model.id)}
                        className="text-base font-semibold text-slate-900 hover:text-blue-700 text-left block truncate max-w-full cursor-pointer"
                      >
                        {model.manufacturer} {model.commercialName}
                      </button>
                      <p className="text-xs text-slate-500 mt-0.5">
                        <span className="font-mono">{model.modelCode || '—'}</span>
                        {model.isPreliminaryResearch ? ' · Pesquisa preliminar' : ''}
                      </p>
                    </div>
                    <StatusBadge status={evaluation.status} compact />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-700">
                    <div>
                      <span className="text-slate-500">Total: </span>
                      <span className="font-mono tabular-nums font-medium">
                        {model.totalLiters !== null ? `${model.totalLiters} L` : '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Freezer: </span>
                      <span className="font-mono tabular-nums font-medium">
                        {model.freezerLiters !== null ? `${model.freezerLiters} L` : '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Altura: </span>
                      <span className="font-mono tabular-nums font-medium">
                        {model.heightCm !== null ? `${model.heightCm} cm` : '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Evaporador: </span>
                      <span className="font-medium">
                        {MATERIAL_LABELS[model.evaporator.material]}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-500">Menor preço: </span>
                      <span className="font-mono tabular-nums font-medium">
                        {evaluation.lowestPrice !== null
                          ? formatCurrencyBrl(evaluation.lowestPrice)
                          : '—'}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 pt-2 border-t border-slate-100">
                    {mainReason}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 flex-wrap">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(model.id)}
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                        aria-label="Favoritar"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            model.favorite ? 'fill-amber-400 text-amber-500' : ''
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleComparator(model.id)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50 border-blue-200 text-blue-700'
                            : 'border-slate-200 text-slate-700'
                        }`}
                      >
                        {isSelected ? 'Comparando' : 'Comparar'}
                      </button>
                    </div>

                    {pendingDeleteId === model.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteModel(model.id);
                            setPendingDeleteId(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium cursor-pointer"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(null)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onInspectModel(model.id)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer"
                        >
                          Dossiê
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditModel(model.id)}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium cursor-pointer"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(model.id)}
                          className="p-2 rounded-lg border border-red-200 text-red-700 cursor-pointer"
                          aria-label="Excluir"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
