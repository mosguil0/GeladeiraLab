import {
  CheckCircle2,
  Clock,
  ExternalLink,
  GitCompareArrows,
  Pencil,
  Refrigerator,
  Star,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import {
  AVAILABILITY_LABELS,
  CIRCUIT_CLASSIFICATION_LABELS,
  COMPRESSOR_LABELS,
  DEFROST_LABELS,
  EvaluationResult,
  FRIDGE_TYPE_LABELS,
  FridgeModel,
  MATERIAL_LABELS,
  RELIABILITY_LABELS,
  VOLTAGE_LABELS,
} from '../types/fridge';
import { formatCurrencyBrl } from '../utils/evaluator';
import { StatusBadge } from './StatusBadge';

interface FridgeDetailDrawerProps {
  model: FridgeModel | null;
  evaluation: EvaluationResult | null;
  isInComparator: boolean;
  onClose: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleComparator: (id: string) => void;
}

function fmtNum(val: number | null, unit: string): string {
  if (val === null || !Number.isFinite(val)) return 'Não informado';
  return `${val.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ${unit}`;
}

export function FridgeDetailDrawer({
  model,
  evaluation,
  isInComparator,
  onClose,
  onEdit,
  onDelete,
  onToggleFavorite,
  onToggleComparator,
}: FridgeDetailDrawerProps) {
  if (!model || !evaluation) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-2xl bg-white h-full overflow-y-auto border-l border-slate-200 flex flex-col">
        {/* Cabeçalho fixo do dossiê */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 id="dossier-title" className="text-xl font-bold text-slate-900 truncate">
                {model.manufacturer} {model.commercialName}
              </h2>
              <StatusBadge status={evaluation.status} />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Código: <span className="font-mono text-slate-700">{model.modelCode || '—'}</span>
              {model.variant ? ` · ${model.variant}` : ''}
              {model.yearOrGeneration ? ` · ${model.yearOrGeneration}` : ''}
              {model.isPreliminaryResearch ? ' · Pesquisa preliminar' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar dossiê"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Barra de ações */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => onToggleFavorite(model.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                model.favorite
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${model.favorite ? 'fill-amber-400 text-amber-500' : ''}`}
              />
              <span>{model.favorite ? 'Favorito' : 'Favoritar'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleComparator(model.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                isInComparator
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <GitCompareArrows className="h-3.5 w-3.5" />
              <span>{isInComparator ? 'No comparador' : 'Comparar'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(model.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Editar</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(model.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-white text-red-700 text-xs font-medium hover:bg-red-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Excluir</span>
            </button>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="p-6 space-y-6">
          {model.isPreliminaryResearch && (
            <div className="p-3.5 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-900">
              Registro proveniente de pesquisa preliminar, sujeito à validação documental dos dados não confirmados.
            </div>
          )}

          {/* Imagem e Identificação */}
          <section className="flex flex-col sm:flex-row gap-5 items-start">
            <div className="w-full sm:w-36 h-36 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
              {model.imageUrl ? (
                <img
                  src={model.imageUrl}
                  alt={`${model.manufacturer} ${model.commercialName}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain p-2"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-400 p-3 text-center">
                  <Refrigerator className="h-8 w-8 mb-1" />
                  <span className="text-[11px]">Sem imagem</span>
                </div>
              )}
            </div>

            <div className="flex-1 grid grid-cols-2 gap-x-4 gap-y-2 text-sm w-full">
              <div>
                <span className="text-xs text-slate-500 block">Fabricante</span>
                <span className="font-medium text-slate-900">{model.manufacturer || '—'}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Cor</span>
                <span className="font-medium text-slate-900">{model.color || 'Não informada'}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Tipo</span>
                <span className="font-medium text-slate-900">
                  {FRIDGE_TYPE_LABELS[model.fridgeType]}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Degelo</span>
                <span className="font-medium text-slate-900">
                  {DEFROST_LABELS[model.defrostSystem]}
                </span>
              </div>
              {model.officialUrl && (
                <div className="col-span-2 pt-1">
                  <a
                    href={model.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                  >
                    <span>Página oficial do fabricante</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          </section>

          {/* Resultado automático dos critérios */}
          <section className="space-y-3 pt-4 border-t border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">
              Avaliação pelos critérios de compra
            </h3>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
              {evaluation.checks.map((check) => {
                const Icon =
                  check.outcome === 'pass'
                    ? CheckCircle2
                    : check.outcome === 'fail'
                      ? XCircle
                      : Clock;
                const colorClass =
                  check.outcome === 'pass'
                    ? 'text-green-600'
                    : check.outcome === 'fail'
                      ? 'text-red-600'
                      : check.outcome === 'pending'
                        ? 'text-amber-600'
                        : 'text-slate-400';

                return (
                  <div
                    key={check.key}
                    className="px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <Icon className={`h-4 w-4 shrink-0 mt-0.5 ${colorClass}`} />
                      <div>
                        <span className="font-medium text-slate-900">{check.label}</span>
                        <span className="text-slate-500">
                          {' '}
                          · {check.mandatory ? 'Obrigatório' : 'Desejável'}
                        </span>
                        <p className="text-slate-600 mt-0.5">{check.reason}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Capacidade e Dimensões */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Capacidade</h3>
                <span className="text-xs text-slate-500">
                  {RELIABILITY_LABELS[model.reliability.capacity.reliability]}
                </span>
              </div>
              <dl className="text-sm space-y-1.5">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Total</dt>
                  <dd className="font-mono tabular-nums text-slate-900">
                    {fmtNum(model.totalLiters, 'L')}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Refrigerador</dt>
                  <dd className="font-mono tabular-nums text-slate-900">
                    {fmtNum(model.refrigeratorLiters, 'L')}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Freezer</dt>
                  <dd className="font-mono tabular-nums text-slate-900">
                    {fmtNum(model.freezerLiters, 'L')}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Compartimentos extras</dt>
                  <dd className="font-mono tabular-nums text-slate-900">
                    {fmtNum(model.extraCompartmentsLiters, 'L')}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Dimensões</h3>
                <span className="text-xs text-slate-500">
                  {RELIABILITY_LABELS[model.reliability.dimensions.reliability]}
                </span>
              </div>
              <dl className="text-sm space-y-1.5">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Altura</dt>
                  <dd className="font-mono tabular-nums text-slate-900">
                    {fmtNum(model.heightCm, 'cm')}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Largura</dt>
                  <dd className="font-mono tabular-nums text-slate-900">
                    {fmtNum(model.widthCm, 'cm')}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Profundidade</dt>
                  <dd className="font-mono tabular-nums text-slate-900">
                    {fmtNum(model.depthCm, 'cm')}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Peso</dt>
                  <dd className="font-mono tabular-nums text-slate-900">
                    {fmtNum(model.weightKg, 'kg')}
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          {/* Sistema de refrigeração */}
          <section className="space-y-3 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-sm font-semibold text-slate-900">
                Sistema de refrigeração (avaliação por componente)
              </h3>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded border ${
                  model.circuitAssessment.classification === 'preferencial'
                    ? 'bg-green-50 text-green-700 border-green-200'
                    : model.circuitAssessment.classification === 'aceitavel_com_ressalvas'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : model.circuitAssessment.classification === 'desfavoravel'
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                Circuito: {CIRCUIT_CLASSIFICATION_LABELS[model.circuitAssessment.classification]}
              </span>
            </div>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
              {[
                { label: 'Evaporador', spec: model.evaporator },
                { label: 'Condensador', spec: model.condenser },
                { label: 'Tubulação de sucção e descarga', spec: model.internalPiping },
                { label: 'Tubo capilar', spec: model.capillaryTube },
                { label: 'Conexões e uniões entre metais', spec: model.connections },
              ].map((item) => (
                <div key={item.label} className="p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">{item.label}</span>
                    <span className="font-medium text-slate-800">
                      {MATERIAL_LABELS[item.spec.material]}
                    </span>
                  </div>
                  <div className="text-slate-500 flex items-center justify-between gap-2 flex-wrap">
                    <span>Fonte: {RELIABILITY_LABELS[item.spec.reliability]}</span>
                    {item.spec.sourceUrl && (
                      <a
                        href={item.spec.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-700 hover:underline inline-flex items-center gap-1"
                      >
                        <span>Ver evidência</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  {item.spec.notes && (
                    <p className="text-slate-600 pt-0.5">{item.spec.notes}</p>
                  )}
                </div>
              ))}

              <div className="p-3 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">Compressor</span>
                  <span className="font-medium text-slate-800">
                    {COMPRESSOR_LABELS[model.compressorType]}
                  </span>
                </div>
                <div className="text-slate-500">
                  Fonte: {RELIABILITY_LABELS[model.compressorReliability]}
                </div>
                {model.compressorNotes && (
                  <p className="text-slate-600">{model.compressorNotes}</p>
                )}
              </div>

              <div className="p-3 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">Fluido refrigerante</span>
                  <span className="font-mono font-medium text-slate-800">
                    {model.refrigerantFluid || 'Não informado'}
                  </span>
                </div>
                <div className="text-slate-500">
                  Fonte: {RELIABILITY_LABELS[model.refrigerantReliability]}
                </div>
                {model.refrigerantNotes && (
                  <p className="text-slate-600">{model.refrigerantNotes}</p>
                )}
              </div>
            </div>

            {(model.circuitAssessment.repairabilityNotes ||
              model.circuitAssessment.bimetallicUnionNotes ||
              model.circuitAssessment.confirmedFacts ||
              model.circuitAssessment.hypothesesAndUnknowns) && (
              <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/50 space-y-2 text-xs">
                {model.circuitAssessment.repairabilityNotes && (
                  <div>
                    <span className="font-semibold text-slate-900 block">Reparabilidade</span>
                    <p className="text-slate-600">{model.circuitAssessment.repairabilityNotes}</p>
                  </div>
                )}
                {model.circuitAssessment.bimetallicUnionNotes && (
                  <div>
                    <span className="font-semibold text-slate-900 block">
                      Uniões cobre-alumínio / metais distintos
                    </span>
                    <p className="text-slate-600">{model.circuitAssessment.bimetallicUnionNotes}</p>
                  </div>
                )}
                {model.circuitAssessment.confirmedFacts && (
                  <div>
                    <span className="font-semibold text-slate-900 block">
                      Dados registrados (preliminares / confirmados)
                    </span>
                    <p className="text-slate-600">{model.circuitAssessment.confirmedFacts}</p>
                  </div>
                )}
                {model.circuitAssessment.hypothesesAndUnknowns && (
                  <div>
                    <span className="font-semibold text-slate-900 block">
                      Hipóteses e informações desconhecidas
                    </span>
                    <p className="text-slate-600">{model.circuitAssessment.hypothesesAndUnknowns}</p>
                  </div>
                )}
                {model.circuitAssessment.sourcesNote && (
                  <p className="text-slate-500 pt-1 border-t border-slate-200">
                    Fontes: {model.circuitAssessment.sourcesNote}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Informações elétricas */}
          <section className="space-y-2 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Informações elétricas</h3>
              <span className="text-xs text-slate-500">
                {RELIABILITY_LABELS[model.reliability.electrical.reliability]}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-xs text-slate-500 block">Tensão</span>
                <span className="font-medium text-slate-900">
                  {model.voltage === 'outra'
                    ? model.voltageCustom || 'Outra'
                    : VOLTAGE_LABELS[model.voltage]}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Consumo</span>
                <span className="font-mono tabular-nums text-slate-900">
                  {fmtNum(model.monthlyKwh, 'kWh/mês')}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Classificação</span>
                <span className="font-medium text-slate-900">
                  {model.energyRating || 'Não informada'}
                </span>
              </div>
            </div>
          </section>

          {/* Ofertas comerciais */}
          <section className="space-y-2 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Ofertas registradas ({model.offers.length})
              </h3>
              <span className="text-xs text-slate-500">
                {RELIABILITY_LABELS[model.reliability.commercial.reliability]}
              </span>
            </div>

            {model.offers.length === 0 ? (
              <p className="text-xs text-slate-500">Nenhuma oferta comercial registrada.</p>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {model.offers.map((offer) => (
                  <div
                    key={offer.id}
                    className="p-3 flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5">
                      <p className="font-semibold text-slate-900">
                        {offer.store || 'Loja não informada'}
                        <span className="font-normal text-slate-500">
                          {' '}
                          · {AVAILABILITY_LABELS[offer.availability]}
                        </span>
                      </p>
                      <p className="text-slate-500">
                        {offer.checkedAt ? `Consulta: ${offer.checkedAt}` : 'Data não informada'}
                        {offer.productWarranty ? ` · Garantia produto: ${offer.productWarranty}` : ''}
                        {offer.compressorWarranty ? ` · Compressor: ${offer.compressorWarranty}` : ''}
                      </p>
                      {offer.url && (
                        <a
                          href={offer.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-blue-700 hover:underline pt-0.5"
                        >
                          <span>Abrir oferta</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <span className="font-mono font-semibold text-sm tabular-nums text-slate-900 shrink-0">
                      {offer.price !== null ? formatCurrencyBrl(offer.price) : '—'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {model.generalNotes && (
            <section className="space-y-1 pt-4 border-t border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900">Observações gerais</h3>
              <p className="text-xs text-slate-600 whitespace-pre-line">{model.generalNotes}</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
