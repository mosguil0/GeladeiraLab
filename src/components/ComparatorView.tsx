import { useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import {
  CIRCUIT_CLASSIFICATION_LABELS,
  COMPRESSOR_LABELS,
  DEFROST_LABELS,
  EvaluationResult,
  EvaluationStatus,
  FRIDGE_TYPE_LABELS,
  FridgeModel,
  MATERIAL_LABELS,
  RELIABILITY_SHORT_LABELS,
  VOLTAGE_LABELS,
} from '../types/fridge';
import { formatCurrencyBrl } from '../utils/evaluator';
import { StatusBadge } from './StatusBadge';

interface EvaluatedEntry {
  model: FridgeModel;
  evaluation: EvaluationResult;
}

interface ComparatorViewProps {
  entries: EvaluatedEntry[];
  selectedIds: string[];
  onToggleModel: (id: string) => void;
  onClearSelection: () => void;
  onInspectModel: (id: string) => void;
}

function fmt(val: number | null, unit: string): string {
  if (val === null || !Number.isFinite(val)) return 'Não informado';
  return `${val.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ${unit}`;
}

export function ComparatorView({
  entries,
  selectedIds,
  onToggleModel,
  onClearSelection,
  onInspectModel,
}: ComparatorViewProps) {
  const [statusFilter, setStatusFilter] = useState<'todos' | EvaluationStatus>('todos');
  const [manufacturerFilter, setManufacturerFilter] = useState('todos');
  const [minCapacity, setMinCapacity] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const manufacturers = useMemo(() => {
    return [...new Set(entries.map((e) => e.model.manufacturer).filter(Boolean))].sort(
      (a, b) => a.localeCompare(b, 'pt-BR')
    );
  }, [entries]);

  const filteredCandidates = useMemo(() => {
    const cap = minCapacity ? Number(minCapacity) : null;
    const pMin = minPrice ? Number(minPrice) : null;
    const pMax = maxPrice ? Number(maxPrice) : null;

    return entries.filter(({ model, evaluation }) => {
      if (statusFilter !== 'todos' && evaluation.status !== statusFilter) return false;
      if (manufacturerFilter !== 'todos' && model.manufacturer !== manufacturerFilter) {
        return false;
      }
      if (cap !== null && Number.isFinite(cap)) {
        if (model.totalLiters === null || model.totalLiters < cap) return false;
      }
      if (pMin !== null && Number.isFinite(pMin)) {
        if (evaluation.lowestPrice === null || evaluation.lowestPrice < pMin) return false;
      }
      if (pMax !== null && Number.isFinite(pMax)) {
        if (evaluation.lowestPrice === null || evaluation.lowestPrice > pMax) return false;
      }
      return true;
    });
  }, [entries, statusFilter, manufacturerFilter, minCapacity, minPrice, maxPrice]);

  const selectedEntries = useMemo(() => {
    const byId = new Map(entries.map((e) => [e.model.id, e]));
    return selectedIds
      .map((id) => byId.get(id))
      .filter((item): item is EvaluatedEntry => Boolean(item))
      .slice(0, 5);
  }, [entries, selectedIds]);

  // Cálculos para destacar melhores valores / diferenças importantes
  const bestMetrics = useMemo(() => {
    const prices = selectedEntries
      .map((e) => e.evaluation.lowestPrice)
      .filter((v): v is number => v !== null);
    const freezers = selectedEntries
      .map((e) => e.model.freezerLiters)
      .filter((v): v is number => v !== null);
    const totals = selectedEntries
      .map((e) => e.model.totalLiters)
      .filter((v): v is number => v !== null);
    const kwhs = selectedEntries
      .map((e) => e.model.monthlyKwh)
      .filter((v): v is number => v !== null);

    return {
      minPrice: prices.length > 1 ? Math.min(...prices) : null,
      maxFreezer: freezers.length > 1 ? Math.max(...freezers) : null,
      maxTotal: totals.length > 1 ? Math.max(...totals) : null,
      minKwh: kwhs.length > 1 ? Math.min(...kwhs) : null,
    };
  }, [selectedEntries]);

  const hasDifference = (values: string[]): boolean => {
    const unique = new Set(values.filter((v) => v !== 'Não informado' && v !== '—'));
    return unique.size > 1;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Comparador</h1>
          <p className="mt-1 text-sm text-slate-600">
            Selecione de 2 a 5 modelos para comparar especificações, materiais frigoríficos e resultado dos critérios.
          </p>
        </div>

        {selectedEntries.length > 0 && (
          <button
            type="button"
            onClick={onClearSelection}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
          >
            Limpar seleção ({selectedEntries.length}/5)
          </button>
        )}
      </div>

      {/* Filtros e seletor de modelos */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label htmlFor="cmp-status" className="block text-xs font-medium text-slate-600 mb-1">
              Status
            </label>
            <select
              id="cmp-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'todos' | EvaluationStatus)}
              className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
            >
              <option value="todos">Todos</option>
              <option value="aprovado">Aprovados</option>
              <option value="eliminado">Eliminados</option>
              <option value="pendente">Pendentes</option>
            </select>
          </div>

          <div>
            <label htmlFor="cmp-fab" className="block text-xs font-medium text-slate-600 mb-1">
              Fabricante
            </label>
            <select
              id="cmp-fab"
              value={manufacturerFilter}
              onChange={(e) => setManufacturerFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
            >
              <option value="todos">Todos</option>
              {manufacturers.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cmp-cap" className="block text-xs font-medium text-slate-600 mb-1">
              Capacidade mín. (L)
            </label>
            <input
              id="cmp-cap"
              type="number"
              min={0}
              value={minCapacity}
              onChange={(e) => setMinCapacity(e.target.value)}
              placeholder="Ex.: 450"
              className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="cmp-pmin" className="block text-xs font-medium text-slate-600 mb-1">
              Preço mín. (R$)
            </label>
            <input
              id="cmp-pmin"
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
              className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="cmp-pmax" className="block text-xs font-medium text-slate-600 mb-1">
              Preço máx. (R$)
            </label>
            <input
              id="cmp-pmax"
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Ex.: 3500"
              className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100">
          <p className="text-xs font-medium text-slate-600 mb-2">
            Escolha de 2 a 5 modelos ({selectedEntries.length} selecionados):
          </p>
          {filteredCandidates.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">
              Nenhum modelo corresponde aos filtros selecionados.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {filteredCandidates.map(({ model, evaluation }) => {
                const isSelected = selectedIds.includes(model.id);
                const disabled = !isSelected && selectedIds.length >= 5;

                return (
                  <button
                    key={model.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => onToggleModel(model.id)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      isSelected
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                    <span>
                      {model.manufacturer} {model.commercialName}
                    </span>
                    <span
                      className={`text-[11px] ${
                        isSelected
                          ? 'text-slate-300'
                          : evaluation.status === 'aprovado'
                            ? 'text-green-700'
                            : evaluation.status === 'eliminado'
                              ? 'text-red-700'
                              : 'text-amber-700'
                      }`}
                    >
                      ·{' '}
                      {evaluation.status === 'aprovado'
                        ? 'Aprovado'
                        : evaluation.status === 'eliminado'
                          ? 'Eliminado'
                          : 'Pendente'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Tabela comparativa */}
      {selectedEntries.length < 2 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-900">
            Selecione pelo menos 2 modelos para iniciar a comparação.
          </p>
          <p className="text-xs text-slate-500">
            Você pode comparar até 5 modelos simultaneamente na tabela lado a lado.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="py-3.5 px-4 text-xs font-semibold text-slate-600 w-52 sticky left-0 bg-slate-50 z-10 border-r border-slate-200">
                    Especificação
                  </th>
                  {selectedEntries.map(({ model, evaluation }) => (
                    <th key={model.id} className="py-3.5 px-4 align-top min-w-[180px]">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <button
                            type="button"
                            onClick={() => onInspectModel(model.id)}
                            className="text-sm font-bold text-slate-900 hover:text-blue-700 text-left cursor-pointer"
                          >
                            {model.manufacturer} {model.commercialName}
                          </button>
                          <p className="text-xs font-normal font-mono text-slate-500 mt-0.5">
                            {model.modelCode || '—'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleModel(model.id)}
                          aria-label={`Remover ${model.commercialName} da comparação`}
                          className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="mt-2">
                        <StatusBadge status={evaluation.status} compact />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-xs">
                {/* 1. Identificação */}
                <tr className="bg-slate-100/70">
                  <td
                    colSpan={selectedEntries.length + 1}
                    className="py-2 px-4 font-semibold text-slate-800"
                  >
                    1. Identificação
                  </td>
                </tr>
                <ComparisonRow
                  label="Fabricante"
                  values={selectedEntries.map((e) => e.model.manufacturer)}
                  highlightDiff={hasDifference(selectedEntries.map((e) => e.model.manufacturer))}
                />
                <ComparisonRow
                  label="Variante / Cor"
                  values={selectedEntries.map(
                    (e) =>
                      [e.model.variant, e.model.color].filter(Boolean).join(' · ') ||
                      'Não informado'
                  )}
                />
                <ComparisonRow
                  label="Tipo / Degelo"
                  values={selectedEntries.map(
                    (e) =>
                      `${FRIDGE_TYPE_LABELS[e.model.fridgeType]} · ${DEFROST_LABELS[e.model.defrostSystem]}`
                  )}
                />

                {/* 2. Capacidade */}
                <tr className="bg-slate-100/70">
                  <td
                    colSpan={selectedEntries.length + 1}
                    className="py-2 px-4 font-semibold text-slate-800"
                  >
                    2. Capacidade
                  </td>
                </tr>
                <ComparisonRow
                  label="Capacidade total"
                  mono
                  values={selectedEntries.map((e) => fmt(e.model.totalLiters, 'L'))}
                  bestFlags={selectedEntries.map(
                    (e) =>
                      bestMetrics.maxTotal !== null &&
                      e.model.totalLiters === bestMetrics.maxTotal
                  )}
                  highlightDiff={hasDifference(
                    selectedEntries.map((e) => fmt(e.model.totalLiters, 'L'))
                  )}
                />
                <ComparisonRow
                  label="Refrigerador"
                  mono
                  values={selectedEntries.map((e) => fmt(e.model.refrigeratorLiters, 'L'))}
                />
                <ComparisonRow
                  label="Freezer"
                  mono
                  values={selectedEntries.map((e) => fmt(e.model.freezerLiters, 'L'))}
                  bestFlags={selectedEntries.map(
                    (e) =>
                      bestMetrics.maxFreezer !== null &&
                      e.model.freezerLiters === bestMetrics.maxFreezer
                  )}
                  highlightDiff={hasDifference(
                    selectedEntries.map((e) => fmt(e.model.freezerLiters, 'L'))
                  )}
                />

                {/* 3. Dimensões */}
                <tr className="bg-slate-100/70">
                  <td
                    colSpan={selectedEntries.length + 1}
                    className="py-2 px-4 font-semibold text-slate-800"
                  >
                    3. Dimensões
                  </td>
                </tr>
                <ComparisonRow
                  label="Altura"
                  mono
                  values={selectedEntries.map((e) => fmt(e.model.heightCm, 'cm'))}
                  highlightDiff={hasDifference(
                    selectedEntries.map((e) => fmt(e.model.heightCm, 'cm'))
                  )}
                />
                <ComparisonRow
                  label="Largura"
                  mono
                  values={selectedEntries.map((e) => fmt(e.model.widthCm, 'cm'))}
                />
                <ComparisonRow
                  label="Profundidade"
                  mono
                  values={selectedEntries.map((e) => fmt(e.model.depthCm, 'cm'))}
                />
                <ComparisonRow
                  label="Peso"
                  mono
                  values={selectedEntries.map((e) => fmt(e.model.weightKg, 'kg'))}
                />

                {/* 4. Sistema frigorífico */}
                <tr className="bg-slate-100/70">
                  <td
                    colSpan={selectedEntries.length + 1}
                    className="py-2 px-4 font-semibold text-slate-800"
                  >
                    4. Sistema frigorífico
                  </td>
                </tr>
                <ComparisonRow
                  label="Evaporador"
                  values={selectedEntries.map(
                    (e) => MATERIAL_LABELS[e.model.evaporator.material]
                  )}
                  highlightDiff={hasDifference(
                    selectedEntries.map((e) => MATERIAL_LABELS[e.model.evaporator.material])
                  )}
                />
                <ComparisonRow
                  label="Condensador"
                  values={selectedEntries.map(
                    (e) => MATERIAL_LABELS[e.model.condenser.material]
                  )}
                  highlightDiff={hasDifference(
                    selectedEntries.map((e) => MATERIAL_LABELS[e.model.condenser.material])
                  )}
                />
                <ComparisonRow
                  label="Tubulação sucção/descarga"
                  values={selectedEntries.map(
                    (e) => MATERIAL_LABELS[e.model.internalPiping.material]
                  )}
                  highlightDiff={hasDifference(
                    selectedEntries.map((e) => MATERIAL_LABELS[e.model.internalPiping.material])
                  )}
                />
                <ComparisonRow
                  label="Tubo capilar"
                  values={selectedEntries.map(
                    (e) => MATERIAL_LABELS[e.model.capillaryTube.material]
                  )}
                  highlightDiff={hasDifference(
                    selectedEntries.map((e) => MATERIAL_LABELS[e.model.capillaryTube.material])
                  )}
                />
                <ComparisonRow
                  label="Conexões e uniões"
                  values={selectedEntries.map(
                    (e) => MATERIAL_LABELS[e.model.connections.material]
                  )}
                />
                <ComparisonRow
                  label="Classificação do circuito"
                  values={selectedEntries.map(
                    (e) =>
                      CIRCUIT_CLASSIFICATION_LABELS[e.model.circuitAssessment.classification]
                  )}
                  highlightDiff={hasDifference(
                    selectedEntries.map(
                      (e) =>
                        CIRCUIT_CLASSIFICATION_LABELS[e.model.circuitAssessment.classification]
                    )
                  )}
                />
                <ComparisonRow
                  label="Compressor"
                  values={selectedEntries.map(
                    (e) => COMPRESSOR_LABELS[e.model.compressorType]
                  )}
                />
                <ComparisonRow
                  label="Fluido refrigerante"
                  mono
                  values={selectedEntries.map(
                    (e) => e.model.refrigerantFluid || 'Não informado'
                  )}
                />

                {/* 5. Consumo e energia */}
                <tr className="bg-slate-100/70">
                  <td
                    colSpan={selectedEntries.length + 1}
                    className="py-2 px-4 font-semibold text-slate-800"
                  >
                    5. Consumo e energia
                  </td>
                </tr>
                <ComparisonRow
                  label="Tensão"
                  values={selectedEntries.map((e) =>
                    e.model.voltage === 'outra'
                      ? e.model.voltageCustom || 'Outra'
                      : VOLTAGE_LABELS[e.model.voltage]
                  )}
                />
                <ComparisonRow
                  label="Consumo mensal"
                  mono
                  values={selectedEntries.map((e) => fmt(e.model.monthlyKwh, 'kWh'))}
                  bestFlags={selectedEntries.map(
                    (e) =>
                      bestMetrics.minKwh !== null &&
                      e.model.monthlyKwh === bestMetrics.minKwh
                  )}
                />
                <ComparisonRow
                  label="Classificação"
                  values={selectedEntries.map(
                    (e) => e.model.energyRating || 'Não informada'
                  )}
                />

                {/* 6. Preço */}
                <tr className="bg-slate-100/70">
                  <td
                    colSpan={selectedEntries.length + 1}
                    className="py-2 px-4 font-semibold text-slate-800"
                  >
                    6. Preço
                  </td>
                </tr>
                <ComparisonRow
                  label="Menor preço encontrado"
                  mono
                  values={selectedEntries.map((e) =>
                    e.evaluation.lowestPrice !== null
                      ? formatCurrencyBrl(e.evaluation.lowestPrice)
                      : 'Não informado'
                  )}
                  bestFlags={selectedEntries.map(
                    (e) =>
                      bestMetrics.minPrice !== null &&
                      e.evaluation.lowestPrice === bestMetrics.minPrice
                  )}
                  highlightDiff={hasDifference(
                    selectedEntries.map((e) =>
                      e.evaluation.lowestPrice !== null
                        ? formatCurrencyBrl(e.evaluation.lowestPrice)
                        : 'Não informado'
                    )
                  )}
                />
                <ComparisonRow
                  label="Ofertas registradas"
                  mono
                  values={selectedEntries.map((e) => `${e.model.offers.length}`)}
                />

                {/* 7. Fontes e confiabilidade */}
                <tr className="bg-slate-100/70">
                  <td
                    colSpan={selectedEntries.length + 1}
                    className="py-2 px-4 font-semibold text-slate-800"
                  >
                    7. Fontes e confiabilidade
                  </td>
                </tr>
                <ComparisonRow
                  label="Fonte evaporador"
                  values={selectedEntries.map(
                    (e) => RELIABILITY_SHORT_LABELS[e.model.evaporator.reliability]
                  )}
                />
                <ComparisonRow
                  label="Fonte dimensões"
                  values={selectedEntries.map(
                    (e) => RELIABILITY_SHORT_LABELS[e.model.reliability.dimensions.reliability]
                  )}
                />
                <ComparisonRow
                  label="Fonte elétrica"
                  values={selectedEntries.map(
                    (e) => RELIABILITY_SHORT_LABELS[e.model.reliability.electrical.reliability]
                  )}
                />
                <ComparisonRow
                  label="Origem do registro"
                  values={selectedEntries.map((e) =>
                    e.model.isPreliminaryResearch ? 'Pesquisa preliminar' : 'Cadastro manual'
                  )}
                />

                {/* 8. Resultado dos critérios */}
                <tr className="bg-slate-100/70">
                  <td
                    colSpan={selectedEntries.length + 1}
                    className="py-2 px-4 font-semibold text-slate-800"
                  >
                    8. Resultado dos critérios
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-700 sticky left-0 bg-white border-r border-slate-200 align-top">
                    Motivos da avaliação
                  </td>
                  {selectedEntries.map(({ model, evaluation }) => (
                    <td key={model.id} className="py-3 px-4 align-top space-y-1.5">
                      {evaluation.eliminationReasons.map((r) => (
                        <p key={r} className="text-red-700">
                          • {r}
                        </p>
                      ))}
                      {evaluation.pendingReasons.map((r) => (
                        <p key={r} className="text-amber-800">
                          • {r}
                        </p>
                      ))}
                      {evaluation.eliminationReasons.length === 0 &&
                        evaluation.pendingReasons.length === 0 && (
                          <p className="text-green-700">
                            • Todos os critérios obrigatórios atendidos e confirmados.
                          </p>
                        )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

interface ComparisonRowProps {
  label: string;
  values: string[];
  mono?: boolean;
  highlightDiff?: boolean;
  bestFlags?: boolean[];
}

function ComparisonRow({
  label,
  values,
  mono = false,
  highlightDiff = false,
  bestFlags,
}: ComparisonRowProps) {
  return (
    <tr className={highlightDiff ? 'bg-amber-50/35' : ''}>
      <td
        className={`py-2.5 px-4 font-medium text-slate-700 sticky left-0 border-r border-slate-200 ${
          highlightDiff ? 'bg-amber-50/70' : 'bg-white'
        }`}
      >
        <span>{label}</span>
        {highlightDiff && (
          <span className="ml-1.5 text-[10px] font-normal text-amber-700">
            · difere
          </span>
        )}
      </td>
      {values.map((val, idx) => {
        const isBest = bestFlags?.[idx] === true;
        return (
          <td
            key={`${label}_${idx}`}
            className={`py-2.5 px-4 ${mono ? 'font-mono tabular-nums' : ''} ${
              isBest
                ? 'font-semibold text-green-700 bg-green-50/50'
                : val === 'Não informado' || val === 'Não informada'
                  ? 'text-slate-400'
                  : 'text-slate-800'
            }`}
          >
            {val}
            {isBest && <span className="ml-1.5 text-[10px] font-sans text-green-700">(melhor)</span>}
          </td>
        );
      })}
    </tr>
  );
}
