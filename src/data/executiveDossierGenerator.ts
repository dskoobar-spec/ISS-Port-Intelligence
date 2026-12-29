import type {
  ConcessionaireTerminal,
  DossierCapacityRow,
  DossierChainSolution,
  DossierChecklistItem,
  DossierEquipmentRow,
  DossierFlowPhase,
  DossierKeyValue,
  DossierOperationalRate,
  DossierPbipSecurity,
  DossierProductFicha,
  DossierScheduleRow,
  DossierTariffRow,
  DossierTransferMethod,
  ExecutiveTerminalDossier,
  PortProfile,
  Terminal,
} from '../types/port';
import { COATZACOALCOS_VERIFIED_EXECUTIVE_DOSSIERS } from './coatzacoalcosExecutiveDossiers';

type DomainArchetype =
  | 'chemical'
  | 'gas_lng'
  | 'hydrocarbons'
  | 'agri_bulk'
  | 'mineral_bulk'
  | 'containers'
  | 'automotive'
  | 'offshore_epc'
  | 'rail_ferry'
  | 'general_cruise';

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function detectDomainArchetype(text: string): DomainArchetype {
  const s = normalizeText(text);
  if (/ferrobuque|rail ferry|cg railway/.test(s)) return 'rail_ferry';
  if (/gnl|lng|glp|lpg|etano|ethane|amoniaco|ammonia|criogen|gasero|tqpm/.test(s)) {
    return 'gas_lng';
  }
  if (/offshore|cotemar|protexa|plataforma|osv|pipe rack|epc|astillero|dique|costa afuera/.test(s)) {
    return 'offshore_epc';
  }
  if (/automotriz|vehicul|ro-ro|roro|pcc|pctc|automovil/.test(s)) return 'automotive';
  if (/contenedor|teu|tec i|tec ii|icave|ssa|apm|hutchison|contec|lct/.test(s)) {
    return 'containers';
  }
  if (/crudo|petroleo|refinad|gasolina|diesel|turbosina|pemex|monoboya|tasp|tmar|hidrocarbur|combustoleo/.test(s)) {
    return 'hydrocarbons';
  }
  if (/quimic|petroquim|solvente|estireno|metanol|sosa|asfalto|betun|ergon|melaza|aceite vegetal|aceites|oleoquim|acido|azufre liquido|celanese|oxiteno|vopak|inpropet|smart pass|agropalm/.test(s)) {
    return 'chemical';
  }
  if (/agricol|maiz|trigo|sorgo|soya|ddg|azucar|grano|canola|trimex|multiver|gramosa|almer|iamg/.test(s)) {
    return 'agri_bulk';
  }
  if (/mineral|cemento|clinker|carbon|coque|hierro|sal |yeso|fertiliz|urea|fosfor|innophos|proagro|cemex|azufre solido|granel seco|acero/.test(s)) {
    return 'mineral_bulk';
  }
  return 'general_cruise';
}

function buildProductFichaForName(
  rawName: string,
  archetype: DomainArchetype,
  index: number
): DossierProductFicha {
  const num = `3.${index + 1}`;
  const n = normalizeText(rawName);

  if (/asfalto|betun|bitumen/.test(n)) {
    return {
      name: `${num} ${rawName}`,
      identityAndDescription:
        'Hidrocarburo pesado de alta viscosidad (UN 3257, líquido a temperatura elevada ≥100 °C). Densidad: 1.01–1.05 g/cm³ @ 25 °C; rango operativo de bombeo: 145–175 °C; punto de inflamación >230 °C. Riesgo de emisión de H₂S en espacios de vapor.',
      identityAndDescriptionEn:
        'High-viscosity heavy bitumen (UN 3257 elevated-temperature liquid ≥100 °C). Density 1.01–1.05 g/cm³; pumping range 145–175 °C; flash point >230 °C. H₂S vapor watch required.',
      maritimeAndLandHandling:
        'Líneas aisladas con trazado de aceite térmico/vapor, mangueras metálicas flexibles corrugadas SS316/321 y bombas de desplazamiento positivo. Barrido en caliente (hot blow) inmediato al finalizar para evitar solidificación.',
      maritimeAndLandHandlingEn:
        'Thermal-oil/steam traced insulated lines, braided SS316/321 metal hoses and PD pumps. Immediate hot line blow upon completion to prevent solidification.',
      qualityRestrictionsAndRisks:
        'TOLERANCIA CERO A AGUA O CONDENSADO en líneas y tanques (riesgo catastrófico de ebullición violenta / boil-over). Exige EPP térmico integral, detector personal de H₂S y verificación de sequedad 100% certificada.',
      qualityRestrictionsAndRisksEn:
        'ZERO WATER/CONDENSATE TOLERANCE (severe boil-over hazard). Mandatory full thermal PPE, personal H₂S detector and certified 100% dry-line sign-off.',
      regulatoryBacking: 'Código IMDG (UN 3257 Clase 9), ISGOTT, MARPOL Anexo I/II y NOM-018-STPS.',
      regulatoryBackingEn: 'IMDG Code (UN 3257 Class 9), ISGOTT, MARPOL Annex I/II & NOM-018-STPS.',
    };
  }

  if (/amoniaco|ammonia/.test(n)) {
    return {
      name: `${num} ${rawName}`,
      identityAndDescription:
        'Gas licuado refrigerado / presurizado tóxico y corrosivo (NH₃ · UN 1005 · CAS 7664-41-7). Densidad líquida: 0.682 g/cm³ @ -33.3 °C; punto de ebullición: -33.3 °C. Altamente tóxico por inhalación y riesgo de quemadura criogénica.',
      identityAndDescriptionEn:
        'Refrigerated/pressurized toxic corrosive liquefied gas (NH₃ · UN 1005 · CAS 7664-41-7). Liquid density 0.682 g/cm³ @ -33.3 °C; boiling point -33.3 °C. Severe inhalation and cryogenic burn hazard.',
      maritimeAndLandHandling:
        'Transferencia en circuito 100% cerrado mediante brazos criogénicos con desacoplamiento de emergencia (ERC/PERC), línea de retorno de vapor y enfriamiento gradual (cool-down) de ductos previo a caudal nominal.',
      maritimeAndLandHandlingEn:
        '100% closed cryogenic loading arms with Emergency Release Couplings (ERC/PERC), vapor return header and controlled line cool-down prior to full rate.',
      qualityRestrictionsAndRisks:
        'Prohibido cobre, zinc, mercurio y aleaciones. Exige trajes encapsulados/SCBA de respuesta inmediata, cortinas de agua en muelle, control de humedad/aceite ppm y enlace ESD óptico/neumático buque-tierra.',
      qualityRestrictionsAndRisksEn:
        'Copper, zinc and mercury alloys banned. Requires standby SCBA/encapsulated suits, water-curtain deluge, moisture/oil ppm control and ship-shore ESD interlock.',
      regulatoryBacking: 'Código IGC (Buques Gaseros Tipo 2G/2PG), SIGTTO, ISGOTT y regulación ASEA/SEMAR.',
      regulatoryBackingEn: 'IGC Code (Gas Carriers Type 2G/2PG), SIGTTO, ISGOTT & ASEA/SEMAR rules.',
    };
  }

  if (/etano|gnl|lng|glp|lpg|propano|butano|etileno/.test(n)) {
    return {
      name: `${num} ${rawName}`,
      identityAndDescription:
        'Hidrocarburo licuado criogénico o presurizado (UN 1972 / UN 1075 / UN 1961 · Clase 2.1 Gas Inflamable). Densidad líquida típica: 0.42–0.58 g/cm³ según grado; temperatura de operación de -42 °C a -162 °C (o presión de vapor).',
      identityAndDescriptionEn:
        'Cryogenic or pressurized liquefied hydrocarbon gas (UN 1972 / UN 1075 / UN 1961 · Class 2.1 Flammable Gas). Liquid density 0.42–0.58 g/cm³; operating temperature -42 °C to -162 °C.',
      maritimeAndLandHandling:
        'Brazos articulados criogénicos con acople rápido QCDC y liberación de emergencia PERC, línea de retorno de vapores (boil-off gas) y procedimiento certificado de enfriamiento (cool-down) y purga con nitrógeno.',
      maritimeAndLandHandlingEn:
        'Cryogenic marine loading arms with QCDC & PERC, boil-off gas vapor return and certified N₂ purging plus line cool-down protocol.',
      qualityRestrictionsAndRisks:
        'Zona clasificada Ex Clase I Div. 1, cero fuentes de ignición, compatibilidad absoluta Ship-Shore (Optimoor / SIGTTO), control de fragilización criogénica en aceros y monitoreo continuo de LEL.',
      qualityRestrictionsAndRisksEn:
        'Ex Class I Div. 1 hazardous area, strict ignition bans, SIGTTO/Optimoor ship-shore compatibility, cryogenic embrittlement safeguards and continuous LEL monitoring.',
      regulatoryBacking: 'Código IGC, SIGTTO / OCIMF, SIRE 2.0, ASEA y Capitanía de Puerto.',
      regulatoryBackingEn: 'IGC Code, SIGTTO / OCIMF, SIRE 2.0, ASEA & Harbor Master regulations.',
    };
  }

  if (/crudo|diesel|gasolina|turbosina|combustoleo|refinado|nafta|fuel/.test(n)) {
    return {
      name: `${num} ${rawName}`,
      identityAndDescription:
        'Hidrocarburo líquido petrolífero a granel (UN 1267 / UN 1202 / UN 1203 / UN 1863 · Clase 3 Inflamable). Gravedad API: 14°–45° (densidad 0.73–0.96 g/cm³); viscosidad y punto de inflamación variables según destilado o crudo.',
      identityAndDescriptionEn:
        'Bulk petroleum hydrocarbon (UN 1267 / UN 1202 / UN 1203 / UN 1863 · Class 3 Flammable). Gravity 14°–45° API (density 0.73–0.96 g/cm³); flash point and viscosity per grade.',
      maritimeAndLandHandling:
        'Trasiego mediante brazos de carga marinos (MLA) o mangueras flotantes en monoboya (SPM) bajo circuito cerrado, gas inerte (IG <8% O₂), velocidad inicial ≤1.0 m/s y medición certificada (medidores másicos/volumétricos + Ullage).',
      maritimeAndLandHandlingEn:
        'Transferred via Marine Loading Arms (MLA) or SPM floating hoses under closed-loop inert gas (<8% O₂), ≤1.0 m/s static start and certified metering + Ullage.',
      qualityRestrictionsAndRisks:
        'Control de agua y sedimentos (BS&W), azufre, H₂S, benceno, punto de inflamación y color ASTM. Barrera oleofílica preventiva en muelle, enlace ESD y cumplimiento integral SIRE / OCIMF.',
      qualityRestrictionsAndRisksEn:
        'Control BS&W, sulfur, H₂S, benzene, flash point and ASTM color. Preventive oil boom, ESD interlock and strict OCIMF / SIRE compliance.',
      regulatoryBacking: 'ISGOTT 6ª Ed., MARPOL Anexo I, OCIMF / SIRE 2.0, CRE y ASEA.',
      regulatoryBackingEn: 'ISGOTT 6th Ed., MARPOL Annex I, OCIMF / SIRE 2.0, CRE & ASEA.',
    };
  }

  if (/maiz|trigo|sorgo|soya|canola|ddg|pasta|harina|grano|azucar|cebada|malta/.test(n)) {
    return {
      name: `${num} ${rawName}`,
      identityAndDescription:
        'Granel agrícola de alta sensibilidad a humedad (densidad aparente típica: 0.55–0.80 TM/m³; factor de estiba: 1.25–1.82 m³/TM; humedad comercial objetivo: 11.5%–14.5% según grano o subproducto).',
      identityAndDescriptionEn:
        'Moisture-sensitive agricultural bulk (typical bulk density 0.55–0.80 MT/m³; stowage factor 1.25–1.82 m³/MT; target moisture 11.5%–14.5%).',
      maritimeAndLandHandling:
        'Descarga mecanizada con torres neumáticas, bandas cerradas o grúas/almejas hacia tolvas ecológicas pesadoras, alimentando silos, bodegas techadas, furgones ferroviarios y autotransporte.',
      maritimeAndLandHandlingEn:
        'Mechanized discharge via pneumatic towers, enclosed belts or ship cranes/grabs into eco-hoppers feeding silos, covered warehouses, railcars and trucks.',
      qualityRestrictionsAndRisks:
        'Suspensión inmediata y cierre de escotillas ante lluvia o humedad ambiental crítica; control de plagas cuarentenarias, aflatoxinas, polvo orgánico combustible y autocalentamiento en pastas/DDGS.',
      qualityRestrictionsAndRisksEn:
        'Immediate stop and hatch closure on rain; quarantine pest, aflatoxin, combustible grain dust and self-heating controls.',
      regulatoryBacking: 'Código Internacional de Granos OMI (MSC.23(59)), Código IMSBC, SENASICA / SADER y ANAM.',
      regulatoryBackingEn: 'IMO International Grain Code (MSC.23(59)), IMSBC Code, SENASICA / SADER & ANAM.',
    };
  }

  if (/cemento|clinker|yeso|carbon|coque|hierro|mineral|sal|urea|fertiliz|fosfor|azufre|acero|chatarra/.test(n)) {
    return {
      name: `${num} ${rawName}`,
      identityAndDescription:
        'Granel mineral, fertilizante o siderúrgico de alta densidad (densidad aparente típica: 0.90–2.40 TM/m³; factor de estiba: 0.42–1.10 m³/TM según mineral/acero). Requiere control estricto de segregación y estabilidad.',
      identityAndDescriptionEn:
        'High-density mineral bulk, fertilizer or steel product (typical bulk density 0.90–2.40 MT/m³; stowage factor 0.42–1.10 m³/MT). Strict segregation and trim control required.',
      maritimeAndLandHandling:
        'Descarga/embarque mediante grúas de muelle o buque con almejas, bandas mecanizadas o tubería neumática cerrada (cemento), respaldado por Draft Survey inicial/final y pesaje en báscula certificada.',
      maritimeAndLandHandlingEn:
        'Handled via shore/ship cranes with grabs, belt conveyors or closed pneumatic headers (cement), verified via initial/final Draft Survey and certified weighbridge.',
      qualityRestrictionsAndRisks:
        'Evaluación de TML/humedad en minerales finos (IMSBC Grupo A), supresión de polvos fugitivos en muelle, prevención de contaminación cruzada y control térmico en carbón/coque/azufre.',
      qualityRestrictionsAndRisksEn:
        'TML/moisture check for fine ores (IMSBC Group A), fugitive dust suppression, cross-contamination bans and thermal checks on coal/petcoke/sulfur.',
      regulatoryBacking: 'Código IMSBC (Grupos A, B o C según producto), SEMARNAT emisiones y Reglas ASIPONA.',
      regulatoryBackingEn: 'IMSBC Code (Groups A/B/C per cargo), SEMARNAT dust compliance & ASIPONA Rules.',
    };
  }

  if (/contenedor|teu|reefer|fcl|lcl/.test(n)) {
    return {
      name: `${num} ${rawName}`,
      identityAndDescription:
        'Carga contenerizada ISO de 20\', 40\' y 40\' High Cube (seco, refrigerado Reefer, Open Top, Flat Rack e IMO/IMDG). Peso bruto verificado (VGM) obligatorio previo al embarque.',
      identityAndDescriptionEn:
        'ISO 20\', 40\' & 40\' HC containerized cargo (Dry, Reefer, Open Top, Flat Rack & IMO/IMDG). Verified Gross Mass (VGM) mandatory prior to loading.',
      maritimeAndLandHandling:
        'Operación de alto ciclo mediante grúas pórtico Ship-to-Shore (STS), RTG/ASC en patio, monitoreo remoto de conexiones Reefer y despacho ágil por carriles OCR hacia autotransporte y ferrocarril intermodal.',
      maritimeAndLandHandlingEn:
        'High-cycle Ship-to-Shore (STS) gantry cranes, yard RTG/ASC stacking, remote Reefer telemetry and OCR automated gates feeding road and intermodal rail.',
      qualityRestrictionsAndRisks:
        'Cumplimiento estricto de segregación IMO/IMDG en patio y estiba (Bay Plan), sellos de alta seguridad ISO 17712, pre-enfriado Reefer y validación documental VUMCE/ANAM.',
      qualityRestrictionsAndRisksEn:
        'Strict IMO/IMDG yard/vessel segregation (Bay Plan), ISO 17712 high-security seals, Reefer set-point tracking and VUMCE/ANAM clearance.',
      regulatoryBacking: 'Convenio SOLAS Regla VI/2 (VGM), Código IMDG, Código CSC, OEA / C-TPAT y ANAM.',
      regulatoryBackingEn: 'SOLAS Reg. VI/2 (VGM), IMDG Code, CSC Convention, AEO / C-TPAT & ANAM.',
    };
  }

  if (/vehicul|auto|camion|maquinaria|ro-ro|roro/.test(n)) {
    return {
      name: `${num} ${rawName}`,
      identityAndDescription:
        'Carga rodante terminada (automóviles, SUVs, vehículos comerciales, maquinaria pesada High & Heavy y carga estática sobre MAFI). Sensible a daños estéticos y meteorología.',
      identityAndDescriptionEn:
        'Finished rolling cargo (passenger cars, SUVs, commercial units, High & Heavy machinery and MAFI static units). High sensitivity to cosmetic/handling damage.',
      maritimeAndLandHandling:
        'Embarque y desembarque conducido (Ro-Ro) por rampa de popa/costado de buques PCC/PCTC con cuadrillas especializadas, escaneo VIN en tiempo real, patios pavimentados cercados y despacho en madrinas y furgones bi-nivel ferroviarios.',
      maritimeAndLandHandlingEn:
        'Driven Ro-Ro loading/discharge via PCC/PCTC stern/quarter ramps by trained stevedore drivers, live VIN scanning, fenced paved yards and car-carrier truck/bi-level rail dispatch.',
      qualityRestrictionsAndRisks:
        'Cero tolerancia a golpes o rayaduras (auditoría PDI), control estricto de batería y nivel mínimo de combustible (especialmente en vehículos eléctricos/EV por riesgo térmico), trincaje certificado y protección contra granizo/polvo.',
      qualityRestrictionsAndRisksEn:
        'Zero-damage PDI audits, strict battery/fuel limits (dedicated EV thermal watch), certified lashing and dust/weather yard safeguards.',
      regulatoryBacking: 'Código CSS / OMI Estiba Segura, protocolos OEM automotrices, PBIP Nivel 1 y ANAM.',
      regulatoryBackingEn: 'IMO CSS Code, OEM automotive quality standards, ISPS Level 1 & ANAM.',
    };
  }

  if (/ferrobuque|vagon|furgon|carrotanque/.test(n)) {
    return {
      name: `${num} ${rawName}`,
      identityAndDescription:
        'Carros de ferrocarril cargados en doble cubierta (tolvas graneleras, furgones cerrados, carrotanques químicos/alimenticios y plataformas) sin transbordo intermedio.',
      identityAndDescriptionEn:
        'Double-deck loaded railcars (grain hoppers, boxcars, chemical/food tank cars and flatcars) moving ship-to-rail without cargo transshipment.',
      maritimeAndLandHandling:
        'Tracción directa por puente ferroviario basculante hidráulico hacia cubierta superior e inferior del Ferrobuque, integrándose sin ruptura de carga a Ferrosur / Ferrocarril del Istmo (CIIT).',
      maritimeAndLandHandlingEn:
        'Direct switching across hydraulic adjustable linkspan onto upper/lower Rail Ferry decks connecting seamlessly into Ferrosur / CIIT rail grid.',
      qualityRestrictionsAndRisks:
        'Control estricto de balanceo de pesos por vía/cubierta, gálibos ferroviarios, frenos/calzas de trincaje marítimo y declaraciones IMDG para carrotanques con materiales peligrosos.',
      qualityRestrictionsAndRisksEn:
        'Strict track/deck weight balance, railway clearance gauges, marine railcar lashing and IMDG compliance for tank cars.',
      regulatoryBacking: 'Reglas de Operación Ferrobuque ASIPONA, Código IMDG, AAR ferroviario y ANAM/CBP.',
      regulatoryBackingEn: 'ASIPONA Rail Ferry Rules, IMDG Code, AAR rail standards & ANAM/CBP.',
    };
  }

  if (archetype === 'chemical') {
    return {
      name: `${num} ${rawName}`,
      identityAndDescription:
        'Producto químico líquido o fluido industrial a granel. Densidad típica: 0.78–1.53 g/cm³ según grado; requiere validación de HDS/MSDS, compatibilidad metalúrgica (SS316L/recubierto/acero al carbón) y punto de inflamación.',
      identityAndDescriptionEn:
        'Bulk liquid chemical or industrial fluid. Typical density 0.78–1.53 g/cm³; requires SDS review, tank metallurgy check (SS316L/coated/CS) and flash point verification.',
      maritimeAndLandHandling:
        'Circuito 100% cerrado con líneas dedicadas, bridas ANSI 150# (4"–8"), arranque antiestático ≤1 m/s, enlace ESD buque-tierra y barrido final con nitrógeno o pigging.',
      maritimeAndLandHandlingEn:
        '100% closed-loop dedicated lines, 4"–8" ANSI 150# flanges, ≤1 m/s static startup, ESD interlock and final N₂/pig line clearing.',
      qualityRestrictionsAndRisks:
        'Muestreo obligatorio First Foot Sample, control de humedad/pureza/inhibidor y validación de 3 cargas previas. EPP químico/FR, detección LEL/vapores y espuma AR-AFFF en muelle.',
      qualityRestrictionsAndRisksEn:
        'Mandatory First Foot Sample, purity/moisture/inhibitor checks and 3-previous-cargoes review. FR/chemical PPE, LEL monitoring and AR-AFFF foam readiness.',
      regulatoryBacking: 'Código IBC, MARPOL Anexo II, ISGOTT / CDI-T, HDS vigente y NOM-018-STPS.',
      regulatoryBackingEn: 'IBC Code, MARPOL Annex II, ISGOTT / CDI-T, current SDS & NOM-018-STPS.',
    };
  }

  if (archetype === 'offshore_epc') {
    return {
      name: `${num} ${rawName}`,
      identityAndDescription:
        'Estructuras costa afuera, módulos EPC, tubería revestida, equipos sobredimensionados Heavy Lift y suministros para plataformas marinas (pesos unitarios desde 20 hasta >2,000 TM).',
      identityAndDescriptionEn:
        'Offshore structures, EPC modules, coated line pipe, oversized Heavy Lift gear and platform supplies (unit weights from 20 to >2,000 MT).',
      maritimeAndLandHandling:
        'Izaje especializado con grúas sobre orugas de gran capacidad (300–1,200+ TM) o maniobras Ro-Ro / Load-Out con plataformas modulares autopropulsadas (SPMT) sobre muelles reforzados.',
      maritimeAndLandHandlingEn:
        'Heavy crawler cranes (300–1,200+ MT) or SPMT Ro-Ro / Load-Out engineering across reinforced heavy-duty quays.',
      qualityRestrictionsAndRisks:
        'Ingeniería de izaje certificada (rigging plan), cálculo de centro de gravedad y resistencia del delantal (t/m²), trincaje marítimo (sea-fastening) auditado por Marine Warranty Surveyor (MWS).',
      qualityRestrictionsAndRisksEn:
        'Certified rigging plan, center-of-gravity & quay bearing load checks (t/m²) and Marine Warranty Surveyor (MWS) sea-fastening sign-off.',
      regulatoryBacking: 'Código CSS / OMI, Normas DNV/ABS/MWS, PEMEX/ASEA Offshore y Capitanía de Puerto.',
      regulatoryBackingEn: 'IMO CSS Code, DNV/ABS/MWS standards, PEMEX/ASEA Offshore & Harbor Master.',
    };
  }

  return {
    name: `${num} ${rawName}`,
    identityAndDescription:
      'Carga general fraccionada, proyectos industriales o mercancía especializada manejada bajo protocolo aduanal y portuario del recinto.',
    identityAndDescriptionEn:
      'Breakbulk general cargo, industrial project shipments or specialized freight managed under bonded port rules.',
    maritimeAndLandHandling:
      'Maniobra con grúas de muelle o buque con eslingas/balancines certificados hacia patios pavimentados, bodegas cubiertas, transporte especializado o espuela ferroviaria.',
    maritimeAndLandHandlingEn:
      'Handled via shore/ship cranes with certified slings/spreader beams to paved yards, covered warehouses, heavy haulage or rail spur.',
    qualityRestrictionsAndRisks:
      'Verificación de pesos/dimensiones, plan de izaje y trincaje seguro, integridad de embalajes y control documental previo en ANAM.',
    qualityRestrictionsAndRisksEn:
      'Weight/dimension verification, certified lifting/lashing plan, packaging integrity and advance ANAM clearance.',
    regulatoryBacking: 'Código CSS OMI, Reglas de Operación portuarias vigentes, PBIP Nivel 1 y ANAM.',
    regulatoryBackingEn: 'IMO CSS Code, active Port Operating Rules, ISPS Level 1 & ANAM.',
  };
}

function getArchetypeTemplates(
  archetype: DomainArchetype,
  port: PortProfile,
  entityName: string,
  berthsSummary: string,
  maxDraftDisplay: string,
  storageText: string,
  products: string[]
): {
  chains: DossierChainSolution[];
  phases: DossierFlowPhase[];
  methods: DossierTransferMethod[];
  equipment: DossierEquipmentRow[];
  rates: DossierOperationalRate[];
  turnaround: string[];
  turnaroundEn: string[];
  muellajeRow: DossierTariffRow;
  ppe: string;
  ppeEn: string;
  weather: string;
  weatherEn: string;
  emergency: string;
  emergencyEn: string;
} {
  const isPacific =
    port.region === 'PACÍFICO NORTE' ||
    port.region === 'PACÍFICO CENTRO' ||
    port.region === 'PACÍFICO SUR';
  const weatherPhenomenon = isPacific
    ? 'eventos de Mar de Fondo, oleaje de largo período o ciclones tropicales del Pacífico'
    : 'frentes fríos (eventos de Norte), rachas >25–30 kt o tormentas tropicales del Golfo/Caribe';
  const weatherPhenomenonEn = isPacific
    ? 'Pacific long-period swell (Mar de Fondo) or tropical cyclones'
    : 'Gulf/Caribbean cold fronts (Norte gales >25–30 kt) or tropical storms';

  switch (archetype) {
    case 'chemical':
      return {
        chains: [
          {
            actor: 'Armadores y Fletadores Quimiqueros',
            actorEn: 'Chemical Tanker Owners & Charterers',
            solution: `Atención dedicada a quimiqueros (Parcel Tankers) en ${berthsSummary} con líneas segregadas, protocolo ISGOTT/SSSCL y control de contrapresión.`,
            solutionEn: `Dedicated Parcel Tanker berthing at ${berthsSummary} with segregated lines, ISGOTT/SSSCL compliance and backpressure management.`,
          },
          {
            actor: 'Industria Química, Petroquímica y Agroindustrial',
            actorEn: 'Chemical, Petrochemical & Agro-Liquid Industry',
            solution: `Almacenamiento especializado (${storageText}) con integridad de grado, control térmico/inerte y trazabilidad analítica.`,
            solutionEn: `Specialized tankage (${storageText}) ensuring grade integrity, thermal/inert protection and analytical traceability.`,
          },
          {
            actor: 'Operadores de Autotanques y Ferrocarril',
            actorEn: 'Road Tanker & Rail Tank-Car Operators',
            solution: `Despacho fiscal en islas de carga certificadas y conectividad hacia corredores industriales de ${port.state}.`,
            solutionEn: `Bonded dispatch through certified loading racks serving industrial corridors across ${port.state}.`,
          },
          {
            actor: 'Agencias Navieras (ISS Marine Services)',
            actorEn: 'Shipping Agencies (ISS Marine Services)',
            solution: `Coordinación integral de Comité de Operaciones (${port.authority}), inspección First Foot, Shore Tank Gauging y cumplimiento PBIP.`,
            solutionEn: `Full Operations Committee coordination (${port.authority}), First Foot sampling, Shore Tank Gauging and ISPS compliance.`,
          },
        ],
        phases: [
          {
            phase: 'Fase 1: Atraque y Seguridad Pre-Transferencia',
            phaseEn: 'Phase 1: Berthing & Pre-Transfer Safety',
            description: 'Junta de seguridad buque-tierra, firma del ISGOTT SSSCL, enlace de paro ESD, tierra física y toma de First Foot Sample.',
            descriptionEn: 'Ship-shore safety conference, ISGOTT SSSCL sign-off, ESD interlock test, earthing and First Foot Sample.',
            control: 'ISGOTT / SSSCL · First Foot · Inspector Independiente',
            controlEn: 'ISGOTT / SSSCL · First Foot · Independent Surveyor',
          },
          {
            phase: 'Fase 2: Conexión y Prueba de Hermeticidad',
            phaseEn: 'Phase 2: Hookup & Pressure Test',
            description: 'Acoplamiento de mangueras/brazos certificados en bridas ANSI 150# con bridas aislantes, verificación de empaques y purga N₂ cuando aplica.',
            descriptionEn: 'Certified hose/arm hookup to ANSI 150# insulating flanges, gasket check and dry N₂ purge where required.',
            control: 'Prueba hidrostática vigente · Hermeticidad · Purga N₂',
            controlEn: 'Valid hose test · Leak test · N₂ purge',
          },
          {
            phase: 'Fase 3: Bombeo en Circuito Cerrado',
            phaseEn: 'Phase 3: Closed-Loop Transfer',
            description: 'Arranque controlado ≤1.0 m/s para acumuladores estáticos, escalamiento a caudal nominal y control continuo de presión, temperatura y nivel.',
            descriptionEn: '≤1.0 m/s static-control startup ramping to nominal rate under continuous pressure, temperature and ullage monitoring.',
            control: 'Telemetría de tanques · Control térmico · Enlace ESD',
            controlEn: 'Tank telemetry · Thermal control · ESD link',
          },
          {
            phase: 'Fase 4: Barrido de Línea, Medición y Despacho',
            phaseEn: 'Phase 4: Line Clearing, Gauging & Dispatch',
            description: 'Line clearing / pigging con N₂ o aire seco, conciliación Shore Tank Gauging vs Ullage y liberación fiscal ANAM hacia pipas/ferrocarril.',
            descriptionEn: 'N₂ or dry-air line clearing/pigging, Shore Tank vs Ullage reconciliation and ANAM release to tankers/rail.',
            control: 'Shore Tank Gauging · Ullage · Pedimento ANAM',
            controlEn: 'Shore Tank Gauging · Ullage · ANAM Release',
          },
        ],
        methods: [
          {
            title: 'Trasiego Químico en Circuito Cerrado',
            titleEn: 'Closed-Loop Chemical Transfer',
            detail: 'Mangueras certificadas EN 13765 / brazos químicos y tuberías dedicadas hacia tanques segregados con control de vapores e inertización.',
            detailEn: 'EN 13765 certified hoses / loading arms feeding segregated tanks with vapor control and inerting.',
          },
          {
            title: 'Evacuación Terrestre y Ferroviaria',
            titleEn: 'Road & Rail Tank Dispatch',
            detail: 'Islas de carga/descarga de autotanques y/o carros tanque ferroviarios con báscula certificada y control de calidad en recinto.',
            detailEn: 'Road tanker and/or rail tank-car loading bays equipped with certified weighbridges and QC sampling.',
          },
        ],
        equipment: [
          {
            system: 'Manifolds y Ductos Dedicados',
            systemEn: 'Dedicated Manifolds & Headers',
            specs: 'Líneas 6"–10" ANSI 150# acero inoxidable / recubierto / térmico según producto',
            specsEn: '6"–10" ANSI 150# stainless / coated / heat-traced pipelines per grade',
            functionDesc: 'Trasiego segregado buque-tierra sin contaminación cruzada.',
            functionDescEn: 'Segregated ship-to-tank transfer without cross-contamination.',
            ownership: `${entityName} / ${port.authority}`,
            ownershipEn: `${entityName} / ${port.authority}`,
          },
          {
            system: 'Parque de Tanques Especializados',
            systemEn: 'Specialized Tank Farm',
            specs: storageText,
            specsEn: storageText,
            functionDesc: 'Almacenamiento fiscal con control de temperatura, venteo y diques secundarios.',
            functionDescEn: 'Bonded storage with thermal control, venting and secondary bunds.',
            ownership: entityName,
            ownershipEn: entityName,
          },
          {
            system: 'Casa de Bombas y Calentamiento / N₂',
            systemEn: 'Pump House & Heating / N₂ Skid',
            specs: 'Bombas centrífugas y desplazamiento positivo + red de calentamiento/inertización',
            specsEn: 'Centrifugal & PD pumps plus thermal heating / nitrogen blanketing grid',
            functionDesc: 'Mantiene viscosidad operativa, pureza y seguridad contra atmósferas inflamables.',
            functionDescEn: 'Maintains pumpable viscosity, purity and inert vapor spaces.',
            ownership: entityName,
            ownershipEn: entityName,
          },
          {
            system: 'Seguridad ESD y Contraincendio',
            systemEn: 'ESD & Fire Protection Network',
            specs: 'Paro rápido buque-tierra, espuma AR-AFFF, regaderas/lavaojos y barrera preventiva',
            specsEn: 'Ship-shore ESD, AR-AFFF foam monitors, safety showers & spill boom',
            functionDesc: 'Respuesta inmediata ante fuga química, incendio de solventes o derrame.',
            functionDescEn: 'Immediate mitigation of chemical leaks, polar-solvent fires or spills.',
            ownership: `${entityName} / CUMAR`,
            ownershipEn: `${entityName} / CUMAR`,
          },
        ],
        rates: [
          {
            product: products[0] || 'Productos Químicos / Fluidos Ligeros',
            densityOrStowage: '0.78 – 1.05 g/cm³',
            rateRange: '150 – 380 TM/hr',
            dailyReference: '3,600 – 8,500 TM/día',
            dailyReferenceEn: '3,600 – 8,500 MT/day',
            determinants: 'Arranque ≤1.0 m/s, diámetro de línea, presión de manifold y aprobación First Foot.',
            determinantsEn: '≤1.0 m/s startup, line size, manifold pressure & First Foot release.',
          },
          {
            product: products[1] || 'Fluidos de Alta Densidad / Viscosos / Térmicos',
            densityOrStowage: '1.05 – 1.53 g/cm³',
            rateRange: '180 – 450 TM/hr',
            dailyReference: '4,300 – 10,000 TM/día',
            dailyReferenceEn: '4,300 – 10,000 MT/day',
            determinants: 'Temperatura controlada en tanque/ducto, viscosidad real y capacidad de bombeo.',
            determinantsEn: 'Controlled cargo temperature, actual viscosity and pumping capacity.',
          },
        ],
        turnaround: [
          'Pre-validación 48–72 h de HDS/MSDS, certificado IBC, SIRE/CDI y listas de 3 cargas previas.',
          'Agilización de muestreo First Foot y análisis de laboratorio inmediatamente al atraque.',
          'Planeación de múltiples líneas simultáneas y disponibilidad oportuna de N₂ para barrido.',
          'Coordinación anticipada de ventana en Comité de Operaciones evitando alertas meteorológicas.',
        ],
        turnaroundEn: [
          '48–72h pre-validation of SDS, IBC cert, SIRE/CDI and 3-previous-cargoes lists.',
          'Fast-track First Foot sampling and lab sign-off immediately upon berthing.',
          'Simultaneous multi-line hookup planning and pre-staged N₂ for line clearing.',
          'Advance Operations Committee booking ahead of weather advisories.',
        ],
        muellajeRow: {
          concept: 'Muellaje Fluidos / Petroquímicos (Referencia 2026)',
          conceptEn: 'Wharfage — Fluids / Petrochemicals (2026 Ref.)',
          rate: port.id === 'mxcoa' ? '$11.37 – $12.12 MXN / TM' : 'Tarifa ASIPONA 2026 Fluidos',
          unitAndPayment: 'Por TM operada por muelle público. Pago en términos ASIPONA (3 días hábiles).',
          unitAndPaymentEn: 'Per MT handled across public quay. Payable per ASIPONA 3-day terms.',
        },
        ppe: 'Ropa FR antiestática, casco con barbiquejo, gafas cerradas, botas dieléctricas y respirador con cartuchos para vapores / protección química o térmica según HDS.',
        ppeEn: 'FR anti-static clothing, hard hat with chinstrap, sealed goggles, dielectric boots and vapor/chemical/thermal PPE per SDS.',
        weather: `Suspensión inmediata de transferencias químicas ante tormenta eléctrica, rachas críticas o cierre portuario por ${weatherPhenomenon}.`,
        weatherEn: `Immediate chemical transfer stop during lightning storms, critical gusts or port closures due to ${weatherPhenomenonEn}.`,
        emergency: 'Activación de paro de emergencia ESD, red fija contra incendio con espuma AR-AFFF, contención en diques secundarios y respuesta HAZMAT coordinada con CUMAR.',
        emergencyEn: 'ESD activation, fixed AR-AFFF foam fire protection, secondary bund containment and CUMAR HAZMAT response.',
      };

    case 'gas_lng':
      return {
        chains: [
          {
            actor: 'Armadores de Buques Gaseros (VLGC / MGC / LNG)',
            actorEn: 'Gas Carrier Owners (VLGC / MGC / LNG)',
            solution: `Atención especializada en ${berthsSummary} bajo estándares SIGTTO/IGC con brazos criogénicos ERC/PERC y retorno de vapores.`,
            solutionEn: `Specialized SIGTTO/IGC berthing at ${berthsSummary} with ERC/PERC cryogenic arms and boil-off vapor return.`,
          },
          {
            actor: 'Complejos Petroquímicos y Generación Energética',
            actorEn: 'Petrochemical Complexes & Power Generation',
            solution: `Suministro continuo por ducto y almacenaje criogénico/presurizado (${storageText}) con cero interrupciones.`,
            solutionEn: `Continuous pipeline feed and cryogenic/pressurized storage (${storageText}) with high availability.`,
          },
          {
            actor: 'Operadores de Ductos y Distribución Energética',
            actorEn: 'Pipeline & Energy Distribution Operators',
            solution: `Integración directa con sistemas troncales de gas, etano, GLP o amoníaco hacia ${port.state} y red nacional.`,
            solutionEn: `Direct tie-in to gas, ethane, LPG or ammonia trunklines serving ${port.state} and national corridors.`,
          },
          {
            actor: 'Agencias Navieras (ISS Marine Services)',
            actorEn: 'Shipping Agencies (ISS Marine Services)',
            solution: `Coordinación de compatibilidad buque-tierra (Optimoor), remolcadores de escolta, inspección IGC/SIRE y despacho ${port.authority}.`,
            solutionEn: `Ship-shore compatibility (Optimoor), escort tugs, IGC/SIRE clearance and ${port.authority} coordination.`,
          },
        ],
        phases: [
          {
            phase: 'Fase 1: Compatibilidad Pre-Arribo y Atraque Escoltado',
            phaseEn: 'Phase 1: Pre-Arrival Compatibility & Escorted Berthing',
            description: 'Estudio de compatibilidad SIGTTO/Optimoor, escolta reforzada de remolcadores, amarre con ganchos de liberación rápida (QRH) y enlace óptico ESD.',
            descriptionEn: 'SIGTTO/Optimoor compatibility, escorted tug berthing, Quick Release Hooks (QRH) and optical ESD link.',
            control: 'SIGTTO · Optimoor · Prueba ESD Warm/Cold',
            controlEn: 'SIGTTO · Optimoor · Warm/Cold ESD Test',
          },
          {
            phase: 'Fase 2: Purga N₂ y Enfriamiento Criogénico (Cool-Down)',
            phaseEn: 'Phase 2: N₂ Purging & Cryogenic Cool-Down',
            description: 'Conexión de brazos criogénicos QCDC, prueba de presión/hermeticidad con nitrógeno y enfriamiento gradual de líneas hasta temperatura operativa.',
            descriptionEn: 'QCDC cryogenic arm hookup, N₂ leak test and controlled line cool-down to operating temperature.',
            control: 'O₂ <0.5% · Punto de rocío · Presión de prueba',
            controlEn: 'O₂ <0.5% · Dew point · Pressure hold',
          },
          {
            phase: 'Fase 3: Transferencia Criogénica / Presurizada',
            phaseEn: 'Phase 3: Cryogenic / Pressurized Transfer',
            description: 'Bombeo a régimen controlado con retorno continuo de vapores (BOG) manteniendo equilibrio de presión en tanques de buque y tierra.',
            descriptionEn: 'Controlled pumping with continuous boil-off gas (BOG) return maintaining tank pressure equilibrium.',
            control: 'Monitoreo LEL/NH₃ · Presión/Temperatura · Tensión de amarras',
            controlEn: 'LEL/NH₃ watch · Pressure/Temp · Mooring line tension',
          },
          {
            phase: 'Fase 4: Drenado, Purga, Desconexión y CTMS',
            phaseEn: 'Phase 4: Draining, Purging, Disconnect & CTMS',
            description: 'Drenado de brazos, purga inerte con nitrógeno hasta lecturas seguras, desconexión QCDC y cierre de custodia CTMS / documentación aduanal.',
            descriptionEn: 'Arm draining, inert N₂ purge to safe gas readings, QCDC disconnect and CTMS custody transfer closure.',
            control: 'CTMS certificado · Certificado de Calidad · Despacho ANAM',
            controlEn: 'Certified CTMS · Quality Cert · ANAM Clearance',
          },
        ],
        methods: [
          {
            title: 'Brazos Criogénicos con Desacoplamiento ERC / PERC',
            titleEn: 'Cryogenic Marine Arms with ERC / PERC',
            detail: 'Sistema rígido articulado con acople rápido QCDC, línea de retorno de vapores y corte automático ESD en caso de deriva del buque.',
            detailEn: 'Articulated rigid arms with QCDC, vapor return and automatic ESD/PERC breakaway on vessel drift.',
          },
        ],
        equipment: [
          {
            system: 'Brazos de Carga Criogénicos / Gas',
            systemEn: 'Cryogenic / Gas Loading Arms',
            specs: 'Brazos marinos con QCDC, ERC/PERC, retorno de vapores y enlace ESD óptico/eléctrico',
            specsEn: 'Marine loading arms with QCDC, ERC/PERC, vapor return & optical/electric ESD',
            functionDesc: 'Trasiego hermético de gases licuados a baja temperatura o presión.',
            functionDescEn: 'Hermetic transfer of refrigerated or pressurized liquefied gases.',
            ownership: entityName,
            ownershipEn: entityName,
          },
          {
            system: 'Almacenamiento Criogénico / Esferas',
            systemEn: 'Cryogenic Tanks / Spheres',
            specs: storageText,
            specsEn: storageText,
            functionDesc: 'Resguardo de gas licuado con recuperación de BOG y antorcha/quemador de seguridad.',
            functionDescEn: 'Liquefied gas storage with BOG recovery and safety flare.',
            ownership: entityName,
            ownershipEn: entityName,
          },
          {
            system: 'Ganchos QRH y Monitoreo de Amarras',
            systemEn: 'QRH Hooks & Mooring Load Monitoring',
            specs: 'Ganchos de liberación rápida con sensores de tensión y monitoreo ambiental/viento',
            specsEn: 'Quick Release Hooks with load cells and wind/current telemetry',
            functionDesc: 'Asegura permanencia estable del buque gasero durante transferencia criogénica.',
            functionDescEn: 'Maintains gas carrier berth stability throughout cryogenic transfer.',
            ownership: entityName,
            ownershipEn: entityName,
          },
        ],
        rates: [
          {
            product: products[0] || 'Gas Licuado Criogénico / Etano / GNL / Amoníaco',
            densityOrStowage: '0.42 – 0.68 g/cm³',
            rateRange: '500 – 3,500 m³/hr',
            dailyReference: '12,000 – 80,000 m³/día',
            dailyReferenceEn: '12,000 – 80,000 m³/day',
            determinants: 'Tiempo de cool-down, presión de retorno de vapores (BOG) y número de brazos activos.',
            determinantsEn: 'Cool-down duration, BOG vapor return pressure and active loading arms.',
          },
        ],
        turnaround: [
          'Validación SIGTTO / compatibilidad de manifold 7–15 días antes de la ventana de arribo.',
          'Pre-enfriamiento de líneas de tierra y disponibilidad de N₂ para acelerar cool-down y purga.',
          'Reserva anticipada de remolcadores de escolta y guardia contra incendio exigidos por Capitanía.',
          'Sincronización estricta de ventana con pronóstico de vientos y oleaje.',
        ],
        turnaroundEn: [
          'Complete SIGTTO ship-shore compatibility 7–15 days prior to arrival window.',
          'Pre-cool shore headers and stage N₂ supply to compress cool-down and purge time.',
          'Pre-book mandatory escort tugs and firefighting standby per Harbor Master rules.',
          'Synchronize berthing window tightly with wind and swell forecasts.',
        ],
        muellajeRow: {
          concept: 'Derechos Portuarios / Muellaje Gas Licuado (2026)',
          conceptEn: 'Port Dues / Liquefied Gas Wharfage (2026)',
          rate: port.id === 'mxcoa' ? '$11.37 – $12.12 MXN / TM' : 'Tarifa ASIPONA / Contrato Privado',
          unitAndPayment: 'Según régimen de muelle público o instalación privada cesionada.',
          unitAndPaymentEn: 'Per public quay tariff or private concession agreement.',
        },
        ppe: 'Overol FR ignífugo, protección criogénica en manifold, casco con barbiquejo, detector personal multigás (LEL/O₂/NH₃) y equipos SCBA en estación inmediata.',
        ppeEn: 'FR coveralls, cryogenic PPE at manifold, hard hat with chinstrap, personal multi-gas detector (LEL/O₂/NH₃) and standby SCBA.',
        weather: `Paro preventivo de transferencia y preparación de desatraque ante vientos >25 kt, tormenta eléctrica o ${weatherPhenomenon}.`,
        weatherEn: `Preventive transfer stop and unberthing readiness on winds >25 kt, lightning or ${weatherPhenomenonEn}.`,
        emergency: 'Disparo automático ESD-1/ESD-2 (PERC), cortinas de agua/espuma de alta expansión, sistema de detección gas/fuego y enlace inmediato con CUMAR y ASEA.',
        emergencyEn: 'Automatic ESD-1/ESD-2 (PERC) trip, deluge/high-expansion foam, gas/fire detection and direct CUMAR/ASEA command.',
      };

    case 'hydrocarbons':
      return {
        chains: [
          {
            actor: 'Armadores de Buques Tanque (MR / Panamax / Aframax)',
            actorEn: 'Product & Crude Tanker Owners (MR / Panamax / Aframax)',
            solution: `Atención continua en ${berthsSummary} (calado ${maxDraftDisplay}) con brazos marinos/monoboya bajo protocolo ISGOTT y OCIMF/SIRE.`,
            solutionEn: `Continuous berthing at ${berthsSummary} (draft ${maxDraftDisplay}) via marine arms/SPM under ISGOTT & OCIMF/SIRE standards.`,
          },
          {
            actor: 'Refinación, Comercializadores y Distribuidores de Combustibles',
            actorEn: 'Refining, Fuel Traders & Distributors',
            solution: `Almacenamiento y bombeo de alta capacidad (${storageText}) para abastecimiento energético regional y exportación de crudo/refinados.`,
            solutionEn: `High-capacity tankage & pumping (${storageText}) supporting regional fuel supply and crude/product exports.`,
          },
          {
            actor: 'Operadores de Poliductos, Autotanques y Ferrocarril',
            actorEn: 'Pipeline, Road Tanker & Rail Operators',
            solution: `Evacuación inmediata por poliductos troncales, llenaderas de pipas y espuelas ferroviarias hacia ${port.state}.`,
            solutionEn: `Immediate evacuation via trunk pipelines, truck loading racks and rail spurs serving ${port.state}.`,
          },
          {
            actor: 'Agencias Navieras (ISS Marine Services)',
            actorEn: 'Shipping Agencies (ISS Marine Services)',
            solution: `Gestión de ventanas PEMEX/ASIPONA, inspección SIRE/vetting, control de Ullage/OBQ/ROB y coordinación de escolta marítima.`,
            solutionEn: `PEMEX/ASIPONA window coordination, SIRE/vetting support, Ullage/OBQ/ROB reconciliation and tug escort.`,
          },
        ],
        phases: [
          {
            phase: 'Fase 1: Atraque, Vetting y Lista ISGOTT',
            phaseEn: 'Phase 1: Berthing, Vetting & ISGOTT Checklist',
            description: 'Amarre seguro, verificación de gas inerte (<8% O₂), firma del Ship/Shore Safety Checklist (SSSCL), barrera oleofílica y medición OBQ/Ullage inicial.',
            descriptionEn: 'Safe mooring, inert gas verification (<8% O₂), SSSCL sign-off, oil boom deployment and initial OBQ/Ullage.',
            control: 'ISGOTT · Gas Inerte <8% O₂ · Inspector de Cantidad',
            controlEn: 'ISGOTT · Inert Gas <8% O₂ · Cargo Inspector',
          },
          {
            phase: 'Fase 2: Conexión de Brazos / Mangueras y Arranque',
            phaseEn: 'Phase 2: Arm/Hose Hookup & Slow Start',
            description: 'Conexión de brazos marinos (MLA) o mangueras flotantes certificadas, prueba de hermeticidad y arranque controlado ≤1.0 m/s.',
            descriptionEn: 'Marine Loading Arm or floating hose connection, leak check and ≤1.0 m/s static-control start.',
            control: 'Prueba ESD · Control de velocidad inicial ≤1.0 m/s',
            controlEn: 'ESD test · ≤1.0 m/s slow-start check',
          },
          {
            phase: 'Fase 3: Bombeo a Régimen Nominal',
            phaseEn: 'Phase 3: Full-Rate Pumping',
            description: 'Transferencia de alto caudal con seguimiento horario de presión de manifold, tasa de bombeo, niveles en tierra y tensión de amarras.',
            descriptionEn: 'High-rate pumping with hourly manifold pressure, flow rate, shore tank level and mooring tension logs.',
            control: 'Control horario de caudales · Vigilancia de H₂S y LEL',
            controlEn: 'Hourly rate reconciliation · H₂S & LEL watch',
          },
          {
            phase: 'Fase 4: Desplazamiento, Medición Final y Despacho',
            phaseEn: 'Phase 4: Stripping, Final Gauging & Release',
            description: 'Achique/stripping de tanques (ROB), drenado de brazos, cierre de mediciones oficiales (Shore Tank / Meter / Ullage) y despacho aduanal ANAM/CRE.',
            descriptionEn: 'Tank stripping (ROB), arm draining, final custody gauging (Shore/Meter/Ullage) and ANAM/CRE clearance.',
            control: 'ROB / Ullage Final · B/L · Liberación ANAM',
            controlEn: 'Final ROB/Ullage · B/L · ANAM Release',
          },
        ],
        methods: [
          {
            title: 'Brazos de Carga Marinos (MLA) / Monoboya SPM',
            titleEn: 'Marine Loading Arms (MLA) / SPM Buoy',
            detail: 'Transferencia de alto volumen para crudo y destilados limpios/sucios con válvulas de corte rápido ESD y medición volumétrica/másica.',
            detailEn: 'High-volume crude and clean/dirty product transfer via ESD-interlocked arms/hoses and custody metering.',
          },
        ],
        equipment: [
          {
            system: 'Brazos Marinos / Mangueras de Hidrocarburos',
            systemEn: 'Marine Loading Arms / Hydrocarbon Hoses',
            specs: 'Brazos hidráulicos 8"–16" ANSI 150#/300# con desacoplamiento de emergencia (ERC)',
            specsEn: '8"–16" ANSI 150#/300# hydraulic arms with Emergency Release Coupling (ERC)',
            functionDesc: 'Transferencia de alto caudal entre buque tanque y parque de tanques.',
            functionDescEn: 'High-rate transfer between tanker and shore tank farm.',
            ownership: entityName,
            ownershipEn: entityName,
          },
          {
            system: 'Parque de Tanques y Medición Fiscal',
            systemEn: 'Tank Farm & Custody Metering',
            specs: storageText,
            specsEn: storageText,
            functionDesc: 'Almacenamiento estratégico, mezclado y control volumétrico fiscalizado.',
            functionDescEn: 'Strategic fuel/crude storage, blending and fiscal metering.',
            ownership: entityName,
            ownershipEn: entityName,
          },
          {
            system: 'Red Contraincendio y Barreras Oleofílicas',
            systemEn: 'Firefighting & Oil Containment',
            specs: 'Monitores de espuma AFFF/AR-AFFF, barreras flotantes de contención y lanchas de respuesta',
            specsEn: 'AFFF/AR-AFFF foam monitors, floating oil booms & response launches',
            functionDesc: 'Protección ambiental y contraincendio permanente durante operaciones de hidrocarburos.',
            functionDescEn: 'Continuous fire and marine spill defense during hydrocarbon calls.',
            ownership: `${entityName} / CUMAR`,
            ownershipEn: `${entityName} / CUMAR`,
          },
        ],
        rates: [
          {
            product: products[0] || 'Refinados Limpios (Gasolina / Diésel / Turbosina)',
            densityOrStowage: '0.73 – 0.85 g/cm³ (35°–58° API)',
            rateRange: '800 – 2,500 m³/hr',
            dailyReference: '18,000 – 55,000 m³/día',
            dailyReferenceEn: '18,000 – 55,000 m³/day',
            determinants: 'Contrapresión en poliducto/tanque, arranque antiestático ≤1 m/s y número de brazos.',
            determinantsEn: 'Pipeline/tank backpressure, ≤1 m/s static start and active arm count.',
          },
          {
            product: products[1] || 'Crudo / Combustóleo / Destilados Pesados',
            densityOrStowage: '0.88 – 0.98 g/cm³ (12°–28° API)',
            rateRange: '1,000 – 4,500 m³/hr',
            dailyReference: '24,000 – 100,000 m³/día',
            dailyReferenceEn: '24,000 – 100,000 m³/day',
            determinants: 'Temperatura de bombeo, viscosidad del crudo y capacidad de bombas de buque/tierra.',
            determinantsEn: 'Pumping temperature, crude viscosity and ship/shore pump capacity.',
          },
        ],
        turnaround: [
          'Confirmar vigencia de vetting (SIRE 2.0 / PEMEX), certificado CLC/Bunker y gas inerte operativo antes del arribo.',
          'Coordinar inspección de laboratorio y liberación aduanal CRE/ANAM previo a la desconexión.',
          'Optimizar secuencia de achique (stripping) y múltiples grados simultáneos para minimizar horas en muelle.',
          'Monitorear ventanas meteorológicas de barra y oleaje para ingreso/zarpe oportuno.',
        ],
        turnaroundEn: [
          'Verify active SIRE 2.0 / PEMEX vetting, CLC certs and inert gas system prior to arrival.',
          'Pre-stage lab analysis and CRE/ANAM clearances ahead of hose disconnection.',
          'Optimize tank stripping and concurrent grade pumping to compress berth occupancy.',
          'Track bar swell and wind windows for timely inbound/outbound transit.',
        ],
        muellajeRow: {
          concept: 'Muellaje / Derecho de Uso Hidrocarburos (2026)',
          conceptEn: 'Wharfage / Hydrocarbon Berth Fee (2026)',
          rate: port.id === 'mxcoa' ? '$11.37 MXN / TM' : 'Tarifa ASIPONA / PEMEX 2026',
          unitAndPayment: 'Según régimen de terminal pública ASIPONA o terminal marítima PEMEX.',
          unitAndPaymentEn: 'Per public ASIPONA schedule or PEMEX marine terminal regime.',
        },
        ppe: 'Overol ignífugo (FR) antiestático, casco con barbiquejo, lentes de seguridad, botas dieléctricas y detector personal de H₂S/LEL en área de manifold.',
        ppeEn: 'Anti-static FR coveralls, hard hat with chinstrap, safety glasses, dielectric boots and personal H₂S/LEL monitor at manifold.',
        weather: `Suspensión inmediata de bombeo ante tormenta eléctrica cercana, vientos >25–30 kt o cierres por ${weatherPhenomenon}.`,
        weatherEn: `Immediate pumping stop during nearby lightning, winds >25–30 kt or closures due to ${weatherPhenomenonEn}.`,
        emergency: 'Paro rápido ESD, activación de monitores de espuma, despliegue de barreras oleofílicas y Plan Nacional de Contingencia contra Derrames (SEMAR/ASEA).',
        emergencyEn: 'ESD trip, foam monitor activation, oil-boom containment and National Marine Spill Contingency Plan (SEMAR/ASEA).',
      };

    case 'agri_bulk':
      return {
        chains: [
          {
            actor: 'Armadores y Fletadores de Graneleros Agrícolas',
            actorEn: 'Agricultural Bulk Carrier Owners & Charterers',
            solution: `Descarga/embarque de alto rendimiento en ${berthsSummary} (calado ${maxDraftDisplay}) minimizando tiempos de espera y demoras en muelle.`,
            solutionEn: `High-rate grain discharge/loading at ${berthsSummary} (draft ${maxDraftDisplay}) compressing vessel turnaround and demurrage exposure.`,
          },
          {
            actor: 'Importadores, Molineros y Sector Pecuario',
            actorEn: 'Grain Importers, Millers & Feed Producers',
            solution: `Resguardo en silos/bodegas cubiertas (${storageText}) con protección contra humedad y trazabilidad de lotes.`,
            solutionEn: `Covered silo/warehouse storage (${storageText}) ensuring moisture protection and lot traceability.`,
          },
          {
            actor: 'Operadores Ferroviarios y Autotransporte',
            actorEn: 'Rail & Bulk Trucking Operators',
            solution: `Evacuación continua hacia tolvas ferroviarias y camiones con pesaje fiscal certificado hacia mercados de ${port.state} y el Altiplano.`,
            solutionEn: `Continuous rail hopper and bulk truck dispatch with certified weighing serving ${port.state} and Central Mexico.`,
          },
          {
            actor: 'Agencias Navieras (ISS Marine Services)',
            actorEn: 'Shipping Agencies (ISS Marine Services)',
            solution: `Gestión anticipada SENASICA/ANAM, coordinación de Draft Survey oficial, auditoría de Statement of Facts (SOF) y cumplimiento PBIP.`,
            solutionEn: `Advance SENASICA/ANAM clearance, official Draft Survey coordination, SOF auditing and ISPS compliance.`,
          },
        ],
        phases: [
          {
            phase: 'Fase 1: Atraque, SENASICA y Draft Survey Inicial',
            phaseEn: 'Phase 1: Berthing, SENASICA & Initial Draft Survey',
            description: 'Libre plática, inspección de bodegas y muestreo fitosanitario obligatorio SENASICA junto con lectura de Draft Survey inicial.',
            descriptionEn: 'Free pratique, hold opening, mandatory SENASICA phytosanitary sampling and initial Draft Survey.',
            control: 'Certificado SENASICA · Draft Survey inicial',
            controlEn: 'SENASICA Clearance · Initial Draft Survey',
          },
          {
            phase: 'Fase 2: Descarga / Embarque Mecanizado',
            phaseEn: 'Phase 2: Mechanized Bulk Transfer',
            description: 'Transferencia mediante torres neumáticas, bandas cerradas o grúas/almejas con tolvas ecológicas pesadoras protegiendo contra polvo y lluvia.',
            descriptionEn: 'Transfer via pneumatic towers, enclosed belts or ship cranes/grabs with eco-hoppers controlling dust and moisture.',
            control: 'Control de humedad · Cierre inmediato por lluvia',
            controlEn: 'Moisture check · Immediate rain closure',
          },
          {
            phase: 'Fase 3: Almacenamiento en Silos / Bodegas Techadas',
            phaseEn: 'Phase 3: Silo / Covered Warehouse Storage',
            description: 'Almacenaje segregado por grano con aireación/monitoreo térmico para preservar inocuidad y prevenir autocalentamiento en pastas/DDGS.',
            descriptionEn: 'Segregated storage with aeration and thermal monitoring protecting grain quality and preventing self-heating.',
            control: 'Termometría · Segregación fitosanitaria · Inventario fiscal',
            controlEn: 'Thermometry · Sanitary segregation · Bonded inventory',
          },
          {
            phase: 'Fase 4: Limpieza de Muelle, Draft Survey Final y Despacho',
            phaseEn: 'Phase 4: Quay Cleanup, Final Draft Survey & Dispatch',
            description: 'Barrido reglamentario del delantal del muelle, cierre de Draft Survey final y evacuación continua por ferrocarril y autotransporte.',
            descriptionEn: 'Mandatory quay apron sweeping, final Draft Survey closure and continuous rail/truck evacuation.',
            control: 'Limpieza reglamentaria · Draft Survey final · ANAM',
            controlEn: 'Quay cleanup · Final Draft Survey · ANAM',
          },
        ],
        methods: [
          {
            title: 'Descarga Mecanizada (Torres Neumáticas / Bandas / Almejas)',
            titleEn: 'Mechanized Grain Discharge (Pneumatic / Belts / Grabs)',
            detail: 'Combinación de succión neumática o grúas con almejas y tolvas ecológicas alimentando silos, bodegas cubiertas, furgones ferroviarios y tráilers.',
            detailEn: 'Pneumatic suction or ship/shore grabs with eco-hoppers feeding silos, warehouses, railcars and trucks.',
          },
        ],
        equipment: [
          {
            system: 'Sistemas de Descarga Agrícola',
            systemEn: 'Agricultural Discharge Systems',
            specs: 'Torres neumáticas, bandas cerradas antipolvo y/o grúas con almejas y tolvas ecológicas',
            specsEn: 'Pneumatic towers, enclosed dust-controlled belts and/or grab cranes with eco-hoppers',
            functionDesc: 'Extracción continua de granos y pastas oleaginosas minimizando merma.',
            functionDescEn: 'Continuous grain and meal extraction minimizing cargo loss.',
            ownership: `${entityName} / Buque`,
            ownershipEn: `${entityName} / Vessel`,
          },
          {
            system: 'Silos y Bodegas Cubiertas',
            systemEn: 'Silos & Covered Warehouses',
            specs: storageText,
            specsEn: storageText,
            functionDesc: 'Almacenaje seco segregado con control de temperatura y humedad.',
            functionDescEn: 'Dry segregated storage with temperature and moisture monitoring.',
            ownership: entityName,
            ownershipEn: entityName,
          },
          {
            system: 'Despacho Ferroviario y Camionero',
            systemEn: 'Rail & Road Dispatch',
            specs: 'Espuelas ferroviarias para tolvas graneleras, bahías de camiones y básculas fiscales',
            specsEn: 'Grain hopper rail spurs, truck loading bays & certified weighbridges',
            functionDesc: 'Evacuación multimodal acelerada hacia plantas procesadoras.',
            functionDescEn: 'High-speed multimodal evacuation to inland mills and feedlots.',
            ownership: `${entityName} / ${port.authority}`,
            ownershipEn: `${entityName} / ${port.authority}`,
          },
        ],
        rates: [
          {
            product: products[0] || 'Granos Pesados (Maíz Amarillo / Trigo / Sorgo / Soya)',
            densityOrStowage: '0.70 – 0.78 TM/m³ (1.28–1.43 m³/TM)',
            rateRange: '200 – 450 TM/hr',
            dailyReference: '4,800 – 9,500 TM/día',
            dailyReferenceEn: '4,800 – 9,500 MT/day',
            determinants: 'Disponibilidad de equipo mecanizado/almejas, lluvia, tiempos SENASICA y flujo de camiones/tren.',
            determinantsEn: 'Mechanized/grab availability, rain delays, SENASICA clearance & truck/rail cycle.',
          },
          {
            product: products[1] || 'Subproductos Ligeros (DDGS / Pasta de Soya)',
            densityOrStowage: '0.45 – 0.68 TM/m³ (1.47–2.22 m³/TM)',
            rateRange: '140 – 280 TM/hr',
            dailyReference: '3,200 – 6,000 TM/día',
            dailyReferenceEn: '3,200 – 6,000 MT/day',
            determinants: 'Menor densidad, tendencia a apelmazarse (bridging) y necesidad de tolvas con vibradores.',
            determinantsEn: 'Lower bulk density, caking/bridging behavior and vibrated hopper requirement.',
          },
        ],
        turnaround: [
          'Pre-tramitar requisitos fitosanitarios SENASICA y despacho anticipado ANAM 48 h previas al arribo.',
          'Garantizar disponibilidad simultánea de silos/bodegas y flota de tolvas ferroviarias/camiones.',
          'Monitorear ventanas de lluvia para cierre inmediato de escotillas y registro exacto en el SOF.',
          'Ejecutar Draft Survey inicial/final y barrido de muelle sin demoras al concluir trimming.',
        ],
        turnaroundEn: [
          'Pre-file SENASICA phytosanitary permits and ANAM advance clearances 48h pre-ETA.',
          'Ensure concurrent silo ullage and rail/truck evacuation capacity.',
          'Track rain squalls for rapid hatch closing and exact SOF logging.',
          'Execute initial/final Draft Survey and quay sweeping immediately upon hold completion.',
        ],
        muellajeRow: {
          concept: 'Muellaje Graneles Agrícolas (2026)',
          conceptEn: 'Wharfage — Agricultural Bulk (2026)',
          rate: port.id === 'mxcoa' ? '$12.12 MXN / TM' : 'Tarifa ASIPONA 2026 Granel Agrícola',
          unitAndPayment: 'Por TM operada en muelle público. Pago según términos portuarios vigentes.',
          unitAndPaymentEn: 'Per MT handled across public quay. Payable per active port terms.',
        },
        ppe: 'Casco con barbiquejo, chaleco de alta visibilidad, botas con casquillo, goggles cerrados y respirador contra polvo orgánico agrícola.',
        ppeEn: 'Hard hat with chinstrap, hi-vis vest, steel-toe boots, sealed goggles and organic grain-dust respirator.',
        weather: `Suspensión inmediata de apertura de escotillas y maniobras ante lluvia o humedad crítica, tormenta eléctrica o ${weatherPhenomenon}.`,
        weatherEn: `Immediate hatch closing and discharge stop on rain/high humidity, lightning or ${weatherPhenomenonEn}.`,
        emergency: 'Control de incendios en polvo orgánico combustible (sin chorros directos que levanten nube), protocolo PBIP y respuesta coordinada con CUMAR.',
        emergencyEn: 'Combustible grain-dust fire control (avoiding dust dispersion), ISPS protocol and CUMAR coordination.',
      };

    case 'mineral_bulk':
      return {
        chains: [
          {
            actor: 'Armadores de Graneleros (Handysize / Supramax / Capesize)',
            actorEn: 'Dry Bulk Owners (Handysize / Supramax / Capesize)',
            solution: `Atención en ${berthsSummary} (calado ${maxDraftDisplay}) con sistemas de descarga/embarque de alto tonelaje y control de trimado.`,
            solutionEn: `Berthing at ${berthsSummary} (draft ${maxDraftDisplay}) with high-capacity bulk handling and trim control.`,
          },
          {
            actor: 'Industria Minera, Siderúrgica, Cementera y de Fertilizantes',
            actorEn: 'Mining, Steel, Cement & Fertilizer Industries',
            solution: `Capacidad de acopio y transferencia (${storageText}) con segregación por calidad y pesaje fiscal certificado.`,
            solutionEn: `Storage and transfer capacity (${storageText}) with grade segregation and certified fiscal weighing.`,
          },
          {
            actor: 'Operadores Ferroviarios y Autotransporte Pesado',
            actorEn: 'Rail & Heavy Haulage Operators',
            solution: `Evacuación de grandes volúmenes en góndolas ferroviarias y tolvas/volteos hacia corredores industriales de ${port.state}.`,
            solutionEn: `High-volume evacuation via rail gondolas and dump/hopper trucks serving ${port.state} industry.`,
          },
          {
            actor: 'Agencias Navieras (ISS Marine Services)',
            actorEn: 'Shipping Agencies (ISS Marine Services)',
            solution: `Control de Draft Survey inicial/final, certificados IMSBC/TML, coordinación en Comité ${port.authority} y auditoría de tiempos.`,
            solutionEn: `Initial/final Draft Survey control, IMSBC/TML certs, ${port.authority} Committee booking and SOF auditing.`,
          },
        ],
        phases: [
          {
            phase: 'Fase 1: Atraque, Limpieza de Bodegas y Draft Survey',
            phaseEn: 'Phase 1: Berthing, Hold Check & Draft Survey',
            description: 'Verificación de aptitud de bodegas, certificados IMSBC (TML/humedad si aplica) y lectura de Draft Survey inicial.',
            descriptionEn: 'Hold suitability check, IMSBC/TML certificate audit and initial Draft Survey reading.',
            control: 'IMSBC · Draft Survey inicial · Control ambiental',
            controlEn: 'IMSBC · Initial Draft Survey · Dust controls',
          },
          {
            phase: 'Fase 2: Transferencia Mecánica o Neumática',
            phaseEn: 'Phase 2: Mechanical or Pneumatic Transfer',
            description: 'Operación con almejas/grúas, cargadores de banda o tubería neumática cerrada manteniendo equilibrio estructural del buque.',
            descriptionEn: 'Grab cranes, shiploader belts or closed pneumatic piping maintaining vessel structural balance.',
            control: 'Plan de carga/descarga · Supresión de polvo',
            controlEn: 'Loading/discharge sequence · Dust suppression',
          },
          {
            phase: 'Fase 3: Acopio Segregado en Patios / Silos',
            phaseEn: 'Phase 3: Segregated Yard / Silo Stockpiling',
            description: 'Almacenamiento por grado mineral, fertilizante o cemento con protección ambiental y monitoreo de inventario.',
            descriptionEn: 'Grade-segregated stockpiling/silo storage with environmental dust containment.',
            control: 'Segregación de lotes · Báscula certificada',
            controlEn: 'Lot segregation · Certified weighbridge',
          },
          {
            phase: 'Fase 4: Trimming, Limpieza y Evacuación Multimodal',
            phaseEn: 'Phase 4: Trimming, Cleanup & Multimodal Dispatch',
            description: 'Barrido final de bodegas (payloaders), limpieza en seco de muelle, cierre de Draft Survey final y despacho por tren/camión.',
            descriptionEn: 'Final hold trimming (payloaders), dry quay sweeping, final Draft Survey and rail/truck dispatch.',
            control: 'Draft Survey final · Limpieza en seco · ANAM',
            controlEn: 'Final Draft Survey · Dry quay cleanup · ANAM',
          },
        ],
        methods: [
          {
            title: 'Descarga/Embarque Mecánico con Almejas, Bandas o Neumático',
            titleEn: 'Mechanical Grab, Belt Conveyor or Closed Pneumatic Handling',
            detail: 'Equipo de alto rendimiento adaptado a densidad del mineral, con tolvas antipolvo, payloaders para trimming y báscula certificada.',
            detailEn: 'High-throughput mineral handling using dust-skirted hoppers, trimming payloaders and certified weighbridges.',
          },
        ],
        equipment: [
          {
            system: 'Grúas, Almejas y Bandas / Tuberías',
            systemEn: 'Cranes, Grabs & Conveyors / Pipelines',
            specs: 'Grúas de muelle/buque con almejas graneleras, tolvas antipolvo o bandas mecanizadas',
            specsEn: 'Shore/ship cranes with bulk grabs, dust-skirted hoppers or belt conveyors',
            functionDesc: 'Transferencia continua de granel mineral, cemento, fertilizantes o acero.',
            functionDescEn: 'Continuous transfer of mineral bulk, cement, fertilizers or steel.',
            ownership: `${entityName} / Buque`,
            ownershipEn: `${entityName} / Vessel`,
          },
          {
            system: 'Patios de Acopio, Bodegas y Silos',
            systemEn: 'Stockpile Yards, Warehouses & Silos',
            specs: storageText,
            specsEn: storageText,
            functionDesc: 'Almacenamiento segregado de alto volumen para consolidación marítima.',
            functionDescEn: 'High-volume segregated storage for seaborne consolidation.',
            ownership: entityName,
            ownershipEn: entityName,
          },
          {
            system: 'Maquinaria de Trimming y Despacho',
            systemEn: 'Trimming Gear & Dispatch Weighbridges',
            specs: 'Payloaders, minicargadores, básculas camioneras/ferroviarias y espuela ferroviaria',
            specsEn: 'Wheel loaders, skid-steers, truck/rail weighbridges & rail spur',
            functionDesc: 'Barrido final de bodegas y evacuación terrestre/ferroviaria.',
            functionDescEn: 'Final hold trimming and inland road/rail evacuation.',
            ownership: entityName,
            ownershipEn: entityName,
          },
        ],
        rates: [
          {
            product: products[0] || 'Granel Mineral / Cemento / Fertilizante',
            densityOrStowage: '1.05 – 2.20 TM/m³ (0.45–0.95 m³/TM)',
            rateRange: '250 – 650 TM/hr',
            dailyReference: '5,500 – 14,000 TM/día',
            dailyReferenceEn: '5,500 – 14,000 MT/day',
            determinants: 'Número de grúas/bandas activas, capacidad de almejas, fluidez de acarreo y trimming final.',
            determinantsEn: 'Active cranes/belts, grab capacity, haulage cycle and final hold trimming.',
          },
        ],
        turnaround: [
          'Validar plan secuencial de carga/descarga respetando esfuerzos de casco y Draft Survey.',
          'Garantizar flota suficiente de camiones/góndolas y tolvas sin congestión en el delantal.',
          'Coordinar ingreso inmediato de payloaders para reducir horas de trimming final en bodegas.',
          'Cumplir limpieza en seco de muelle para evitar sanciones portuarias y demoras de zarpe.',
        ],
        turnaroundEn: [
          'Validate hold-by-hold sequence honoring hull stress limits and Draft Survey.',
          'Maintain uninterrupted haulage trucks/gondolas and hopper cycle on the apron.',
          'Stage trimming payloaders promptly to compress final hold cleanup hours.',
          'Execute dry quay sweeping promptly to prevent port penalties or sailing delays.',
        ],
        muellajeRow: {
          concept: 'Muellaje Graneles Minerales (2026)',
          conceptEn: 'Wharfage — Mineral Bulk (2026)',
          rate: port.id === 'mxcoa' ? '$10.62 MXN / TM' : 'Tarifa ASIPONA 2026 Granel Mineral',
          unitAndPayment: 'Por TM operada por muelle público. Pago en términos ASIPONA.',
          unitAndPaymentEn: 'Per MT handled across public quay. Payable per ASIPONA terms.',
        },
        ppe: 'Casco con barbiquejo, chaleco reflejante, botas de seguridad, goggles cerrados y respirador N95/P100 para polvo mineral/alcalino.',
        ppeEn: 'Hard hat with chinstrap, hi-vis vest, steel-toe boots, sealed goggles and N95/P100 dust respirator.',
        weather: `Suspensión de productos higroscópicos/solubles (cemento abierto, fertilizantes, clínker) ante lluvia intensa, tormenta eléctrica o ${weatherPhenomenon}.`,
        weatherEn: `Suspension of moisture-sensitive bulk (fertilizers, open cement, clinker) in heavy rain, lightning or ${weatherPhenomenonEn}.`,
        emergency: 'Supresión de emisiones de polvo, limpieza en seco sin descarga al mar/río, control térmico en carbón/azufre y enlace con CUMAR.',
        emergencyEn: 'Dust suppression, dry spill recovery (zero water washdown), coal/sulfur thermal watch and CUMAR coordination.',
      };

    case 'containers':
      return {
        chains: [
          {
            actor: 'Líneas Navieras Portacontenedores (Mainline & Feeder)',
            actorEn: 'Container Shipping Lines (Mainline & Feeder)',
            solution: `Ventanas fijas de atraque en ${berthsSummary} (calado ${maxDraftDisplay}) con grúas STS de alta productividad y bajos tiempos de estadía.`,
            solutionEn: `Fixed berthing windows at ${berthsSummary} (draft ${maxDraftDisplay}) with high-productivity STS cranes and rapid turnarounds.`,
          },
          {
            actor: 'Importadores, Exportadores y Cadena de Frío',
            actorEn: 'Importers, Exporters & Cold-Chain Shippers',
            solution: `Patios automatizados/RTG (${storageText}), racks Reefer monitoreados 24/7, despacho ágil y trazabilidad TOS en tiempo real.`,
            solutionEn: `RTG/automated yards (${storageText}), 24/7 monitored Reefer racks, rapid customs clearance and real-time TOS visibility.`,
          },
          {
            actor: 'Operadores Intermodales (Autotransporte y Ferrocarril)',
            actorEn: 'Intermodal Road & Rail Operators',
            solution: `Puertas inteligentes con OCR/citas electrónicas y espuelas intermodales de doble estiba hacia ${port.state} y el centro del país.`,
            solutionEn: `Smart OCR appointment gates and double-stack intermodal rail spurs linking ${port.state} and Central Mexico.`,
          },
          {
            actor: 'Agencias Navieras (ISS Marine Services)',
            actorEn: 'Shipping Agencies (ISS Marine Services)',
            solution: `Coordinación de Bay Plan / EDI (BAPLIE/MOVINS), VGM, manifiestos VUMCE/ANAM, carga peligrosa IMDG y despacho puntual.`,
            solutionEn: `EDI Bay Plan (BAPLIE/MOVINS), VGM, VUMCE/ANAM manifests, IMDG compliance and punctual vessel clearance.`,
          },
        ],
        phases: [
          {
            phase: 'Fase 1: Planeación EDI, VGM y Ventana de Atraque',
            phaseEn: 'Phase 1: EDI Planning, VGM & Berthing Window',
            description: 'Recepción de archivos BAPLIE/MOVINS, validación de VGM (SOLAS), segregación IMDG y asignación de número de grúas STS.',
            descriptionEn: 'BAPLIE/MOVINS EDI receipt, SOLAS VGM audit, IMDG segregation and STS crane split allocation.',
            control: 'TOS · BAPLIE/MOVINS · VGM · IMDG',
            controlEn: 'TOS · BAPLIE/MOVINS · VGM · IMDG',
          },
          {
            phase: 'Fase 2: Operación Ship-to-Shore (Descarga y Carga)',
            phaseEn: 'Phase 2: Ship-to-Shore Discharge & Loading',
            description: 'Destrincaje y ciclo sincronizado de grúas pórtico STS (twin-lift / tandem) hacia tractocamiones internos o shuttle carriers.',
            descriptionEn: 'Unlashing and synchronized STS gantry cycling (twin-lift/tandem) onto terminal tractors or shuttles.',
            control: 'Productividad BMPH · Integridad de sellos ISO 17712',
            controlEn: 'BMPH productivity · ISO 17712 seal integrity',
          },
          {
            phase: 'Fase 3: Almacenamiento en Patio, Reefer e Inspecciones',
            phaseEn: 'Phase 3: Yard Stacking, Reefers & Inspections',
            description: 'Estiba controlada por TOS con RTG/ASC, conexión inmediata de contenedores Reefer y módulo de reconocimiento aduanal/previos.',
            descriptionEn: 'TOS-directed RTG/ASC stacking, immediate Reefer plug-in and customs/pre-inspection module.',
            control: 'Telemetría Reefer · Módulo ANAM / SENASICA',
            controlEn: 'Reefer telemetry · ANAM / SENASICA inspection',
          },
          {
            phase: 'Fase 4: Despacho Intermodal por Puerta OCR / Ferrocarril',
            phaseEn: 'Phase 4: OCR Gate & Intermodal Rail Dispatch',
            description: 'Liberación electrónica con citas programadas, salida expedita por carriles OCR o carga directa a tren intermodal de doble estiba.',
            descriptionEn: 'Electronic appointment release via OCR smart gates or direct double-stack intermodal rail loading.',
            control: 'OCR Gate · Turn-time camionero · Despacho ferroviario',
            controlEn: 'OCR Gate · Truck turn-time · Rail dispatch',
          },
        ],
        methods: [
          {
            title: 'Grúas Pórtico Ship-to-Shore (STS) y Patio RTG / Intermodal',
            titleEn: 'Ship-to-Shore (STS) Gantry & RTG / Intermodal Yard',
            detail: 'Transferencia contenerizada de alta densidad controlada por TOS (Navis N4 / equivalente) con enlace directo a ferrocarril y autotransporte.',
            detailEn: 'High-density containerized throughput managed by TOS (Navis N4 / equivalent) with direct rail & truck interfaces.',
          },
        ],
        equipment: [
          {
            system: 'Grúas Pórtico Ship-to-Shore (STS)',
            systemEn: 'Ship-to-Shore (STS) Gantry Cranes',
            specs: 'Grúas Post-Panamax / Super Post-Panamax (alcance 18–24 filas, twin-lift 65+ TM)',
            specsEn: 'Post-Panamax / Super Post-Panamax cranes (18–24 row outreach, 65+ MT twin-lift)',
            functionDesc: 'Descarga y carga de alta productividad en buques portacontenedores.',
            functionDescEn: 'High-productivity vessel discharge and loading.',
            ownership: entityName,
            ownershipEn: entityName,
          },
          {
            system: 'Patio de Contenedores, RTG/ASC y Reefer',
            systemEn: 'Container Yard, RTG/ASC & Reefer Racks',
            specs: storageText,
            specsEn: storageText,
            functionDesc: 'Estiba de alta densidad, cadena de frío 24/7 y segregación IMO/IMDG.',
            functionDescEn: 'High-density stacking, 24/7 cold-chain power and IMO/IMDG segregation.',
            ownership: entityName,
            ownershipEn: entityName,
          },
          {
            system: 'Puertas OCR y Terminal Intermodal Ferroviaria',
            systemEn: 'OCR Smart Gates & Intermodal Rail Yard',
            specs: 'Carriles automatizados con OCR/báscula, citas web y vías ferroviarias intermodales',
            specsEn: 'Automated OCR/weighbridge lanes, web appointments and intermodal rail tracks',
            functionDesc: 'Minimiza tiempos de espera de autotransporte y acelera trenes de doble estiba.',
            functionDescEn: 'Minimizes truck turn-times and accelerates double-stack rail departures.',
            ownership: entityName,
            ownershipEn: entityName,
          },
        ],
        rates: [
          {
            product: products[0] || 'Contenedores Estándar / Reefer (20\' / 40\' / HC)',
            densityOrStowage: 'VGM ≤ 30.48 – 32.5 TM/unidad',
            rateRange: '28 – 38 mov/hr por grúa (90–160 BMPH)',
            dailyReference: '2,000 – 3,800 movimientos/día',
            dailyReferenceEn: '2,000 – 3,800 moves/day',
            determinants: 'Número de grúas STS asignadas (3–5), densidad de patio, proporción twin-lift y carga OOG/IMO.',
            determinantsEn: 'Assigned STS cranes (3–5), yard density, twin-lift ratio and OOG/IMO share.',
          },
        ],
        turnaround: [
          'Cierre puntual de cut-off documental, VGM y lista final de embarque 24 h antes del arribo.',
          'Optimización del Crane Split en TOS para maximizar movimientos brutos por hora buque (BMPH).',
          'Pre-liberación aduanal de contenedores IMO y Reefer para evitar re-manejos en patio.',
          'Sincronización de ventanas ferroviarias intermodales para desalojo ágil de bloques de importación.',
        ],
        turnaroundEn: [
          'Enforce 24h pre-arrival cut-off for VGM, customs docs and final load list.',
          'Optimize TOS Crane Split to maximize vessel gross moves per hour (BMPH).',
          'Pre-clear IMO and Reefer containers to avoid yard re-handles.',
          'Synchronize intermodal rail departures to keep import yard density optimal.',
        ],
        muellajeRow: {
          concept: 'Muellaje y Maniobras de Contenedores (2026)',
          conceptEn: 'Container Wharfage & Terminal Handling (2026)',
          rate: 'Tarifa por TEU / Contenedor (ASIPONA + THC)',
          unitAndPayment: 'Muellaje público ASIPONA por unidad + THC privado según contrato de línea.',
          unitAndPaymentEn: 'Public ASIPONA unit wharfage + private THC per liner contract.',
        },
        ppe: 'Casco, chaleco reflejante de alta visibilidad, botas con casquillo y respeto estricto de carriles peatonales y zonas de exclusión de grúas STS/RTG.',
        ppeEn: 'Hard hat, hi-vis vest, steel-toe boots and strict compliance with pedestrian walkways and STS/RTG exclusion zones.',
        weather: `Paro preventivo de grúas pórtico STS ante ráfagas >35–40 kt, tormenta eléctrica o cierres portuarios por ${weatherPhenomenon}.`,
        weatherEn: `Preventive STS crane shutdown at wind gusts >35–40 kt, lightning or port closures due to ${weatherPhenomenonEn}.`,
        emergency: 'Protocolo de derrames en contenedores IMDG (cuenca de contención), brigada contraincendio interna, OEA/C-TPAT y enlace CUMAR.',
        emergencyEn: 'IMDG container spill containment bay, internal fire brigade, AEO/C-TPAT protocols and CUMAR command.',
      };

    case 'automotive':
      return {
        chains: [
          {
            actor: 'Navieras Especializadas Ro-Ro (PCC / PCTC)',
            actorEn: 'Ro-Ro Car Carrier Lines (PCC / PCTC)',
            solution: `Atención expedita en ${berthsSummary} (calado ${maxDraftDisplay}) para rampas de popa/costado con cuadrillas certificadas cero-daños.`,
            solutionEn: `Expedited berthing at ${berthsSummary} (draft ${maxDraftDisplay}) for stern/quarter ramps with zero-damage certified drivers.`,
          },
          {
            actor: 'Armadoras Automotrices (OEMs) e Importadores',
            actorEn: 'Automotive OEMs & Importers',
            solution: `Patios pavimentados cercados y vigilados (${storageText}) con trazabilidad VIN y servicios de valor agregado PDI.`,
            solutionEn: `Fenced paved storage yards (${storageText}) with live VIN tracking and PDI value-added services.`,
          },
          {
            actor: 'Madrinas y Trenes Automotrices Bi-Nivel',
            actorEn: 'Car-Carrier Trucks & Bi-Level Auto Rail',
            solution: `Despacho continuo por autotransporte madrina y espuelas para furgones bi-nivel/tri-nivel hacia plantas y distribuidores.`,
            solutionEn: `Continuous truck car-carrier and bi/tri-level auto-rack rail dispatch to assembly plants and dealers.`,
          },
          {
            actor: 'Agencias Navieras (ISS Marine Services)',
            actorEn: 'Shipping Agencies (ISS Marine Services)',
            solution: `Coordinación de ventanas prioritarias PCC/PCTC, manifiestos VIN en VUMCE/ANAM y soporte operativo 24/7.`,
            solutionEn: `Priority PCC/PCTC berthing windows, VUMCE/ANAM VIN manifests and 24/7 vessel husbandry.`,
          },
        ],
        phases: [
          {
            phase: 'Fase 1: Atraque y Posicionamiento de Rampa Ro-Ro',
            phaseEn: 'Phase 1: Berthing & Ro-Ro Ramp Deployment',
            description: 'Amarre de buque PCC/PCTC, descenso de rampa de popa/costado, inspección de resistencia del delantal y validación de secuencia por cubierta.',
            descriptionEn: 'PCC/PCTC mooring, stern/quarter ramp lowering, apron clearance check and deck-by-deck discharge plan.',
            control: 'Plan de cubiertas · Seguridad de rampas · VIN EDI',
            controlEn: 'Deck plan · Ramp safety · VIN EDI',
          },
          {
            phase: 'Fase 2: Desembarque / Embarque Conducido (Zero-Damage)',
            phaseEn: 'Phase 2: Driven Ro-Ro Transfer (Zero-Damage)',
            description: 'Conducción controlada por cuadrillas certificadas con velocidad limitada, escaneo óptico de VIN y control de baterías/EV.',
            descriptionEn: 'Controlled driving by certified gangs with strict speed caps, handheld VIN scans and EV thermal checks.',
            control: 'Escaneo VIN 100% · Velocidad controlada · Auditoría daños',
            controlEn: '100% VIN scan · Speed limit · Damage audit',
          },
          {
            phase: 'Fase 3: Almacenamiento en Patios y Servicios PDI',
            phaseEn: 'Phase 3: Yard Storage & PDI Services',
            description: 'Estacionamiento trazado por lote OEM/modelo en patios pavimentados con iluminación, CCTV, inspección PDI y servicios de accesorios.',
            descriptionEn: 'OEM lot-segregated parking on paved yards with lighting, CCTV, PDI inspection and accessorizing.',
            control: 'Inventario VIN en tiempo real · Seguridad PBIP/OEA',
            controlEn: 'Live VIN inventory · ISPS/AEO security',
          },
          {
            phase: 'Fase 4: Despacho Aduanal a Madrinas y Ferrocarril',
            phaseEn: 'Phase 4: Customs Release to Trucks & Auto-Rack Rail',
            description: 'Liberación ANAM por VIN y carga supervisada a madrinas o carros ferroviarios automotrices hacia el interior del país.',
            descriptionEn: 'VIN-level ANAM customs release and supervised loading onto car carriers or rail auto-racks.',
            control: 'Pedimento ANAM · Checklist salida cero daños',
            controlEn: 'ANAM release · Zero-damage gate checklist',
          },
        ],
        methods: [
          {
            title: 'Operación Ro-Ro Directa (PCC / PCTC y MAFI)',
            titleEn: 'Direct Ro-Ro Operation (PCC / PCTC & MAFI)',
            detail: 'Transferencia rodante directa por rampa del buque hacia patios pavimentados sin necesidad de izajes, más tractores de patio para carga estática sobre roll-trailers MAFI.',
            detailEn: 'Direct driven ramp transfer to paved yards without crane lifts, plus terminal tractors for MAFI roll-trailers.',
          },
        ],
        equipment: [
          {
            system: 'Delantal Reforzado para Rampas Ro-Ro',
            systemEn: 'Reinforced Ro-Ro Ramp Apron',
            specs: 'Frente de atraque diseñado para apoyo de rampa de popa/costado (hasta 150–250 TM)',
            specsEn: 'Quay apron engineered for stern/quarter ramp load (up to 150–250 MT)',
            functionDesc: 'Soporta tránsito continuo de vehículos y maquinaria High & Heavy.',
            functionDescEn: 'Supports continuous vehicle and High & Heavy machinery transit.',
            ownership: `${port.authority} / ${entityName}`,
            ownershipEn: `${port.authority} / ${entityName}`,
          },
          {
            system: 'Patios Automotrices y Centro PDI',
            systemEn: 'Automotive Yards & PDI Center',
            specs: storageText,
            specsEn: storageText,
            functionDesc: 'Resguardo pavimentado con trazabilidad VIN, carga de baterías y acondicionamiento.',
            functionDescEn: 'Paved storage with VIN tracking, battery care and pre-delivery prep.',
            ownership: entityName,
            ownershipEn: entityName,
          },
          {
            system: 'Rampas de Carga a Madrinas y Ferrocarril',
            systemEn: 'Truck & Rail Auto-Rack Loading Ramps',
            specs: 'Rampas ajustables bi-nivel/tri-nivel para furgones automotrices y bahías de madrinas',
            specsEn: 'Adjustable bi/tri-level rail ramps and car-carrier truck bays',
            functionDesc: 'Evacuación bimodal sincronizada con planes de distribución OEM.',
            functionDescEn: 'Bimodal evacuation synchronized with OEM distribution schedules.',
            ownership: entityName,
            ownershipEn: entityName,
          },
        ],
        rates: [
          {
            product: products[0] || 'Automóviles / SUVs / Vehículos Terminados',
            densityOrStowage: '1.2 – 2.2 TM/unidad (~10–14 m²/unidad)',
            rateRange: '120 – 250 unidades/hr',
            dailyReference: '2,500 – 5,000 unidades/día',
            dailyReferenceEn: '2,500 – 5,000 units/day',
            determinants: 'Número de conductores/shuttles, distancia del patio al muelle y densidad de rampas internas.',
            determinantsEn: 'Driver/shuttle gang count, yard distance from quay and internal deck ramps.',
          },
        ],
        turnaround: [
          'Enviar archivo EDI de VINs y plan de cubiertas mínimo 48 h antes del arribo para pre-asignar bloques.',
          'Garantizar suficientes vans de retorno de choferes para sostener ciclos de 150–250 unidades/hora.',
          'Separar protocolos de manejo y monitoreo térmico para vehículos eléctricos (BEV/PHEV).',
          'Coordinar citas de madrinas y trenes automotrices para mantener capacidad libre en patio.',
        ],
        turnaroundEn: [
          'Submit VIN EDI file and deck plan 48h pre-ETA to pre-allocate yard blocks.',
          'Deploy sufficient driver shuttle vans to sustain 150–250 units/hour cycles.',
          'Maintain dedicated handling and thermal watch protocols for electric vehicles (BEV/PHEV).',
          'Synchronize truck carrier and auto-rack rail slots to preserve yard fluidity.',
        ],
        muellajeRow: {
          concept: 'Muellaje Vehículos / Carga Rodante (2026)',
          conceptEn: 'Wharfage — Finished Vehicles / Ro-Ro (2026)',
          rate: 'Tarifa por unidad / TM (ASIPONA 2026)',
          unitAndPayment: 'Aplicable por vehículo o tonelada según tabulador ASIPONA + tarifa de terminal.',
          unitAndPaymentEn: 'Charged per vehicle or MT per ASIPONA schedule + private terminal tariff.',
        },
        ppe: 'Uniforme sin hebillas metálicas expuestas (cero rayaduras), chaleco alta visibilidad, calzado antiderrapante y estricta prohibición de celulares al conducir.',
        ppeEn: 'Scratch-free uniform (no exposed metal buckles), hi-vis vest, slip-resistant footwear and zero mobile-phone use while driving.',
        weather: `Precaución o suspensión temporal ante granizo, lluvias torrenciales que afecten tracción en rampa, tormenta eléctrica o ${weatherPhenomenon}.`,
        weatherEn: `Caution or pause during hail, torrential rain affecting ramp traction, lightning or ${weatherPhenomenonEn}.`,
        emergency: 'Equipos dedicados de contención para incendios de baterías de litio (EV), brigada interna, CCTV 24/7 y coordinación CUMAR.',
        emergencyEn: 'Dedicated lithium-battery (EV) thermal fire response blankets/gear, internal brigade, 24/7 CCTV and CUMAR link.',
      };

    case 'offshore_epc':
      return {
        chains: [
          {
            actor: 'Operadores Petroleros Costa Afuera y Contratistas EPC',
            actorEn: 'Offshore E&P Operators & EPC Contractors',
            solution: `Base logística integral en ${berthsSummary} (calado ${maxDraftDisplay}) para fabricación, load-out, abastecimiento OSV y mantenimiento offshore.`,
            solutionEn: `Integrated offshore base at ${berthsSummary} (draft ${maxDraftDisplay}) supporting fabrication, load-out, OSV supply and offshore maintenance.`,
          },
          {
            actor: 'Armadores de Flota Offshore (OSV / PSV / AHTS / Barcazas)',
            actorEn: 'Offshore Fleet Owners (OSV / PSV / AHTS / Barges)',
            solution: `Atraques ágiles con suministro de agua, combustible, fluidos de perforación, tubería y maniobras de izaje pesado.`,
            solutionEn: `Fast-turnaround berths supplying fresh water, bunkers, drilling fluids, casing pipe and heavy-lift cranage.`,
          },
          {
            actor: 'Proveedores de Tubería, Módulos y Carga Proyecto',
            actorEn: 'Pipe, Module & Project Cargo Suppliers',
            solution: `Patios de almacenamiento reforzados (${storageText}), pipe racks y accesos para transporte sobredimensionado.`,
            solutionEn: `Reinforced heavy-duty yards (${storageText}), pipe racks and oversized road haulage gates.`,
          },
          {
            actor: 'Agencias Navieras (ISS Marine Services)',
            actorEn: 'Shipping Agencies (ISS Marine Services)',
            solution: `Despacho ágil de flota offshore, cambios de tripulación y técnicos (INM/Capitanía), importaciones temporales ANAM y permisos PEMEX/ASEA.`,
            solutionEn: `Rapid offshore fleet clearance, crew/technician changes (INM/Harbor Master), ANAM temporary imports and PEMEX/ASEA permits.`,
          },
        ],
        phases: [
          {
            phase: 'Fase 1: Ingeniería de Izaje / Load-Out y MWS',
            phaseEn: 'Phase 1: Lifting / Load-Out Engineering & MWS',
            description: 'Validación de planos de izaje (rigging), capacidad portante del muelle (t/m²), estabilidad de barcaza/buque y aprobación Marine Warranty Surveyor.',
            descriptionEn: 'Rigging plan sign-off, quay bearing capacity check (t/m²), barge/vessel stability and Marine Warranty Surveyor approval.',
            control: 'Rigging Plan · Certificado MWS · Permiso de Trabajo',
            controlEn: 'Rigging Plan · MWS Approval · Permit to Work',
          },
          {
            phase: 'Fase 2: Atraque OSV / Barcaza y Abastecimiento',
            phaseEn: 'Phase 2: OSV / Barge Berthing & Supply',
            description: 'Atraque controlado, conexión de servicios (agua, combustible, graneles de perforación) o posicionamiento de grúas sobre orugas / SPMT.',
            descriptionEn: 'Controlled berthing, utility hookups (water, fuel, drilling bulk) or heavy crawler crane / SPMT staging.',
            control: 'Junta de seguridad HSE · Control de lastre/trim',
            controlEn: 'HSE toolbox talk · Ballast/trim monitoring',
          },
          {
            phase: 'Fase 3: Ejecución de Izaje, Carga Proyecto o Load-Out',
            phaseEn: 'Phase 3: Heavy Lift, Project Loading or Load-Out',
            description: 'Transferencia de módulos, tubería o suministros en ventana de viento controlado con señalero certificado y exclusión perimetral.',
            descriptionEn: 'Module, pipe or supply transfer within strict wind limits using certified banksmen and exclusion zones.',
            control: 'Anemómetro en sitio · Inspección de eslingas/grilletes',
            controlEn: 'On-site anemometer · Sling/shackle certs',
          },
          {
            phase: 'Fase 4: Trincaje Marítimo (Sea-Fastening) y Zarpe',
            phaseEn: 'Phase 4: Sea-Fastening & Offshore Departure',
            description: 'Soldadura/trincaje certificado de carga en cubierta, inspección final MWS, cierre aduanal ANAM y despacho de Capitanía hacia zona marina.',
            descriptionEn: 'Certified deck sea-fastening/welding, final MWS sign-off, ANAM clearance and Harbor Master offshore sailing permit.',
            control: 'Certificado Sea-Fastening · Despacho Capitanía/ANAM',
            controlEn: 'Sea-Fastening Cert · Harbor Master/ANAM Clearance',
          },
        ],
        methods: [
          {
            title: 'Izaje Pesado (Grúas sobre Orugas) y Load-Out SPMT',
            titleEn: 'Heavy Crawler Cranage & SPMT Load-Out',
            detail: 'Combinación de grúas de alta capacidad, plataformas modulares autopropulsadas (SPMT) y muelles reforzados para módulos EPC, pipe racks y OSVs.',
            detailEn: 'High-capacity crawler cranes, SPMT modular trailers and reinforced quays for EPC modules, pipe racks and OSVs.',
          },
        ],
        equipment: [
          {
            system: 'Muelle Reforzado Offshore / Load-Out',
            systemEn: 'Reinforced Offshore / Load-Out Quay',
            specs: `${berthsSummary} · Calado ${maxDraftDisplay} · Delantal de alta resistencia portante`,
            specsEn: `${berthsSummary} · Draft ${maxDraftDisplay} · High bearing-capacity quay apron`,
            functionDesc: 'Soporte de cargas concentradas de grúas pesadas, SPMTs y módulos costa afuera.',
            functionDescEn: 'Supports concentrated loads from heavy cranes, SPMTs and offshore modules.',
            ownership: entityName,
            ownershipEn: entityName,
          },
          {
            system: 'Patios de Fabricación, Pipe Rack y Almacenaje',
            systemEn: 'Fabrication, Pipe Rack & Staging Yards',
            specs: storageText,
            specsEn: storageText,
            functionDesc: 'Acopio de tubería, estructuras metálicas, equipos de perforación y contenedores offshore.',
            functionDescEn: 'Staging for coated pipe, steel jackets, drilling equipment and offshore CCUs.',
            ownership: entityName,
            ownershipEn: entityName,
          },
          {
            system: 'Grúas Pesadas y Equipos de Izaje',
            systemEn: 'Heavy Cranes & Rigging Fleet',
            specs: 'Grúas sobre orugas/móviles certificadas, montacargas pesados y aparejos certificados',
            specsEn: 'Certified crawler/mobile cranes, heavy forklifts and certified lifting tackle',
            functionDesc: 'Maniobras de carga proyecto, carga general offshore y abastecimiento de cubierta.',
            functionDescEn: 'Project cargo heavy lifts, offshore breakbulk and deck supply operations.',
            ownership: `${entityName} / Especialista Izaje`,
            ownershipEn: `${entityName} / Heavy-Lift Contractor`,
          },
        ],
        rates: [
          {
            product: products[0] || 'Abastecimiento OSV / Tubería / Contenedores Offshore',
            densityOrStowage: 'Unidades 5 – 40 TM · Graneles líquidos/secos',
            rateRange: '12 – 25 izajes/hr · Turnaround OSV 6–14 hrs',
            dailyReference: '2 – 4 embarcaciones OSV/día por posición',
            dailyReferenceEn: '2 – 4 OSV turnarounds/day per berth',
            determinants: 'Disponibilidad de grúa, documentación aduanal temporal, cambios de tripulación y clima.',
            determinantsEn: 'Crane availability, temporary customs filings, crew changes and weather.',
          },
          {
            product: products[1] || 'Módulos EPC / Estructuras Heavy Lift',
            densityOrStowage: '50 – 2,000+ TM por módulo',
            rateRange: 'Por ingeniería de izaje / ventana de marea (Load-Out)',
            dailyReference: 'Operación por proyecto certificado MWS',
            dailyReferenceEn: 'Project-engineered MWS execution',
            determinants: 'Ventana meteorológica, marea, lastre de barcaza y soldadura de sea-fastening.',
            determinantsEn: 'Weather/tide window, barge ballasting and sea-fastening welding.',
          },
        ],
        turnaround: [
          'Validar permisos de importación temporal ANAM y relación de equipo offshore con 48 h de anticipación.',
          'Aprobar rigging plan, certificados de grilletes/eslingas y permisos de trabajo en caliente antes del atraque.',
          'Sincronizar cambios de tripulación y técnicos (INM) con el abastecimiento de cubierta para evitar estadías extra.',
          'Monitorear rachas de viento y pronóstico en Sonda de Campeche / Golfo para zarpes seguros.',
        ],
        turnaroundEn: [
          'Pre-clear ANAM temporary import permits and offshore equipment manifests 48h pre-arrival.',
          'Approve rigging plans, tackle certs and hot-work permits before vessel berthing.',
          'Synchronize INM crew/technician rotations with deck loading to avoid extra berth time.',
          'Monitor wind gusts and offshore marine forecasts for timely sailing clearances.',
        ],
        muellajeRow: {
          concept: 'Derecho de Muelle / Uso Base Offshore (2026)',
          conceptEn: 'Berth / Offshore Base Usage Fee (2026)',
          rate: 'Tarifa contractual privada / ASIPONA Cabotaje-Altura',
          unitAndPayment: 'Cotización directa con el operador de la base offshore + derechos portuarios aplicables.',
          unitAndPaymentEn: 'Direct commercial quote with offshore base operator + applicable port dues.',
        },
        ppe: 'Overol ignífugo (FR) con reflejantes, casco con barbiquejo, lentes cerrados, guantes anti-impacto, botas con casquillo y chaleco salvavidas en borde de muelle.',
        ppeEn: 'Hi-vis FR coveralls, hard hat with chinstrap, sealed safety glasses, impact gloves, steel-toe boots and PFD at quay edge.',
        weather: `Suspensión inmediata de izajes pesados ante ráfagas >20–25 kt, tormenta eléctrica o alertas de ${weatherPhenomenon}.`,
        weatherEn: `Immediate heavy-lift halt at wind gusts >20–25 kt, lightning or ${weatherPhenomenonEn}.`,
        emergency: 'Brigada contraincendio/rescate industrial, plan de respuesta a derrames de hidrocarburos/fluidos, ambulancia en sitio y enlace CUMAR / SEMAR.',
        emergencyEn: 'Industrial fire/rescue brigade, fluid/oil spill response plan, on-site medical readiness and CUMAR / SEMAR command.',
      };

    case 'rail_ferry':
      return {
        chains: [
          {
            actor: 'Operador Marítimo Ferrobuque (CG Railway / CIIT)',
            actorEn: 'Rail Ferry Carrier (CG Railway / CIIT)',
            solution: 'Operación especializada de doble cubierta (115–135 furgones/escala) con puente basculante hidráulico y rotación cada 4 días.',
            solutionEn: 'Specialized double-deck Rail Ferry operation (115–135 railcars/call) via hydraulic linkspan on a 4-day cadence.',
          },
          {
            actor: 'Industria Exportadora e Importadora Norteamérica–México',
            actorEn: 'North America–Mexico Shippers',
            solution: 'Puente marítimo-ferroviario directo sin transbordo entre la red ferroviaria de EE.UU. (Mobile, AL) y el Sureste / CIIT.',
            solutionEn: 'Direct rail-to-sea-to-rail bridge without cargo transshipment linking U.S. rail (Mobile, AL) and Southeast Mexico / CIIT.',
          },
          {
            actor: 'Ferrocarriles Troncales (Ferrosur / Ferrocarril del Istmo)',
            actorEn: 'Trunk Railroads (Ferrosur / Isthmus Railway)',
            solution: 'Armado inmediato de trenes unitarios y manifiestos desde patio de clasificación adyacente al muelle.',
            solutionEn: 'Immediate unit-train assembly from adjacent rail classification yard.',
          },
          {
            actor: 'Agencias Navieras (ISS Marine Services)',
            actorEn: 'Shipping Agencies (ISS Marine Services)',
            solution: 'Despacho marítimo-aduanal ultrarrápido (<18 horas en muelle), manifiestos IMDG de carrotanques y coordinación ASIPONA.',
            solutionEn: 'Ultra-fast marine/customs clearance (<18h port stay), tank-car IMDG manifests and ASIPONA coordination.',
          },
        ],
        phases: [
          {
            phase: 'Fase 1: Atraque de Popa y Nivelación del Puente Basculante',
            phaseEn: 'Phase 1: Stern Alignment & Linkspan Leveling',
            description: 'Alineación milimétrica de la popa del Ferrobuque con el puente ferroviario basculante hidráulico y verificación de lastre.',
            descriptionEn: 'Precision stern alignment to the hydraulic adjustable rail linkspan and vessel ballast check.',
            control: 'Nivelación hidráulica · Bloqueo mecánico de vías',
            controlEn: 'Hydraulic leveling · Mechanical rail locks',
          },
          {
            phase: 'Fase 2: Destrincaje y Extracción de Furgones',
            phaseEn: 'Phase 2: Unlashing & Railcar Offloading',
            description: 'Retiro de calzas/gatos marinos y tracción balanceada por locomotora de patio desde cubierta superior e inferior.',
            descriptionEn: 'Marine jack/chock removal and balanced yard-switcher pulling across upper and lower decks.',
            control: 'Secuencia de estabilidad transversal · Control de frenos',
            controlEn: 'Transverse stability sequence · Air-brake check',
          },
          {
            phase: 'Fase 3: Embarque de Furgones de Exportación y Trincaje',
            phaseEn: 'Phase 3: Export Railcar Loading & Sea-Lashing',
            description: 'Ingreso balanceado de furgones de exportación, inspección aduanal ANAM y colocación certificada de dispositivos de trincaje.',
            descriptionEn: 'Balanced loading of export railcars, ANAM clearance and certified marine lashing installation.',
            control: 'Distribución de pesos · Trincaje certificado · IMDG',
            controlEn: 'Weight distribution · Certified lashing · IMDG',
          },
          {
            phase: 'Fase 4: Desacople de Puente y Zarpe Programado',
            phaseEn: 'Phase 4: Linkspan Retraction & Scheduled Sailing',
            description: 'Retiro de puente basculante, cierre de despacho de Capitanía/ANAM y zarpe hacia Mobile, Alabama.',
            descriptionEn: 'Linkspan retraction, Harbor Master/ANAM sailing clearance and departure for Mobile, AL.',
            control: 'Cierre B/L ferroviario-marítimo · Ventana de canal',
            controlEn: 'Rail-sea B/L closure · Channel transit window',
          },
        ],
        methods: [
          {
            title: 'Tracción Ferroviaria Directa por Puente Basculante Doble Cubierta',
            titleEn: 'Direct Double-Deck Rail Linkspan Switching',
            detail: 'Locomotoras de patio extraen y embarcan hasta 115–135 carros de ferrocarril sin romper sellos ni trasvasar la mercancía.',
            detailEn: 'Yard switchers pull and load up to 115–135 railcars keeping customs seals intact with zero cargo re-handling.',
          },
        ],
        equipment: [
          {
            system: 'Puente Ferroviario Basculante Hidráulico',
            systemEn: 'Hydraulic Adjustable Rail Linkspan',
            specs: 'Rampa doble cubierta compensada para variación de marea/calado',
            specsEn: 'Double-deck tide/draft-compensated rail bridge',
            functionDesc: 'Conecta directamente las vías de tierra con ambas cubiertas del Ferrobuque.',
            functionDescEn: 'Directly links shore tracks to both Rail Ferry decks.',
            ownership: entityName,
            ownershipEn: entityName,
          },
          {
            system: 'Locomotoras de Patio y Patio de Clasificación',
            systemEn: 'Yard Switchers & Classification Yard',
            specs: storageText,
            specsEn: storageText,
            functionDesc: 'Armado y clasificación inmediata de furgones de importación y exportación.',
            functionDescEn: 'Immediate sorting and staging of import/export railcars.',
            ownership: `${entityName} / Ferrosur / CIIT`,
            ownershipEn: `${entityName} / Ferrosur / CIIT`,
          },
        ],
        rates: [
          {
            product: 'Furgones Ferroviarios Doble Cubierta (Tolvas / Boxcars / Carrotanques)',
            densityOrStowage: 'Hasta 100–130 TM bruto por carro',
            rateRange: '14 – 20 carros/hr (descarga + carga)',
            dailyReference: '115 – 135 carros por escala (turnaround 12–18 hrs)',
            dailyReferenceEn: '115 – 135 railcars per call (12–18h turnaround)',
            determinants: 'Liberación aduanal previa ANAM, balanceo de pesos y disponibilidad de locomotoras.',
            determinantsEn: 'Advance ANAM release, deck weight balance and yard switcher availability.',
          },
        ],
        turnaround: [
          'Pre-validar pedimentos ferroviarios y declaraciones IMDG mínimo 24 h antes del arribo.',
          'Alinear el patio de clasificación con la secuencia exacta de vías de cubierta superior e inferior.',
          'Mantener inspección preventiva de gatos hidráulicos del puente basculante y calzas.',
          'Garantizar ventana expedita de practicaje para sostener la rotación fija de 4 días.',
        ],
        turnaroundEn: [
          'Pre-clear rail customs entries and IMDG manifests 24h prior to arrival.',
          'Stage classification tracks in exact upper/lower deck loading sequence.',
          'Maintain preventive checks on hydraulic linkspan jacks and marine lashing gear.',
          'Lock punctual pilotage windows to uphold the fixed 4-day turnaround cycle.',
        ],
        muellajeRow: {
          concept: 'Muellaje Carga Transístmica / Acuerdo Ferrobuque (2026)',
          conceptEn: 'Trans-Isthmus / Rail Ferry Wharfage (2026)',
          rate: '$9.38 MXN / TM',
          unitAndPayment: 'Tarifa preferencial CIIT / Acuerdo Ferroviario 2026 (ASIPONA).',
          unitAndPaymentEn: 'Preferential CIIT / Rail Ferry 2026 tariff (ASIPONA).',
        },
        ppe: 'Casco, chaleco alta visibilidad, botas dieléctricas antiderrapantes, guantes y señalización estricta en cruces ferroviarios.',
        ppeEn: 'Hard hat, hi-vis vest, slip-resistant dielectric boots, gloves and strict rail-crossing discipline.',
        weather: `Control estricto de corriente fluvial y suspensión ante tormentas eléctricas o cierres por ${weatherPhenomenon}.`,
        weatherEn: `Strict river-current watch and suspension during lightning or ${weatherPhenomenonEn}.`,
        emergency: 'Protocolo HAZMAT ferroviario para carrotanques (ERG/IMDG), corte hidráulico de puente y coordinación inmediata CUMAR.',
        emergencyEn: 'Rail tank-car HAZMAT protocol (ERG/IMDG), hydraulic linkspan lock and immediate CUMAR response.',
      };

    default:
      return {
        chains: [
          {
            actor: 'Armadores y Operadores Multipropósito / Carga Proyecto',
            actorEn: 'Multipurpose, Breakbulk & Project Vessel Owners',
            solution: `Atención flexible en ${berthsSummary} (calado ${maxDraftDisplay}) para acero, carga general, maquinaria, graneles o cruceros según posición.`,
            solutionEn: `Flexible berthing at ${berthsSummary} (draft ${maxDraftDisplay}) handling steel, breakbulk, machinery, bulk or passengers per berth.`,
          },
          {
            actor: 'Industria Manufacturera, Energética y Comercial',
            actorEn: 'Manufacturing, Energy & Commercial Shippers',
            solution: `Patios y bodegas cubiertas (${storageText}) con maniobras especializadas y custodia fiscal ANAM.`,
            solutionEn: `Covered warehouses and yards (${storageText}) with specialized stevedoring and ANAM bonded custody.`,
          },
          {
            actor: 'Autotransporte Especializado y Ferrocarril',
            actorEn: 'Specialized Road Haulage & Rail',
            solution: `Conectividad directa con carreteras federales y red ferroviaria del puerto hacia ${port.state} y el interior del país.`,
            solutionEn: `Direct federal highway and port rail connectivity serving ${port.state} and national corridors.`,
          },
          {
            actor: 'Agencias Navieras (ISS Marine Services)',
            actorEn: 'Shipping Agencies (ISS Marine Services)',
            solution: `Gestión de Comité de Operaciones (${port.authority}), permisos de carga sobredimensionada, maniobristas y despacho integral.`,
            solutionEn: `${port.authority} Operations Committee booking, OOG permits, stevedore coordination and full agency.`,
          },
        ],
        phases: [
          {
            phase: 'Fase 1: Planeación de Estiba, Izaje y Arribo',
            phaseEn: 'Phase 1: Stowage, Rigging & Arrival Planning',
            description: 'Revisión de lista de empaque, pesos unitarios, aparejos certificados, libre plática y asignación de cuadrillas.',
            descriptionEn: 'Packing list audit, unit weights, certified lifting gear, free pratique and stevedore gang setup.',
            control: 'Plan de izaje · Inspección de aparejos · ANAM',
            controlEn: 'Rigging plan · Lifting gear certs · ANAM',
          },
          {
            phase: 'Fase 2: Descarga / Embarque Multipropósito',
            phaseEn: 'Phase 2: Multipurpose Discharge / Loading',
            description: 'Maniobra coordinada con grúas móviles de muelle o grúas del buque en operación directa a plataforma o patio/bodega.',
            descriptionEn: 'Coordinated shore mobile or ship crane operations via direct-to-truck or quay-to-yard staging.',
            control: 'Tally digital · Control de daños · Seguridad de izaje',
            controlEn: 'Digital tally · Damage survey · Lift safety',
          },
          {
            phase: 'Fase 3: Almacenamiento Fiscal en Bodegas y Patios',
            phaseEn: 'Phase 3: Bonded Warehouse & Yard Storage',
            description: 'Resguardo techado para carga sensible (acero laminado, maquinaria, sacos) y patios pavimentados para piezas sobredimensionadas.',
            descriptionEn: 'Covered storage for sensitive cargo (coils, machinery, bagged goods) and paved yards for OOG units.',
            control: 'Control de inventario · Custodia fiscal ANAM',
            controlEn: 'Inventory tracking · ANAM bonded custody',
          },
          {
            phase: 'Fase 4: Despacho Aduanal y Evacuación Terrestre/Ferroviaria',
            phaseEn: 'Phase 4: Customs Clearance & Inland Dispatch',
            description: 'Liberación aduanal, pesaje en báscula fiscal y carga asegurada a plataformas, low-boys o vagones de ferrocarril.',
            descriptionEn: 'Customs clearance, certified weighing and secured loading onto flatbeds, low-boys or railcars.',
            control: 'Báscula fiscal · Pedimento ANAM · Trincaje carretero',
            controlEn: 'Fiscal weighbridge · ANAM release · Road lashing',
          },
        ],
        methods: [
          {
            title: 'Maniobra Multipropósito con Grúas Móviles y de Buque',
            titleEn: 'Multipurpose Mobile & Ship Crane Stevedoring',
            detail: 'Uso de grúas móviles portuarias (MHC), grúas de buque (tandem heavy-lift si aplica), balancines, ganchos C para acero y montacargas de alto tonelaje.',
            detailEn: 'Mobile Harbor Cranes (MHC), ship cranes (tandem heavy-lift where required), spreader beams, steel C-hooks and heavy forklifts.',
          },
        ],
        equipment: [
          {
            system: 'Grúas Móviles / Equipo de Maniobra en Muelle',
            systemEn: 'Mobile Harbor Cranes & Quay Gear',
            specs: 'Grúas móviles portuarias (MHC 60–150 TM), grúas de buque y aparejos especializados',
            specsEn: 'Mobile Harbor Cranes (60–150 MT), ship cranes & specialized rigging tackle',
            functionDesc: 'Descarga/embarque de acero, carga general, contenedores y carga proyecto.',
            functionDescEn: 'Discharge/loading of steel, breakbulk, containers and project pieces.',
            ownership: `${entityName} / Maniobrista`,
            ownershipEn: `${entityName} / Stevedore`,
          },
          {
            system: 'Bodegas Techadas y Patios Multipropósito',
            systemEn: 'Covered Warehouses & Multipurpose Yards',
            specs: storageText,
            specsEn: storageText,
            functionDesc: 'Almacenaje fiscal de acero, maquinaria, carga general y proyectos industriales.',
            functionDescEn: 'Bonded storage for steel, machinery, breakbulk and project cargo.',
            ownership: entityName,
            ownershipEn: entityName,
          },
          {
            system: 'Básculas, Montacargas Pesados y Acceso Ferroviario',
            systemEn: 'Weighbridges, Heavy Forklifts & Rail Access',
            specs: 'Montacargas 10–35 TM, básculas camioneras certificadas y enlace vial/ferroviario',
            specsEn: '10–35 MT forklifts, certified weighbridges and road/rail links',
            functionDesc: 'Manejo interno sin daños y evacuación multimodal controlada.',
            functionDescEn: 'Damage-free yard handling and controlled multimodal dispatch.',
            ownership: `${entityName} / ${port.authority}`,
            ownershipEn: `${entityName} / ${port.authority}`,
          },
        ],
        rates: [
          {
            product: products[0] || 'Acero (Bobinas / Placa / Tubería) y Carga General',
            densityOrStowage: 'Piezas de 2 – 35 TM · Factor estiba variable',
            rateRange: '120 – 280 TM/hr (por 2–3 cuadrillas)',
            dailyReference: '2,500 – 5,500 TM/día',
            dailyReferenceEn: '2,500 – 5,500 MT/day',
            determinants: 'Tipo de embalaje/eslingado, operación directa vs patio y disponibilidad de grúas.',
            determinantsEn: 'Packaging/rigging type, direct vs yard delivery and crane count.',
          },
        ],
        turnaround: [
          'Validar lista de empaque, pesos unitarios y requisitos de aparejos especiales 72 h antes del arribo.',
          'Maximizar despacho directo a plataforma cuando la liberación ANAM esté anticipada.',
          'Garantizar bodega techada previa para acero laminado o carga sensible a lluvia.',
          'Coordinar cuadrillas 24/7 y relevos sin tiempos muertos entre turnos.',
        ],
        turnaroundEn: [
          'Validate packing lists, unit weights and special rigging 72h prior to arrival.',
          'Maximize direct-to-truck delivery where ANAM advance clearance is secured.',
          'Pre-book covered warehouse space for moisture-sensitive steel coils or bagged cargo.',
          'Coordinate 24/7 gangs with seamless shift handovers.',
        ],
        muellajeRow: {
          concept: 'Muellaje Carga General / Multipropósito (2026)',
          conceptEn: 'Wharfage — General / Multipurpose Cargo (2026)',
          rate: port.id === 'mxcoa' ? '$13.45 MXN / TM (Ref. General)' : 'Tarifa ASIPONA 2026 Carga General',
          unitAndPayment: 'Por TM operada por muelle público. Pago según términos ASIPONA vigentes.',
          unitAndPaymentEn: 'Per MT handled across public quay. Payable per active ASIPONA terms.',
        },
        ppe: 'Casco con barbiquejo, chaleco de alta visibilidad, botas con casquillo, guantes de cuero/anticorte y lentes de seguridad.',
        ppeEn: 'Hard hat with chinstrap, hi-vis vest, steel-toe boots, cut-resistant gloves and safety glasses.',
        weather: `Suspensión de carga sensible a humedad (bobinas/sacos) ante lluvia y paro general de grúas en tormenta eléctrica o ${weatherPhenomenon}.`,
        weatherEn: `Pause moisture-sensitive cargo (coils/bags) in rain and full crane halt during lightning or ${weatherPhenomenonEn}.`,
        emergency: 'Protocolos de seguridad en izajes, brigada de primeros auxilios y contraincendio, código PBIP Nivel 1 y coordinación directa con CUMAR.',
        emergencyEn: 'Lifting incident response, fire/first-aid brigade, ISPS Level 1 security and CUMAR command.',
      };
  }
}

function buildPortTariffs(
  port: PortProfile,
  muellajeRow: DossierTariffRow,
  operatorName: string
): DossierTariffRow[] {
  if (port.id === 'mxcoa') {
    return [
      {
        concept: 'Tarifa de Puerto (Cuota Fija)',
        conceptEn: 'Port Dues (Fixed Fee)',
        rate: '$29,996.92 MXN',
        unitAndPayment: 'Por buque / arribo en navegación de altura. Pago a 3 días hábiles.',
        unitAndPaymentEn: 'Per ocean-going vessel call. Payment due within 3 business days.',
      },
      {
        concept: 'Tarifa de Puerto (Cuota Variable)',
        conceptEn: 'Port Dues (Variable Fee)',
        rate: '$5.40 MXN / UAB',
        unitAndPayment: 'Por Unidad de Arqueo Bruto (UAB / GT) del buque.',
        unitAndPaymentEn: 'Per Gross Tonnage (GT / UAB) unit.',
      },
      {
        concept: 'Tarifa de Puerto (Cuota Diaria)',
        conceptEn: 'Port Dues (Daily Fee)',
        rate: '$155.51 MXN / día',
        unitAndPayment: 'Por día de estadía o fracción en recinto portuario.',
        unitAndPaymentEn: 'Per day of port stay or fraction.',
      },
      {
        concept: 'Tarifa de Atraque',
        conceptEn: 'Berth / Dockage Tariff',
        rate: '$9.99 MXN / m-hr',
        unitAndPayment: 'Por metro de eslora por hora o fracción en muelle (50% abarloada).',
        unitAndPaymentEn: 'Per meter of LOA per hour alongside (50% double-banked).',
      },
      muellajeRow,
      {
        concept: 'Suministro de Agua Potable',
        conceptEn: 'Fresh Water Supply',
        rate: '$78.70 / $84.53 MXN',
        unitAndPayment: 'Por TM ($78.70 MXN 0–100 TM; $84.53 MXN 101–200 TM).',
        unitAndPaymentEn: 'Per MT ($78.70 MXN 0–100 MT; $84.53 MXN 101–200 MT).',
      },
      {
        concept: `Maniobras, Almacenaje y Servicios (${operatorName})`,
        conceptEn: `Handling, Storage & Terminal Services (${operatorName})`,
        rate: 'Cotización Directa',
        unitAndPayment: `Condiciones privadas vigentes directamente con ${operatorName}.`,
        unitAndPaymentEn: `Private commercial contract directly with ${operatorName}.`,
      },
    ];
  }

  return [
    {
      concept: `Tarifa de Puerto Fija y Variable (${port.authority})`,
      conceptEn: `Port Dues — Fixed & Variable (${port.authority})`,
      rate: 'Tabulador ASIPONA/API 2026',
      unitAndPayment: `Cuota fija por arribo + cuota variable por UAB/GT según tabulador oficial ${port.unLocode} vigente (más IVA).`,
      unitAndPaymentEn: `Fixed per-call fee + variable per-GT fee per official ${port.unLocode} 2026 schedule (plus VAT).`,
    },
    {
      concept: `Tarifa de Atraque (${port.unLocode})`,
      conceptEn: `Dockage / Berth Tariff (${port.unLocode})`,
      rate: 'MXN / m-eslora / hr',
      unitAndPayment: 'Por metro lineal de eslora por hora o fracción de permanencia en muelle (50% en abarloamiento).',
      unitAndPaymentEn: 'Per meter of vessel LOA per hour alongside (50% if double-banked).',
    },
    muellajeRow,
    {
      concept: 'Practicaje, Remolque y Amarre/Desamarre',
      conceptEn: 'Pilotage, Towage & Mooring Linesmen',
      rate: 'Tarifa Oficial SEMAR / Prestador',
      unitAndPayment: `Calculado según UAB/GT, calado, número de remolcadores y maniobras autorizadas en ${port.name}.`,
      unitAndPaymentEn: `Calculated by GT, draft, tug count and maneuvers authorized at ${port.name}.`,
    },
    {
      concept: 'Suministro de Agua Potable y Servicios Auxiliares',
      conceptEn: 'Fresh Water & Ancillary Port Services',
      rate: 'Según volumen / prestador',
      unitAndPayment: 'Suministro por toma en muelle o pipa/barcaza certificada dentro del recinto.',
      unitAndPaymentEn: 'Supplied via quay hydrant or certified truck/barge inside enclosure.',
    },
    {
      concept: `Maniobras, Almacenaje y Servicios (${operatorName})`,
      conceptEn: `Handling, Storage & Terminal Services (${operatorName})`,
      rate: 'Cotización Directa',
      unitAndPayment: `Tarifa contractual privada directamente con ${operatorName}.`,
      unitAndPaymentEn: `Private commercial agreement directly with ${operatorName}.`,
    },
  ];
}

function buildSchedules(port: PortProfile, entityName: string): DossierScheduleRow[] {
  const portHours =
    port.generalInfo?.workingHours ||
    '24 horas / 365 días en 3 turnos continuos (00:00–08:00, 08:00–16:00 y 16:00–24:00 hrs).';
  const portHoursEn =
    port.generalInfo?.workingHoursEn ||
    '24/365 across 3 continuous shifts (00:00–08:00, 08:00–16:00 & 16:00–24:00 hrs).';

  return [
    {
      concept: 'Operación Marítima (Buque-Muelle)',
      conceptEn: 'Marine Operations (Ship-Quay)',
      regime: portHours,
      regimeEn: portHoursEn,
    },
    {
      concept: 'Turnos Nocturnos, Fines de Semana y Festivos',
      conceptEn: 'Night, Weekend & Holiday Shifts',
      regime: 'Operación marítima continua 24/7 SHINC; recargos de maniobristas o inspecciones extraordinarias según contrato.',
      regimeEn: 'Continuous 24/7 SHINC marine work; stevedoring or third-party inspector overtime per contract.',
    },
    {
      concept: 'Horario Administrativo y Comercial',
      conceptEn: 'Administrative & Commercial Hours',
      regime: `Lunes a viernes 08:30–17:30 hrs (${port.timezone}); guardia operativa 24/7 para buques atracados en ${entityName}.`,
      regimeEn: `Monday–Friday 08:30–17:30 hrs (${port.timezone}); 24/7 operational duty desk for berthed vessels at ${entityName}.`,
    },
    {
      concept: 'Despacho Terrestre / Ferroviario y Aduana (ANAM)',
      conceptEn: 'Road / Rail Dispatch & ANAM Customs',
      regime: 'Ventanas de patio y báscula sincronizadas con horario de módulos fiscales ANAM y programación ferroviaria del recinto.',
      regimeEn: 'Yard and weighbridge windows aligned with ANAM customs gates and port railway schedules.',
    },
    {
      concept: 'Comité de Operaciones y Ventanas de Atraque',
      conceptEn: 'Operations Committee & Berthing Windows',
      regime: `Programación diaria de atraques ante ${port.authority} con aviso previo obligatorio en VUMCE (48 h).`,
      regimeEn: `Daily berth scheduling via ${port.authority} with mandatory 48h advance VUMCE filing.`,
    },
  ];
}

function buildChecklist(
  entityName: string,
  port: PortProfile,
  berthsSummary: string,
  maxDraftDisplay: string,
  products: string[]
): DossierChecklistItem[] {
  const topProducts = products.slice(0, 4).join(', ') || 'mercancía nominada';
  return [
    {
      title: '1. Particularidades del Buque y Restricciones Náuticas',
      titleEn: '1. Vessel Particulars & Nautical Envelope',
      detail: `Validar Q88/Ship’s Particulars (eslora, manga, UAB/GT, DWT) y calado de arribo/zarpe contra ${berthsSummary} (${maxDraftDisplay}) y boletín mensual de Capitanía de Puerto (${port.unLocode}).`,
      detailEn: `Validate Q88/Ship’s Particulars (LOA, beam, GT, DWT) and arrival/sailing draft against ${berthsSummary} (${maxDraftDisplay}) and monthly ${port.unLocode} Harbor Master bulletin.`,
    },
    {
      title: '2. Producto Exacto, Calidad y Cumplimiento Regulatorio',
      titleEn: '2. Exact Cargo, Quality & Regulatory Scope',
      detail: `Confirmar especificación técnica (${topProducts}), fichas HDS/MSDS o IMSBC/VGM, certificados previos (SENASICA / IBC / SIRE / inhibidor según carga) e inspector independiente.`,
      detailEn: `Confirm cargo specification (${topProducts}), SDS/IMSBC/VGM documents, prior certificates (SENASICA/IBC/SIRE/inhibitor) and independent surveyor.`,
    },
    {
      title: '3. Plan Operativo, Ritmo Estimado y Estancia (Port Stay)',
      titleEn: '3. Operating Plan, Rate Benchmark & Port Stay',
      detail: `Alinear número de líneas/grúas/cuadrillas con ${entityName}, confirmar disponibilidad de almacenaje/evacuación terrestre-ferroviaria y proyectar horas de estadía en muelle.`,
      detailEn: `Align active lines/cranes/gangs with ${entityName}, verify shore storage or road/rail evacuation and model net port stay hours.`,
    },
    {
      title: '4. Alcance Comercial y Asignación de Costos en PDA 2026',
      titleEn: '4. Commercial Scope & 2026 PDA Cost Split',
      detail: `Definir asignación de cuenta (Armador vs Fletador/Consignatario) para derechos ${port.authority} (Puerto, Atraque, Muellaje), practicaje, remolque, lanchaje y tarifas privadas de ${entityName}.`,
      detailEn: `Clarify payer split (Owner vs Charterer/Receiver) across ${port.authority} dues (Port, Dockage, Wharfage), pilotage, towage, launch and private ${entityName} fees.`,
    },
  ];
}

export function buildTerminalExecutiveDossier(
  terminal: Terminal,
  port: PortProfile
): ExecutiveTerminalDossier {
  const allProducts = Array.from(
    new Set([
      ...terminal.berths.flatMap((b) => b.products ?? []),
      ...(terminal.productSpecs?.map((p) => p.product) ?? []),
    ])
  ).filter(Boolean);
  const effectiveProducts =
    allProducts.length > 0 ? allProducts.slice(0, 4) : terminal.cargoGroups.slice(0, 3);

  const archetype = detectDomainArchetype(
    [
      terminal.name,
      terminal.operator,
      terminal.shortDesc,
      terminal.cargoGroups.join(' '),
      effectiveProducts.join(' '),
    ].join(' ')
  );

  const maxLoa = terminal.berths.reduce((acc, b) => Math.max(acc, b.maxLoaM || 0), 0);
  const maxBeam = terminal.berths.reduce((acc, b) => Math.max(acc, b.maxBeamM || 0), 0);
  const maxDraft = terminal.berths.reduce((acc, b) => Math.max(acc, b.maxDraftM || 0), 0);
  const maxDraftFt = maxDraft > 0 ? (maxDraft * 3.28084).toFixed(1) : 'N/D';
  const maxDraftDisplay =
    maxDraft > 0 ? `${maxDraft.toFixed(2)} m (${maxDraftFt} ft)` : 'Según boletín Capitanía';
  const totalQuayM = terminal.berths.reduce((acc, b) => acc + (b.lengthM || 0), 0);
  const berthsSummary =
    terminal.berths.length > 0
      ? `${terminal.berths.length} ${terminal.berths.length === 1 ? 'posición' : 'posiciones'} (${totalQuayM > 0 ? `${totalQuayM.toLocaleString()} m de frente` : terminal.berths.map((b) => b.name).slice(0, 3).join(', ')})`
      : terminal.name;

  const storageText = terminal.storageSummary
    ? `${terminal.storageSummary.coveredSqm.toLocaleString()} m² bodegas techadas · ${terminal.storageSummary.openYardSqm.toLocaleString()} m² patios abiertos${terminal.storageSummary.containerYardSqm > 0 ? ` · ${terminal.storageSummary.containerYardSqm.toLocaleString()} m² patio contenedores` : ''}`
    : terminal.commercialProfile?.infrastructureHighlights?.[0] ||
      'Infraestructura especializada de almacenaje y maniobras en recinto portuario';

  const commercial = terminal.commercialProfile;
  const tpl = getArchetypeTemplates(
    archetype,
    port,
    terminal.operator || terminal.name,
    berthsSummary,
    maxDraftDisplay,
    storageText,
    effectiveProducts
  );

  const capacityRows: DossierCapacityRow[] = [
    {
      component: 'Frente de Atraque y Posiciones',
      componentEn: 'Quay Frontage & Berths',
      specification: `${berthsSummary} · Eslora máx. ${maxLoa > 0 ? `${maxLoa} m` : 'Según posición'} · Calado ${maxDraftDisplay}`,
      specificationEn: `${berthsSummary} · Max LOA ${maxLoa > 0 ? `${maxLoa} m` : 'Per berth'} · Draft ${maxDraftDisplay}`,
      advantage: 'Permite recibir buques de escala comercial con ventanas continuas 24/365.',
      advantageEn: 'Supports commercial-scale vessel calls with 24/365 continuous berthing.',
    },
    {
      component: 'Almacenaje e Infraestructura',
      componentEn: 'Storage & Infrastructure',
      specification: storageText,
      specificationEn: storageText,
      advantage:
        commercial?.operationalAdvantages?.[0] ||
        'Capacidad dedicada para consolidación marítima y desalojo multimodal sin cuellos de botella.',
      advantageEn:
        commercial?.operationalAdvantagesEn?.[0] ||
        'Dedicated staging capacity for seaborne consolidation and bottleneck-free inland dispatch.',
    },
    {
      component: 'Conectividad y Régimen Aduanal',
      componentEn: 'Connectivity & Customs Regime',
      specification: commercial?.customsRegime || `Recinto Fiscal Autorizado · ${port.authority}`,
      specificationEn: commercial?.customsRegimeEn || `Authorized Bonded Enclosure · ${port.authority}`,
      advantage:
        commercial?.connectivity ||
        `Enlace directo con red carretera y ferroviaria de ${port.state}.`,
      advantageEn:
        commercial?.connectivityEn ||
        `Direct federal highway and rail link across ${port.state}.`,
    },
    {
      component: 'Certificaciones y Cumplimiento',
      componentEn: 'Certifications & Compliance',
      specification:
        commercial?.certifications && commercial.certifications.length > 0
          ? commercial.certifications.join(' · ')
          : `PBIP/ISPS Nivel 1 (${port.unLocode}) · Normativa SEMAR / ANAM`,
      specificationEn:
        commercial?.certifications && commercial.certifications.length > 0
          ? commercial.certifications.join(' · ')
          : `ISPS Level 1 (${port.unLocode}) · SEMAR / ANAM Compliance`,
      advantage: 'Estándares auditables de protección marítima, seguridad industrial y control fiscal.',
      advantageEn: 'Auditable maritime security, industrial HSE and customs compliance.',
    },
  ];

  // Enrich equipment table with real berth equipment if available
  const berthEquipmentSet = Array.from(
    new Set(terminal.berths.flatMap((b) => b.equipment ?? []))
  ).slice(0, 6);
  const equipmentTable = [...tpl.equipment];
  if (berthEquipmentSet.length > 0) {
    equipmentTable[0] = {
      ...equipmentTable[0],
      specs: berthEquipmentSet.join(' · '),
      specsEn:
        Array.from(new Set(terminal.berths.flatMap((b) => b.equipmentEn ?? b.equipment ?? [])))
          .slice(0, 6)
          .join(' · '),
    };
  }

  // Enrich operational rates with real berth loading rates if available
  const berthRates: DossierOperationalRate[] =
    terminal.productSpecs && terminal.productSpecs.length > 0
      ? terminal.productSpecs.slice(0, 4).map((ps) => ({
          product: ps.product,
          productEn: ps.productEn,
          densityOrStowage: ps.berths,
          densityOrStowageEn: ps.berths,
          rateRange: ps.dischargeRate,
          rateRangeEn: ps.dischargeRateEn,
          dailyReference: 'Operación 24/7 SHINC según turno',
          dailyReferenceEn: '24/7 SHINC operation per shift',
          determinants: ps.restrictions || ps.maneuvers,
          determinantsEn: ps.restrictionsEn || ps.maneuversEn,
        }))
      : terminal.berths.length > 0 && terminal.berths[0].loadingRate
      ? [
          ...terminal.berths.slice(0, 3).map((b) => ({
            product: b.products.slice(0, 3).join(', ') || b.name,
            productEn: (b.productsEn ?? b.products).slice(0, 3).join(', ') || b.nameEn || b.name,
            densityOrStowage: `${b.name} (Calado ${b.maxDraftM.toFixed(2)} m)`,
            densityOrStowageEn: `${b.nameEn || b.name} (Draft ${b.maxDraftM.toFixed(2)} m)`,
            rateRange: b.loadingRate,
            rateRangeEn: b.loadingRateEn || b.loadingRate,
            dailyReference: 'Operación continua 3 turnos (24/365)',
            dailyReferenceEn: 'Continuous 3-shift operation (24/365)',
            determinants:
              b.restrictions ||
              'Disponibilidad de equipo, liberación documental ANAM/SENASICA y condiciones climáticas.',
            determinantsEn:
              b.restrictionsEn ||
              'Equipment uptime, ANAM/SENASICA clearance and weather windows.',
          })),
        ]
      : tpl.rates;

  const metadata: DossierKeyValue[] = [
    {
      label: 'Terminal / Operador',
      labelEn: 'Terminal / Operator',
      value: `${terminal.name} (${terminal.operator})`,
    },
    {
      label: 'Puerto y UN/LOCODE',
      labelEn: 'Port & UN/LOCODE',
      value: `${port.name} (${port.unLocode}) · ${port.state}`,
    },
    {
      label: 'Autoridad Portuaria',
      labelEn: 'Port Authority',
      value: port.authority,
    },
    {
      label: 'Coordenadas',
      labelEn: 'Coordinates',
      value: terminal.coordinates || port.coordinates,
    },
    {
      label: 'Posiciones y Calado Máx.',
      labelEn: 'Berths & Max Draft',
      value: `${berthsSummary} · ${maxDraftDisplay}`,
    },
    {
      label: 'Eslora / Manga Máx.',
      labelEn: 'Max LOA / Beam',
      value:
        maxLoa > 0
          ? `LOA ${maxLoa} m${maxBeam > 0 ? ` · Manga ${maxBeam} m` : ''}`
          : 'Conforme a Reglas de Operación vigentes',
    },
    {
      label: 'Segmentos de Carga',
      labelEn: 'Cargo Segments',
      value: terminal.cargoGroups.join(' · '),
    },
    {
      label: 'Régimen / Vigencia',
      labelEn: 'Regime / Schedule',
      value: commercial?.customsRegime || 'Recinto Fiscal Portuario · Ejercicio 2026',
    },
  ];

  const pbipAndSecurity: DossierPbipSecurity = {
    pbipLevel: `${port.generalInfo?.ispsLevel || `${port.unLocode} | PBIP/ISPS Nivel 1 activo`} · Vigilancia 24/7 y control perimetral.`,
    pbipLevelEn: `${port.generalInfo?.ispsLevel || `${port.unLocode} | Active ISPS Level 1`} · 24/7 perimeter security.`,
    accessAndInduction: `Alta previa en plataforma de acceso de ${port.authority}, Gafete Único ANAM, vigencia IMSS/SUA e inducción de seguridad de ${terminal.operator || terminal.name}.`,
    accessAndInductionEn: `Prior ${port.authority} access registration, ANAM Unified Badge, active IMSS coverage and ${terminal.operator || terminal.name} HSE induction.`,
    ppeAndControls: tpl.ppe,
    ppeAndControlsEn: tpl.ppeEn,
    weatherRestrictions: tpl.weather,
    weatherRestrictionsEn: tpl.weatherEn,
    emergencyProcedures: tpl.emergency,
    emergencyProceduresEn: tpl.emergencyEn,
  };

  return {
    documentBadge: 'Presentación Ejecutiva de Terminal · Estándar Operativo 2026',
    documentBadgeEn: 'Executive Terminal Dossier · 2026 Operational Standard',
    title: `${terminal.name} (${port.name})`,
    titleEn: `${terminal.nameEn || terminal.name} (${port.name})`,
    subtitle:
      commercial?.positioningHeadline ||
      terminal.shortDesc,
    subtitleEn:
      commercial?.positioningHeadlineEn ||
      terminal.shortDescEn,
    metadata,
    executiveSummary:
      commercial?.strategicRole ||
      `${terminal.name} (${terminal.operator}) es una terminal estratégica dentro de ${port.name} (${port.unLocode}), orientada al manejo de ${terminal.cargoGroups.join(', ')}. ${terminal.shortDesc}`,
    executiveSummaryEn:
      commercial?.strategicRoleEn ||
      `${terminal.nameEn || terminal.name} (${terminal.operator}) is a strategic terminal within ${port.name} (${port.unLocode}) serving ${terminal.cargoGroups.join(', ')}. ${terminal.shortDescEn}`,
    portPositioning:
      commercial?.strategicRole
        ? `${commercial.positioningHeadline.replace(/\.+$/, '')}. ${commercial.strategicRole}`
        : `${terminal.shortDesc} Conectividad regional en ${port.state} integrada a la red logística de ${port.authority}.`,
    portPositioningEn:
      commercial?.strategicRoleEn
        ? `${commercial.positioningHeadlineEn.replace(/\.+$/, '')}. ${commercial.strategicRoleEn}`
        : `${terminal.shortDescEn} Regional logistics connectivity across ${port.state} under ${port.authority}.`,
    maritimeChainSolutions: tpl.chains,
    capacityAndSpecializations: capacityRows,
    ownInfrastructure:
      (commercial?.infrastructureHighlights?.length ?? 0) > 0
        ? commercial!.infrastructureHighlights.join(' · ')
        : `${storageText}. ${terminal.shortDesc}`,
    ownInfrastructureEn:
      (commercial?.infrastructureHighlightsEn?.length ?? 0) > 0
        ? commercial!.infrastructureHighlightsEn.join(' · ')
        : `${storageText}. ${terminal.shortDescEn}`,
    sharedInfrastructure: `Canal de acceso, dársena de ciaboga, señalización marítima, vialidades fiscales y accesos ANAM administrados por ${port.authority} (${port.unLocode}).`,
    sharedInfrastructureEn: `Entrance channel, turning basin, marine aids to navigation, bonded roadways and ANAM customs gates administered by ${port.authority} (${port.unLocode}).`,
    cargoFlowPhases: tpl.phases,
    transferMethods: tpl.methods,
    equipmentTable,
    productFichas: effectiveProducts.map((p, idx) =>
      buildProductFichaForName(p, archetype, idx)
    ),
    nauticalParameters: `${terminal.restrictionsSummary} ${port.operatingRulesSummary ? `Reglas portuarias: ${port.operatingRulesSummary}` : `Parámetros sujetos a verificación mensual de Capitanía de Puerto (${port.unLocode}).`}`,
    nauticalParametersEn: `${terminal.restrictionsSummaryEn || terminal.restrictionsSummary} ${port.operatingRulesSummaryEn ? `Port rules: ${port.operatingRulesSummaryEn}` : `Subject to monthly ${port.unLocode} Harbor Master confirmation.`}`,
    nauticalHighlights: terminal.berths.slice(0, 4).map(
      (b) =>
        `${b.name}: Long. ${b.lengthM} m · Eslora máx. ${b.maxLoaM} m · Calado ${b.maxDraftM.toFixed(2)} m (${(b.maxDraftM * 3.28084).toFixed(1)} ft)${b.restrictions ? ` — ${b.restrictions}` : ''}`
    ),
    nauticalHighlightsEn: terminal.berths.slice(0, 4).map(
      (b) =>
        `${b.nameEn || b.name}: Length ${b.lengthM} m · Max LOA ${b.maxLoaM} m · Draft ${b.maxDraftM.toFixed(2)} m (${(b.maxDraftM * 3.28084).toFixed(1)} ft)${b.restrictionsEn ? ` — ${b.restrictionsEn}` : ''}`
    ),
    ratesIntro: `Rendimientos operativos de referencia en ${terminal.name} (${port.unLocode}), sujetos a configuración del buque, equipo asignado y ventanas climáticas:`,
    ratesIntroEn: `Reference operational throughput rates at ${terminal.nameEn || terminal.name} (${port.unLocode}), subject to vessel gear, assigned equipment and weather windows:`,
    operationalRates: berthRates,
    turnaroundOptimizationFactors: tpl.turnaround,
    turnaroundOptimizationFactorsEn: tpl.turnaroundEn,
    schedules: buildSchedules(port, terminal.name),
    pbipAndSecurity,
    tariffIntro: `Estructura tarifaria portuaria 2026 de referencia para estimación de PDA en ${terminal.name} (${port.name}, ${port.unLocode}):`,
    tariffIntroEn: `2026 port tariff reference for PDA estimation at ${terminal.nameEn || terminal.name} (${port.name}, ${port.unLocode}):`,
    portTariffs: buildPortTariffs(port, tpl.muellajeRow, terminal.operator || terminal.name),
    quotationChecklist: buildChecklist(
      terminal.name,
      port,
      berthsSummary,
      maxDraftDisplay,
      effectiveProducts
    ),
  };
}

export function buildConcessionaireExecutiveDossier(
  conc: ConcessionaireTerminal,
  parentTerminal: Terminal,
  port: PortProfile
): ExecutiveTerminalDossier {
  // 100% verbatim PDF dossier for the 4 verified Coatzacoalcos subterminals
  const verifiedPdf = COATZACOALCOS_VERIFIED_EXECUTIVE_DOSSIERS[conc.id];
  if (verifiedPdf) {
    return verifiedPdf;
  }

  const effectiveProducts =
    conc.productsList && conc.productsList.length > 0
      ? conc.productsList.slice(0, 4)
      : [conc.cargoCategory];

  const archetype = detectDomainArchetype(
    [
      conc.name,
      conc.subdivision || '',
      conc.cargoCategory,
      conc.infrastructure,
      conc.dischargeMethod || '',
      effectiveProducts.join(' '),
    ].join(' ')
  );

  const maxDraft = parentTerminal.berths.reduce(
    (acc, b) => Math.max(acc, b.maxDraftM || 0),
    0
  );
  const maxDraftDisplay =
    maxDraft > 0
      ? `${maxDraft.toFixed(2)} m (${(maxDraft * 3.28084).toFixed(1)} ft)`
      : 'Según boletín Capitanía';
  const storageText =
    conc.storageCapacity ||
    'Instalación especializada de almacenamiento y manejo dentro del recinto portuario';

  const tpl = getArchetypeTemplates(
    archetype,
    port,
    conc.name,
    conc.berthsUsed || parentTerminal.name,
    maxDraftDisplay,
    storageText,
    effectiveProducts
  );

  const equipmentTable = [...tpl.equipment];
  if (conc.connectionSpecs) {
    equipmentTable[0] = {
      ...equipmentTable[0],
      specs: conc.connectionSpecs,
      specsEn: conc.connectionSpecsEn || conc.connectionSpecs,
    };
  }

  const capacityRows: DossierCapacityRow[] = [
    {
      component: 'Capacidad y Almacenamiento',
      componentEn: 'Capacity & Storage',
      specification: storageText,
      specificationEn: conc.storageCapacityEn || storageText,
      advantage:
        conc.competitiveAdvantages?.[0] ||
        'Capacidad dedicada para consolidación de embarques y recepción directa desde muelle.',
      advantageEn:
        conc.competitiveAdvantagesEn?.[0] ||
        'Dedicated storage for vessel parcel consolidation and direct quay tie-in.',
    },
    {
      component: 'Posiciones de Atraque y Enlace',
      componentEn: 'Berths & Marine Tie-In',
      specification: `${conc.berthsUsed} · ${conc.connectionSpecs || 'Conexión directa a muelle portuario'}`,
      specificationEn: `${conc.berthsUsed} · ${conc.connectionSpecsEn || conc.connectionSpecs || 'Direct quay tie-in'}`,
      advantage:
        conc.dischargeMethod ||
        'Transferencia especializada minimizando tiempos muertos en muelle.',
      advantageEn:
        conc.dischargeMethodEn ||
        conc.dischargeMethod ||
        'Specialized transfer minimizing berth idle time.',
    },
    {
      component: 'Portafolio de Servicios Comerciales',
      componentEn: 'Commercial Services Portfolio',
      specification:
        conc.commercialServices && conc.commercialServices.length > 0
          ? conc.commercialServices.slice(0, 2).join(' · ')
          : conc.cargoCategory,
      specificationEn:
        conc.commercialServicesEn && conc.commercialServicesEn.length > 0
          ? conc.commercialServicesEn.slice(0, 2).join(' · ')
          : conc.cargoCategoryEn,
      advantage:
        conc.hinterlandAndClients ||
        `Atención directa a cadenas industriales y comerciales de ${port.state}.`,
      advantageEn:
        conc.hinterlandAndClientsEn ||
        conc.hinterlandAndClients ||
        `Direct support to industrial and commercial supply chains in ${port.state}.`,
    },
    {
      component: 'Modelo Contractual y Cumplimiento',
      componentEn: 'Contract Model & Compliance',
      specification:
        conc.contractAndTariffNotes ||
        `Cesionario / Subterminal dentro de ${parentTerminal.name} (${port.unLocode})`,
      specificationEn:
        conc.contractAndTariffNotesEn ||
        conc.contractAndTariffNotes ||
        `Concessionaire / Subterminal inside ${parentTerminal.nameEn || parentTerminal.name} (${port.unLocode})`,
      advantage:
        conc.vesselNominationNotes ||
        'Coordinación predecible de ventanas de atraque y cumplimiento PBIP / ANAM.',
      advantageEn:
        conc.vesselNominationNotesEn ||
        conc.vesselNominationNotes ||
        'Predictable berthing window scheduling and ISPS / ANAM compliance.',
    },
  ];

  const metadata: DossierKeyValue[] = [
    {
      label: 'Razón Social / Subterminal',
      labelEn: 'Legal Entity / Subterminal',
      value: conc.name,
    },
    {
      label: 'Especialidad / Subdivisión',
      labelEn: 'Specialty / Subdivision',
      value: conc.subdivision || conc.cargoCategory,
      valueEn: conc.subdivisionEn || conc.cargoCategoryEn,
    },
    {
      label: 'Terminal Matriz y Recinto',
      labelEn: 'Parent Terminal & Enclosure',
      value: `${parentTerminal.name} · ${port.name} (${port.unLocode})`,
    },
    {
      label: 'Posiciones de Atraque',
      labelEn: 'Berths Used',
      value: conc.berthsUsed,
    },
    {
      label: 'Coordenadas',
      labelEn: 'Coordinates',
      value: conc.coordinates || parentTerminal.coordinates || port.coordinates,
    },
    {
      label: 'Almacenaje / Capacidad',
      labelEn: 'Storage / Capacity',
      value: storageText,
      valueEn: conc.storageCapacityEn || storageText,
    },
    {
      label: 'Segmento de Carga',
      labelEn: 'Cargo Segment',
      value: conc.cargoCategory,
      valueEn: conc.cargoCategoryEn,
    },
    {
      label: 'Fuente y Vigencia',
      labelEn: 'Source & Schedule',
      value: `${conc.auditSource || port.authority} · Ejercicio 2026`,
    },
  ];

  const pbipAndSecurity: DossierPbipSecurity = {
    pbipLevel: `${port.generalInfo?.ispsLevel || `${port.unLocode} | PBIP/ISPS Nivel 1 activo`} · Operación dentro de ${parentTerminal.name}.`,
    pbipLevelEn: `${port.generalInfo?.ispsLevel || `${port.unLocode} | Active ISPS Level 1`} · Operating inside ${parentTerminal.nameEn || parentTerminal.name}.`,
    accessAndInduction: `Alta previa en plataforma de acceso de ${port.authority}, Gafete Único ANAM, vigencia IMSS/SUA e inducción de seguridad industrial de ${conc.name}.`,
    accessAndInductionEn: `Prior ${port.authority} access registration, ANAM Unified Badge, active IMSS coverage and ${conc.name} HSE induction.`,
    ppeAndControls: tpl.ppe,
    ppeAndControlsEn: tpl.ppeEn,
    weatherRestrictions: conc.restrictions
      ? `${conc.restrictions} ${tpl.weather}`
      : tpl.weather,
    weatherRestrictionsEn: conc.restrictionsEn
      ? `${conc.restrictionsEn} ${tpl.weatherEn}`
      : tpl.weatherEn,
    emergencyProcedures: tpl.emergency,
    emergencyProceduresEn: tpl.emergencyEn,
  };

  return {
    documentBadge: 'Presentación Ejecutiva de Subterminal · Estándar Operativo 2026',
    documentBadgeEn: 'Executive Subterminal Dossier · 2026 Operational Standard',
    title: `${conc.name} (${parentTerminal.name})`,
    titleEn: `${conc.name} (${parentTerminal.nameEn || parentTerminal.name})`,
    subtitle: conc.subdivision || conc.cargoCategory,
    subtitleEn: conc.subdivisionEn || conc.cargoCategoryEn,
    metadata,
    executiveSummary:
      conc.strategicRole ||
      `${conc.name} opera como instalación especializada en ${conc.cargoCategory} dentro de ${parentTerminal.name} (${port.name}, ${port.unLocode}). ${conc.infrastructure}`,
    executiveSummaryEn:
      conc.strategicRoleEn ||
      `${conc.name} operates as a specialized ${conc.cargoCategoryEn} facility inside ${parentTerminal.nameEn || parentTerminal.name} (${port.name}, ${port.unLocode}). ${conc.infrastructureEn}`,
    portPositioning:
      conc.hinterlandAndClients
        ? `${conc.strategicRole || conc.infrastructure} Mercado y hinterland: ${conc.hinterlandAndClients}`
        : `${conc.infrastructure} Enlace estratégico en ${conc.berthsUsed} dentro de ${port.name} (${port.unLocode}).`,
    portPositioningEn:
      conc.hinterlandAndClientsEn
        ? `${conc.strategicRoleEn || conc.infrastructureEn} Hinterland & clients: ${conc.hinterlandAndClientsEn}`
        : `${conc.infrastructureEn} Strategic marine link at ${conc.berthsUsed} inside ${port.name} (${port.unLocode}).`,
    maritimeChainSolutions: tpl.chains,
    capacityAndSpecializations: capacityRows,
    ownInfrastructure: `${conc.infrastructure}${conc.storageCapacity ? ` Capacidad/almacenaje: ${conc.storageCapacity}.` : ''}${conc.connectionSpecs ? ` Conexiones: ${conc.connectionSpecs}.` : ''}`,
    ownInfrastructureEn: `${conc.infrastructureEn}${conc.storageCapacityEn ? ` Storage/capacity: ${conc.storageCapacityEn}.` : ''}${conc.connectionSpecsEn ? ` Connections: ${conc.connectionSpecsEn}.` : ''}`,
    sharedInfrastructure: `Muelle(s) ${conc.berthsUsed}, canal de acceso, dársena de ciaboga, red vial/ferroviaria y aduana marítima ANAM dentro de ${parentTerminal.name} (${port.authority}).`,
    sharedInfrastructureEn: `Berth(s) ${conc.berthsUsed}, entrance channel, turning basin, port road/rail network and ANAM customs within ${parentTerminal.nameEn || parentTerminal.name} (${port.authority}).`,
    cargoFlowPhases: tpl.phases,
    transferMethods: conc.dischargeMethod
      ? [
          {
            title: 'Método Principal de Transferencia Buque-Tierra',
            titleEn: 'Primary Ship-Shore Transfer Method',
            detail: conc.dischargeMethod,
            detailEn: conc.dischargeMethodEn || conc.dischargeMethod,
          },
          ...tpl.methods.slice(1),
        ]
      : tpl.methods,
    equipmentTable,
    productFichas: effectiveProducts.map((p, idx) =>
      buildProductFichaForName(p, archetype, idx)
    ),
    nauticalParameters: `Opera sobre ${conc.berthsUsed} de ${parentTerminal.name} (calado de referencia ${maxDraftDisplay}). ${conc.restrictions || parentTerminal.restrictionsSummary}`,
    nauticalParametersEn: `Operates via ${conc.berthsUsed} at ${parentTerminal.nameEn || parentTerminal.name} (reference draft ${maxDraftDisplay}). ${conc.restrictionsEn || parentTerminal.restrictionsSummaryEn || parentTerminal.restrictionsSummary}`,
    nauticalHighlights: [
      `Posiciones vinculadas: ${conc.berthsUsed}`,
      conc.vesselNominationNotes ||
        `Calado oficial sujeto a boletín mensual de Capitanía de Puerto (${port.unLocode}).`,
      conc.restrictions || parentTerminal.restrictionsSummary,
    ],
    nauticalHighlightsEn: [
      `Linked berths: ${conc.berthsUsed}`,
      conc.vesselNominationNotesEn ||
        `Official draft subject to monthly ${port.unLocode} Harbor Master bulletin.`,
      conc.restrictionsEn || parentTerminal.restrictionsSummaryEn || parentTerminal.restrictionsSummary,
    ],
    ratesIntro: `Rendimientos operativos de referencia en ${conc.name} (${conc.berthsUsed}), sujetos a propiedades del producto, equipo del buque y continuidad de despacho:`,
    ratesIntroEn: `Reference operational handling rates at ${conc.name} (${conc.berthsUsed}), dependent on cargo specs, vessel gear and dispatch continuity:`,
    operationalRates: tpl.rates,
    turnaroundOptimizationFactors: tpl.turnaround,
    turnaroundOptimizationFactorsEn: tpl.turnaroundEn,
    schedules: buildSchedules(port, conc.name),
    pbipAndSecurity,
    tariffIntro: `Estructura tarifaria portuaria 2026 de referencia para escalas en ${conc.name} (${port.name}, ${port.unLocode}):`,
    tariffIntroEn: `2026 port tariff reference for vessel calls at ${conc.name} (${port.name}, ${port.unLocode}):`,
    portTariffs: buildPortTariffs(port, tpl.muellajeRow, conc.name),
    quotationChecklist: buildChecklist(
      conc.name,
      port,
      conc.berthsUsed,
      maxDraftDisplay,
      effectiveProducts
    ),
  };
}
