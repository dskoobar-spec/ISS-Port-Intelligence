import type {
  Berth,
  CargoGroup,
  ConcessionaireTerminal,
  PortProfile,
  ProductHandlingSpec,
  StorageSummary,
  Terminal,
  TerminalCommercialProfile,
} from '../types/port';

export interface TerminalExpansionPatch {
  addBerths?: Berth[];
  addConcessionaires?: ConcessionaireTerminal[];
  replaceConcessionaireIds?: string[];
  productSpecs?: ProductHandlingSpec[];
  storageSummaryPatch?: Partial<StorageSummary>;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function buildProductSpecForCommodity(
  rawProduct: string,
  index: number,
  terminal: Terminal,
  port: PortProfile
): ProductHandlingSpec {
  const n = normalizeText(rawProduct);
  const matchingBerths = terminal.berths.filter((b) =>
    b.products.some((p) => normalizeText(p).includes(n.slice(0, 8)) || n.includes(normalizeText(p).slice(0, 8)))
  );
  const berthNames = (matchingBerths.length > 0 ? matchingBerths : terminal.berths)
    .map((b) => b.name)
    .slice(0, 4)
    .join(' · ');
  const primaryRate = matchingBerths[0]?.loadingRate || terminal.berths[0]?.loadingRate || '';
  const maxDraft = (matchingBerths.length > 0 ? matchingBerths : terminal.berths).reduce(
    (acc, b) => Math.max(acc, b.maxDraftM || 0),
    0
  );
  const draftNote =
    maxDraft > 0 ? `${maxDraft.toFixed(2)} m (${(maxDraft * 3.28084).toFixed(1)} ft)` : 'según boletín Capitanía';
  const authShort = port.authority.split('·')[0].trim();

  if (/gnl|lng|gas natural/.test(n)) {
    return {
      id: `ps-${terminal.id}-${index + 1}`,
      product: rawProduct,
      productEn: `${rawProduct} (Cryogenic LNG)`,
      berths: berthNames || terminal.name,
      dischargeRate: primaryRate || '10,000 – 12,000 m³/h (3 brazos criogénicos 16" + 1 retorno vapor)',
      dischargeRateEn: primaryRate || '10,000 – 12,000 m³/hr (3 × 16" cryogenic arms + 1 vapor return)',
      muellajeTariff: `Tarifa Contractual GNL / CRE + Derechos ${authShort} 2026`,
      muellajeTariffEn: `Contractual LNG / CRE Tariff + 2026 ${authShort} Port Dues`,
      restrictions: `Zona de exclusión marítima SIGTTO, calado máx. ${draftNote}, escolta permanente de remolcadores contraincendio (FiFi) y prueba ESD buque–tierra obligatoria.`,
      restrictionsEn: `SIGTTO maritime exclusion zone, max draft ${draftNote}, dedicated FiFi escort tugs & mandatory ship-shore ESD trip test.`,
      maneuvers: 'Acoplamiento de brazos criogénicos articulados de 16" con sistema PERC, enfriamiento gradual de líneas (-162 °C) y custodia fiscal en tanques criogénicos.',
      maneuversEn: '16" cryogenic loading arm hookup with PERC couplers, controlled cooldown (-162 °C) & fiscal custody metering.',
    };
  }

  if (/crudo|petroleo|maya|istmo|olmeca|combustoleo|fuel oil|asfalto/.test(n)) {
    return {
      id: `ps-${terminal.id}-${index + 1}`,
      product: rawProduct,
      productEn: `${rawProduct} (Crude / Heavy Hydrocarbons)`,
      berths: berthNames || terminal.name,
      dischargeRate: primaryRate || '1,200 – 4,500 m³/h según muelle o monoboya SPM',
      dischargeRateEn: primaryRate || '1,200 – 4,500 m³/hr depending on jetty or offshore SPM',
      muellajeTariff: `$11.37 – $13.50 MXN/TM (Fluidos ${authShort} 2026) / Contrato PEMEX Logística`,
      muellajeTariffEn: `$11.37 – $13.50 MXN/MT (2026 ${authShort} Fluids Tariff) / PEMEX Logística Contract`,
      restrictions: `Vetting OCIMF/SIRE 2.0 vigente, cumplimiento ISGOTT 6ª Ed., calado máx. ${draftNote}, control de temperatura/viscosidad y barrera oleofílica preventiva.`,
      restrictionsEn: `Active OCIMF/SIRE 2.0 vetting, ISGOTT 6th Ed. compliance, max draft ${draftNote}, heating control & containment boom readiness.`,
      maneuvers: 'Conexión de brazos marinos 10"–16" o mangueras flotantes SPM con enlace ESD, medición ultrasónica fiscal, aforo de tanques y muestreo de agua/sedimentos.',
      maneuversEn: '10"–16" marine loading arms or SPM floating hoses with ESD link, fiscal metering, ullage gauging & BS&W sampling.',
    };
  }

  if (/gasolina|diesel|turbosina|jet|nafta|destilado|glp|gas lp|butano|propano|hidrocarb/.test(n)) {
    return {
      id: `ps-${terminal.id}-${index + 1}`,
      product: rawProduct,
      productEn: `${rawProduct} (Clean Fuels / LPG)`,
      berths: berthNames || terminal.name,
      dischargeRate: primaryRate || '700 – 1,800 m³/h (brazos dedicados 8"–12" con recuperación de vapores)',
      dischargeRateEn: primaryRate || '700 – 1,800 m³/hr (dedicated 8"–12" arms with vapor recovery)',
      muellajeTariff: `$11.37 – $13.80 MXN/TM (${authShort} 2026 Fluidos / Permiso CRE)`,
      muellajeTariffEn: `$11.37 – $13.80 MXN/MT (2026 ${authShort} Fluids / CRE Permit)`,
      restrictions: `Vetting OCIMF/SIRE, atmósfera inerte (O₂ < 8% cuando aplica), lista SSSCL ISGOTT, calado máx. ${draftNote} y validación de calidad de laboratorio CRE/PEMEX.`,
      restrictionsEn: `OCIMF/SIRE vetting, inert atmosphere check (O₂ < 8% where applicable), ISGOTT SSSCL, max draft ${draftNote} & CRE/PEMEX lab release.`,
      maneuvers: 'Acoplamiento de brazos articulados con junta aislante, inicio a flujo reducido (1 m/s anti-estático), bombeo hacia parque TAD/privado y purga de líneas.',
      maneuversEn: 'Insulated flange loading arm hookup, slow start (1 m/s static control), transfer to TAD/private tank farm & line clearing.',
    };
  }

  if (/quimic|acido|sosa|glicol|metanol|solvente|estireno|amoniaco|monomero|petroquim|melaza|aceite|sebo|oleoquim/.test(n)) {
    return {
      id: `ps-${terminal.id}-${index + 1}`,
      product: rawProduct,
      productEn: `${rawProduct} (Liquid Chemicals / Oils / Molasses)`,
      berths: berthNames || terminal.name,
      dischargeRate: primaryRate || '300 – 850 m³/h según viscosidad, presión en manifold y diámetro de línea',
      dischargeRateEn: primaryRate || '300 – 850 m³/hr per viscosity, manifold pressure & line bore',
      muellajeTariff: `$11.37 – $12.80 MXN/TM (Tarifa ${authShort} Fluidos 2026) + Almacenaje Privado`,
      muellajeTariffEn: `$11.37 – $12.80 MXN/MT (2026 ${authShort} Fluids Tariff) + Private Tankage`,
      restrictions: `Certificado de Aptitud Código IBC, análisis de primera muestra (first-foot) y compatibilidad metalúrgica (316L/coated), calado ${draftNote} y control de vapores.`,
      restrictionsEn: `IBC Code Certificate of Fitness, first-foot lab approval, metallurgical compatibility (316L/coated), draft ${draftNote} & vapor control.`,
      maneuvers: 'Conexión de mangueras certificadas 6"–10" o brazos inoxidables con retorno de vapores/nitrógeno, muestreo independiente (SGS/Intertek) y soplado final con N₂.',
      maneuversEn: 'Certified 6"–10" hoses or stainless arms with vapor/N₂ blanketing, independent surveyor sampling (SGS/Intertek) & final N₂ pigging.',
    };
  }

  if (/contenedor|teu|reefer|fcl|lcl/.test(n)) {
    return {
      id: `ps-${terminal.id}-${index + 1}`,
      product: rawProduct,
      productEn: `${rawProduct} (Containerized FCL / Reefer)`,
      berths: berthNames || terminal.name,
      dischargeRate: primaryRate || '28 – 38 mov/h por grúa STS (95 – 145 mov/h buque según asignación de grúas)',
      dischargeRateEn: primaryRate || '28 – 38 moves/hr per STS crane (95 – 145 vessel moves/hr)',
      muellajeTariff: `$480 – $720 MXN/TEU o Tarifa TEC Especializada ${authShort} 2026`,
      muellajeTariffEn: `$480 – $720 MXN/TEU or 2026 ${authShort} Specialized TEC Tariff`,
      restrictions: `Peso Bruto Verificado (VGM SOLAS) obligatorio, declaración IMO/IMDG 48 h previas, ventana de atraque confirmada y calado máx. ${draftNote}.`,
      restrictionsEn: `Mandatory SOLAS VGM, 48 h pre-arrival IMDG filing, confirmed berthing window & max draft ${draftNote}.`,
      maneuvers: 'Estiba/desestiba con grúas pórtico Ship-to-Shore (STS) o MHC, transferencia en patio RTG/ASC, conexión inmediata de Reefer y despacho OCR a tren/autotransporte.',
      maneuversEn: 'STS gantry or MHC crane cycles, RTG/ASC yard stacking, immediate Reefer plug-in & OCR gate/on-dock rail dispatch.',
    };
  }

  if (/vehicul|auto|ro-ro|roro|maquinaria|transbordador|ferry|camion/.test(n)) {
    return {
      id: `ps-${terminal.id}-${index + 1}`,
      product: rawProduct,
      productEn: `${rawProduct} (Ro-Ro Vehicles / Rolling Cargo)`,
      berths: berthNames || terminal.name,
      dischargeRate: primaryRate || '160 – 260 unidades/h (operación conducida Ro-Ro con cuadrillas OEM)',
      dischargeRateEn: primaryRate || '160 – 260 units/hr (driven Ro-Ro with OEM-trained drivers)',
      muellajeTariff: `$65 – $115 MXN/unidad o Tarifa Ro-Ro ${authShort} 2026`,
      muellajeTariffEn: `$65 – $115 MXN/unit or 2026 ${authShort} Ro-Ro Tariff`,
      restrictions: `Auditoría PDI cero daños, restricción de carga de batería en vehículos eléctricos (EV), trincaje certificado, calado ${draftNote} y patio pavimentado cercado.`,
      restrictionsEn: `Zero-damage PDI audit, EV state-of-charge limits, certified lashing, draft ${draftNote} & fenced paved auto yard.`,
      maneuvers: 'Despliegue de rampa de popa/costado, escaneo VIN en tiempo real, traslado a bloques de pre-embarque y despacho en madrinas o furgones bi-nivel ferroviarios.',
      maneuversEn: 'Stern/quarter ramp deployment, live VIN barcode scanning, fenced staging blocks & car-carrier truck or bi-level railcar dispatch.',
    };
  }

  if (/maiz|trigo|sorgo|soya|grano|granel agricola|ddg|canola|cebada|azucar|banano|cafe|fruta|atun|pesca|frigor/.test(n)) {
    return {
      id: `ps-${terminal.id}-${index + 1}`,
      product: rawProduct,
      productEn: `${rawProduct} (Agri Bulk / Perishables / Reefer)`,
      berths: berthNames || terminal.name,
      dischargeRate: primaryRate || '4,500 – 9,500 TM/día (200 – 650 TM/h con almejas/succionadoras o pallets frigoríficos)',
      dischargeRateEn: primaryRate || '4,500 – 9,500 MT/day (200 – 650 MT/hr via grabs/pneumatics or reefer pallets)',
      muellajeTariff: `$12.12 – $14.50 MXN/TM (Granel Agrícola / Perecederos ${authShort} 2026)`,
      muellajeTariffEn: `$12.12 – $14.50 MXN/MT (2026 ${authShort} Agri Bulk / Perishables)`,
      restrictions: `Dictamen fitosanitario SENASICA / OISA obligatorio previo a apertura de escotillas, paro inmediato por lluvia/HR alta y calado máx. ${draftNote}.`,
      restrictionsEn: `Mandatory SENASICA/OISA phytosanitary release prior to hatch opening, immediate rain halt & max draft ${draftNote}.`,
      maneuvers: 'Descarga con torres neumáticas, almejas hidráulicas a tolva ecológica o grúas frigoríficas; Draft Survey inicial/final, pesaje en báscula certificada y despacho a silos/ferrocarril.',
      maneuversEn: 'Pneumatic unloaders, eco-hopper grabs or reefer cranes; initial/final Draft Survey, certified weighbridge & silo/rail evacuation.',
    };
  }

  if (/cemento|clinker|mineral|hierro|cobre|carbon|coque|yeso|barita|sal|urea|fertiliz|fosfor|azufre|balasto|chatarra/.test(n)) {
    return {
      id: `ps-${terminal.id}-${index + 1}`,
      product: rawProduct,
      productEn: `${rawProduct} (Mineral Bulk / Fertilizers / Cement)`,
      berths: berthNames || terminal.name,
      dischargeRate: primaryRate || '5,000 – 18,000 TM/día (350 – 1,500 TM/h con bandas, almejas o sistema neumático)',
      dischargeRateEn: primaryRate || '5,000 – 18,000 MT/day (350 – 1,500 MT/hr via conveyors, grabs or pneumatic headers)',
      muellajeTariff: `$10.62 – $13.20 MXN/TM (Granel Mineral ${authShort} 2026)`,
      muellajeTariffEn: `$10.62 – $13.20 MXN/MT (2026 ${authShort} Mineral Bulk Tariff)`,
      restrictions: `Certificado TML/humedad Código IMSBC (Grupo A/B/C), supresión de polvos fugitivos SEMARNAT, limpieza de muelle y calado máx. ${draftNote}.`,
      restrictionsEn: `IMSBC Code TML/moisture certificate (Group A/B/C), SEMARNAT dust suppression, berth sweeping & max draft ${draftNote}.`,
      maneuvers: 'Operación con bandas mecanizadas cubiertas, almejas de 12–24 m³ a tolva antipolvo o descarga neumática cerrada a domos/silos con Draft Survey oficial.',
      maneuversEn: 'Enclosed belt conveyors, 12–24 m³ grabs into dust-controlled hoppers or pneumatic silo piping verified by official Draft Survey.',
    };
  }

  if (/acero|bobina|placa|lamina|tuber|eolico|aspa|proyecto|heavy|offshore|lodo|barita|plataforma|reparacion/.test(n)) {
    return {
      id: `ps-${terminal.id}-${index + 1}`,
      product: rawProduct,
      productEn: `${rawProduct} (Steel / Project Cargo / Offshore)`,
      berths: berthNames || terminal.name,
      dischargeRate: primaryRate || '2,200 – 5,000 TM/día (acero/tubería) · 8 – 18 izajes heavy-lift/turno',
      dischargeRateEn: primaryRate || '2,200 – 5,000 MT/day (steel/pipe) · 8 – 18 heavy-lift picks/shift',
      muellajeTariff: `$12.12 – $16.50 MXN/TM (Carga General / Proyecto ${authShort} 2026)`,
      muellajeTariffEn: `$12.12 – $16.50 MXN/MT (2026 ${authShort} General / Project Cargo)`,
      restrictions: `Plan de izaje certificado (rigging plan), capacidad portante de losa en muelle, calado ${draftNote} y permisos SCT para piezas sobredimensionadas (OOG).`,
      restrictionsEn: `Certified rigging plan, quay deck bearing load check, draft ${draftNote} & SCT oversize road escort permits for OOG units.`,
      maneuvers: 'Estiba con grúas móviles portuarias (MHC 100–140 TM) o grúas de buque en tándem con balancines, ganchos C para bobinas, SPMT y amarre/trincaje certificado.',
      maneuversEn: '100–140 MT MHC or tandem ship cranes with spreader beams, C-hooks for steel coils, SPMTs & certified marine lashing.',
    };
  }

  if (/crucero|pasajero|turist|yate|ferry/.test(n)) {
    return {
      id: `ps-${terminal.id}-${index + 1}`,
      product: rawProduct,
      productEn: `${rawProduct} (Cruise / Passenger Operations)`,
      berths: berthNames || terminal.name,
      dischargeRate: primaryRate || '2,500 – 6,500 pasajeros/escala (desembarque ágil en 45 – 75 min)',
      dischargeRateEn: primaryRate || '2,500 – 6,500 passengers/call (rapid gangway flow in 45 – 75 min)',
      muellajeTariff: `Tarifa por Pasajero (USD $4.50 – $9.50/pax) + Derechos de Puerto ${authShort} 2026`,
      muellajeTariffEn: `Per-Passenger Tariff (USD $4.50 – $9.50/pax) + 2026 ${authShort} Port Dues`,
      restrictions: `Libre Plática COFEPRIS previa al descenso de pasajeros, control biométrico INM/Aduana, seguridad PBIP Nivel 1 y calado máx. ${draftNote}.`,
      restrictionsEn: `COFEPRIS Free Pratique prior to gangway open, INM/Customs clearance, ISPS Level 1 screening & max draft ${draftNote}.`,
      maneuvers: 'Atraque con defensas neumáticas de baja presión, despliegue de pasarelas cubiertas, aprovisionamiento en paralelo (stores/agua/búnker) y retiro MARPOL certificado.',
      maneuversEn: 'Low-pressure pneumatic fender berthing, covered gangways, parallel stores/freshwater/bunker turnaround & certified MARPOL disposal.',
    };
  }

  return {
    id: `ps-${terminal.id}-${index + 1}`,
    product: rawProduct,
    productEn: rawProduct,
    berths: berthNames || terminal.name,
    dischargeRate: primaryRate || '2,500 – 5,500 TM/día (operación continua 24/7 en 3 turnos)',
    dischargeRateEn: primaryRate || '2,500 – 5,500 MT/day (24/7 3-shift continuous operations)',
    muellajeTariff: `$12.12 MXN/TM (Tarifa General ${authShort} 2026)`,
    muellajeTariffEn: `$12.12 MXN/MT (2026 ${authShort} General Cargo Tariff)`,
    restrictions: `Despacho VUMCE/ANAM previo al inicio de maniobras, control PBIP Nivel 1 y calado máx. ${draftNote}.`,
    restrictionsEn: `Pre-operation VUMCE/ANAM clearance, ISPS Level 1 access control & max draft ${draftNote}.`,
    maneuvers: 'Descarga/carga con grúas móviles portuarias o grúas de buque hacia patios pavimentados, bodegas fiscales o transporte multimodal.',
    maneuversEn: 'Handled via mobile harbor cranes or ship gear into paved yards, bonded warehouses or intermodal rail/truck transport.',
  };
}

function buildFallbackStorageSummary(terminal: Terminal): StorageSummary {
  const groups = terminal.cargoGroups.join(' ').toLowerCase();
  const isLiquid = /petro|hidro|gas/.test(groups);
  const isContainer = /contenedor|general/.test(groups);
  return {
    coveredSqm: isLiquid ? 4500 : isContainer ? 18500 : 12000,
    openYardSqm: isContainer ? 145000 : isLiquid ? 32000 : 85000,
    containerYardSqm: isContainer ? 95000 : 0,
    warehousesBreakdown: `Infraestructura operativa en ${terminal.name} (${terminal.operator}): patios especializados, zonas de maniobra pavimentadas, básculas certificadas y áreas de resguardo fiscalizado vinculadas a sus ${terminal.berths.length} ${terminal.berths.length === 1 ? 'posición' : 'posiciones'} de atraque.`,
    warehousesBreakdownEn: `Operational storage infrastructure at ${terminal.nameEn || terminal.name} (${terminal.operator}): specialized yards, paved staging areas, certified weighbridges and bonded facilities linked to its ${terminal.berths.length} berth(s).`,
  };
}

function buildFallbackCommercialProfile(
  terminal: Terminal,
  port: PortProfile
): TerminalCommercialProfile {
  const allProducts = Array.from(
    new Set([
      ...terminal.berths.flatMap((b) => b.products),
      ...(terminal.concessionaires ?? []).flatMap((c) => c.productsList ?? []),
    ])
  ).slice(0, 6);

  const cargoSummary = terminal.cargoGroups.join(', ');
  const maxDraft = Math.max(...terminal.berths.map((b) => b.maxDraftM || 10));
  const totalQuayM = terminal.berths.reduce((acc, b) => acc + (b.lengthM || 0), 0);
  const maxLoa = Math.max(...terminal.berths.map((b) => b.maxLoaM || 180));
  const primaryRate = terminal.berths[0]?.loadingRate || '24/7 Continuo';

  return {
    positioningHeadline: `${terminal.name} — Infraestructura especializada en ${port.name} (${port.unLocode})`,
    positioningHeadlineEn: `${terminal.nameEn || terminal.name} — Specialized Terminal at ${port.name} (${port.unLocode})`,
    customsRegime: `Recinto Fiscalizado / Cesión Portuaria · ${port.authority}`,
    customsRegimeEn: `Bonded Port Concession · ${port.authority}`,
    connectivity: `Enlace directo con la red carretera federal de ${port.state}, corredor logístico de ${port.authority} y servicios de despacho aduanal VUCEM/ANAM 24/7.`,
    connectivityEn: `Direct connection to ${port.state} federal highway corridors, ${port.authority} port grid and 24/7 VUCEM/ANAM customs clearance.`,
    vesselTypesServed: [
      `Buques especializados en ${cargoSummary} compatibles con eslora máx. ${maxLoa} m`,
      'Tráfico marítimo de altura internacional y cabotaje nacional',
    ],
    vesselTypesServedEn: [
      `Vessels serving ${cargoSummary} up to ${maxLoa} m LOA`,
      'International ocean-going calls and Mexican coastal cabotage',
    ],
    commercialServices: [
      `Operación especializada 24/7 para ${allProducts.join(', ') || cargoSummary}.`,
      'Almacenaje fiscalizado, pesaje/medición certificada, inspección documental y despacho multimodal.',
      'Coordinación de ventanas de atraque en Comité de Operaciones y cumplimiento PBIP Nivel 1.',
    ],
    commercialServicesEn: [
      `24/7 specialized handling for ${allProducts.join(', ') || cargoSummary}.`,
      'Bonded storage, certified weighing/metering, cargo inspection and multimodal evacuation.',
      'Operations Committee berth-window scheduling and ISPS Level 1 security.',
    ],
    infrastructureHighlights: terminal.berths.map(
      (b) =>
        `${b.name}: ${b.lengthM} m de frente · calado ${b.maxDraftM.toFixed(2)} m · ${b.equipment.slice(0, 2).join(', ') || 'Equipamiento especializado'} · Rate ${b.loadingRate}`
    ),
    infrastructureHighlightsEn: terminal.berths.map(
      (b) =>
        `${b.nameEn || b.name}: ${b.lengthM} m quay · ${b.maxDraftM.toFixed(2)} m draft · ${b.equipment.slice(0, 2).join(', ') || 'Specialized gear'} · Rate ${b.loadingRate}`
    ),
    operationalAdvantages: [
      `Ubicación estratégica dentro de ${port.name} (${port.unLocode}) con operación continua 365 días.`,
      'Equipamiento dedicado y trazabilidad completa de maniobras para reducir tiempos de estadía en muelle.',
    ],
    operationalAdvantagesEn: [
      `Strategic location within ${port.name} (${port.unLocode}) with continuous 365-day operations.`,
      'Dedicated handling gear and full operational traceability reducing vessel port stay.',
    ],
    customsProcess: [
      `Transmisión anticipada de manifiestos y aviso VUMCE 48–72 h previas ante ${port.authority} y Aduana Marítima.`,
      'Validación de permisos regulatorios (SENASICA, CRE, SEMARNAT o COFEPRIS según carga) y liberación de despacho.',
    ],
    customsProcessEn: [
      `48–72 h pre-arrival VUMCE & manifest transmission to ${port.authority} and Maritime Customs.`,
      'Regulatory clearance verification (SENASICA, CRE, SEMARNAT or COFEPRIS as applicable) and gate release.',
    ],
    certifications: ['PBIP / ISPS Nivel 1', 'ISO 9001', 'ISO 14001', 'Reglas de Operación ASIPONA'],
    keyClientsOrTrades: [terminal.operator, port.authority, 'Armadores y Fletadores Internacionales'],
    strategicRole: terminal.shortDesc,
    strategicRoleEn: terminal.shortDescEn || terminal.shortDesc,
    hinterlandCorridors: [
      `Corredor logístico e industrial de ${port.state} y hinterland regional conectado a ${port.name}.`,
      `Conexión multimodal hacia centros de consumo, parques industriales y nodos carreteros/ferroviarios de ${port.region}.`,
    ],
    hinterlandCorridorsEn: [
      `${port.state} industrial and logistics corridor linked to ${port.name}.`,
      `Multimodal links to regional manufacturing hubs and highway/rail corridors across ${port.region}.`,
    ],
    valueAddedServices: [
      'Pesaje/medición fiscal certificada, trazabilidad en tiempo real y control de calidad de carga.',
      'Consolidación/desconsolidación en recinto fiscalizado, gestión documental VUCEM y soporte a agencias navieras 24/7.',
    ],
    valueAddedServicesEn: [
      'Certified fiscal weighing/metering, live cargo traceability and quality inspection.',
      'Bonded consolidation/deconsolidation, VUCEM customs coordination and 24/7 agency support.',
    ],
    commercialKPIs: [
      {
        label: 'Frente de Atraque',
        labelEn: 'Quay Frontage',
        value: `${totalQuayM} m (${terminal.berths.length} pos.)`,
      },
      {
        label: 'Calado Operativo Máx.',
        labelEn: 'Max Operational Draft',
        value: `${maxDraft.toFixed(2)} m`,
      },
      {
        label: 'Eslora Máxima (LOA)',
        labelEn: 'Max Vessel LOA',
        value: `${maxLoa} m`,
      },
      {
        label: 'Rendimiento Operativo',
        labelEn: 'Handling Rate',
        value: primaryRate.length > 36 ? `${primaryRate.slice(0, 35)}…` : primaryRate,
      },
    ],
    tariffAndContractModel: `Tarifario público oficial de ${port.authority} ejercicio 2026 + tarifas de maniobra y almacenaje vigentes de ${terminal.operator}.`,
    tariffAndContractModelEn: `Published 2026 ${port.authority} port dues plus active stevedoring and storage tariffs of ${terminal.operator}.`,
    expansionPipeline: `Programa Maestro de Desarrollo Portuario (PMDP) de ${port.authority}: optimización de equipamiento de muelle, digitalización de citas PITA/VUCEM y mantenimiento de calados operativos.`,
    expansionPipelineEn: `${port.authority} Master Port Development Plan (PMDP): quay equipment upgrades, PITA/VUCEM gate digitization and maintenance dredging.`,
    bookingAndWindowProtocol: `Programación de ventana de atraque ante Comité de Operaciones de ${port.authority} con ETA 72/48/24 h y validación de calado de Capitanía de Puerto.`,
    bookingAndWindowProtocolEn: `Berth window scheduled via ${port.authority} Operations Committee with 72/48/24 h ETA notices and Harbor Master draft sign-off.`,
  };
}

function enrichConcessionaireDefaults(
  conc: ConcessionaireTerminal,
  terminal: Terminal,
  port: PortProfile
): ConcessionaireTerminal {
  const productsText = (conc.productsList ?? []).slice(0, 4).join(', ') || conc.cargoCategory;
  const authShort = port.authority.split('·')[0].trim();

  const strategicRole =
    conc.strategicRole && conc.strategicRole.length > 25
      ? conc.strategicRole
      : `${conc.name} opera como unidad especializada dentro de ${terminal.name} en ${port.name} (${port.unLocode}), enfocada en ${conc.cargoCategory}.`;
  const strategicRoleEn =
    conc.strategicRoleEn && conc.strategicRoleEn.length > 25
      ? conc.strategicRoleEn
      : `${conc.name} operates as a specialized facility inside ${terminal.nameEn || terminal.name} at ${port.name} (${port.unLocode}), dedicated to ${conc.cargoCategoryEn || conc.cargoCategory}.`;

  const commercialServices =
    conc.commercialServices && conc.commercialServices.length > 0
      ? conc.commercialServices
      : [
          `Manejo especializado de ${productsText} mediante ${conc.dischargeMethod}.`,
          `Almacenaje dedicado (${conc.storageCapacity}) con enlaces ${conc.connectionSpecs}.`,
        ];
  const commercialServicesEn =
    conc.commercialServicesEn && conc.commercialServicesEn.length > 0
      ? conc.commercialServicesEn
      : [
          `Specialized handling of ${productsText} via ${conc.dischargeMethodEn || conc.dischargeMethod}.`,
          `Dedicated storage (${conc.storageCapacityEn || conc.storageCapacity}) linked via ${conc.connectionSpecsEn || conc.connectionSpecs}.`,
        ];

  const competitiveAdvantages =
    conc.competitiveAdvantages && conc.competitiveAdvantages.length > 0
      ? conc.competitiveAdvantages
      : [
          `Conexión directa a ${conc.berthsUsed} reduciendo demoras y costos de traslado.`,
          `Infraestructura dedicada en ${port.name} con operación continua 24/7 y trazabilidad fiscal.`,
        ];
  const competitiveAdvantagesEn =
    conc.competitiveAdvantagesEn && conc.competitiveAdvantagesEn.length > 0
      ? conc.competitiveAdvantagesEn
      : [
          `Direct interface with ${conc.berthsUsed} reducing turnaround time and transfer costs.`,
          `Dedicated infrastructure at ${port.name} supporting 24/7 bonded operations.`,
        ];

  const hinterlandAndClients =
    conc.hinterlandAndClients && conc.hinterlandAndClients.length > 15
      ? conc.hinterlandAndClients
      : `Atiende importadores, exportadores e industrias clave de ${port.state} y la región ${port.region} en el segmento de ${conc.cargoCategory}.`;
  const hinterlandAndClientsEn =
    conc.hinterlandAndClientsEn && conc.hinterlandAndClientsEn.length > 15
      ? conc.hinterlandAndClientsEn
      : `Serves key importers, exporters and industrial accounts across ${port.state} and ${port.region} for ${conc.cargoCategoryEn || conc.cargoCategory}.`;

  const contractAndTariffNotes =
    conc.contractAndTariffNotes && conc.contractAndTariffNotes.length > 15
      ? conc.contractAndTariffNotes
      : `Derechos portuarios y muellaje vigentes 2026 de ${authShort} más tarifas de almacenaje y maniobra contratadas con ${conc.name}.`;
  const contractAndTariffNotesEn =
    conc.contractAndTariffNotesEn && conc.contractAndTariffNotesEn.length > 15
      ? conc.contractAndTariffNotesEn
      : `Published 2026 ${authShort} port/wharfage dues plus contractual handling and storage rates with ${conc.name}.`;

  const vesselNominationNotes =
    conc.vesselNominationNotes && conc.vesselNominationNotes.length > 15
      ? conc.vesselNominationNotes
      : `Nominar buque con ETA 72/48/24 h ante Comité de Operaciones de ${authShort} cumpliendo restricciones operativas: ${conc.restrictions}.`;
  const vesselNominationNotesEn =
    conc.vesselNominationNotesEn && conc.vesselNominationNotesEn.length > 15
      ? conc.vesselNominationNotesEn
      : `Submit 72/48/24 h ETA vessel nomination to ${authShort} Operations Committee complying with: ${conc.restrictionsEn || conc.restrictions}.`;

  return {
    ...conc,
    strategicRole,
    strategicRoleEn,
    commercialServices,
    commercialServicesEn,
    competitiveAdvantages,
    competitiveAdvantagesEn,
    hinterlandAndClients,
    hinterlandAndClientsEn,
    contractAndTariffNotes,
    contractAndTariffNotesEn,
    vesselNominationNotes,
    vesselNominationNotesEn,
  };
}

function enrichBerthDefaults(berth: Berth, terminal: Terminal): Berth {
  const defaultEquip =
    berth.equipment && berth.equipment.length > 0
      ? berth.equipment
      : ['Grúas portuarias / equipo especializado de muelle', 'Báscula certificada y control CCTV PBIP'];
  const defaultConns =
    berth.connections && berth.connections.length > 0
      ? berth.connections
      : ['Agua potable en muelle', 'Red contraincendio y defensa marina'];
  const defaultProducts =
    berth.products && berth.products.length > 0
      ? berth.products
      : terminal.cargoGroups.map((cg) => cg);
  return {
    ...berth,
    equipment: defaultEquip,
    connections: defaultConns,
    products: defaultProducts,
    loadingRate: berth.loadingRate || '2,500 – 5,000 TM/día (24/7)',
    notes: berth.notes || terminal.restrictionsSummary,
  };
}

export function enrichTerminalWithNationalSpecs(
  terminal: Terminal,
  port: PortProfile,
  explicitProductSpecs?: ProductHandlingSpec[]
): Terminal {
  const normalizedBerths = terminal.berths.map((b) => enrichBerthDefaults(b, terminal));
  const withBerths: Terminal = {
    ...terminal,
    berths: normalizedBerths,
    storageSummary: terminal.storageSummary ?? buildFallbackStorageSummary(terminal),
    commercialProfile:
      terminal.commercialProfile ?? buildFallbackCommercialProfile({ ...terminal, berths: normalizedBerths }, port),
  };

  const normalizedConcs = (withBerths.concessionaires ?? []).map((conc) =>
    enrichConcessionaireDefaults(conc, withBerths, port)
  );
  const withConcs: Terminal = {
    ...withBerths,
    concessionaires: normalizedConcs,
  };

  if (explicitProductSpecs && explicitProductSpecs.length > 0) {
    return {
      ...withConcs,
      productSpecs: explicitProductSpecs,
    };
  }

  if (withConcs.productSpecs && withConcs.productSpecs.length >= 2) {
    return withConcs;
  }

  const candidateProducts = Array.from(
    new Set([
      ...withConcs.berths.flatMap((b) => b.products),
      ...(withConcs.concessionaires ?? []).flatMap((c) => c.productsList ?? []),
    ])
  )
    .map((p) => p.trim())
    .filter(Boolean);

  const selectedProducts =
    candidateProducts.length > 0
      ? candidateProducts.slice(0, 6)
      : (withConcs.cargoGroups as CargoGroup[]).slice(0, 4);

  const generatedSpecs: ProductHandlingSpec[] = selectedProducts.map((prod, idx) =>
    buildProductSpecForCommodity(prod, idx, withConcs, port)
  );

  return {
    ...withConcs,
    productSpecs: generatedSpecs,
  };
}
