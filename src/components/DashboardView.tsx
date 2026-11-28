import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Plus,
  SlidersHorizontal,
  Star,
  XCircle,
} from 'lucide-react';
import {
  EvaluationResult,
  FridgeModel,
  MATERIAL_LABELS,
  NavSection,
  PurchaseCriteria,
} from '../types/fridge';
import { formatCurrencyBrl } from '../utils/evaluator';
import { StatusBadge } from './StatusBadge';

interface EvaluatedEntry {
  model: FridgeModel;
  evaluation: EvaluationResult;
}

interface DashboardViewProps {
  entries: EvaluatedEntry[];
  criteria: PurchaseCriteria;
  onNavigate: (section: NavSection) => void;
  onCreateNew: () => void;
  onInspectModel: (modelId: string) => void;
  onEditModel: (modelId: string) => void;
}

export function DashboardView({
  entries,
  criteria,
  onNavigate,
  onCreateNew,
  onInspectModel,
  onEditModel,
}: DashboardViewProps) {
  const totalCount = entries.length;
  const approvedCount = entries.filter((e) => e.evaluation.status === 'aprovado').length;
  const eliminatedCount = entries.filter((e) => e.evaluation.status === 'eliminado').length;
  const pendingCount = entries.filter((e) => e.evaluation.status === 'pendente').length;
  const favoriteCount = entries.filter((e) => e.model.favorite).length;

  const latestModels = [...entries]
    .sort((a, b) => Date.parse(b.model.updatedAt) - Date.parse(a.model.updatedAt))
    .slice(0, 5);

  const needsConfirmation = entries
    .filter(
      (e) =>
        e.evaluation.pendingReasons.length > 0 ||
        e.model.isPreliminaryResearch ||
        e.model.evaporator.reliability === 'nao_confirmada' ||
        e.model.condenser.reliability === 'nao_confirmada' ||
        e.model.internalPiping.reliability === 'nao_confirmada'
    )
    .slice(0, 6);

  // Agrupar principais motivos de eliminação
  const reasonMap = new Map<string, { label: string; count: number }>();
  for (const entry of entries) {
    for (const check of entry.evaluation.checks) {
      if (check.mandatory && check.outcome === 'fail') {
        const key = check.key;
        const current = reasonMap.get(key);
        const label =
          key === 'evaporatorMaterial'
            ? 'Evaporador fora do material aceito'
            : key === 'condenserMaterial'
              ? 'Condensador fora do material aceito'
              : key === 'internalPipingMaterial'
                ? 'Tubulações internas fora do material aceito'
                : key === 'connectionsMaterial'
                  ? 'Terminais e conexões fora do material aceito'
                  : key === 'minFreezerLiters'
                  ? 'Capacidade do freezer abaixo do mínimo'
                  : key === 'maxHeightCm'
                    ? 'Altura acima do limite'
                    : key === 'maxWidthCm'
                      ? 'Largura acima do limite'
                      : key === 'maxDepthCm'
                        ? 'Profundidade acima do limite'
                        : key === 'desiredVoltage'
                          ? 'Tensão incompatível'
                          : 'Orçamento acima do limite';
        reasonMap.set(key, {
          label,
          count: (current?.count || 0) + 1,
        });
      }
    }
  }

  const topEliminationReasons = [...reasonMap.values()].sort((a, b) => b.count - a.count);
  const maxEliminationCount =
    topEliminationReasons.length > 0 ? topEliminationReasons[0].count : 1;

  const activeCriteriaList = [
    {
      label: 'Altura máxima',
      config: criteria.maxHeightCm,
      text: `${criteria.maxHeightCm.value} cm`,
    },
    {
      label: 'Largura máxima',
      config: criteria.maxWidthCm,
      text: `${criteria.maxWidthCm.value} cm`,
    },
    {
      label: 'Profundidade máxima',
      config: criteria.maxDepthCm,
      text: `${criteria.maxDepthCm.value} cm`,
    },
    {
      label: 'Freezer mínimo',
      config: criteria.minFreezerLiters,
      text: `${criteria.minFreezerLiters.value} L`,
    },
    {
      label: 'Tensão desejada',
      config: criteria.desiredVoltage,
      text: criteria.desiredVoltage.desiredVoltage,
    },
    {
      label: 'Orçamento máximo',
      config: criteria.maxBudgetBrl,
      text: formatCurrencyBrl(criteria.maxBudgetBrl.value),
    },
    {
      label: 'Evaporador',
      config: criteria.evaporatorMaterial,
      text:
        criteria.evaporatorMaterial.allowedMaterials
          .map((m) => MATERIAL_LABELS[m])
          .join(' ou ') || 'Nenhum',
    },
    {
      label: 'Condensador',
      config: criteria.condenserMaterial,
      text:
        criteria.condenserMaterial.allowedMaterials
          .map((m) => MATERIAL_LABELS[m])
          .join(' ou ') || 'Nenhum',
    },
    {
      label: 'Tubulações internas',
      config: criteria.internalPipingMaterial,
      text:
        criteria.internalPipingMaterial.allowedMaterials
          .map((m) => MATERIAL_LABELS[m])
          .join(' ou ') || 'Nenhum',
    },
    {
      label: 'Terminais e conexões',
      config: criteria.connectionsMaterial,
      text:
        criteria.connectionsMaterial.allowedMaterials
          .map((m) => MATERIAL_LABELS[m])
          .join(' ou ') || 'Nenhum',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Cabeçalho da página */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Visão geral</h1>
          <p className="mt-1 text-sm text-slate-600">
            Resumo técnico dos modelos pesquisados, pendências de validação e critérios ativos.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('compare')}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Abrir comparador
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Novo modelo</span>
          </button>
        </div>
      </div>

      {/* 5 Indicadores principais */}
      <section aria-label="Indicadores do catálogo">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Total cadastrado</span>
            </div>
            <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-slate-900">
              {totalCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">Modelos na base</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs font-medium text-green-700">
              <span>Aprovados</span>
              <CheckCircle2 className="h-4 w-4 text-green-600" aria-hidden="true" />
            </div>
            <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-green-700">
              {approvedCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">Atendem e confirmados</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs font-medium text-red-700">
              <span>Eliminados</span>
              <XCircle className="h-4 w-4 text-red-600" aria-hidden="true" />
            </div>
            <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-red-700">
              {eliminatedCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">Descumprem obrigatório</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs font-medium text-amber-800">
              <span>Pendentes</span>
              <Clock className="h-4 w-4 text-amber-600" aria-hidden="true" />
            </div>
            <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-amber-700">
              {pendingCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">Faltam dados/fontes</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 col-span-2 sm:col-span-1">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span>Favoritos</span>
              <Star className="h-4 w-4 text-amber-500" aria-hidden="true" />
            </div>
            <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-slate-900">
              {favoriteCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">Marcados por você</p>
          </div>
        </div>
      </section>

      {/* Grid principal: Critérios Atuais + Principais Motivos de Eliminação */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">
                Critérios atuais de compra
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('criteria')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Configurar critérios</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 mt-1">
            {activeCriteriaList.map((item) => (
              <div
                key={item.label}
                className="py-2.5 flex items-center justify-between gap-4 text-sm"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`font-medium ${
                      item.config.enabled ? 'text-slate-800' : 'text-slate-400 line-through'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="text-xs text-slate-500">
                    · {item.config.enabled ? (item.config.mandatory ? 'Obrigatório' : 'Desejável') : 'Desativado'}
                  </span>
                </div>
                <span
                  className={`font-mono text-xs tabular-nums shrink-0 ${
                    item.config.enabled ? 'text-slate-900 font-medium' : 'text-slate-400'
                  }`}
                >
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              Principais motivos de eliminação
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {eliminatedCount} modelos
            </span>
          </div>

          {topEliminationReasons.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Nenhum modelo eliminado pelos critérios obrigatórios atuais.
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {topEliminationReasons.map((reason) => {
                const widthPct = Math.round((reason.count / maxEliminationCount) * 100);
                return (
                  <div key={reason.label} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-700">{reason.label}</span>
                      <span className="font-mono text-xs font-semibold tabular-nums text-red-700 shrink-0">
                        {reason.count} {reason.count === 1 ? 'modelo' : 'modelos'}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-red-500 transition-all duration-200"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Últimos modelos cadastrados e Modelos que precisam de confirmação técnica */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              Últimos modelos cadastrados
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('models')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Ver todos</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {latestModels.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-slate-500">Nenhum modelo cadastrado ainda.</p>
              <button
                type="button"
                onClick={onCreateNew}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
              >
                Cadastrar primeiro modelo
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 mt-1">
              {latestModels.map(({ model, evaluation }) => (
                <div
                  key={model.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onInspectModel(model.id)}
                      className="text-sm font-semibold text-slate-900 hover:text-blue-700 text-left truncate block max-w-full cursor-pointer"
                    >
                      {model.manufacturer} {model.commercialName}
                    </button>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums truncate">
                      {model.totalLiters !== null ? `${model.totalLiters} L` : 'Capacidade não informada'}
                      {' · '}
                      {model.freezerLiters !== null ? `Freezer ${model.freezerLiters} L` : 'Freezer não informado'}
                      {' · '}
                      {model.heightCm !== null ? `${model.heightCm} cm` : 'Altura não informada'}
                    </p>
                  </div>
                  <StatusBadge status={evaluation.status} compact />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">
                Precisam de confirmação técnica
              </h2>
            </div>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {needsConfirmation.length} exibidos
            </span>
          </div>

          {needsConfirmation.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Todos os modelos possuem validação documental completa.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 mt-1">
              {needsConfirmation.map(({ model, evaluation }) => {
                const pendingSummary =
                  evaluation.pendingReasons.length > 0
                    ? evaluation.pendingReasons.slice(0, 2).join(' · ')
                    : 'Pesquisa preliminar sujeita à validação documental';

                return (
                  <div
                    key={model.id}
                    className="py-3 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onInspectModel(model.id)}
                          className="text-sm font-semibold text-slate-900 hover:text-blue-700 text-left truncate cursor-pointer"
                        >
                          {model.manufacturer} {model.commercialName}
                        </button>
                        {model.isPreliminaryResearch && (
                          <span className="text-xs text-slate-500 whitespace-nowrap">
                            · Pesquisa preliminar
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                        {pendingSummary}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEditModel(model.id)}
                      className="px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Completar
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
