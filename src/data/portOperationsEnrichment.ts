import type {
  MonthlySeasonalityItem,
  PortNauticalAlert,
  PortOperationalSupplement,
} from '../types/port';

function buildMonthlySeries(
  days: [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number
  ],
  profile: 'gulf_nortes' | 'campeche_offshore' | 'caribbean' | 'pacific_south' | 'pacific_central' | 'pacific_north'
): MonthlySeasonalityItem[] {
  const desc = (m: number): { es: string; en: string } => {
    if (profile === 'gulf_nortes') {
      if (m <= 3 || m >= 11)
        return { es: 'Frentes Fríos / Nortes (>30 kt)', en: 'Cold Fronts / Nortes (>30 kt)' };
      if (m === 4 || m === 10)
        return { es: 'Transición / Suradas y rachas', en: 'Transition / Southerly gusts' };
      if (m >= 6 && m <= 9)
        return { es: 'Temporada ciclónica Golfo / lluvias', en: 'Gulf tropical / rain season' };
      return { es: 'Operación estable (alisios)', en: 'Stable trade-wind window' };
    }
    if (profile === 'campeche_offshore') {
      if (m <= 3 || m >= 11)
        return { es: 'Nortes y marejada Sonda de Campeche', en: 'Nortes & Bay of Campeche swell' };
      if (m >= 8 && m <= 10)
        return { es: 'Perturbaciones tropicales y turbonadas', en: 'Tropical disturbances & squalls' };
      return { es: 'Ventana óptima offshore', en: 'Optimal offshore window' };
    }
    if (profile === 'caribbean') {
      if (m >= 8 && m <= 10)
        return { es: 'Pico ciclónico Caribe / oleaje E-SE', en: 'Caribbean hurricane peak / E-SE swell' };
      if (m <= 2 || m === 12)
        return { es: 'Nortes moderados / oleaje NNE', en: 'Moderate Nortes / NNE swell' };
      return { es: 'Alisios regulares y buena visibilidad', en: 'Steady trades & clear visibility' };
    }
    if (profile === 'pacific_south') {
      if (m <= 3 || m >= 11)
        return { es: 'Vientos Tehuanos / marejada de fondo', en: 'Tehuantepecer winds / groundswell' };
      if (m >= 6 && m <= 10)
        return { es: 'Ciclones Pacífico Sur / mar de fondo', en: 'South Pacific cyclones / heavy swell' };
      return { es: 'Mar de fondo moderado', en: 'Moderate southerly swell' };
    }
    if (profile === 'pacific_central') {
      if (m >= 6 && m <= 10)
        return { es: 'Ciclones Pacífico Oriental / oleaje S', en: 'East Pacific cyclones / S swell' };
      if (m === 5 || m === 11)
        return { es: 'Mar de fondo estacional', en: 'Seasonal long-period swell' };
      return { es: 'Ventana seca y mar calmo', en: 'Dry season & calm seas' };
    }
    // pacific_north
    if (m >= 8 && m <= 10)
      return { es: 'Ciclones Baja/Cortés y chubascos', en: 'Baja/Cortez cyclones & squalls' };
    if (m <= 3 || m === 12)
      return { es: 'Oleaje NW invernal y niebla matinal', en: 'Winter NW swell & morning fog' };
    return { es: 'Vientos térmicos NW estables', en: 'Steady NW thermal breezes' };
  };

  return days.map((avgClosureDays, idx) => {
    const d = desc(idx + 1);
    return {
      month: idx + 1,
      avgClosureDays,
      dominantConditionEs: d.es,
      dominantConditionEn: d.en,
    };
  });
}

export const PORT_OPERATIONAL_SUPPLEMENTS: Record<string, PortOperationalSupplement> = {
  mxcoa: {
    portId: 'mxcoa',
    seasonality: {
      waterDensityKgM3: 1008,
      waterType: 'brackish',
      waterNoteEs:
        'Agua salobre variable (1002 en crecida del río Coatzacoalcos jul–oct hasta 1016 en estiaje mar–may). Confirmar densidad en muelle antes de calado final.',
      waterNoteEn:
        'Variable brackish water (1002 during Coatzacoalcos river floods Jul–Oct up to 1016 in dry season Mar–May). Verify dock density prior to final draft.',
      tidalRangeM: 0.65,
      currentPeakKnots: 3.8,
      nortesOrWindSeasonEs: 'Octubre a Marzo (eventos de Norte 35–55 kt con cierres de 24–72 h)',
      nortesOrWindSeasonEn: 'October to March (Norte cold fronts 35–55 kt causing 24–72 h closures)',
      hurricaneOrSwellSeasonEs: 'Junio a Noviembre (crecidas fluviales y palizada en el río)',
      hurricaneOrSwellSeasonEn: 'June to November (river flooding, siltation & floating debris)',
      operationalAdviceEs:
        'En temporada de lluvias la corriente saliente puede superar 3.5 kt; prever remolcador adicional y recalcular margen FWA por agua casi dulce en Pajaritos y Recinto Coatzacoalcos.',
      operationalAdviceEn:
        'During rainy season ebb currents exceed 3.5 kt; plan extra tug support and recalculate FWA margin for near-fresh water across Pajaritos and Coatzacoalcos enclosure.',
      monthly: buildMonthlySeries([6.5, 5.2, 4.1, 1.8, 0.7, 1.1, 1.0, 1.4, 2.5, 3.8, 5.4, 6.2], 'gulf_nortes'),
    },
    intermodal: {
      airports: [
        {
          iata: 'MTT',
          name: 'Aeropuerto Internacional de Minatitlán',
          distanceKm: 24,
          driveMinutes: 30,
          international: true,
          notesEs: 'Vuelos diarios a MEX (Aeroméxico/Viva); ideal para crew change y mensajería urgente.',
          notesEn: 'Daily flights to MEX; primary hub for crew change and urgent spare parts.',
        },
        {
          iata: 'VSA',
          name: 'Aeropuerto Internacional de Villahermosa',
          distanceKm: 165,
          driveMinutes: 135,
          international: true,
          notesEs: 'Alternativa con mayor frecuencia aérea y conexiones internacionales vía Houston (IAH).',
          notesEn: 'Alternative hub with higher frequency and direct international link to Houston (IAH).',
        },
      ],
      hospitals: [
        {
          name: 'Hospital General de Zona / Hospital Semedis Coatzacoalcos',
          distanceKm: 4.5,
          driveMinutes: 12,
          emergencyPhone: '+52 921 214 5500',
          capabilityEs: 'Urgencias 24/7, traumatología, laboratorio y enlace Medevac terrestre.',
          capabilityEn: '24/7 ER, trauma care, diagnostics, and ground Medevac coordination.',
        },
        {
          name: 'Hospital Regional de PEMEX Minatitlán / Coatzacoalcos',
          distanceKm: 6.2,
          driveMinutes: 16,
          emergencyPhone: '+52 921 211 0200',
          capabilityEs: 'Atención especializada en quemaduras e incidentes químicos/petroquímicos.',
          capabilityEn: 'Specialized burn unit and petrochemical/hazmat emergency response.',
        },
      ],
      railOperators: [
        {
          operator: 'Ferrosur (Grupo México Transportes)',
          corridorsEs: 'Enlace directo en muelle hacia Veracruz, Puebla, Valle de México y Bajío.',
          corridorsEn: 'Direct on-dock rail to Veracruz, Puebla, Mexico City & Bajío.',
          onDockAccess: true,
        },
        {
          operator: 'Ferrocarril del Istmo de Tehuantepec (CIIT)',
          corridorsEs: 'Corredor Interoceánico Coatzacoalcos–Salina Cruz y conexiones Línea FA (Palenque) / Línea K.',
          corridorsEn: 'Interoceanic Corridor Coatzacoalcos–Salina Cruz plus FA (Palenque) & K lines.',
          onDockAccess: true,
        },
      ],
      highwayCorridors: [
        {
          route: 'Autopista 145D / Mex-180',
          destinationsEs: 'Veracruz, Córdoba, Puebla, Ciudad de México y Sureste (Villahermosa / Dos Bocas).',
          destinationsEn: 'Veracruz, Córdoba, Puebla, Mexico City and Southeast (Villahermosa / Dos Bocas).',
        },
        {
          route: 'Carretera Transístmica Mex-185',
          destinationsEs: 'Minatitlán, Acayucan, Matías Romero y Salina Cruz (Pacífico).',
          destinationsEn: 'Minatitlán, Acayucan, Matías Romero and Salina Cruz (Pacific).',
        },
      ],
      crewLogisticsNoteEs:
        'Cambio de tripulación ágil vía MTT con delegación local de INM y Sanidad Internacional; prever 72 h para visa consular si la nacionalidad no está exenta.',
      crewLogisticsNoteEn:
        'Streamlined crew change via MTT with local INM & Port Health offices; allow 72 h pre-clearance.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['barge', 'truck', 'ex-pipe'],
      fuelGrades: ['VLSFO 0.5%', 'MGO / DMA 0.1%', 'Lubricants (bulk/drums)'],
      bunkerLeadTimeHours: 48,
      bunkerNotesEs:
        'Suministro por pipa autorizada en Recinto Coatzacoalcos (mín. 48 h permiso ASIPONA/Aduana) y ex-pipe/barcaza en zona Pajaritos con autorización PEMEX.',
      bunkerNotesEn:
        'Road-tanker delivery at Coatzacoalcos enclosure (48 h ASIPONA/Customs permit) and ex-pipe/barge at Pajaritos subject to PEMEX clearance.',
      freshWaterMethods: ['ex-pipe', 'truck'],
      freshWaterNotesEs:
        'Tomas de agua potable en muelles 1–9 del Recinto Coatzacoalcos y pipa cisterna en Laguna de Pajaritos.',
      freshWaterNotesEn:
        'Hydrant supply on berths 1–9 at Coatzacoalcos enclosure and road tankers at Pajaritos.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Camión vacío SEMARNAT autorizado en muelle', methodEn: 'SEMARNAT-licensed vacuum truck alongside' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor certificado en muelle (previo aviso 24 h)', methodEn: 'Certified vacuum tanker alongside (24 h notice)' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección segregada con manifiesto SENASICA/SEMARNAT', methodEn: 'Segregated collection with SENASICA/SEMARNAT manifest' },
        { annex: 'Annex II (NLS Washings)', available: true, methodEs: 'Solo bajo contrato especializado en terminales químicas (Vopak/Permaducto)', methodEn: 'Specialist contractor only at chemical terminals (Vopak/Permaducto)' },
      ],
      specialWorks: {
        hotWorkEs: 'Permitido únicamente con autorización escrita de Capitanía, ASIPONA, terminal y certificado Gas-Free vigente; prohibido durante trasiego inflamable.',
        hotWorkEn: 'Allowed only with written Harbor Master, ASIPONA, terminal permit and valid Gas-Free certificate; prohibited during flammable cargo ops.',
        divingInspectionEs: 'Requiere aviso 24 h a Capitanía/ASIPONA, buzos certificados IMCA/STPS, visibilidad mínima y paro de hélices/tomas de mar.',
        divingInspectionEn: 'Requires 24 h Harbor Master/ASIPONA notice, certified divers, visibility check, and LOTO on thrusters/sea chests.',
        degassingCleaningEs: 'Prohibido venteo abierto en recinto portuario; lavado de tanques únicamente bajo plan aprobado en fondeadero exterior.',
        degassingCleaningEn: 'Open venting strictly prohibited inside port; tank washing only at outer anchorage with prior approval.',
      },
    },
  },

  mxlzc: {
    portId: 'mxlzc',
    seasonality: {
      waterDensityKgM3: 1021,
      waterType: 'brackish',
      waterNoteEs:
        'Agua marina a ligeramente salobre (1018–1025 kg/m³) según desfogue de la presa La Villita en el río Balsas.',
      waterNoteEn:
        'Seawater to slightly brackish (1018–1025 kg/m³) depending on La Villita dam discharge into the Balsas River.',
      tidalRangeM: 1.1,
      currentPeakKnots: 1.8,
      nortesOrWindSeasonEs: 'Noviembre a Abril (brisas NW moderadas, excelente operatividad anual)',
      nortesOrWindSeasonEn: 'November to April (moderate NW breezes, high annual uptime)',
      hurricaneOrSwellSeasonEs: 'Junio a Octubre (ciclones del Pacífico y mar de fondo del S/SW)',
      hurricaneOrSwellSeasonEn: 'June to October (East Pacific hurricanes and long-period S/SW groundswell)',
      operationalAdviceEs:
        'Uno de los puertos de aguas profundas más estables del Pacífico mexicano (calado hasta 16.5–18.0 m). Vigilar mar de fondo en bocana entre julio y septiembre.',
      operationalAdviceEn:
        'One of Mexico’s most reliable deep-water Pacific ports (up to 16.5–18.0 m draft). Monitor long-period swell at entrance during July–September.',
      monthly: buildMonthlySeries([0.3, 0.2, 0.2, 0.3, 0.6, 1.4, 1.8, 2.2, 2.6, 1.7, 0.5, 0.3], 'pacific_central'),
    },
    intermodal: {
      airports: [
        {
          iata: 'ZIH',
          name: 'Aeropuerto Internacional de Ixtapa-Zihuatanejo',
          distanceKm: 112,
          driveMinutes: 95,
          international: true,
          notesEs: 'Principal aeropuerto comercial/internacional para crew change (vuelos a MEX, US y Canadá).',
          notesEn: 'Primary international hub for crew change (flights to MEX, US & Canada).',
        },
        {
          iata: 'LZC',
          name: 'Aeropuerto Nacional de Lázaro Cárdenas',
          distanceKm: 9,
          driveMinutes: 15,
          international: false,
          notesEs: 'Aviación ejecutiva, chárter corporativo y evacuación aeromédica.',
          notesEn: 'Private charter, corporate aviation and air-ambulance Medevac.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital General de Lázaro Cárdenas / Clínica Fátima',
          distanceKm: 7,
          driveMinutes: 14,
          emergencyPhone: '+52 753 537 1510',
          capabilityEs: 'Urgencias 24/7, cirugía general, imagenología y traslado a Morelia/CDMX.',
          capabilityEn: '24/7 emergency, general surgery, imaging and air-transfer coordination.',
        },
      ],
      railOperators: [
        {
          operator: 'CPKC de México (ex Kansas City Southern)',
          corridorsEs: 'Acceso ferroviario directo en terminales hacia Morelia, Toluca, CDMX, Bajío, Monterrey y frontera Laredo.',
          corridorsEn: 'Direct on-dock intermodal rail to Mexico City, Bajío, Monterrey and Laredo border.',
          onDockAccess: true,
        },
      ],
      highwayCorridors: [
        {
          route: 'Autopista Siglo XXI (Mex-37D)',
          destinationsEs: 'Uruapan, Morelia, Querétaro, Guadalajara y Valle de México.',
          destinationsEn: 'Uruapan, Morelia, Querétaro, Guadalajara and Mexico City.',
        },
        {
          route: 'Carretera Costera Mex-200',
          destinationsEs: 'Zihuatanejo, Acapulco (sur) y Manzanillo (norte).',
          destinationsEn: 'Zihuatanejo, Acapulco (south) and Manzanillo (north).',
        },
      ],
      crewLogisticsNoteEs:
        'Traslados de tripulación coordinados vía ZIH en transporte terrestre asegurado (1h 35m por autopista costera).',
      crewLogisticsNoteEn:
        'Crew transfers coordinated via ZIH with bonded ground transport (1h 35m via coastal highway).',
    },
    bunkeringMarpol: {
      bunkerMethods: ['barge', 'truck', 'ex-pipe'],
      fuelGrades: ['VLSFO 0.5%', 'MGO / DMA 0.1%'],
      bunkerLeadTimeHours: 48,
      bunkerNotesEs:
        'Disponibilidad por barcaza en dársena/fondeadero y pipa en terminales multipropósito; PEMEX opera en terminal de fluidos.',
      bunkerNotesEn:
        'Barge supply inside basin/anchorage and road truck at multipurpose berths; PEMEX ex-pipe at fluid terminal.',
      freshWaterMethods: ['ex-pipe', 'truck'],
      freshWaterNotesEs: 'Tomas de agua en terminales de contenedores y graneles; pipa bajo coordinación previa.',
      freshWaterNotesEn: 'Shore hydrants at container/bulk terminals; road truck by prior arrangement.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Pipa vacío autorizada en muelle', methodEn: 'Authorized vacuum truck alongside' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor certificado bajo programación 24 h', methodEn: 'Certified vacuum truck (24 h notice)' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección diaria con certificación SENASICA', methodEn: 'Daily collection with SENASICA clearance' },
        { annex: 'Annex II (NLS Washings)', available: false, methodEs: 'Requiere proveedor foráneo especializado', methodEn: 'Requires out-of-port specialist contractor' },
      ],
      specialWorks: {
        hotWorkEs: 'Permiso Capitanía + ASIPONA + terminal con guardia contra incendio y monitoreo LEL.',
        hotWorkEn: 'Harbor Master + ASIPONA + terminal permit with fire watch and LEL monitoring.',
        divingInspectionEs: 'Aprobado en aguas calmas de canal interior/dársena; aviso mínimo 24 h.',
        divingInspectionEn: 'Approved in sheltered inner basin; 24 h advance notice required.',
        degassingCleaningEs: 'Solo en fondeadero exterior autorizado fuera de áreas restringidas.',
        degassingCleaningEn: 'Outer anchorage only outside restricted approach channels.',
      },
    },
  },

  mxalt: {
    portId: 'mxalt',
    seasonality: {
      waterDensityKgM3: 1025,
      waterType: 'seawater',
      waterNoteEs: 'Agua de mar plena (1024–1025 kg/m³) en dársenas artificiales sin descarga fluvial directa.',
      waterNoteEn: 'Full seawater (1024–1025 kg/m³) in artificial basins without direct river discharge.',
      tidalRangeM: 0.55,
      currentPeakKnots: 1.4,
      nortesOrWindSeasonEs: 'Noviembre a Marzo (Nortes de 35–50 kt; cierres breves por viento lateral en canal)',
      nortesOrWindSeasonEn: 'November to March (35–50 kt Nortes; brief closures for crosswinds in channel)',
      hurricaneOrSwellSeasonEs: 'Junio a Octubre (sistemas tropicales del Golfo Oeste)',
      hurricaneOrSwellSeasonEn: 'June to October (Western Gulf tropical systems)',
      operationalAdviceEs:
        'Buques de alto francobordo (Ro-Ro, contenedores, LNG) sensibles a vientos transversales >25 kt en canal de acceso.',
      operationalAdviceEn:
        'High-freeboard vessels (Ro-Ro, container, LNG) are sensitive to >25 kt crosswinds in entrance channel.',
      monthly: buildMonthlySeries([4.8, 4.0, 3.2, 1.5, 0.7, 0.9, 0.8, 1.3, 2.2, 3.0, 4.2, 4.6], 'gulf_nortes'),
    },
    intermodal: {
      airports: [
        {
          iata: 'TAM',
          name: 'Aeropuerto Internacional de Tampico (Gral. Fco. Javier Mina)',
          distanceKm: 26,
          driveMinutes: 30,
          international: true,
          notesEs: 'Vuelos directos a MEX, MTY y Houston (IAH); excelente para crew change internacional.',
          notesEn: 'Direct flights to MEX, MTY and Houston (IAH); ideal for international crew changes.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital Ángeles Tampico / Beneficencia Española',
          distanceKm: 28,
          driveMinutes: 32,
          emergencyPhone: '+52 833 115 0200',
          capabilityEs: 'Hospital de tercer nivel, UCI, traumatología y convenios con P&I Clubs.',
          capabilityEn: 'Tertiary private hospital, ICU, trauma and P&I Club billing agreements.',
        },
      ],
      railOperators: [
        {
          operator: 'Ferromex (GMXT)',
          corridorsEs: 'Acceso directo en terminales hacia Monterrey, San Luis Potosí, Saltillo y Bajío.',
          corridorsEn: 'On-dock rail to Monterrey, San Luis Potosí, Saltillo and Bajío.',
          onDockAccess: true,
        },
        {
          operator: 'CPKC de México',
          corridorsEs: 'Enlace intermodal al noreste industrial y cruce Laredo/Nuevo Laredo.',
          corridorsEn: 'Intermodal rail to northeastern industrial belt and Laredo gateway.',
          onDockAccess: true,
        },
      ],
      highwayCorridors: [
        {
          route: 'Carretera Federal Mex-180 / Mex-80',
          destinationsEs: 'Tampico, Ciudad Victoria, Monterrey, San Luis Potosí y Bajío.',
          destinationsEn: 'Tampico, Ciudad Victoria, Monterrey, San Luis Potosí and Bajío.',
        },
      ],
      crewLogisticsNoteEs:
        'Conectividad directa a Houston (IAH) vía TAM agiliza relevos de tripulación y repuestos aéreos.',
      crewLogisticsNoteEn:
        'Direct Houston (IAH) link via TAM accelerates crew rotations and urgent air-freight spares.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['truck', 'barge'],
      fuelGrades: ['VLSFO 0.5%', 'MGO / DMA 0.1%'],
      bunkerLeadTimeHours: 48,
      bunkerNotesEs: 'Suministro habitual por autotanque en terminales públicas/privadas; barcaza bajo programación.',
      bunkerNotesEn: 'Standard road-tanker bunkering at berths; barge supply by advance scheduling.',
      freshWaterMethods: ['ex-pipe', 'truck'],
      freshWaterNotesEs: 'Tomas de agua en terminales principales (ATP, IPM, petroquímicas) y pipa cisterna.',
      freshWaterNotesEn: 'Berth hydrants at major terminals (ATP, IPM, petrochemical) plus road truck.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Autotanque vacío autorizado en muelle', methodEn: 'Authorized vacuum tanker alongside' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor autorizado previa solicitud', methodEn: 'Authorized vacuum service on notice' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección segregada SENASICA/SEMARNAT', methodEn: 'Segregated SENASICA/SEMARNAT collection' },
        { annex: 'Annex II (NLS Washings)', available: true, methodEs: 'Disponible en clúster petroquímico (Vopak/TMA/Chemours)', methodEn: 'Available across petrochemical cluster (Vopak/TMA)' },
      ],
      specialWorks: {
        hotWorkEs: 'Permitido con autorización de Capitanía/ASIPONA y terminal; prohibido en terminales LNG y petroquímicas con operación activa.',
        hotWorkEn: 'Permitted with Harbor Master/ASIPONA/terminal sign-off; barred during active LNG/petrochemical ops.',
        divingInspectionEs: 'Viable en dársenas abrigadas con buzos certificados y aviso 24 h.',
        divingInspectionEn: 'Viable in sheltered basins with certified divers and 24 h notice.',
        degassingCleaningEs: 'Prohibido en recinto portuario; coordinar en zona de fondeo exterior.',
        degassingCleaningEn: 'Prohibited inside port; coordinate at outer anchorage.',
      },
    },
  },

  mxtam: {
    portId: 'mxtam',
    seasonality: {
      waterDensityKgM3: 1007,
      waterType: 'brackish',
      waterNoteEs:
        'Puerto fluvial sobre el río Pánuco (1000–1014 kg/m³). En época de avenidas jul–oct el agua es prácticamente dulce.',
      waterNoteEn:
        'River port on the Pánuco River (1000–1014 kg/m³). Near-fresh water during Jul–Oct river swells.',
      tidalRangeM: 0.5,
      currentPeakKnots: 4.0,
      nortesOrWindSeasonEs: 'Noviembre a Marzo (Nortes intensos en escolleras y barra del Pánuco)',
      nortesOrWindSeasonEn: 'November to March (Strong Nortes across Pánuco jetties and bar)',
      hurricaneOrSwellSeasonEs: 'Julio a Octubre (crecidas del río Pánuco con corrientes hasta 4 kt y azolve)',
      hurricaneOrSwellSeasonEn: 'July to October (Pánuco flooding with up to 4 kt currents and siltation)',
      operationalAdviceEs:
        'Verificar boletín batimétrico semanal de la barra del Pánuco y aplicar corrección FWA completa para salidas con carga pesada de acero o granel.',
      operationalAdviceEn:
        'Verify weekly Pánuco bar sounding bulletin and apply full FWA draft allowance for heavy steel/bulk sailings.',
      monthly: buildMonthlySeries([5.2, 4.3, 3.4, 1.5, 0.8, 1.2, 1.3, 1.8, 2.8, 3.4, 4.5, 5.0], 'gulf_nortes'),
    },
    intermodal: {
      airports: [
        {
          iata: 'TAM',
          name: 'Aeropuerto Internacional de Tampico',
          distanceKm: 11,
          driveMinutes: 18,
          international: true,
          notesEs: 'A menos de 20 min del recinto fiscal; vuelos a MEX, MTY y Houston (IAH).',
          notesEn: 'Under 20 min from port enclosure; flights to MEX, MTY and Houston (IAH).',
        },
      ],
      hospitals: [
        {
          name: 'Beneficencia Española de Tampico / Hospital Ángeles',
          distanceKm: 6,
          driveMinutes: 12,
          emergencyPhone: '+52 833 241 2300',
          capabilityEs: 'Atención de alta especialidad, UCI y experiencia continua con marinos.',
          capabilityEn: 'High-specialty private hospital, ICU and maritime crew experience.',
        },
      ],
      railOperators: [
        {
          operator: 'Ferromex (GMXT)',
          corridorsEs: 'Vías dentro del recinto portuario conectando hacia San Luis Potosí, Monterrey y Aguascalientes.',
          corridorsEn: 'On-dock rail connecting to San Luis Potosí, Monterrey and Aguascalientes.',
          onDockAccess: true,
        },
      ],
      highwayCorridors: [
        {
          route: 'Mex-80 / Mex-180 / Autopista Tampico–Tuxpan',
          destinationsEs: 'Monterrey, San Luis Potosí, Bajío, Tuxpan y Veracruz.',
          destinationsEn: 'Monterrey, San Luis Potosí, Bajío, Tuxpan and Veracruz.',
        },
      ],
      crewLogisticsNoteEs:
        'Excelente infraestructura hotelera, médica y aérea en Tampico para relevos y reparaciones a flote.',
      crewLogisticsNoteEn:
        'Strong local medical, hotel and air links in Tampico for crew changes and afloat repairs.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['truck', 'ex-pipe', 'barge'],
      fuelGrades: ['VLSFO 0.5%', 'MGO / DMA 0.1%'],
      bunkerLeadTimeHours: 36,
      bunkerNotesEs: 'Suministro por pipa en muelles fiscales y ex-pipe PEMEX en Ciudad Madero.',
      bunkerNotesEn: 'Road tanker at fiscal berths and PEMEX ex-pipe at Ciudad Madero terminals.',
      freshWaterMethods: ['ex-pipe', 'truck'],
      freshWaterNotesEs: 'Agua potable disponible en muelles 1–9 del recinto fiscal y por pipa en terminales privadas.',
      freshWaterNotesEn: 'Potable water hydrants at fiscal berths 1–9 and truck delivery at private piers.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Camión vacío autorizado en muelle', methodEn: 'Authorized vacuum truck alongside' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor certificado en muelle', methodEn: 'Certified vacuum service alongside' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección certificada SENASICA/SEMARNAT', methodEn: 'Certified SENASICA/SEMARNAT collection' },
        { annex: 'Annex II (NLS Washings)', available: false, methodEs: 'Bajo coordinación con gestores de Altamira', methodEn: 'Coordinated via Altamira specialist contractors' },
      ],
      specialWorks: {
        hotWorkEs: 'Factible en muelles comerciales con permiso Capitanía/ASIPONA; astilleros locales disponibles en margen del Pánuco.',
        hotWorkEn: 'Feasible at commercial berths with Harbor Master/ASIPONA permit; local shipyards along Pánuco banks.',
        divingInspectionEs: 'Baja visibilidad frecuente por turbidez del río Pánuco; confirmar condiciones con buzos locales.',
        divingInspectionEn: 'Frequent low visibility from Pánuco river silt; confirm clarity with local dive team.',
        degassingCleaningEs: 'Solo en fondeadero exterior autorizado.',
        degassingCleaningEn: 'Outer anchorage only with prior approval.',
      },
    },
  },

  mxtux: {
    portId: 'mxtux',
    seasonality: {
      waterDensityKgM3: 1010,
      waterType: 'brackish',
      waterNoteEs:
        'Agua salobre en el río Tuxpan (1004–1016 kg/m³); agua de mar plena (1025) en monoboyas costa afuera.',
      waterNoteEn:
        'Brackish water inside Tuxpan River (1004–1016 kg/m³); full seawater (1025) at offshore SPM buoys.',
      tidalRangeM: 0.55,
      currentPeakKnots: 3.2,
      nortesOrWindSeasonEs: 'Noviembre a Marzo (Nortes cierran primero monoboyas offshore y posteriormente barra del río)',
      nortesOrWindSeasonEn: 'November to March (Nortes suspend offshore SPMs first, then river bar)',
      hurricaneOrSwellSeasonEs: 'Julio a Octubre (lluvias en sierra de Puebla elevan corriente del río Tuxpan)',
      hurricaneOrSwellSeasonEn: 'July to October (inland rains increase Tuxpan river discharge currents)',
      operationalAdviceEs:
        'Monoboyas offshore (PEMEX/Olmeca/Monterrey) detienen amarre con oleaje >1.8 m; terminales de río (TPT/TMT) operan con mayor abrigo.',
      operationalAdviceEn:
        'Offshore SPMs halt mooring when swell exceeds 1.8 m; river berths (TPT/TMT) enjoy better shelter.',
      monthly: buildMonthlySeries([5.5, 4.6, 3.6, 1.6, 0.7, 1.0, 0.9, 1.5, 2.4, 3.5, 4.8, 5.4], 'gulf_nortes'),
    },
    intermodal: {
      airports: [
        {
          iata: 'PAZ',
          name: 'Aeropuerto Nacional El Tajín (Poza Rica)',
          distanceKm: 48,
          driveMinutes: 45,
          international: false,
          notesEs: 'Aeropuerto regional más cercano; operación chárter y conexión nacional limitada.',
          notesEn: 'Closest regional airport; charter & limited domestic service.',
        },
        {
          iata: 'MEX',
          name: 'Aeropuerto Internacional de la Ciudad de México / AIFA (NLU)',
          distanceKm: 285,
          driveMinutes: 195,
          international: true,
          notesEs: 'Autopista México–Tuxpan (3h 15m) es la ruta principal para crew change internacional.',
          notesEn: 'Mexico–Tuxpan tollway (3h 15m) is the primary international crew change corridor.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital Civil Emilio Alcázar / Clínica Tuxpan',
          distanceKm: 9,
          driveMinutes: 15,
          emergencyPhone: '+52 783 834 0455',
          capabilityEs: 'Urgencias 24/7 y estabilización; casos de alta complejidad se trasladan a Tampico o CDMX.',
          capabilityEn: '24/7 ER & stabilization; tertiary cases transfer to Tampico or Mexico City.',
        },
      ],
      railOperators: [
        {
          operator: 'Sin acceso ferroviario directo al recinto',
          corridorsEs: 'Conectividad terrestre 100% carretera vía autopista 132D hacia el Valle de México.',
          corridorsEn: '100% road-connected via 132D toll highway to Mexico City metropolitan valley.',
          onDockAccess: false,
        },
      ],
      highwayCorridors: [
        {
          route: 'Autopista México–Tuxpan (Mex-132D)',
          destinationsEs: 'Puerto más cercano al Valle de México (290 km a CDMX), Pachuca y Puebla.',
          destinationsEn: 'Closest Gulf port to Mexico City (290 km), Pachuca and Puebla.',
        },
        {
          route: 'Autopista Tuxpan–Tampico (Mex-180D)',
          destinationsEs: 'Tampico, Altamira y Poza Rica / Veracruz.',
          destinationsEn: 'Tampico, Altamira, Poza Rica and Veracruz.',
        },
      ],
      crewLogisticsNoteEs:
        'Para relevos internacionales de tripulación, coordinar traslado privado directo desde/hacia MEX o TAM.',
      crewLogisticsNoteEn:
        'For international crew changes, arrange bonded private transfer directly from/to MEX or TAM.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['truck'],
      fuelGrades: ['MGO / DMA 0.1%', 'VLSFO 0.5% (programado)'],
      bunkerLeadTimeHours: 48,
      bunkerNotesEs: 'Suministro por pipa autorizada en muelles del río; no disponible en monoboyas offshore.',
      bunkerNotesEn: 'Road-tanker delivery at river berths; unavailable at offshore SPM buoys.',
      freshWaterMethods: ['truck', 'ex-pipe'],
      freshWaterNotesEs: 'Tomas de agua en TPT y suministro por pipa cisterna en terminales privadas del río.',
      freshWaterNotesEn: 'Hydrants at TPT and road-tanker supply across river terminals.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Pipa vacío autorizada en muelles del río', methodEn: 'Authorized vacuum truck at river berths' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Servicio vactor en muelle bajo aviso 24 h', methodEn: 'Vacuum tanker at berth (24 h notice)' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección certificada en muelle', methodEn: 'Certified berthside collection' },
        { annex: 'Annex II (NLS Washings)', available: false, methodEs: 'No disponible de forma local regular', methodEn: 'Not regularly available locally' },
      ],
      specialWorks: {
        hotWorkEs: 'Requiere permiso Capitanía/ASIPONA; estrictamente prohibido en terminales de hidrocarburos y monoboyas.',
        hotWorkEn: 'Harbor Master/ASIPONA permit required; strictly prohibited at hydrocarbon piers & SPMs.',
        divingInspectionEs: 'Sujeto a visibilidad del río Tuxpan y paro de maniobras; permiso 24 h.',
        divingInspectionEn: 'Subject to river visibility and halt of ops; 24 h permit.',
        degassingCleaningEs: 'Prohibido dentro del río; únicamente en fondeadero exterior.',
        degassingCleaningEn: 'Prohibited inside river; outer anchorage only.',
      },
    },
  },

  mxver: {
    portId: 'mxver',
    seasonality: {
      waterDensityKgM3: 1025,
      waterType: 'seawater',
      waterNoteEs: 'Agua de mar plena (1025 kg/m³) tanto en Bahía Sur como en Bahía Norte.',
      waterNoteEn: 'Full seawater (1025 kg/m³) across both South Bay and North Bay expansions.',
      tidalRangeM: 0.65,
      currentPeakKnots: 1.5,
      nortesOrWindSeasonEs: 'Octubre a Marzo (eventos de Norte muy intensos, rachas 45–65 kt; cierres frecuentes)',
      nortesOrWindSeasonEn: 'October to March (severe Nortes with 45–65 kt gusts causing frequent closures)',
      hurricaneOrSwellSeasonEs: 'Junio a Noviembre (sistemas tropicales del Golfo de México)',
      hurricaneOrSwellSeasonEn: 'June to November (Gulf of Mexico tropical storms)',
      operationalAdviceEs:
        'Veracruz registra los eventos de Norte más intensos del Golfo; contemplar buffer de 24–48 h en itinerarios de nov–feb y reforzar cabos en Bahía Norte.',
      operationalAdviceEn:
        'Veracruz experiences the Gulf’s strongest Nortes; build 24–48 h schedule buffer Nov–Feb and double mooring lines in North Bay.',
      monthly: buildMonthlySeries([6.8, 5.5, 4.4, 2.0, 0.8, 1.0, 0.9, 1.4, 2.3, 4.0, 5.8, 6.5], 'gulf_nortes'),
    },
    intermodal: {
      airports: [
        {
          iata: 'VER',
          name: 'Aeropuerto Internacional Heriberto Jara Corona (Veracruz)',
          distanceKm: 12,
          driveMinutes: 20,
          international: true,
          notesEs: 'Alta frecuencia a MEX, MTY, GDL y vuelos directos a Houston (IAH); excelente para crew change.',
          notesEn: 'High-frequency flights to MEX, MTY, GDL and Houston (IAH); premier crew change hub.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital Español de Veracruz / Star Médica Veracruz',
          distanceKm: 5.5,
          driveMinutes: 14,
          emergencyPhone: '+52 229 932 1001',
          capabilityEs: 'Hospital privado de tercer nivel, UCI, cardiología, trauma y enlace P&I 24/7.',
          capabilityEn: 'Tertiary private hospital, ICU, cardiology, trauma and 24/7 P&I liaison.',
        },
      ],
      railOperators: [
        {
          operator: 'Ferrosur (GMXT)',
          corridorsEs: 'Ferrocarril directo en muelle (Bahía Sur y Norte) hacia Puebla, Valle de México y Bajío.',
          corridorsEn: 'Direct on-dock rail (South & North Bay) to Puebla, Mexico City & Bajío.',
          onDockAccess: true,
        },
        {
          operator: 'CPKC de México',
          corridorsEs: 'Derechos de paso y servicio intermodal directo al corredor centro-norte y frontera.',
          corridorsEn: 'Trackage rights & direct intermodal service to central-north corridor and US border.',
          onDockAccess: true,
        },
      ],
      highwayCorridors: [
        {
          route: 'Autopista 150D (Veracruz–Córdoba–Puebla–CDMX)',
          destinationsEs: 'Corredor industrial Puebla, Tlaxcala, Valle de México y Bajío.',
          destinationsEn: 'Puebla, Tlaxcala, Mexico City and Bajío industrial corridor.',
        },
        {
          route: 'Libramiento Portuario Km 13.5 / Mex-180',
          destinationsEs: 'Acceso exclusivo de carga pesada hacia Xalapa, Cardel y Coatzacoalcos.',
          destinationsEn: 'Dedicated heavy-truck bypass to Xalapa, Cardel and Coatzacoalcos.',
        },
      ],
      crewLogisticsNoteEs:
        'Delegación completa de INM, Aduana y Sanidad Internacional; hotelería internacional y vuelos a IAH/MEX a 20 minutos.',
      crewLogisticsNoteEn:
        'Full INM, Customs & Port Health presence; international hotels and IAH/MEX flights 20 min away.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['barge', 'truck', 'ex-pipe'],
      fuelGrades: ['VLSFO 0.5%', 'MGO / DMA 0.1%', 'Lubricants'],
      bunkerLeadTimeHours: 36,
      bunkerNotesEs: 'Suministro por pipa en muelles comerciales, barcaza en bahía y ex-pipe en terminal de hidrocarburos.',
      bunkerNotesEn: 'Road tanker at commercial berths, barge in bay, and ex-pipe at hydrocarbon terminal.',
      freshWaterMethods: ['ex-pipe', 'truck'],
      freshWaterNotesEs: 'Red de tomas de agua potable en Bahía Sur y Bahía Norte + pipas autorizadas.',
      freshWaterNotesEn: 'Potable water hydrants across South & North Bay plus licensed road tankers.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Camión vacío / barcaza autorizada', methodEn: 'Authorized vacuum truck / barge' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor certificado 24/7 en muelle', methodEn: '24/7 certified vacuum truck alongside' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección segregada SENASICA/SEMARNAT', methodEn: 'Segregated SENASICA/SEMARNAT collection' },
        { annex: 'Annex II (NLS Washings)', available: true, methodEs: 'Gestores especializados autorizados en terminales de fluidos', methodEn: 'Authorized specialist contractors at liquid terminals' },
      ],
      specialWorks: {
        hotWorkEs: 'Permitido con autorización de Capitanía/ASIPONA y terminal; astillero Hutchison Talleres Navales (TNG) disponible para dique seco.',
        hotWorkEn: 'Permitted with Harbor Master/ASIPONA/terminal approval; TNG drydock shipyard available on-site.',
        divingInspectionEs: 'Aprobado en aguas interiores protegidas con buzos certificados (aviso 24 h).',
        divingInspectionEn: 'Approved in sheltered inner basins with certified divers (24 h notice).',
        degassingCleaningEs: 'Solo en fondeadero exterior designado fuera de arrecifes protegidos.',
        degassingCleaningEn: 'Designated outer anchorage only, clear of protected reef zones.',
      },
    },
  },

  mxdob: {
    portId: 'mxdob',
    seasonality: {
      waterDensityKgM3: 1020,
      waterType: 'brackish',
      waterNoteEs: 'Agua marino-salobre (1018–1024 kg/m³) influenciada por lluvias tropicales de Tabasco; 1025 en monoboyas.',
      waterNoteEn: 'Marine-brackish (1018–1024 kg/m³) influenced by Tabasco rainfall; 1025 at offshore SPMs.',
      tidalRangeM: 0.6,
      currentPeakKnots: 1.9,
      nortesOrWindSeasonEs: 'Noviembre a Marzo (Nortes restringen operación de monoboyas de crudo y lanchas offshore)',
      nortesOrWindSeasonEn: 'November to March (Nortes restrict offshore crude SPMs and supply boats)',
      hurricaneOrSwellSeasonEs: 'Agosto a Octubre (turbonadas y sistemas tropicales en Sonda de Campeche)',
      hurricaneOrSwellSeasonEn: 'August to October (squalls and tropical systems in Bay of Campeche)',
      operationalAdviceEs:
        'Las monoboyas de exportación de crudo suspenden amarre con oleaje >2.0 m; el puerto industrial comercial mantiene operación resguardada.',
      operationalAdviceEn:
        'Offshore crude SPMs suspend mooring above 2.0 m swell; sheltered commercial basin stays operable longer.',
      monthly: buildMonthlySeries([5.2, 4.2, 3.3, 1.4, 0.7, 1.1, 1.0, 1.6, 2.7, 3.6, 4.6, 5.1], 'campeche_offshore'),
    },
    intermodal: {
      airports: [
        {
          iata: 'VSA',
          name: 'Aeropuerto Internacional de Villahermosa',
          distanceKm: 85,
          driveMinutes: 75,
          international: true,
          notesEs: 'Principal puerta aérea para personal offshore, crew change y conexión a MEX / Houston (IAH).',
          notesEn: 'Primary air gateway for offshore crews, crew changes and MEX / Houston (IAH) links.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital General de Paraíso / Hospital Ángeles Villahermosa',
          distanceKm: 6,
          driveMinutes: 12,
          emergencyPhone: '+52 933 333 1140',
          capabilityEs: 'Estabilización en Paraíso (12 min) y hospital de tercer nivel en Villahermosa (75 min).',
          capabilityEn: 'Stabilization in Paraíso (12 min) and tertiary care in Villahermosa (75 min).',
        },
      ],
      railOperators: [
        {
          operator: 'Ramal ferroviario Estación Chontalpa–Dos Bocas (en integración)',
          corridorsEs: 'Conexión proyectada al Corredor Interoceánico (Línea FA); operación actual vía carretera.',
          corridorsEn: 'Planned spur to Interoceanic Corridor (Line FA); current haulage via highway.',
          onDockAccess: false,
        },
      ],
      highwayCorridors: [
        {
          route: 'Carretera Paraíso–Comalcalco–Villahermosa (Mex-187 / Mex-180)',
          destinationsEs: 'Villahermosa, Cárdenas, Coatzacoalcos y Ciudad del Carmen.',
          destinationsEn: 'Villahermosa, Cárdenas, Coatzacoalcos and Ciudad del Carmen.',
        },
      ],
      crewLogisticsNoteEs:
        'Alta rotación de tripulaciones offshore y petroleras; helicópteros PEMEX y transporte asegurado desde VSA.',
      crewLogisticsNoteEn:
        'High offshore & tanker crew rotation; PEMEX heliport and bonded ground transfers from VSA.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['truck', 'ex-pipe'],
      fuelGrades: ['MGO / DMA 0.1%', 'VLSFO 0.5% (sujeto a programación)'],
      bunkerLeadTimeHours: 48,
      bunkerNotesEs: 'Diésel marino por pipa en muelles comerciales/offshore; no hay suministro de combustible en monoboyas de crudo.',
      bunkerNotesEn: 'MGO by truck at commercial/offshore berths; bunkering prohibited at crude SPM buoys.',
      freshWaterMethods: ['ex-pipe', 'truck'],
      freshWaterNotesEs: 'Tomas de agua en muelles de abastecimiento offshore y pipa en terminal comercial.',
      freshWaterNotesEn: 'Hydrants at offshore supply berths and road tanker at commercial quay.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Camión vacío SEMARNAT en muelle', methodEn: 'SEMARNAT vacuum truck at berth' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor autorizado en muelle', methodEn: 'Authorized vacuum truck alongside' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección segregada con manifiesto', methodEn: 'Segregated collection with manifest' },
        { annex: 'Annex II (NLS Washings)', available: false, methodEs: 'Coordinación especial vía Coatzacoalcos', methodEn: 'Special arrangement via Coatzacoalcos' },
      ],
      specialWorks: {
        hotWorkEs: 'Estrictamente prohibido en área PEMEX/Refinería Olmeca y monoboyas; en recinto comercial solo con permiso escrito.',
        hotWorkEn: 'Strictly barred in PEMEX/Olmeca Refinery & SPM zones; written permit required at commercial piers.',
        divingInspectionEs: 'Permitido para inspección de barcos offshore con protocolo IMCA y aviso 24 h.',
        divingInspectionEn: 'Permitted for offshore vessels under IMCA protocol with 24 h notice.',
        degassingCleaningEs: 'Prohibido en terminal; únicamente fuera de zona de seguridad petrolera.',
        degassingCleaningEn: 'Prohibited at terminal; only outside offshore oil exclusion zone.',
      },
    },
  },

  mxcar: {
    portId: 'mxcar',
    seasonality: {
      waterDensityKgM3: 1020,
      waterType: 'brackish',
      waterNoteEs: 'Agua salobre (1016–1024 kg/m³) en canal de Laguna de Términos por intercambio estuarino.',
      waterNoteEn: 'Brackish water (1016–1024 kg/m³) in Laguna de Términos entrance channel.',
      tidalRangeM: 0.6,
      currentPeakKnots: 2.6,
      nortesOrWindSeasonEs: 'Noviembre a Marzo (Nortes frecuentes cierran navegación a embarcaciones de apoyo offshore)',
      nortesOrWindSeasonEn: 'November to March (Frequent Nortes close navigation for offshore supply vessels)',
      hurricaneOrSwellSeasonEs: 'Agosto a Octubre (turbonadas y sistemas tropicales Sonda de Campeche)',
      hurricaneOrSwellSeasonEn: 'August to October (Bay of Campeche squalls & tropical storms)',
      operationalAdviceEs:
        'Tráfico intenso de embarcaciones offshore (OSV/AHTS) y corrientes de marea en Boca del Carmen; mantener escucha continua VHF Canal 16/12.',
      operationalAdviceEn:
        'Heavy OSV/AHTS traffic and tidal currents at Boca del Carmen; maintain strict VHF Ch 16/12 watch.',
      monthly: buildMonthlySeries([5.0, 4.0, 3.2, 1.3, 0.6, 1.0, 0.9, 1.5, 2.6, 3.4, 4.4, 4.9], 'campeche_offshore'),
    },
    intermodal: {
      airports: [
        {
          iata: 'CME',
          name: 'Aeropuerto Internacional de Ciudad del Carmen',
          distanceKm: 6,
          driveMinutes: 12,
          international: true,
          notesEs: 'A 12 min del puerto; centro heliportuario más grande de Latinoamérica + vuelos diarios a MEX y VSA.',
          notesEn: '12 min from port; Latin America’s largest offshore heliport + daily MEX/VSA flights.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital General de PEMEX / Clínica CESAT Ciudad del Carmen',
          distanceKm: 5,
          driveMinutes: 10,
          emergencyPhone: '+52 938 382 1500',
          capabilityEs: 'Medicina hiperbárica (cámara de descompresión), trauma offshore y urgencias 24/7.',
          capabilityEn: 'Hyperbaric decompression chamber, offshore trauma and 24/7 ER.',
        },
      ],
      railOperators: [
        {
          operator: 'Sin acceso ferroviario en la isla',
          corridorsEs: 'Logística conectada por carretera Mex-180 (Puentes Zacatal y La Unidad).',
          corridorsEn: 'Island logistics connected via Mex-180 highway (Zacatal & La Unidad bridges).',
          onDockAccess: false,
        },
      ],
      highwayCorridors: [
        {
          route: 'Carretera Costera Mex-180',
          destinationsEs: 'Villahermosa / Frontera al oeste y Champotón / Campeche / Mérida al este.',
          destinationsEn: 'Villahermosa / Frontera west and Champotón / Campeche / Mérida east.',
        },
      ],
      crewLogisticsNoteEs:
        'Puerto especializado en relevo de tripulaciones offshore y plataformas (INM/Capitanía con gran agilidad operativa).',
      crewLogisticsNoteEn:
        'Specialized offshore & rig crew-change hub with streamlined INM/Harbor Master processing.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['ex-pipe', 'truck', 'barge'],
      fuelGrades: ['MGO / DMA 0.1%', 'Lubricants offshore'],
      bunkerLeadTimeHours: 24,
      bunkerNotesEs: 'Alta disponibilidad de diésel marino (MGO) en muelles de abastecimiento y pipas certificadas.',
      bunkerNotesEn: 'High availability of marine gasoil (MGO) via dock manifolds and certified road tankers.',
      freshWaterMethods: ['ex-pipe', 'truck'],
      freshWaterNotesEs: 'Tomas de agua potable en dársenas de abastecimiento offshore 24/7.',
      freshWaterNotesEn: '24/7 potable water hydrants across offshore supply basins.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Recolección continua por camión vacío autorizado', methodEn: 'Continuous authorized vacuum truck service' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor autorizado 24/7 en muelle', methodEn: '24/7 authorized vacuum truck alongside' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección certificada y manejo de residuos peligrosos offshore', methodEn: 'Certified garbage & offshore hazmat collection' },
        { annex: 'Annex II (NLS Washings)', available: true, methodEs: 'Manejo de fluidos de perforación/lodos con gestores certificados', methodEn: 'Drilling muds & fluid washings via licensed contractors' },
      ],
      specialWorks: {
        hotWorkEs: 'Amplia disponibilidad de talleres navales y permiso Capitanía/ASIPONA en muelles de reparación.',
        hotWorkEn: 'Extensive naval workshops and Harbor Master/ASIPONA permits at repair quays.',
        divingInspectionEs: 'Alto ecosistema de empresas de buceo industrial certificadas IMCA en la isla.',
        divingInspectionEn: 'Strong local ecosystem of IMCA-certified commercial diving firms.',
        degassingCleaningEs: 'Autorizado únicamente en áreas designadas con certificado Gas-Free.',
        degassingCleaningEn: 'Authorized only in designated zones with Gas-Free certificate.',
      },
    },
  },

  mxpro: {
    portId: 'mxpro',
    seasonality: {
      waterDensityKgM3: 1025,
      waterType: 'seawater',
      waterNoteEs: 'Agua de mar plena (1025 kg/m³) en terminal remota a 6.5 km mar adentro.',
      waterNoteEn: 'Full seawater (1025 kg/m³) at remote offshore terminal 6.5 km seaward.',
      tidalRangeM: 0.7,
      currentPeakKnots: 1.5,
      nortesOrWindSeasonEs: 'Noviembre a Marzo (Nortes levantan marejada abierta sobre el viaducto y canal de acceso)',
      nortesOrWindSeasonEn: 'November to March (Nortes create open swell across viaduct and approach channel)',
      hurricaneOrSwellSeasonEs: 'Agosto a Octubre (sistemas tropicales del Canal de Yucatán y Golfo)',
      hurricaneOrSwellSeasonEn: 'August to October (Yucatán Channel & Gulf tropical storms)',
      operationalAdviceEs:
        'Restricción estricta de calado (9.75 m actual en proceso de dragado/ampliación) y prioridad de ventana para cruceros en muelle 6/7.',
      operationalAdviceEn:
        'Strict draft ceiling (9.75 m prior to dredging expansion) and priority berthing windows for cruise ships at piers 6/7.',
      monthly: buildMonthlySeries([4.0, 3.2, 2.5, 1.1, 0.5, 1.0, 0.8, 1.6, 2.8, 3.2, 3.6, 3.9], 'caribbean'),
    },
    intermodal: {
      airports: [
        {
          iata: 'MID',
          name: 'Aeropuerto Internacional de Mérida (Manuel Crescencio Rejón)',
          distanceKm: 44,
          driveMinutes: 45,
          international: true,
          notesEs: 'Excelente conectividad nacional e internacional (MEX, MTY, MIA, IAH, DFW).',
          notesEn: 'Strong domestic & international links (MEX, MTY, MIA, IAH, DFW).',
        },
      ],
      hospitals: [
        {
          name: 'Hospital Faro del Mayab / Star Médica Mérida',
          distanceKm: 34,
          driveMinutes: 35,
          emergencyPhone: '+52 999 689 4500',
          capabilityEs: 'Hospitales de tercer nivel acreditados para evacuación médica de cruceros y mercantes.',
          capabilityEn: 'Accredited tertiary hospitals experienced in cruise and merchant ship Medevac.',
        },
      ],
      railOperators: [
        {
          operator: 'Tren Maya Carga / Enlace Poxilá–Progreso (en desarrollo)',
          corridorsEs: 'Operación intermodal carretera actual hacia Mérida, Campeche y Cancún; ramal ferroviario en expansión.',
          corridorsEn: 'Current highway haulage to Mérida, Campeche & Cancún; freight rail spur under expansion.',
          onDockAccess: false,
        },
      ],
      highwayCorridors: [
        {
          route: 'Autopista Mérida–Progreso (Mex-261)',
          destinationsEs: 'Mérida, corredor industrial Umán/Hunucmá, Cancún (Mex-180D) y Campeche.',
          destinationsEn: 'Mérida, Umán/Hunucmá industrial park, Cancún (Mex-180D) and Campeche.',
        },
      ],
      crewLogisticsNoteEs:
        'Fácil acceso aéreo vía MID con hoteles y servicios de migración acostumbrados a cruceros y graneles.',
      crewLogisticsNoteEn:
        'Easy air access via MID with immigration & hospitality geared for cruise and cargo crews.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['truck'],
      fuelGrades: ['MGO / DMA 0.1%', 'VLSFO 0.5% (programación 72 h)'],
      bunkerLeadTimeHours: 48,
      bunkerNotesEs: 'Suministro por pipa autorizada sobre viaducto hacia terminal remota; coordinar horarios de tránsito.',
      bunkerNotesEn: 'Authorized road-tanker delivery along 6.5 km viaduct; coordinate bridge transit windows.',
      freshWaterMethods: ['ex-pipe', 'truck'],
      freshWaterNotesEs: 'Tomas de agua potable en terminales de cruceros, contenedores y graneles.',
      freshWaterNotesEn: 'Potable water hydrants at cruise, container and bulk piers.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Camión vacío autorizado en muelle', methodEn: 'Authorized vacuum truck alongside' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor certificado en terminal remota', methodEn: 'Certified vacuum service at remote pier' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección segregada SENASICA/SEMARNAT', methodEn: 'Segregated SENASICA/SEMARNAT collection' },
        { annex: 'Annex II (NLS Washings)', available: false, methodEs: 'No disponible localmente', methodEn: 'Not available locally' },
      ],
      specialWorks: {
        hotWorkEs: 'Requiere permiso Capitanía/ASIPONA; restringido en días de arribo simultáneo de cruceros.',
        hotWorkEn: 'Harbor Master/ASIPONA permit required; restricted during peak cruise calls.',
        divingInspectionEs: 'Buena visibilidad subacuática; requiere aviso 24 h y paro de propulsión.',
        divingInspectionEn: 'Good underwater visibility; 24 h notice and propulsion lockout required.',
        degassingCleaningEs: 'Prohibido en terminal remota; solo en fondeadero exterior.',
        degassingCleaningEn: 'Prohibited at remote pier; outer anchorage only.',
      },
    },
  },

  mxman: {
    portId: 'mxman',
    seasonality: {
      waterDensityKgM3: 1025,
      waterType: 'seawater',
      waterNoteEs: 'Agua de mar plena (1025 kg/m³) en Bahía de Manzanillo y Laguna de San Pedrito.',
      waterNoteEn: 'Full seawater (1025 kg/m³) across Manzanillo Bay and San Pedrito basin.',
      tidalRangeM: 0.95,
      currentPeakKnots: 1.2,
      nortesOrWindSeasonEs: 'Noviembre a Mayo (clima seco, vientos suaves, operatividad >97%)',
      nortesOrWindSeasonEn: 'November to May (dry season, light winds, >97% uptime)',
      hurricaneOrSwellSeasonEs: 'Junio a Octubre (ciclones tropicales Pacífico Central y marejada S/SW)',
      hurricaneOrSwellSeasonEn: 'June to October (Central Pacific hurricanes and S/SW swell)',
      operationalAdviceEs:
        'Principal puerto de contenedores de México; prever alta congestión de fondeadero y turnos estrictos de atraque. Operatividad climática muy alta salvo paso de ciclón directo.',
      operationalAdviceEn:
        'Mexico’s #1 container gateway; plan for anchorage congestion and strict berth windows. High weather uptime except during direct cyclone passages.',
      monthly: buildMonthlySeries([0.2, 0.2, 0.2, 0.3, 0.5, 1.5, 1.7, 2.3, 2.8, 2.1, 0.4, 0.2], 'pacific_central'),
    },
    intermodal: {
      airports: [
        {
          iata: 'ZLO',
          name: 'Aeropuerto Internacional Playa de Oro (Manzanillo)',
          distanceKm: 42,
          driveMinutes: 45,
          international: true,
          notesEs: 'Vuelos a MEX, Houston (IAH), Phoenix, Los Ángeles y Canadá en temporada.',
          notesEn: 'Flights to MEX, Houston (IAH), Phoenix, LAX and seasonal Canadian routes.',
        },
        {
          iata: 'GDL',
          name: 'Aeropuerto Internacional de Guadalajara',
          distanceKm: 290,
          driveMinutes: 210,
          international: true,
          notesEs: 'Hub internacional mayor (3.5 h por autopista) para tripulaciones con conexiones Asia/Europa.',
          notesEn: 'Major international hub (3.5 h via tollway) for Asia/Europe crew itineraries.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital Echauri / Hospital Naval de Manzanillo',
          distanceKm: 6,
          driveMinutes: 14,
          emergencyPhone: '+52 314 333 2210',
          capabilityEs: 'Urgencias 24/7, traumatología y enlace directo de evacuación a Guadalajara.',
          capabilityEn: '24/7 ER, trauma care and direct Medevac referral to Guadalajara.',
        },
      ],
      railOperators: [
        {
          operator: 'Ferromex (GMXT)',
          corridorsEs: 'Acceso ferroviario intermodal en terminales (SSA, Contecon, OCUPA) hacia Guadalajara, Bajío, Monterrey y CDMX.',
          corridorsEn: 'On-dock double-stack rail (SSA, Contecon, OCUPA) to Guadalajara, Bajío, Monterrey & CDMX.',
          onDockAccess: true,
        },
      ],
      highwayCorridors: [
        {
          route: 'Autopista Manzanillo–Colima–Guadalajara (Mex-54D)',
          destinationsEs: 'Colima, Guadalajara, Aguascalientes, León, Querétaro y Valle de México.',
          destinationsEn: 'Colima, Guadalajara, Aguascalientes, León, Querétaro and Mexico City.',
        },
      ],
      crewLogisticsNoteEs:
        'Gran volumen de relevos de tripulación de líneas navieras; coordinar transporte ZLO/GDL y citas INM con 72 h.',
      crewLogisticsNoteEn:
        'High container-line crew-change volume; coordinate ZLO/GDL transfers and INM clearances 72 h ahead.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['barge', 'truck', 'ex-pipe'],
      fuelGrades: ['VLSFO 0.5%', 'MGO / DMA 0.1%', 'HSFO (bajo solicitud)', 'Lubricants'],
      bunkerLeadTimeHours: 48,
      bunkerNotesEs: 'Principal hub de bunkering del Pacífico mexicano por barcaza en bahía/muelle y pipa en terminales.',
      bunkerNotesEn: 'Premier Pacific Mexico bunkering hub via barge in bay/berth and road tanker.',
      freshWaterMethods: ['ex-pipe', 'barge', 'truck'],
      freshWaterNotesEs: 'Agua potable disponible por toma en muelles, pipa y barcaza en fondeadero.',
      freshWaterNotesEn: 'Potable water via berth hydrants, truck and anchorage barge.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Barcaza o camión vacío autorizado 24/7', methodEn: '24/7 authorized barge or vacuum truck' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor certificado en muelle', methodEn: 'Certified vacuum service alongside' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección 24/7 con certificado SENASICA/SEMARNAT', methodEn: '24/7 SENASICA/SEMARNAT certified collection' },
        { annex: 'Annex II (NLS Washings)', available: true, methodEs: 'Mediante contratistas especializados en terminal de líquidos', methodEn: 'Via specialist contractors at liquid terminal' },
      ],
      specialWorks: {
        hotWorkEs: 'Requiere permiso Capitanía/ASIPONA y terminal; prohibido en áreas de carga IMDG/contenedores refrigerados.',
        hotWorkEn: 'Harbor Master/ASIPONA/terminal permit required; barred near IMDG stacks.',
        divingInspectionEs: 'Amplia disponibilidad de buzos certificados para limpieza de casco e inspección en fondeadero/muelle.',
        divingInspectionEn: 'Certified diving teams widely available for UWILD/hull cleaning at anchorage/berth.',
        degassingCleaningEs: 'Solo en fondeadero exterior autorizado.',
        degassingCleaningEn: 'Authorized outer anchorage only.',
      },
    },
  },

  mxpva: {
    portId: 'mxpva',
    seasonality: {
      waterDensityKgM3: 1025,
      waterType: 'seawater',
      waterNoteEs: 'Agua de mar plena (1025 kg/m³) en Bahía de Banderas con aguas muy abrigadas.',
      waterNoteEn: 'Full seawater (1025 kg/m³) inside sheltered Bahía de Banderas.',
      tidalRangeM: 1.0,
      currentPeakKnots: 1.0,
      nortesOrWindSeasonEs: 'Noviembre a Mayo (excelentes condiciones turísticas y mar calmo)',
      nortesOrWindSeasonEn: 'November to May (calm seas, prime cruise operating window)',
      hurricaneOrSwellSeasonEs: 'Agosto a Octubre (ciclones Pacífico Central y marejada SW)',
      hurricaneOrSwellSeasonEn: 'August to October (Central Pacific cyclones & SW swell)',
      operationalAdviceEs:
        'Puerto enfocado 100% en cruceros internacionales y turismo náutico; cumplir estrictamente horarios de atraque y protocolos ambientales de Bahía de Banderas.',
      operationalAdviceEn:
        'Cruise and marine-tourism port; strictly observe berth windows and Bahía de Banderas environmental rules.',
      monthly: buildMonthlySeries([0.1, 0.1, 0.1, 0.2, 0.4, 1.0, 1.3, 1.9, 2.5, 2.0, 0.3, 0.1], 'pacific_central'),
    },
    intermodal: {
      airports: [
        {
          iata: 'PVR',
          name: 'Aeropuerto Internacional Lic. Gustavo Díaz Ordaz (Puerto Vallarta)',
          distanceKm: 5.5,
          driveMinutes: 10,
          international: true,
          notesEs: 'A 10 min del muelle de cruceros; vuelos directos a decenas de ciudades de EE. UU., Canadá y México.',
          notesEn: '10 min from cruise piers; direct flights to major US, Canadian and Mexican hubs.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital Joya Marina / Hospiten Puerto Vallarta',
          distanceKm: 2.5,
          driveMinutes: 6,
          emergencyPhone: '+52 322 226 1010',
          capabilityEs: 'Atención bilingüe internacional de tercer nivel para desembarcos médicos de cruceros.',
          capabilityEn: 'Bilingual tertiary international hospitals specialized in cruise Medevac.',
        },
      ],
      railOperators: [
        {
          operator: 'Sin servicio ferroviario',
          corridorsEs: 'Puerto turístico/cruceros conectado por carretera federal Mex-200 y nueva autopista a Guadalajara.',
          corridorsEn: 'Cruise/tourism port linked via Mex-200 and new tollway to Guadalajara.',
          onDockAccess: false,
        },
      ],
      highwayCorridors: [
        {
          route: 'Autopista Guadalajara–Puerto Vallarta (Mex-200D)',
          destinationsEs: 'Riviera Nayarit, Tepic y Guadalajara (2h 45m).',
          destinationsEn: 'Riviera Nayarit, Tepic and Guadalajara (2h 45m).',
        },
      ],
      crewLogisticsNoteEs:
        'Uno de los puertos más sencillos de México para crew change aéreo y desembarco médico gracias a PVR a 10 min.',
      crewLogisticsNoteEn:
        'One of Mexico’s easiest ports for air crew change and medical disembarkation with PVR 10 min away.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['truck'],
      fuelGrades: ['MGO / DMA 0.1% (limitado a yates/embarcaciones menores)'],
      bunkerLeadTimeHours: 72,
      bunkerNotesEs: 'No es puerto de bunkering pesado para cruceros; únicamente pipas de MGO bajo autorización especial.',
      bunkerNotesEn: 'Not a heavy bunkering port for cruise ships; MGO by road truck only under special permit.',
      freshWaterMethods: ['ex-pipe'],
      freshWaterNotesEs: 'Tomas de agua potable certificada de alto caudal en los 3 muelles de cruceros.',
      freshWaterNotesEn: 'Certified high-flow potable water hydrants on all 3 cruise berths.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Camión vacío autorizado fuera de horario de embarque', methodEn: 'Authorized vacuum truck outside passenger boarding hours' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor certificado previa coordinación', methodEn: 'Certified vacuum service by prior notice' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección segregada SENASICA para cruceros', methodEn: 'SENASICA-supervised cruise garbage collection' },
        { annex: 'Annex II (NLS Washings)', available: false, methodEs: 'No aplica en puerto de cruceros', methodEn: 'Not applicable at cruise port' },
      ],
      specialWorks: {
        hotWorkEs: 'Restringido en muelles con pasajeros a bordo; requiere permiso Capitanía/ASIPONA.',
        hotWorkEn: 'Restricted when passengers are onboard; Harbor Master/ASIPONA permit required.',
        divingInspectionEs: 'Permitido con autorización Capitanía y buzos certificados en ventanas sin maniobra.',
        divingInspectionEn: 'Permitted with Harbor Master clearance and certified divers.',
        degassingCleaningEs: 'No aplica / prohibido en Bahía de Banderas.',
        degassingCleaningEn: 'Not applicable / prohibited in Bahía de Banderas.',
      },
    },
  },

  mxens: {
    portId: 'mxens',
    seasonality: {
      waterDensityKgM3: 1025,
      waterType: 'seawater',
      waterNoteEs: 'Agua de mar plena (1025 kg/m³) en Bahía de Todos Santos.',
      waterNoteEn: 'Full seawater (1025 kg/m³) in Todos Santos Bay.',
      tidalRangeM: 1.75,
      currentPeakKnots: 1.1,
      nortesOrWindSeasonEs: 'Diciembre a Marzo (frentes del Pacífico Norte, oleaje NW y bancos de niebla densa)',
      nortesOrWindSeasonEn: 'December to March (North Pacific fronts, NW swell and dense coastal fog)',
      hurricaneOrSwellSeasonEs: 'Agosto a Octubre (remanentes tropicales ocasionales y niebla matinal)',
      hurricaneOrSwellSeasonEn: 'August to October (occasional tropical remnants and morning fog)',
      operationalAdviceEs:
        'Amplitud de marea hasta 2.1 m en sicigias y bancos de niebla frecuente que restringen visibilidad (<0.5 mn) en mañanas de otoño/invierno.',
      operationalAdviceEn:
        'Spring tidal range up to 2.1 m and frequent dense fog reducing visibility (<0.5 nm) on autumn/winter mornings.',
      monthly: buildMonthlySeries([1.8, 1.7, 1.3, 0.8, 0.6, 0.7, 0.5, 0.6, 0.9, 1.0, 1.3, 1.9], 'pacific_north'),
    },
    intermodal: {
      airports: [
        {
          iata: 'TIJ',
          name: 'Aeropuerto Internacional de Tijuana (CBX Cross Border Xpress)',
          distanceKm: 108,
          driveMinutes: 85,
          international: true,
          notesEs: 'Conexión directa a todo México y puente peatonal CBX hacia San Diego, California.',
          notesEn: 'Broad Mexican network plus CBX pedestrian bridge directly into San Diego, CA.',
        },
        {
          iata: 'SAN',
          name: 'San Diego International Airport (EE. UU.)',
          distanceKm: 130,
          driveMinutes: 120,
          international: true,
          notesEs: 'Alternativa internacional para tripulaciones con visa US C1/D.',
          notesEn: 'International alternative for crew holding US C1/D visas.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital Velmar / Hospital Naval de Ensenada',
          distanceKm: 3.5,
          driveMinutes: 9,
          emergencyPhone: '+52 646 173 4500',
          capabilityEs: 'Urgencias 24/7, cirugía, medicina hiperbárica y traslado rápido a Tijuana/San Diego.',
          capabilityEn: '24/7 ER, surgery, hyperbaric care and rapid transfer to Tijuana/San Diego.',
        },
      ],
      railOperators: [
        {
          operator: 'Sin acceso ferroviario directo al puerto',
          corridorsEs: 'Movimiento de contenedores y granel 100% por carretera hacia Tijuana, Tecate, Mexicali y California.',
          corridorsEn: '100% truck intermodal corridor to Tijuana, Tecate, Mexicali and California.',
          onDockAccess: false,
        },
      ],
      highwayCorridors: [
        {
          route: 'Autopista Escénica Tijuana–Ensenada (Mex-1D)',
          destinationsEs: 'Rosarito, Tijuana, garita Otay Mesa y corredor fronterizo Baja California.',
          destinationsEn: 'Rosarito, Tijuana, Otay Mesa border crossing and Baja maquiladora corridor.',
        },
        {
          route: 'Carretera Mex-3 (Ruta del Vino / Tecate)',
          destinationsEs: 'Tecate, Mexicali y corredor industrial norte.',
          destinationsEn: 'Tecate, Mexicali and northern industrial corridor.',
        },
      ],
      crewLogisticsNoteEs:
        'Gran facilidad de relevos de cruceros y portacontenedores vía TIJ/CBX y astillero de reparación mayor en puerto.',
      crewLogisticsNoteEn:
        'Seamless cruise & container crew changes via TIJ/CBX plus major drydock shipyard on-site.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['truck', 'barge'],
      fuelGrades: ['MGO / DMA 0.1%', 'VLSFO 0.5% (programación 48 h)'],
      bunkerLeadTimeHours: 48,
      bunkerNotesEs: 'Suministro por pipa en terminales de carga y barcaza bajo programación; ECA Norteamérica cercana (cumplir 0.1% azufre al norte).',
      bunkerNotesEn: 'Road-tanker delivery at cargo berths and scheduled barge; near North American ECA (0.1% sulfur zone).',
      freshWaterMethods: ['ex-pipe', 'truck'],
      freshWaterNotesEs: 'Tomas de agua en terminales de contenedores, cruceros y astillero.',
      freshWaterNotesEn: 'Shore hydrants across container, cruise and shipyard berths.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Camión vacío autorizado en muelle/astillero', methodEn: 'Authorized vacuum truck at berth/shipyard' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor certificado en muelle', methodEn: 'Certified vacuum service alongside' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección segregada SENASICA/SEMARNAT', methodEn: 'Segregated SENASICA/SEMARNAT collection' },
        { annex: 'Annex II (NLS Washings)', available: false, methodEs: 'Bajo coordinación especializada', methodEn: 'By specialized prior arrangement' },
      ],
      specialWorks: {
        hotWorkEs: 'Amplia capacidad de reparaciones mayores y dique flotante en Hutchison Ports ECV (astillero en sitio).',
        hotWorkEn: 'Major repair capability & floating drydock on-site at Hutchison Ports ECV shipyard.',
        divingInspectionEs: 'Equipos de buceo certificados disponibles todo el año (aviso 24 h).',
        divingInspectionEn: 'Certified commercial dive teams available year-round (24 h notice).',
        degassingCleaningEs: 'Solo en zona de fondeadero exterior autorizada.',
        degassingCleaningEn: 'Authorized outer anchorage only.',
      },
    },
  },

  mxlap: {
    portId: 'mxlap',
    seasonality: {
      waterDensityKgM3: 1025,
      waterType: 'seawater',
      waterNoteEs: 'Agua de mar plena (1025–1026 kg/m³) en Bahía de Pichilingue (Mar de Cortés).',
      waterNoteEn: 'Full seawater (1025–1026 kg/m³) in Pichilingue Bay (Sea of Cortez).',
      tidalRangeM: 1.35,
      currentPeakKnots: 1.3,
      nortesOrWindSeasonEs: 'Noviembre a Marzo (vientos NW "Coromuel"/norteños en Mar de Cortés)',
      nortesOrWindSeasonEn: 'November to March (NW winter winds across Sea of Cortez)',
      hurricaneOrSwellSeasonEs: 'Agosto a Octubre (ciclones de Baja California Sur)',
      hurricaneOrSwellSeasonEn: 'August to October (Baja California Sur hurricane season)',
      operationalAdviceEs:
        'Pichilingue cuenta con excelente abrigo natural; priorizar horarios de ferris de carga/pasaje a Topolobampo y Mazatlán.',
      operationalAdviceEn:
        'Pichilingue enjoys strong natural shelter; coordinate around scheduled Ro-Pax ferries to Topolobampo and Mazatlán.',
      monthly: buildMonthlySeries([0.7, 0.6, 0.5, 0.3, 0.2, 0.3, 0.5, 1.3, 2.4, 1.4, 0.5, 0.7], 'pacific_north'),
    },
    intermodal: {
      airports: [
        {
          iata: 'LAP',
          name: 'Aeropuerto Internacional Manuel Márquez de León (La Paz)',
          distanceKm: 26,
          driveMinutes: 30,
          international: true,
          notesEs: 'Vuelos diarios a MEX, GDL, TIJ, MTY y conexiones estacionales a EE. UU.',
          notesEn: 'Daily flights to MEX, GDL, TIJ, MTY and seasonal US connections.',
        },
        {
          iata: 'SJD',
          name: 'Aeropuerto Internacional de Los Cabos',
          distanceKm: 175,
          driveMinutes: 130,
          international: true,
          notesEs: 'Amplia conectividad internacional directa a EE. UU. y Canadá.',
          notesEn: 'Extensive direct international flights to US and Canada.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital Fidepaz / Hospital Naval de La Paz',
          distanceKm: 19,
          driveMinutes: 24,
          emergencyPhone: '+52 612 124 0400',
          capabilityEs: 'Urgencias 24/7, cirugía, imagenología y medicina hiperbárica.',
          capabilityEn: '24/7 ER, surgery, diagnostics and hyperbaric medicine.',
        },
      ],
      railOperators: [
        {
          operator: 'Sin servicio ferroviario (península de BCS)',
          corridorsEs: 'Abastecimiento intermodal vía ferris Ro-Pax (Baja Ferries/TMC) y carretera Transpeninsular Mex-1.',
          corridorsEn: 'Intermodal supply via Ro-Pax ferries (Baja Ferries/TMC) and Transpeninsular Hwy Mex-1.',
          onDockAccess: false,
        },
      ],
      highwayCorridors: [
        {
          route: 'Carretera Transpeninsular Mex-1 / Mex-19',
          destinationsEs: 'La Paz, Todos Santos, Cabo San Lucas, San José del Cabo y Ciudad Constitución.',
          destinationsEn: 'La Paz, Todos Santos, Cabo San Lucas, San José del Cabo and Ciudad Constitución.',
        },
      ],
      crewLogisticsNoteEs:
        'Conexión directa a LAP (30 min) y SJD (2h 10m); terminal turística y de combustibles PEMEX en Pichilingue.',
      crewLogisticsNoteEn:
        'Direct link to LAP (30 min) and SJD (2h 10m); tourism & PEMEX fuel piers at Pichilingue.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['truck'],
      fuelGrades: ['MGO / DMA 0.1%'],
      bunkerLeadTimeHours: 48,
      bunkerNotesEs: 'Suministro por pipa autorizada en muelle comercial de Pichilingue; no hay IFO/VLSFO pesado local.',
      bunkerNotesEn: 'Road-tanker MGO delivery at Pichilingue commercial pier; no heavy VLSFO locally.',
      freshWaterMethods: ['ex-pipe', 'truck'],
      freshWaterNotesEs: 'Agua potable en muelle de cruceros/ferris y por pipa cisterna (confirmar volumen por escasez peninsular).',
      freshWaterNotesEn: 'Hydrants at cruise/ferry piers and truck supply (pre-confirm large volumes due to peninsula water limits).',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Camión vacío autorizado con aviso 48 h', methodEn: 'Authorized vacuum truck (48 h notice)' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor certificado en muelle', methodEn: 'Certified vacuum service at berth' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección segregada SENASICA/SEMARNAT', methodEn: 'Segregated SENASICA/SEMARNAT collection' },
        { annex: 'Annex II (NLS Washings)', available: false, methodEs: 'No disponible localmente', methodEn: 'Not available locally' },
      ],
      specialWorks: {
        hotWorkEs: 'Permitido únicamente con permiso Capitanía/API BCS fuera de áreas PEMEX.',
        hotWorkEn: 'Allowed only with Harbor Master/API BCS permit outside PEMEX zone.',
        divingInspectionEs: 'Aguas claras ideales para inspección subacuática (permiso 24 h).',
        divingInspectionEn: 'Clear waters ideal for underwater inspection (24 h permit).',
        degassingCleaningEs: 'Estrictamente prohibido en área protegida de Bahía de La Paz.',
        degassingCleaningEn: 'Strictly prohibited in protected La Paz Bay.',
      },
    },
  },

  mxmaz: {
    portId: 'mxmaz',
    seasonality: {
      waterDensityKgM3: 1024,
      waterType: 'seawater',
      waterNoteEs: 'Agua de mar (1023–1025 kg/m³) en canal de navegación abrigado por escolleras.',
      waterNoteEn: 'Seawater (1023–1025 kg/m³) inside breakwater-sheltered navigation channel.',
      tidalRangeM: 1.25,
      currentPeakKnots: 1.7,
      nortesOrWindSeasonEs: 'Noviembre a Mayo (clima seco y estable; alta temporada de cruceros y graneles)',
      nortesOrWindSeasonEn: 'November to May (dry stable weather; peak cruise and bulk season)',
      hurricaneOrSwellSeasonEs: 'Julio a Octubre (ciclones del Pacífico y lluvias torrenciales en Sinaloa)',
      hurricaneOrSwellSeasonEn: 'July to October (Pacific hurricanes and heavy Sinaloa rains)',
      operationalAdviceEs:
        'Canal de acceso estrecho entre escolleras exige coordinación estricta con tráfico de ferris, cruceros y flota atunera.',
      operationalAdviceEn:
        'Narrow breakwater channel requires tight traffic coordination with ferries, cruise ships and tuna fleet.',
      monthly: buildMonthlySeries([0.3, 0.3, 0.2, 0.2, 0.4, 1.0, 1.5, 2.2, 2.8, 1.8, 0.4, 0.3], 'pacific_north'),
    },
    intermodal: {
      airports: [
        {
          iata: 'MZT',
          name: 'Aeropuerto Internacional General Rafael Buelna (Mazatlán)',
          distanceKm: 23,
          driveMinutes: 28,
          international: true,
          notesEs: 'Vuelos directos a MEX, MTY, TIJ, Phoenix, Dallas, Los Ángeles y Canadá.',
          notesEn: 'Direct flights to MEX, MTY, TIJ, Phoenix, Dallas, LAX and Canada.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital Sharp Mazatlán / Hospital Marina Mazatlán',
          distanceKm: 6,
          driveMinutes: 14,
          emergencyPhone: '+52 669 986 5676',
          capabilityEs: 'Hospital privado de tercer nivel bilingüe con experiencia en cruceros y tripulaciones.',
          capabilityEn: 'Bilingual tertiary private hospital experienced in cruise & merchant crew care.',
        },
      ],
      railOperators: [
        {
          operator: 'Ferromex (GMXT)',
          corridorsEs: 'Acceso ferroviario en recinto portuario hacia Guadalajara, Culiacán, Sonora y corredor centro-norte.',
          corridorsEn: 'On-dock rail to Guadalajara, Culiacán, Sonora and central-north corridor.',
          onDockAccess: true,
        },
      ],
      highwayCorridors: [
        {
          route: 'Superautopista Mazatlán–Durango (Mex-40D)',
          destinationsEs: 'Corredor Económico del Norte: Durango, Torreón, Saltillo y Monterrey.',
          destinationsEn: 'Northern Economic Corridor: Durango, Torreón, Saltillo and Monterrey.',
        },
        {
          route: 'Autopista del Pacífico Mex-15D',
          destinationsEs: 'Culiacán / Nogales al norte y Tepic / Guadalajara al sur.',
          destinationsEn: 'Culiacán / Nogales north and Tepic / Guadalajara south.',
        },
      ],
      crewLogisticsNoteEs:
        'Conexión rápida a MZT (28 min), excelente hotelería y talleres navales/astilleros locales (ASTIMAR / privados).',
      crewLogisticsNoteEn:
        'Quick 28-min link to MZT, solid hospitality and local shipyards/repair shops.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['truck', 'ex-pipe'],
      fuelGrades: ['MGO / DMA 0.1%', 'VLSFO 0.5% (programación 48 h)'],
      bunkerLeadTimeHours: 48,
      bunkerNotesEs: 'Suministro por pipa en muelles fiscales; terminal PEMEX para cabotaje.',
      bunkerNotesEn: 'Road-tanker delivery at fiscal piers; PEMEX terminal for coastal tankers.',
      freshWaterMethods: ['ex-pipe', 'truck'],
      freshWaterNotesEs: 'Tomas de agua en los muelles fiscales 1–8 y muelle de cruceros.',
      freshWaterNotesEn: 'Potable water hydrants on fiscal berths 1–8 and cruise pier.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Camión vacío SEMARNAT en muelle', methodEn: 'SEMARNAT vacuum truck alongside' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor certificado en muelle', methodEn: 'Certified vacuum service alongside' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección certificada SENASICA/SEMARNAT', methodEn: 'Certified SENASICA/SEMARNAT collection' },
        { annex: 'Annex II (NLS Washings)', available: false, methodEs: 'No disponible localmente', methodEn: 'Not available locally' },
      ],
      specialWorks: {
        hotWorkEs: 'Factible con permiso Capitanía/ASIPONA; talleres y astilleros en canal de navegación.',
        hotWorkEn: 'Feasible with Harbor Master/ASIPONA permit; repair shipyards along channel.',
        divingInspectionEs: 'Permitido con buzos certificados locales (aviso 24 h).',
        divingInspectionEn: 'Permitted with certified local dive teams (24 h notice).',
        degassingCleaningEs: 'Solo en fondeadero exterior fuera del canal de acceso.',
        degassingCleaningEn: 'Outer anchorage only clear of entrance channel.',
      },
    },
  },

  mxtop: {
    portId: 'mxtop',
    seasonality: {
      waterDensityKgM3: 1022,
      waterType: 'brackish',
      waterNoteEs: 'Agua marino-estuarina (1020–1025 kg/m³) en Bahía de Ohuira / Topolobampo.',
      waterNoteEn: 'Marine-estuarine water (1020–1025 kg/m³) inside Ohuira / Topolobampo Bay.',
      tidalRangeM: 1.5,
      currentPeakKnots: 2.3,
      nortesOrWindSeasonEs: 'Noviembre a Abril (vientos NW moderados; pico de exportación de maíz blanco sinaloense)',
      nortesOrWindSeasonEn: 'November to April (moderate NW winds; peak Sinaloa white corn harvest exports)',
      hurricaneOrSwellSeasonEs: 'Agosto a Octubre (ciclones del Golfo de California)',
      hurricaneOrSwellSeasonEn: 'August to October (Gulf of California tropical storms)',
      operationalAdviceEs:
        'Atención a corrientes de marea (hasta 2.3 kt) en el canal de la barra; coordinar ventanas de pleamar para buques Panamax cargados con granel agrícola o amoniaco.',
      operationalAdviceEn:
        'Watch up to 2.3 kt tidal currents in bar channel; schedule high-tide windows for laden grain/ammonia Panamax vessels.',
      monthly: buildMonthlySeries([0.5, 0.5, 0.4, 0.3, 0.2, 0.6, 1.1, 1.9, 2.5, 1.5, 0.4, 0.5], 'pacific_north'),
    },
    intermodal: {
      airports: [
        {
          iata: 'LMM',
          name: 'Aeropuerto Internacional Federal del Valle del Fuerte (Los Mochis)',
          distanceKm: 18,
          driveMinutes: 20,
          international: true,
          notesEs: 'A 20 min del puerto; vuelos diarios a MEX, GDL, TIJ y MTY.',
          notesEn: '20 min from port; daily flights to MEX, GDL, TIJ and MTY.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital Fátima / Hospital Ángeles Los Mochis',
          distanceKm: 23,
          driveMinutes: 26,
          emergencyPhone: '+52 668 818 6000',
          capabilityEs: 'Urgencias 24/7, UCI, cirugía y atención privada de alta especialidad.',
          capabilityEn: '24/7 ER, ICU, surgery and private specialty care.',
        },
      ],
      railOperators: [
        {
          operator: 'Ferromex (GMXT — Línea Chihuahua al Pacífico / Chepe)',
          corridorsEs: 'Enlace ferroviario hacia Los Mochis, Chihuahua, Ciudad Juárez, Guadalajara y norte agrícola.',
          corridorsEn: 'Rail corridor to Los Mochis, Chihuahua, Ciudad Juárez and Guadalajara.',
          onDockAccess: true,
        },
      ],
      highwayCorridors: [
        {
          route: 'Autopista Mex-15D (Corredor Pacífico)',
          destinationsEs: 'Los Mochis, Culiacán, Ciudad Obregón, Hermosillo y Nogales.',
          destinationsEn: 'Los Mochis, Culiacán, Ciudad Obregón, Hermosillo and Nogales.',
        },
      ],
      crewLogisticsNoteEs:
        'Acceso rápido desde LMM (20 min); logística consolidada para buques graneleros, fertilizantes y ferris a La Paz.',
      crewLogisticsNoteEn:
        'Fast 20-min access from LMM; well-established logistics for bulkers, fertilizers and La Paz ferries.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['truck'],
      fuelGrades: ['MGO / DMA 0.1%', 'VLSFO 0.5% (programación 72 h)'],
      bunkerLeadTimeHours: 48,
      bunkerNotesEs: 'Suministro por autotanque en terminales de graneles y carga general.',
      bunkerNotesEn: 'Road-tanker delivery at bulk and general cargo berths.',
      freshWaterMethods: ['ex-pipe', 'truck'],
      freshWaterNotesEs: 'Tomas de agua potable en muelle comercial y suministro por pipa en terminales privadas.',
      freshWaterNotesEn: 'Hydrants at commercial pier and road-tanker delivery at private berths.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Camión vacío autorizado en muelle', methodEn: 'Authorized vacuum truck alongside' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor certificado bajo aviso 24 h', methodEn: 'Certified vacuum service (24 h notice)' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección certificada SENASICA (estricto control fitosanitario)', methodEn: 'SENASICA certified collection (strict phytosanitary control)' },
        { annex: 'Annex II (NLS Washings)', available: false, methodEs: 'No disponible localmente', methodEn: 'Not available locally' },
      ],
      specialWorks: {
        hotWorkEs: 'Permiso Capitanía/ASIPONA; prohibido en terminales de amoniaco, fertilizantes explosivos e hidrocarburos.',
        hotWorkEn: 'Harbor Master/ASIPONA permit; barred at ammonia, fertilizer and hydrocarbon berths.',
        divingInspectionEs: 'Coordinar en estoa de marea por corriente en canal (aviso 24 h).',
        divingInspectionEn: 'Schedule at slack tide due to channel currents (24 h notice).',
        degassingCleaningEs: 'Solo en fondeadero exterior fuera de la barra.',
        degassingCleaningEn: 'Outer anchorage only outside the bar.',
      },
    },
  },

  mxgua: {
    portId: 'mxgua',
    seasonality: {
      waterDensityKgM3: 1026,
      waterType: 'seawater',
      waterNoteEs: 'Agua de mar de alta salinidad (1025–1026 kg/m³) en bahía natural cerrada del Mar de Cortés.',
      waterNoteEn: 'High-salinity seawater (1025–1026 kg/m³) in enclosed natural Sea of Cortez bay.',
      tidalRangeM: 1.4,
      currentPeakKnots: 1.1,
      nortesOrWindSeasonEs: 'Noviembre a Abril (vientos secos del NW; bahía naturalmente protegida de oleaje)',
      nortesOrWindSeasonEn: 'November to April (dry NW winds; naturally sheltered harbor)',
      hurricaneOrSwellSeasonEs: 'Agosto a Octubre (ciclones ocasionales del Mar de Cortés y altas temperaturas >40 °C)',
      hurricaneOrSwellSeasonEn: 'August to October (occasional Sea of Cortez storms & summer heat >40 °C)',
      operationalAdviceEs:
        'Bahía con abrigo excepcional casi todo el año; prever estrés térmico en maniobras de graneles minerales/agrícolas entre junio y septiembre.',
      operationalAdviceEn:
        'Exceptionally sheltered bay year-round; plan heat-stress protocols for mineral/grain ops June–September.',
      monthly: buildMonthlySeries([0.4, 0.4, 0.3, 0.2, 0.2, 0.4, 0.8, 1.5, 2.0, 1.0, 0.3, 0.4], 'pacific_north'),
    },
    intermodal: {
      airports: [
        {
          iata: 'HMO',
          name: 'Aeropuerto Internacional de Hermosillo (Gral. Ignacio Pesqueira)',
          distanceKm: 132,
          driveMinutes: 95,
          international: true,
          notesEs: 'Principal aeropuerto comercial/internacional (vuelos a MEX, GDL, MTY, Phoenix).',
          notesEn: 'Primary commercial/international airport (MEX, GDL, MTY, Phoenix).',
        },
        {
          iata: 'GYM',
          name: 'Aeropuerto Internacional de Guaymas',
          distanceKm: 9,
          driveMinutes: 14,
          international: true,
          notesEs: 'Vuelos regionales y aviación chárter/corporativa.',
          notesEn: 'Regional service and charter/corporate aviation.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital San José Guaymas / Hospital Naval',
          distanceKm: 4.5,
          driveMinutes: 10,
          emergencyPhone: '+52 622 222 8800',
          capabilityEs: 'Urgencias 24/7, traumatología y referencia a Hospital CIMA Hermosillo.',
          capabilityEn: '24/7 ER, trauma care and tertiary referral to CIMA Hermosillo.',
        },
      ],
      railOperators: [
        {
          operator: 'Ferromex (GMXT)',
          corridorsEs: 'Vías férreas directas en recinto portuario hacia Hermosillo, Nogales (frontera Arizona) y sur de Sonora.',
          corridorsEn: 'Direct on-dock rail to Hermosillo, Nogales (Arizona border) and southern Sonora.',
          onDockAccess: true,
        },
      ],
      highwayCorridors: [
        {
          route: 'Carretera Federal Mex-15D + Nueva Carretera Guaymas–Chihuahua',
          destinationsEs: 'Hermosillo, Nogales (EE. UU.), Ciudad Obregón y corredor minero-industrial Chihuahua.',
          destinationsEn: 'Hermosillo, Nogales (US), Ciudad Obregón and Chihuahua mining/industrial corridor.',
        },
      ],
      crewLogisticsNoteEs:
        'Traslados de tripulación vía HMO (1h 35m por autopista 4 carriles) y disponibilidad de astillero CONAGUSA/ASTIMAR.',
      crewLogisticsNoteEn:
        'Crew transfers via HMO (1h 35m 4-lane highway) plus local shipyard repair facilities.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['truck', 'ex-pipe'],
      fuelGrades: ['MGO / DMA 0.1%', 'VLSFO 0.5% (programación 48 h)'],
      bunkerLeadTimeHours: 48,
      bunkerNotesEs: 'Pipa autorizada en muelles comerciales y ex-pipe en terminal PEMEX Punta Ardilla.',
      bunkerNotesEn: 'Road tanker at commercial piers and ex-pipe at PEMEX Punta Ardilla.',
      freshWaterMethods: ['ex-pipe', 'truck'],
      freshWaterNotesEs: 'Tomas de agua en muelles de banda este/sur y pipa cisterna.',
      freshWaterNotesEn: 'Hydrants at east/south quays and road-tanker supply.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Camión vacío autorizado en muelle', methodEn: 'Authorized vacuum truck alongside' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor certificado con aviso 24 h', methodEn: 'Certified vacuum service (24 h notice)' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección segregada SENASICA/SEMARNAT', methodEn: 'Segregated SENASICA/SEMARNAT collection' },
        { annex: 'Annex II (NLS Washings)', available: true, methodEs: 'Coordinación especializada en terminales de ácido sulfúrico/cobre', methodEn: 'Specialist coordination at sulfuric acid terminals' },
      ],
      specialWorks: {
        hotWorkEs: 'Amplia capacidad de reparaciones navales; permiso Capitanía/ASIPONA obligatorio.',
        hotWorkEn: 'Strong ship-repair capacity; Harbor Master/ASIPONA permit mandatory.',
        divingInspectionEs: 'Aguas protegidas aptas para inspección de casco y hélices (aviso 24 h).',
        divingInspectionEn: 'Sheltered waters suitable for hull/propeller inspection (24 h notice).',
        degassingCleaningEs: 'Solo en fondeadero exterior autorizado.',
        degassingCleaningEn: 'Authorized outer anchorage only.',
      },
    },
  },

  mxscz: {
    portId: 'mxscz',
    seasonality: {
      waterDensityKgM3: 1025,
      waterType: 'seawater',
      waterNoteEs: 'Agua de mar plena (1025 kg/m³) en antepuerto, puerto comercial y monoboyas costa afuera.',
      waterNoteEn: 'Full seawater (1025 kg/m³) across outer harbor, commercial basin and offshore SPMs.',
      tidalRangeM: 1.3,
      currentPeakKnots: 1.8,
      nortesOrWindSeasonEs: 'Octubre a Marzo (vientos "Tehuanos" de 35–55 kt desde tierra que suspenden maniobras y monoboyas)',
      nortesOrWindSeasonEn: 'October to March (35–55 kt offshore "Tehuantepecer" winds suspending ops & SPMs)',
      hurricaneOrSwellSeasonEs: 'Junio a Octubre (ciclones del Golfo de Tehuantepec y mar de fondo fuerte)',
      hurricaneOrSwellSeasonEn: 'June to October (Gulf of Tehuantepec cyclones & heavy groundswell)',
      operationalAdviceEs:
        'Los vientos Tehuanos generan rachas súbitas en el Golfo de Tehuantepec (nov–feb); el nuevo rompeolas oeste mejora drásticamente el abrigo del puerto petrolero y comercial.',
      operationalAdviceEn:
        'Sudden Tehuantepecer wind surges impact ops Nov–Feb; new West Breakwater significantly improves shelter for tanker & commercial basins.',
      monthly: buildMonthlySeries([5.8, 4.6, 3.8, 1.8, 1.0, 1.6, 1.4, 1.9, 2.8, 3.8, 5.2, 6.0], 'pacific_south'),
    },
    intermodal: {
      airports: [
        {
          iata: 'HUX',
          name: 'Aeropuerto Internacional de Bahías de Huatulco',
          distanceKm: 152,
          driveMinutes: 145,
          international: true,
          notesEs: 'Principal aeropuerto comercial con vuelos diarios a MEX y rutas internacionales.',
          notesEn: 'Primary commercial airport with daily MEX flights and international links.',
        },
        {
          iata: 'IZT',
          name: 'Aeropuerto Nacional de Ixtepec',
          distanceKm: 42,
          driveMinutes: 45,
          international: false,
          notesEs: 'Vuelos regionales hacia MEX/AIFA; opción rápida para personal operativo.',
          notesEn: 'Regional flights to MEX/AIFA; quick access for operations personnel.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital General de PEMEX Salina Cruz / Hospital Naval',
          distanceKm: 4,
          driveMinutes: 10,
          emergencyPhone: '+52 971 714 0800',
          capabilityEs: 'Urgencias 24/7, atención industrial/petrolera y referencia aérea desde Ixtepec/Huatulco.',
          capabilityEn: '24/7 ER, industrial/refinery trauma care and air Medevac via Ixtepec/Huatulco.',
        },
      ],
      railOperators: [
        {
          operator: 'Ferrocarril del Istmo de Tehuantepec (CIIT — Línea Z)',
          corridorsEs: 'Corredor Interoceánico directo en puerto hacia Coatzacoalcos (308 km), Línea K (Chiapas) y red nacional.',
          corridorsEn: 'Direct on-dock Interoceanic Rail to Coatzacoalcos (308 km), Line K (Chiapas) & national grid.',
          onDockAccess: true,
        },
      ],
      highwayCorridors: [
        {
          route: 'Carretera Transístmica Mex-185 / Autopista Oaxaca–Istmo (185D)',
          destinationsEs: 'Tehuantepec, Juchitán, Oaxaca, Coatzacoalcos y Chiapas (Mex-200).',
          destinationsEn: 'Tehuantepec, Juchitán, Oaxaca, Coatzacoalcos and Chiapas (Mex-200).',
        },
      ],
      crewLogisticsNoteEs:
        'Coordinar traslados terrestres asegurados desde HUX o IZT; astillero ASTIMAR 20 con dique seco de gran porte en puerto.',
      crewLogisticsNoteEn:
        'Arrange bonded ground transport from HUX or IZT; ASTIMAR 20 major drydock shipyard located inside port.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['ex-pipe', 'truck', 'barge'],
      fuelGrades: ['VLSFO 0.5%', 'MGO / DMA 0.1%'],
      bunkerLeadTimeHours: 48,
      bunkerNotesEs: 'Refinería Antonio Dovalí Jaime adyacente; suministro ex-pipe PEMEX y pipa en muelle comercial.',
      bunkerNotesEn: 'Adjacent PEMEX refinery; ex-pipe at tanker berths and road tanker at commercial quay.',
      freshWaterMethods: ['ex-pipe', 'truck'],
      freshWaterNotesEs: 'Tomas de agua en puerto comercial y astillero; pipa bajo solicitud previa.',
      freshWaterNotesEn: 'Hydrants at commercial pier/shipyard; road truck by prior arrangement.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Camión vacío autorizado en muelle comercial', methodEn: 'Authorized vacuum truck at commercial berth' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor certificado previa programación 24 h', methodEn: 'Certified vacuum service (24 h notice)' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección certificada SENASICA/SEMARNAT', methodEn: 'Certified SENASICA/SEMARNAT collection' },
        { annex: 'Annex II (NLS Washings)', available: false, methodEs: 'Solo bajo contrato especializado', methodEn: 'Specialist contractor only' },
      ],
      specialWorks: {
        hotWorkEs: 'Permitido en zona comercial y astillero ASTIMAR 20 con permiso escrito; prohibido en monoboyas y terminales PEMEX.',
        hotWorkEn: 'Allowed at commercial pier & ASTIMAR 20 drydock with permit; barred at PEMEX/SPM zones.',
        divingInspectionEs: 'Sujeto a viento Tehuano y marejada; aviso mínimo 24 h a Capitanía.',
        divingInspectionEn: 'Weather-dependent during Tehuantepecers; 24 h Harbor Master notice.',
        degassingCleaningEs: 'Únicamente en fondeadero exterior autorizado.',
        degassingCleaningEn: 'Authorized outer anchorage only.',
      },
    },
  },

  mxczm: {
    portId: 'mxczm',
    seasonality: {
      waterDensityKgM3: 1025,
      waterType: 'seawater',
      waterNoteEs: 'Agua cristalina de mar Caribe (1025 kg/m³) sobre plataforma arrecifal protegida.',
      waterNoteEn: 'Crystal-clear Caribbean seawater (1025 kg/m³) over protected coral reef shelf.',
      tidalRangeM: 0.45,
      currentPeakKnots: 2.8,
      nortesOrWindSeasonEs: 'Diciembre a Marzo (frentes fríos N/NW afectan brevemente muelles expuestos al canal de Cozumel)',
      nortesOrWindSeasonEn: 'December to March (N/NW cold fronts briefly affect exposed Cozumel Channel piers)',
      hurricaneOrSwellSeasonEs: 'Agosto a Octubre (ciclones del Mar Caribe)',
      hurricaneOrSwellSeasonEn: 'August to October (Caribbean hurricane peak)',
      operationalAdviceEs:
        'Corriente constante hacia el norte en el Canal de Cozumel (1.5–2.8 kt) y prohibición absoluta de fondear fuera de zonas autorizadas por Parque Nacional Arrecifes de Cozumel.',
      operationalAdviceEn:
        'Steady northbound current in Cozumel Channel (1.5–2.8 kt); strict anchoring ban over Cozumel Reefs National Marine Park.',
      monthly: buildMonthlySeries([1.8, 1.4, 1.0, 0.5, 0.4, 0.9, 0.8, 1.7, 2.7, 2.9, 1.7, 1.8], 'caribbean'),
    },
    intermodal: {
      airports: [
        {
          iata: 'CZM',
          name: 'Aeropuerto Internacional de Cozumel',
          distanceKm: 6,
          driveMinutes: 12,
          international: true,
          notesEs: 'Vuelos directos a MEX, Miami, Houston, Dallas, Atlanta y Canadá.',
          notesEn: 'Direct flights to MEX, Miami, Houston, Dallas, Atlanta and Canada.',
        },
        {
          iata: 'CUN',
          name: 'Aeropuerto Internacional de Cancún (vía ferry Playa del Carmen)',
          distanceKm: 75,
          driveMinutes: 110,
          international: true,
          notesEs: 'Mayor hub internacional de Latinoamérica (ferry 45 min + traslado terrestre 50 min).',
          notesEn: 'Major international hub (45-min ferry to Playa del Carmen + 50-min drive).',
        },
      ],
      hospitals: [
        {
          name: 'Costamed Cozumel / Hospital Internacional Cozumel',
          distanceKm: 3.5,
          driveMinutes: 8,
          emergencyPhone: '+52 987 872 9400',
          capabilityEs: 'Medicina hiperbárica de primer nivel, urgencias 24/7 bilingües y convenio con todas las líneas de cruceros.',
          capabilityEn: 'Premier hyperbaric center, bilingual 24/7 ER and direct cruise-line agreements.',
        },
      ],
      railOperators: [
        {
          operator: 'Sin servicio ferroviario (isla)',
          corridorsEs: 'Abastecimiento de carga rodada vía transbordadores desde Calica / Punta Venado.',
          corridorsEn: 'Island cargo supply via Ro-Ro ferries from Punta Venado / Playa del Carmen.',
          onDockAccess: false,
        },
      ],
      highwayCorridors: [
        {
          route: 'Carretera Costera Cozumel + Ferry Ro-Ro a Mex-307',
          destinationsEs: 'Conexión continental hacia Playa del Carmen, Tulum y Cancún.',
          destinationsEn: 'Mainland link to Playa del Carmen, Tulum and Cancún.',
        },
      ],
      crewLogisticsNoteEs:
        'Capital mundial de cruceros; procesos ágiles de migración (INM) y desembarcos médicos 24/7 con acceso inmediato a CZM.',
      crewLogisticsNoteEn:
        'World-leading cruise port; fast INM processing and 24/7 medical disembarkation minutes from CZM.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['not-available'],
      fuelGrades: ['MGO solo para embarcaciones locales en muelle fiscal'],
      bunkerLeadTimeHours: 72,
      bunkerNotesEs: 'No existe bunkering comercial para cruceros ni buques mayores por normativa ambiental arrecifal.',
      bunkerNotesEn: 'No commercial bunkering for cruise or ocean vessels due to marine park regulations.',
      freshWaterMethods: ['ex-pipe'],
      freshWaterNotesEs: 'Tomas de agua potable en SSA México, Puerta Maya y Punta Langosta (volumen controlado).',
      freshWaterNotesEn: 'Potable water hydrants at SSA Mexico, Puerta Maya and Punta Langosta (metered supply).',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: false, methodEs: 'Restringido en isla; únicamente contingencias autorizadas', methodEn: 'Restricted on island; emergency authorized ops only' },
        { annex: 'Annex IV (Sewage)', available: false, methodEs: 'Descarga prohibida en parque marino; sin recepción masiva', methodEn: 'Discharge prohibited in marine park; no bulk reception' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección certificada SENASICA en terminales de cruceros', methodEn: 'SENASICA certified collection at cruise piers' },
        { annex: 'Annex II (NLS Washings)', available: false, methodEs: 'No aplica / prohibido', methodEn: 'Not applicable / prohibited' },
      ],
      specialWorks: {
        hotWorkEs: 'Restringido en muelles de cruceros con pasajeros; permiso Capitanía obligatorio.',
        hotWorkEn: 'Restricted during passenger embarkation; Harbor Master permit mandatory.',
        divingInspectionEs: 'Permitido únicamente con autorización Capitanía y CONANP (cero impacto arrecifal).',
        divingInspectionEn: 'Permitted only with Harbor Master and CONANP marine park clearance.',
        degassingCleaningEs: 'Estrictamente prohibido.',
        degassingCleaningEn: 'Strictly prohibited.',
      },
    },
  },

  mxcun: {
    portId: 'mxcun',
    seasonality: {
      waterDensityKgM3: 1025,
      waterType: 'seawater',
      waterNoteEs: 'Agua de mar Caribe plena (1025 kg/m³) en Bahía de Mujeres / Puerto Juárez.',
      waterNoteEn: 'Full Caribbean seawater (1025 kg/m³) in Bahía de Mujeres / Puerto Juárez.',
      tidalRangeM: 0.4,
      currentPeakKnots: 1.4,
      nortesOrWindSeasonEs: 'Diciembre a Marzo (Nortes cierran esporádicamente tráfico menor a Isla Mujeres)',
      nortesOrWindSeasonEn: 'December to March (Nortes occasionally suspend small-craft crossings to Isla Mujeres)',
      hurricaneOrSwellSeasonEs: 'Agosto a Octubre (ciclones del Caribe Norte)',
      hurricaneOrSwellSeasonEn: 'August to October (North Caribbean hurricanes)',
      operationalAdviceEs:
        'Puerto enfocado en ferris de pasajeros/vehículos hacia Isla Mujeres y servicios turísticos; calado somero (<4.5 m).',
      operationalAdviceEn:
        'Focused on Isla Mujeres Ro-Pax/passenger ferries and marine tourism; shallow draft (<4.5 m).',
      monthly: buildMonthlySeries([2.0, 1.5, 1.1, 0.5, 0.4, 1.0, 0.9, 1.8, 2.8, 3.0, 1.9, 2.0], 'caribbean'),
    },
    intermodal: {
      airports: [
        {
          iata: 'CUN',
          name: 'Aeropuerto Internacional de Cancún',
          distanceKm: 22,
          driveMinutes: 28,
          international: true,
          notesEs: 'Conectividad internacional directa a Europa, Norteamérica y Sudamérica.',
          notesEn: 'Direct international flights across Europe, North America and South America.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital Galenia / Hospiten Cancún',
          distanceKm: 7,
          driveMinutes: 15,
          emergencyPhone: '+52 998 891 5200',
          capabilityEs: 'Hospitales privados acreditados JCI, UCI, trauma y evacuación internacional.',
          capabilityEn: 'JCI-accredited private hospitals, ICU, trauma and international Medevac.',
        },
      ],
      railOperators: [
        {
          operator: 'Tren Maya (Estación Cancún Aeropuerto)',
          corridorsEs: 'Conectividad regional hacia Playa del Carmen, Tulum, Mérida y Chetumal.',
          corridorsEn: 'Regional rail connectivity to Playa del Carmen, Tulum, Mérida and Chetumal.',
          onDockAccess: false,
        },
      ],
      highwayCorridors: [
        {
          route: 'Carretera Federal Mex-307 / Autopista Mex-180D',
          destinationsEs: 'Riviera Maya, Playa del Carmen, Tulum y Mérida.',
          destinationsEn: 'Riviera Maya, Playa del Carmen, Tulum and Mérida.',
        },
      ],
      crewLogisticsNoteEs:
        'Excelente punto de soporte aéreo (CUN) y hospitalario para tripulaciones en toda la región Caribe.',
      crewLogisticsNoteEn:
        'Prime air (CUN) and medical hub supporting crew logistics across the Mexican Caribbean.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['truck'],
      fuelGrades: ['MGO / Diésel marino (embarcaciones menores/ferris)'],
      bunkerLeadTimeHours: 24,
      bunkerNotesEs: 'Abastecimiento de diésel marino autorizado para ferris y marinas; no opera buques de altura.',
      bunkerNotesEn: 'Authorized MGO supply for ferries and marinas; not an ocean-going bunker port.',
      freshWaterMethods: ['ex-pipe', 'truck'],
      freshWaterNotesEs: 'Tomas de agua en terminales de ferris (Puerto Juárez / Punta Sam).',
      freshWaterNotesEn: 'Hydrants at Puerto Juárez and Punta Sam ferry terminals.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Recolección por pipa autorizada en muelle de ferris', methodEn: 'Authorized truck collection at ferry piers' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor autorizado en marinas y terminales', methodEn: 'Authorized vacuum service at marinas/piers' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección segregada municipal/SEMARNAT', methodEn: 'Segregated municipal/SEMARNAT collection' },
        { annex: 'Annex II (NLS Washings)', available: false, methodEs: 'No aplica', methodEn: 'Not applicable' },
      ],
      specialWorks: {
        hotWorkEs: 'Únicamente en varaderos autorizados con permiso Capitanía.',
        hotWorkEn: 'Authorized boatyards only with Harbor Master permit.',
        divingInspectionEs: 'Buzos certificados locales disponibles (permiso Capitanía y CONANP).',
        divingInspectionEn: 'Local certified divers available (Harbor Master & CONANP permit).',
        degassingCleaningEs: 'Prohibido.',
        degassingCleaningEn: 'Prohibited.',
      },
    },
  },

  mxsey: {
    portId: 'mxsey',
    seasonality: {
      waterDensityKgM3: 1025,
      waterType: 'seawater',
      waterNoteEs: 'Agua de mar plena (1025 kg/m³) en plataforma somera de Campeche.',
      waterNoteEn: 'Full seawater (1025 kg/m³) on Campeche shallow shelf.',
      tidalRangeM: 0.65,
      currentPeakKnots: 1.2,
      nortesOrWindSeasonEs: 'Noviembre a Marzo (Nortes levantan marejada en viaducto de 3.2 km)',
      nortesOrWindSeasonEn: 'November to March (Nortes create swell along the 3.2 km approach viaduct)',
      hurricaneOrSwellSeasonEs: 'Agosto a Octubre (sistemas tropicales de la Sonda de Campeche)',
      hurricaneOrSwellSeasonEn: 'August to October (Bay of Campeche tropical systems)',
      operationalAdviceEs:
        'Puerto estatal multipropósito (API Campeche) clave para materiales de construcción, cabotaje, balasto y abastecimiento offshore.',
      operationalAdviceEn:
        'State multipurpose port (API Campeche) focused on aggregates, coastal trade and offshore support.',
      monthly: buildMonthlySeries([3.8, 3.0, 2.4, 1.0, 0.5, 0.9, 0.8, 1.4, 2.3, 2.9, 3.5, 3.7], 'campeche_offshore'),
    },
    intermodal: {
      airports: [
        {
          iata: 'CPE',
          name: 'Aeropuerto Internacional Ing. Alberto Acuña Ongay (Campeche)',
          distanceKm: 36,
          driveMinutes: 35,
          international: true,
          notesEs: 'Vuelos diarios a MEX; alternativa Mérida (MID) a 2h 15m.',
          notesEn: 'Daily flights to MEX; Mérida (MID) alternative 2h 15m away.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital General de Especialidades Campeche / Clínica Campeche',
          distanceKm: 33,
          driveMinutes: 32,
          emergencyPhone: '+52 981 811 9870',
          capabilityEs: 'Urgencias 24/7 y especialidades generales en San Francisco de Campeche.',
          capabilityEn: '24/7 ER and general specialties in San Francisco de Campeche.',
        },
      ],
      railOperators: [
        {
          operator: 'Tren Maya / Corredor Campeche (cercano)',
          corridorsEs: 'Acceso actual por carretera federal Mex-180 hacia Campeche, Champotón y Mérida.',
          corridorsEn: 'Current road access via Mex-180 to Campeche, Champotón and Mérida.',
          onDockAccess: false,
        },
      ],
      highwayCorridors: [
        {
          route: 'Autopista Campeche–Champotón (Mex-180D)',
          destinationsEs: 'San Francisco de Campeche, Mérida y Ciudad del Carmen.',
          destinationsEn: 'San Francisco de Campeche, Mérida and Ciudad del Carmen.',
        },
      ],
      crewLogisticsNoteEs:
        'Coordinar trámites INM y traslados vía Campeche (CPE) o Mérida (MID) con 72 h de anticipación.',
      crewLogisticsNoteEn:
        'Coordinate INM formalities and transfers via Campeche (CPE) or Mérida (MID) 72 h ahead.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['truck'],
      fuelGrades: ['MGO / DMA 0.1%'],
      bunkerLeadTimeHours: 48,
      bunkerNotesEs: 'Suministro por autotanque autorizado sobre viaducto previa programación API Campeche.',
      bunkerNotesEn: 'Authorized road-tanker delivery along viaduct with prior API Campeche clearance.',
      freshWaterMethods: ['truck', 'ex-pipe'],
      freshWaterNotesEs: 'Tomas de agua en muelle remoto y pipa cisterna bajo solicitud.',
      freshWaterNotesEn: 'Remote pier hydrants and road-tanker supply on request.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Camión vacío autorizado con aviso 48 h', methodEn: 'Authorized vacuum truck (48 h notice)' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor bajo programación previa', methodEn: 'Vacuum truck by advance scheduling' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección segregada SENASICA/SEMARNAT', methodEn: 'Segregated SENASICA/SEMARNAT collection' },
        { annex: 'Annex II (NLS Washings)', available: false, methodEs: 'No disponible localmente', methodEn: 'Not available locally' },
      ],
      specialWorks: {
        hotWorkEs: 'Requiere permiso Capitanía y API Campeche; prohibido durante maniobras inflamables.',
        hotWorkEn: 'Harbor Master & API Campeche permit required; barred during flammable ops.',
        divingInspectionEs: 'Aguas someras y claras; aviso 24 h a Capitanía.',
        divingInspectionEn: 'Shallow clear waters; 24 h Harbor Master notice.',
        degassingCleaningEs: 'Prohibido en terminal; solo en fondeadero exterior.',
        degassingCleaningEn: 'Prohibited at pier; outer anchorage only.',
      },
    },
  },

  mxrst: {
    portId: 'mxrst',
    seasonality: {
      waterDensityKgM3: 1025,
      waterType: 'seawater',
      waterNoteEs: 'Agua de mar abierta del Pacífico Norte (1025 kg/m³) en amarraderos costa afuera.',
      waterNoteEn: 'Open North Pacific seawater (1025 kg/m³) at offshore mooring berths.',
      tidalRangeM: 1.75,
      currentPeakKnots: 1.3,
      nortesOrWindSeasonEs: 'Diciembre a Marzo (marejada de fondo NW de largo periodo y niebla densa)',
      nortesOrWindSeasonEn: 'December to March (long-period NW groundswell and dense coastal fog)',
      hurricaneOrSwellSeasonEs: 'Agosto a Octubre (niebla costera matinal y marejada ocasional)',
      hurricaneOrSwellSeasonEn: 'August to October (morning coastal fog and occasional swell)',
      operationalAdviceEs:
        'Terminal marítima costa afuera (PEMEX / boyas CBM) totalmente expuesta al oleaje del Pacífico; amarre estrictamente diurno y suspendido con ola >1.8 m.',
      operationalAdviceEn:
        'Open-sea offshore tanker terminal (PEMEX CBM); daylight mooring only and suspended when swell exceeds 1.8 m.',
      monthly: buildMonthlySeries([3.4, 3.1, 2.5, 1.4, 0.9, 0.8, 0.7, 0.8, 1.1, 1.5, 2.2, 3.5], 'pacific_north'),
    },
    intermodal: {
      airports: [
        {
          iata: 'TIJ',
          name: 'Aeropuerto Internacional de Tijuana (CBX)',
          distanceKm: 32,
          driveMinutes: 35,
          international: true,
          notesEs: 'A 35 min de Rosarito con puente fronterizo directo CBX a San Diego.',
          notesEn: '35 min from Rosarito with direct CBX cross-border terminal to San Diego.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital Ángeles Tijuana / Hospital General Rosarito',
          distanceKm: 24,
          driveMinutes: 28,
          emergencyPhone: '+52 664 635 1800',
          capabilityEs: 'Hospital de tercer nivel en Tijuana (28 min) para atención médica de tripulaciones.',
          capabilityEn: 'Tertiary private hospital in Tijuana (28 min) for crew Medevac.',
        },
      ],
      railOperators: [
        {
          operator: 'Poliducto PEMEX (sin ferrocarril en terminal)',
          corridorsEs: 'Distribución de combustibles por poliducto hacia Tijuana, Tecate, Mexicali y Ensenada.',
          corridorsEn: 'Fuel distribution via PEMEX pipelines to Tijuana, Tecate, Mexicali and Ensenada.',
          onDockAccess: false,
        },
      ],
      highwayCorridors: [
        {
          route: 'Autopista Escénica Tijuana–Ensenada (Mex-1D)',
          destinationsEs: 'Tijuana (20 min) y Ensenada (55 min).',
          destinationsEn: 'Tijuana (20 min) and Ensenada (55 min).',
        },
      ],
      crewLogisticsNoteEs:
        'Operación de lanchaje limitada por oleaje en amarradero abierto; crew change generalmente diferido o gestionado con autoridad en Ensenada/Rosarito.',
      crewLogisticsNoteEn:
        'Launch-boat transfers weather-limited at open CBM; crew changes require tight sea-state coordination.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['not-available'],
      fuelGrades: ['Sin suministro comercial de bunkers en boyas CBM'],
      bunkerLeadTimeHours: 72,
      bunkerNotesEs: 'No hay bunkering en las boyas de descarga PEMEX; planear abastecimiento en Ensenada o Long Beach.',
      bunkerNotesEn: 'No bunkering at PEMEX CBM discharge berths; plan bunkering at Ensenada or Long Beach.',
      freshWaterMethods: ['not-available'],
      freshWaterNotesEs: 'No disponible en amarradero costa afuera.',
      freshWaterNotesEn: 'Unavailable at offshore CBM berths.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: false, methodEs: 'No disponible en amarradero costa afuera', methodEn: 'Unavailable at offshore berth' },
        { annex: 'Annex IV (Sewage)', available: false, methodEs: 'No disponible', methodEn: 'Unavailable' },
        { annex: 'Annex V (Garbage)', available: false, methodEs: 'Solo emergencia por lancha autorizada', methodEn: 'Emergency only via authorized launch' },
        { annex: 'Annex II (NLS Washings)', available: false, methodEs: 'No aplica', methodEn: 'Not applicable' },
      ],
      specialWorks: {
        hotWorkEs: 'Estrictamente prohibido en amarradero PEMEX.',
        hotWorkEn: 'Strictly prohibited at PEMEX offshore berth.',
        divingInspectionEs: 'Solo inspecciones submarinas de ductos/mangueras autorizadas por PEMEX.',
        divingInspectionEn: 'PEMEX-authorized subsea hose/manifold inspections only.',
        degassingCleaningEs: 'Estrictamente prohibido.',
        degassingCleaningEn: 'Strictly prohibited.',
      },
    },
  },

  mxpmd: {
    portId: 'mxpmd',
    seasonality: {
      waterDensityKgM3: 1025,
      waterType: 'seawater',
      waterNoteEs: 'Agua de mar plena (1025 kg/m³) en dársena artificial abierta al Pacífico Sur.',
      waterNoteEn: 'Full seawater (1025 kg/m³) in artificial basin on the South Pacific coast.',
      tidalRangeM: 1.5,
      currentPeakKnots: 1.6,
      nortesOrWindSeasonEs: 'Noviembre a Abril (estación seca, buena operatividad; marejada moderada)',
      nortesOrWindSeasonEn: 'November to April (dry season, good uptime; moderate swell)',
      hurricaneOrSwellSeasonEs: 'Mayo a Octubre (lluvias intensas del Soconusco y mar de fondo S/SW)',
      hurricaneOrSwellSeasonEn: 'May to October (heavy Soconusco rains and S/SW groundswell)',
      operationalAdviceEs:
        'Vigilar azolve en canal de acceso tras lluvias intensas y marejada de fondo; puerta marítima estratégica hacia Centroamérica y Guatemala.',
      operationalAdviceEn:
        'Monitor channel siltation after heavy rains and southerly swell; strategic gateway to Central America and Guatemala.',
      monthly: buildMonthlySeries([0.6, 0.5, 0.6, 0.8, 1.4, 2.2, 1.9, 2.3, 2.9, 2.4, 0.9, 0.6], 'pacific_south'),
    },
    intermodal: {
      airports: [
        {
          iata: 'TAP',
          name: 'Aeropuerto Internacional de Tapachula',
          distanceKm: 14,
          driveMinutes: 18,
          international: true,
          notesEs: 'A solo 18 min del puerto; vuelos diarios a MEX, GDL, MTY y Tijuana.',
          notesEn: 'Only 18 min from port; daily flights to MEX, GDL, MTY and Tijuana.',
        },
      ],
      hospitals: [
        {
          name: 'Hospital Santa Fe Tapachula / Hospital General Tapachula',
          distanceKm: 26,
          driveMinutes: 28,
          emergencyPhone: '+52 962 626 2444',
          capabilityEs: 'Urgencias 24/7, cirugía, imagenología y atención privada para tripulaciones.',
          capabilityEn: '24/7 ER, surgery, diagnostics and private care for vessel crews.',
        },
      ],
      railOperators: [
        {
          operator: 'Ferrocarril del Istmo de Tehuantepec — Línea K (rehabilitación)',
          corridorsEs: 'Conexión ferroviaria en modernización hacia Ixtepec, Salina Cruz, Coatzacoalcos y frontera Ciudad Hidalgo (Guatemala).',
          corridorsEn: 'Rail corridor undergoing modernization to Ixtepec, Salina Cruz, Coatzacoalcos & Guatemala border.',
          onDockAccess: true,
        },
      ],
      highwayCorridors: [
        {
          route: 'Carretera Costera Mex-200 / Frontera Ciudad Hidalgo',
          destinationsEs: 'Tapachula, frontera con Guatemala (45 km), Arriaga, Tuxtla Gutiérrez y Salina Cruz.',
          destinationsEn: 'Tapachula, Guatemala border (45 km), Arriaga, Tuxtla Gutiérrez and Salina Cruz.',
        },
      ],
      crewLogisticsNoteEs:
        'Aeropuerto TAP a 18 min agiliza crew changes y técnicos; puerto clave para exportación de plátano, atún y cruceros.',
      crewLogisticsNoteEn:
        'TAP airport 18 min away eases crew/technician transfers; key banana, tuna and cruise port.',
    },
    bunkeringMarpol: {
      bunkerMethods: ['truck'],
      fuelGrades: ['MGO / DMA 0.1%'],
      bunkerLeadTimeHours: 48,
      bunkerNotesEs: 'Suministro por autotanque autorizado en muelle fiscal y terminal pesquera; sin barcaza de VLSFO.',
      bunkerNotesEn: 'Authorized road-tanker MGO at fiscal & fishing piers; no VLSFO barge locally.',
      freshWaterMethods: ['ex-pipe', 'truck'],
      freshWaterNotesEs: 'Tomas de agua en muelle de cruceros y muelle comercial; pipa bajo solicitud.',
      freshWaterNotesEn: 'Hydrants at cruise & commercial piers plus road-tanker delivery.',
      marpolAnnexes: [
        { annex: 'Annex I (Sludge/Bilge)', available: true, methodEs: 'Camión vacío autorizado con aviso 48 h', methodEn: 'Authorized vacuum truck (48 h notice)' },
        { annex: 'Annex IV (Sewage)', available: true, methodEs: 'Vactor certificado en muelle', methodEn: 'Certified vacuum service alongside' },
        { annex: 'Annex V (Garbage)', available: true, methodEs: 'Recolección segregada SENASICA/SEMARNAT', methodEn: 'Segregated SENASICA/SEMARNAT collection' },
        { annex: 'Annex II (NLS Washings)', available: false, methodEs: 'No disponible localmente', methodEn: 'Not available locally' },
      ],
      specialWorks: {
        hotWorkEs: 'Permitido con autorización Capitanía/ASIPONA fuera de operaciones inflamables.',
        hotWorkEn: 'Permitted with Harbor Master/ASIPONA clearance outside flammable ops.',
        divingInspectionEs: 'Apto en dársena abrigada con buzos certificados (aviso 24 h).',
        divingInspectionEn: 'Suitable inside sheltered basin with certified divers (24 h notice).',
        degassingCleaningEs: 'Solo en fondeadero exterior autorizado.',
        degassingCleaningEn: 'Authorized outer anchorage only.',
      },
    },
  },
};

export const INITIAL_PORT_NAUTICAL_ALERTS: PortNauticalAlert[] = [
  {
    id: 'alert-mxcoa-1',
    portId: 'mxcoa',
    type: 'dredging',
    severity: 'warning',
    title: 'Dragado de mantenimiento en canal interior y dársena Pajaritos',
    titleEn: 'Maintenance dredging in inner channel & Pajaritos basin',
    summary:
      'Draga de tolva trabajando en tramo KM 1.5–4.0 y acceso Laguna de Pajaritos. Mantener velocidad mínima de gobierno y escucha en VHF Canal 16/14.',
    summaryEn:
      'Hopper dredger operating between KM 1.5–4.0 and Pajaritos Lagoon entrance. Maintain minimum steerage speed and VHF Ch 16/14 watch.',
    affectedArea: 'Canal de Acceso y Laguna de Pajaritos',
    effectiveDate: '2026-03-01',
    source: 'ASIPONA Coatzacoalcos / Capitanía',
    status: 'active',
  },
  {
    id: 'alert-mxcoa-2',
    portId: 'mxcoa',
    type: 'berth_maintenance',
    severity: 'info',
    title: 'Mantenimiento preventivo en defensas del Muelle 5 (Recinto Coatzacoalcos)',
    titleEn: 'Preventive fender maintenance at Berth 5 (Coatzacoalcos Enclosure)',
    summary:
      'Sustitución parcial de defensas elastoméricas en tramo norte del Muelle 5; coordinar plan de atraque y bita asignada con piloto antes de arribo.',
    summaryEn:
      'Partial replacement of elastomeric fenders on Berth 5 north section; confirm mooring plan with pilot prior to berthing.',
    affectedArea: 'Recinto Portuario Coatzacoalcos · Muelle 5',
    effectiveDate: '2026-02-18',
    source: 'Gerencia de Operaciones ASIPONA',
    status: 'active',
  },
  {
    id: 'alert-mxlzc-1',
    portId: 'mxlzc',
    type: 'expansion',
    severity: 'info',
    title: 'Obras de ampliación de muelle en TEC II (APM Terminals) y balizamiento temporal',
    titleEn: 'Berth expansion works at TEC II (APM Terminals) & temporary buoyage',
    summary:
      'Barcaza hincadora y boyas amarillas luminosas en extremo sur de expansión TEC II; respetar resguardo mínimo de 100 m durante maniobras de ciaboga.',
    summaryEn:
      'Piling barge and yellow lighted buoys at south end of TEC II expansion; keep 100 m clearance during turning maneuvers.',
    affectedArea: 'Canal Suroeste · TEC II',
    effectiveDate: '2026-02-25',
    source: 'ASIPONA Lázaro Cárdenas',
    status: 'active',
  },
  {
    id: 'alert-mxalt-1',
    portId: 'mxalt',
    type: 'dredging',
    severity: 'warning',
    title: 'Campaña de dragado en canal de navegación norte y dársena de ciaboga',
    titleEn: 'Dredging campaign in North navigation channel & turning basin',
    summary:
      'Equipos de dragado restituyendo calado de diseño a 14.0 m en acceso hacia terminales petroquímicas y de contenedores.',
    summaryEn:
      'Dredging equipment restoring 14.0 m design depth along approach to petrochemical and container terminals.',
    affectedArea: 'Canal Norte · Dársena de Ciaboga',
    effectiveDate: '2026-03-05',
    source: 'ASIPONA Altamira',
    status: 'active',
  },
  {
    id: 'alert-mxtam-1',
    portId: 'mxtam',
    type: 'draft_reduction',
    severity: 'warning',
    title: 'Verificación batimétrica semanal en Barra del Río Pánuco',
    titleEn: 'Weekly bathymetric check at Pánuco River Bar',
    summary:
      'Confirmar calado oficial autorizado en junta de operaciones antes de despachar buques con calado >9.5 m por sedimentación estacional.',
    summaryEn:
      'Confirm official authorized draft at Operations Meeting prior to clearing vessels >9.5 m draft due to seasonal siltation.',
    affectedArea: 'Barra de Tampico · KM 0–3 Río Pánuco',
    effectiveDate: '2026-03-02',
    source: 'Capitanía de Puerto Tampico',
    status: 'active',
  },
  {
    id: 'alert-mxtux-1',
    portId: 'mxtux',
    type: 'nav_warning',
    severity: 'info',
    title: 'Control de tráfico unidireccional en canal del río Tuxpan para esloras >190 m',
    titleEn: 'One-way traffic control in Tuxpan River channel for LOA >190 m',
    summary:
      'Se prohíbe cruce simultáneo entre barra y TPT para buques mayores a 190 m de eslora; coordinar prioridad con Control de Tráfico Marítimo.',
    summaryEn:
      'Simultaneous meeting prohibited between bar and TPT for vessels >190 m LOA; coordinate priority with VTS.',
    affectedArea: 'Canal Río Tuxpan · Barra a TPT',
    effectiveDate: '2026-02-20',
    source: 'Capitanía de Puerto Tuxpan',
    status: 'active',
  },
  {
    id: 'alert-mxver-1',
    portId: 'mxver',
    type: 'expansion',
    severity: 'info',
    title: 'Construcción de Escollera Sur (Bahía Norte) y tráfico de chalanes de piedra',
    titleEn: 'South Breakwater construction (North Bay) & rock-barge traffic',
    summary:
      'Remolcadores y chalanes maniobrando al norte del arrecife La Gallega; mantener vigilancia en radar y VHF Canal 16/12 al aproximarse a Bahía Norte.',
    summaryEn:
      'Tugs and rock barges working north of La Gallega reef; keep strict radar & VHF Ch 16/12 watch approaching North Bay.',
    affectedArea: 'Acceso Bahía Norte · Zona de Obras',
    effectiveDate: '2026-03-01',
    source: 'ASIPONA Veracruz',
    status: 'active',
  },
  {
    id: 'alert-mxdob-1',
    portId: 'mxdob',
    type: 'nav_warning',
    severity: 'warning',
    title: 'Zona de exclusión marítima reforzada en entorno de monoboyas PEMEX',
    titleEn: 'Enforced maritime exclusion zone around PEMEX offshore SPMs',
    summary:
      'Prohibido fondear o cruzar dentro de radio de 1.0 mn alrededor de monoboyas 1, 2 y 3 y ductos submarinos hacia Refinería Olmeca.',
    summaryEn:
      'Anchoring or transit prohibited within 1.0 nm radius of SPMs 1, 2 & 3 and subsea pipelines to Olmeca Refinery.',
    affectedArea: 'Área Offshore Monoboyas Dos Bocas',
    effectiveDate: '2026-02-15',
    source: 'Capitanía / SEMAR Dos Bocas',
    status: 'active',
  },
  {
    id: 'alert-mxcar-1',
    portId: 'mxcar',
    type: 'dredging',
    severity: 'info',
    title: 'Dragado periódico en canal de acceso a dársenas 3 y 4',
    titleEn: 'Periodic dredging in approach channel to Basins 3 & 4',
    summary:
      'Operación de draga estacionaria con tubería flotante señalizada; seguir indicaciones de tráfico marítimo para ingreso de OSVs.',
    summaryEn:
      'Stationary dredger with marked floating pipeline; follow VTS routing for OSV entries.',
    affectedArea: 'Canal de Acceso · Dársenas 3 y 4',
    effectiveDate: '2026-02-28',
    source: 'API Campeche · Ciudad del Carmen',
    status: 'active',
  },
  {
    id: 'alert-mxpro-1',
    portId: 'mxpro',
    type: 'dredging',
    severity: 'warning',
    title: 'Trabajos de dragado y ampliación de plataforma en Terminal Remota',
    titleEn: 'Dredging & platform expansion works at Remote Terminal',
    summary:
      'Despliegue de equipo de dragado en canal de acceso y dársena de ciaboga para incrementar calado futuro; respetar boyas perimetrales.',
    summaryEn:
      'Dredging spread deployed in approach channel and turning basin for future deepening; observe perimeter buoys.',
    affectedArea: 'Canal de Acceso · Terminal Remota Progreso',
    effectiveDate: '2026-03-04',
    source: 'ASIPONA Progreso',
    status: 'active',
  },
  {
    id: 'alert-mxman-1',
    portId: 'mxman',
    type: 'nav_warning',
    severity: 'warning',
    title: 'Reordenamiento de fondeadero exterior y prioridad de turnos en Canal San Pedrito',
    titleEn: 'Outer anchorage zoning & berth-turn priority in San Pedrito Channel',
    summary:
      'Buques en espera deben fondear estrictamente en cuadrícula asignada por CTM; maniobras de portacontenedores >330 m requieren luz de día o autorización especial.',
    summaryEn:
      'Waiting vessels must anchor strictly inside VTS-assigned grid; container vessels >330 m require daylight or special clearance.',
    affectedArea: 'Fondeadero Exterior y Canal San Pedrito',
    effectiveDate: '2026-03-03',
    source: 'ASIPONA Manzanillo / CTM',
    status: 'active',
  },
  {
    id: 'alert-mxpva-1',
    portId: 'mxpva',
    type: 'nav_warning',
    severity: 'info',
    title: 'Protocolo estacional de velocidad reducida por avistamiento de ballena jorobada',
    titleEn: 'Seasonal speed reduction protocol for humpback whale migration',
    summary:
      'Reducir velocidad a ≤10 kt dentro de Bahía de Banderas entre diciembre y marzo y reportar avistamientos en VHF Canal 16.',
    summaryEn:
      'Reduce speed to ≤10 kt inside Bahía de Banderas Dec–Mar and report whale sightings on VHF Ch 16.',
    affectedArea: 'Bahía de Banderas · Aproximación Muelle Cruceros',
    effectiveDate: '2026-01-10',
    source: 'Capitanía de Puerto Vallarta / CONANP',
    status: 'active',
  },
  {
    id: 'alert-mxens-1',
    portId: 'mxens',
    type: 'berth_maintenance',
    severity: 'info',
    title: 'Mantenimiento programado de grúas pórtico y señalización en Muelle de Usos Múltiples',
    titleEn: 'Scheduled gantry maintenance & marking at Multipurpose Pier',
    summary:
      'Trabajos rotativos sin cierre de atraque; verificar asignación exacta de bolardos en junta previa.',
    summaryEn:
      'Rolling maintenance without berth closure; verify exact bollard assignment at pre-arrival meeting.',
    affectedArea: 'Recinto Portuario Ensenada · MUM',
    effectiveDate: '2026-02-22',
    source: 'ASIPONA Ensenada',
    status: 'active',
  },
  {
    id: 'alert-mxlap-1',
    portId: 'mxlap',
    type: 'nav_warning',
    severity: 'info',
    title: 'Ventana prioritaria para ferris Ro-Pax en dársena Pichilingue',
    titleEn: 'Priority transit window for Ro-Pax ferries at Pichilingue basin',
    summary:
      'Maniobras de buques tanque o carga general se programan fuera de franjas de arribo/zarpe de ferris nocturnos.',
    summaryEn:
      'Tanker and cargo vessel movements are scheduled outside scheduled night Ro-Pax ferry windows.',
    affectedArea: 'Canal de Acceso Pichilingue',
    effectiveDate: '2026-02-10',
    source: 'API Baja California Sur',
    status: 'active',
  },
  {
    id: 'alert-mxmaz-1',
    portId: 'mxmaz',
    type: 'dredging',
    severity: 'info',
    title: 'Batimetría de verificación y mantenimiento de calado en Muelles Fiscales 1–4',
    titleEn: 'Verification sounding & depth maintenance at Fiscal Berths 1–4',
    summary:
      'Levantamientos batimétricos mensuales vigentes; calado operativo estable en 11.2–12.0 m según posición.',
    summaryEn:
      'Monthly bathymetric surveys active; operational draft stable at 11.2–12.0 m depending on berth position.',
    affectedArea: 'Canal de Navegación · Muelles Fiscales',
    effectiveDate: '2026-02-26',
    source: 'ASIPONA Mazatlán',
    status: 'active',
  },
  {
    id: 'alert-mxtop-1',
    portId: 'mxtop',
    type: 'draft_reduction',
    severity: 'warning',
    title: 'Control de calado en Barra de Topolobampo para salidas de granel agrícola',
    titleEn: 'Draft control at Topolobampo Bar for laden grain departures',
    summary:
      'Buques cargados con calado >10.8 m deben planificar zarpe en ventana de pleamar y confirmar resguardo bajo quilla (UKC) con pilotos.',
    summaryEn:
      'Laden vessels >10.8 m draft must schedule high-tide sailing window and confirm UKC with pilots.',
    affectedArea: 'Canal Exterior · Barra de Topolobampo',
    effectiveDate: '2026-03-01',
    source: 'ASIPONA Topolobampo',
    status: 'active',
  },
  {
    id: 'alert-mxgua-1',
    portId: 'mxgua',
    type: 'expansion',
    severity: 'info',
    title: 'Obras de modernización en Banda Este y patio de almacenamiento mineral',
    titleEn: 'Modernization works at East Quay & mineral storage yard',
    summary:
      'Rehabilitación estructural por tramos en Banda Este; verificar disponibilidad de grúas móviles y acceso vial en recinto.',
    summaryEn:
      'Phased structural upgrades along East Quay; verify mobile crane allocation and yard gate routing.',
    affectedArea: 'Banda Este · Recinto Guaymas',
    effectiveDate: '2026-02-19',
    source: 'ASIPONA Guaymas',
    status: 'active',
  },
  {
    id: 'alert-mxscz-1',
    portId: 'mxscz',
    type: 'expansion',
    severity: 'warning',
    title: 'Obras del Puerto Petrolero y Comercial de Aguas Profundas (Rompeolas Oeste)',
    titleEn: 'Deep-Water Oil & Commercial Port works (West Breakwater)',
    summary:
      'Equipos marinos de construcción y dragado en inmediaciones del nuevo rompeolas oeste; acatar zona de seguridad y rumbo recomendado por Pilotos.',
    summaryEn:
      'Marine construction & dredging equipment around new West Breakwater; observe safety zone and pilot routing.',
    affectedArea: 'Antepuerto y Zona Rompeolas Oeste',
    effectiveDate: '2026-03-01',
    source: 'ASIPONA Salina Cruz / CIIT',
    status: 'active',
  },
  {
    id: 'alert-mxczm-1',
    portId: 'mxczm',
    type: 'nav_warning',
    severity: 'warning',
    title: 'Vigilancia estricta de zona arrecifal y corriente norte en Canal de Cozumel',
    titleEn: 'Strict reef protection zone & northbound current advisory in Cozumel Channel',
    summary:
      'Prohibición total de fondeo fuera de zona designada; corroborar intensidad de corriente (>2 kt) antes de maniobra de atraque.',
    summaryEn:
      'Strict ban on anchoring outside designated zone; confirm current velocity (>2 kt) prior to berthing.',
    affectedArea: 'Canal de Cozumel · Terminales de Cruceros',
    effectiveDate: '2026-02-15',
    source: 'Capitanía de Puerto Cozumel / CONANP',
    status: 'active',
  },
  {
    id: 'alert-mxcun-1',
    portId: 'mxcun',
    type: 'nav_warning',
    severity: 'info',
    title: 'Alta densidad de tráfico de ferris y embarcaciones turísticas en Bahía de Mujeres',
    titleEn: 'High ferry & tourist craft density in Bahía de Mujeres',
    summary:
      'Mantener velocidad restringida en canal de acceso a Puerto Juárez y Punta Sam, vigilando cruces frecuentes hacia Isla Mujeres.',
    summaryEn:
      'Maintain restricted speed in Puerto Juárez / Punta Sam channels due to frequent Isla Mujeres ferry crossings.',
    affectedArea: 'Puerto Juárez · Canal Isla Mujeres',
    effectiveDate: '2026-02-12',
    source: 'Capitanía de Puerto Juárez',
    status: 'active',
  },
  {
    id: 'alert-mxsey-1',
    portId: 'mxsey',
    type: 'berth_maintenance',
    severity: 'info',
    title: 'Inspección de defensas y alumbrado en plataforma remota de Seybaplaya',
    titleEn: 'Fender & lighting inspection at Seybaplaya remote platform',
    summary:
      'Mantenimiento rutinario en horarios diurnos sin afectación al atraque de barcazas y buques costeros.',
    summaryEn:
      'Routine daytime maintenance without impacting barge or coastal vessel berthing.',
    affectedArea: 'Terminal Remota Seybaplaya',
    effectiveDate: '2026-02-24',
    source: 'API Campeche · Seybaplaya',
    status: 'active',
  },
  {
    id: 'alert-mxrst-1',
    portId: 'mxrst',
    type: 'nav_warning',
    severity: 'warning',
    title: 'Restricción diurna y límite de oleaje en amarradero CBM PEMEX Rosarito',
    titleEn: 'Daylight-only berthing & swell ceiling at PEMEX Rosarito CBM',
    summary:
      'Amarre autorizado exclusivamente con luz de día y altura significativa de ola ≤1.8 m; confirmar condiciones con Terminal Marítima antes de levar ancla.',
    summaryEn:
      'Mooring permitted exclusively in daylight with Hs ≤1.8 m; re-confirm sea state with Marine Terminal before heaving anchor.',
    affectedArea: 'Amarradero Costa Afuera PEMEX Rosarito',
    effectiveDate: '2026-03-01',
    source: 'Capitanía de Puerto / PEMEX Rosarito',
    status: 'active',
  },
  {
    id: 'alert-mxpmd-1',
    portId: 'mxpmd',
    type: 'dredging',
    severity: 'warning',
    title: 'Dragado de mantenimiento en bocana y dársena de ciaboga Puerto Chiapas',
    titleEn: 'Maintenance dredging at Puerto Chiapas entrance & turning basin',
    summary:
      'Operación periódica para contrarrestar transporte litoral de arena; confirmar calado vigente (9.5–10.0 m) previo a escalas de graneleros y portacontenedores.',
    summaryEn:
      'Periodic dredging countering littoral sand drift; confirm current draft (9.5–10.0 m) ahead of bulker and container calls.',
    affectedArea: 'Bocana y Canal de Acceso · Puerto Chiapas',
    effectiveDate: '2026-03-02',
    source: 'ASIPONA Puerto Chiapas',
    status: 'active',
  },
];

export function getPortOperationalSupplement(portId: string): PortOperationalSupplement {
  return PORT_OPERATIONAL_SUPPLEMENTS[portId] ?? PORT_OPERATIONAL_SUPPLEMENTS.mxcoa;
}

export function getAnnualClosureDays(supplement: PortOperationalSupplement): number {
  return Number(
    supplement.seasonality.monthly
      .reduce((acc, m) => acc + m.avgClosureDays, 0)
      .toFixed(1)
  );
}
