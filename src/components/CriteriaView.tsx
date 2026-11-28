import { RotateCcw } from 'lucide-react';
import { DEFAULT_CRITERIA } from '../data/initialData';
import {
  EvaluationStatus,
  MATERIAL_LABELS,
  MaterialCriterionConfig,
  MaterialType,
  NumericCriterionConfig,
  PurchaseCriteria,
} from '../types/fridge';

interface CriteriaViewProps {
  criteria: PurchaseCriteria;
  onChange: (next: PurchaseCriteria) => void;
  statusCounts: Record<EvaluationStatus, number>;
}

const SELECTABLE_MATERIALS: MaterialType[] = [
  'cobre',
  'aco',
  'cobre_aco',
  'aluminio',
  'outro',
];

export function CriteriaView({
  criteria,
  onChange,
  statusCounts,
}: CriteriaViewProps) {
  const updateNumeric = (
    key: 'maxHeightCm' | 'maxWidthCm' | 'maxDepthCm' | 'minFreezerLiters' | 'maxBudgetBrl',
    patch: Partial<NumericCriterionConfig>
  ) => {
    onChange({
      ...criteria,
      [key]: { ...criteria[key], ...patch },
    });
  };

  const updateMaterial = (
    key:
      | 'evaporatorMaterial'
      | 'condenserMaterial'
      | 'internalPipingMaterial'
      | 'connectionsMaterial',
    patch: Partial<MaterialCriterionConfig>
  ) => {
    onChange({
      ...criteria,
      [key]: { ...criteria[key], ...patch },
    });
  };

  const toggleAllowedMaterial = (
    key:
      | 'evaporatorMaterial'
      | 'condenserMaterial'
      | 'internalPipingMaterial'
      | 'connectionsMaterial',
    mat: MaterialType
  ) => {
    const current = criteria[key].allowedMaterials;
    const next = current.includes(mat)
      ? current.filter((m) => m !== mat)
      : [...current, mat];
    updateMaterial(key, { allowedMaterials: next });
  };

  const numericRows: Array<{
    key: 'maxHeightCm' | 'maxWidthCm' | 'maxDepthCm' | 'minFreezerLiters' | 'maxBudgetBrl';
    label: string;
    description: string;
    unit: string;
  }> = [
    {
      key: 'maxHeightCm',
      label: 'Altura máxima',
      description: 'Limite vertical considerando o espaço disponível na cozinha.',
      unit: 'cm',
    },
    {
      key: 'maxWidthCm',
      label: 'Largura máxima',
      description: 'Largura externa máxima suportada no nicho.',
      unit: 'cm',
    },
    {
      key: 'maxDepthCm',
      label: 'Profundidade máxima',
      description: 'Profundidade máxima com portas fechadas.',
      unit: 'cm',
    },
    {
      key: 'minFreezerLiters',
      label: 'Freezer mínimo',
      description: 'Capacidade líquida mínima exigida para o congelador.',
      unit: 'litros',
    },
    {
      key: 'maxBudgetBrl',
      label: 'Orçamento máximo',
      description: 'Comparado com o menor preço encontrado nas ofertas cadastradas.',
      unit: 'R$',
    },
  ];

  const materialRows: Array<{
    key:
      | 'evaporatorMaterial'
      | 'condenserMaterial'
      | 'internalPipingMaterial'
      | 'connectionsMaterial';
    label: string;
    description: string;
  }> = [
    {
      key: 'connectionsMaterial',
      label: 'Terminais e conexões',
      description: 'Uniões, terminais e conexões do circuito (avaliados separadamente das tubulações internas).',
    },
    {
      key: 'internalPipingMaterial',
      label: 'Tubulações internas',
      description: 'Linhas internas do circuito frigorífico (não confundir com terminais e conexões).',
    },
    {
      key: 'evaporatorMaterial',
      label: 'Material do evaporador',
      description: 'Componente interno de troca térmica; avaliado de forma independente.',
    },
    {
      key: 'condenserMaterial',
      label: 'Material do condensador',
      description: 'Trocador externo/traseiro ou lateral de dissipação de calor.',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Critérios de compra
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Ative, desative ou ajuste os requisitos. As avaliações de todos os modelos são recalculadas imediatamente.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChange(structuredClone(DEFAULT_CRITERIA))}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0 whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Restaurar valores padrão</span>
        </button>
      </div>

      {/* Resumo instantâneo do impacto dos critérios */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 text-sm">
        <span className="text-slate-600">
          Resultado atual com estas regras:
        </span>
        <div className="flex items-center gap-5 font-mono text-xs tabular-nums">
          <span className="text-green-700 font-semibold">
            {statusCounts.aprovado} aprovados
          </span>
          <span className="text-red-700 font-semibold">
            {statusCounts.eliminado} eliminados
          </span>
          <span className="text-amber-700 font-semibold">
            {statusCounts.pendente} pendentes
          </span>
        </div>
      </section>

      {/* Dimensões, capacidade, orçamento e tensão */}
      <section className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {numericRows.map((row) => {
          const cfg = criteria[row.key];
          return (
            <div
              key={row.key}
              className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cfg.enabled}
                      onChange={(e) => updateNumeric(row.key, { enabled: e.target.checked })}
                      className="rounded border-slate-300 text-slate-900 focus:ring-blue-600"
                    />
                    <span
                      className={`text-sm font-semibold ${
                        cfg.enabled ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {row.label}
                    </span>
                  </label>
                </div>
                <p className="text-xs text-slate-500 pl-6">{row.description}</p>
              </div>

              <div className="flex items-center gap-3 pl-6 lg:pl-0 flex-wrap">
                <div className="inline-flex items-center rounded-lg border border-slate-200 p-0.5 bg-slate-50">
                  <button
                    type="button"
                    disabled={!cfg.enabled}
                    onClick={() => updateNumeric(row.key, { mandatory: true })}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer disabled:opacity-50 ${
                      cfg.mandatory
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Obrigatório
                  </button>
                  <button
                    type="button"
                    disabled={!cfg.enabled}
                    onClick={() => updateNumeric(row.key, { mandatory: false })}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer disabled:opacity-50 ${
                      !cfg.mandatory
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Desejável
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    step={row.key === 'maxBudgetBrl' ? 50 : 0.5}
                    disabled={!cfg.enabled}
                    value={cfg.value}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isFinite(val) && val >= 0) {
                        updateNumeric(row.key, { value: val });
                      }
                    }}
                    aria-label={row.label}
                    className="w-28 px-3 py-1.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 bg-white text-slate-900 disabled:bg-slate-50 disabled:text-slate-400 focus:outline-none focus:border-blue-600"
                  />
                  <span className="text-xs text-slate-500 w-10">{row.unit}</span>
                </div>
              </div>
            </div>
          );
        })}

        {/* Tensão desejada */}
        <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={criteria.desiredVoltage.enabled}
                onChange={(e) =>
                  onChange({
                    ...criteria,
                    desiredVoltage: {
                      ...criteria.desiredVoltage,
                      enabled: e.target.checked,
                    },
                  })
                }
                className="rounded border-slate-300 text-slate-900 focus:ring-blue-600"
              />
              <span
                className={`text-sm font-semibold ${
                  criteria.desiredVoltage.enabled ? 'text-slate-900' : 'text-slate-400'
                }`}
              >
                Tensão desejada
              </span>
            </label>
            <p className="text-xs text-slate-500 pl-6">
              Modelos Bivolt atendem automaticamente a 127 V e 220 V.
            </p>
          </div>

          <div className="flex items-center gap-3 pl-6 lg:pl-0 flex-wrap">
            <div className="inline-flex items-center rounded-lg border border-slate-200 p-0.5 bg-slate-50">
              <button
                type="button"
                disabled={!criteria.desiredVoltage.enabled}
                onClick={() =>
                  onChange({
                    ...criteria,
                    desiredVoltage: { ...criteria.desiredVoltage, mandatory: true },
                  })
                }
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer disabled:opacity-50 ${
                  criteria.desiredVoltage.mandatory
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Obrigatório
              </button>
              <button
                type="button"
                disabled={!criteria.desiredVoltage.enabled}
                onClick={() =>
                  onChange({
                    ...criteria,
                    desiredVoltage: { ...criteria.desiredVoltage, mandatory: false },
                  })
                }
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer disabled:opacity-50 ${
                  !criteria.desiredVoltage.mandatory
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Desejável
              </button>
            </div>

            <select
              disabled={!criteria.desiredVoltage.enabled}
              value={criteria.desiredVoltage.desiredVoltage}
              onChange={(e) =>
                onChange({
                  ...criteria,
                  desiredVoltage: {
                    ...criteria.desiredVoltage,
                    desiredVoltage: e.target.value as '127V' | '220V' | 'bivolt',
                  },
                })
              }
              aria-label="Tensão desejada"
              className="w-40 px-3 py-1.5 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 disabled:bg-slate-50 disabled:text-slate-400 focus:outline-none focus:border-blue-600"
            >
              <option value="127V">127 V</option>
              <option value="220V">220 V</option>
              <option value="bivolt">Bivolt</option>
            </select>
          </div>
        </div>
      </section>

      {/* Materiais do sistema de refrigeração */}
      <section className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        <div className="p-4 sm:p-5">
          <h2 className="text-base font-semibold text-slate-900">
            Materiais permitidos no circuito de refrigeração
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Selecione os materiais aceitos para cada componente. A opção &quot;Cobre + Aço&quot; aceita exclusivamente essa combinação sem alumínio; qualquer material não marcado será reprovado quando informado.
          </p>
        </div>

        {materialRows.map((row) => {
          const cfg = criteria[row.key];
          return (
            <div key={row.key} className="p-4 sm:p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cfg.enabled}
                      onChange={(e) => updateMaterial(row.key, { enabled: e.target.checked })}
                      className="rounded border-slate-300 text-slate-900 focus:ring-blue-600"
                    />
                    <span
                      className={`text-sm font-semibold ${
                        cfg.enabled ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {row.label}
                    </span>
                  </label>
                  <p className="text-xs text-slate-500 pl-6">{row.description}</p>
                </div>

                <div className="inline-flex items-center rounded-lg border border-slate-200 p-0.5 bg-slate-50 self-start sm:self-auto ml-6 sm:ml-0">
                  <button
                    type="button"
                    disabled={!cfg.enabled}
                    onClick={() => updateMaterial(row.key, { mandatory: true })}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer disabled:opacity-50 ${
                      cfg.mandatory
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Obrigatório
                  </button>
                  <button
                    type="button"
                    disabled={!cfg.enabled}
                    onClick={() => updateMaterial(row.key, { mandatory: false })}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer disabled:opacity-50 ${
                      !cfg.mandatory
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Desejável
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pl-6">
                {SELECTABLE_MATERIALS.map((mat) => {
                  const checked = cfg.allowedMaterials.includes(mat);
                  return (
                    <label
                      key={mat}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                        !cfg.enabled
                          ? 'border-slate-200 bg-slate-50 text-slate-400'
                          : checked
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={!cfg.enabled}
                        checked={checked}
                        onChange={() => toggleAllowedMaterial(row.key, mat)}
                        className="sr-only"
                      />
                      <span>{MATERIAL_LABELS[mat]}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
