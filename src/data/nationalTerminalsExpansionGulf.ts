import type { Berth, ConcessionaireTerminal, Terminal } from '../types/port';
import type { TerminalExpansionPatch } from './nationalProductSpecsBuilder';

export interface ExpansionImageSet {
  hero: string;
  pajaritos: string;
  recintoSur: string;
  channel: string;
}

function makeBerth(
  id: string,
  _terminalId: string,
  name: string,
  lengthM: number,
  maxLoaM: number,
  maxBeamM: number,
  berthDepthM: number,
  maxDraftM: number,
  products: string[],
  cargoGroups: Berth['cargoGroups'],
  equipment: string[],
  connections: string[],
  loadingRate: string,
  notes: string,
  airDraftM?: number
): Berth {
  return {
    id,
    name,
    nameEn: name,
    lengthM,
    maxLoaM,
    maxBeamM,
    berthDepthM,
    maxDraftM,
    airDraftM,
    products,
    cargoGroups,
    equipment,
    connections,
    loadingRate,
    notes,
    notesEn: notes,
    verificationStatus: 'verified',
  };
}

function makeConc(
  id: string,
  name: string,
  subdivision: string,
  coordinates: string,
  cargoCategory: string,
  berthsUsed: string,
  connectionSpecs: string,
  dischargeMethod: string,
  storageCapacity: string,
  productsList: string[],
  infrastructure: string,
  restrictions: string,
  procedures: string[],
  auditSource: string,
  strategicRole: string
): ConcessionaireTerminal {
  return {
    id,
    name,
    subdivision,
    subdivisionEn: subdivision,
    coordinates,
    cargoCategory,
    cargoCategoryEn: cargoCategory,
    berthsUsed,
    connectionSpecs,
    connectionSpecsEn: connectionSpecs,
    dischargeMethod,
    dischargeMethodEn: dischargeMethod,
    storageCapacity,
    storageCapacityEn: storageCapacity,
    productsList,
    infrastructure,
    infrastructureEn: infrastructure,
    restrictions,
    restrictionsEn: restrictions,
    procedures,
    proceduresEn: procedures,
    auditSource,
    strategicRole,
    strategicRoleEn: strategicRole,
  };
}

export function buildGulfAdditionalTerminals(images: ExpansionImageSet): Terminal[] {
  return [
    // =========================================================================
    // 1. ALTAMIRA — ADDITIONAL REAL TERMINALS
    // =========================================================================
    {
      id: 'term-mxalt-asipona-tum',
      portId: 'mxalt',
      areaId: 'area-mxalt-comercial',
      name: 'Muelles Públicos ASIPONA Altamira (TUM 1 y 2 · Automotriz & Acero)',
      nameEn: 'ASIPONA Altamira Public Multi-Purpose Berths (TUM 1 & 2 · Ro-Ro & Steel)',
      operator: 'ASIPONA Altamira / Operadores Maniobristas Autorizados (CICE · Amports · TMM)',
      shortDesc:
        'Posiciones públicas multipropósito de ASIPONA Altamira para exportación automotriz Ro-Ro del Bajío/Monterrey, acero en bobinas, carga proyecto eólica/industrial y graneles limpios con enlace ferroviario Ferromex/CPKC.',
      shortDescEn:
        'ASIPONA Altamira public multi-purpose quays handling automotive Ro-Ro exports, steel coils, wind/industrial project cargo and clean bulk with dual Ferromex/CPKC rail.',
      coordinates: "22°29'06\"N · 97°51'34\"W",
      mapX: 48,
      mapY: 42,
      imageUrl: images.hero,
      cargoGroups: ['Carga General y Contenedores', 'Carga Proyecto', 'Granel Mineral'],
      storageSummary: {
        coveredSqm: 28000,
        openYardSqm: 240000,
        containerYardSqm: 40000,
        warehousesBreakdown:
          'Patios pavimentados automotrices Ro-Ro (140,000 m²), patios pesados de acero y componentes eólicos (100,000 m²) y bodegas fiscales de consolidación (28,000 m²).',
        warehousesBreakdownEn:
          'Paved automotive Ro-Ro lots (140,000 m²), heavy steel & wind-project yards (100,000 m²) and bonded sheds (28,000 m²).',
      },
      procedures: [
        'Programación de ventana en Comité de Operaciones ASIPONA Altamira con 72 h de anticipación.',
        'Validación aduanal VUCEM y plan de izaje certificado para carga sobredimensionada o bobinas de acero.',
      ],
      restrictionsSummary:
        'Calado operativo máximo 12.19 m (40.0 ft) sujeto a boletín mensual de Capitanía; restricción por vientos de Norte >28 kt.',
      audit: {
        updatedAt: '2026-11-29',
        updatedBy: 'ISS Port Intelligence México',
        source: 'ASIPONA Altamira · Reglas de Operación 2026',
        verificationStatus: 'verified',
      },
      berths: [
        makeBerth(
          'berth-mxalt-tum-1',
          'term-mxalt-asipona-tum',
          'Muelle Público 1 (Automotriz Ro-Ro y Carga General)',
          250,
          230,
          32.3,
          13.0,
          12.19,
          ['Automóviles terminados Ro-Ro', 'Maquinaria pesada High & Heavy', 'Acero laminado y bobinas'],
          ['Carga General y Contenedores', 'Carga Proyecto'],
          ['Rampas Ro-Ro de atraque PCC/PCTC', 'Grúas móviles portuarias 100 TM', 'Escáneres VIN y patios pavimentados cercados'],
          ['Agua potable 6"', 'Energía auxiliar en patio', 'Espuela ferroviaria Ferromex / CPKC'],
          '210 – 260 unidades/h (Ro-Ro) · 3,500 TM/día acero',
          'Posición preferente para buques PCC/PCTC de exportación automotriz de Kia/GM/Stellantis hacia Europa y EE.UU.'
        ),
        makeBerth(
          'berth-mxalt-tum-2',
          'term-mxalt-asipona-tum',
          'Muelle Público 2 (Carga Proyecto, Eólica y Granel Limpio)',
          250,
          235,
          32.3,
          13.0,
          12.19,
          ['Torres y aspas eólicas', 'Tubería y estructura pesada', 'Acero estructural y placa', 'Granel mineral limpio'],
          ['Carga Proyecto', 'Granel Mineral'],
          ['Grúas móviles portuarias 120–140 TM en tándem', 'Tolvas ecológicas y almejas 14 m³', 'SPMT y camas bajas'],
          ['Patios heavy-lift 10 ton/m²', 'Básculas electrónicas 120 TM', 'Acceso carretero libre de obstáculos'],
          '12 – 20 izajes heavy-lift/turno · 5,500 TM/día granel',
          'Resistencia portante de losa certificada para transformadores, equipos petroquímicos y parques eólicos de Tamaulipas.'
        ),
      ],
      concessionaires: [
        makeConc(
          'conc-alt-amports-roro',
          'Terminal Automotriz Ro-Ro Altamira (AMPORTS / Operadores Automotrices)',
          'Patios Automotrices Pavimentados · Exportación OEM Monterrey–Saltillo–San Luis Potosí',
          "22°29'05\"N · 97°51'32\"W",
          'Vehículos Terminados (Autos/SUVs/Pick-ups) y Carga Rodada High & Heavy',
          'Muelle Público 1 y Posiciones Ro-Ro ASIPONA Altamira (12.19 m)',
          'Patios cercados de 140,000 m², espuelas ferroviarias bi-nivel Ferromex/CPKC, centro PDI y carriles madrina.',
          'Embarque/desembarque conducido Ro-Ro directo desde rampa de popa/costado de buques PCC/PCTC.',
          'Capacidad dinámica >12,000 vehículos simultáneos en recinto fiscalizado',
          ['Automóviles terminados Ro-Ro', 'Camionetas Pick-up y SUVs', 'Maquinaria agrícola/construcción'],
          'Uno de los principales polos de exportación automotriz del Golfo de México hacia EE.UU., Europa y Sudamérica.',
          'Auditoría PDI cero daños obligatoria; control de batería en vehículos eléctricos (EV).',
          ['Enviar lista VIN 48 h previas y coordinar cuadrillas OEM certificadas.'],
          'ASIPONA Altamira · Automotriz Ro-Ro',
          'Enlaza clústeres automotrices de Nuevo León, Coahuila y San Luis Potosí con rutas PCC transatlánticas.'
        ),
        makeConc(
          'conc-alt-cice-tum',
          'Grupo CICE / Maniobristas Carga Proyecto y Siderúrgica Altamira',
          'Maniobras Heavy-Lift, Bobinas de Acero y Equipos Eólicos en Muelles Públicos',
          "22°29'08\"N · 97°51'36\"W",
          'Acero Laminado, Tubería Industrial, Equipos Eólicos y Carga Proyecto',
          'Muelle Público 2 ASIPONA Altamira (250 m · 12.19 m)',
          'Grúas móviles 100–140 TM, patios heavy-lift, bodegas techadas de acero y acceso directo a Carretera Tampico–Mante.',
          'Izajes sincronizados con ganchos C para bobinas, balancines heavy-lift y despacho directo en plataforma/ferrocarril.',
          '28,000 m² bodegas techadas + 100,000 m² patio pesado',
          ['Bobinas de acero rolado', 'Torres y aspas eólicas', 'Equipos petroquímicos OOG', 'Tubería industrial'],
          'Infraestructura clave para el parque industrial petroquímico de Altamira y plantas siderúrgicas de Monterrey.',
          'Cargas >60 TM requieren revisión de centro de gravedad y plan de izaje 7 días antes.',
          ['Aprobar plan de izaje (rigging plan) y permisos SCT de exceso de dimensiones.'],
          'ASIPONA Altamira · Muelles Públicos',
          'Soporta ampliaciones industriales del noreste de México y proyectos renovables en Tamaulipas.'
        ),
      ],
    },
    {
      id: 'term-mxalt-atm-offshore',
      portId: 'mxalt',
      areaId: 'area-mxalt-petro',
      name: 'Altamira Terminal Multimodal (ATM), Astilleros Offshore & Fast LNG',
      nameEn: 'Altamira Multimodal Terminal (ATM), Offshore Yards & Fast LNG Hub',
      operator: 'ATM / Dragados Offshore / Bosnor / Eseasa Offshore / New Fortress Energy (Fast LNG)',
      shortDesc:
        'Corredor especializado de fabricación de plataformas marinas (Dragados Offshore, Bosnor, Eseasa), logística multimodal ATM y soporte marítimo al proyecto New Fortress Energy Fast LNG costa afuera de Altamira.',
      shortDescEn:
        'Specialized offshore platform fabrication corridor (Dragados Offshore, Bosnor, Eseasa), ATM multimodal logistics and marine support to New Fortress Energy Fast LNG offshore Altamira.',
      coordinates: "22°28'24\"N · 97°50'48\"W",
      mapX: 54,
      mapY: 50,
      imageUrl: images.recintoSur,
      cargoGroups: ['Carga Proyecto', 'Hidrocarburos y Gas', 'Carga General y Contenedores'],
      storageSummary: {
        coveredSqm: 36000,
        openYardSqm: 420000,
        containerYardSqm: 25000,
        warehousesBreakdown:
          'Patios de fabricación pesada y load-out de jackets/topsides (Dragados Offshore, Bosnor, Eseasa), almacenes industriales ATM y muelles de apoyo offshore.',
        warehousesBreakdownEn:
          'Heavy offshore jacket/topside fabrication & load-out yards (Dragados Offshore, Bosnor, Eseasa) plus ATM industrial warehouses.',
      },
      procedures: [
        'Estudio de ingeniería marina (Marine Warranty Survey — MWS) para operaciones de load-out en barcazas semisumergibles.',
        'Permiso especial de Capitanía y zona de exclusión para maniobras de buques GNL / FSU en estación costa afuera Fast LNG.',
      ],
      restrictionsSummary:
        'Calado interior 9.50–12.00 m en dársena offshore; operaciones de load-out y remolque oceánico estrictamente diurnas con viento <18 kt.',
      audit: {
        updatedAt: '2026-11-29',
        updatedBy: 'ISS Port Intelligence México',
        source: 'ASIPONA Altamira · Clúster Offshore y Fast LNG',
        verificationStatus: 'verified',
      },
      berths: [
        makeBerth(
          'berth-mxalt-dragados-loadout',
          'term-mxalt-atm-offshore',
          'Muelle de Load-Out Offshore (Dragados Offshore / Bosnor / Eseasa)',
          420,
          240,
          48.0,
          11.0,
          10.0,
          ['Plataformas marinas y jackets', 'Módulos topsides heavy-lift', 'Tubería y estructuras offshore'],
          ['Carga Proyecto'],
          ['Grúas sobre orugas 600–1,200 TM', 'Sistemas de arrastre hidráulico (skidding) y SPMT', 'Dársena de barcazas semisumergibles'],
          ['Energía industrial alta tensión', 'Gases industriales y talleres de soldadura', 'Aduana RFE'],
          'Operaciones de load-out hasta 12,000 TM por módulo',
          'Principal complejo mexicano de fabricación y exportación de plataformas petroleras hacia Golfo de México y Mar del Norte.'
        ),
        makeBerth(
          'berth-mxalt-nfe-flng',
          'term-mxalt-atm-offshore',
          'Estación Costa Afuera Fast LNG Altamira (New Fortress Energy — Licuefacción FLNG)',
          320,
          295,
          48.0,
          18.0,
          13.5,
          ['Gas Natural Licuado (GNL exportación)', 'Condensados y suministros offshore'],
          ['Hidrocarburos y Gas'],
          ['Plataforma Jack-Up FLNG (1.4 MTPA)', 'Unidad flotante de almacenamiento FSU Penguin', 'Brazos/mangueras criogénicas STS'],
          ['Gasoducto submarino Sur de Texas–Tuxpan (interconexión)', 'Escolta de remolcadores FiFi y embarcaciones PSV'],
          '8,500 – 10,500 m³/h (transferencia criogénica STS GNL)',
          'Primera instalación de licuefacción y exportación de GNL en México; logística de tripulaciones, víveres y apoyo desde puerto base Altamira.'
        ),
      ],
      concessionaires: [
        makeConc(
          'conc-alt-dragados-bosnor',
          'Dragados Offshore de México & Bosnor / Eseasa — Astilleros de Plataformas',
          'Fabricación de Plataformas Marinas, Jackets, Topsides y Módulos EPC',
          "22°28'28\"N · 97°50'52\"W",
          'Estructuras Costa Afuera, Módulos Petroleros y Carga Proyecto Pesada',
          'Muelles de Load-Out Dársena Sur Altamira (420 m · 10.0 m)',
          'Patios de ensamblaje de >400,000 m², grúas crawler 1,200 TM, muelles reforzados para barcazas pesadas y RFE.',
          'Load-out mediante arrastre hidráulico (skidding) o transportadores modulares SPMT hacia barcazas y buques heavy-lift.',
          '420,000 m² patios EPC + talleres cubiertos de soldadura certificada ASME/AWS',
          ['Plataformas marinas', 'Jackets y pilotes', 'Módulos de proceso offshore', 'Estructuras eólicas marinas'],
          'Líderes continentales en construcción costa afuera con historial de entregas a PEMEX, Golfo de México EE.UU. y Europa.',
          'Requiere aprobación MWS, calado de barcaza y ventana meteorológica de 72 h.',
          ['Coordinar despacho aduanal temporal/definitivo, remolcadores de altura y aviso a Capitanía.'],
          'ASIPONA Altamira · Clúster Offshore',
          'Posiciona a Altamira como el hub #1 de ingeniería y fabricación offshore en América Latina.'
        ),
        makeConc(
          'conc-alt-nfe-fastlng',
          'New Fortress Energy — Fast LNG Altamira (Exportación GNL Costa Afuera)',
          'Licuefacción FLNG 1.4 MTPA + FSU + Base Logística de Apoyo en Altamira',
          "22°29'40\"N · 97°39'10\"W",
          'Gas Natural Licuado (GNL) de Exportación y Logística Offshore PSV',
          'Complejo FLNG Costa Afuera Altamira (18.0 m prof. · 13.5 m calado)',
          'Gasoducto marino Sur de Texas–Tuxpan, unidad FLNG sobre plataformas Jack-Up, FSU y base de suministro en recinto Altamira.',
          'Transferencia Ship-to-Ship (STS) criogénica desde FSU hacia metaneros LNG Carriers con remolcadores FiFi.',
          'Unidad FSU ~160,000 m³ GNL + capacidad licuefacción 1.4 MTPA',
          ['Gas Natural Licuado (GNL exportación)', 'Suministros offshore PSV', 'Cambio de tripulación offshore'],
          'Primer hub exportador de GNL en el litoral mexicano del Golfo de México con destino a Europa, Asia y Caribe.',
          'Estricta zona de exclusión SIGTTO, vetting OCIMF/SIRE y condiciones de oleaje <1.8 m para amarre STS.',
          ['Coordinar despacho de exportación ANAM, prácticos especializados GNL y embarcaciones de apoyo PSV.'],
          'ASIPONA Altamira / New Fortress Energy',
          'Convierte a Altamira en plataforma exportadora global de GNL con alta demanda de agenciamiento especializado ISS.'
        ),
      ],
    },

    // =========================================================================
    // 2. TAMPICO — ADDITIONAL REAL TERMINAL (RÍO PÁNUCO PRIVATE TERMINALS)
    // =========================================================================
    {
      id: 'term-mxtam-privadas-panuco',
      portId: 'mxtam',
      areaId: 'area-mxtam-fiscal',
      name: 'Terminales Privadas Río Pánuco (CEMEX · Granelera · Astilleros Offshore)',
      nameEn: 'Pánuco River Private Terminals (CEMEX · Grain Bulk · Offshore Yards)',
      operator: 'CEMEX Tampico / Granelera del Pánuco / ICA Fluor / Bosnor / Astilleros Pánuco',
      shortDesc:
        'Corredor de terminales privadas ribereñas sobre ambas márgenes del Río Pánuco: terminal cementera CEMEX, muelles privados de granos/aceites y patios fluviales de fabricación offshore y reparaciones navales.',
      shortDescEn:
        'Private riverside terminals along the Pánuco River: CEMEX cement terminal, private grain/vegetable oil docks and offshore fabrication & ship-repair yards.',
      coordinates: "22°13'18\"N · 97°50'42\"W",
      mapX: 46,
      mapY: 56,
      imageUrl: images.recintoSur,
      cargoGroups: ['Granel Mineral', 'Granel Agrícola', 'Carga Proyecto'],
      storageSummary: {
        coveredSqm: 34000,
        openYardSqm: 185000,
        containerYardSqm: 0,
        warehousesBreakdown:
          'Silos cementeros y domos CEMEX (45,000 TM), bodegas privadas de granel agrícola/aceites (24,000 TM) y patios fluviales de fabricación metálica y diques secos.',
        warehousesBreakdownEn:
          'CEMEX cement silos & domes (45,000 MT), private agri-bulk/oil sheds (24,000 MT) and riverside offshore steel yards & drydocks.',
      },
      procedures: [
        'Validación obligatoria de calado fluvial del Río Pánuco y velocidad de corriente ante Capitanía de Puerto Tampico.',
        'Cruce bajo el Puente Tampico restringido estrictamente a gálibo aéreo máximo de 50.0 m (air draft).',
      ],
      restrictionsSummary:
        'Air draft máximo 50.0 m por Puente Tampico; calado fluvial 9.14–10.06 m (30–33 ft) según kilómetro del río y temporada de crecidas.',
      audit: {
        updatedAt: '2026-11-29',
        updatedBy: 'ISS Port Intelligence México',
        source: 'ASIPONA Tampico · Terminales Privadas Margen Pánuco',
        verificationStatus: 'verified',
      },
      berths: [
        makeBerth(
          'berth-mxtam-cemex',
          'term-mxtam-privadas-panuco',
          'Muelle Privado CEMEX Tampico (Cemento y Clinker)',
          185,
          185,
          28.0,
          10.5,
          9.75,
          ['Cemento gris a granel', 'Clinker', 'Yeso y escoria mineral'],
          ['Granel Mineral'],
          ['Cargador neumático cerrado 600 TPH', 'Banda cubierta antipolvo', 'Silos verticales de almacenamiento 45,000 TM'],
          ['Tubería neumática 12"', 'Básculas ferroviarias y carreteras', 'Agua potable'],
          '500 – 650 TM/h (neumático cerrado) · 4,500 TM/día clinker',
          'Terminal estratégica de exportación y cabotaje de cemento/clinker desde plantas de San Luis Potosí y Tamaulipas.',
          50.0
        ),
        makeBerth(
          'berth-mxtam-granelera-astillero',
          'term-mxtam-privadas-panuco',
          'Muelles Privados Granelera del Pánuco & Astilleros / Patios Offshore (ICA Fluor / Bosnor)',
          310,
          195,
          30.0,
          10.2,
          9.45,
          ['Maíz y sorgo', 'Aceites vegetales', 'Estructuras offshore y plataformas', 'Reparaciones navales a flote'],
          ['Granel Agrícola', 'Carga Proyecto'],
          ['Torres neumáticas y almejas 12 m³', 'Grúas sobre orugas 300–600 TM', 'Dique flotante y talleres navales'],
          ['Líneas de aceite 8"', 'Energía de tierra 440V', 'Acceso ferroviario Ferromex'],
          '4,000 – 6,000 TM/día granel · Load-out offshore hasta 4,500 TM',
          'Atiende comercio agroindustrial de la Huasteca y mantenimiento de flota costa afuera del Golfo.',
          50.0
        ),
      ],
      concessionaires: [
        makeConc(
          'conc-tam-cemex',
          'CEMEX México — Terminal Marítima Tampico (Río Pánuco)',
          'Exportación y Cabotaje de Cemento Gris, Clinker y Minerales',
          "22°13'15\"N · 97°50'40\"W",
          'Cemento Gris a Granel, Clinker y Yeso',
          'Muelle Privado CEMEX Tampico (185 m · 9.75 m / 32 ft)',
          'Silos de 45,000 TM, cargador neumático cerrado 600 TPH, colectores de polvo y espuela Ferromex.',
          'Carga/descarga neumática directa libre de polvo hacia buques cementeros especializados.',
          '45,000 TM en silos verticales + patios de clinker',
          ['Cemento gris Portland', 'Clinker', 'Yeso industrial'],
          'Enlace marítimo directo de las plantas cementeras CEMEX de Valles/Tamuin hacia el Golfo y Caribe.',
          'Air draft máx. 50.0 m por Puente Tampico; control estricto de emisiones fugitivas.',
          ['Confirmar compatibilidad de mangueras neumáticas y calado de río 48 h previas.'],
          'ASIPONA Tampico · Terminales Privadas',
          'Reduce tiempos de carga para buques cementeros Handysize del Golfo de México.'
        ),
        makeConc(
          'conc-tam-astilleros-offshore',
          'Astilleros Navales & Patios Offshore Río Pánuco (ICA Fluor · Bosnor · Commsa)',
          'Construcción de Estructuras Marinas, Diques y Reparaciones Navales',
          "22°13'25\"N · 97°50'15\"W",
          'Estructuras Offshore, Reparaciones Navales y Embarcaciones de Apoyo',
          'Muelles Fluviales Offshore / Astilleros Margen Norte y Sur (310 m · 9.45 m)',
          'Diques secos/flotantes, grúas pesadas 300–600 TM, talleres de pailería y energía industrial.',
          'Atraque a flote para reparaciones mayores y load-out sobre barcazas hacia Sonda de Campeche.',
          '185,000 m² patios de fabricación y talleres cubiertos',
          ['Plataformas y ductos offshore', 'Reparación de remolcadores y PSVs', 'Módulos industriales EPC'],
          'Clúster histórico de ingeniería marina y astilleros del Río Pánuco con mano de obra certificada.',
          'Restricción de crecida de río y gálibo de 50 m bajo Puente Tampico.',
          ['Tramitar permiso de trabajos en caliente, certificado libre de gases (Gas Free) y despacho de Capitanía.'],
          'ASIPONA Tampico · Clúster Naval Pánuco',
          'Principal polo de reparación naval y fabricación metálica del Golfo Norte.'
        ),
      ],
    },

    // =========================================================================
    // 3. TUXPAN — ADDITIONAL REAL TERMINALS
    // =========================================================================
    {
      id: 'term-mxtux-tmt-monterra',
      portId: 'mxtux',
      areaId: 'area-mxtux-exterior',
      name: 'Terminales Privadas de Hidrocarburos Tuxpan (TMT Invex · Monterra · TotalEnergies / TPRF)',
      nameEn: 'Tuxpan Private Hydrocarbon Terminals (TMT Invex · Monterra · TotalEnergies / TPRF)',
      operator: 'Terminal Marítima de Tuxpan (TMT / Invex) · Monterra Energy · Olstor / TotalEnergies',
      shortDesc:
        'Clúster privado de recepción, almacenamiento y despacho de combustibles limpios más cercano al Valle de México (295 km por Autopista México–Tuxpan y poliductos Tuxpan–Tula/Azcapotzalco), con más de 4.5 millones de barriles de capacidad instalada.',
      shortDescEn:
        'Mexico’s closest private clean-fuel import & storage hub to Mexico City (295 km via highway & Tuxpan–Tula pipelines), exceeding 4.5 million barrels of storage capacity.',
      coordinates: "20°57'38\"N · 97°18'24\"W",
      mapX: 44,
      mapY: 46,
      imageUrl: images.pajaritos,
      cargoGroups: ['Hidrocarburos y Gas', 'Petroquímica y Líquidos'],
      storageSummary: {
        coveredSqm: 6500,
        openYardSqm: 260000,
        containerYardSqm: 0,
        warehousesBreakdown:
          'Parques privados de tanques verticales API 650 (>4.5 millones de barriles acumulados entre TMT Invex, Monterra Energy y TPRF) con islas de llenado de autotanques y enlaces a poliductos.',
        warehousesBreakdownEn:
          'API 650 vertical tank farms (>4.5 million bbl combined across TMT Invex, Monterra Energy & TPRF) with truck loading racks and pipeline tie-ins.',
      },
      procedures: [
        'Vetting obligatorio OCIMF/SIRE 2.0 aprobado previo a nominación de buque tanque MR1/MR2.',
        'Cumplimiento estricto ISGOTT 6ª Ed., permiso CRE vigente y monitoreo de oleaje en barra de Tuxpan.',
      ],
      restrictionsSummary:
        'Calado máximo en canal exterior/río 12.80–13.70 m (42–45 ft) en terminales de barra y 11.28 m río arriba; cierre temporal por vientos de Norte >25 kt.',
      audit: {
        updatedAt: '2026-11-29',
        updatedBy: 'ISS Port Intelligence México',
        source: 'ASIPONA Tuxpan / CRE · Clúster Hidrocarburos Privados',
        verificationStatus: 'verified',
      },
      berths: [
        makeBerth(
          'berth-mxtux-tmt-invex',
          'term-mxtux-tmt-monterra',
          'Muelle Terminal Marítima de Tuxpan (TMT · Invex / Grupo Carso)',
          260,
          228,
          36.0,
          14.0,
          12.8,
          ['Gasolina Regular y Premium', 'Diésel Ultra Bajo Azufre (UBA)', 'Turbosina Jet A-1', 'Etanol / MTBE'],
          ['Hidrocarburos y Gas'],
          ['3 brazos marinos articulados 12" con PERC/ESD', 'Sistema contraincendio espuma/agua 12,000 GPM', 'Laboratorio QA/QC acreditado'],
          ['Poliductos hacia parque de tanques 2.2M bbl', 'Islas de autotanques 24/7', 'Enlace poliducto Valle de México'],
          '1,800 – 2,600 m³/h por línea de producto limpio',
          'Terminal privada de alta eficiencia para buques tanque MR2 (hasta 50,000 DWT) abasteciendo el Altiplano Central.'
        ),
        makeBerth(
          'berth-mxtux-monterra-tprf',
          'term-mxtux-tmt-monterra',
          'Posiciones Privadas Margen Sur (Monterra Energy / TPRF / Olstor)',
          250,
          215,
          32.3,
          13.5,
          12.2,
          ['Gasolinas de importación', 'Diésel UBA', 'Turbosina Jet A-1', 'Destilados limpios'],
          ['Hidrocarburos y Gas'],
          ['Brazos de descarga 10"–12" con recuperación de vapores', 'Medición másica Coriolis fiscal', 'Red contraincendio automática'],
          ['Tanques API 650 (>2.2M bbl)', 'Despacho en autotanques full doble remolque', 'Interconexión de ductos'],
          '1,400 – 2,200 m³/h según producto',
          'Terminales privadas de acceso abierto CRE orientadas a importadores y comercializadores independientes de combustibles.'
        ),
      ],
      concessionaires: [
        makeConc(
          'conc-tux-tmt-invex',
          'Terminal Marítima de Tuxpan (TMT — Invex / TPF)',
          'Almacenamiento 2.2M bbl · Recepción MR2 y Abasto al Valle de México',
          "20°57'40\"N · 97°18'22\"W",
          'Gasolinas, Diésel UBA, Turbosina Jet A-1 y Componentes Oxigenados',
          'Muelle TMT Margen Sur Tuxpan (260 m · 12.80 m / 42 ft)',
          '3 brazos marinos 12" con ESD, 2.2 millones de barriles en tanques de techo flotante interno y rack de carga automatizado.',
          'Descarga cerrada de buques MR2 a 1,800–2,600 m³/h con medición fiscal certificada.',
          '2,200,000 barriles en tanques API 650 con sistema de recuperación de vapores',
          ['Gasolina Regular', 'Gasolina Premium', 'Diésel UBA', 'Turbosina Jet A-1'],
          'Infraestructura privada de clase mundial a solo 3.5 horas de la Ciudad de México por autopista.',
          'Vetting OCIMF/SIRE 2.0 obligatorio; 2–3 remolcadores azimutales en maniobra.',
          ['Enviar Q88, SIRE y certificados de calidad 72 h previas; auditoría SSSCL ISGOTT al atraque.'],
          'ASIPONA Tuxpan / CRE · TMT',
          'Ofrece menor flete terrestre hacia CDMX, Hidalgo, Puebla y Querétaro que cualquier otro puerto del Golfo.'
        ),
        makeConc(
          'conc-tux-monterra-tprf',
          'Monterra Energy & Terminal de Productos Refinados (TPRF / Olstor Tuxpan)',
          'Acceso Abierto CRE · Almacenamiento y Despacho de Destilados Limpios',
          "20°57'35\"N · 97°18'30\"W",
          'Hidrocarburos Refinados (Gasolinas, Diésel UBA y Jet A-1)',
          'Muelles Margen Sur Tuxpan (250 m · 12.20 m / 40 ft)',
          'Brazos 10"–12", medición Coriolis, islas de despacho automatizadas y tanques con diques de contención.',
          'Descarga cerrada de tanqueros Handysize/MR1-MR2 hacia parques privados de almacenamiento.',
          '>2,200,000 barriles combinados en terminales privadas margen sur',
          ['Gasolinas importadas', 'Diésel UBA', 'Turbosina Jet A-1'],
          'Consolida a Tuxpan como el principal polo privado de importación de combustibles del centro del país.',
          'Sujeto a permisos vigentes CRE/ASEA y ventana meteorológica en barra de Tuxpan.',
          ['Validar pedimentos aduanales ANAM y permisos CRE previo al inicio de bombeo.'],
          'ASIPONA Tuxpan / CRE',
          'Atiende marcas comerciales privadas de estaciones de servicio en el Valle de México y Bajío.'
        ),
      ],
    },

    // =========================================================================
    // 4. VERACRUZ — ADDITIONAL REAL TERMINALS (BAHÍA SUR + ASTILLERO + FLUIDOS)
    // =========================================================================
    {
      id: 'term-mxver-automotriz-tce',
      portId: 'mxver',
      areaId: 'area-mxver-bahia-sur',
      name: 'Terminales Automotrices Ro-Ro Bahía Sur (SSA México · CICE) & TCE',
      nameEn: 'Veracruz South Bay Automotive Ro-Ro Terminals (SSA · CICE) & TCE',
      operator: 'SSA México (TEA Veracruz) · Grupo CICE · Terminales de Cargas Especializadas (TCE)',
      shortDesc:
        'Mayor hub automotriz marítimo de México y Latinoamérica (>850,000 vehículos/año): integra las posiciones Ro-Ro especializadas de SSA México y CICE en Muelles 4N, 4S y 5 junto con la Terminal de Cargas Especializadas (TCE).',
      shortDescEn:
        'Mexico and Latin America’s largest maritime automotive hub (>850,000 vehicles/year), combining SSA México and CICE Ro-Ro berths at Piers 4N, 4S and 5 with TCE Specialized Cargo Terminal.',
      coordinates: "19°12'26\"N · 96°08'02\"W",
      mapX: 50,
      mapY: 54,
      imageUrl: images.hero,
      cargoGroups: ['Carga General y Contenedores', 'Carga Proyecto'],
      storageSummary: {
        coveredSqm: 22000,
        openYardSqm: 410000,
        containerYardSqm: 35000,
        warehousesBreakdown:
          'Patios automotrices pavimentados de SSA México y CICE con capacidad estática >28,000 vehículos simultáneos, edificios de estacionamiento multinivel, talleres PDI/accesorios y espuelas ferroviarias bi-nivel Ferrosur/CPKC.',
        warehousesBreakdownEn:
          'SSA México & CICE paved auto compounds (>28,000 static vehicle slots), multi-level auto decks, PDI workshops and dual Ferrosur/CPKC bi-level rail tracks.',
      },
      procedures: [
        'Asignación prioritaria de ventana PCC/PCTC en Comité de Operaciones ASIPONA Veracruz.',
        'Inspección fitosanitaria SENASICA (control de caracol/plagas en vehículos de importación) y auditoría PDI cero daños.',
      ],
      restrictionsSummary:
        'Calado operativo 10.67–11.28 m (35–37 ft) en Muelles 4 y 5 Bahía Sur; suspensión de rampas con vientos de Norte >30 kt.',
      audit: {
        updatedAt: '2026-11-29',
        updatedBy: 'ISS Port Intelligence México',
        source: 'ASIPONA Veracruz · Hub Automotriz Bahía Sur',
        verificationStatus: 'verified',
      },
      berths: [
        makeBerth(
          'berth-mxver-auto-4n-4s',
          'term-mxver-automotriz-tce',
          'Muelles 4 Norte y 4 Sur (SSA México Automotriz Ro-Ro)',
          480,
          230,
          32.3,
          12.0,
          11.28,
          ['Automóviles terminados OEM (VW, Audi, Nissan, GM, Ford, BMW)', 'SUVs y vehículos eléctricos (EV)', 'Maquinaria High & Heavy'],
          ['Carga General y Contenedores', 'Carga Proyecto'],
          ['Áreas de despliegue para rampas de popa/costado PCC/PCTC', 'Sistema de escaneo RFID/VIN en tiempo real', 'Talleres PDI y lavado'],
          ['Espuelas ferroviarias bi-nivel Ferrosur / CPKC', 'Carriles de madrinas 24/7', 'Agua potable y seguridad PBIP'],
          '240 – 320 vehículos/h (cuadrillas múltiples OEM)',
          'Líder nacional en exportación de vehículos terminados hacia Europa, Costa Este EE.UU. y Sudamérica.'
        ),
        makeBerth(
          'berth-mxver-auto-5-tce',
          'term-mxver-automotriz-tce',
          'Muelle 5 y Posición TCE (CICE Automotriz & Cargas Especializadas)',
          340,
          215,
          32.3,
          11.5,
          10.67,
          ['Vehículos terminados Ro-Ro', 'Maquinaria pesada sobre MAFI', 'Acero automotriz y carga proyecto'],
          ['Carga General y Contenedores', 'Carga Proyecto'],
          ['Grúas móviles portuarias 100 TM', 'Patios pavimentados cercados de alta seguridad', 'Tractores Ro-Ro / Tugmasters'],
          ['Acceso ferroviario directo', 'Básculas electrónicas', 'Aduana Marítima Veracruz'],
          '180 – 250 vehículos/h · 3,200 TM/día carga proyecto/acero',
          'Atiende tráfico automotriz de importación/exportación y maquinaria sobredimensionada para plantas OEM de Puebla, Tlaxcala y Bajío.'
        ),
      ],
      concessionaires: [
        makeConc(
          'conc-ver-ssa-autos',
          'SSA México — Terminal Especializada de Automóviles (TEA Veracruz)',
          'Patios Automotrices Multinivel, PDI OEM y Enlace Bi-Nivel Ferrosur/CPKC',
          "19°12'28\"N · 96°08'00\"W",
          'Automóviles Terminados, Vehículos Eléctricos (EV) y Maquinaria High & Heavy',
          'Muelles 4 Norte, 4 Sur y Posiciones Ro-Ro Bahía Sur (11.28 m)',
          'Patios pavimentados cercados, edificio multipiso automotriz, estación de lavado/PDI y espuelas bi-nivel.',
          'Operación conducida Ro-Ro con cuadrillas especializadas OEM y trazabilidad VIN 100% digital.',
          'Capacidad dinámica >20,000 unidades simultáneas en recinto fiscal',
          ['Automóviles OEM (VW, Audi, BMW, GM, Ford, Nissan)', 'Vehículos eléctricos EV', 'Carga rodada High & Heavy'],
          'Principal puerta automotriz de México por volumen histórico en el litoral del Golfo.',
          'Estricto protocolo térmico para baterías de EV y cero daños estéticos (Damage-Free KPI).',
          ['Transmitir archivo EDI de VINs 72 h previas y coordinar inspección SENASICA en importaciones.'],
          'ASIPONA Veracruz · SSA México TEA',
          'Conecta directamente las armadoras de Puebla, Estado de México, Guanajuato y San Luis Potosí con el Atlántico.'
        ),
        makeConc(
          'conc-ver-tce-especializadas',
          'Terminales de Cargas Especializadas (TCE) & CICE Ro-Ro Veracruz',
          'Carga Proyecto, Maquinaria Pesada, Acero Automotriz y Vehículos',
          "19°12'22\"N · 96°08'06\"W",
          'Maquinaria Pesada, Acero, Carga Proyecto y Automóviles',
          'Muelle 5 y Posiciones Sur Bahía Sur (10.67 m)',
          'Patios pesados reforzados, bodegas fiscales cubiertas, grúas móviles y enlace ferroviario.',
          'Operación mixta Ro-Ro sobre plataformas MAFI e izajes pesados con grúas móviles/de buque.',
          'Bodegas cubiertas 22,000 m² + patios especializados 110,000 m²',
          ['Maquinaria pesada', 'Acero en bobinas y planchón', 'Vehículos comerciales', 'Carga proyecto industrial'],
          'Ofrece flexibilidad multimodal para cadenas de suministro industriales del centro de México.',
          'Verificar peso por eje en plataformas MAFI y dimensiones OOG con Aduana Veracruz.',
          ['Aprobar plan de izaje y programación de escoltas para carga sobredimensionada.'],
          'ASIPONA Veracruz · TCE / CICE',
          'Complementa las terminales puras de contenedores y autos con soluciones de carga proyecto y acero.'
        ),
      ],
    },
    {
      id: 'term-mxver-vopak-pemex',
      portId: 'mxver',
      areaId: 'area-mxver-bahia-sur',
      name: 'Terminales de Fluidos Bahía Sur (Vopak Veracruz · PEMEX Logística · Oleosur)',
      nameEn: 'Veracruz South Bay Liquid Terminals (Vopak · PEMEX Logística · Oils)',
      operator: 'Vopak México Veracruz · PEMEX Logística (TMAR Veracruz) · Terminales de Aceites y Melaza',
      shortDesc:
        'Complejo de graneles líquidos en Bahía Sur (Muelle 8 / Muelle de Hidrocarburos): recepción de químicos industriales, aceites vegetales, sebo, melaza y destilados limpios PEMEX con parques de tanques dedicados y despacho ferroviario/autotanques.',
      shortDescEn:
        'South Bay liquid bulk complex (Pier 8 & Hydrocarbon Jetty): handles industrial chemicals, vegetable oils, tallow, molasses and PEMEX refined fuels with dedicated tank farms and rail/truck loading.',
      coordinates: "19°12'08\"N · 96°07'48\"W",
      mapX: 54,
      mapY: 60,
      imageUrl: images.pajaritos,
      cargoGroups: ['Petroquímica y Líquidos', 'Hidrocarburos y Gas'],
      storageSummary: {
        coveredSqm: 4200,
        openYardSqm: 98000,
        containerYardSqm: 0,
        warehousesBreakdown:
          'Parque de tanques Vopak Veracruz (>104,000 m³ en acero inoxidable, recubierto y al carbón con calentamiento), parque TAD/TMAR PEMEX Veracruz y tanques de aceites vegetales y melaza.',
        warehousesBreakdownEn:
          'Vopak Veracruz tank farm (>104,000 m³ stainless, coated & mild steel heated tanks), PEMEX Veracruz tankage and vegetable oil/molasses storage.',
      },
      procedures: [
        'Cumplimiento estricto ISGOTT / CDI-T / SIRE 2.0 y prueba de hermeticidad de mangueras previa al bombeo.',
        'Muestra inicial (first-foot) liberada por laboratorio independiente antes de abrir válvulas a flujo pleno.',
      ],
      restrictionsSummary:
        'Calado operativo 11.28–11.58 m (37–38 ft) en Muelle 8 y Muelle PEMEX; prohibido bunkering simultáneo con productos inflamables Clase 3.',
      audit: {
        updatedAt: '2026-11-29',
        updatedBy: 'ISS Port Intelligence México',
        source: 'ASIPONA Veracruz · Vopak México & PEMEX Logística',
        verificationStatus: 'verified',
      },
      berths: [
        makeBerth(
          'berth-mxver-vopak-m8',
          'term-mxver-vopak-pemex',
          'Muelle 8 Especializado de Fluidos (Vopak Veracruz / Aceites / Melaza)',
          240,
          210,
          32.3,
          12.2,
          11.58,
          ['Químicos industriales y solventes', 'Aceites vegetales (palma, soya, canola)', 'Sebo industrial', 'Melaza de caña'],
          ['Petroquímica y Líquidos'],
          ['Manifolds dedicados acero inoxidable 316L y carbón 6"–10"', 'Calderas de vapor y trazado térmico', 'Sistema de nitrógeno (N₂) y retorno de vapores'],
          ['Parque de tanques Vopak 104,000 m³', 'Cargadero de carrotanques Ferrosur/CPKC', 'Islas de pipas con báscula certificada'],
          '350 – 850 m³/h según viscosidad y línea dedicada',
          'Terminal líder del Golfo Centro para quimiqueros Parcel Tankers con estándar internacional CDI-T e ISO 14001.'
        ),
        makeBerth(
          'berth-mxver-pemex-hidro',
          'term-mxver-vopak-pemex',
          'Muelle de Hidrocarburos PEMEX Logística Veracruz',
          230,
          200,
          32.3,
          12.0,
          11.28,
          ['Gasolina Regular/Premium', 'Diésel UBA', 'Turbosina Jet A-1', 'Combustóleo'],
          ['Hidrocarburos y Gas'],
          ['Brazos marinos articulados 8"–12" con ESD', 'Red contraincendio espuma/agua', 'Barreras oleofílicas'],
          ['Poliducto hacia TAD Veracruz / Tierra Blanca / Puebla', 'Medición fiscal automatizada'],
          '900 – 1,600 m³/h en destilados limpios',
          'Suministra combustibles limpios al corredor Veracruz–Xalapa–Orizaba–Puebla.'
        ),
      ],
      concessionaires: [
        makeConc(
          'conc-ver-vopak-full',
          'Vopak México — Terminal Veracruz (Químicos, Aceites y Derivados)',
          '104,000+ m³ · Estándar CDI-T / ISGOTT · Carrotanques y Autotanques',
          "19°12'10\"N · 96°07'46\"W",
          'Químicos Especializados, Solventes, Aceites Vegetales, Sebo y Oleochemicals',
          'Muelle 8 Bahía Sur Veracruz (240 m · 11.58 m / 38 ft)',
          'Líneas dedicadas en acero inoxidable/carbón, calentamiento controlado, colchón de N₂ y espuela ferroviaria.',
          'Descarga/carga multi-grado simultánea para buques quimiqueros Parcel Tankers.',
          '>104,000 m³ en tanques verticales de 500 a 5,000 m³',
          ['Químicos y solventes industriales', 'Aceite de palma y soya', 'Sebo y ácidos grasos', 'Alcoholes y glicoles'],
          'Referente nacional en manejo seguro de graneles líquidos con acceso directo al Altiplano Central.',
          'Inspección CDI-T/ISGOTT, muestra inicial obligatoria y purga de líneas con nitrógeno.',
          ['Enviar especificaciones SDS/temperatura y plan de manifolds 72 h previas.'],
          'ASIPONA Veracruz / Vopak México',
          'Maximiza flexibilidad para lotes parciales químicos y alimenticios hacia CDMX, Puebla y Bajío.'
        ),
        makeConc(
          'conc-ver-pemex-tmar',
          'PEMEX Logística — Terminal Marítima Veracruz',
          'Recepción de Combustibles Limpios y Poliducto Veracruz–Puebla–México',
          "19°12'04\"N · 96°07'52\"W",
          'Gasolinas, Diésel UBA, Turbosina y Combustóleo',
          'Muelle de Hidrocarburos Bahía Sur (230 m · 11.28 m / 37 ft)',
          'Brazos articulados 8"–12", enlace a TAD Veracruz y estación de bombeo de poliducto.',
          'Descarga cerrada de buques tanque MR1/MR2 bajo protocolo PEMEX / ISGOTT.',
          'Tanques de almacenamiento TAD Veracruz y enlace a red nacional de poliductos',
          ['Gasolina Magna/Premium', 'Diésel UBA', 'Turbosina Jet A-1', 'Combustóleo'],
          'Infraestructura estratégica de abastecimiento energético del estado de Veracruz y oriente de México.',
          'Vetting OCIMF/SIRE obligatorio y condiciones de viento <25 kt.',
          ['Confirmar Q88, SIRE vigente y análisis de calidad de laboratorio previo a descarga.'],
          'PEMEX Logística / ASIPONA Veracruz',
          'Garantiza continuidad energética del corredor centro-oriente con operación 24/7.'
        ),
      ],
    },
    {
      id: 'term-mxver-graneles-cementos-sur',
      portId: 'mxver',
      areaId: 'area-mxver-bahia-sur',
      name: 'Terminales Graneleras, Silos y Cementeras Bahía Sur (TMV · ALMER · Holcim · CEMEX)',
      nameEn: 'Veracruz South Bay Grain Silos & Cement Terminals (TMV · ALMER · Holcim · CEMEX)',
      operator: 'Terminal Marítima Veracruz (TMV / Gramosa) · ALMER · Grupo Trimex · Holcim Apasco · CEMEX',
      shortDesc:
        'Principal complejo mexicano de importación de granos (maíz, trigo, soya, canola, malta) y exportación/cabotaje de cemento/clinker en Bahía Sur, equipado con torres neumáticas, bandas mecanizadas a silos (>250,000 TM) y trenes unitarios.',
      shortDescEn:
        'Mexico’s largest South Bay grain import & cement export hub (corn, wheat, soy, canola, malt, cement/clinker) featuring pneumatic unloaders, >250,000 MT silos and unit-train loading.',
      coordinates: "19°12'18\"N · 96°08'14\"W",
      mapX: 46,
      mapY: 58,
      imageUrl: images.recintoSur,
      cargoGroups: ['Granel Agrícola', 'Granel Mineral'],
      storageSummary: {
        coveredSqm: 62000,
        openYardSqm: 95000,
        containerYardSqm: 0,
        warehousesBreakdown:
          'Silos verticales mecanizados TMV/ALMER/Trimex (>250,000 TM de granos), silos y domos cementeros Holcim Apasco y CEMEX (>65,000 TM) y espuelas de tren unitario Ferrosur/CPKC.',
        warehousesBreakdownEn:
          'TMV/ALMER/Trimex mechanized grain silos (>250,000 MT), Holcim Apasco & CEMEX cement domes (>65,000 MT) and Ferrosur/CPKC unit-train sidings.',
      },
      procedures: [
        'Dictamen fitosanitario SENASICA/OISA obligatorio y verificación de limpieza de bodegas con luz de día.',
        'Cierre inmediato de escotillas ante lluvia o viento de Norte; Draft Survey inicial y final oficial.',
      ],
      restrictionsSummary:
        'Calado máximo 10.97–11.58 m (36–38 ft) en Muelles 6, 7 y Cementos; estricto control de polvos fugitivos SEMARNAT.',
      audit: {
        updatedAt: '2026-11-29',
        updatedBy: 'ISS Port Intelligence México',
        source: 'ASIPONA Veracruz · Terminales Graneleras y Cementeras',
        verificationStatus: 'verified',
      },
      berths: [
        makeBerth(
          'berth-mxver-granel-m6-m7',
          'term-mxver-graneles-cementos-sur',
          'Muelles 6 y 7 Granel Agrícola (TMV · ALMER · Trimex)',
          440,
          225,
          32.3,
          12.2,
          11.58,
          ['Maíz amarillo y blanco', 'Trigo panificable', 'Frijol soya y canola', 'Cebada maltera y DDGS'],
          ['Granel Agrícola'],
          ['Torres neumáticas succionadoras 600–800 TPH', 'Bandas transportadoras cubiertas a silos', 'Almejas hidráulicas 14 m³ y tolvas antipolvo'],
          ['Silos mecanizados >250,000 TM', 'Cargadero rápido de tren unitario 100 tolvas (Ferrosur/CPKC)', 'Básculas electrónicas certificadas'],
          '9,000 – 14,000 TM/día (succionadoras + almejas simultáneas)',
          'Mayor volumen de descarga de granos importados del Golfo de México con evacuación directa a molinos del Centro.'
        ),
        makeBerth(
          'berth-mxver-cementos-holcim-cemex',
          'term-mxver-graneles-cementos-sur',
          'Muelle de Cementos (277 m · Holcim Apasco & CEMEX Veracruz)',
          277,
          205,
          32.3,
          11.8,
          10.97,
          ['Cemento gris Portland', 'Clinker a granel', 'Yeso y puzolana'],
          ['Granel Mineral'],
          ['Cargadores/descargadores neumáticos cerrados 600 TPH', 'Colectores de polvo de mangas', 'Bandas selladas a silos'],
          ['Silos cementeros Holcim / CEMEX (>65,000 TM)', 'Despacho ferroviario y autotanques presurizados'],
          '500 – 700 TM/h neumático · 6,000 TM/día clinker',
          'Operación limpia libre de emisiones fugitivas conectada a las plantas cementeras de Orizaba y centro del país.'
        ),
      ],
      concessionaires: [
        makeConc(
          'conc-ver-tmv-almer-trimex',
          'Terminal Marítima Veracruz (TMV) · ALMER · Grupo Trimex (Silos Graneleros)',
          'Descarga Mecanizada de Granos · >250,000 TM Silos · Trenes Unitarios',
          "19°12'20\"N · 96°08'16\"W",
          'Granel Agrícola (Maíz, Trigo, Soya, Canola, Sorgo y Cebada Maltera)',
          'Muelles 6 y 7 Bahía Sur Veracruz (440 m · 11.58 m / 38 ft)',
          'Torres neumáticas, bandas cubiertas a silos verticales y cargadero de ferrocarril doble operador (Ferrosur/CPKC).',
          'Descarga continua 24/7 con succionadoras y almejas hacia silos fiscalizados o carga directa a tolva ferroviaria.',
          '>250,000 TM en silos verticales y bodegas planas mecanizadas',
          ['Maíz amarillo', 'Trigo', 'Frijol soya', 'Canola y DDGS', 'Cebada maltera'],
          'Columna vertebral del abasto de granos importados hacia CDMX, Estado de México, Puebla, Hidalgo y Bajío.',
          'Cero tolerancia SENASICA a plagas cuarentenarias; cierre inmediato ante lluvia.',
          ['Gestionar HRFI/VUCEM SENASICA 48 h antes, Draft Survey inicial/final y fumigación cuarentenaria si aplica.'],
          'ASIPONA Veracruz · TMV / ALMER / Trimex',
          'Lidera en rapidez de descarga granelera (hasta 14,000 TM/día) minimizando demoras de buques Panamax/Supramax.'
        ),
        makeConc(
          'conc-ver-holcim-cemex',
          'Holcim Apasco & CEMEX México — Terminales Cementeras Veracruz',
          'Muelle Cementos 277 m · Silos Presurizados y Exportación/Importación Clinker',
          "19°12'14\"N · 96°08'10\"W",
          'Cemento Gris a Granel, Clinker y Agregados Cementantes',
          'Muelle de Cementos Bahía Sur (277 m · 10.97 m / 36 ft)',
          'Tubería neumática sellada 12", filtros de polvo y silos dedicados con carga a tolvas ferroviarias/pipas.',
          'Trasiego neumático cerrado o almejas ecológicas con tolvas de supresión de polvo.',
          '>65,000 TM en silos verticales y bodegas cubiertas',
          ['Cemento gris a granel', 'Clinker', 'Yeso mineral'],
          'Permite equilibrar excedentes de exportación y suministros de clinker en el litoral del Golfo.',
          'Estricto cumplimiento ambiental SEMARNAT cero nube de polvo.',
          ['Verificar presión de descarga neumática del buque y limpieza de muelle al zarpe.'],
          'ASIPONA Veracruz · Holcim / CEMEX',
          'Solución directa para cementeros especializados con alta confiabilidad de turno.'
        ),
      ],
    },
    {
      id: 'term-mxver-tng-astillero',
      portId: 'mxver',
      areaId: 'area-mxver-bahia-sur',
      name: 'Hutchison Ports TNG (Talleres Navales del Golfo — Astillero & Diques Secos)',
      nameEn: 'Hutchison Ports TNG (Talleres Navales del Golfo — Shipyard & Drydocks)',
      operator: 'Hutchison Ports TNG (Talleres Navales del Golfo, S.A. de C.V.)',
      shortDesc:
        'Astillero comercial e industrial más grande de México (Isla de San Juan de Ulúa): 2 diques secos Panamax (hasta 271 m × 36 m), 1,250 m de muelles de reparación a flote, construcción de embarcaciones y plataformas offshore.',
      shortDescEn:
        'Mexico’s largest commercial & offshore shipyard (San Juan de Ulúa Island): 2 Panamax drydocks (up to 271 m × 36 m), 1,250 m afloat repair berths, shipbuilding and offshore fabrication.',
      coordinates: "19°12'38\"N · 96°07'45\"W",
      mapX: 56,
      mapY: 48,
      imageUrl: images.channel,
      cargoGroups: ['Carga Proyecto', 'Carga General y Contenedores'],
      storageSummary: {
        coveredSqm: 45000,
        openYardSqm: 280000,
        containerYardSqm: 0,
        warehousesBreakdown:
          '2 Diques Secos (Dique 1: 157 m × 23 m; Dique 2: 271 m × 36 m hasta 80,000 DWT), naves de pailería, talleres mecánicos, chorro abrasivo y 1,250 m de muelles de alistamiento.',
        warehousesBreakdownEn:
          '2 Drydocks (Dock 1: 157 m × 23 m; Dock 2: 271 m × 36 m up to 80,000 DWT), steel fabrication halls, mechanical shops and 1,250 m outfitting piers.',
      },
      procedures: [
        'Certificado Gas Free expedido por químico certificado obligatorio antes de entrar a dique seco o iniciar trabajos en caliente.',
        'Plan de varada (Docking Plan), calados de ingreso y despacho aduanal temporal para refacciones de buque (Ship Spares in Transit).',
      ],
      restrictionsSummary:
        'Calado máximo en picaderos de Dique 2: 8.50 m; LOA máxima en Dique 2: 268 m; manga máxima 35.0 m.',
      audit: {
        updatedAt: '2026-11-29',
        updatedBy: 'ISS Port Intelligence México',
        source: 'Hutchison Ports TNG / ASIPONA Veracruz',
        verificationStatus: 'verified',
      },
      berths: [
        makeBerth(
          'berth-mxver-tng-dique2',
          'term-mxver-tng-astillero',
          'Dique Seco No. 2 (Panamax 271 m × 36 m) & Dique No. 1 (157 m)',
          271,
          268,
          35.0,
          9.5,
          8.5,
          ['Varada y carenado de buques Panamax', 'Reparación de casco, hélice y timón', 'Instalación de scrubbers y BWTS'],
          ['Carga Proyecto'],
          ['Grúas de dique sobre rieles 40–100 TM', 'Equipos de hidro-blasting UHP y pintura marina', 'Talleres de ejes, válvulas y acero'],
          ['Energía de tierra 440V / 60 Hz', 'Aire comprimido, agua dulce y contra incendio', 'Retiro certificado residuos MARPOL'],
          'Varadas programadas 7 – 25 días (operación 24/7)',
          'Único dique seco Panamax de gran escala en el Golfo de México mexicano para petroleros, graneleros y portacontenedores.'
        ),
        makeBerth(
          'berth-mxver-tng-alistamiento',
          'term-mxver-tng-astillero',
          'Muelles de Reparación a Flote y Alistamiento TNG (1,250 m)',
          600,
          250,
          34.0,
          10.5,
          9.5,
          ['Reparaciones a flote', 'Mantenimiento de plataformas Jack-Up y PSVs', 'Fabricación de estructuras offshore'],
          ['Carga Proyecto', 'Carga General y Contenedores'],
          ['Grúas pórtico y móviles hasta 150 TM', 'Talleres de electricidad y automatización naval'],
          ['Energía de tierra, agua potable, oxígeno/acetileno', 'Almacén fiscal de refacciones navales'],
          'Servicio continuo 24/7 con 3 turnos de astillero',
          'Atiende reparaciones de emergencia, alistamiento offshore PEMEX y cambios de clase IACS (ABS, LR, DNV, BV).'
        ),
      ],
      concessionaires: [
        makeConc(
          'conc-ver-tng-drydocks',
          'Hutchison Ports TNG — Diques Secos y Reparación Naval',
          '2 Diques Secos (hasta 80,000 DWT) · Certificación ISO 9001/14001/45001',
          "19°12'40\"N · 96°07'44\"W",
          'Reparación Naval en Dique Seco, Conversiones y Fabricación Offshore',
          'Diques Secos 1 y 2 + Muelles de Alistamiento San Juan de Ulúa (1,250 m)',
          'Grúas de astillero 100 TM, talleres CNC, chorro abrasivo ambiental y almacén aduanal para refacciones en tránsito.',
          'Varada controlada en dique seco y reparaciones a flote certificadas por sociedades clasificadoras IACS.',
          '45,000 m² talleres cubiertos + 280,000 m² patios navales',
          ['Reparación de casco y acero', 'Mantenimiento de propulsión', 'Instalación BWTS/Scrubbers', 'Mantenimiento flota offshore'],
          'Astillero insignia de México con ubicación privilegiada en el Golfo de México.',
          'Requiere certificado Gas Free y plan de picaderos aprobado 15 días antes.',
          ['Gestionar importación temporal de repuestos marinos y visas de técnicos extranjeros vía ISS.'],
          'Hutchison Ports TNG / ASIPONA Veracruz',
          'Genera alta demanda de servicios Husbandry de ISS (cambios de tripulación, técnicos, refacciones y lanchaje).'
        ),
        makeConc(
          'conc-ver-tng-offshore-afloat',
          'Hutchison Ports TNG — División Reparación a Flote, Alistamiento Offshore y Almacén Fiscal',
          'Muelles de Alistamiento San Juan de Ulúa (1,250 m) · Servicios 24/7 IACS',
          "19°12'44\"N · 96°07'38\"W",
          'Reparaciones a Flote, Conversión de Plataformas/OSV, Cambio de Clase y Refacciones en Tránsito',
          'Muelles de Alistamiento San Juan de Ulúa (1,250 m · -9.0 m)',
          'Grúas móviles sobre muelle hasta 100 TM, energía 440V/60Hz, gases industriales y recinto fiscalizado para importación temporal de repuestos.',
          'Trabajos mecánicos, eléctricos, acero naval, soldadura certificada AWS/ASME y pruebas de mar sin entrar a dique.',
          '1,250 m de muelle de alistamiento + almacén aduanal de refacciones marítimas',
          ['Reparaciones de emergencia a flote', 'Mantenimiento de flota offshore PEMEX', 'Instalación de equipos electrónicos/BWTS', 'Almacenaje fiscal de refacciones navales'],
          'Operación continua 24/7 con talleres de máquinas herramientas, balanceo de hélices y soporte a técnicos internacionales.',
          'Permisos de trabajo en caliente (Hot Work) diarios de Capitanía y cumplimiento PBIP Nivel 1.',
          ['Coordinar avisos de arribo con ISS, importación temporal de refacciones y pases de técnicos extranjeros.'],
          'Hutchison Ports TNG / ASIPONA Veracruz 2026',
          'Respaldo inmediato de reparaciones a flote para los más de 2,000 buques anuales que recalan en Veracruz.'
        ),
      ],
    },

    // =========================================================================
    // 5. DOS BOCAS — ADDITIONAL REAL TERMINAL (REFINERÍA OLMECA & TMDB)
    // =========================================================================
    {
      id: 'term-mxdob-refineria-monoboyas',
      portId: 'mxdob',
      areaId: 'area-mxdob-offshore',
      name: 'Integración Portuaria Refinería Olmeca & TMDB (3 Monoboyas de Crudo)',
      nameEn: 'Olmeca Refinery Marine Integration & TMDB (3 Offshore Crude SPMs)',
      operator: 'PEMEX Transformación Industrial (Refinería Olmeca) · PEMEX Logística (TMDB)',
      shortDesc:
        'Complejo energético de aguas profundas y exportación de crudo Maya/Olmeca: 3 Monoboyas Offshore (-21 a -24 m) para buques Suezmax/VLCC + enlace marítimo de despacho de refinados de la Refinería Olmeca (340 kbpd).',
      shortDescEn:
        'Deep-water Maya/Olmeca crude export complex with 3 Offshore SPMs (-21 to -24 m) for Suezmax/VLCC tankers plus marine product integration for the 340 kbpd Olmeca Refinery.',
      coordinates: "18°37'10\"N · 93°09'45\"W",
      mapX: 58,
      mapY: 38,
      imageUrl: images.pajaritos,
      cargoGroups: ['Hidrocarburos y Gas', 'Petroquímica y Líquidos'],
      storageSummary: {
        coveredSqm: 8500,
        openYardSqm: 380000,
        containerYardSqm: 0,
        warehousesBreakdown:
          'Parques de almacenamiento de crudo TMDB (>10 millones de barriles) + parque de productos refinados Refinería Olmeca conectados mediante oleoductos submarinos a las 3 Monoboyas Offshore.',
        warehousesBreakdownEn:
          'TMDB crude tank farm (>10 million bbl) + Olmeca Refinery finished-fuel tanks linked via subsea pipelines to the 3 Offshore SPM buoys.',
      },
      procedures: [
        'Vetting obligatorio OCIMF/SIRE 2.0 y compatibilidad de aparejo de amarre de proa (chain stopper 200+ MT).',
        'Abordaje de Mooring Master PEMEX, remolcador de cola continuo y suspensión por oleaje >2.2 m o Norte >28 kt.',
      ],
      restrictionsSummary:
        'Profundidad en Monoboyas 21.0–24.0 m (calado máx. 18.0–21.0 m); zona de exclusión marítima de 1.5 MN alrededor de cada SPM.',
      audit: {
        updatedAt: '2026-11-29',
        updatedBy: 'ISS Port Intelligence México',
        source: 'PEMEX Logística TMDB / ASIPONA Dos Bocas',
        verificationStatus: 'verified',
      },
      berths: [
        makeBerth(
          'berth-mxdob-spm-1-3',
          'term-mxdob-refineria-monoboyas',
          'Monoboyas Offshore TMDB 1, 2 y 3 (Exportación Crudo VLCC / Suezmax)',
          340,
          335,
          60.0,
          24.0,
          20.5,
          ['Crudo Maya (exportación)', 'Crudo Olmeca / Istmo', 'Destilados pesados'],
          ['Hidrocarburos y Gas'],
          ['3 Boyas CALM OCIMF con mangueras flotantes doble carcasa 20"', 'Colectores submarinos PLEM', 'Remolcadores de retención y lanchas de amarre'],
          ['Oleoductos submarinos 36"–42" desde TMDB (12 MN costa afuera)', 'Medición fiscal ultrasónica en tierra'],
          '5,000 – 8,500 m³/h (hasta 55,000 bbl/h)',
          'Principal puerta de exportación de crudo pesado Maya y ligero Olmeca de Tabasco hacia EE.UU., Europa y Asia.'
        ),
        makeBerth(
          'berth-mxdob-olmeca-cabotaje',
          'term-mxdob-refineria-monoboyas',
          'Terminal de Despacho Marítimo Refinería Olmeca (Refinados y Azufre)',
          260,
          210,
          32.3,
          12.0,
          10.8,
          ['Gasolina Ultra Bajo Azufre', 'Diésel UBA', 'Coque de petróleo y azufre líquido/sólido'],
          ['Hidrocarburos y Gas', 'Granel Mineral'],
          ['Brazos marinos de despacho 10"–12"', 'Sistema contraincendio automatizado', 'Infraestructura de manejo de coque/azufre'],
          ['Poliductos directos desde Refinería Olmeca', 'Enlace marítimo hacia Progreso, Tuxpan y Veracruz'],
          '1,200 – 2,200 m³/h (productos refinados)',
          'Evacúa combustibles limpios y subproductos de la nueva Refinería Olmeca por cabotaje marítimo del Golfo.'
        ),
      ],
      concessionaires: [
        makeConc(
          'conc-dob-tmdb-spms',
          'PEMEX Logística — TMDB Monoboyas Offshore 1, 2 y 3 (Crudo)',
          '12 MN Costa Afuera · Carga VLCC / Suezmax hasta 8,500 m³/h',
          "18°37'15\"N · 93°09'40\"W",
          'Crudo de Exportación Maya / Olmeca / Istmo',
          'Monoboyas Offshore TMDB 1, 2 y 3 (-24.0 m · calado 20.5 m)',
          'Boyas SPM OCIMF, 2 líneas flotantes 20", PLEM submarino y parque de 10M bbl en tierra.',
          'Carga a flote amarrado por proa con Mooring Master PEMEX y escolta continua de remolcador.',
          '>10,000,000 barriles en Terminal Marítima Dos Bocas (tierra)',
          ['Crudo Maya', 'Crudo Olmeca', 'Crudo Istmo'],
          'Activo petrolero crítico de exportación del Golfo Sur con capacidad para buques VLCC de 300,000 DWT.',
          'Cierre por Frentes Fríos (Nortes) con oleaje >2.2 m; estricto vetting PMI/OCIMF.',
          ['Enviar Q88, SIRE y certificado de grúa de mangueras >=15 TM SWL 72 h previas.'],
          'PEMEX Logística / PMI · TMDB Dos Bocas',
          'Atrae la mayor concentración de petroleros Suezmax/VLCC de exportación en México.'
        ),
        makeConc(
          'conc-dob-refineria-olmeca',
          'Refinería Olmeca (PEMEX TRI) — Enlace Marítimo y Subproductos',
          'Despacho de Gasolinas UBA, Diésel, Coque y Azufre por Cabotaje',
          "18°26'12\"N · 93°12'18\"W",
          'Gasolinas Limpias, Diésel UBA, Coque de Petróleo y Azufre',
          'Frente Marítimo de Integración Refinería Olmeca / Dos Bocas (10.8 m)',
          'Poliductos de transferencia, brazos marinos 10"–12" y logística de evacuación de subproductos sólidos.',
          'Carga cerrada de buques tanque de cabotaje MR1 y logística de exportación de coque/azufre.',
          'Parque de almacenamiento de refinados y patios de subproductos Refinería Olmeca',
          ['Gasolina UBA', 'Diésel UBA', 'Coque de petróleo', 'Azufre'],
          'Conecta la nueva capacidad de refinación de Paraíso, Tabasco con los puertos del Golfo y Caribe.',
          'Control estricto ASEA/ISGOTT y coordinación con tráfico offshore de Dársena Dos Bocas.',
          ['Coordinar nominación con PEMEX Logística y despacho VUMCE con 72 h de anticipación.'],
          'PEMEX TRI / ASIPONA Dos Bocas',
          'Impulsa nuevo tráfico recurrente de cabotaje limpio y graneles industriales desde Tabasco.'
        ),
      ],
    },

    // =========================================================================
    // 6. CIUDAD DEL CARMEN — ADDITIONAL REAL TERMINAL (ASTILLEROS & BUNKERING)
    // =========================================================================
    {
      id: 'term-mxcar-astilleros-bunkering',
      portId: 'mxcar',
      areaId: 'area-mxcar-darsenas-3-4',
      name: 'Bases Offshore Especializadas, Astilleros y Bunkering MGO Isla del Carmen',
      nameEn: 'Ciudad del Carmen Offshore Bases, Shipyards & Marine Bunkering Hub',
      operator: 'Marinsa (CEMZA) · Naviera Bourbon / Tidewater · Protexa · Astilleros y Bunkering MGO',
      shortDesc:
        'Ecosistema de bases logísticas privadas de flota costa afuera (Marinsa/CEMZA, Tidewater, Bourbon, Protexa), mantenimiento naval de embarcaciones PSV/AHTS/FSV y suministro certificado de diésel marino MGO hacia la Sonda de Campeche.',
      shortDescEn:
        'Private offshore fleet bases (Marinsa/CEMZA, Tidewater, Bourbon, Protexa), PSV/AHTS/FSV ship repair and certified MGO marine bunkering serving the Bay of Campeche.',
      coordinates: "18°38'46\"N · 91°50'28\"W",
      mapX: 54,
      mapY: 50,
      imageUrl: images.channel,
      cargoGroups: ['Carga Proyecto', 'Hidrocarburos y Gas'],
      storageSummary: {
        coveredSqm: 19500,
        openYardSqm: 145000,
        containerYardSqm: 0,
        warehousesBreakdown:
          'Patios de tubería petrolera (OCTG), almacenes de refacciones offshore, estaciones certificadas de bunkering MGO, plantas de agua industrial y varaderos para embarcaciones de apoyo.',
        warehousesBreakdownEn:
          'OCTG pipe yards, offshore spares warehouses, certified MGO bunkering stations, drill-water plants and offshore vessel slipways.',
      },
      procedures: [
        'Verificación diaria de calado de barra Isla del Carmen (máx. 4.88–5.50 m según dragado vigente).',
        'Despacho ágil de flota offshore (PSV/AHTS/Crew Boats) y control de barreras oleofílicas durante bunkering MGO.',
      ],
      restrictionsSummary:
        'Calado máximo en canal y dársenas 4.88–5.50 m (16–18 ft); buques de mayor calado operan en fondeadero Cayo Arcas / Sonda de Campeche con servicio de lanchas y PSVs.',
      audit: {
        updatedAt: '2026-11-29',
        updatedBy: 'ISS Port Intelligence México',
        source: 'APICAM Puerto Isla del Carmen · Clúster Offshore',
        verificationStatus: 'verified',
      },
      berths: [
        makeBerth(
          'berth-mxcar-marinsa-bases',
          'term-mxcar-astilleros-bunkering',
          'Muelles Privados Offshore Dársena 3 y 4 (Marinsa · Tidewater · Protexa)',
          460,
          110,
          24.0,
          6.0,
          5.2,
          ['Tubería OCTG y herramental petrolero', 'Contenedores offshore DNV 2.7-1', 'Lodos de perforación y barita', 'Víveres y cambio de tripulación'],
          ['Carga Proyecto'],
          ['Grúas sobre camión y pedestal 60–150 TM', 'Silos neumáticos de barita/cemento', 'Bombas de lodos y agua de perforación'],
          ['Tomas de diésel marino MGO', 'Agua potable y agua industrial', 'Energía eléctrica 440V en muelle'],
          'Turnaround PSV 6 – 12 horas (carga simultánea cubierta + graneles)',
          'Atiende diariamente decenas de embarcaciones PSV, AHTS, Crew Boats y barcos hotel rumbo a Ku-Maloob-Zaap y Cantarell.'
        ),
        makeBerth(
          'berth-mxcar-bunkering-varadero',
          'term-mxcar-astilleros-bunkering',
          'Muelle de Bunkering MGO & Astillero de Reparaciones Navales Carmen',
          240,
          100,
          22.0,
          5.8,
          5.0,
          ['Diésel Marino MGO (Bunkering)', 'Lubricantes marinos', 'Reparaciones navales y mantenimiento PSV/AHTS'],
          ['Hidrocarburos y Gas', 'Carga Proyecto'],
          ['Estaciones de despacho MGO con medidor másico', 'Travel-lift / varadero y talleres mecánicos', 'Barreras oleofílicas permanentes'],
          ['Líneas de MGO 4"–6"', 'Retiro certificado residuos MARPOL Anexo I y V', 'Energía 440V'],
          '80 – 180 m³/h (bunkering MGO certificado)',
          'Punto clave de reabastecimiento energético y mantenimiento rápido para toda la flota offshore de la Sonda de Campeche.'
        ),
      ],
      concessionaires: [
        makeConc(
          'conc-car-marinsa-cemza',
          'Marinsa (Grupo CEMZA) & Flotas PSV (Tidewater · Bourbon · Hornbeck)',
          'Base Integral de Abastecimiento Offshore, Bunkering MGO y Flota Costa Afuera',
          "18°38'48\"N · 91°50'25\"W",
          'Logística Offshore, Contenedores DNV 2.7-1, Tubería OCTG y MGO',
          'Muelles Dársenas 3 y 4 Isla del Carmen (5.20 m)',
          'Patios OCTG, grúas 150 TM, estaciones de bunkering MGO, agua industrial y despacho 24/7.',
          'Carga rápida simultánea de cubierta (contenedores/tubería) y bajo cubierta (MGO/agua/lodos) a PSVs.',
          '145,000 m² patios offshore + tanques MGO y almacenes cubiertos',
          ['Contenedores DNV 2.7-1', 'Tubería OCTG', 'Diésel marino MGO', 'Agua de perforación y víveres'],
          'Corazón logístico privado de las operaciones petroleras marinas en la Sonda de Campeche.',
          'Calado estricto <=5.20 m; cierres de puerto por Nortes >22 kt para embarcaciones menores.',
          ['Coordinar permiso de acceso APICAM, manifiesto de carga peligrosa IMDG y despacho de Capitanía.'],
          'APICAM Isla del Carmen / Marinsa CEMZA',
          'Asegura respuesta inmediata 24/7 para contratos de perforación y mantenimiento PEMEX y privados.'
        ),
        makeConc(
          'conc-car-protexa-subsea',
          'Protexa Offshore · Subsea 7 · Astilleros Navales Carmen',
          'Soporte a Barcos de Construcción Submarina, Buceo Industrial y Reparaciones',
          "18°38'44\"N · 91°50'32\"W",
          'Equipos Submarinos ROV/Buceo, Estructuras Metálicas y Reparaciones Navales',
          'Muelles de Alistamiento y Varadero Isla del Carmen (5.00 m)',
          'Talleres de soldadura, grúas móviles, muelle de mantenimiento y aduana temporal de equipos offshore.',
          'Movilización/desmovilización de equipos de buceo, ROVs y reparaciones a flote.',
          'Talleres cubiertos 19,500 m² + patios de alistamiento',
          ['Equipos ROV y buceo saturado', 'Spools y ductos submarinos', 'Reparaciones navales a flote'],
          'Especialistas en logística submarina y soporte técnico de embarcaciones especializadas DSV/MPSV.',
          'Buques de calado >5.2 m realizan transferencia en fondeadero exterior vía PSVs.',
          ['Tramitar importación temporal de equipos offshore y permisos de trabajos en caliente.'],
          'APICAM Isla del Carmen · Clúster Subsea',
          'Conecta la base terrestre de Carmen con grandes buques de construcción submarina en el Golfo.'
        ),
      ],
    },

    // =========================================================================
    // 7. PROGRESO — ADDITIONAL REAL TERMINAL (CEMENTO & YUCALPETÉN)
    // =========================================================================
    {
      id: 'term-mxpro-yucalpeten-cabotaje',
      portId: 'mxpro',
      areaId: 'area-mxpro-remota-carga',
      name: 'Terminal Cementera / Agregados Progreso & Puerto de Abrigo Yucalpetén',
      nameEn: 'Progreso Cement / Aggregates & Yucalpetén Shelter Harbor (Fishing & Cabotage)',
      operator: 'CEMEX / Cementos Fortaleza · ASIPONA Progreso (Yucalpetén)',
      shortDesc:
        'Operación de graneles minerales de construcción (cemento, clinker, balasto, agregados) en Terminal Remota y el Puerto de Abrigo Yucalpetén (mayor flota pesquera industrial del Golfo Sur, astilleros menores, cabotaje y marinas).',
      shortDescEn:
        'Construction mineral bulk handling (cement, clinker, ballast, aggregates) at the Remote Terminal plus Yucalpetén Shelter Harbor (Gulf’s largest fishing fleet, minor shipyards & marinas).',
      coordinates: "21°16'42\"N · 89°42'18\"W",
      mapX: 38,
      mapY: 62,
      imageUrl: images.recintoSur,
      cargoGroups: ['Granel Mineral', 'Carga General y Contenedores'],
      storageSummary: {
        coveredSqm: 14000,
        openYardSqm: 82000,
        containerYardSqm: 0,
        warehousesBreakdown:
          'Silos cementeros y bodegas de granel mineral en plataforma remota + muelles pesqueros, plantas congeladoras de pulpo/mero y varaderos de mantenimiento en Yucalpetén.',
        warehousesBreakdownEn:
          'Cement silos & mineral bulk sheds on the offshore pier plus fishing quays, seafood freezing plants and boatyards at Yucalpetén.',
      },
      procedures: [
        'Verificación de calado de canal de Yucalpetén (3.00–3.50 m) para flota pesquera/cabotaje menor y 9.75 m en Terminal Remota.',
        'Control ambiental de polvos en manejo de cemento, clinker y balasto ferroviario.',
      ],
      restrictionsSummary:
        'Terminal Remota calado 9.75 m (32 ft) con viaducto de 6.5 km; Yucalpetén exclusivo embarcaciones menores <3.50 m calado.',
      audit: {
        updatedAt: '2026-11-29',
        updatedBy: 'ISS Port Intelligence México',
        source: 'ASIPONA Progreso · Terminal Remota & Yucalpetén',
        verificationStatus: 'verified',
      },
      berths: [
        makeBerth(
          'berth-mxpro-cemento-agregados',
          'term-mxpro-yucalpeten-cabotaje',
          'Posiciones Granel Mineral y Cemento (Terminal Remota Progreso)',
          220,
          190,
          30.0,
          10.5,
          9.75,
          ['Cemento gris y clinker', 'Balasto ferroviario y roca triturada', 'Yeso y caliza de exportación'],
          ['Granel Mineral'],
          ['Tolvas ecológicas antipolvo y almejas 12 m³', 'Sistemas neumáticos de cemento', 'Básculas electrónicas en plataforma'],
          ['Viaducto marítimo de 6.5 km hacia Mérida', 'Acceso carretero industrial'],
          '4,500 – 7,500 TM/día (balasto/clinker) · 450 TPH cemento',
          'Soporta el auge inmobiliario, industrial y de infraestructura ferroviaria de Yucatán y Riviera Maya.'
        ),
        makeBerth(
          'berth-mxpro-yucalpeten-pesca',
          'term-mxpro-yucalpeten-cabotaje',
          'Dársena Puerto de Abrigo Yucalpetén (Pesca Industrial, Cabotaje y Varaderos)',
          850,
          55,
          14.0,
          3.8,
          3.2,
          ['Pesca industrial (pulpo, mero, langosta)', 'Abastecimiento de hielo y MGO', 'Reparaciones navales flota menor'],
          ['Carga General y Contenedores'],
          ['Varaderos y travel-lift hasta 150 TM', 'Plantas de hielo y congeladoras certificadas UE/FDA', 'Estaciones de combustible marino'],
          ['Agua potable, hielo y MGO en muelle', 'Aduana y vigilancia SEMAR'],
          'Operación continua de >500 embarcaciones pesqueras y deportivas',
          'Principal puerto pesquero y de abrigo de la Península de Yucatán con exportación directa de pulpo maya a Europa y Asia.'
        ),
      ],
      concessionaires: [
        makeConc(
          'conc-pro-cemex-agregados',
          'Terminales Cementeras y Agregados (CEMEX / Balasto Yucatán)',
          'Importación de Balasto, Clinker, Cemento y Exportación de Caliza',
          "21°20'40\"N · 89°40'32\"W",
          'Cemento, Clinker, Balasto Ferroviario y Agregados Minerales',
          'Posiciones Granel Mineral Terminal Remota (9.75 m / 32 ft)',
          'Almejas hidráulicas, tolvas móviles, básculas y salida directa por viaducto marítimo de 6.5 km.',
          'Descarga directa a góndolas de volteo o trasiego neumático cerrado.',
          'Patios de agregados y silos de cemento en zona de acceso Progreso–Mérida',
          ['Balasto ferroviario', 'Cemento gris y clinker', 'Agregados pétreos'],
          'Garantiza el suministro de insumos minerales para la expansión urbana e industrial de Mérida.',
          'Control estricto de peso vehicular sobre el viaducto de 6.5 km y supresión de polvos.',
          ['Coordinar logística de convoy de camiones sobre viaducto con ASIPONA Progreso.'],
          'ASIPONA Progreso · Graneles Minerales',
          'Evita sobrecostos terrestres suministrando agregados y cemento directo a Yucatán.'
        ),
        makeConc(
          'conc-pro-yucalpeten',
          'Puerto de Abrigo Yucalpetén — Flota Pesquera, Astilleros Menores y Marinas',
          'Base Pesquera Exportadora, Varaderos y Apoyo Náutico Yucatán',
          "21°16'40\"N · 89°42'20\"W",
          'Pesca Industrial Congelada, Mantenimiento Naval y Servicios Náuticos',
          'Muelles Pesqueros y Marinas Yucalpetén (3.20 m)',
          'Plantas procesadoras/congeladoras certificadas, varaderos, suministro de MGO y vigilancia marítima.',
          'Descarga directa de pesca a cuartos fríos y mantenimiento de flota menor.',
          'Más de 15 plantas congeladoras y varaderos privados en recinto Yucalpetén',
          ['Pulpo maya y mero de exportación', 'Hielo y diésel marino', 'Servicios de varadero y marina'],
          'Sostiene la industria pesquera exportadora de Yucatán y sirve de puerto de refugio ante huracanes.',
          'Calado restringido a 3.20 m; cierres preventivos por frentes fríos (Nortes).',
          ['Despacho ante Capitanía de Puerto de Yucalpetén y control sanitario CONAPESCA/COFEPRIS.'],
          'ASIPONA Progreso · Yucalpetén',
          'Complementa al puerto de altura con servicios náuticos, reparaciones ligeras y pesca exportadora.'
        ),
      ],
    },

    // =========================================================================
    // 8. COZUMEL — ADDITIONAL REAL TERMINAL (PUNTA LANGOSTA & MARINA FONATUR)
    // =========================================================================
    {
      id: 'term-mxczm-punta-langosta-marina',
      portId: 'mxczm',
      areaId: 'area-mxczm-cruceros',
      name: 'Muelle de Cruceros Punta Langosta & Marina Fonatur Cozumel',
      nameEn: 'Punta Langosta Cruise Pier & Marina Fonatur Cozumel',
      operator: 'Muelles del Caribe (Punta Langosta) · Marina Fonatur / APIQROO Cozumel',
      shortDesc:
        'Terminal de cruceros ubicada en el corazón de San Miguel de Cozumel (Punta Langosta — Norwegian, Disney, MSC, Virgin Voyages) complementada por Marina Fonatur para megayates, embarcaciones de servicio y apoyo náutico.',
      shortDescEn:
        'Downtown San Miguel de Cozumel cruise pier (Punta Langosta — Norwegian, Disney, MSC, Virgin Voyages) paired with Marina Fonatur for superyachts and marine support vessels.',
      coordinates: "20°30'16\"N · 86°57'18\"W",
      mapX: 46,
      mapY: 48,
      imageUrl: images.hero,
      cargoGroups: ['Carga General y Contenedores'],
      storageSummary: {
        coveredSqm: 9500,
        openYardSqm: 28000,
        containerYardSqm: 0,
        warehousesBreakdown:
          'Plaza turística comercial Punta Langosta conectada por puente peatonal al Malecón de San Miguel + 330 peines de atraque y marina seca en Marina Fonatur Cozumel.',
        warehousesBreakdownEn:
          'Punta Langosta commercial plaza linked via pedestrian bridge to San Miguel Malecón + 330 wet slips and dry-stack at Marina Fonatur Cozumel.',
      },
      procedures: [
        'Atraque con vigilancia estricta de la corriente del Canal de Cozumel (hasta 2.5–3.5 kt rumbo norte) y protección coralina CONANP.',
        'Libre Plática COFEPRIS y despacho migratorio INM previo al desembarque.',
      ],
      restrictionsSummary:
        'Calado operativo 10.00–11.00 m en Punta Langosta (2 bandas simultáneas hasta Oasis/Breakaway-Plus); prohibición absoluta de fondeo sobre arrecifes.',
      audit: {
        updatedAt: '2026-11-29',
        updatedBy: 'ISS Port Intelligence México',
        source: 'APIQROO Cozumel · Punta Langosta & Marina Fonatur',
        verificationStatus: 'verified',
      },
      berths: [
        makeBerth(
          'berth-mxczm-punta-langosta-ns',
          'term-mxczm-punta-langosta-marina',
          'Muelle Punta Langosta — Bandas Exterior e Interior (2 Posiciones Cruceros)',
          340,
          345,
          44.0,
          12.0,
          10.5,
          ['Cruceros Internacionales (NCL, Disney, MSC, Virgin)', 'Aprovisionamiento ligero y agua potable'],
          ['Carga General y Contenedores'],
          ['Defensas marinas de gran absorción', 'Pasarelas peatonales cubiertas PBIP', 'Escáneres de seguridad y control de acceso'],
          ['Agua potable certificada', 'Despacho directo al centro de San Miguel y excursiones'],
          '4,500 – 8,000 pasajeros/día (2 bandas simultáneas)',
          'Ubicación privilegiada a pasos del centro histórico de Cozumel; atención preferente a NCL, Disney Cruise Line y MSC.'
        ),
        makeBerth(
          'berth-mxczm-marina-fonatur',
          'term-mxczm-punta-langosta-marina',
          'Marina Fonatur Cozumel (Megayates, Embarcaciones de Servicio y Lanchas)',
          320,
          65,
          14.0,
          4.2,
          3.6,
          ['Megayates y embarcaciones de recreo', 'Lanchas de apoyo y buceo certificado', 'Suministro de diésel marino y gasolina'],
          ['Carga General y Contenedores'],
          ['330 peines con energía eléctrica y agua', 'Estación de combustible marino', 'Travel-lift y varadero'],
          ['Energía 110/220/480V', 'Bunkering diésel/gasolina marina', 'Despacho Capitanía / INM'],
          'Operación continua 24/7 para yates y embarcaciones de apoyo',
          'Principal refugio abrigado de la isla para megayates, lanchas de servicio a cruceros y flota de buceo.'
        ),
      ],
      concessionaires: [
        makeConc(
          'conc-czm-punta-langosta',
          'Muelles del Caribe — Terminal de Cruceros Punta Langosta',
          'Centro San Miguel · 2 Bandas de Atraque · NCL, Disney, MSC & Virgin',
          "20°30'16\"N · 86°57'18\"W",
          'Cruceros Internacionales de Gran Porte y Pasajeros Turísticos',
          'Muelle Punta Langosta Bandas Exterior e Interior (340 m · 10.5 m)',
          'Pasarelas cubiertas, puente directo a centro comercial/malecón, agua potable y seguridad PBIP Nivel 1.',
          'Embarque/desembarque expedito de pasajeros con transporte de excursiones y tiendas duty-free.',
          'Terminal turística y comercial de 2 niveles + zona de despacho de tours',
          ['Pasajeros de cruceros internacionales', 'Excursiones terrestres y acuáticas', 'Agua potable y MARPOL'],
          'Uno de los tres grandes muelles de cruceros que hacen de Cozumel el destino #1 de cruceros del mundo.',
          'Corriente norte en Canal de Cozumel hasta 3.5 kt; cero descarga ambiental CONANP.',
          ['Enviar listas INM/COFEPRIS 48 h previas y confirmar posición de amarre con prácticos de Cozumel.'],
          'APIQROO / Muelles del Caribe · Punta Langosta',
          'Ubicación céntrica de mayor preferencia comercial para pasajeros de cruceros premium.'
        ),
        makeConc(
          'conc-czm-marina-fonatur',
          'Marina Fonatur Cozumel — Megayates y Servicios Marinos',
          '330 Peines Abrigados · Bunkering Marino · Varadero y Atención a Megayates',
          "20°28'24\"N · 86°58'40\"W",
          'Megayates, Lanchas de Servicio, Bunkering y Mantenimiento Menor',
          'Dársena Marina Fonatur Cozumel (3.60 m)',
          'Muelles flotantes y fijos con energía/agua, estación de combustible, rampa y varadero.',
          'Atraque protegido en dársena interior con atención personalizada de agenciamiento para yates.',
          '330 posiciones de atraque + marina seca y patio de maniobras',
          ['Megayates en tránsito Caribe', 'Combustible marino', 'Soporte técnico y avituallamiento'],
          'Base segura y abrigada al sur de Puerta Maya para flota de apoyo, megayates y servicio técnico.',
          'Calado máx. 3.60 m en boca de acceso; permiso Parque Nacional Arrecifes de Cozumel.',
          ['Coordinar arribo internacional INM/Aduana/Sanidad y reserva de peine vía agencia naviera.'],
          'APIQROO / Marina Fonatur Cozumel',
          'Ofrece soporte complementario esencial para yates de lujo y lanchas auxiliares de cruceros.'
        ),
      ],
    },

    // =========================================================================
    // 9. CANCÚN / PUERTO JUÁREZ — ADDITIONAL REAL TERMINAL
    // =========================================================================
    {
      id: 'term-mxcun-gran-puerto-cabotaje',
      portId: 'mxcun',
      areaId: 'area-mxcun-puerto-juarez',
      name: 'Gran Puerto Cancún / APIQROO Zona Hotelera & Enlace Isla Mujeres',
      nameEn: 'Gran Puerto Cancún / APIQROO Hotel Zone & Isla Mujeres Logistics Link',
      operator: 'APIQROO / Ultramar / Xcaret Xailing / Operadores Náuticos Cancún',
      shortDesc:
        'Terminales de pasaje rápido de alta frecuencia (Gran Puerto Puerto Juárez, Playa Tortugas, Playa Caracol y Embarcadero Zona Hotelera) más enlace logístico marítimo de abastecimiento hacia Isla Mujeres.',
      shortDescEn:
        'High-frequency passenger ferry terminals (Gran Puerto, Playa Tortugas, Caracol & Hotel Zone Embarcadero) plus island maritime supply logistics to Isla Mujeres.',
      coordinates: "21°10'52\"N · 86°48'22\"W",
      mapX: 52,
      mapY: 46,
      imageUrl: images.channel,
      cargoGroups: ['Carga General y Contenedores'],
      storageSummary: {
        coveredSqm: 6800,
        openYardSqm: 22000,
        containerYardSqm: 0,
        warehousesBreakdown:
          'Terminales climatizadas de pasajeros Gran Puerto y Zona Hotelera, patios de maniobra de carga rodada Punta Sam y áreas de servicio náutico.',
        warehousesBreakdownEn:
          'Air-conditioned passenger concourses at Gran Puerto & Hotel Zone, Punta Sam Ro-Ro staging yards and marine service aprons.',
      },
      procedures: [
        'Despacho diario regulado por Capitanía de Puerto de Puerto Juárez con control estricto de cupo y seguridad marítima.',
        'Suspensión preventiva inmediata de cruces ante vientos >22–25 kt o cierre de puerto por Frente Frío.',
      ],
      restrictionsSummary:
        'Calado máximo 3.20–4.00 m en terminales de pasaje y Punta Sam; navegación restringida en canales de bajos arenosos.',
      audit: {
        updatedAt: '2026-11-29',
        updatedBy: 'ISS Port Intelligence México',
        source: 'APIQROO Cancún · Puerto Juárez & Zona Hotelera',
        verificationStatus: 'verified',
      },
      berths: [
        makeBerth(
          'berth-mxcun-gran-puerto',
          'term-mxcun-gran-puerto-cabotaje',
          'Gran Puerto Cancún — Muelles de Catamaranes Rápidos (Ultramar / Xcaret)',
          180,
          45,
          12.0,
          4.2,
          3.4,
          ['Pasajeros turísticos Cancún–Isla Mujeres', 'Equipaje y paquetería ligera'],
          ['Carga General y Contenedores'],
          ['Pasarelas hidráulicas de embarque rápido', 'Salas climatizadas con control de boletaje digital'],
          ['Agua potable', 'Estación de servicio y estacionamiento turístico'],
          'Salidas cada 30 minutos (hasta 18,000 pasajeros/día)',
          'Mayor flujo marítimo de pasajeros del Caribe mexicano en la ruta Puerto Juárez – Isla Mujeres.'
        ),
        makeBerth(
          'berth-mxcun-apoyo-insular',
          'term-mxcun-gran-puerto-cabotaje',
          'Muelle de Abastecimiento Insular y Embarcaciones de Servicio APIQROO',
          140,
          65,
          15.0,
          4.5,
          3.8,
          ['Abastecimiento hotelero e insumos Isla Mujeres', 'Agua potable, gas LP y combustibles en pipas Ro-Ro', 'Mantenimiento náutico'],
          ['Carga General y Contenedores'],
          ['Rampa Ro-Ro de carga rodada', 'Grúa móvil ligera', 'Control de peso y seguridad marítima'],
          ['Acceso directo Carretera Punta Sam – Cancún', 'Toma de agua y energía'],
          '6 – 8 viajes redondos/día hacia Isla Mujeres',
          'Sostiene el abasto diario de víveres, materiales de construcción y energía hacia Isla Mujeres.'
        ),
      ],
      concessionaires: [
        makeConc(
          'conc-cun-gran-puerto-ultramar',
          'Gran Puerto Cancún (Ultramar · Xcaret Xailing · APIQROO)',
          'Transporte Marítimo Rápido de Pasajeros hacia Isla Mujeres',
          "21°10'52\"N · 86°48'22\"W",
          'Pasajeros Turísticos y Locales en Catamaranes Rápidos',
          'Muelles Gran Puerto Cancún / Puerto Juárez (3.40 m)',
          'Salas de espera climatizadas, muelles múltiples de abordaje simultáneo y conexión directa a transporte terrestre.',
          'Embarque/desembarque continuo cada 30 min con travesía de 18 minutos a Isla Mujeres.',
          'Terminal de pasajeros de 6,800 m² + estacionamiento y área comercial',
          ['Pasajeros Cancún–Isla Mujeres', 'Paquetería ligera y equipaje'],
          'Infraestructura turística de referencia en el Caribe Norte con operación 365 días.',
          'Cierre temporal ante alertas de viento >22 kt o huracanes.',
          ['Registro de manifiesto de pasajeros y despacho automático con Capitanía de Puerto Juárez.'],
          'APIQROO · Gran Puerto Cancún',
          'Mueve millones de pasajeros anuales conectando Cancún con Isla Mujeres.'
        ),
        makeConc(
          'conc-cun-abasto-insular',
          'Muelle de Abastecimiento Insular y Embarcaciones de Servicio (APIQROO Cancún)',
          'Logística Marítima de Suministros, Víveres y Flota Turística Cancún–Isla Mujeres',
          "21°10'46\"N · 86°48'26\"W",
          'Abasto Hotelero/Insular, Materiales de Construcción, Agua, Insumos Náuticos y Chárters',
          'Muelle de Servicios y Abastecimiento Insular APIQROO (3.20 m)',
          'Acceso controlado para camiones de abasto, rampas ligeras, toma de agua potable y punto de retiro MARPOL.',
          'Estiba directa de carga paletizada, contenedores menores y aprovisionamiento a embarcaciones de servicio.',
          'Patios de maniobra y consolidación en Puerto Juárez + zona de abasto náutico',
          ['Víveres y suministros hoteleros Isla Mujeres', 'Materiales de construcción ligeros', 'Avituallamiento y mantenimiento flota turística'],
          'Soporta la cadena diaria de abastecimiento de la zona hotelera y comercial de Isla Mujeres.',
          'Maniobras reguladas por horarios APIQROO para evitar congestión en horas pico de pasajeros.',
          ['Despacho de cabotaje menor ante Capitanía de Puerto Juárez y verificación fitosanitaria insular.'],
          'APIQROO Cancún · Puerto Juárez 2026',
          'Garantiza la continuidad operativa y comercial de Isla Mujeres los 365 días del año.'
        ),
      ],
    },

    // =========================================================================
    // 10. SEYBAPLAYA — ADDITIONAL REAL TERMINAL (OFFSHORE & PESCA)
    // =========================================================================
    {
      id: 'term-mxsey-offshore-pesca',
      portId: 'mxsey',
      areaId: 'area-mxsey-plataforma',
      name: 'Banda Offshore, Bunkering MGO y Terminal Pesquera APICAM Seybaplaya',
      nameEn: 'Seybaplaya Offshore Support, MGO Bunkering & Fishing Terminal (APICAM)',
      operator: 'APICAM Campeche · Operadores Offshore y Flota Pesquera Industrial',
      shortDesc:
        'Banda norte/poniente del viaducto y plataforma artificial de Seybaplaya (4.6 km mar adentro): base alterna de abastecimiento offshore a la Sonda de Campeche con mayor calado que Carmen (7.5–9.0 m), bunkering MGO y pesca industrial.',
      shortDescEn:
        'North/west apron of Seybaplaya’s 4.6 km offshore platform: deeper-draft alternative offshore supply base to the Bay of Campeche (7.5–9.0 m), MGO bunkering and industrial fisheries.',
      coordinates: "19°39'18\"N · 90°43'52\"W",
      mapX: 48,
      mapY: 54,
      imageUrl: images.channel,
      cargoGroups: ['Carga Proyecto', 'Hidrocarburos y Gas', 'Carga General y Contenedores'],
      storageSummary: {
        coveredSqm: 5400,
        openYardSqm: 68000,
        containerYardSqm: 0,
        warehousesBreakdown:
          'Plataforma artificial marítima de 10+ hectáreas con patios de maniobra offshore, tanques de servicio MGO y dársena pesquera/cabotaje en base terrestre.',
        warehousesBreakdownEn:
          '10+ ha offshore artificial island platform with offshore staging yards, MGO service tanks and nearshore fishing/cabotage slip.',
      },
      procedures: [
        'Coordinación de convoy de carga pesada sobre viaducto de acceso de 4.6 km con APICAM.',
        'Despacho de flota offshore y verificación de barreras oleofílicas para operaciones de bunkering MGO.',
      ],
      restrictionsSummary:
        'Calado operativo 7.50–9.00 m en plataforma marítima (mayor que Isla del Carmen); exposición a vientos de Norte >24 kt.',
      audit: {
        updatedAt: '2026-11-29',
        updatedBy: 'ISS Port Intelligence México',
        source: 'APICAM Campeche · Puerto de Seybaplaya',
        verificationStatus: 'verified',
      },
      berths: [
        makeBerth(
          'berth-mxsey-offshore-norte',
          'term-mxsey-offshore-pesca',
          'Banda Norte Plataforma Seybaplaya (Offshore PSV / AHTS y Bunkering MGO)',
          200,
          160,
          28.0,
          9.5,
          8.5,
          ['Abastecimiento offshore (PSV/AHTS)', 'Diésel marino MGO', 'Tubería y contenedores DNV 2.7-1', 'Cambio de tripulación'],
          ['Carga Proyecto', 'Hidrocarburos y Gas'],
          ['Grúas móviles 80–120 TM', 'Estación de suministro MGO certificado', 'Patios de contenedores offshore'],
          ['Viaducto vehicular 4.6 km a Carretera Campeche–Champotón', 'Agua potable y energía'],
          'Turnaround PSV 6 – 10 h · 120 m³/h bunkering MGO',
          'Ofrece 8.5 m de calado libre de congestión para embarcaciones offshore medianas y grandes que no libran la barra de Carmen.'
        ),
        makeBerth(
          'berth-mxsey-pesca-cabotaje',
          'term-mxsey-offshore-pesca',
          'Dársena de Cabotaje Menor y Terminal Pesquera Seybaplaya',
          160,
          65,
          14.0,
          5.0,
          4.2,
          ['Pesca industrial y escama', 'Cabotaje regional Campeche', 'Avituallamiento marítimo'],
          ['Carga General y Contenedores'],
          ['Grúa ligera, hielo industrial y cuartos fríos en tierra'],
          ['Agua potable y diésel marino', 'Acceso a Carretera Federal 180'],
          'Operación diaria flota pesquera y cabotaje costero',
          'Respalda la actividad pesquera y logística costera del estado de Campeche.'
        ),
      ],
      concessionaires: [
        makeConc(
          'conc-sey-offshore-base',
          'Plataforma Offshore & Bunkering MGO APICAM Seybaplaya',
          'Alternativa Profunda (8.5 m) a Isla del Carmen para Flota Sonda de Campeche',
          "19°39'20\"N · 90°43'55\"W",
          'Logística Offshore Sonda de Campeche, Bunkering MGO y Carga Proyecto',
          'Banda Norte Plataforma Seybaplaya (200 m · 8.50 m)',
          'Plataforma de 10 ha, grúas móviles, despacho MGO y viaducto de 4.6 km a 30 min de Campeche.',
          'Carga/descarga directa de PSVs/AHTS, suministro de combustible MGO y embarque de cuadrillas.',
          '68,000 m² patios offshore + almacén cubierto 5,400 m²',
          ['Equipos offshore', 'Diésel marino MGO', 'Tubería petrolera', 'Materiales de obra'],
          'Descongestiona Ciudad del Carmen admitiendo embarcaciones offshore de hasta 8.5 m de calado.',
          'Verificar condiciones de oleaje en plataforma abierta ante frentes fríos.',
          ['Tramitar acceso APICAM, despacho de Capitanía Seybaplaya y barrera oleofílica para MGO.'],
          'APICAM Campeche · Seybaplaya',
          'Gran potencial de crecimiento para contratos offshore de aguas someras y profundas en Campeche.'
        ),
        makeConc(
          'conc-sey-pesca-cabotaje',
          'Terminal Pesquera Industrial y Dársena de Cabotaje Regional (APICAM Seybaplaya)',
          'Dársena Base Terrestre · Flota Pesquera, Hielo y Cabotaje Costero de Campeche',
          "19°38'24\"N · 90°41'40\"W",
          'Pesca Industrial (Pulpo, Escama, Camarón), Hielo, Avituallamiento y Cabotaje Menor',
          'Dársena de Cabotaje Menor y Terminal Pesquera (160 m · 4.20 m)',
          'Acceso inmediato a Carretera Federal 180 Campeche–Champotón, cuartos fríos en tierra y estación de diésel marino.',
          'Descarga frigorífica de flota pesquera y maniobras ligeras de cabotaje costero.',
          '160 m de muelle pesquero + infraestructura de hielo y frío en tierra',
          ['Pulpo maya y escama de exportación', 'Camarón del Golfo', 'Hielo industrial y avituallamiento pesquero', 'Cabotaje regional'],
          'Completa el ecosistema portuario de Seybaplaya integrando el puerto pesquero tradicional con la nueva plataforma profunda offshore.',
          'Verificación CONAPESCA, vedas estacionales y cierre por Nortes >24 kt.',
          ['Registro de arribos ante Capitanía de Seybaplaya y trazabilidad sanitaria CONAPESCA.'],
          'APICAM Campeche · Seybaplaya 2026',
          'Sostiene la industria pesquera exportadora del centro de Campeche y el cabotaje regional.'
        ),
      ],
    },
  ];
}

// =========================================================================
// PATCHES TO EXPAND EXISTING GULF & CARIBBEAN TERMINALS WITH MULTI-BERTHS
// AND COMPLETE REAL-WORLD CONCESSIONAIRES / SUBTERMINALS
// =========================================================================
export const GULF_TERMINAL_EXPANSION_PATCHES: Record<string, TerminalExpansionPatch> = {
  // ALTAMIRA
  'term-mxalt-atp': {
    addBerths: [
      makeBerth(
        'berth-mxalt-atp-pos2',
        'term-mxalt-atp',
        'Posiciones 2 y 3 ATP (Contenedores Post-Panamax — 600 m)',
        600,
        340,
        48.0,
        14.5,
        13.4,
        ['Contenedores FCL 20\'/40\'/HC', 'Contenedores Reefer', 'Carga IMO / IMDG'],
        ['Carga General y Contenedores'],
        ['4 Grúas Pórtico STS Post-Panamax', '16 Grúas RTG de patio', '640 tomas Reefer 440V', 'Garita automatizada OCR'],
        ['Espuela ferroviaria on-dock Ferromex y CPKC', 'Agua potable y seguridad PBIP Nivel 1'],
        '32 – 38 mov/h por grúa STS (110 – 140 mov/h buque)',
        'Principal frente contenerizado de Altamira enlazado al corredor industrial de Monterrey y Bajío.'
      ),
      makeBerth(
        'berth-mxalt-atp-pos4',
        'term-mxalt-atp',
        'Posición 4 ATP (Acero Laminado, Automotriz y Carga Proyecto)',
        300,
        245,
        36.0,
        14.0,
        12.8,
        ['Bobinas de acero y placa', 'Vehículos Ro-Ro', 'Maquinaria pesada y carga proyecto'],
        ['Carga General y Contenedores', 'Carga Proyecto'],
        ['Grúas móviles portuarias 100–140 TM', 'Ganchos C para bobinas', 'Patios pavimentados de acero y autos'],
        ['Espuela ferroviaria doble vía', 'Bodegas cubiertas para acero laminado automotriz'],
        '4,500 – 6,500 TM/día acero · 200 autos/h',
        'Atiende a la industria siderúrgica y automotriz de Nuevo León y San Luis Potosí.'
      ),
    ],
  },
  'term-mxalt-ipm': {
    addBerths: [
      makeBerth(
        'berth-mxalt-ipm-cts',
        'term-mxalt-ipm',
        'Muelle Cooper/T. Smith Altamira (Granel Agrícola y Mineral)',
        260,
        225,
        32.3,
        13.5,
        12.5,
        ['Maíz, sorgo y soya', 'Fertilizantes (Urea, DAP)', 'Mineral de hierro, coque y carbón'],
        ['Granel Agrícola', 'Granel Mineral'],
        ['Grúas de muelle con almejas 16 m³', 'Tolvas ecológicas antipolvo', 'Bandas mecanizadas a bodegas cubiertas'],
        ['Bodegas cubiertas >85,000 TM', 'Espuelas ferroviarias Ferromex/CPKC', 'Básculas electrónicas'],
        '7,500 – 11,000 TM/día (almejas y bandas continuas)',
        'Referente del Golfo Norte en descarga mecanizada de granos y fertilizantes con tren unitario.'
      ),
      makeBerth(
        'berth-mxalt-ipm-steel',
        'term-mxalt-ipm',
        'Muelle Steelterminal Altamira (Siderúrgicos y Carga Proyecto)',
        250,
        225,
        32.3,
        13.2,
        12.2,
        ['Planchón y bobinas de acero', 'Tubería petrolera OCTG', 'Estructuras industriales'],
        ['Carga Proyecto', 'Granel Mineral'],
        ['Grúas portuarias 100 TM', 'Bodegas techadas con puentes grúa 40 TM', 'Equipos porta-bobinas'],
        ['Acceso ferroviario directo a Monterrey (Ternium / Villacero)', 'Patios reforzados'],
        '4,000 – 6,000 TM/día productos siderúrgicos',
        'Hub especializado diseñado a la medida de la industria acerera del noreste de México.'
      ),
    ],
  },
  'term-mxalt-vopak-tepeal': {
    addBerths: [
      makeBerth(
        'berth-mxalt-tepeal-pos',
        'term-mxalt-vopak-tepeal',
        'Muelle TEPEAL — Terminal Petroquímica Altamira (Posiciones 1 y 2)',
        280,
        215,
        32.3,
        13.0,
        12.19,
        ['Estireno monómero', 'Propileno y gases petroquímicos', 'Acrilonitrilo', 'Solventes y glicoles'],
        ['Petroquímica y Líquidos', 'Hidrocarburos y Gas'],
        ['Brazos articulados inoxidables 6"–10"', 'Sistema de antorcha y recuperación de vapores', 'Esferas criogénicas/presurizadas'],
        ['Ductos dedicados al Corredor Petroquímico Altamira (Indelpro, Orbia, Alpek, Negromex, SABIC)'],
        '450 – 950 m³/h según producto y presión',
        'Enlace umbilical directo por ducto hacia las plantas petroquímicas privadas del Parque Industrial Altamira.'
      ),
      makeBerth(
        'berth-mxalt-otm-tma',
        'term-mxalt-vopak-tepeal',
        'Muelle OTM / TMA — Operadora de Terminales Marítimas Altamira (Químicos y Líquidos)',
        250,
        210,
        32.3,
        13.0,
        12.19,
        ['Paraxileno y ácido tereftálico', 'Sosa cáustica', 'Metanol y ácidos industriales', 'Aceites base y petroquímicos'],
        ['Petroquímica y Líquidos'],
        ['Manifolds dedicados acero inoxidable 316L', 'Calentamiento controlado y colchón de N₂', 'Laboratorio analítico'],
        ['Parque de tanques OTM/TMA (>140,000 m³)', 'Ductos industriales y cargadero de carrotanques'],
        '400 – 850 m³/h por línea dedicada',
        'Atiende importación y exportación de insumos petroquímicos de alto valor con estándar CDI-T e ISGOTT.'
      ),
    ],
    addConcessionaires: [
      makeConc(
        'conc-alt-corredor-petro',
        'Clúster Petroquímico Conectado por Ducto (Alpek · Orbia · Indelpro · SABIC · Negromex)',
        'Integración Directa Ducto–Planta desde Vopak, TEPEAL y OTM Altamira',
        "22°28'52\"N · 97°51'18\"W",
        'Materias Primas Petroquímicas, Monómeros, Polímeros y Gases Químicos',
        'Muelles Petroquímicos Vopak / TEPEAL / OTM (12.19 m / 40 ft)',
        'Corredor de ductos industriales dedicados conectando los muelles con >20 plantas químicas de Altamira.',
        'Bombeo directo buque–tanque–planta con medición fiscal continua y retorno de vapores.',
        'Parques de tanques integrados en terminales y plantas (>500,000 m³ en el clúster)',
        ['Paraxileno', 'Estireno', 'Propileno', 'Monómero de cloruro de vinilo (VCM)', 'Butadieno y solventes'],
        'Mayor complejo petroquímico privado de México con integración logística marítima sin ruptura.',
        'Estrictos estándares CDI-T, vetting OCIMF/SIRE y protocolos de seguridad química ASEA.',
        ['Validar compatibilidad química, certificados de inhibidor (en monómeros) y programa de ducto 72 h antes.'],
        'ASIPONA Altamira / AISTAC · Clúster Petroquímico',
        'Genera tráfico constante de quimiqueros y gaseros petroquímicos durante los 365 días del año.'
      ),
    ],
  },

  // TAMPICO
  'term-mxtam-fiscal-1-10': {
    addBerths: [
      makeBerth(
        'berth-mxtam-m1-5',
        'term-mxtam-fiscal-1-10',
        'Tramo Oeste Muelles Fiscales 1 al 5 (Carga General, Bodegas y Acero)',
        780,
        195,
        30.0,
        10.5,
        9.75,
        ['Acero laminado y bobinas', 'Carga general fraccionada', 'Madera y papel', 'Maquinaria industrial'],
        ['Carga General y Contenedores', 'Carga Proyecto'],
        ['Grúas móviles portuarias 60–100 TM', 'Montacargas pesados 16–32 TM', 'Bodegas fiscales cubiertas'],
        ['Espuela ferroviaria Ferromex en muelle', 'Básculas electrónicas', 'Aduana Tampico'],
        '2,800 – 4,500 TM/día acero y carga general',
        'Muelle histórico fiscal con bodegas cubiertas y acceso ferroviario directo al pie de banda.'
      ),
      makeBerth(
        'berth-mxtam-m6-10-cice',
        'term-mxtam-fiscal-1-10',
        'Tramo Este Muelles 6 al 10 — Grupo CICE Tampico (Graneles y Siderúrgicos)',
        820,
        205,
        32.0,
        10.8,
        10.06,
        ['Granel mineral (barita, fluorita, mineral de hierro)', 'Fertilizantes y granel agrícola', 'Tubería y bobinas de acero'],
        ['Granel Mineral', 'Granel Agrícola', 'Carga Proyecto'],
        ['Grúas móviles 100 TM con almejas 14 m³', 'Tolvas ecológicas antipolvo', 'Patios pesados de acero y granel'],
        ['Patios fiscales CICE y bodegas cubiertas', 'Conexión ferroviaria Ferromex'],
        '5,500 – 8,500 TM/día granel · 4,000 TM/día acero',
        'Operación de alto rendimiento liderada por Grupo CICE con patios consolidados para el noreste y Bajío.'
      ),
    ],
  },
  'term-mxtam-pemex-madero': {
    addBerths: [
      makeBerth(
        'berth-mxtam-madero-m4-5',
        'term-mxtam-pemex-madero',
        'Muelles PEMEX Ciudad Madero 4 y 5 (Combustóleo, Asfalto y Crudo Cabotaje)',
        380,
        200,
        32.0,
        11.2,
        10.36,
        ['Combustóleo pesado', 'Asfalto térmico', 'Crudo de cabotaje', 'Gasóleo industrial'],
        ['Hidrocarburos y Gas'],
        ['Brazos articulados 10"–12" con trazado de vapor', 'Red contraincendio espuma/agua', 'Barreras oleofílicas'],
        ['Poliductos directos Refinería Francisco I. Madero', 'Vapor de calentamiento en muelle'],
        '1,000 – 1,800 m³/h (productos pesados calentados)',
        'Evacúa combustóleo y asfaltos de la Refinería Madero por cabotaje y exportación.'
      ),
    ],
  },

  // TUXPAN
  'term-mxtux-tpt': {
    addBerths: [
      makeBerth(
        'berth-mxtux-tpt-pos2',
        'term-mxtux-tpt',
        'Muelle TPT Posición 2 — Automotriz Ro-Ro y Carga Proyecto (SSA México)',
        280,
        240,
        36.0,
        14.5,
        13.4,
        ['Vehículos terminados Ro-Ro', 'Contenedores Reefer y FCL', 'Maquinaria pesada y carga proyecto'],
        ['Carga General y Contenedores', 'Carga Proyecto'],
        ['4 Grúas STS Super Post-Panamax', '8 Grúas RTG eléctricas automatizadas', 'Patio automotriz pavimentado y rampa Ro-Ro'],
        ['440 tomas Reefer', 'Acceso directo Autopista México–Tuxpan (295 km a CDMX)'],
        '32 – 38 mov/h por STS · 220 autos/h Ro-Ro',
        'Terminal semiautomatizada más cercana al Valle de México con 14.5 m de profundidad de proyecto.'
      ),
    ],
  },
  'term-mxtux-tump-rio': {
    addBerths: [
      makeBerth(
        'berth-mxtux-fluviales-silos',
        'term-mxtux-tump-rio',
        'Terminales Fluviales Especializadas Río Tuxpan (Granel Agrícola, Cementos Moctezuma y Silos)',
        360,
        185,
        28.0,
        10.5,
        9.45,
        ['Maíz, trigo y soya', 'Cemento gris y clinker (Moctezuma)', 'Fertilizantes y carga general'],
        ['Granel Agrícola', 'Granel Mineral'],
        ['Succionadoras neumáticas 400 TPH', 'Almejas hidráulicas y tolvas', 'Silos de almacenamiento agrícola y cementero'],
        ['Básculas electrónicas', 'Salida directa a Autopista Tuxpan–CDMX'],
        '4,500 – 7,000 TM/día granos · 450 TPH cemento',
        'Atiende importaciones agroindustriales y movimiento cementero del corredor Golfo–Altiplano.'
      ),
    ],
    addConcessionaires: [
      makeConc(
        'conc-tux-cementos-silos',
        'Terminales Fluviales Granel Agrícola & Cementos Moctezuma / Fenix Tuxpan',
        'Silos de Granos, Fertilizantes y Manejo de Cemento sobre Río Tuxpan',
        "20°57'12\"N · 97°21'10\"W",
        'Granel Agrícola, Fertilizantes y Cemento / Clinker',
        'Muelles Fluviales Margen Norte y Sur Río Tuxpan (9.45 m / 31 ft)',
        'Silos mecanizados, bodegas cubiertas, tolvas antipolvo y conexión directa a Autopista México–Tuxpan.',
        'Descarga con almejas/succionadoras y despacho inmediato en tolvas carreteras hacia CDMX/Hidalgo.',
        'Silos y bodegas fiscales >90,000 TM acumuladas',
        ['Maíz amarillo', 'Trigo y pasta de soya', 'Cemento y clinker', 'Fertilizantes granulares'],
        'Alternativa ágil y competitiva para graneleros Handysize dirigidos al Valle de México.',
        'Calado fluvial máximo 9.45 m; control de corriente de río en temporada de lluvias.',
        ['Confirmar dictamen SENASICA previo a apertura de bodegas y calado fluvial con Capitanía Tuxpan.'],
        'ASIPONA Tuxpan · Terminales Fluviales',
        'Ahorra tiempo y costo carretero hacia CDMX frente a puertos más distantes.'
      ),
    ],
  },

  // VERACRUZ
  'term-mxver-icave-bn': {
    addBerths: [
      makeBerth(
        'berth-mxver-icave-pos2',
        'term-mxver-icave-bn',
        'TEC Bahía Norte — Posición 2 Deep-Water (Hutchison Ports ICAVE)',
        350,
        366,
        49.0,
        15.5,
        14.5,
        ['Contenedores FCL 20\'/40\'/HC', 'Contenedores Reefer', 'Carga IMO / Sobredimensionada OOG'],
        ['Carga General y Contenedores'],
        ['Grúas Pórtico STS Super Post-Panamax (22 filas de alcance)', 'Grúas RTG eléctricas e-RTG', 'Más de 1,000 tomas Reefer'],
        ['Doble vía ferroviaria on-dock (Ferrosur + CPKC)', 'Garitas automatizadas OCR y Rayos X ANAM'],
        '34 – 40 mov/h por STS (130 – 160 mov/h buque)',
        'Mayor calado contenedorizado del Golfo de México recibiendo buques Neo-Panamax de hasta 14,000 TEUs.'
      ),
    ],
  },
  'term-mxver-bn-bulk-oil': {
    addBerths: [
      makeBerth(
        'berth-mxver-bn-gramosa',
        'term-mxver-bn-bulk-oil',
        'Muelle Bahía Norte — Gramosa Agroalimentos (Terminal Granel Agrícola Deep-Water)',
        300,
        245,
        36.0,
        14.5,
        13.5,
        ['Maíz amarillo y blanco', 'Frijol soya y trigo', 'Pasta de soya y DDGS'],
        ['Granel Agrícola'],
        ['2 Descargadores continuos de granos de alta capacidad (1,200 TPH)', 'Bandas cubiertas a silos automatizados', 'Cargadero de tren unitario'],
        ['Silos de gran capacidad (>120,000 TM)', 'Doble enlace ferroviario Ferrosur y CPKC'],
        '12,000 – 18,000 TM/día (buques Panamax/Kamsarmax)',
        'Terminal granelera agrícola de nueva generación en Bahía Norte capaz de recibir buques Panamax a carga completa.'
      ),
      makeBerth(
        'berth-mxver-bn-ienova',
        'term-mxver-bn-bulk-oil',
        'Muelle Bahía Norte — Terminal de Hidrocarburos IEnova / Sempra Infrastructure',
        280,
        245,
        42.0,
        15.0,
        13.8,
        ['Gasolina Regular y Premium', 'Diésel UBA', 'Turbosina Jet A-1'],
        ['Hidrocarburos y Gas'],
        ['Brazos marinos articulados 12" con PERC y ESD', 'Sistema contraincendio automatizado de alta presión', 'Laboratorio QA/QC'],
        ['Parque de tanques 2.1 millones de barriles', 'Espuela ferroviaria de trenes unitarios de carrotanques', 'Islas de autotanques'],
        '2,200 – 3,000 m³/h en productos limpios',
        'Terminal energética de aguas profundas de Sempra Infrastructure abasteciendo al centro y sureste de México por ferrocarril y pipa.'
      ),
    ],
  },

  // DOS BOCAS
  'term-mxdob-tum': {
    addBerths: [
      makeBerth(
        'berth-mxdob-tum-mod5-6',
        'term-mxdob-tum',
        'Módulos 5 y 6 TUM Dos Bocas (Logística Offshore Comercial, Plantas de Lodos y Cotemar/Protexa)',
        320,
        180,
        30.0,
        10.5,
        9.5,
        ['Lodos de perforación líquidos', 'Barita y cemento petrolero', 'Tubería OCTG y carga proyecto offshore'],
        ['Carga Proyecto', 'Granel Mineral'],
        ['Grúas móviles 100–150 TM', 'Plantas de lodos líquidos (Baroid / M-I SWACO)', 'Silos neumáticos de barita/bentonita'],
        ['Líneas de carga de lodos y agua industrial en muelle', 'Básculas certificadas y patios OCTG'],
        '150 – 250 m³/h lodos · 3,500 TM/día carga proyecto',
        'Atiende contratos costa afuera de operadores privados (ENI, Hokchi, Wintershall, Woodside) y PEMEX.'
      ),
    ],
    addConcessionaires: [
      makeConc(
        'conc-dob-baroid-miswaco',
        'Halliburton Baroid · SLB M-I SWACO · Baker Hughes — Plantas de Lodos Dos Bocas',
        'Lodos de Perforación, Barita, Cemento Petrolero y Químicos de Pozo',
        "18°26'22\"N · 93°11'40\"W",
        'Fluidos de Perforación, Barita, Cemento Petrolero y Aditivos Químicos',
        'Módulos 4, 5 y 6 TUM Comercial Dos Bocas (9.50 m)',
        'Plantas de lodos (LMP), silos neumáticos de barita/cemento, líneas de bombeo a PSV y laboratorio de fluidos.',
        'Bombeo directo a tanques de embarcaciones PSV/AHTS y carga neumática de graneles petroleros.',
        '>35,000 barriles de almacenamiento de lodos + silos neumáticos 15,000 TM',
        ['Lodos base aceite y agua', 'Barita a granel', 'Cemento clase G/H', 'Salmueras y químicos de pozo'],
        'Infraestructura crítica que abastece las campañas de perforación petrolera del litoral de Tabasco.',
        'Control ambiental ASEA cero derrames y compatibilidad de mangueras 4"–6".',
        ['Coordinar manifiesto de químicos, hojas SDS y ventanas de atraque PSV en ASIPONA Dos Bocas.'],
        'ASIPONA Dos Bocas · Servicios de Pozo',
        'Opera 24/7 con respuesta inmediata para pozos marinos de alta presión y temperatura.'
      ),
    ],
  },
  'term-mxdob-pemex-offshore': {
    addBerths: [
      makeBerth(
        'berth-mxdob-oriente-pilotos',
        'term-mxdob-pemex-offshore',
        'Muelle Oriente I y Muelle de Pilotos PEMEX (Flota Offshore y Abastecimiento)',
        480,
        130,
        24.0,
        8.5,
        7.5,
        ['Contenedores offshore', 'Agua potable y diésel marino MGO', 'Cambio de tripulaciones y víveres'],
        ['Carga Proyecto', 'Hidrocarburos y Gas'],
        ['Grúas de muelle 50–100 TM', 'Estaciones de despacho de combustible MGO y agua de perforación'],
        ['Líneas de MGO, agua industrial y energía en muelle', 'Acceso directo a base terrestre PEMEX'],
        'Turnaround PSV/Crew Boat en 4 – 8 horas',
        'Alta rotación diaria de embarcaciones de apoyo y traslado de personal hacia plataformas marinas.'
      ),
    ],
  },

  // CIUDAD DEL CARMEN
  'term-mxcar-apicam-1-2': {
    addBerths: [
      makeBerth(
        'berth-mxcar-darsena2',
        'term-mxcar-apicam-1-2',
        'Dársena 2 APICAM (Reparaciones Navales a Flote y Flota Pesquera)',
        420,
        95,
        20.0,
        5.5,
        4.8,
        ['Reparaciones navales a flote', 'Pesca industrial (camarón/escama)', 'Avituallamiento y refacciones'],
        ['Carga Proyecto', 'Carga General y Contenedores'],
        ['Grúas móviles 60 TM', 'Talleres navales y suministro de hielo/víveres'],
        ['Agua potable, energía 440V y retiro MARPOL'],
        'Servicio continuo 24/7 para flota costera y pesquera',
        'Alberga mantenimiento rápido de embarcaciones menores y logística de flota camaronera del Golfo.'
      ),
    ],
  },
  'term-mxcar-laguna-azul-3-4': {
    addBerths: [
      makeBerth(
        'berth-mxcar-darsena4-pemex',
        'term-mxcar-laguna-azul-3-4',
        'Dársena 4 Laguna Azul (PEMEX Logística · Cotemar · Halliburton · SLB)',
        680,
        115,
        24.0,
        6.0,
        5.2,
        ['Lodos líquidos y barita', 'Tubería OCTG', 'Contenedores offshore DNV', 'Diésel MGO y agua industrial'],
        ['Carga Proyecto', 'Hidrocarburos y Gas'],
        ['Grúas pedestal y móviles 80–150 TM', 'Plantas de lodos y silos neumáticos', 'Tomas de MGO y agua industrial'],
        ['Bases logísticas conectadas al Parque Industrial Laguna Azul'],
        'Turnaround PSV 6 – 10 horas (operación 24/7)',
        'Mayor concentración operativa de servicios petroleros costa afuera de México.'
      ),
    ],
  },

  // PROGRESO
  'term-mxpro-tec-tum': {
    addBerths: [
      makeBerth(
        'berth-mxpro-tum1-2-granel',
        'term-mxpro-tec-tum',
        'TUM 1 y TUM 2 Progreso — Granel Agrícola y Silos (Multisur · Hidráulica)',
        340,
        205,
        32.0,
        10.5,
        9.75,
        ['Maíz amarillo y soya', 'Trigo y pasta de soya', 'Fertilizantes y sorgo'],
        ['Granel Agrícola'],
        ['Torres succionadoras neumáticas 500 TPH', 'Bandas mecanizadas a silos portuarios', 'Almejas hidráulicas y tolvas antipolvo'],
        ['Silos Multisur/Hidráulica (>90,000 TM)', 'Viaducto 6.5 km hacia plantas pecuarias de Yucatán'],
        '6,000 – 8,500 TM/día (24/7)',
        'Sustenta la industria avícola y porcícola líder de Yucatán (Kekén, Bachoco, Crío).'
      ),
      makeBerth(
        'berth-mxpro-tum3-eolica',
        'term-mxpro-tec-tum',
        'TUM 3 Progreso — Carga General, Acero y Componentes Eólicos (Grupo Logra)',
        220,
        195,
        30.0,
        10.5,
        9.75,
        ['Torres, aspas y nacelles eólicos', 'Acero laminado y varilla', 'Carga proyecto y vehículos'],
        ['Carga Proyecto', 'Carga General y Contenedores'],
        ['Grúas móviles portuarias 100–120 TM', 'Patios reforzados heavy-lift', 'Bodega fiscal cubierta'],
        ['Viaducto marítimo de 6.5 km', 'Salida hacia Periférico de Mérida y Cancún'],
        '3,500 – 5,000 TM/día acero · 10–16 izajes eólicos/turno',
        'Puerta de entrada para proyectos energéticos, hoteles Riviera Maya e industria manufacturera yucateca.'
      ),
    ],
  },
  'term-mxpro-muelle-9-hidro': {
    addBerths: [
      makeBerth(
        'berth-mxpro-m9-glp',
        'term-mxpro-muelle-9-hidro',
        'Muelle 9 Banda Sur — Operación Gasera GLP (Zeta Gas / Tomza) y Destilados',
        210,
        185,
        30.0,
        10.5,
        9.75,
        ['Gas LP (Propano / Butano)', 'Turbosina Jet A-1 (Aeropuerto Cancún/Mérida)', 'Gasolinas y Diésel UBA'],
        ['Hidrocarburos y Gas'],
        ['Brazos marinos dedicados GLP 8" con ESD', 'Red contraincendio de diluvio', 'Monitoreo continuo de gases'],
        ['Ducto sobre viaducto de 6.5 km hacia plantas de almacenamiento en tierra'],
        '600 – 1,200 m³/h (GLP y destilados limpios)',
        'Vital para el suministro de Gas LP y turbosina de toda la Península de Yucatán y Aeropuerto Internacional de Cancún.'
      ),
    ],
  },
  'term-mxpro-cruceros-ferry': {
    addBerths: [
      makeBerth(
        'berth-mxpro-cruceros-oeste',
        'term-mxpro-cruceros-ferry',
        'Muelle de Cruceros Banda Oeste & Rampa Ro-Pax (SSA México Progreso)',
        340,
        335,
        42.0,
        10.8,
        9.75,
        ['Cruceros Internacionales (Carnival, Disney, Royal Caribbean)', 'Transbordadores Ro-Pax / Short-Sea'],
        ['Carga General y Contenedores'],
        ['Terminal turística climatizada SSA México', 'Rampa Ro-Pax', 'Escáneres PBIP Nivel 1'],
        ['Transporte turístico sobre viaducto hacia Mérida, Chichén Itzá y Uxmal', 'Agua potable'],
        '4,000 – 6,500 pasajeros/escala',
        'Recibe dos megacruceros simultáneamente en bandas Este y Oeste con acceso inmediato a zonas arqueológicas mayas.'
      ),
    ],
  },

  // COZUMEL
  'term-mxczm-puerta-maya-ssa': {
    addBerths: [
      makeBerth(
        'berth-mxczm-puerta-maya-1-2',
        'term-mxczm-puerta-maya-ssa',
        'Terminal Puerta Maya — Posiciones 1 y 2 (Carnival Corporation)',
        365,
        355,
        48.0,
        13.0,
        11.2,
        ['Cruceros Megaclase (Carnival, Princess, Holland America, Costa)', 'Avituallamiento ligero'],
        ['Carga General y Contenedores'],
        ['2 Posiciones simultáneas con pasarelas cubiertas', 'Centro comercial y transporte turístico certificado'],
        ['Agua potable certificada', 'Seguridad PBIP Nivel 1', 'Retiro MARPOL'],
        '8,000 – 12,000 pasajeros/día (2 megacruceros simultáneos)',
        'Terminal insignia de Carnival Corporation en el Caribe Occidental.'
      ),
      makeBerth(
        'berth-mxczm-ssa-internacional',
        'term-mxczm-puerta-maya-ssa',
        'Muelle Internacional de Cruceros SSA México (Posiciones A y B — Royal Caribbean / Celebrity)',
        375,
        365,
        65.0,
        13.5,
        11.5,
        ['Cruceros Clase Oasis e Icon (Royal Caribbean, Celebrity)', 'Pasajeros en tránsito Caribe'],
        ['Carga General y Contenedores'],
        ['Amarre certificado para clase Icon/Oasis (hasta 365 m LOA)', 'Pasarelas dobles de alto flujo', 'Terminal turística SSA'],
        ['Agua potable', 'Despacho rápido de excursiones y ferry directo a Playa del Carmen'],
        '10,000 – 15,000 pasajeros/día (2 clase Oasis simultáneos)',
        'Habilitado para los cruceros más grandes del mundo (Clase Oasis y Clase Icon).'
      ),
    ],
  },
  'term-mxczm-san-miguel': {
    addBerths: [
      makeBerth(
        'berth-mxczm-caletita-roro',
        'term-mxczm-san-miguel',
        'Terminal de Transbordadores de Carga Caletita (Ultramar Cargo / Transcaribe)',
        140,
        105,
        20.0,
        5.5,
        4.6,
        ['Tráileres y carga rodada de abasto insular', 'Pipas de combustible y Gas LP', 'Materiales de construcción'],
        ['Carga General y Contenedores', 'Hidrocarburos y Gas'],
        ['Rampas hidráulicas Ro-Ro para tractocamiones', 'Patio de espera y control vehicular'],
        ['Ruta regular Puerto Morelos / Punta Venado – Cozumel'],
        '6 – 10 cruces diarios de carga rodada',
        'Cordón umbilical logístico que abastece 100% de combustibles, alimentos y carga pesada a Isla Cozumel.'
      ),
    ],
  },

  // CANCÚN / PUERTO JUÁREZ
  'term-mxcun-juarez-puntasam': {
    addBerths: [
      makeBerth(
        'berth-mxcun-puntasam-roro',
        'term-mxcun-juarez-puntasam',
        'Terminal de Transbordadores de Carga Punta Sam (Ultramar Cargo / Marinsa)',
        130,
        90,
        18.0,
        4.5,
        3.6,
        ['Camiones de carga y vehículos hacia Isla Mujeres', 'Pipas de agua, gas LP y combustibles', 'Materiales de obra'],
        ['Carga General y Contenedores'],
        ['Rampa vehicular Ro-Ro de concreto reforzado', 'Patio de enfilamiento y báscula'],
        ['Acceso directo a Zona Continental de Isla Mujeres y Cancún'],
        '4 – 6 viajes redondos diarios',
        'Única terminal Ro-Ro de carga vehicular que conecta tierra firme con Isla Mujeres.'
      ),
    ],
  },
};
