import {
  ACCEPTED_RELIABILITY_LEVELS,
  ComponentSpec,
  CriterionCheckResult,
  EvaluationResult,
  FridgeModel,
  MATERIAL_LABELS,
  MaterialCriterionConfig,
  PurchaseCriteria,
  RELIABILITY_SHORT_LABELS,
  ReliabilityLevel,
} from '../types/fridge';

export function isReliabilityAccepted(level: ReliabilityLevel): boolean {
  return ACCEPTED_RELIABILITY_LEVELS.includes(level);
}

export function getLowestOfferPrice(model: FridgeModel): number | null {
  const prices = model.offers
    .filter(
      (offer) =>
        offer.price !== null &&
        Number.isFinite(offer.price) &&
        offer.price > 0 &&
        offer.availability !== 'indisponivel'
    )
    .map((offer) => offer.price as number);

  if (prices.length > 0) {
    return Math.min(...prices);
  }

  // Caso todas as ofertas registradas estejam indisponíveis mas tenham preço, ainda mostramos como referência apenas se nenhuma disponível existir?
  // Para avaliação de orçamento, se só houver ofertas indisponíveis sem preço disponível, melhor considerar sem oferta disponível (ou checar qualquer preço válido se disponível).
  const anyPrices = model.offers
    .filter((offer) => offer.price !== null && Number.isFinite(offer.price) && offer.price > 0)
    .map((offer) => offer.price as number);

  return anyPrices.length > 0 ? Math.min(...anyPrices) : null;
}

function formatCm(value: number): string {
  return `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} cm`;
}

function formatLiters(value: number): string {
  return `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} L`;
}

export function formatCurrencyBrl(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });
}

function evaluateMaterialCriterion(
  key:
    | 'evaporatorMaterial'
    | 'condenserMaterial'
    | 'internalPipingMaterial'
    | 'connectionsMaterial',
  label: string,
  spec: ComponentSpec,
  config: MaterialCriterionConfig
): CriterionCheckResult {
  if (!config.enabled) {
    return {
      key,
      label,
      mandatory: config.mandatory,
      outcome: 'inactive',
      reason: 'Critério desativado.',
    };
  }

  if (spec.material === 'nao_informado') {
    return {
      key,
      label,
      mandatory: config.mandatory,
      outcome: 'pending',
      reason: `${label}: material não informado.`,
    };
  }

  const allowedLabels =
    config.allowedMaterials.length > 0
      ? config.allowedMaterials.map((m) => MATERIAL_LABELS[m]).join(' ou ')
      : 'nenhum material aceito';

  if (!config.allowedMaterials.includes(spec.material)) {
    return {
      key,
      label,
      mandatory: config.mandatory,
      outcome: 'fail',
      reason: `${label} de ${MATERIAL_LABELS[spec.material].toLowerCase()} (exigido: ${allowedLabels.toLowerCase()}).`,
    };
  }

  if (!isReliabilityAccepted(spec.reliability)) {
    return {
      key,
      label,
      mandatory: config.mandatory,
      outcome: 'pending',
      reason: `${label} (${MATERIAL_LABELS[spec.material]}) com confiabilidade insuficiente (${RELIABILITY_SHORT_LABELS[spec.reliability]}).`,
    };
  }

  return {
    key,
    label,
    mandatory: config.mandatory,
    outcome: 'pass',
    reason: `${label}: ${MATERIAL_LABELS[spec.material]} (${RELIABILITY_SHORT_LABELS[spec.reliability]}).`,
  };
}

export function evaluateFridge(
  model: FridgeModel,
  criteria: PurchaseCriteria
): EvaluationResult {
  const checks: CriterionCheckResult[] = [];
  const lowestPrice = getLowestOfferPrice(model);

  // 1. Altura máxima
  if (!criteria.maxHeightCm.enabled) {
    checks.push({
      key: 'maxHeightCm',
      label: 'Altura máxima',
      mandatory: criteria.maxHeightCm.mandatory,
      outcome: 'inactive',
      reason: 'Critério desativado.',
    });
  } else if (model.heightCm === null || !Number.isFinite(model.heightCm)) {
    checks.push({
      key: 'maxHeightCm',
      label: 'Altura máxima',
      mandatory: criteria.maxHeightCm.mandatory,
      outcome: 'pending',
      reason: 'Altura não informada.',
    });
  } else if (model.heightCm > criteria.maxHeightCm.value) {
    checks.push({
      key: 'maxHeightCm',
      label: 'Altura máxima',
      mandatory: criteria.maxHeightCm.mandatory,
      outcome: 'fail',
      reason: `Altura de ${formatCm(model.heightCm)} excede o limite de ${formatCm(criteria.maxHeightCm.value)}.`,
    });
  } else if (!isReliabilityAccepted(model.reliability.dimensions.reliability)) {
    checks.push({
      key: 'maxHeightCm',
      label: 'Altura máxima',
      mandatory: criteria.maxHeightCm.mandatory,
      outcome: 'pending',
      reason: `Altura (${formatCm(model.heightCm)}) sem fonte confirmada (${RELIABILITY_SHORT_LABELS[model.reliability.dimensions.reliability]}).`,
    });
  } else {
    checks.push({
      key: 'maxHeightCm',
      label: 'Altura máxima',
      mandatory: criteria.maxHeightCm.mandatory,
      outcome: 'pass',
      reason: `Altura de ${formatCm(model.heightCm)} dentro do limite (${formatCm(criteria.maxHeightCm.value)}).`,
    });
  }

  // 2. Largura máxima
  if (!criteria.maxWidthCm.enabled) {
    checks.push({
      key: 'maxWidthCm',
      label: 'Largura máxima',
      mandatory: criteria.maxWidthCm.mandatory,
      outcome: 'inactive',
      reason: 'Critério desativado.',
    });
  } else if (model.widthCm === null || !Number.isFinite(model.widthCm)) {
    checks.push({
      key: 'maxWidthCm',
      label: 'Largura máxima',
      mandatory: criteria.maxWidthCm.mandatory,
      outcome: 'pending',
      reason: 'Largura não informada.',
    });
  } else if (model.widthCm > criteria.maxWidthCm.value) {
    checks.push({
      key: 'maxWidthCm',
      label: 'Largura máxima',
      mandatory: criteria.maxWidthCm.mandatory,
      outcome: 'fail',
      reason: `Largura de ${formatCm(model.widthCm)} excede o limite de ${formatCm(criteria.maxWidthCm.value)}.`,
    });
  } else if (!isReliabilityAccepted(model.reliability.dimensions.reliability)) {
    checks.push({
      key: 'maxWidthCm',
      label: 'Largura máxima',
      mandatory: criteria.maxWidthCm.mandatory,
      outcome: 'pending',
      reason: `Largura (${formatCm(model.widthCm)}) sem fonte confirmada (${RELIABILITY_SHORT_LABELS[model.reliability.dimensions.reliability]}).`,
    });
  } else {
    checks.push({
      key: 'maxWidthCm',
      label: 'Largura máxima',
      mandatory: criteria.maxWidthCm.mandatory,
      outcome: 'pass',
      reason: `Largura de ${formatCm(model.widthCm)} dentro do limite (${formatCm(criteria.maxWidthCm.value)}).`,
    });
  }

  // 3. Profundidade máxima
  if (!criteria.maxDepthCm.enabled) {
    checks.push({
      key: 'maxDepthCm',
      label: 'Profundidade máxima',
      mandatory: criteria.maxDepthCm.mandatory,
      outcome: 'inactive',
      reason: 'Critério desativado.',
    });
  } else if (model.depthCm === null || !Number.isFinite(model.depthCm)) {
    checks.push({
      key: 'maxDepthCm',
      label: 'Profundidade máxima',
      mandatory: criteria.maxDepthCm.mandatory,
      outcome: 'pending',
      reason: 'Profundidade não informada.',
    });
  } else if (model.depthCm > criteria.maxDepthCm.value) {
    checks.push({
      key: 'maxDepthCm',
      label: 'Profundidade máxima',
      mandatory: criteria.maxDepthCm.mandatory,
      outcome: 'fail',
      reason: `Profundidade de ${formatCm(model.depthCm)} excede o limite de ${formatCm(criteria.maxDepthCm.value)}.`,
    });
  } else if (!isReliabilityAccepted(model.reliability.dimensions.reliability)) {
    checks.push({
      key: 'maxDepthCm',
      label: 'Profundidade máxima',
      mandatory: criteria.maxDepthCm.mandatory,
      outcome: 'pending',
      reason: `Profundidade (${formatCm(model.depthCm)}) sem fonte confirmada (${RELIABILITY_SHORT_LABELS[model.reliability.dimensions.reliability]}).`,
    });
  } else {
    checks.push({
      key: 'maxDepthCm',
      label: 'Profundidade máxima',
      mandatory: criteria.maxDepthCm.mandatory,
      outcome: 'pass',
      reason: `Profundidade de ${formatCm(model.depthCm)} dentro do limite (${formatCm(criteria.maxDepthCm.value)}).`,
    });
  }

  // 4. Freezer mínimo
  if (!criteria.minFreezerLiters.enabled) {
    checks.push({
      key: 'minFreezerLiters',
      label: 'Freezer mínimo',
      mandatory: criteria.minFreezerLiters.mandatory,
      outcome: 'inactive',
      reason: 'Critério desativado.',
    });
  } else if (model.freezerLiters === null || !Number.isFinite(model.freezerLiters)) {
    checks.push({
      key: 'minFreezerLiters',
      label: 'Freezer mínimo',
      mandatory: criteria.minFreezerLiters.mandatory,
      outcome: 'pending',
      reason: 'Capacidade do freezer não informada.',
    });
  } else if (model.freezerLiters < criteria.minFreezerLiters.value) {
    checks.push({
      key: 'minFreezerLiters',
      label: 'Freezer mínimo',
      mandatory: criteria.minFreezerLiters.mandatory,
      outcome: 'fail',
      reason: `Freezer de ${formatLiters(model.freezerLiters)} abaixo do mínimo de ${formatLiters(criteria.minFreezerLiters.value)}.`,
    });
  } else if (!isReliabilityAccepted(model.reliability.capacity.reliability)) {
    checks.push({
      key: 'minFreezerLiters',
      label: 'Freezer mínimo',
      mandatory: criteria.minFreezerLiters.mandatory,
      outcome: 'pending',
      reason: `Freezer (${formatLiters(model.freezerLiters)}) sem fonte confirmada (${RELIABILITY_SHORT_LABELS[model.reliability.capacity.reliability]}).`,
    });
  } else {
    checks.push({
      key: 'minFreezerLiters',
      label: 'Freezer mínimo',
      mandatory: criteria.minFreezerLiters.mandatory,
      outcome: 'pass',
      reason: `Freezer de ${formatLiters(model.freezerLiters)} atende ao mínimo de ${formatLiters(criteria.minFreezerLiters.value)}.`,
    });
  }

  // 5. Tensão desejada
  if (!criteria.desiredVoltage.enabled) {
    checks.push({
      key: 'desiredVoltage',
      label: 'Tensão elétrica',
      mandatory: criteria.desiredVoltage.mandatory,
      outcome: 'inactive',
      reason: 'Critério desativado.',
    });
  } else if (model.voltage === 'nao_informado') {
    checks.push({
      key: 'desiredVoltage',
      label: 'Tensão elétrica',
      mandatory: criteria.desiredVoltage.mandatory,
      outcome: 'pending',
      reason: 'Tensão elétrica não informada.',
    });
  } else {
    const desired = criteria.desiredVoltage.desiredVoltage;
    const matchesVoltage =
      model.voltage === desired ||
      model.voltage === 'bivolt';

    if (!matchesVoltage) {
      checks.push({
        key: 'desiredVoltage',
        label: 'Tensão elétrica',
        mandatory: criteria.desiredVoltage.mandatory,
        outcome: 'fail',
        reason: `Tensão ${model.voltage === 'outra' ? model.voltageCustom || 'outra' : model.voltage} incompatível com ${desired}.`,
      });
    } else if (!isReliabilityAccepted(model.reliability.electrical.reliability)) {
      checks.push({
        key: 'desiredVoltage',
        label: 'Tensão elétrica',
        mandatory: criteria.desiredVoltage.mandatory,
        outcome: 'pending',
        reason: `Tensão (${model.voltage}) sem fonte confirmada (${RELIABILITY_SHORT_LABELS[model.reliability.electrical.reliability]}).`,
      });
    } else {
      checks.push({
        key: 'desiredVoltage',
        label: 'Tensão elétrica',
        mandatory: criteria.desiredVoltage.mandatory,
        outcome: 'pass',
        reason: `Tensão ${model.voltage} compatível com ${desired}.`,
      });
    }
  }

  // 6. Orçamento máximo
  if (!criteria.maxBudgetBrl.enabled) {
    checks.push({
      key: 'maxBudgetBrl',
      label: 'Orçamento máximo',
      mandatory: criteria.maxBudgetBrl.mandatory,
      outcome: 'inactive',
      reason: 'Critério desativado.',
    });
  } else if (lowestPrice === null) {
    checks.push({
      key: 'maxBudgetBrl',
      label: 'Orçamento máximo',
      mandatory: criteria.maxBudgetBrl.mandatory,
      outcome: 'pending',
      reason: 'Nenhuma oferta com preço informada.',
    });
  } else if (lowestPrice > criteria.maxBudgetBrl.value) {
    checks.push({
      key: 'maxBudgetBrl',
      label: 'Orçamento máximo',
      mandatory: criteria.maxBudgetBrl.mandatory,
      outcome: 'fail',
      reason: `Menor preço encontrado (${formatCurrencyBrl(lowestPrice)}) acima do orçamento de ${formatCurrencyBrl(criteria.maxBudgetBrl.value)}.`,
    });
  } else if (!isReliabilityAccepted(model.reliability.commercial.reliability)) {
    checks.push({
      key: 'maxBudgetBrl',
      label: 'Orçamento máximo',
      mandatory: criteria.maxBudgetBrl.mandatory,
      outcome: 'pending',
      reason: `Preço (${formatCurrencyBrl(lowestPrice)}) sem fonte comercial confirmada (${RELIABILITY_SHORT_LABELS[model.reliability.commercial.reliability]}).`,
    });
  } else {
    checks.push({
      key: 'maxBudgetBrl',
      label: 'Orçamento máximo',
      mandatory: criteria.maxBudgetBrl.mandatory,
      outcome: 'pass',
      reason: `Menor preço (${formatCurrencyBrl(lowestPrice)}) dentro do orçamento de ${formatCurrencyBrl(criteria.maxBudgetBrl.value)}.`,
    });
  }

  // 7. Evaporador (avaliado de forma independente)
  checks.push(
    evaluateMaterialCriterion(
      'evaporatorMaterial',
      'Evaporador',
      model.evaporator,
      criteria.evaporatorMaterial
    )
  );

  // 8. Condensador (avaliado de forma independente)
  checks.push(
    evaluateMaterialCriterion(
      'condenserMaterial',
      'Condensador',
      model.condenser,
      criteria.condenserMaterial
    )
  );

  // 9. Tubulações internas (avaliado de forma independente)
  checks.push(
    evaluateMaterialCriterion(
      'internalPipingMaterial',
      'Tubulações internas',
      model.internalPiping,
      criteria.internalPipingMaterial
    )
  );

  // 10. Terminais e conexões (avaliado de forma independente das tubulações internas)
  checks.push(
    evaluateMaterialCriterion(
      'connectionsMaterial',
      'Terminais e conexões',
      model.connections,
      criteria.connectionsMaterial
    )
  );

  const eliminationReasons = checks
    .filter((c) => c.mandatory && c.outcome === 'fail')
    .map((c) => c.reason);

  const pendingReasons = checks
    .filter((c) => c.mandatory && c.outcome === 'pending')
    .map((c) => c.reason);

  const desirableWarnings = checks
    .filter((c) => !c.mandatory && (c.outcome === 'fail' || c.outcome === 'pending'))
    .map((c) => `${c.reason} (desejável)`);

  const passedReasons = checks
    .filter((c) => c.outcome === 'pass')
    .map((c) => c.reason);

  let status: EvaluationResult['status'] = 'aprovado';
  if (eliminationReasons.length > 0) {
    status = 'eliminado';
  } else if (pendingReasons.length > 0) {
    status = 'pendente';
  }

  return {
    status,
    checks,
    eliminationReasons,
    pendingReasons,
    desirableWarnings,
    passedReasons,
    lowestPrice,
  };
}
