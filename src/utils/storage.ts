import {
  createEmptyCircuitAssessment,
  createEmptyComponentSpec,
  createInitialModels,
  DEFAULT_CRITERIA,
} from '../data/initialData';
import {
  AppPersistedState,
  ComponentSpec,
  FridgeModel,
  MaterialType,
  PurchaseCriteria,
} from '../types/fridge';

export const STORAGE_KEY = 'geladeiralab_state_v1';
export const BATCH_SEED_FLAG_KEY = 'geladeiralab_researched_load_v1';
export const CIRCUIT_EVAL_FLAG_KEY = 'geladeiralab_circuit_eval_v2';
export const MATERIAL_OPTIONS_MIGRATION_KEY = 'geladeiralab_material_options_v3';
export const REFRIG_CRITERIA_V4_KEY = 'geladeiralab_refrig_criteria_v4';
export const RESEARCH_UPDATE_V5_KEY = 'geladeiralab_research_update_v5';
export const CURRENT_SCHEMA_VERSION = 1;

export function getDefaultAppState(): AppPersistedState {
  const models = createInitialModels();
  return {
    version: CURRENT_SCHEMA_VERSION,
    models,
    criteria: structuredClone(DEFAULT_CRITERIA),
    comparatorIds: models.slice(0, 3).map((m) => m.id),
  };
}

export function adaptLegacyMaterial(material: string, notes = ''): MaterialType {
  if (
    material === 'cobre' ||
    material === 'aco' ||
    material === 'cobre_aco' ||
    material === 'aluminio' ||
    material === 'outro' ||
    material === 'nao_informado'
  ) {
    return material;
  }

  if (material === 'combinacao') {
    const normalized = notes.toLowerCase();
    const mentionsCopper = normalized.includes('cobre');
    const mentionsSteel = normalized.includes('aço') || normalized.includes('aco');
    const mentionsAluminum =
      normalized.includes('alumínio') || normalized.includes('aluminio');

    if (mentionsCopper && mentionsSteel && !mentionsAluminum) {
      return 'cobre_aco';
    }
    return 'outro';
  }

  return 'nao_informado';
}

function adaptComponentSpec(spec: ComponentSpec | undefined): ComponentSpec {
  if (!spec) return createEmptyComponentSpec();
  return {
    ...spec,
    material: adaptLegacyMaterial(spec.material as unknown as string, spec.notes),
  };
}

function hydrateModelShape(model: FridgeModel): FridgeModel {
  return {
    ...model,
    evaporator: adaptComponentSpec(model.evaporator),
    condenser: adaptComponentSpec(model.condenser),
    internalPiping: adaptComponentSpec(model.internalPiping),
    capillaryTube: adaptComponentSpec(model.capillaryTube),
    connections: adaptComponentSpec(model.connections),
    circuitAssessment: model.circuitAssessment ?? createEmptyCircuitAssessment(),
  };
}

function adaptCriteriaAllowedMaterials(criteria: PurchaseCriteria): PurchaseCriteria {
  const validSet = new Set<MaterialType>(['cobre', 'aco', 'cobre_aco', 'aluminio', 'outro']);
  const sanitizeList = (list: unknown): MaterialType[] => {
    if (!Array.isArray(list)) return ['cobre', 'aco'];
    const mapped: MaterialType[] = [];
    for (const item of list) {
      if (validSet.has(item as MaterialType) && !mapped.includes(item as MaterialType)) {
        mapped.push(item as MaterialType);
      }
    }
    return mapped;
  };

  return {
    ...criteria,
    evaporatorMaterial: {
      ...criteria.evaporatorMaterial,
      allowedMaterials: sanitizeList(criteria.evaporatorMaterial.allowedMaterials),
    },
    condenserMaterial: {
      ...criteria.condenserMaterial,
      allowedMaterials: sanitizeList(criteria.condenserMaterial.allowedMaterials),
    },
    internalPipingMaterial: {
      ...criteria.internalPipingMaterial,
      allowedMaterials: sanitizeList(criteria.internalPipingMaterial.allowedMaterials),
    },
    connectionsMaterial: {
      ...criteria.connectionsMaterial,
      allowedMaterials: sanitizeList(criteria.connectionsMaterial.allowedMaterials),
    },
  };
}

function mergeRefrigerationEvaluationOnly(
  existing: FridgeModel,
  researched: FridgeModel
): FridgeModel {
  return {
    ...existing,
    evaporator: {
      ...researched.evaporator,
      sourceUrl: existing.evaporator?.sourceUrl || researched.evaporator.sourceUrl,
    },
    condenser: {
      ...researched.condenser,
      sourceUrl: existing.condenser?.sourceUrl || researched.condenser.sourceUrl,
    },
    internalPiping: {
      ...researched.internalPiping,
      sourceUrl: existing.internalPiping?.sourceUrl || researched.internalPiping.sourceUrl,
    },
    capillaryTube: {
      ...researched.capillaryTube,
      sourceUrl: existing.capillaryTube?.sourceUrl || researched.capillaryTube.sourceUrl,
    },
    connections: {
      ...researched.connections,
      sourceUrl: existing.connections?.sourceUrl || researched.connections.sourceUrl,
    },
    circuitAssessment: researched.circuitAssessment,
  };
}

const V5_UPDATED_IDS = new Set([
  'seed_panasonic_nr_bb64pv1b',
  'seed_lg_gc_b659bsb1',
  'seed_panasonic_nr_bb41gv2b',
  'seed_panasonic_nr_bb41pv2t',
  'seed_panasonic_nr_bb41pv2x',
  'seed_panasonic_nr_bb65gvfb',
  'seed_panasonic_nr_bb65gvfmb',
]);

function mergeResearchedConsolidationV5(
  existing: FridgeModel,
  researched: FridgeModel
): FridgeModel {
  if (!V5_UPDATED_IDS.has(researched.id)) {
    return existing;
  }

  const existingOfferIds = new Set(existing.offers.map((o) => o.id));
  const mergedOffers = [
    ...existing.offers,
    ...researched.offers.filter((o) => !existingOfferIds.has(o.id)),
  ];

  const pickReliability = <T extends { reliability: string }>(
    current: T,
    incoming: T
  ): T => (current.reliability === 'nao_confirmada' ? incoming : current);

  return {
    ...existing,
    variant: researched.variant || existing.variant,
    defrostSystem:
      existing.defrostSystem === 'nao_informado'
        ? researched.defrostSystem
        : existing.defrostSystem,
    totalLiters: existing.totalLiters ?? researched.totalLiters,
    refrigeratorLiters: existing.refrigeratorLiters ?? researched.refrigeratorLiters,
    freezerLiters: existing.freezerLiters ?? researched.freezerLiters,
    widthCm: existing.widthCm ?? researched.widthCm,
    voltage: existing.voltage === 'nao_informado' ? researched.voltage : existing.voltage,
    energyRating: existing.energyRating || researched.energyRating,
    electricalNotes: researched.electricalNotes || existing.electricalNotes,
    refrigerantFluid: existing.refrigerantFluid || researched.refrigerantFluid,
    refrigerantReliability:
      existing.refrigerantReliability === 'nao_confirmada'
        ? researched.refrigerantReliability
        : existing.refrigerantReliability,
    refrigerantNotes: existing.refrigerantNotes || researched.refrigerantNotes,
    offers: mergedOffers,
    circuitAssessment: researched.circuitAssessment,
    reliability: {
      capacity: pickReliability(existing.reliability.capacity, researched.reliability.capacity),
      dimensions: pickReliability(existing.reliability.dimensions, researched.reliability.dimensions),
      electrical: pickReliability(existing.reliability.electrical, researched.reliability.electrical),
      commercial: pickReliability(existing.reliability.commercial, researched.reliability.commercial),
    },
    generalNotes: researched.generalNotes || existing.generalNotes,
  };
}

export function loadAppState(): AppPersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getDefaultAppState();
      saveAppState(initial);
      window.localStorage.setItem(BATCH_SEED_FLAG_KEY, '1');
      window.localStorage.setItem(CIRCUIT_EVAL_FLAG_KEY, '1');
      window.localStorage.setItem(MATERIAL_OPTIONS_MIGRATION_KEY, '1');
      window.localStorage.setItem(REFRIG_CRITERIA_V4_KEY, '1');
      window.localStorage.setItem(RESEARCH_UPDATE_V5_KEY, '1');
      return initial;
    }

    const parsed = JSON.parse(raw) as Partial<AppPersistedState>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.models) ||
      !parsed.criteria
    ) {
      const fallback = getDefaultAppState();
      saveAppState(fallback);
      window.localStorage.setItem(BATCH_SEED_FLAG_KEY, '1');
      window.localStorage.setItem(CIRCUIT_EVAL_FLAG_KEY, '1');
      window.localStorage.setItem(MATERIAL_OPTIONS_MIGRATION_KEY, '1');
      window.localStorage.setItem(REFRIG_CRITERIA_V4_KEY, '1');
      window.localStorage.setItem(RESEARCH_UPDATE_V5_KEY, '1');
      return fallback;
    }

    let models = parsed.models.map(hydrateModelShape);
    let criteria = adaptCriteriaAllowedMaterials({
      ...structuredClone(DEFAULT_CRITERIA),
      ...parsed.criteria,
    });

    const researched = createInitialModels();
    const researchedById = new Map(researched.map((r) => [r.id, r]));
    const researchedByCode = new Map(
      researched.map((r) => [r.modelCode.trim().toUpperCase(), r])
    );

    const batchAlreadyApplied = window.localStorage.getItem(BATCH_SEED_FLAG_KEY) === '1';
    if (!batchAlreadyApplied) {
      const existingCodes = new Set(
        models.map((m) => m.modelCode.trim().toUpperCase()).filter(Boolean)
      );
      const existingIds = new Set(models.map((m) => m.id));

      for (const item of researched) {
        const codeUpper = item.modelCode.trim().toUpperCase();
        if (!existingIds.has(item.id) && !existingCodes.has(codeUpper)) {
          models.push(item);
        }
      }
      window.localStorage.setItem(BATCH_SEED_FLAG_KEY, '1');
    }

    const circuitEvalApplied = window.localStorage.getItem(CIRCUIT_EVAL_FLAG_KEY) === '1';
    if (!circuitEvalApplied) {
      models = models.map((existing) => {
        const match =
          researchedById.get(existing.id) ??
          researchedByCode.get(existing.modelCode.trim().toUpperCase());
        return match ? mergeRefrigerationEvaluationOnly(existing, match) : existing;
      });
      window.localStorage.setItem(CIRCUIT_EVAL_FLAG_KEY, '1');
    }

    const materialMigrationApplied =
      window.localStorage.getItem(MATERIAL_OPTIONS_MIGRATION_KEY) === '1';
    if (!materialMigrationApplied) {
      window.localStorage.setItem(MATERIAL_OPTIONS_MIGRATION_KEY, '1');
    }

    const refrigCriteriaV4Applied =
      window.localStorage.getItem(REFRIG_CRITERIA_V4_KEY) === '1';
    if (!refrigCriteriaV4Applied) {
      criteria = {
        ...criteria,
        connectionsMaterial: structuredClone(DEFAULT_CRITERIA.connectionsMaterial),
        internalPipingMaterial: structuredClone(DEFAULT_CRITERIA.internalPipingMaterial),
        evaporatorMaterial: structuredClone(DEFAULT_CRITERIA.evaporatorMaterial),
        condenserMaterial: structuredClone(DEFAULT_CRITERIA.condenserMaterial),
      };
      window.localStorage.setItem(REFRIG_CRITERIA_V4_KEY, '1');
    }

    const researchUpdateV5Applied =
      window.localStorage.getItem(RESEARCH_UPDATE_V5_KEY) === '1';
    if (!researchUpdateV5Applied) {
      models = models.map((existing) => {
        const match =
          researchedById.get(existing.id) ??
          researchedByCode.get(existing.modelCode.trim().toUpperCase());
        return match ? mergeResearchedConsolidationV5(existing, match) : existing;
      });

      const existingIds = new Set(models.map((m) => m.id));
      const existingCodes = new Set(
        models.map((m) => m.modelCode.trim().toUpperCase()).filter(Boolean)
      );
      for (const item of researched) {
        const codeUpper = item.modelCode.trim().toUpperCase();
        if (!existingIds.has(item.id) && !existingCodes.has(codeUpper)) {
          models.push(item);
        }
      }
      window.localStorage.setItem(RESEARCH_UPDATE_V5_KEY, '1');
    }

    const validIds = new Set(models.map((m) => m.id));
    const comparatorIds = Array.isArray(parsed.comparatorIds)
      ? parsed.comparatorIds.filter((id) => validIds.has(id)).slice(0, 5)
      : [];

    const nextState: AppPersistedState = {
      version: CURRENT_SCHEMA_VERSION,
      models,
      criteria,
      comparatorIds,
    };

    if (
      !batchAlreadyApplied ||
      !circuitEvalApplied ||
      !materialMigrationApplied ||
      !refrigCriteriaV4Applied ||
      !researchUpdateV5Applied
    ) {
      saveAppState(nextState);
    }

    return nextState;
  } catch {
    return getDefaultAppState();
  }
}

export function saveAppState(state: AppPersistedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Silencioso caso o navegador bloqueie quota; erros de importação/backup tratam feedback explícito.
  }
}
