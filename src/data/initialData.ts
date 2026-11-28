import {
  CircuitAssessment,
  ComponentSpec,
  FridgeModel,
  PurchaseCriteria,
  ReliabilityLevel,
  SectionReliability,
} from '../types/fridge';

export const DEFAULT_CRITERIA: PurchaseCriteria = {
  maxHeightCm: { enabled: true, mandatory: true, value: 192 },
  maxWidthCm: { enabled: true, mandatory: true, value: 85 },
  maxDepthCm: { enabled: true, mandatory: true, value: 92 },
  minFreezerLiters: { enabled: true, mandatory: true, value: 130 },
  desiredVoltage: { enabled: true, mandatory: true, desiredVoltage: '127V' },
  maxBudgetBrl: { enabled: true, mandatory: true, value: 4000 },
  evaporatorMaterial: {
    enabled: true,
    mandatory: false,
    allowedMaterials: ['cobre', 'aco', 'cobre_aco'],
  },
  condenserMaterial: {
    enabled: true,
    mandatory: false,
    allowedMaterials: ['cobre', 'aco', 'cobre_aco'],
  },
  internalPipingMaterial: {
    enabled: true,
    mandatory: true,
    allowedMaterials: ['cobre', 'aco', 'cobre_aco'],
  },
  connectionsMaterial: {
    enabled: true,
    mandatory: true,
    allowedMaterials: ['cobre', 'aco', 'cobre_aco'],
  },
};

export function createEmptyComponentSpec(
  material: ComponentSpec['material'] = 'nao_informado',
  reliability: ReliabilityLevel = 'nao_confirmada',
  notes = ''
): ComponentSpec {
  return {
    material,
    notes,
    reliability,
    sourceUrl: '',
  };
}

export function createEmptySectionReliability(
  reliability: ReliabilityLevel = 'nao_confirmada',
  notes = ''
): SectionReliability {
  return {
    reliability,
    sourceUrl: '',
    notes,
  };
}

export function createEmptyCircuitAssessment(): CircuitAssessment {
  return {
    classification: 'nao_avaliado',
    repairabilityNotes: '',
    bimetallicUnionNotes: '',
    confirmedFacts: '',
    hypothesesAndUnknowns: '',
    sourcesNote: '',
  };
}

export function createBlankFridgeModel(): FridgeModel {
  const now = new Date().toISOString();
  return {
    id: `fridge_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    favorite: false,
    isPreliminaryResearch: false,
    generalNotes: '',
    createdAt: now,
    updatedAt: now,

    manufacturer: '',
    commercialName: '',
    modelCode: '',
    variant: '',
    yearOrGeneration: '',
    color: '',
    officialUrl: '',
    storeUrls: [],
    imageUrl: '',

    totalLiters: null,
    refrigeratorLiters: null,
    freezerLiters: null,
    extraCompartmentsLiters: null,
    fridgeType: 'nao_informado',
    defrostSystem: 'nao_informado',

    heightCm: null,
    widthCm: null,
    depthCm: null,
    weightKg: null,

    evaporator: createEmptyComponentSpec(),
    condenser: createEmptyComponentSpec(),
    internalPiping: createEmptyComponentSpec(),
    capillaryTube: createEmptyComponentSpec(),
    connections: createEmptyComponentSpec(),
    circuitAssessment: createEmptyCircuitAssessment(),
    compressorType: 'nao_informado',
    compressorNotes: '',
    compressorReliability: 'nao_confirmada',
    compressorSourceUrl: '',
    refrigerantFluid: '',
    refrigerantNotes: '',
    refrigerantReliability: 'nao_confirmada',
    refrigerantSourceUrl: '',

    voltage: 'nao_informado',
    voltageCustom: '',
    monthlyKwh: null,
    energyRating: '',
    electricalNotes: '',

    offers: [],

    reliability: {
      capacity: createEmptySectionReliability(),
      dimensions: createEmptySectionReliability(),
      electrical: createEmptySectionReliability(),
      commercial: createEmptySectionReliability(),
    },
  };
}

const AUDIT_NOTE = 'Fonte preliminar do usuário; pendente de auditoria documental independente.';

function makeResearchedModel(
  id: string,
  index: number,
  partial: Partial<FridgeModel> & {
    manufacturer: string;
    commercialName: string;
    modelCode: string;
  }
): FridgeModel {
  const baseTimestamp = '2026-11-27T15:55:00.000Z';
  const ts = new Date(Date.parse(baseTimestamp) + index * 1000).toISOString();
  const blank = createBlankFridgeModel();

  return {
    ...blank,
    ...partial,
    id,
    favorite: false,
    isPreliminaryResearch: true,
    createdAt: ts,
    updatedAt: ts,
    evaporator:
      partial.evaporator ??
      createEmptyComponentSpec('nao_informado', 'nao_confirmada', AUDIT_NOTE),
    condenser:
      partial.condenser ??
      createEmptyComponentSpec('nao_informado', 'nao_confirmada', AUDIT_NOTE),
    internalPiping:
      partial.internalPiping ??
      createEmptyComponentSpec('nao_informado', 'nao_confirmada', AUDIT_NOTE),
    capillaryTube:
      partial.capillaryTube ??
      createEmptyComponentSpec('nao_informado', 'nao_confirmada', AUDIT_NOTE),
    connections:
      partial.connections ??
      createEmptyComponentSpec('nao_informado', 'nao_confirmada', AUDIT_NOTE),
    circuitAssessment: partial.circuitAssessment ?? createEmptyCircuitAssessment(),
    compressorReliability: 'nao_confirmada',
    refrigerantReliability: 'nao_confirmada',
    reliability: partial.reliability ?? {
      capacity: createEmptySectionReliability('nao_confirmada', AUDIT_NOTE),
      dimensions: createEmptySectionReliability('nao_confirmada', AUDIT_NOTE),
      electrical: createEmptySectionReliability('nao_confirmada', AUDIT_NOTE),
      commercial: createEmptySectionReliability('nao_confirmada', AUDIT_NOTE),
    },
  };
}

function makeOffer(
  id: string,
  store: string,
  price: number,
  url = ''
) {
  return {
    id,
    price,
    store,
    url,
    checkedAt: '2026-11-27',
    availability: 'disponivel' as const,
    productWarranty: '',
    compressorWarranty: '',
  };
}

function buildPanasonicCircuitSpecs(familyLabel: string, isVariant = false) {
  const variantCaveat = isVariant
    ? ` Dados herdados da pesquisa preliminar da família ${familyLabel}; confirmar código exato.`
    : '';

  return {
    evaporator: createEmptyComponentSpec(
      'aluminio',
      'nao_confirmada',
      `[Preliminar] Alumínio (aletado em compartimento frost free). Boa troca térmica e construção padrão sem evidência de defeito, mas exige proteção anticorrosiva adequada e técnica específica em caso de reparo.${variantCaveat}`
    ),
    condenser: createEmptyComponentSpec(
      'aco',
      'nao_confirmada',
      `[Preliminar] Aço embutido no gabinete. Aceitável se protegido contra oxidação externa; por ser embutido, eventual vazamento no condensador reduz o acesso direto e exige adaptação externa ou troca complexa.${variantCaveat}`
    ),
    internalPiping: createEmptyComponentSpec(
      'cobre_aco',
      'nao_confirmada',
      `[Preliminar] Tubulação de sucção e descarga predominantemente em aço, com trechos de cobre próximos ao compressor. Os trechos em cobre junto ao compressor facilitam brasagem e serviço de carga/troca; trechos em aço exigem atenção à proteção anticorrosiva.${variantCaveat}`
    ),
    capillaryTube: createEmptyComponentSpec(
      'nao_informado',
      'nao_confirmada',
      `[Desconhecido] Manuais do usuário não especificam o material do tubo capilar; requer consulta ao Manual de Serviço / Vista Explodida (Part List) restrita às autorizadas.${variantCaveat}`
    ),
    connections: createEmptyComponentSpec(
      'outro',
      'nao_confirmada',
      `[Hipótese técnica] Presença de transições aço-cobre próximas ao compressor e provável união cobre-alumínio ou aço-alumínio na interface do evaporador. Método de união (anéis Lokring ou solda foscoper/prata com fluxo) não consta no manual do usuário e exige Manual de Serviço / Part List.${variantCaveat}`
    ),
    circuitAssessment: {
      classification: 'aceitavel_com_ressalvas' as const,
      repairabilityNotes:
        'Reparabilidade moderada: trechos em cobre próximos ao compressor facilitam acesso à área de serviço, porém o condensador embutido em aço e o evaporador em alumínio tornam a localização e correção de vazamentos internos mais trabalhosa; part numbers de reposição pendentes.',
      bimetallicUnionNotes:
        'Pendente de vista explodida/Manual de Serviço (Panasonic CS): verificar o método de união entre o evaporador e a linha de sucção/capilar (Lokring vs. brasagem bimetálica) e proteção contra umidade.',
      confirmedFacts:
        'Pesquisa preliminar indica evaporador em alumínio, condensador em aço embutido e linhas de sucção/descarga predominantemente em aço com trechos de cobre próximos ao compressor.',
      hypothesesAndUnknowns:
        'Desconhecidos: material do tubo capilar, método exato das uniões bimetálicas (Lokring vs. solda foscoper/prata) e part numbers de reposição — itens ausentes do manual do usuário e restritos a Manuais de Serviço / Part Lists.',
      sourcesNote:
        'Pesquisa preliminar do usuário; pendente de validação via manual de serviço e catálogo oficial de peças.',
    },
  };
}

function buildLgCircuitSpecs(
  familyLabel: string,
  condenserNote: string,
  isExactCodeConfirmed = true
) {
  if (!isExactCodeConfirmed) {
    return {
      evaporator: createEmptyComponentSpec(
        'nao_informado',
        'nao_confirmada',
        `[Desconhecido] Sem confirmação para o código exato (não presumir identidade com ${familyLabel}).`
      ),
      condenser: createEmptyComponentSpec(
        'nao_informado',
        'nao_confirmada',
        `[Desconhecido] Sem confirmação para o código exato (não presumir identidade com ${familyLabel}).`
      ),
      internalPiping: createEmptyComponentSpec(
        'nao_informado',
        'nao_confirmada',
        `[Desconhecido] Tubulação de sucção e descarga não confirmada para o código exato.`
      ),
      capillaryTube: createEmptyComponentSpec(
        'nao_informado',
        'nao_confirmada',
        `[Desconhecido] Material do tubo capilar não informado.`
      ),
      connections: createEmptyComponentSpec(
        'nao_informado',
        'nao_confirmada',
        `[Desconhecido] Conexões e eventuais uniões entre metais distintos não verificadas.`
      ),
      circuitAssessment: {
        classification: 'nao_avaliado' as const,
        repairabilityNotes:
          'Informações insuficientes para avaliar reparabilidade, localização de vazamentos ou catálogo de peças deste código exato.',
        bimetallicUnionNotes:
          'Não avaliado: sem dados confirmados sobre uniões cobre-alumínio ou aço-alumínio nesta variante.',
        confirmedFacts: `Vínculo preliminar de família com ${familyLabel}.`,
        hypothesesAndUnknowns:
          'Todos os materiais do circuito frigorífico para este código exato permanecem desconhecidos até auditoria documental.',
        sourcesNote: 'Pesquisa preliminar do usuário; pendente de confirmação para o código exato.',
      },
    };
  }

  return {
    evaporator: createEmptyComponentSpec(
      'aluminio',
      'nao_confirmada',
      '[Preliminar] Alumínio aletado em compartimento frost free. Construção usual com boa eficiência térmica; sem evidência de defeito, porém requer cuidados de proteção contra corrosão e técnica adequada em eventuais reparos.'
    ),
    condenser: createEmptyComponentSpec(
      'aco',
      'nao_confirmada',
      `[Preliminar] ${condenserNote} Aceitável quando há pintura/proteção anticorrosiva adequada e acesso para substituição.`
    ),
    internalPiping: createEmptyComponentSpec(
      'outro',
      'nao_confirmada',
      '[Preliminar] Tubulação de sucção e descarga em aço/alumínio. Aceitável mediante proteção anticorrosiva nas linhas expostas; reparos exigem solda apropriada para alumínio ou conexões mecânicas dedicadas.'
    ),
    capillaryTube: createEmptyComponentSpec(
      'nao_informado',
      'nao_confirmada',
      '[Desconhecido] Material e especificação do tubo capilar não confirmados em documentação técnica.'
    ),
    connections: createEmptyComponentSpec(
      'nao_informado',
      'nao_confirmada',
      '[Hipótese técnica] Em circuitos com tubulação aço/alumínio e compressor/filtro secador, investigar presença de uniões cobre-alumínio ou aço-alumínio (Lokring/brasagem bimetálica) e proteção contra corrosão galvânica.'
    ),
    circuitAssessment: {
      classification: 'aceitavel_com_ressalvas' as const,
      repairabilityNotes:
        condenserNote.includes('ACG73426019')
          ? 'Reparabilidade moderada com ressalvas: referência de peça do condensador (ACG73426019) facilita eventual reposição do condensador, mas a presença de alumínio na tubulação e no evaporador exige ferramental/técnica específica para localizar e reparar vazamentos.'
          : 'Reparabilidade moderada com ressalvas: condensador em aço aceitável, porém tubulação aço/alumínio e evaporador de alumínio exigem cuidado técnico na localização de vazamentos e reposição de componentes.',
      bimetallicUnionNotes:
        'Verificar em catálogo de peças/manual técnico o método de união entre o filtro secador/compressor (cobre ou aço) e as linhas de alumínio para descartar vulnerabilidade a corrosão galvânica.',
      confirmedFacts: `Pesquisa preliminar registra evaporador em alumínio aletado, ${condenserNote} e linhas de sucção/descarga em aço/alumínio.`,
      hypothesesAndUnknowns:
        'Desconhecidos: material do tubo capilar, método exato das uniões bimetálicas, tipo de proteção anticorrosiva nas dobras do alumínio e confirmação oficial em manual de serviço.',
      sourcesNote:
        condenserNote.includes('ACG73426019')
          ? 'Pesquisa preliminar do usuário com referência de peça do condensador (ACG73426019); demais itens pendentes de auditoria documental.'
          : 'Pesquisa preliminar do usuário; pendente de auditoria documental independente.',
    },
  };
}

function buildEmbeddedSteelAlumCircuitSpecs(brandFamily: string, extraNote = '') {
  return {
    evaporator: createEmptyComponentSpec(
      'aluminio',
      'nao_confirmada',
      `[Preliminar] Alumínio aletado em compartimento frost free. Não indica defeito por si só; avaliar vedação contra umidade e dificuldade de reparo.${extraNote}`
    ),
    condenser: createEmptyComponentSpec(
      'aco',
      'nao_confirmada',
      `[Preliminar] Aço embutido no gabinete. Aceitável se protegido contra corrosão, porém embutimento limita inspeção visual e reparo direto em caso de vazamento.${extraNote}`
    ),
    internalPiping: createEmptyComponentSpec(
      'nao_informado',
      'nao_confirmada',
      `[Desconhecido] Tubulação de sucção e descarga não especificada/declarada oficialmente na família ${brandFamily}.`
    ),
    capillaryTube: createEmptyComponentSpec(
      'nao_informado',
      'nao_confirmada',
      '[Desconhecido] Material e especificação do tubo capilar não informados.'
    ),
    connections: createEmptyComponentSpec(
      'nao_informado',
      'nao_confirmada',
      '[Hipótese técnica] Possíveis uniões cobre-alumínio ou aço-alumínio na transição do evaporador/compressor; método de união e risco de corrosão galvânica não documentados.'
    ),
    circuitAssessment: {
      classification: 'aceitavel_com_ressalvas' as const,
      repairabilityNotes:
        'Reparabilidade limitada/parcialmente desconhecida: condensador embutido em aço e evaporador em alumínio elevam a complexidade de intervenção em vazamentos internos; disponibilidade de peças e material das linhas de sucção/descarga ainda não confirmados.',
      bimetallicUnionNotes:
        'Pendente de investigação: não há informação sobre uniões cobre-alumínio, uso de anéis Lokring, luvas termorretráteis ou proteção contra corrosão galvânica.',
      confirmedFacts: `Pesquisa preliminar da família ${brandFamily} indica evaporador de alumínio aletado e condensador em aço embutido.`,
      hypothesesAndUnknowns:
        'Desconhecidos: material da tubulação de sucção e descarga, material do tubo capilar, método de união entre metais distintos e fontes oficiais de serviço.',
      sourcesNote:
        'Pesquisa preliminar do usuário; pendente de auditoria documental independente.',
    },
  };
}

export function createInitialModels(): FridgeModel[] {
  const panasonicBB64 = buildPanasonicCircuitSpecs('BB64');
  const lg659Bsb = buildLgCircuitSpecs(
    'GC-B659BSB',
    'Condensador em aço (referência de peça ACG73426019).'
  );
  const lg659Bsb1 = buildLgCircuitSpecs('GC-B659BSB', '', false);
  const lg659Nsm = buildLgCircuitSpecs('GC-B659NSM', 'Condensador em aço.');
  const mideaRt650 = buildEmbeddedSteelAlumCircuitSpecs('Midea RT650');
  const lg569Nqlc = buildLgCircuitSpecs('GC-B569NQLC', 'Condensador em aço.');
  const electroluxIt70 = buildEmbeddedSteelAlumCircuitSpecs('Electrolux IT70');
  const panasonicBB41 = buildPanasonicCircuitSpecs('BB41');
  const panasonicBB41Var = buildPanasonicCircuitSpecs('BB41', true);
  const brastempBre66 = buildEmbeddedSteelAlumCircuitSpecs('Brastemp BRE66AK');
  const panasonicBB65 = buildPanasonicCircuitSpecs('BB65');
  const panasonicBB65Var = buildPanasonicCircuitSpecs('BB65', true);

  return [
    // 1. Panasonic BB64 PV1B (460 L)
    makeResearchedModel('seed_panasonic_nr_bb64pv1b', 0, {
      manufacturer: 'Panasonic',
      commercialName: 'BB64 Inverse',
      modelCode: 'NR-BB64PV1B',
      variant: 'Família BB64 (Revisão PV1 · 460 L) · EAN 7896067228135',
      color: 'Preta Black Inox Look',
      fridgeType: 'inverse',
      defrostSystem: 'frost_free',
      totalLiters: 460,
      refrigeratorLiters: 309,
      freezerLiters: 151,
      heightCm: 185.3,
      widthCm: 69.4,
      depthCm: 76,
      compressorType: 'inverter',
      compressorNotes: `Inverter. ${AUDIT_NOTE}`,
      refrigerantFluid: 'R600a',
      refrigerantReliability: 'secundaria',
      refrigerantNotes: 'Fluido refrigerante R600a confirmado em ficha técnica/comercial da revisão PV1.',
      monthlyKwh: 36.2,
      voltage: '127V',
      offers: [
        makeOffer(
          'offer_bb64pv1b_comprasmj',
          'COMPRAS M J LTDA',
          5499,
          'https://comprasdomeujeito.com.br/comprar/produto/geladeira-panasonic-bb64-black-inox-look-inverse-frost-free-460l-inverter-a------nr-bb64pv1b-60301'
        ),
      ],
      ...panasonicBB64,
      circuitAssessment: {
        ...panasonicBB64.circuitAssessment,
        confirmedFacts: `${panasonicBB64.circuitAssessment.confirmedFacts} Confirmado sistema Frost Free e fluido refrigerante R600a.`,
      },
      reliability: {
        capacity: createEmptySectionReliability('secundaria', '460 L (309 L refrigerador / 151 L freezer) e Frost Free confirmados na revisão PV1.'),
        dimensions: createEmptySectionReliability('nao_confirmada', AUDIT_NOTE),
        electrical: createEmptySectionReliability('nao_confirmada', `36,2 kWh/mês e 127 V. ${AUDIT_NOTE}`),
        commercial: createEmptySectionReliability('secundaria', 'Oferta registrada em loja online (COMPRAS M J LTDA a R$ 5.499,00, acima do orçamento).'),
      },
      generalNotes:
        'EAN: 7896067228135. Confirmado: 460 L (309 L / 151 L), 36,2 kWh/mês, Frost Free e R600a. A revisão PV2 de 475 L foi identificada pelos códigos NR-BB64PV2X e NR-BB64PV2B (cadastrados separadamente).',
    }),

    // 2. LG GCB659
    makeResearchedModel('seed_lg_gc_b659bsb', 1, {
      manufacturer: 'LG',
      commercialName: 'GC-B659BSB',
      modelCode: 'GC-B659BSB',
      variant: 'Acabamento GC-B659BSB.ANSFSB · EAN 8806098423897',
      color: 'Aço escovado',
      totalLiters: 451,
      refrigeratorLiters: 329,
      freezerLiters: 122,
      heightCm: 185,
      widthCm: 70.5,
      depthCm: 74,
      compressorType: 'inverter',
      compressorNotes: `Linear Inverter. ${AUDIT_NOTE}`,
      monthlyKwh: 33.3,
      voltage: 'nao_informado',
      electricalNotes: '127 V e 220 V, conforme variante.',
      ...lg659Bsb,
      generalNotes:
        'Origem: Pesquisa preliminar do usuário. Código de acabamento: GC-B659BSB.ANSFSB. EAN: 8806098423897. Tensão 127 V e 220 V conforme variante. Dados técnicos pendentes de auditoria documental independente.',
      reliability: {
        capacity: createEmptySectionReliability('nao_confirmada', AUDIT_NOTE),
        dimensions: createEmptySectionReliability('nao_confirmada', AUDIT_NOTE),
        electrical: createEmptySectionReliability(
          'nao_confirmada',
          `127 V e 220 V conforme variante. ${AUDIT_NOTE}`
        ),
        commercial: createEmptySectionReliability('nao_confirmada', AUDIT_NOTE),
      },
    }),

    // 3. Variante LG GC-B659BSB1
    makeResearchedModel('seed_lg_gc_b659bsb1', 2, {
      manufacturer: 'LG',
      commercialName: 'GC-B659BSB1',
      modelCode: 'GC-B659BSB1',
      variant: 'GC-B659BSB1.ANSGSBS · Família GC-B659BSB',
      totalLiters: 451,
      refrigeratorLiters: 329,
      freezerLiters: 122,
      widthCm: 70.5,
      voltage: 'nao_informado',
      electricalNotes: 'Versões em 127 V ou 220 V.',
      offers: [
        makeOffer(
          'offer_gcb659bsb1_paodeacucar',
          'Pão de Açúcar',
          7999,
          'https://www.paodeacucar.com/produto/1447086?storeId=461&isGoogleShopping=true'
        ),
      ],
      ...lg659Bsb1,
      reliability: {
        capacity: createEmptySectionReliability(
          'fabricante',
          '451 L (329 L refrigerador / 122 L freezer) confirmados pela ficha técnica do fabricante e base Topten Brasil.'
        ),
        dimensions: createEmptySectionReliability(
          'fabricante',
          'Largura de 70,5 cm confirmada em ficha técnica/Topten; altura e profundidade ainda não confirmadas especificamente.'
        ),
        electrical: createEmptySectionReliability('nao_confirmada', 'Versões em 127 V ou 220 V.'),
        commercial: createEmptySectionReliability(
          'secundaria',
          'Oferta registrada no Pão de Açúcar por R$ 7.999,00.'
        ),
      },
      generalNotes:
        'Código completo GC-B659BSB1.ANSGSBS. Ficha técnica do fabricante e programa Topten Brasil confirmam 451 L (329 L refrigerador / 122 L freezer) e largura de 70,5 cm — eliminada pelos mesmos critérios da GC-B659BSB (freezer de 122 L < 130 L e preço acima de R$ 4.000).',
    }),

    // 4. LG GCB659 NSM
    makeResearchedModel('seed_lg_gc_b659nsm', 3, {
      manufacturer: 'LG',
      commercialName: 'GC-B659NSM',
      modelCode: 'GC-B659NSM',
      variant: 'Família GC-B659',
      color: 'Prata',
      totalLiters: 451,
      refrigeratorLiters: 329,
      freezerLiters: 122,
      heightCm: 185,
      widthCm: 70,
      depthCm: 70,
      compressorType: 'inverter',
      compressorNotes: `Inverter. ${AUDIT_NOTE}`,
      monthlyKwh: 35.3,
      voltage: '127V',
      ...lg659Nsm,
      generalNotes:
        'Origem: Pesquisa preliminar do usuário. Dados técnicos pendentes de auditoria documental independente.',
    }),

    // 5. Midea RT650 branca
    makeResearchedModel('seed_midea_md_rt650evd013', 4, {
      manufacturer: 'Midea',
      commercialName: 'MD-RT650EVD013',
      modelCode: 'MD-RT650EVD013',
      variant: 'Família Midea RT650 (Branca)',
      color: 'Branca',
      totalLiters: 491,
      refrigeratorLiters: 363,
      freezerLiters: 128,
      extraCompartmentsLiters: 45,
      heightCm: 185,
      widthCm: 70,
      depthCm: 71.4,
      compressorType: 'inverter',
      compressorNotes: `Inverter. ${AUDIT_NOTE}`,
      monthlyKwh: 47,
      voltage: 'bivolt',
      electricalNotes: 'Bivolt 127/220 V.',
      ...mideaRt650,
      generalNotes:
        'Origem: Pesquisa preliminar do usuário. Compartimento Extra Freezer de 45 L incluído na capacidade do refrigerador conforme levantamento. Dados técnicos pendentes de auditoria documental independente.',
    }),

    // 6. Midea RT650 preta
    makeResearchedModel('seed_midea_md_rt650evk013', 5, {
      manufacturer: 'Midea',
      commercialName: 'MD-RT650EVK013',
      modelCode: 'MD-RT650EVK013',
      variant: 'Família Midea RT650 (Preta)',
      color: 'Preta',
      totalLiters: 491,
      refrigeratorLiters: 363,
      freezerLiters: 128,
      heightCm: 185,
      widthCm: 70,
      depthCm: 71.4,
      compressorType: 'inverter',
      compressorNotes: `Inverter. ${AUDIT_NOTE}`,
      monthlyKwh: 47,
      voltage: 'bivolt',
      ...mideaRt650,
      generalNotes:
        'Origem: Pesquisa preliminar do usuário. Dados técnicos pendentes de auditoria documental independente.',
    }),

    // 7. Midea RT650 inox
    makeResearchedModel('seed_midea_md_rt650evk463', 6, {
      manufacturer: 'Midea',
      commercialName: 'MD-RT650EVK463',
      modelCode: 'MD-RT650EVK463',
      variant: 'Família Midea RT650 (Inox)',
      color: 'Inox',
      totalLiters: 491,
      refrigeratorLiters: 363,
      freezerLiters: 128,
      heightCm: 185,
      widthCm: 70,
      depthCm: 71.4,
      compressorType: 'inverter',
      compressorNotes: `Inverter. ${AUDIT_NOTE}`,
      monthlyKwh: 47,
      voltage: 'bivolt',
      ...mideaRt650,
      generalNotes:
        'Origem: Pesquisa preliminar do usuário. Dados técnicos pendentes de auditoria documental independente.',
    }),

    // 8. LG GCB569
    makeResearchedModel('seed_lg_gc_b569nqlc', 7, {
      manufacturer: 'LG',
      commercialName: 'GC-B569NQLC',
      modelCode: 'GC-B569NQLC',
      variant: 'Família GC-B569NQLC',
      color: 'Inox',
      totalLiters: 451,
      refrigeratorLiters: 329,
      freezerLiters: 122,
      heightCm: 185,
      widthCm: 70.5,
      depthCm: 74,
      compressorType: 'inverter',
      compressorNotes: `Smart Inverter. ${AUDIT_NOTE}`,
      monthlyKwh: 35.3,
      voltage: '127V',
      ...lg569Nqlc,
      generalNotes:
        'Origem: Pesquisa preliminar do usuário. Dados técnicos pendentes de auditoria documental independente.',
    }),

    // 9. Variante LG GC-B569NQL2
    makeResearchedModel('seed_lg_gc_b569nql2', 8, {
      manufacturer: 'LG',
      commercialName: 'GC-B569NQL2',
      modelCode: 'GC-B569NQL2',
      variant: 'Variante 220 V vinculada à família GC-B569NQLC',
      voltage: '220V',
      electricalNotes: 'Versão 220 V da família GC-B569NQLC.',
      evaporator: createEmptyComponentSpec(
        'aluminio',
        'nao_confirmada',
        '[Hipótese de família] Referência preliminar da família GC-B569NQLC (alumínio aletado); confirmar construção específica para o código exato 220 V.'
      ),
      condenser: createEmptyComponentSpec(
        'nao_informado',
        'nao_confirmada',
        '[Desconhecido] Condensador não confirmado diretamente para o código GC-B569NQL2 (na família base: aço).'
      ),
      internalPiping: createEmptyComponentSpec(
        'nao_informado',
        'nao_confirmada',
        '[Desconhecido] Tubulação de sucção e descarga não confirmada para o código GC-B569NQL2.'
      ),
      capillaryTube: createEmptyComponentSpec(
        'nao_informado',
        'nao_confirmada',
        '[Desconhecido] Tubo capilar não informado (pode diferir em versão 220 V).'
      ),
      connections: createEmptyComponentSpec(
        'nao_informado',
        'nao_confirmada',
        '[Desconhecido] Conexões e uniões bimetálicas não verificadas para o código exato.'
      ),
      circuitAssessment: {
        classification: 'nao_avaliado',
        repairabilityNotes:
          'Informações insuficientes para o código exato GC-B569NQL2; não presumir total identidade com GC-B569NQLC sem documentação técnica.',
        bimetallicUnionNotes:
          'Não avaliado: verificar na versão 220 V se o método de união e o circuito repetem a família GC-B569NQLC.',
        confirmedFacts: 'Versão 220 V vinculada à família LG GC-B569NQLC.',
        hypothesesAndUnknowns:
          'Hipótese de evaporador de alumínio herdada da família; condensador, sucção/descarga, capilar e uniões do código exato seguem desconhecidos.',
        sourcesNote: 'Pesquisa preliminar do usuário; pendente de confirmação para o código exato.',
      },
      generalNotes:
        'Origem: Pesquisa preliminar do usuário. Variante 220 V vinculada à família GC-B569NQLC. Demais campos técnicos mantidos sem presunção até validação documental do código exato.',
    }),

    // 10. Electrolux IT70
    makeResearchedModel('seed_electrolux_it70', 9, {
      manufacturer: 'Electrolux',
      commercialName: 'IT70',
      modelCode: 'IT70',
      variant: 'Família Electrolux IT70',
      color: 'Branca',
      totalLiters: 481,
      refrigeratorLiters: 352,
      freezerLiters: 129,
      heightCm: 189,
      widthCm: 70.5,
      depthCm: 76,
      compressorType: 'inverter',
      compressorNotes: `Inverter. ${AUDIT_NOTE}`,
      monthlyKwh: 36.4,
      voltage: 'bivolt',
      electricalNotes: 'SmartBivolt 127/220 V.',
      ...electroluxIt70,
      generalNotes:
        'Origem: Pesquisa preliminar do usuário. Dados técnicos pendentes de auditoria documental independente.',
    }),

    // 11. Electrolux IT70S
    makeResearchedModel('seed_electrolux_it70s', 10, {
      manufacturer: 'Electrolux',
      commercialName: 'IT70S',
      modelCode: 'IT70S',
      variant: 'Variante Inox Look vinculada à família IT70',
      color: 'Inox Look',
      totalLiters: 481,
      refrigeratorLiters: 352,
      freezerLiters: 129,
      heightCm: 189,
      widthCm: 70.5,
      depthCm: 76,
      compressorType: 'inverter',
      compressorNotes: `Inverter (dados preliminares da IT70). ${AUDIT_NOTE}`,
      monthlyKwh: 36.4,
      voltage: 'bivolt',
      electricalNotes: 'SmartBivolt 127/220 V (dados preliminares da IT70).',
      ...buildEmbeddedSteelAlumCircuitSpecs(
        'Electrolux IT70',
        ' Base preliminar herdada da IT70; confirmar para IT70S.'
      ),
      generalNotes:
        'Origem: Pesquisa preliminar do usuário. Utiliza as mesmas especificações preliminares da Electrolux IT70 (exceto cor Inox Look), sem presumir diferenças técnicas sem documentação.',
    }),

    // 12. Panasonic BB41 Black Glass
    makeResearchedModel('seed_panasonic_nr_bb41gv2b', 11, {
      manufacturer: 'Panasonic',
      commercialName: 'NR-BB41GV2B',
      modelCode: 'NR-BB41GV2B',
      variant: 'Família BB41 (Black Glass) · NR-BB41GV2BA (127 V) / NR-BB41GV2BB (220 V)',
      color: 'Black Glass',
      defrostSystem: 'frost_free',
      totalLiters: 407,
      refrigeratorLiters: 270,
      freezerLiters: 137,
      heightCm: 186,
      widthCm: 60,
      depthCm: 76,
      compressorType: 'inverter',
      compressorNotes: `Inverter. ${AUDIT_NOTE}`,
      refrigerantFluid: 'R600a',
      refrigerantReliability: 'oficial',
      refrigerantNotes:
        'Confirmado R600a no manual unificado oficial NR-BB41GV2.pdf (portal de suporte Zendesk Panasonic Brasil).',
      monthlyKwh: 26.7,
      energyRating: 'A (nova tabela Inmetro)',
      voltage: 'nao_informado',
      electricalNotes:
        'Códigos exatos: NR-BB41GV2BA (127 V) e NR-BB41GV2BB (220 V). Consumo de 26,7 kWh/mês (selo A na nova tabela Inmetro). Fonte: manual oficial NR-BB41GV2.pdf.',
      offers: [
        makeOffer(
          'offer_bb41gv2b_fastshop',
          'Fast Shop',
          3571.06,
          'https://secure3.fastshop.com.br/geladeira-panasonic-frost-free-407l-a-black-glass---nr-bb41gv2b-152121/p?idsku=161873'
        ),
        makeOffer(
          'offer_bb41gv2b_livelo',
          'Livelo',
          3799,
          'https://www.livelo.com.br/shopping/geladeira-intuitive-panasonic-bb41-frost-free-inverter-407l-black-glass-nr-bb41gv2b/produto/PRD5145800?skuId=SKU6522916'
        ),
      ],
      ...panasonicBB41,
      circuitAssessment: {
        ...panasonicBB41.circuitAssessment,
        confirmedFacts: `${panasonicBB41.circuitAssessment.confirmedFacts} Manual oficial NR-BB41GV2.pdf confirma sistema Frost Free e fluido refrigerante R600a.`,
        sourcesNote:
          'Manual unificado oficial NR-BB41GV2.pdf (Zendesk Panasonic Brasil) confirma capacidades, consumo, Frost Free e R600a; materiais do circuito seguem pendentes de Manual de Serviço / Part List.',
      },
      reliability: {
        capacity: createEmptySectionReliability(
          'oficial',
          '407 L (270 L refrigerador / 137 L freezer) e Frost Free confirmados no manual unificado oficial NR-BB41GV2.pdf.'
        ),
        dimensions: createEmptySectionReliability('nao_confirmada', AUDIT_NOTE),
        electrical: createEmptySectionReliability(
          'oficial',
          '26,7 kWh/mês (Selo A) e nomenclatura A = 127 V (NR-BB41GV2BA) / B = 220 V (NR-BB41GV2BB) confirmados no manual NR-BB41GV2.pdf.'
        ),
        commercial: createEmptySectionReliability(
          'secundaria',
          'Ofertas dentro do teto: Fast Shop (R$ 3.571,06) e Livelo (R$ 3.799,00).'
        ),
      },
      generalNotes:
        'Manual oficial NR-BB41GV2.pdf confirma 407 L (270 L / 137 L), 26,7 kWh/mês (Selo A), Frost Free, R600a e códigos NR-BB41GV2BA (127 V) / NR-BB41GV2BB (220 V). Materiais do tubo capilar e uniões exigem Manual de Serviço/Part List.',
    }),

    // 13. Variante Panasonic NR-BB41PV2T
    makeResearchedModel('seed_panasonic_nr_bb41pv2t', 12, {
      manufacturer: 'Panasonic',
      commercialName: 'NR-BB41PV2T',
      modelCode: 'NR-BB41PV2T',
      variant: 'Família BB41 (Titânio) · NR-BB41PV2TA (127 V) / NR-BB41PV2TB (220 V)',
      color: 'Titânio',
      defrostSystem: 'frost_free',
      totalLiters: 407,
      refrigeratorLiters: 270,
      freezerLiters: 137,
      heightCm: 186,
      widthCm: 60,
      depthCm: 76,
      compressorType: 'inverter',
      compressorNotes: `Inverter (família BB41). ${AUDIT_NOTE}`,
      refrigerantFluid: 'R600a',
      refrigerantReliability: 'oficial',
      refrigerantNotes:
        'Confirmado R600a no manual unificado oficial NR-BB41GV2.pdf (portal de suporte Zendesk Panasonic Brasil).',
      monthlyKwh: 26.7,
      energyRating: 'A (nova tabela Inmetro)',
      voltage: 'nao_informado',
      electricalNotes:
        'Códigos exatos: NR-BB41PV2TA (127 V) e NR-BB41PV2TB (220 V). Consumo de 26,7 kWh/mês (selo A). Fonte: manual oficial NR-BB41GV2.pdf.',
      offers: [
        makeOffer(
          'offer_bb41pv2t_livelo',
          'Livelo',
          3499,
          'https://www.livelo.com.br/shopping/geladeira-intuitive-panasonic-bb41-frost-free-inverter-407l-titanio-nr-bb41pv2t/produto/PRD5145799?skuId=SKU6522915'
        ),
        makeOffer(
          'offer_bb41pv2t_fastshop_220',
          'Fast Shop (versão 220 V)',
          3575.88,
          'https://secure3.fastshop.com.br/refrigerador-panasonic-frost-free-407-litros-inverter-titanio-bb41---220-volts-179466/p?idsku=189702'
        ),
      ],
      ...panasonicBB41Var,
      circuitAssessment: {
        ...panasonicBB41Var.circuitAssessment,
        confirmedFacts: `${panasonicBB41Var.circuitAssessment.confirmedFacts} Manual oficial NR-BB41GV2.pdf confirma sistema Frost Free e fluido refrigerante R600a.`,
        sourcesNote:
          'Manual unificado oficial NR-BB41GV2.pdf confirma capacidades, consumo, Frost Free e R600a; materiais do circuito seguem pendentes de Manual de Serviço / Part List.',
      },
      reliability: {
        capacity: createEmptySectionReliability(
          'oficial',
          '407 L (270 L refrigerador / 137 L freezer) e Frost Free confirmados no manual unificado oficial NR-BB41GV2.pdf.'
        ),
        dimensions: createEmptySectionReliability('nao_confirmada', AUDIT_NOTE),
        electrical: createEmptySectionReliability(
          'oficial',
          '26,7 kWh/mês (Selo A) e nomenclatura A = 127 V (NR-BB41PV2TA) / B = 220 V (NR-BB41PV2TB) confirmados no manual NR-BB41GV2.pdf.'
        ),
        commercial: createEmptySectionReliability(
          'secundaria',
          'Ofertas dentro do teto: Livelo (R$ 3.499,00) e Fast Shop 220 V (R$ 3.575,88).'
        ),
      },
      generalNotes:
        'Manual oficial NR-BB41GV2.pdf confirma 407 L (270 L / 137 L), 26,7 kWh/mês (Selo A), Frost Free, R600a e códigos NR-BB41PV2TA (127 V) / NR-BB41PV2TB (220 V). Materiais do tubo capilar e uniões exigem Manual de Serviço/Part List.',
    }),

    // 14. Variante Panasonic NR-BB41PV2X
    makeResearchedModel('seed_panasonic_nr_bb41pv2x', 13, {
      manufacturer: 'Panasonic',
      commercialName: 'NR-BB41PV2X',
      modelCode: 'NR-BB41PV2X',
      variant: 'Família BB41 (Aço escovado) · NR-BB41PV2XA (127 V) / NR-BB41PV2XB (220 V)',
      color: 'Aço escovado',
      defrostSystem: 'frost_free',
      totalLiters: 407,
      refrigeratorLiters: 270,
      freezerLiters: 137,
      heightCm: 186,
      widthCm: 60,
      depthCm: 76,
      compressorType: 'inverter',
      compressorNotes: `Inverter (família BB41). ${AUDIT_NOTE}`,
      refrigerantFluid: 'R600a',
      refrigerantReliability: 'oficial',
      refrigerantNotes:
        'Confirmado R600a no manual unificado oficial NR-BB41GV2.pdf (portal de suporte Zendesk Panasonic Brasil).',
      monthlyKwh: 26.7,
      energyRating: 'A (nova tabela Inmetro)',
      voltage: 'nao_informado',
      electricalNotes:
        'Códigos exatos: NR-BB41PV2XA (127 V) e NR-BB41PV2XB (220 V), além de listagens comerciais como bivolt. Consumo de 26,7 kWh/mês (selo A). Fonte: manual oficial NR-BB41GV2.pdf.',
      offers: [
        makeOffer('offer_bb41pv2x_panasonic_127', 'Loja Oficial Panasonic (127 V)', 3899, ''),
        makeOffer(
          'offer_bb41pv2x_livelo',
          'Livelo',
          3999,
          'https://www.livelo.com.br/shopping/geladeira-intuitive-panasonic-bb41-frost-free-inverter-407l-aco-escovado-nr-bb41pv2x/produto/PRD5645829?skuId=SKU7268989'
        ),
      ],
      ...panasonicBB41Var,
      circuitAssessment: {
        ...panasonicBB41Var.circuitAssessment,
        confirmedFacts: `${panasonicBB41Var.circuitAssessment.confirmedFacts} Manual oficial NR-BB41GV2.pdf confirma sistema Frost Free e fluido refrigerante R600a.`,
        sourcesNote:
          'Manual unificado oficial NR-BB41GV2.pdf confirma capacidades, consumo, Frost Free e R600a; materiais do circuito seguem pendentes de Manual de Serviço / Part List.',
      },
      reliability: {
        capacity: createEmptySectionReliability(
          'oficial',
          '407 L (270 L refrigerador / 137 L freezer) e Frost Free confirmados no manual unificado oficial NR-BB41GV2.pdf.'
        ),
        dimensions: createEmptySectionReliability('nao_confirmada', AUDIT_NOTE),
        electrical: createEmptySectionReliability(
          'oficial',
          '26,7 kWh/mês (Selo A) e códigos NR-BB41PV2XA (127 V) / NR-BB41PV2XB (220 V) confirmados no manual NR-BB41GV2.pdf (há também listagens comerciais bivolt).'
        ),
        commercial: createEmptySectionReliability(
          'oficial',
          'Loja Oficial Panasonic (127 V a R$ 3.899,00) e Livelo (R$ 3.999,00).'
        ),
      },
      generalNotes:
        'Manual oficial NR-BB41GV2.pdf confirma 407 L (270 L / 137 L), 26,7 kWh/mês (Selo A), Frost Free, R600a e códigos NR-BB41PV2XA (127 V) / NR-BB41PV2XB (220 V), com anúncios também como bivolt. Materiais do tubo capilar e uniões exigem Manual de Serviço/Part List.',
    }),

    // 15. Brastemp BRE66AK
    makeResearchedModel('seed_brastemp_bre66ak', 14, {
      manufacturer: 'Brastemp',
      commercialName: 'BRE66AK',
      modelCode: 'BRE66AK',
      color: 'Inox',
      fridgeType: 'inverse',
      defrostSystem: 'frost_free',
      officialUrl:
        'https://www.brastemp.com.br/geladeira-inteligente-b--smart-brastemp-frost-free-inverse-500-litros-cor-inox-bre66ak/p',
      totalLiters: 500,
      refrigeratorLiters: 326,
      freezerLiters: 174,
      heightCm: 194.3,
      widthCm: 76,
      depthCm: 78.3,
      compressorType: 'inverter',
      compressorNotes: `Xpert Inverter. ${AUDIT_NOTE}`,
      monthlyKwh: 29.7,
      voltage: 'bivolt',
      electricalNotes: 'Bivolt 127/220 V.',
      ...brastempBre66,
      circuitAssessment: {
        ...brastempBre66.circuitAssessment,
        sourcesNote:
          'Link oficial comercial fornecido para identificação (Brastemp BRE66AK); especificações do circuito frigorífico seguem como pesquisa preliminar do usuário pendente de auditoria técnica.',
      },
      generalNotes:
        'Origem: Pesquisa preliminar do usuário. Dados técnicos pendentes de auditoria documental independente.',
    }),

    // 16. Panasonic BB65 Black Glass
    makeResearchedModel('seed_panasonic_nr_bb65gvfb', 15, {
      manufacturer: 'Panasonic',
      commercialName: 'NR-BB65GVFB',
      modelCode: 'NR-BB65GVFB',
      variant: 'Família BB65 (Black Glass) · NR-BB65GVFBA (127 V) / NR-BB65GVFBB (220 V)',
      color: 'Black Glass',
      defrostSystem: 'frost_free',
      totalLiters: 450,
      refrigeratorLiters: 299,
      freezerLiters: 151,
      heightCm: 185.5,
      widthCm: 69.4,
      depthCm: 74.5,
      compressorType: 'inverter',
      compressorNotes: `Inverter. ${AUDIT_NOTE}`,
      refrigerantFluid: 'R600a',
      refrigerantReliability: 'oficial',
      refrigerantNotes: 'Confirmado R600a no manual oficial NR-BB65.pdf.',
      monthlyKwh: 38.6,
      voltage: 'nao_informado',
      electricalNotes:
        'Sufixos oficiais no manual NR-BB65.pdf: NR-BB65GVFBA (127 V) e NR-BB65GVFBB (220 V). Consumo oficial da geração GVF: 38,6 kWh/mês.',
      offers: [
        makeOffer(
          'offer_bb65gvfb_comprasmj',
          'COMPRAS M J LTDA',
          6199,
          'https://comprasdomeujeito.com.br/comprar/produto/geladeira-panasonic-bb65-black-glass-inverse-frost-free-450l-inverter-a------nr-bb65gvfb-60326'
        ),
      ],
      ...panasonicBB65,
      circuitAssessment: {
        ...panasonicBB65.circuitAssessment,
        confirmedFacts: `${panasonicBB65.circuitAssessment.confirmedFacts} Manual oficial NR-BB65.pdf confirma sistema Frost Free e fluido refrigerante R600a.`,
        sourcesNote:
          'Manual oficial NR-BB65.pdf confirma geração GVF (450 L, 151 L freezer, 38,6 kWh/mês, Frost Free, R600a); materiais do circuito seguem pendentes de Manual de Serviço / Part List.',
      },
      reliability: {
        capacity: createEmptySectionReliability(
          'oficial',
          'Divergência resolvida via manual oficial NR-BB65.pdf: geração GVF (450 L) tem 299 L no refrigerador, 151 L no freezer e Frost Free. Valores de 138 L / 32 kWh/mês pertencem a outras revisões como NR-BB65GV7B (467 L).'
        ),
        dimensions: createEmptySectionReliability('nao_confirmada', AUDIT_NOTE),
        electrical: createEmptySectionReliability(
          'oficial',
          '38,6 kWh/mês e sufixos NR-BB65GVFBA (127 V) / NR-BB65GVFBB (220 V) confirmados no manual NR-BB65.pdf.'
        ),
        commercial: createEmptySectionReliability(
          'secundaria',
          'Linha descontinuada com estoque residual: COMPRAS M J LTDA a R$ 6.199,00 (acima do teto).'
        ),
      },
      generalNotes:
        'Manual oficial NR-BB65.pdf resolveu a divergência: geração GVF (450 L) possui 299 L / 151 L, 38,6 kWh/mês, Frost Free e R600a (valores como 138 L ou 32 kWh/mês referem-se à linha NR-BB65GV7B de 467 L). Linha descontinuada com preços residuais acima do orçamento.',
    }),

    // 17. Variante Panasonic NR-BB65GVFMB (220 V)
    makeResearchedModel('seed_panasonic_nr_bb65gvfmb', 16, {
      manufacturer: 'Panasonic',
      commercialName: 'NR-BB65GVFMB',
      modelCode: 'NR-BB65GVFMB',
      variant: 'Família BB65 (Espelhada · 220 V; versão 127 V = NR-BB65GVFMA)',
      color: 'Espelhada',
      defrostSystem: 'frost_free',
      totalLiters: 450,
      refrigeratorLiters: 299,
      freezerLiters: 151,
      heightCm: 185.5,
      widthCm: 69.4,
      depthCm: 74.5,
      compressorType: 'inverter',
      compressorNotes: `Inverter (manual NR-BB65.pdf). ${AUDIT_NOTE}`,
      refrigerantFluid: 'R600a',
      refrigerantReliability: 'oficial',
      refrigerantNotes: 'Confirmado R600a no manual oficial NR-BB65.pdf.',
      monthlyKwh: 38.6,
      voltage: '220V',
      electricalNotes:
        'Manual oficial NR-BB65.pdf confirma sufixo B = 220 V (NR-BB65GVFMB = 220 V; versão 127 V = NR-BB65GVFMA). Consumo oficial: 38,6 kWh/mês.',
      offers: [
        makeOffer(
          'offer_bb65gvfmb_armazem',
          'Armazém Paraíba - Moveis e Eletros',
          5999,
          'https://www.armazemparaiba.com.br/produto/panasonic/refrigerador-geladeira-panasonic-frost-free-450-litros-220-volts-inverter-espelhado/0100021989085650'
        ),
      ],
      ...panasonicBB65Var,
      circuitAssessment: {
        ...panasonicBB65Var.circuitAssessment,
        confirmedFacts: `${panasonicBB65Var.circuitAssessment.confirmedFacts} Manual oficial NR-BB65.pdf confirma sistema Frost Free, fluido R600a e tensão 220 V pelo sufixo B.`,
        sourcesNote:
          'Manual oficial NR-BB65.pdf confirma geração GVF (450 L, 151 L freezer, 38,6 kWh/mês, 220 V, Frost Free, R600a); materiais do circuito seguem pendentes de Manual de Serviço / Part List.',
      },
      reliability: {
        capacity: createEmptySectionReliability(
          'oficial',
          'Confirmado via manual oficial NR-BB65.pdf: geração GVF (450 L) tem 299 L refrigerador e 151 L freezer.'
        ),
        dimensions: createEmptySectionReliability('nao_confirmada', AUDIT_NOTE),
        electrical: createEmptySectionReliability(
          'oficial',
          'NR-BB65GVFMB confirmado como 220 V (sufixo B no manual NR-BB65.pdf) e 38,6 kWh/mês.'
        ),
        commercial: createEmptySectionReliability(
          'secundaria',
          'Linha descontinuada com estoque residual: Armazém Paraíba (220 V) por R$ 5.999,00.'
        ),
      },
      generalNotes:
        'Manual oficial NR-BB65.pdf confirma 450 L (299 L / 151 L), 38,6 kWh/mês, Frost Free, R600a e tensão 220 V (sufixo B; versão 127 V é NR-BB65GVFMA). Oferta ativa em 220 V acima do orçamento.',
    }),

    // 18. Nova variante Panasonic BB64 PV2X (475 L - Aço escovado)
    makeResearchedModel('seed_panasonic_nr_bb64pv2x', 17, {
      manufacturer: 'Panasonic',
      commercialName: 'BB64 Inverse PV2',
      modelCode: 'NR-BB64PV2X',
      variant: 'Revisão PV2 (475 L) · NR-BB64PV2XA (127 V) / NR-BB64PV2XB (220 V) / NR-BB64PV2XC (Bivolt)',
      color: 'Aço escovado',
      fridgeType: 'inverse',
      defrostSystem: 'frost_free',
      totalLiters: 475,
      refrigeratorLiters: 309,
      freezerLiters: 166,
      compressorType: 'inverter',
      compressorNotes: 'Inverter (família BB64 revisão PV2).',
      refrigerantFluid: 'R600a',
      refrigerantReliability: 'secundaria',
      refrigerantNotes: 'Fluido R600a confirmado para a revisão PV2.',
      monthlyKwh: 28.8,
      voltage: 'nao_informado',
      electricalNotes:
        'Sufixos por tensão: NR-BB64PV2XA (127 V), NR-BB64PV2XB (220 V) e NR-BB64PV2XC (Bivolt). Consumo de 28,8 kWh/mês pela nova regra Inmetro.',
      offers: [
        makeOffer('offer_bb64pv2x_casasbahia', 'Casas Bahia', 3999, ''),
        makeOffer('offer_bb64pv2x_fastshop', 'Fast Shop', 4009, ''),
      ],
      evaporator: createEmptyComponentSpec(
        'nao_informado',
        'nao_confirmada',
        '[Desconhecido] Material do evaporador não confirmado especificamente para a revisão PV2 (na PV1B: referência preliminar de alumínio).'
      ),
      condenser: createEmptyComponentSpec(
        'nao_informado',
        'nao_confirmada',
        '[Desconhecido] Material do condensador não confirmado especificamente para a revisão PV2.'
      ),
      internalPiping: createEmptyComponentSpec(
        'nao_informado',
        'nao_confirmada',
        '[Desconhecido] Tubulação interna não confirmada especificamente para a revisão PV2 (aguardando Manual de Serviço / Part List).'
      ),
      capillaryTube: createEmptyComponentSpec(
        'nao_informado',
        'nao_confirmada',
        '[Desconhecido] Material do tubo capilar não consta em manuais do usuário; requer Manual de Serviço / Part List.'
      ),
      connections: createEmptyComponentSpec(
        'nao_informado',
        'nao_confirmada',
        '[Desconhecido] Terminais e método de união (Lokring vs. solda foscoper/prata) pendentes de Manual de Serviço / Part List.'
      ),
      circuitAssessment: {
        classification: 'nao_avaliado',
        repairabilityNotes:
          'Materiais internos e part numbers da revisão PV2 ainda não verificados em Manual de Serviço ou vista explodida.',
        bimetallicUnionNotes:
          'Não avaliado: pendente de confirmação sobre juntas de fábrica na revisão PV2.',
        confirmedFacts:
          'Confirmados para NR-BB64PV2X: 475 L totais (309 L refrigerador / 166 L freezer), 28,8 kWh/mês (nova regra Inmetro), Frost Free, fluido R600a e ofertas a partir de R$ 3.999,00.',
        hypothesesAndUnknowns:
          'Desconhecidos: dimensões exatas desta revisão, materiais específicos do circuito frigorífico (evaporador, condensador, tubulações, capilar e conexões) e links diretos das ofertas.',
        sourcesNote:
          'Consolidação de fichas técnicas/lojas (Casas Bahia R$ 3.999,00; Fast Shop R$ 4.009,00); circuito pendente de Manual de Serviço.',
      },
      reliability: {
        capacity: createEmptySectionReliability(
          'secundaria',
          'Confirmado 475 L (309 L refrigerador / 166 L freezer) e Frost Free na revisão PV2.'
        ),
        dimensions: createEmptySectionReliability(
          'nao_confirmada',
          'Dimensões específicas da NR-BB64PV2X ainda não confirmadas (não presumir identidade com PV1B sem ficha técnica).'
        ),
        electrical: createEmptySectionReliability(
          'secundaria',
          'Consumo 28,8 kWh/mês (nova regra Inmetro) e versões NR-BB64PV2XA (127 V), NR-BB64PV2XB (220 V) e NR-BB64PV2XC (Bivolt).'
        ),
        commercial: createEmptySectionReliability(
          'secundaria',
          'Casas Bahia (R$ 3.999,00, dentro do teto de R$ 4.000) e Fast Shop (R$ 4.009,00).'
        ),
      },
      generalNotes:
        'Revisão PV2 de 475 L em aço escovado (substitui/atualiza a PV1 de 460 L). Códigos: NR-BB64PV2XA (127 V), NR-BB64PV2XB (220 V) e NR-BB64PV2XC (Bivolt). Entra no orçamento de R$ 4.000 na Casas Bahia (R$ 3.999,00). Dimensões e materiais do circuito pendentes.',
    }),

    // 19. Nova variante Panasonic BB64 PV2B (Black Glass)
    makeResearchedModel('seed_panasonic_nr_bb64pv2b', 18, {
      manufacturer: 'Panasonic',
      commercialName: 'BB64 Inverse PV2 Black Glass',
      modelCode: 'NR-BB64PV2B',
      variant: 'Revisão PV2 em acabamento Black Glass',
      color: 'Black Glass',
      fridgeType: 'inverse',
      defrostSystem: 'frost_free',
      compressorType: 'inverter',
      refrigerantFluid: 'R600a',
      refrigerantReliability: 'nao_confirmada',
      offers: [],
      generalNotes:
        'Código identificado para a revisão PV2 em acabamento Black Glass (NR-BB64PV2B). Capacidade detalhada, dimensões, consumo, tensão exata, ofertas e circuito pendentes de confirmação para este código.',
    }),
  ];
}
