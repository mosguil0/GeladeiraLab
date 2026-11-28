export type NavSection =
  | 'overview'
  | 'models'
  | 'compare'
  | 'criteria'
  | 'backup'
  | 'form';

export type MaterialType =
  | 'cobre'
  | 'aco'
  | 'cobre_aco'
  | 'aluminio'
  | 'outro'
  | 'nao_informado';

export type ReliabilityLevel =
  | 'oficial'
  | 'fabricante'
  | 'catalogo'
  | 'vendedor'
  | 'secundaria'
  | 'nao_confirmada';

export type FridgeType =
  | 'duplex'
  | 'inverse'
  | 'side_by_side'
  | 'french_door'
  | 'uma_porta'
  | 'outro'
  | 'nao_informado';

export type DefrostSystem =
  | 'frost_free'
  | 'cycle_defrost'
  | 'manual'
  | 'outro'
  | 'nao_informado';

export type VoltageType =
  | '127V'
  | '220V'
  | 'bivolt'
  | 'outra'
  | 'nao_informado';

export type CompressorType =
  | 'inverter'
  | 'convencional'
  | 'outro'
  | 'nao_informado';

export type OfferAvailability =
  | 'disponivel'
  | 'sob_encomenda'
  | 'indisponivel'
  | 'nao_informada';

export type EvaluationStatus = 'aprovado' | 'eliminado' | 'pendente';

export type CircuitClassification =
  | 'preferencial'
  | 'aceitavel_com_ressalvas'
  | 'desfavoravel'
  | 'nao_avaliado';

export interface CircuitAssessment {
  classification: CircuitClassification;
  repairabilityNotes: string;
  bimetallicUnionNotes: string;
  confirmedFacts: string;
  hypothesesAndUnknowns: string;
  sourcesNote: string;
}

export interface ComponentSpec {
  material: MaterialType;
  notes: string;
  reliability: ReliabilityLevel;
  sourceUrl: string;
}

export interface SectionReliability {
  reliability: ReliabilityLevel;
  sourceUrl: string;
  notes: string;
}

export interface CommercialOffer {
  id: string;
  price: number | null;
  store: string;
  url: string;
  checkedAt: string;
  availability: OfferAvailability;
  productWarranty: string;
  compressorWarranty: string;
}

export interface FridgeModel {
  id: string;
  favorite: boolean;
  isPreliminaryResearch: boolean;
  generalNotes: string;
  createdAt: string;
  updatedAt: string;

  // Identificação
  manufacturer: string;
  commercialName: string;
  modelCode: string;
  variant: string;
  yearOrGeneration: string;
  color: string;
  officialUrl: string;
  storeUrls: string[];
  imageUrl: string;

  // Capacidade
  totalLiters: number | null;
  refrigeratorLiters: number | null;
  freezerLiters: number | null;
  extraCompartmentsLiters: number | null;
  fridgeType: FridgeType;
  defrostSystem: DefrostSystem;

  // Dimensões
  heightCm: number | null;
  widthCm: number | null;
  depthCm: number | null;
  weightKg: number | null;

  // Sistema de refrigeração (componentes independentes)
  evaporator: ComponentSpec;
  condenser: ComponentSpec;
  internalPiping: ComponentSpec;
  capillaryTube: ComponentSpec;
  connections: ComponentSpec;
  circuitAssessment: CircuitAssessment;
  compressorType: CompressorType;
  compressorNotes: string;
  compressorReliability: ReliabilityLevel;
  compressorSourceUrl: string;
  refrigerantFluid: string;
  refrigerantNotes: string;
  refrigerantReliability: ReliabilityLevel;
  refrigerantSourceUrl: string;

  // Informações elétricas
  voltage: VoltageType;
  voltageCustom: string;
  monthlyKwh: number | null;
  energyRating: string;
  electricalNotes: string;

  // Informações comerciais
  offers: CommercialOffer[];

  // Fontes e confiabilidade por bloco técnico
  reliability: {
    capacity: SectionReliability;
    dimensions: SectionReliability;
    electrical: SectionReliability;
    commercial: SectionReliability;
  };
}

export type CriterionKey =
  | 'maxHeightCm'
  | 'maxWidthCm'
  | 'maxDepthCm'
  | 'minFreezerLiters'
  | 'desiredVoltage'
  | 'maxBudgetBrl'
  | 'evaporatorMaterial'
  | 'condenserMaterial'
  | 'internalPipingMaterial'
  | 'connectionsMaterial';

export interface NumericCriterionConfig {
  enabled: boolean;
  mandatory: boolean;
  value: number;
}

export interface VoltageCriterionConfig {
  enabled: boolean;
  mandatory: boolean;
  desiredVoltage: '127V' | '220V' | 'bivolt';
}

export interface MaterialCriterionConfig {
  enabled: boolean;
  mandatory: boolean;
  allowedMaterials: MaterialType[];
}

export interface PurchaseCriteria {
  maxHeightCm: NumericCriterionConfig;
  maxWidthCm: NumericCriterionConfig;
  maxDepthCm: NumericCriterionConfig;
  minFreezerLiters: NumericCriterionConfig;
  desiredVoltage: VoltageCriterionConfig;
  maxBudgetBrl: NumericCriterionConfig;
  evaporatorMaterial: MaterialCriterionConfig;
  condenserMaterial: MaterialCriterionConfig;
  internalPipingMaterial: MaterialCriterionConfig;
  connectionsMaterial: MaterialCriterionConfig;
}

export interface CriterionCheckResult {
  key: CriterionKey;
  label: string;
  mandatory: boolean;
  outcome: 'pass' | 'fail' | 'pending' | 'inactive';
  reason: string;
}

export interface EvaluationResult {
  status: EvaluationStatus;
  checks: CriterionCheckResult[];
  eliminationReasons: string[];
  pendingReasons: string[];
  desirableWarnings: string[];
  passedReasons: string[];
  lowestPrice: number | null;
}

export interface AppPersistedState {
  version: number;
  models: FridgeModel[];
  criteria: PurchaseCriteria;
  comparatorIds: string[];
}

export const MATERIAL_LABELS: Record<MaterialType, string> = {
  cobre: 'Cobre',
  aco: 'Aço',
  cobre_aco: 'Cobre + Aço',
  aluminio: 'Alumínio',
  outro: 'Outro',
  nao_informado: 'Não informado',
};

export const RELIABILITY_LABELS: Record<ReliabilityLevel, string> = {
  oficial: 'Confirmada por documentação oficial',
  fabricante: 'Confirmada pelo fabricante ou assistência técnica',
  catalogo: 'Encontrada em catálogo de peças',
  vendedor: 'Informada por vendedor',
  secundaria: 'Encontrada em fonte secundária',
  nao_confirmada: 'Não confirmada',
};

export const RELIABILITY_SHORT_LABELS: Record<ReliabilityLevel, string> = {
  oficial: 'Documentação oficial',
  fabricante: 'Fabricante / Assistência',
  catalogo: 'Catálogo de peças',
  vendedor: 'Informada por vendedor',
  secundaria: 'Fonte secundária',
  nao_confirmada: 'Não confirmada',
};

// Confirmado na Etapa 1: aceitar oficial, fabricante, catálogo de peças ou fonte secundária para aprovar.
export const ACCEPTED_RELIABILITY_LEVELS: ReliabilityLevel[] = [
  'oficial',
  'fabricante',
  'catalogo',
  'secundaria',
];

export const FRIDGE_TYPE_LABELS: Record<FridgeType, string> = {
  duplex: 'Duplex',
  inverse: 'Inverse',
  side_by_side: 'Side by Side',
  french_door: 'French Door',
  uma_porta: '1 Porta',
  outro: 'Outro',
  nao_informado: 'Não informado',
};

export const DEFROST_LABELS: Record<DefrostSystem, string> = {
  frost_free: 'Frost Free',
  cycle_defrost: 'Cycle Defrost',
  manual: 'Manual',
  outro: 'Outro',
  nao_informado: 'Não informado',
};

export const VOLTAGE_LABELS: Record<VoltageType, string> = {
  '127V': '127 V',
  '220V': '220 V',
  bivolt: 'Bivolt',
  outra: 'Outra',
  nao_informado: 'Não informada',
};

export const COMPRESSOR_LABELS: Record<CompressorType, string> = {
  inverter: 'Inverter',
  convencional: 'Convencional',
  outro: 'Outro',
  nao_informado: 'Não informado',
};

export const AVAILABILITY_LABELS: Record<OfferAvailability, string> = {
  disponivel: 'Disponível',
  sob_encomenda: 'Sob encomenda',
  indisponivel: 'Indisponível',
  nao_informada: 'Não informada',
};

export const CIRCUIT_CLASSIFICATION_LABELS: Record<CircuitClassification, string> = {
  preferencial: 'Preferencial',
  aceitavel_com_ressalvas: 'Aceitável com ressalvas',
  desfavoravel: 'Desfavorável',
  nao_avaliado: 'Não avaliado',
};
