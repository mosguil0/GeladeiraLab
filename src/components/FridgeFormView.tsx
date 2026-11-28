import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Plus,
  Refrigerator,
  Save,
  Trash2,
} from 'lucide-react';
import { createBlankFridgeModel } from '../data/initialData';
import {
  AVAILABILITY_LABELS,
  CIRCUIT_CLASSIFICATION_LABELS,
  CircuitClassification,
  COMPRESSOR_LABELS,
  ComponentSpec,
  DEFROST_LABELS,
  FRIDGE_TYPE_LABELS,
  FridgeModel,
  MATERIAL_LABELS,
  MaterialType,
  OfferAvailability,
  PurchaseCriteria,
  RELIABILITY_LABELS,
  ReliabilityLevel,
  VOLTAGE_LABELS,
} from '../types/fridge';
import { evaluateFridge } from '../utils/evaluator';
import { isValidHttpUrl } from '../utils/importExport';
import { StatusBadge } from './StatusBadge';

interface FridgeFormViewProps {
  initialModel: FridgeModel | null;
  criteria: PurchaseCriteria;
  onSave: (model: FridgeModel) => void;
  onCancel: () => void;
}

const MATERIAL_OPTIONS: MaterialType[] = [
  'cobre',
  'aco',
  'cobre_aco',
  'aluminio',
  'outro',
  'nao_informado',
];

const RELIABILITY_OPTIONS: ReliabilityLevel[] = [
  'oficial',
  'fabricante',
  'catalogo',
  'vendedor',
  'secundaria',
  'nao_confirmada',
];

const FORM_ANCHORS = [
  { id: 'sec-identificacao', label: 'Identificação' },
  { id: 'sec-capacidade', label: 'Capacidade' },
  { id: 'sec-dimensoes', label: 'Dimensões' },
  { id: 'sec-refrigeracao', label: 'Refrigeração' },
  { id: 'sec-eletrica', label: 'Elétrica' },
  { id: 'sec-comercial', label: 'Comercial' },
  { id: 'sec-fontes', label: 'Fontes' },
];

function numberToInput(val: number | null): string {
  return val === null || !Number.isFinite(val) ? '' : String(val);
}

function parseInputNumber(raw: string): { value: number | null; valid: boolean } {
  const trimmed = raw.trim();
  if (!trimmed) return { value: null, valid: true };
  const normalized = trimmed.replace(',', '.');
  const num = Number(normalized);
  if (!Number.isFinite(num) || num < 0) {
    return { value: null, valid: false };
  }
  return { value: num, valid: true };
}

export function FridgeFormView({
  initialModel,
  criteria,
  onSave,
  onCancel,
}: FridgeFormViewProps) {
  const isEditing = Boolean(initialModel);
  const [form, setForm] = useState<FridgeModel>(() =>
    initialModel ? structuredClone(initialModel) : createBlankFridgeModel()
  );

  // Estados de texto para campos numéricos para permitir digitação fluida e validação clara
  const [numInputs, setNumInputs] = useState(() => ({
    totalLiters: numberToInput(initialModel?.totalLiters ?? null),
    refrigeratorLiters: numberToInput(initialModel?.refrigeratorLiters ?? null),
    freezerLiters: numberToInput(initialModel?.freezerLiters ?? null),
    extraCompartmentsLiters: numberToInput(initialModel?.extraCompartmentsLiters ?? null),
    heightCm: numberToInput(initialModel?.heightCm ?? null),
    widthCm: numberToInput(initialModel?.widthCm ?? null),
    depthCm: numberToInput(initialModel?.depthCm ?? null),
    weightKg: numberToInput(initialModel?.weightKg ?? null),
    monthlyKwh: numberToInput(initialModel?.monthlyKwh ?? null),
  }));

  const [newStoreUrl, setNewStoreUrl] = useState('');
  const [formErrors, setFormErrors] = useState<string[]>([]);

  const liveEvaluation = useMemo(
    () => evaluateFridge(form, criteria),
    [form, criteria]
  );

  const handleNumberChange = (
    field: keyof typeof numInputs,
    raw: string
  ) => {
    setNumInputs((prev) => ({ ...prev, [field]: raw }));
    const parsed = parseInputNumber(raw);
    if (parsed.valid) {
      setForm((prev) => ({ ...prev, [field]: parsed.value }));
    }
  };

  const updateComponent = (
    key: 'evaporator' | 'condenser' | 'internalPiping' | 'capillaryTube' | 'connections',
    patch: Partial<ComponentSpec>
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  };

  const handleAddStoreUrl = () => {
    const trimmed = newStoreUrl.trim();
    if (!trimmed) return;
    if (!isValidHttpUrl(trimmed)) {
      setFormErrors(['Informe uma URL de loja válida começando com http:// ou https://.']);
      return;
    }
    setFormErrors([]);
    setForm((prev) => ({
      ...prev,
      storeUrls: [...prev.storeUrls, trimmed],
    }));
    setNewStoreUrl('');
  };

  const handleRemoveStoreUrl = (index: number) => {
    setForm((prev) => ({
      ...prev,
      storeUrls: prev.storeUrls.filter((_, idx) => idx !== index),
    }));
  };

  const handleAddOffer = () => {
    setForm((prev) => ({
      ...prev,
      offers: [
        ...prev.offers,
        {
          id: `offer_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          price: null,
          store: '',
          url: '',
          checkedAt: new Date().toISOString().slice(0, 10),
          availability: 'disponivel',
          productWarranty: '',
          compressorWarranty: '',
        },
      ],
    }));
  };

  const handleUpdateOffer = (
    offerId: string,
    patch: Partial<FridgeModel['offers'][number]>
  ) => {
    setForm((prev) => ({
      ...prev,
      offers: prev.offers.map((o) => (o.id === offerId ? { ...o, ...patch } : o)),
    }));
  };

  const handleRemoveOffer = (offerId: string) => {
    setForm((prev) => ({
      ...prev,
      offers: prev.offers.filter((o) => o.id !== offerId),
    }));
  };

  const handleImageFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      setFormErrors(['A imagem selecionada ultrapassa 1,5 MB. Prefira uma imagem menor ou informe uma URL.']);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, imageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errors: string[] = [];

    if (!form.manufacturer.trim()) {
      errors.push('O fabricante é obrigatório.');
    }
    if (!form.commercialName.trim() && !form.modelCode.trim()) {
      errors.push('Informe o nome comercial ou o código exato do modelo.');
    }

    const numericLabels: Record<keyof typeof numInputs, string> = {
      totalLiters: 'Capacidade total (L)',
      refrigeratorLiters: 'Capacidade do refrigerador (L)',
      freezerLiters: 'Capacidade do freezer (L)',
      extraCompartmentsLiters: 'Compartimentos extras (L)',
      heightCm: 'Altura (cm)',
      widthCm: 'Largura (cm)',
      depthCm: 'Profundidade (cm)',
      weightKg: 'Peso (kg)',
      monthlyKwh: 'Consumo mensal (kWh)',
    };

    const nextNumericValues: Partial<FridgeModel> = {};
    (Object.keys(numInputs) as Array<keyof typeof numInputs>).forEach((key) => {
      const parsed = parseInputNumber(numInputs[key]);
      if (!parsed.valid) {
        errors.push(`O campo "${numericLabels[key]}" deve ser um número positivo válido.`);
      } else {
        nextNumericValues[key] = parsed.value;
      }
    });

    if (form.officialUrl.trim() && !isValidHttpUrl(form.officialUrl)) {
      errors.push('O link oficial do fabricante deve começar com http:// ou https://.');
    }
    if (
      form.imageUrl.trim() &&
      !form.imageUrl.startsWith('data:image/') &&
      !isValidHttpUrl(form.imageUrl)
    ) {
      errors.push('A URL da imagem deve começar com http:// ou https://.');
    }

    form.storeUrls.forEach((u, idx) => {
      if (!isValidHttpUrl(u)) {
        errors.push(`Link de loja #${idx + 1} inválido.`);
      }
    });

    const urlChecks: Array<[string, string]> = [
      ['Link fonte do evaporador', form.evaporator.sourceUrl],
      ['Link fonte do condensador', form.condenser.sourceUrl],
      ['Link fonte da tubulação de sucção e descarga', form.internalPiping.sourceUrl],
      ['Link fonte do tubo capilar', form.capillaryTube.sourceUrl],
      ['Link fonte das conexões e uniões', form.connections.sourceUrl],
      ['Link fonte das conexões', form.connections.sourceUrl],
      ['Link fonte do compressor', form.compressorSourceUrl],
      ['Link fonte do fluido refrigerante', form.refrigerantSourceUrl],
      ['Link fonte da capacidade', form.reliability.capacity.sourceUrl],
      ['Link fonte das dimensões', form.reliability.dimensions.sourceUrl],
      ['Link fonte elétrica', form.reliability.electrical.sourceUrl],
      ['Link fonte comercial', form.reliability.commercial.sourceUrl],
    ];

    for (const [label, url] of urlChecks) {
      if (url.trim() && !isValidHttpUrl(url)) {
        errors.push(`${label} inválido (use http:// ou https://).`);
      }
    }

    form.offers.forEach((offer, idx) => {
      if (offer.url.trim() && !isValidHttpUrl(offer.url)) {
        errors.push(`Oferta #${idx + 1}: link da oferta inválido.`);
      }
      if (offer.price !== null && (!Number.isFinite(offer.price) || offer.price < 0)) {
        errors.push(`Oferta #${idx + 1}: preço inválido.`);
      }
    });

    if (errors.length > 0) {
      setFormErrors(errors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setFormErrors([]);
    onSave({
      ...form,
      ...nextNumericValues,
      manufacturer: form.manufacturer.trim(),
      commercialName: form.commercialName.trim() || form.modelCode.trim(),
      modelCode: form.modelCode.trim() || form.commercialName.trim(),
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-10">
      {/* Cabeçalho e barra de navegação rápida por âncoras */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 cursor-pointer shrink-0"
            aria-label="Voltar"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {isEditing
                ? `Editar ${form.manufacturer} ${form.commercialName}`
                : 'Cadastrar nova geladeira'}
            </h1>
            <p className="text-sm text-slate-600">
              Preencha em página única usando os atalhos de seção abaixo.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <StatusBadge status={liveEvaluation.status} />
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Save className="h-4 w-4" />
            <span>Salvar modelo</span>
          </button>
        </div>
      </div>

      {/* Barra sticky de atalhos por seção */}
      <div className="sticky top-2 z-20 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
        {FORM_ANCHORS.map((anchor) => (
          <a
            key={anchor.id}
            href={`#${anchor.id}`}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 whitespace-nowrap shrink-0"
          >
            {anchor.label}
          </a>
        ))}
      </div>

      {/* Erros de validação */}
      {formErrors.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 space-y-1.5 text-sm text-red-800"
        >
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>Corrija os seguintes itens antes de salvar:</span>
          </div>
          <ul className="list-disc pl-5 text-xs space-y-0.5">
            {formErrors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 1. Identificação */}
      <section
        id="sec-identificacao"
        className="scroll-mt-20 bg-white border border-slate-200 rounded-xl p-5 space-y-5"
      >
        <div className="pb-3 border-b border-slate-200 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-base font-semibold text-slate-900">1. Identificação</h2>
            <p className="text-xs text-slate-500">
              Dados principais do modelo, referências do fabricante e imagem.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPreliminaryResearch}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, isPreliminaryResearch: e.target.checked }))
              }
              className="rounded border-slate-300 text-slate-900 focus:ring-blue-600"
            />
            <span>Marcar como pesquisa preliminar</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="f-manufacturer" className="block text-xs font-medium text-slate-700 mb-1">
              Fabricante *
            </label>
            <input
              id="f-manufacturer"
              type="text"
              required
              value={form.manufacturer}
              onChange={(e) => setForm((p) => ({ ...p, manufacturer: e.target.value }))}
              placeholder="Ex.: Panasonic, LG, Brastemp"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="f-commercialName" className="block text-xs font-medium text-slate-700 mb-1">
              Nome comercial *
            </label>
            <input
              id="f-commercialName"
              type="text"
              value={form.commercialName}
              onChange={(e) => setForm((p) => ({ ...p, commercialName: e.target.value }))}
              placeholder="Ex.: NR-BB64PV1B"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="f-modelCode" className="block text-xs font-medium text-slate-700 mb-1">
              Código exato do modelo
            </label>
            <input
              id="f-modelCode"
              type="text"
              value={form.modelCode}
              onChange={(e) => setForm((p) => ({ ...p, modelCode: e.target.value }))}
              placeholder="Ex.: NR-BB64PV1XB"
              className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="f-variant" className="block text-xs font-medium text-slate-700 mb-1">
              Variante
            </label>
            <input
              id="f-variant"
              type="text"
              value={form.variant}
              onChange={(e) => setForm((p) => ({ ...p, variant: e.target.value }))}
              placeholder="Ex.: Black Glass, Inox Look"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="f-year" className="block text-xs font-medium text-slate-700 mb-1">
              Ano ou geração
            </label>
            <input
              id="f-year"
              type="text"
              value={form.yearOrGeneration}
              onChange={(e) => setForm((p) => ({ ...p, yearOrGeneration: e.target.value }))}
              placeholder="Ex.: 2025 / Geração 3"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="f-color" className="block text-xs font-medium text-slate-700 mb-1">
              Cor
            </label>
            <input
              id="f-color"
              type="text"
              value={form.color}
              onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
              placeholder="Ex.: Aço escovado, Branco"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
          <div>
            <label htmlFor="f-officialUrl" className="block text-xs font-medium text-slate-700 mb-1">
              Link oficial do fabricante
            </label>
            <input
              id="f-officialUrl"
              type="url"
              value={form.officialUrl}
              onChange={(e) => setForm((p) => ({ ...p, officialUrl: e.target.value }))}
              placeholder="https://..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="f-imageUrl" className="block text-xs font-medium text-slate-700 mb-1">
              Imagem do produto (URL ou arquivo local)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="f-imageUrl"
                type="text"
                value={form.imageUrl}
                onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                placeholder="https://... ou envie um arquivo"
                className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
              />
              <label className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap">
                Enviar imagem
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFile}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Pré-visualização de imagem e Links de lojas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Links de lojas ({form.storeUrls.length})
            </label>
            <div className="flex items-center gap-2">
              <input
                type="url"
                value={newStoreUrl}
                onChange={(e) => setNewStoreUrl(e.target.value)}
                placeholder="https://loja.com.br/produto"
                className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
              />
              <button
                type="button"
                onClick={handleAddStoreUrl}
                className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                Adicionar link
              </button>
            </div>
            {form.storeUrls.length > 0 && (
              <ul className="mt-2 space-y-1">
                {form.storeUrls.map((url, idx) => (
                  <li
                    key={`${url}_${idx}`}
                    className="flex items-center justify-between gap-2 text-xs bg-slate-50 px-2.5 py-1.5 rounded-md border border-slate-200"
                  >
                    <span className="truncate text-slate-700">{url}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveStoreUrl(idx)}
                      className="text-red-600 hover:text-red-800 shrink-0 cursor-pointer"
                      aria-label="Remover link"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
              {form.imageUrl ? (
                <img
                  src={form.imageUrl}
                  alt="Pré-visualização"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain p-1"
                />
              ) : (
                <Refrigerator className="h-6 w-6 text-slate-400" />
              )}
            </div>
            {form.imageUrl && (
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, imageUrl: '' }))}
                className="text-xs text-red-600 hover:underline cursor-pointer"
              >
                Remover imagem
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. Capacidade */}
      <section
        id="sec-capacidade"
        className="scroll-mt-20 bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <div className="pb-3 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">2. Capacidade</h2>
          <p className="text-xs text-slate-500">
            Volumes em litros, arquitetura das portas e sistema de degelo.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="f-totalLiters" className="block text-xs font-medium text-slate-700 mb-1">
              Capacidade total (L)
            </label>
            <input
              id="f-totalLiters"
              type="text"
              inputMode="decimal"
              value={numInputs.totalLiters}
              onChange={(e) => handleNumberChange('totalLiters', e.target.value)}
              placeholder="Ex.: 460"
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="f-fridgeLiters" className="block text-xs font-medium text-slate-700 mb-1">
              Capacidade do refrigerador (L)
            </label>
            <input
              id="f-fridgeLiters"
              type="text"
              inputMode="decimal"
              value={numInputs.refrigeratorLiters}
              onChange={(e) => handleNumberChange('refrigeratorLiters', e.target.value)}
              placeholder="Ex.: 309"
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="f-freezerLiters" className="block text-xs font-medium text-slate-700 mb-1">
              Capacidade do freezer (L)
            </label>
            <input
              id="f-freezerLiters"
              type="text"
              inputMode="decimal"
              value={numInputs.freezerLiters}
              onChange={(e) => handleNumberChange('freezerLiters', e.target.value)}
              placeholder="Ex.: 151"
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="f-extrasLiters" className="block text-xs font-medium text-slate-700 mb-1">
              Compartimentos extras (L)
            </label>
            <input
              id="f-extrasLiters"
              type="text"
              inputMode="decimal"
              value={numInputs.extraCompartmentsLiters}
              onChange={(e) => handleNumberChange('extraCompartmentsLiters', e.target.value)}
              placeholder="Opcional"
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="f-fridgeType" className="block text-xs font-medium text-slate-700 mb-1">
              Tipo
            </label>
            <select
              id="f-fridgeType"
              value={form.fridgeType}
              onChange={(e) =>
                setForm((p) => ({ ...p, fridgeType: e.target.value as FridgeModel['fridgeType'] }))
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
            >
              {Object.entries(FRIDGE_TYPE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="f-defrost" className="block text-xs font-medium text-slate-700 mb-1">
              Sistema de degelo
            </label>
            <select
              id="f-defrost"
              value={form.defrostSystem}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  defrostSystem: e.target.value as FridgeModel['defrostSystem'],
                }))
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
            >
              {Object.entries(DEFROST_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* 3. Dimensões */}
      <section
        id="sec-dimensoes"
        className="scroll-mt-20 bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <div className="pb-3 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">3. Dimensões</h2>
          <p className="text-xs text-slate-500">
            Medidas externas em centímetros e peso líquido em quilogramas.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="f-height" className="block text-xs font-medium text-slate-700 mb-1">
              Altura (cm)
            </label>
            <input
              id="f-height"
              type="text"
              inputMode="decimal"
              value={numInputs.heightCm}
              onChange={(e) => handleNumberChange('heightCm', e.target.value)}
              placeholder="Ex.: 185,3"
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="f-width" className="block text-xs font-medium text-slate-700 mb-1">
              Largura (cm)
            </label>
            <input
              id="f-width"
              type="text"
              inputMode="decimal"
              value={numInputs.widthCm}
              onChange={(e) => handleNumberChange('widthCm', e.target.value)}
              placeholder="Ex.: 70"
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="f-depth" className="block text-xs font-medium text-slate-700 mb-1">
              Profundidade (cm)
            </label>
            <input
              id="f-depth"
              type="text"
              inputMode="decimal"
              value={numInputs.depthCm}
              onChange={(e) => handleNumberChange('depthCm', e.target.value)}
              placeholder="Ex.: 75"
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="f-weight" className="block text-xs font-medium text-slate-700 mb-1">
              Peso (kg)
            </label>
            <input
              id="f-weight"
              type="text"
              inputMode="decimal"
              value={numInputs.weightKg}
              onChange={(e) => handleNumberChange('weightKg', e.target.value)}
              placeholder="Ex.: 78"
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </section>

      {/* 4. Sistema de refrigeração */}
      <section
        id="sec-refrigeracao"
        className="scroll-mt-20 bg-white border border-slate-200 rounded-xl p-5 space-y-5"
      >
        <div className="pb-3 border-b border-slate-200 space-y-1">
          <h2 className="text-base font-semibold text-slate-900">
            4. Sistema de refrigeração
          </h2>
          <p className="text-xs text-slate-600">
            Cada componente é registrado e avaliado de forma independente. Conexões de cobre não implicam circuito interno de cobre.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {(
            [
              ['evaporator', 'Material do evaporador'],
              ['condenser', 'Material do condensador'],
              ['internalPiping', 'Tubulação de sucção e descarga'],
              ['capillaryTube', 'Tubo capilar'],
              ['connections', 'Conexões e uniões entre metais'],
            ] as const
          ).map(([compKey, title]) => {
            const spec = form[compKey];
            return (
              <div
                key={compKey}
                className="border border-slate-200 rounded-lg p-4 space-y-3 bg-slate-50/40"
              >
                <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Material
                    </label>
                    <select
                      value={spec.material}
                      onChange={(e) =>
                        updateComponent(compKey, {
                          material: e.target.value as MaterialType,
                        })
                      }
                      className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                    >
                      {MATERIAL_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {MATERIAL_LABELS[opt]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Confiabilidade da fonte
                    </label>
                    <select
                      value={spec.reliability}
                      onChange={(e) =>
                        updateComponent(compKey, {
                          reliability: e.target.value as ReliabilityLevel,
                        })
                      }
                      className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                    >
                      {RELIABILITY_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {RELIABILITY_LABELS[opt]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Link de comprovação (opcional)
                  </label>
                  <input
                    type="url"
                    value={spec.sourceUrl}
                    onChange={(e) => updateComponent(compKey, { sourceUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Observação detalhada
                  </label>
                  <textarea
                    rows={2}
                    value={spec.notes}
                    onChange={(e) => updateComponent(compKey, { notes: e.target.value })}
                    placeholder="Detalhes observados em catálogo de peças, vista explodida ou manual..."
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Tipo de compressor e Fluido refrigerante */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
          <div className="border border-slate-200 rounded-lg p-4 space-y-3 bg-slate-50/40">
            <h3 className="text-sm font-semibold text-slate-900">Tipo de compressor</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tecnologia
                </label>
                <select
                  value={form.compressorType}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      compressorType: e.target.value as FridgeModel['compressorType'],
                    }))
                  }
                  className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                >
                  {Object.entries(COMPRESSOR_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Confiabilidade
                </label>
                <select
                  value={form.compressorReliability}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      compressorReliability: e.target.value as ReliabilityLevel,
                    }))
                  }
                  className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                >
                  {RELIABILITY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {RELIABILITY_LABELS[opt]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <input
              type="url"
              value={form.compressorSourceUrl}
              onChange={(e) => setForm((p) => ({ ...p, compressorSourceUrl: e.target.value }))}
              placeholder="Link de comprovação (opcional)"
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
            />
            <textarea
              rows={2}
              value={form.compressorNotes}
              onChange={(e) => setForm((p) => ({ ...p, compressorNotes: e.target.value }))}
              placeholder="Observações sobre modelo/fabricante do compressor..."
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="border border-slate-200 rounded-lg p-4 space-y-3 bg-slate-50/40">
            <h3 className="text-sm font-semibold text-slate-900">Fluido refrigerante</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Gás / Fluido
                </label>
                <input
                  type="text"
                  value={form.refrigerantFluid}
                  onChange={(e) => setForm((p) => ({ ...p, refrigerantFluid: e.target.value }))}
                  placeholder="Ex.: R600a, R134a"
                  className="w-full px-2.5 py-2 text-sm font-mono rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Confiabilidade
                </label>
                <select
                  value={form.refrigerantReliability}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      refrigerantReliability: e.target.value as ReliabilityLevel,
                    }))
                  }
                  className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                >
                  {RELIABILITY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {RELIABILITY_LABELS[opt]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <input
              type="url"
              value={form.refrigerantSourceUrl}
              onChange={(e) => setForm((p) => ({ ...p, refrigerantSourceUrl: e.target.value }))}
              placeholder="Link de comprovação (opcional)"
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
            />
            <textarea
              rows={2}
              value={form.refrigerantNotes}
              onChange={(e) => setForm((p) => ({ ...p, refrigerantNotes: e.target.value }))}
              placeholder="Observações sobre o fluido refrigerante e carga em gramas..."
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        {/* Avaliação técnica da construção e reparabilidade do circuito */}
        <div className="border border-slate-200 rounded-lg p-4 space-y-3 bg-slate-50/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Classificação técnica e reparabilidade do circuito
              </h3>
              <p className="text-xs text-slate-500">
                Separe fatos confirmados de hipóteses e avalie uniões bimetálicas e facilidade de reparo.
              </p>
            </div>
            <select
              value={form.circuitAssessment.classification}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  circuitAssessment: {
                    ...p.circuitAssessment,
                    classification: e.target.value as CircuitClassification,
                  },
                }))
              }
              aria-label="Classificação da construção do circuito"
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
            >
              {Object.entries(CIRCUIT_CLASSIFICATION_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Reparabilidade (vazamentos, troca e peças)
              </label>
              <textarea
                rows={2}
                value={form.circuitAssessment.repairabilityNotes}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    circuitAssessment: {
                      ...p.circuitAssessment,
                      repairabilityNotes: e.target.value,
                    },
                  }))
                }
                placeholder="Facilidade de localizar vazamentos, substituir componentes e achar peças..."
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Uniões cobre-alumínio / corrosão galvânica
              </label>
              <textarea
                rows={2}
                value={form.circuitAssessment.bimetallicUnionNotes}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    circuitAssessment: {
                      ...p.circuitAssessment,
                      bimetallicUnionNotes: e.target.value,
                    },
                  }))
                }
                placeholder="Método de união entre metais distintos e risco galvânico..."
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Informações registradas / confirmadas
              </label>
              <textarea
                rows={2}
                value={form.circuitAssessment.confirmedFacts}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    circuitAssessment: {
                      ...p.circuitAssessment,
                      confirmedFacts: e.target.value,
                    },
                  }))
                }
                placeholder="Fatos comprovados em manual, catálogo de peças ou inspeção..."
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Hipóteses e informações desconhecidas
              </label>
              <textarea
                rows={2}
                value={form.circuitAssessment.hypothesesAndUnknowns}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    circuitAssessment: {
                      ...p.circuitAssessment,
                      hypothesesAndUnknowns: e.target.value,
                    },
                  }))
                }
                placeholder="Pontos sem confirmação oficial que exigem verificação..."
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Fontes da avaliação do circuito
            </label>
            <input
              type="text"
              value={form.circuitAssessment.sourcesNote}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  circuitAssessment: {
                    ...p.circuitAssessment,
                    sourcesNote: e.target.value,
                  },
                }))
              }
              placeholder="Referências usadas nesta avaliação técnica..."
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </section>

      {/* 5. Informações elétricas */}
      <section
        id="sec-eletrica"
        className="scroll-mt-20 bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <div className="pb-3 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">5. Informações elétricas</h2>
          <p className="text-xs text-slate-500">
            Tensão disponível para o código exato, consumo mensal e selo energético.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="f-voltage" className="block text-xs font-medium text-slate-700 mb-1">
              Tensão
            </label>
            <select
              id="f-voltage"
              value={form.voltage}
              onChange={(e) =>
                setForm((p) => ({ ...p, voltage: e.target.value as FridgeModel['voltage'] }))
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
            >
              {Object.entries(VOLTAGE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {form.voltage === 'outra' && (
            <div>
              <label htmlFor="f-voltageCustom" className="block text-xs font-medium text-slate-700 mb-1">
                Especificar tensão
              </label>
              <input
                id="f-voltageCustom"
                type="text"
                value={form.voltageCustom}
                onChange={(e) => setForm((p) => ({ ...p, voltageCustom: e.target.value }))}
                placeholder="Ex.: 110V"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>
          )}

          <div>
            <label htmlFor="f-kwh" className="block text-xs font-medium text-slate-700 mb-1">
              Consumo mensal (kWh)
            </label>
            <input
              id="f-kwh"
              type="text"
              inputMode="decimal"
              value={numInputs.monthlyKwh}
              onChange={(e) => handleNumberChange('monthlyKwh', e.target.value)}
              placeholder="Ex.: 39,5"
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="f-energyRating" className="block text-xs font-medium text-slate-700 mb-1">
              Classificação energética
            </label>
            <input
              id="f-energyRating"
              type="text"
              value={form.energyRating}
              onChange={(e) => setForm((p) => ({ ...p, energyRating: e.target.value }))}
              placeholder="Ex.: A+++, A++, A"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="f-compressorSync" className="block text-xs font-medium text-slate-700 mb-1">
              Tipo de compressor
            </label>
            <select
              id="f-compressorSync"
              value={form.compressorType}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  compressorType: e.target.value as FridgeModel['compressorType'],
                }))
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
            >
              {Object.entries(COMPRESSOR_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* 6. Informações comerciais */}
      <section
        id="sec-comercial"
        className="scroll-mt-20 bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <div className="pb-3 border-b border-slate-200 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              6. Informações comerciais ({form.offers.length})
            </h2>
            <p className="text-xs text-slate-500">
              Registre uma ou mais ofertas pesquisadas para este mesmo modelo.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddOffer}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Adicionar oferta</span>
          </button>
        </div>

        {form.offers.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg">
            Nenhuma oferta registrada. Clique em "Adicionar oferta" para informar preço, loja e garantia.
          </div>
        ) : (
          <div className="space-y-4">
            {form.offers.map((offer, idx) => (
              <div
                key={offer.id}
                className="border border-slate-200 rounded-lg p-4 space-y-3 bg-slate-50/40"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Oferta #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveOffer(offer.id)}
                    className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-800 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remover</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Preço (R$)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={offer.price ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value;
                        handleUpdateOffer(offer.id, {
                          price: raw === '' ? null : Number(raw),
                        });
                      }}
                      placeholder="Ex.: 3299"
                      className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Loja
                    </label>
                    <input
                      type="text"
                      value={offer.store}
                      onChange={(e) => handleUpdateOffer(offer.id, { store: e.target.value })}
                      placeholder="Ex.: Loja Oficial, Amazon"
                      className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Data da consulta
                    </label>
                    <input
                      type="date"
                      value={offer.checkedAt}
                      onChange={(e) => handleUpdateOffer(offer.id, { checkedAt: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-sm font-mono rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Disponibilidade
                    </label>
                    <select
                      value={offer.availability}
                      onChange={(e) =>
                        handleUpdateOffer(offer.id, {
                          availability: e.target.value as OfferAvailability,
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                    >
                      {Object.entries(AVAILABILITY_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Link direto da oferta
                    </label>
                    <input
                      type="url"
                      value={offer.url}
                      onChange={(e) => handleUpdateOffer(offer.id, { url: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Garantia do produto
                    </label>
                    <input
                      type="text"
                      value={offer.productWarranty}
                      onChange={(e) =>
                        handleUpdateOffer(offer.id, { productWarranty: e.target.value })
                      }
                      placeholder="Ex.: 12 meses"
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Garantia do compressor
                    </label>
                    <input
                      type="text"
                      value={offer.compressorWarranty}
                      onChange={(e) =>
                        handleUpdateOffer(offer.id, { compressorWarranty: e.target.value })
                      }
                      placeholder="Ex.: 10 anos"
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 7. Fontes e confiabilidade */}
      <section
        id="sec-fontes"
        className="scroll-mt-20 bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <div className="pb-3 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            7. Fontes e confiabilidade por bloco
          </h2>
          <p className="text-xs text-slate-500">
            Para aprovação automática, os blocos críticos exigem documentação oficial, fabricante/assistência, catálogo de peças ou fonte secundária.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(
            [
              ['capacity', 'Capacidade (litros / freezer)'],
              ['dimensions', 'Dimensões (altura / largura / profundidade)'],
              ['electrical', 'Informações elétricas (tensão / consumo)'],
              ['commercial', 'Informações comerciais (ofertas / preço)'],
            ] as const
          ).map(([secKey, label]) => {
            const sec = form.reliability[secKey];
            return (
              <div
                key={secKey}
                className="border border-slate-200 rounded-lg p-3.5 space-y-2.5 bg-slate-50/40"
              >
                <label className="block text-xs font-semibold text-slate-900">
                  {label}
                </label>
                <select
                  value={sec.reliability}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      reliability: {
                        ...p.reliability,
                        [secKey]: {
                          ...p.reliability[secKey],
                          reliability: e.target.value as ReliabilityLevel,
                        },
                      },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                >
                  {RELIABILITY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {RELIABILITY_LABELS[opt]}
                    </option>
                  ))}
                </select>
                <input
                  type="url"
                  value={sec.sourceUrl}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      reliability: {
                        ...p.reliability,
                        [secKey]: { ...p.reliability[secKey], sourceUrl: e.target.value },
                      },
                    }))
                  }
                  placeholder="Link da fonte / manual / ficha técnica"
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                />
                <input
                  type="text"
                  value={sec.notes}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      reliability: {
                        ...p.reliability,
                        [secKey]: { ...p.reliability[secKey], notes: e.target.value },
                      },
                    }))
                  }
                  placeholder="Observação da fonte..."
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                />
              </div>
            );
          })}
        </div>

        <div>
          <label htmlFor="f-generalNotes" className="block text-xs font-medium text-slate-700 mb-1">
            Observações gerais da pesquisa
          </label>
          <textarea
            id="f-generalNotes"
            rows={3}
            value={form.generalNotes}
            onChange={(e) => setForm((p) => ({ ...p, generalNotes: e.target.value }))}
            placeholder="Anotações sobre atendimento, histórico de defeitos, observações de instalação..."
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
          />
        </div>
      </section>

      {/* Rodapé do formulário com resumo ao vivo */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-600">Classificação prévia:</span>
            <StatusBadge status={liveEvaluation.status} compact />
          </div>
          <p className="text-xs text-slate-500">
            {liveEvaluation.eliminationReasons[0] ||
              liveEvaluation.pendingReasons[0] ||
              'Todos os critérios obrigatórios ativos foram atendidos.'}
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>Salvar modelo</span>
          </button>
        </div>
      </div>
    </form>
  );
}
