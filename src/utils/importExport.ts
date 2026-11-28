import {
  createBlankFridgeModel,
  DEFAULT_CRITERIA,
} from '../data/initialData';
import {
  AppPersistedState,
  CircuitClassification,
  CompressorType,
  DefrostSystem,
  FridgeModel,
  FridgeType,
  MaterialType,
  PurchaseCriteria,
  ReliabilityLevel,
  VoltageType,
} from '../types/fridge';

export interface ImportValidationResult<T> {
  ok: boolean;
  data?: T;
  errors: string[];
  warnings: string[];
}

const VALID_MATERIALS: MaterialType[] = [
  'cobre',
  'aco',
  'cobre_aco',
  'aluminio',
  'outro',
  'nao_informado',
];

function normalizeMaterialValue(raw: unknown, notes = ''): MaterialType {
  if (typeof raw !== 'string') return 'nao_informado';
  const v = raw.trim().toLowerCase();
  if (VALID_MATERIALS.includes(v as MaterialType)) {
    return v as MaterialType;
  }
  if (v === 'combinacao') {
    const n = notes.toLowerCase();
    const hasCopper = n.includes('cobre');
    const hasSteel = n.includes('aço') || n.includes('aco');
    const hasAluminum = n.includes('alumínio') || n.includes('aluminio');
    return hasCopper && hasSteel && !hasAluminum ? 'cobre_aco' : 'outro';
  }
  return 'nao_informado';
}

const VALID_RELIABILITIES: ReliabilityLevel[] = [
  'oficial',
  'fabricante',
  'catalogo',
  'vendedor',
  'secundaria',
  'nao_confirmada',
];

const VALID_FRIDGE_TYPES: FridgeType[] = [
  'duplex',
  'inverse',
  'side_by_side',
  'french_door',
  'uma_porta',
  'outro',
  'nao_informado',
];

const VALID_DEFROST: DefrostSystem[] = [
  'frost_free',
  'cycle_defrost',
  'manual',
  'outro',
  'nao_informado',
];

const VALID_VOLTAGES: VoltageType[] = [
  '127V',
  '220V',
  'bivolt',
  'outra',
  'nao_informado',
];

const VALID_COMPRESSORS: CompressorType[] = [
  'inverter',
  'convencional',
  'outro',
  'nao_informado',
];

export function isValidHttpUrl(url: string): boolean {
  if (!url.trim()) return true;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function normalizeNumber(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number') {
    return Number.isFinite(val) && val >= 0 ? val : null;
  }
  if (typeof val === 'string') {
    const cleaned = val.trim().replace(',', '.');
    if (!cleaned) return null;
    const n = Number(cleaned);
    return Number.isFinite(n) && n >= 0 ? n : null;
  }
  return null;
}

function normalizeModel(raw: unknown, index: number): { model?: FridgeModel; errors: string[] } {
  const errors: string[] = [];
  if (!raw || typeof raw !== 'object') {
    return { errors: [`Item ${index + 1}: formato de objeto inválido.`] };
  }

  const obj = raw as Record<string, unknown>;
  const blank = createBlankFridgeModel();

  const manufacturer = typeof obj.manufacturer === 'string' ? obj.manufacturer.trim() : '';
  const commercialName = typeof obj.commercialName === 'string' ? obj.commercialName.trim() : '';
  const modelCode = typeof obj.modelCode === 'string' ? obj.modelCode.trim() : '';

  if (!manufacturer) {
    errors.push(`Item ${index + 1}: campo "manufacturer" (fabricante) é obrigatório.`);
  }
  if (!commercialName && !modelCode) {
    errors.push(`Item ${index + 1}: informe "commercialName" ou "modelCode".`);
  }

  const numericChecks: Array<[string, unknown, number | null]> = [
    ['totalLiters', obj.totalLiters, normalizeNumber(obj.totalLiters)],
    ['refrigeratorLiters', obj.refrigeratorLiters, normalizeNumber(obj.refrigeratorLiters)],
    ['freezerLiters', obj.freezerLiters, normalizeNumber(obj.freezerLiters)],
    ['extraCompartmentsLiters', obj.extraCompartmentsLiters, normalizeNumber(obj.extraCompartmentsLiters)],
    ['heightCm', obj.heightCm, normalizeNumber(obj.heightCm)],
    ['widthCm', obj.widthCm, normalizeNumber(obj.widthCm)],
    ['depthCm', obj.depthCm, normalizeNumber(obj.depthCm)],
    ['weightKg', obj.weightKg, normalizeNumber(obj.weightKg)],
    ['monthlyKwh', obj.monthlyKwh, normalizeNumber(obj.monthlyKwh)],
  ];

  for (const [field, rawVal, parsedVal] of numericChecks) {
    if (rawVal !== null && rawVal !== undefined && rawVal !== '' && parsedVal === null) {
      errors.push(`Item ${index + 1}: campo numérico "${field}" inválido.`);
    }
  }

  const officialUrl = typeof obj.officialUrl === 'string' ? obj.officialUrl.trim() : '';
  if (officialUrl && !isValidHttpUrl(officialUrl)) {
    errors.push(`Item ${index + 1}: URL oficial inválida.`);
  }

  const imageUrl = typeof obj.imageUrl === 'string' ? obj.imageUrl.trim() : '';
  if (
    imageUrl &&
    !imageUrl.startsWith('data:image/') &&
    !isValidHttpUrl(imageUrl)
  ) {
    errors.push(`Item ${index + 1}: URL da imagem inválida.`);
  }

  if (errors.length > 0) {
    return { errors };
  }

  const pickComp = (rawComp: unknown) => {
    const c = (rawComp && typeof rawComp === 'object' ? rawComp : {}) as Record<string, unknown>;
    const notes = typeof c.notes === 'string' ? c.notes : '';
    return {
      material: normalizeMaterialValue(c.material, notes),
      notes,
      reliability: VALID_RELIABILITIES.includes(c.reliability as ReliabilityLevel)
        ? (c.reliability as ReliabilityLevel)
        : 'nao_confirmada',
      sourceUrl:
        typeof c.sourceUrl === 'string' && isValidHttpUrl(c.sourceUrl)
          ? c.sourceUrl.trim()
          : '',
    };
  };

  const rawRel = (
    obj.reliability && typeof obj.reliability === 'object' ? obj.reliability : {}
  ) as Record<string, unknown>;

  const pickSectionRel = (rawSec: unknown) => {
    const s = (rawSec && typeof rawSec === 'object' ? rawSec : {}) as Record<string, unknown>;
    return {
      reliability: VALID_RELIABILITIES.includes(s.reliability as ReliabilityLevel)
        ? (s.reliability as ReliabilityLevel)
        : 'nao_confirmada',
      sourceUrl:
        typeof s.sourceUrl === 'string' && isValidHttpUrl(s.sourceUrl)
          ? s.sourceUrl.trim()
          : '',
      notes: typeof s.notes === 'string' ? s.notes : '',
    };
  };

  const offers = Array.isArray(obj.offers)
    ? obj.offers
        .filter((o) => o && typeof o === 'object')
        .map((o, i) => {
          const item = o as Record<string, unknown>;
          return {
            id: typeof item.id === 'string' && item.id ? item.id : `offer_${Date.now()}_${i}`,
            price: normalizeNumber(item.price),
            store: typeof item.store === 'string' ? item.store : '',
            url: typeof item.url === 'string' && isValidHttpUrl(item.url) ? item.url.trim() : '',
            checkedAt: typeof item.checkedAt === 'string' ? item.checkedAt : '',
            availability: (
              ['disponivel', 'sob_encomenda', 'indisponivel', 'nao_informada'].includes(
                String(item.availability)
              )
                ? item.availability
                : 'nao_informada'
            ) as FridgeModel['offers'][number]['availability'],
            productWarranty: typeof item.productWarranty === 'string' ? item.productWarranty : '',
            compressorWarranty:
              typeof item.compressorWarranty === 'string' ? item.compressorWarranty : '',
          };
        })
    : [];

  const model: FridgeModel = {
    ...blank,
    id: typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : blank.id,
    favorite: Boolean(obj.favorite),
    isPreliminaryResearch: Boolean(obj.isPreliminaryResearch),
    generalNotes: typeof obj.generalNotes === 'string' ? obj.generalNotes : '',
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : blank.createdAt,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : blank.updatedAt,
    manufacturer,
    commercialName: commercialName || modelCode,
    modelCode: modelCode || commercialName,
    variant: typeof obj.variant === 'string' ? obj.variant : '',
    yearOrGeneration: typeof obj.yearOrGeneration === 'string' ? obj.yearOrGeneration : '',
    color: typeof obj.color === 'string' ? obj.color : '',
    officialUrl,
    storeUrls: Array.isArray(obj.storeUrls)
      ? obj.storeUrls.filter((u): u is string => typeof u === 'string' && isValidHttpUrl(u))
      : [],
    imageUrl,
    totalLiters: normalizeNumber(obj.totalLiters),
    refrigeratorLiters: normalizeNumber(obj.refrigeratorLiters),
    freezerLiters: normalizeNumber(obj.freezerLiters),
    extraCompartmentsLiters: normalizeNumber(obj.extraCompartmentsLiters),
    fridgeType: VALID_FRIDGE_TYPES.includes(obj.fridgeType as FridgeType)
      ? (obj.fridgeType as FridgeType)
      : 'nao_informado',
    defrostSystem: VALID_DEFROST.includes(obj.defrostSystem as DefrostSystem)
      ? (obj.defrostSystem as DefrostSystem)
      : 'nao_informado',
    heightCm: normalizeNumber(obj.heightCm),
    widthCm: normalizeNumber(obj.widthCm),
    depthCm: normalizeNumber(obj.depthCm),
    weightKg: normalizeNumber(obj.weightKg),
    evaporator: pickComp(obj.evaporator),
    condenser: pickComp(obj.condenser),
    internalPiping: pickComp(obj.internalPiping),
    capillaryTube: pickComp(obj.capillaryTube),
    connections: pickComp(obj.connections),
    circuitAssessment: (() => {
      const ca = (
        obj.circuitAssessment && typeof obj.circuitAssessment === 'object'
          ? obj.circuitAssessment
          : {}
      ) as Record<string, unknown>;
      const validClassifications: CircuitClassification[] = [
        'preferencial',
        'aceitavel_com_ressalvas',
        'desfavoravel',
        'nao_avaliado',
      ];
      return {
        classification: validClassifications.includes(
          ca.classification as CircuitClassification
        )
          ? (ca.classification as CircuitClassification)
          : 'nao_avaliado',
        repairabilityNotes:
          typeof ca.repairabilityNotes === 'string' ? ca.repairabilityNotes : '',
        bimetallicUnionNotes:
          typeof ca.bimetallicUnionNotes === 'string' ? ca.bimetallicUnionNotes : '',
        confirmedFacts: typeof ca.confirmedFacts === 'string' ? ca.confirmedFacts : '',
        hypothesesAndUnknowns:
          typeof ca.hypothesesAndUnknowns === 'string' ? ca.hypothesesAndUnknowns : '',
        sourcesNote: typeof ca.sourcesNote === 'string' ? ca.sourcesNote : '',
      };
    })(),
    compressorType: VALID_COMPRESSORS.includes(obj.compressorType as CompressorType)
      ? (obj.compressorType as CompressorType)
      : 'nao_informado',
    compressorNotes: typeof obj.compressorNotes === 'string' ? obj.compressorNotes : '',
    compressorReliability: VALID_RELIABILITIES.includes(
      obj.compressorReliability as ReliabilityLevel
    )
      ? (obj.compressorReliability as ReliabilityLevel)
      : 'nao_confirmada',
    compressorSourceUrl:
      typeof obj.compressorSourceUrl === 'string' && isValidHttpUrl(obj.compressorSourceUrl)
        ? obj.compressorSourceUrl.trim()
        : '',
    refrigerantFluid: typeof obj.refrigerantFluid === 'string' ? obj.refrigerantFluid : '',
    refrigerantNotes: typeof obj.refrigerantNotes === 'string' ? obj.refrigerantNotes : '',
    refrigerantReliability: VALID_RELIABILITIES.includes(
      obj.refrigerantReliability as ReliabilityLevel
    )
      ? (obj.refrigerantReliability as ReliabilityLevel)
      : 'nao_confirmada',
    refrigerantSourceUrl:
      typeof obj.refrigerantSourceUrl === 'string' && isValidHttpUrl(obj.refrigerantSourceUrl)
        ? obj.refrigerantSourceUrl.trim()
        : '',
    voltage: VALID_VOLTAGES.includes(obj.voltage as VoltageType)
      ? (obj.voltage as VoltageType)
      : 'nao_informado',
    voltageCustom: typeof obj.voltageCustom === 'string' ? obj.voltageCustom : '',
    monthlyKwh: normalizeNumber(obj.monthlyKwh),
    energyRating: typeof obj.energyRating === 'string' ? obj.energyRating : '',
    electricalNotes: typeof obj.electricalNotes === 'string' ? obj.electricalNotes : '',
    offers,
    reliability: {
      capacity: pickSectionRel(rawRel.capacity),
      dimensions: pickSectionRel(rawRel.dimensions),
      electrical: pickSectionRel(rawRel.electrical),
      commercial: pickSectionRel(rawRel.commercial),
    },
  };

  return { model, errors: [] };
}

export function exportStateAsJson(state: AppPersistedState): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'GeladeiraLab',
      version: state.version,
      models: state.models,
      criteria: state.criteria,
    },
    null,
    2
  );
}

export function parseAndValidateJsonImport(
  rawText: string
): ImportValidationResult<{ models: FridgeModel[]; criteria?: PurchaseCriteria }> {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!rawText.trim()) {
    return { ok: false, errors: ['O arquivo JSON está vazio.'], warnings: [] };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    return {
      ok: false,
      errors: [
        `JSON inválido: ${err instanceof Error ? err.message : 'erro de sintaxe.'}`,
      ],
      warnings: [],
    };
  }

  let rawModels: unknown[] = [];
  let criteria: PurchaseCriteria | undefined;

  if (Array.isArray(parsed)) {
    rawModels = parsed;
    warnings.push('O arquivo contém apenas a lista de modelos; os critérios atuais serão mantidos.');
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (!Array.isArray(obj.models)) {
      return {
        ok: false,
        errors: ['Estrutura JSON inválida: a propriedade "models" deve ser uma lista.'],
        warnings: [],
      };
    }
    rawModels = obj.models;
    if (obj.criteria && typeof obj.criteria === 'object') {
      criteria = {
        ...structuredClone(DEFAULT_CRITERIA),
        ...(obj.criteria as Partial<PurchaseCriteria>),
      };
    }
  } else {
    return {
      ok: false,
      errors: ['Estrutura JSON não reconhecida.'],
      warnings: [],
    };
  }

  if (rawModels.length === 0) {
    return {
      ok: false,
      errors: ['O arquivo JSON não possui modelos cadastrados para importar.'],
      warnings: [],
    };
  }

  const validModels: FridgeModel[] = [];
  rawModels.forEach((item, index) => {
    const res = normalizeModel(item, index);
    if (res.errors.length > 0) {
      errors.push(...res.errors);
    } else if (res.model) {
      validModels.push(res.model);
    }
  });

  if (errors.length > 0) {
    return { ok: false, errors, warnings };
  }

  return {
    ok: true,
    data: { models: validModels, criteria },
    errors: [],
    warnings,
  };
}

const CSV_HEADERS = [
  'id',
  'fabricante',
  'nome_comercial',
  'codigo_modelo',
  'variante',
  'ano_geracao',
  'cor',
  'favorito',
  'pesquisa_preliminar',
  'capacidade_total_l',
  'capacidade_refrigerador_l',
  'capacidade_freezer_l',
  'capacidade_extras_l',
  'tipo',
  'sistema_degelo',
  'altura_cm',
  'largura_cm',
  'profundidade_cm',
  'peso_kg',
  'evaporador_material',
  'evaporador_confiabilidade',
  'evaporador_obs',
  'condensador_material',
  'condensador_confiabilidade',
  'condensador_obs',
  'tubulacoes_material',
  'tubulacoes_confiabilidade',
  'tubulacoes_obs',
  'conexoes_material',
  'conexoes_confiabilidade',
  'conexoes_obs',
  'compressor_tipo',
  'fluido_refrigerante',
  'tensao',
  'consumo_kwh_mes',
  'classificacao_energetica',
  'preco_brl',
  'loja',
  'link_oferta',
  'data_consulta',
  'link_fabricante',
  'imagem_url',
  'confiabilidade_capacidade',
  'confiabilidade_dimensoes',
  'confiabilidade_eletrica',
  'confiabilidade_comercial',
  'observacoes_gerais',
] as const;

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes(';')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportModelsAsCsv(models: FridgeModel[]): string {
  const rows: string[] = [CSV_HEADERS.join(',')];

  for (const m of models) {
    const primaryOffer = m.offers[0];
    const row = [
      m.id,
      m.manufacturer,
      m.commercialName,
      m.modelCode,
      m.variant,
      m.yearOrGeneration,
      m.color,
      m.favorite ? 'sim' : 'nao',
      m.isPreliminaryResearch ? 'sim' : 'nao',
      m.totalLiters,
      m.refrigeratorLiters,
      m.freezerLiters,
      m.extraCompartmentsLiters,
      m.fridgeType,
      m.defrostSystem,
      m.heightCm,
      m.widthCm,
      m.depthCm,
      m.weightKg,
      m.evaporator.material,
      m.evaporator.reliability,
      m.evaporator.notes,
      m.condenser.material,
      m.condenser.reliability,
      m.condenser.notes,
      m.internalPiping.material,
      m.internalPiping.reliability,
      m.internalPiping.notes,
      m.connections.material,
      m.connections.reliability,
      m.connections.notes,
      m.compressorType,
      m.refrigerantFluid,
      m.voltage,
      m.monthlyKwh,
      m.energyRating,
      primaryOffer?.price ?? '',
      primaryOffer?.store ?? '',
      primaryOffer?.url ?? '',
      primaryOffer?.checkedAt ?? '',
      m.officialUrl,
      m.imageUrl,
      m.reliability.capacity.reliability,
      m.reliability.dimensions.reliability,
      m.reliability.electrical.reliability,
      m.reliability.commercial.reliability,
      m.generalNotes,
    ].map(escapeCsvCell);

    rows.push(row.join(','));
  }

  return '\uFEFF' + rows.join('\n');
}

function parseCsvLines(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  const clean = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          currentCell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        currentCell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === delimiter) {
        currentRow.push(currentCell.trim());
        currentCell = '';
      } else if (ch === '\n') {
        currentRow.push(currentCell.trim());
        if (currentRow.some((cell) => cell !== '')) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentCell = '';
      } else {
        currentCell += ch;
      }
    }
  }

  currentRow.push(currentCell.trim());
  if (currentRow.some((cell) => cell !== '')) {
    rows.push(currentRow);
  }

  return rows;
}

function detectCsvDelimiter(firstLine: string): string {
  const commas = (firstLine.match(/,/g) || []).length;
  const semicolons = (firstLine.match(/;/g) || []).length;
  return semicolons > commas ? ';' : ',';
}

function parseOptionalPositiveNumber(
  raw: string,
  rowIndex: number,
  fieldLabel: string,
  errors: string[]
): number | null {
  if (!raw.trim()) return null;
  const normalized = raw.trim().replace(/\s+/g, '').replace(',', '.');
  const num = Number(normalized);
  if (!Number.isFinite(num) || num < 0) {
    errors.push(`Linha ${rowIndex}: valor numérico inválido em "${fieldLabel}" ("${raw}").`);
    return null;
  }
  return num;
}

function parseBoolPt(raw: string): boolean {
  const v = raw.trim().toLowerCase();
  return v === 'sim' || v === 'true' || v === '1' || v === 'yes';
}

export function parseAndValidateCsvImport(
  rawText: string
): ImportValidationResult<FridgeModel[]> {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!rawText.trim()) {
    return { ok: false, errors: ['O arquivo CSV está vazio.'], warnings: [] };
  }

  const firstLine = rawText.split(/\r?\n/)[0] || '';
  const delimiter = detectCsvDelimiter(firstLine);
  const rows = parseCsvLines(rawText, delimiter);

  if (rows.length < 2) {
    return {
      ok: false,
      errors: ['O CSV precisa conter uma linha de cabeçalho e ao menos uma linha de dados.'],
      warnings: [],
    };
  }

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const hasManufacturer = headers.includes('fabricante');
  const hasModel = headers.includes('nome_comercial') || headers.includes('codigo_modelo');

  if (!hasManufacturer || !hasModel) {
    return {
      ok: false,
      errors: [
        'Cabeçalho CSV inválido. São obrigatórias as colunas "fabricante" e "nome_comercial" (ou "codigo_modelo").',
      ],
      warnings: [],
    };
  }

  const models: FridgeModel[] = [];

  for (let r = 1; r < rows.length; r++) {
    const rowNumber = r + 1;
    const cells = rows[r];
    const get = (col: string): string => {
      const idx = headers.indexOf(col);
      return idx >= 0 && idx < cells.length ? cells[idx] : '';
    };

    const manufacturer = get('fabricante');
    const commercialName = get('nome_comercial');
    const modelCode = get('codigo_modelo');

    if (!manufacturer) {
      errors.push(`Linha ${rowNumber}: coluna "fabricante" obrigatória.`);
      continue;
    }
    if (!commercialName && !modelCode) {
      errors.push(`Linha ${rowNumber}: informe "nome_comercial" ou "codigo_modelo".`);
      continue;
    }

    const rowErrors: string[] = [];
    const totalLiters = parseOptionalPositiveNumber(
      get('capacidade_total_l'),
      rowNumber,
      'capacidade_total_l',
      rowErrors
    );
    const refrigeratorLiters = parseOptionalPositiveNumber(
      get('capacidade_refrigerador_l'),
      rowNumber,
      'capacidade_refrigerador_l',
      rowErrors
    );
    const freezerLiters = parseOptionalPositiveNumber(
      get('capacidade_freezer_l'),
      rowNumber,
      'capacidade_freezer_l',
      rowErrors
    );
    const extraCompartmentsLiters = parseOptionalPositiveNumber(
      get('capacidade_extras_l'),
      rowNumber,
      'capacidade_extras_l',
      rowErrors
    );
    const heightCm = parseOptionalPositiveNumber(get('altura_cm'), rowNumber, 'altura_cm', rowErrors);
    const widthCm = parseOptionalPositiveNumber(get('largura_cm'), rowNumber, 'largura_cm', rowErrors);
    const depthCm = parseOptionalPositiveNumber(
      get('profundidade_cm'),
      rowNumber,
      'profundidade_cm',
      rowErrors
    );
    const weightKg = parseOptionalPositiveNumber(get('peso_kg'), rowNumber, 'peso_kg', rowErrors);
    const monthlyKwh = parseOptionalPositiveNumber(
      get('consumo_kwh_mes'),
      rowNumber,
      'consumo_kwh_mes',
      rowErrors
    );
    const price = parseOptionalPositiveNumber(get('preco_brl'), rowNumber, 'preco_brl', rowErrors);

    const officialUrl = get('link_fabricante');
    if (officialUrl && !isValidHttpUrl(officialUrl)) {
      rowErrors.push(`Linha ${rowNumber}: "link_fabricante" não é uma URL válida.`);
    }

    const offerUrl = get('link_oferta');
    if (offerUrl && !isValidHttpUrl(offerUrl)) {
      rowErrors.push(`Linha ${rowNumber}: "link_oferta" não é uma URL válida.`);
    }

    const imageUrl = get('imagem_url');
    if (imageUrl && !imageUrl.startsWith('data:image/') && !isValidHttpUrl(imageUrl)) {
      rowErrors.push(`Linha ${rowNumber}: "imagem_url" não é uma URL válida.`);
    }

    const pickEnum = <T extends string>(
      raw: string,
      valid: T[],
      fallback: T,
      colName: string
    ): T => {
      if (!raw) return fallback;
      const v = raw.trim().toLowerCase();
      const matched = valid.find((opt) => opt.toLowerCase() === v);
      if (!matched) {
        rowErrors.push(`Linha ${rowNumber}: valor "${raw}" inválido para "${colName}".`);
        return fallback;
      }
      return matched;
    };

    const blank = createBlankFridgeModel();
    const id = get('id') || blank.id;

    const pickCsvMaterial = (raw: string, notes: string, colName: string): MaterialType => {
      if (!raw) return 'nao_informado';
      const v = raw.trim().toLowerCase();
      if (v === 'combinacao') {
        return normalizeMaterialValue('combinacao', notes);
      }
      return pickEnum(raw, VALID_MATERIALS, 'nao_informado', colName);
    };

    const evapMat = pickCsvMaterial(
      get('evaporador_material'),
      get('evaporador_obs'),
      'evaporador_material'
    );
    const evapRel = pickEnum(
      get('evaporador_confiabilidade'),
      VALID_RELIABILITIES,
      'nao_confirmada',
      'evaporador_confiabilidade'
    );
    const condMat = pickCsvMaterial(
      get('condensador_material'),
      get('condensador_obs'),
      'condensador_material'
    );
    const condRel = pickEnum(
      get('condensador_confiabilidade'),
      VALID_RELIABILITIES,
      'nao_confirmada',
      'condensador_confiabilidade'
    );
    const pipeMat = pickCsvMaterial(
      get('tubulacoes_material'),
      get('tubulacoes_obs'),
      'tubulacoes_material'
    );
    const pipeRel = pickEnum(
      get('tubulacoes_confiabilidade'),
      VALID_RELIABILITIES,
      'nao_confirmada',
      'tubulacoes_confiabilidade'
    );
    const connMat = pickCsvMaterial(
      get('conexoes_material'),
      get('conexoes_obs'),
      'conexoes_material'
    );
    const connRel = pickEnum(
      get('conexoes_confiabilidade'),
      VALID_RELIABILITIES,
      'nao_confirmada',
      'conexoes_confiabilidade'
    );

    const fridgeType = pickEnum(get('tipo'), VALID_FRIDGE_TYPES, 'nao_informado', 'tipo');
    const defrostSystem = pickEnum(
      get('sistema_degelo'),
      VALID_DEFROST,
      'nao_informado',
      'sistema_degelo'
    );
    const compressorType = pickEnum(
      get('compressor_tipo'),
      VALID_COMPRESSORS,
      'nao_informado',
      'compressor_tipo'
    );
    const voltage = pickEnum(get('tensao'), VALID_VOLTAGES, 'nao_informado', 'tensao');
    const capRel = pickEnum(
      get('confiabilidade_capacidade'),
      VALID_RELIABILITIES,
      'nao_confirmada',
      'confiabilidade_capacidade'
    );
    const dimRel = pickEnum(
      get('confiabilidade_dimensoes'),
      VALID_RELIABILITIES,
      'nao_confirmada',
      'confiabilidade_dimensoes'
    );
    const elecRel = pickEnum(
      get('confiabilidade_eletrica'),
      VALID_RELIABILITIES,
      'nao_confirmada',
      'confiabilidade_eletrica'
    );
    const commRel = pickEnum(
      get('confiabilidade_comercial'),
      VALID_RELIABILITIES,
      'nao_confirmada',
      'confiabilidade_comercial'
    );

    if (rowErrors.length > 0) {
      errors.push(...rowErrors);
      continue;
    }

    const store = get('loja');
    const checkedAt = get('data_consulta');
    const offers =
      price !== null || store || offerUrl
        ? [
            {
              id: `offer_${Date.now()}_${r}`,
              price,
              store,
              url: offerUrl,
              checkedAt,
              availability: 'disponivel' as const,
              productWarranty: '',
              compressorWarranty: '',
            },
          ]
        : [];

    models.push({
      ...blank,
      id,
      manufacturer,
      commercialName: commercialName || modelCode,
      modelCode: modelCode || commercialName,
      variant: get('variante'),
      yearOrGeneration: get('ano_geracao'),
      color: get('cor'),
      favorite: parseBoolPt(get('favorito')),
      isPreliminaryResearch: parseBoolPt(get('pesquisa_preliminar')),
      totalLiters,
      refrigeratorLiters,
      freezerLiters,
      extraCompartmentsLiters,
      fridgeType,
      defrostSystem,
      heightCm,
      widthCm,
      depthCm,
      weightKg,
      evaporator: {
        material: evapMat,
        reliability: evapRel,
        notes: get('evaporador_obs'),
        sourceUrl: '',
      },
      condenser: {
        material: condMat,
        reliability: condRel,
        notes: get('condensador_obs'),
        sourceUrl: '',
      },
      internalPiping: {
        material: pipeMat,
        reliability: pipeRel,
        notes: get('tubulacoes_obs'),
        sourceUrl: '',
      },
      connections: {
        material: connMat,
        reliability: connRel,
        notes: get('conexoes_obs'),
        sourceUrl: '',
      },
      compressorType,
      refrigerantFluid: get('fluido_refrigerante'),
      voltage,
      monthlyKwh,
      energyRating: get('classificacao_energetica'),
      officialUrl,
      imageUrl,
      offers,
      generalNotes: get('observacoes_gerais'),
      reliability: {
        capacity: { reliability: capRel, sourceUrl: '', notes: '' },
        dimensions: { reliability: dimRel, sourceUrl: '', notes: '' },
        electrical: { reliability: elecRel, sourceUrl: '', notes: '' },
        commercial: { reliability: commRel, sourceUrl: '', notes: '' },
      },
    });
  }

  if (errors.length > 0) {
    return { ok: false, errors, warnings };
  }

  if (models.length === 0) {
    return {
      ok: false,
      errors: ['Nenhum modelo válido encontrado no arquivo CSV.'],
      warnings,
    };
  }

  return { ok: true, data: models, errors: [], warnings };
}
