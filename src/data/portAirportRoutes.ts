export interface PortOriginPoint {
  id: 'asipona' | 'pemex';
  labelEs: string;
  labelEn: string;
  shortLabelEs: string;
  shortLabelEn: string;
  lat: number;
  lng: number;
  addressNoteEs: string;
  addressNoteEn: string;
}

export interface RouteLegMetrics {
  distanceKm: number;
  driveMinutes: number;
  corridorEs: string;
  corridorEn: string;
}

export interface PortAirportRouteTarget {
  iata: string;
  name: string;
  lat: number;
  lng: number;
  international: boolean;
  fromAsipona: RouteLegMetrics;
  fromPemex: RouteLegMetrics;
}

export interface PortAirportMapProfile {
  portId: string;
  asipona: PortOriginPoint;
  pemex: PortOriginPoint;
  airports: PortAirportRouteTarget[];
}

export const PORT_AIRPORT_ROUTE_PROFILES: Record<string, PortAirportMapProfile> = {
  mxcoa: {
    portId: 'mxcoa',
    asipona: {
      id: 'asipona',
      labelEs: 'ASIPONA Coatzacoalcos (Recinto Fiscal)',
      labelEn: 'ASIPONA Coatzacoalcos (Main Port)',
      shortLabelEs: 'ASIPONA',
      shortLabelEn: 'ASIPONA',
      lat: 18.146,
      lng: -94.415,
      addressNoteEs: 'Interior Recinto Fiscal, Muelles 1–9, Col. Centro, Coatzacoalcos, Ver.',
      addressNoteEn: 'Fiscal Port Enclosure, Berths 1–9, Downtown Coatzacoalcos, Ver.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX TASP (Terminal Marítima Pajaritos)',
      labelEn: 'PEMEX TASP (Pajaritos Marine Terminal)',
      shortLabelEs: 'PEMEX TASP',
      shortLabelEn: 'PEMEX TASP',
      lat: 18.1112,
      lng: -94.3915,
      addressNoteEs: 'Laguna de Pajaritos, Carr. Coatzacoalcos–Villahermosa Km 7.5, Ver.',
      addressNoteEn: 'Pajaritos Lagoon, Hwy Coatzacoalcos–Villahermosa Km 7.5, Ver.',
    },
    airports: [
      {
        iata: 'MTT',
        name: 'Aeropuerto Internacional de Minatitlán',
        lat: 18.1034,
        lng: -94.5807,
        international: true,
        fromAsipona: {
          distanceKm: 22.4,
          driveMinutes: 32,
          corridorEs: 'Carr. Coatzacoalcos–Minatitlán (Las Matas) / Av. Universidad',
          corridorEn: 'Coatzacoalcos–Minatitlán Hwy (Las Matas) / Av. Universidad',
        },
        fromPemex: {
          distanceKm: 31.2,
          driveMinutes: 42,
          corridorEs: 'Túnel Sumergido o Puente Coatza I → Carr. Las Matas (alt. Puente Coatza II / Nuevo Teapa 34 km)',
          corridorEn: 'Submerged Tunnel or Coatza I Bridge → Las Matas Hwy (alt. Coatza II / Nuevo Teapa 34 km)',
        },
      },
      {
        iata: 'VSA',
        name: 'Aeropuerto Internacional de Villahermosa',
        lat: 17.997,
        lng: -92.8174,
        international: true,
        fromAsipona: {
          distanceKm: 172,
          driveMinutes: 135,
          corridorEs: 'Puente Coatzacoalcos I → Autopista Mex-180D vía Cárdenas',
          corridorEn: 'Coatzacoalcos I Bridge → Mex-180D Tollway via Cárdenas',
        },
        fromPemex: {
          distanceKm: 163,
          driveMinutes: 125,
          corridorEs: 'Salida directa Nuevo Teapa → Autopista Mex-180D (evita cruce urbano)',
          corridorEn: 'Direct Nuevo Teapa access → Mex-180D Tollway (bypasses city center)',
        },
      },
    ],
  },

  mxlzc: {
    portId: 'mxlzc',
    asipona: {
      id: 'asipona',
      labelEs: 'ASIPONA Lázaro Cárdenas',
      labelEn: 'ASIPONA Lázaro Cárdenas',
      shortLabelEs: 'ASIPONA',
      shortLabelEn: 'ASIPONA',
      lat: 17.9395,
      lng: -102.1825,
      addressNoteEs: 'Isla del Cayacal, Recinto Portuario Lázaro Cárdenas, Mich.',
      addressNoteEn: 'Cayacal Island, Lázaro Cárdenas Port Enclosure, Mich.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX TASP / Terminal Marítima Lázaro Cárdenas',
      labelEn: 'PEMEX Marine Terminal Lázaro Cárdenas',
      shortLabelEs: 'PEMEX TASP',
      shortLabelEn: 'PEMEX TASP',
      lat: 17.9265,
      lng: -102.1938,
      addressNoteEs: 'Dársena de Petrolíferos, Isla de Enmedio, Lázaro Cárdenas, Mich.',
      addressNoteEn: 'Oil Products Basin, Isla de Enmedio, Lázaro Cárdenas, Mich.',
    },
    airports: [
      {
        iata: 'ZIH',
        name: 'Aeropuerto Internacional de Ixtapa-Zihuatanejo',
        lat: 17.6016,
        lng: -101.4605,
        international: true,
        fromAsipona: {
          distanceKm: 112,
          driveMinutes: 95,
          corridorEs: 'Autopista Siglo XXI → Carr. Federal Mex-200 Costa Grande',
          corridorEn: 'Siglo XXI Hwy → Federal Hwy Mex-200 Southbound',
        },
        fromPemex: {
          distanceKm: 116,
          driveMinutes: 100,
          corridorEs: 'Acceso Isla de Enmedio → Libramiento LZC → Mex-200',
          corridorEn: 'Isla de Enmedio Access → LZC Bypass → Mex-200',
        },
      },
      {
        iata: 'LZC',
        name: 'Aeropuerto Nacional de Lázaro Cárdenas',
        lat: 18.0017,
        lng: -102.2206,
        international: false,
        fromAsipona: {
          distanceKm: 9.2,
          driveMinutes: 15,
          corridorEs: 'Av. Melchor Ocampo → Libramiento Sicartsa',
          corridorEn: 'Av. Melchor Ocampo → Sicartsa Ring Road',
        },
        fromPemex: {
          distanceKm: 11.8,
          driveMinutes: 20,
          corridorEs: 'Acceso Terminal PEMEX → Av. Rector Hidalgo → Aeropuerto',
          corridorEn: 'PEMEX Access Road → Av. Rector Hidalgo → Airport',
        },
      },
    ],
  },

  mxalt: {
    portId: 'mxalt',
    asipona: {
      id: 'asipona',
      labelEs: 'ASIPONA Altamira',
      labelEn: 'ASIPONA Altamira',
      shortLabelEs: 'ASIPONA',
      shortLabelEn: 'ASIPONA',
      lat: 22.4875,
      lng: -97.8615,
      addressNoteEs: 'Río Tamesí Km 0+800, Puerto Industrial Altamira, Tamps.',
      addressNoteEn: 'Río Tamesí Km 0+800, Altamira Industrial Port, Tamps.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'Zona Petroquímica / PEMEX Terminal Marítima Madero',
      labelEn: 'Petrochemical Corridor / PEMEX Madero Terminal',
      shortLabelEs: 'PEMEX Madero',
      shortLabelEn: 'PEMEX Madero',
      lat: 22.2564,
      lng: -97.8132,
      addressNoteEs: 'Corredor Industrial Altamira / Refinería Madero y TASP, Tamps.',
      addressNoteEn: 'Altamira Industrial Corridor / Madero Refinery & TASP, Tamps.',
    },
    airports: [
      {
        iata: 'TAM',
        name: 'Aeropuerto Internacional de Tampico (Gral. Fco. Javier Mina)',
        lat: 22.2964,
        lng: -97.8659,
        international: true,
        fromAsipona: {
          distanceKm: 28.5,
          driveMinutes: 35,
          corridorEs: 'Blvd. de los Ríos → Carr. Tampico–Mante (Mex-80)',
          corridorEn: 'Blvd. de los Ríos → Tampico–Mante Hwy (Mex-80)',
        },
        fromPemex: {
          distanceKm: 10.4,
          driveMinutes: 18,
          corridorEs: 'Av. Álvaro Obregón → Blvd. Adolfo López Mateos',
          corridorEn: 'Av. Álvaro Obregón → Blvd. Adolfo López Mateos',
        },
      },
    ],
  },

  mxtam: {
    portId: 'mxtam',
    asipona: {
      id: 'asipona',
      labelEs: 'ASIPONA Tampico (Recinto Fiscal)',
      labelEn: 'ASIPONA Tampico (Fiscal Port)',
      shortLabelEs: 'ASIPONA',
      shortLabelEn: 'ASIPONA',
      lat: 22.2128,
      lng: -97.8576,
      addressNoteEs: 'Edificio ASIPONA, Recinto Fiscal, Río Pánuco, Tampico, Tamps.',
      addressNoteEn: 'ASIPONA HQ, Fiscal Enclosure, Pánuco River, Tampico, Tamps.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX TASP / Terminal Marítima Ciudad Madero',
      labelEn: 'PEMEX TASP / Ciudad Madero Marine Terminal',
      shortLabelEs: 'PEMEX TASP',
      shortLabelEn: 'PEMEX TASP',
      lat: 22.2512,
      lng: -97.8015,
      addressNoteEs: 'Margen Norte Río Pánuco, Cd. Madero (TASP / Refinería Madero), Tamps.',
      addressNoteEn: 'North Bank Pánuco River, Cd. Madero (TASP / Madero Refinery), Tamps.',
    },
    airports: [
      {
        iata: 'TAM',
        name: 'Aeropuerto Internacional de Tampico',
        lat: 22.2964,
        lng: -97.8659,
        international: true,
        fromAsipona: {
          distanceKm: 11.2,
          driveMinutes: 20,
          corridorEs: 'Av. Hidalgo / Blvd. Adolfo López Mateos hacia Aeropuerto',
          corridorEn: 'Av. Hidalgo / Blvd. Adolfo López Mateos northbound',
        },
        fromPemex: {
          distanceKm: 10.6,
          driveMinutes: 19,
          corridorEs: 'Av. Francisco I. Madero → Calz. San Pedro → Blvd. López Mateos',
          corridorEn: 'Av. Francisco I. Madero → Calz. San Pedro → Blvd. López Mateos',
        },
      },
    ],
  },

  mxtux: {
    portId: 'mxtux',
    asipona: {
      id: 'asipona',
      labelEs: 'ASIPONA Tuxpan (Recinto Portuario)',
      labelEn: 'ASIPONA Tuxpan (Port Enclosure)',
      shortLabelEs: 'ASIPONA',
      shortLabelEn: 'ASIPONA',
      lat: 20.9675,
      lng: -97.326,
      addressNoteEs: 'Carretera a la Barra Norte Km 6.5, Tuxpan, Ver.',
      addressNoteEn: 'Barra Norte Hwy Km 6.5, Tuxpan, Ver.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX TASP / Terminal Marítima Tuxpan (Barra Sur)',
      labelEn: 'PEMEX TASP / Tuxpan Marine Terminal (South Bar)',
      shortLabelEs: 'PEMEX TASP',
      shortLabelEn: 'PEMEX TASP',
      lat: 20.9554,
      lng: -97.3198,
      addressNoteEs: 'Domicilio Conocido Barra Sur / Cobos, Tuxpan, Ver.',
      addressNoteEn: 'Barra Sur / Cobos Fuel Terminal, Tuxpan, Ver.',
    },
    airports: [
      {
        iata: 'PAZ',
        name: 'Aeropuerto Nacional El Tajín (Poza Rica)',
        lat: 20.6027,
        lng: -97.4608,
        international: false,
        fromAsipona: {
          distanceKm: 56,
          driveMinutes: 55,
          corridorEs: 'Carr. a la Barra Norte → Autopista México–Tuxpan (130D) → Poza Rica',
          corridorEn: 'Barra Norte Rd → Mexico–Tuxpan Tollway (130D) → Poza Rica',
        },
        fromPemex: {
          distanceKm: 62,
          driveMinutes: 64,
          corridorEs: 'Barra Sur → Puente Tuxpan → Autopista 130D hacia Tihuatlán/PAZ',
          corridorEn: 'Barra Sur → Tuxpan Bridge → Tollway 130D toward Tihuatlán/PAZ',
        },
      },
      {
        iata: 'MEX',
        name: 'Aeropuerto Internacional de la Ciudad de México / AIFA (NLU)',
        lat: 19.4361,
        lng: -99.0719,
        international: true,
        fromAsipona: {
          distanceKm: 292,
          driveMinutes: 205,
          corridorEs: 'Autopista México–Tuxpan 132D directa (caseta Tulancingo–Pirámides)',
          corridorEn: 'Direct Mexico–Tuxpan Tollway 132D',
        },
        fromPemex: {
          distanceKm: 298,
          driveMinutes: 215,
          corridorEs: 'Barra Sur → Entronque Tuxpan → Autopista 132D hacia CDMX/AIFA',
          corridorEn: 'Barra Sur → Tuxpan Junction → Tollway 132D to CDMX/AIFA',
        },
      },
    ],
  },

  mxver: {
    portId: 'mxver',
    asipona: {
      id: 'asipona',
      labelEs: 'ASIPONA Veracruz (Bahía Sur y Bahía Norte)',
      labelEn: 'ASIPONA Veracruz (South & North Bay)',
      shortLabelEs: 'ASIPONA',
      shortLabelEn: 'ASIPONA',
      lat: 19.2145,
      lng: -96.1322,
      addressNoteEs: 'Av. Marina Mercante 210 / Ruta Fiscal Km 13.5, Veracruz, Ver.',
      addressNoteEn: 'Av. Marina Mercante 210 / Fiscal Route Km 13.5, Veracruz, Ver.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX TASP Veracruz (TAD / Muelle de Pemex)',
      labelEn: 'PEMEX TASP Veracruz (Storage & Berth)',
      shortLabelEs: 'PEMEX TASP',
      shortLabelEn: 'PEMEX TASP',
      lat: 19.2082,
      lng: -96.1436,
      addressNoteEs: 'Zona Norte Recinto Portuario / TAD Veracruz (Av. Rafael Cuervo), Ver.',
      addressNoteEn: 'North Port Zone / Veracruz Storage Terminal (Av. Rafael Cuervo), Ver.',
    },
    airports: [
      {
        iata: 'VER',
        name: 'Aeropuerto Internacional Heriberto Jara Corona (Veracruz)',
        lat: 19.1459,
        lng: -96.1873,
        international: true,
        fromAsipona: {
          distanceKm: 11.4,
          driveMinutes: 22,
          corridorEs: 'Av. Miguel Alemán → Carr. Veracruz–Xalapa (Las Bajadas)',
          corridorEn: 'Av. Miguel Alemán → Veracruz–Xalapa Hwy (Las Bajadas)',
        },
        fromPemex: {
          distanceKm: 13.8,
          driveMinutes: 26,
          corridorEs: 'Av. Rafael Cuervo → Libramiento Portuario Km 13.5 → Las Bajadas',
          corridorEn: 'Av. Rafael Cuervo → Port Bypass Km 13.5 → Las Bajadas',
        },
      },
    ],
  },

  mxdob: {
    portId: 'mxdob',
    asipona: {
      id: 'asipona',
      labelEs: 'ASIPONA Dos Bocas (Puerto Comercial y Abastecimiento)',
      labelEn: 'ASIPONA Dos Bocas (Commercial & Offshore Port)',
      shortLabelEs: 'ASIPONA',
      shortLabelEn: 'ASIPONA',
      lat: 18.4318,
      lng: -93.1865,
      addressNoteEs: 'Blvd. Manuel Antonio Romero Zurita 414, Paraíso, Tab.',
      addressNoteEn: 'Blvd. Manuel Antonio Romero Zurita 414, Paraíso, Tab.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX Terminal Marítima Dos Bocas / Refinería Olmeca',
      labelEn: 'PEMEX Dos Bocas Marine Terminal / Olmeca Refinery',
      shortLabelEs: 'PEMEX TMDB',
      shortLabelEn: 'PEMEX TMDB',
      lat: 18.4425,
      lng: -93.195,
      addressNoteEs: 'Acceso Terminal Marítima Dos Bocas (TMDB), Paraíso, Tab.',
      addressNoteEn: 'Dos Bocas Marine Terminal (TMDB) Gate, Paraíso, Tab.',
    },
    airports: [
      {
        iata: 'VSA',
        name: 'Aeropuerto Internacional de Villahermosa',
        lat: 17.997,
        lng: -92.8174,
        international: true,
        fromAsipona: {
          distanceKm: 84,
          driveMinutes: 82,
          corridorEs: 'Carr. Paraíso–Comalcalco–Cunduacán → Periférico Villahermosa → Aeropuerto',
          corridorEn: 'Paraíso–Comalcalco–Cunduacán Hwy → Villahermosa Ring Rd → Airport',
        },
        fromPemex: {
          distanceKm: 88,
          driveMinutes: 88,
          corridorEs: 'Acceso TMDB / Refinería Olmeca → Libramiento Paraíso → Villahermosa',
          corridorEn: 'TMDB / Olmeca Refinery Gate → Paraíso Bypass → Villahermosa',
        },
      },
    ],
  },

  mxcar: {
    portId: 'mxcar',
    asipona: {
      id: 'asipona',
      labelEs: 'APICAM / Puerto Laguna Azul (Cd. del Carmen)',
      labelEn: 'APICAM / Laguna Azul Port (Cd. del Carmen)',
      shortLabelEs: 'APICAM / Puerto',
      shortLabelEn: 'Port Gate',
      lat: 18.6512,
      lng: -91.8398,
      addressNoteEs: 'Recinto Portuario Laguna Azul, Av. Isla de Tris, Cd. del Carmen, Camp.',
      addressNoteEn: 'Laguna Azul Port Enclosure, Av. Isla de Tris, Cd. del Carmen, Camp.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX Base Operativa / Helipuerto & Muelles Km 4.5',
      labelEn: 'PEMEX Offshore Base & Km 4.5 Quays',
      shortLabelEs: 'PEMEX Base',
      shortLabelEn: 'PEMEX Base',
      lat: 18.6594,
      lng: -91.811,
      addressNoteEs: 'Av. Concordia / Terminal Marítima PEMEX Sonda de Campeche, Camp.',
      addressNoteEn: 'Av. Concordia / PEMEX Bay of Campeche Logistics Base, Camp.',
    },
    airports: [
      {
        iata: 'CME',
        name: 'Aeropuerto Internacional de Ciudad del Carmen',
        lat: 18.6537,
        lng: -91.799,
        international: true,
        fromAsipona: {
          distanceKm: 5.4,
          driveMinutes: 14,
          corridorEs: 'Av. 31 / Av. Aviación directo hacia Terminal Aérea',
          corridorEn: 'Av. 31 / Av. Aviación direct to Airport Terminal',
        },
        fromPemex: {
          distanceKm: 2.8,
          driveMinutes: 8,
          corridorEs: 'Av. Aviación / Acceso inmediato Base PEMEX–Aeropuerto',
          corridorEn: 'Av. Aviación / Immediate PEMEX Base–Airport link',
        },
      },
    ],
  },

  mxpro: {
    portId: 'mxpro',
    asipona: {
      id: 'asipona',
      labelEs: 'ASIPONA Progreso (Terminal Remota Km 6.5)',
      labelEn: 'ASIPONA Progreso (Offshore Pier Km 6.5)',
      shortLabelEs: 'ASIPONA',
      shortLabelEn: 'ASIPONA',
      lat: 21.3418,
      lng: -89.6712,
      addressNoteEs: 'Viaducto de Arcos Km 6.5, Terminal Remota Progreso, Yuc.',
      addressNoteEn: '6.5 km Viaduct Pier, Progreso Remote Terminal, Yuc.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX TAD Progreso / Terminal Hidrocarburos',
      labelEn: 'PEMEX Progreso Storage & Fuel Pier',
      shortLabelEs: 'PEMEX TAD',
      shortLabelEn: 'PEMEX TAD',
      lat: 21.2815,
      lng: -89.665,
      addressNoteEs: 'Carr. Mérida–Progreso Km 30.5 / Enlace ducto Terminal Remota, Yuc.',
      addressNoteEn: 'Mérida–Progreso Hwy Km 30.5 / Remote Pier Pipeline Link, Yuc.',
    },
    airports: [
      {
        iata: 'MID',
        name: 'Aeropuerto Internacional de Mérida (Manuel Crescencio Rejón)',
        lat: 20.937,
        lng: -89.6577,
        international: true,
        fromAsipona: {
          distanceKm: 52,
          driveMinutes: 50,
          corridorEs: 'Viaducto Progreso (6.5 km) → Autopista Progreso–Mérida → Periférico Poniente',
          corridorEn: 'Progreso Viaduct (6.5 km) → Progreso–Mérida Hwy → West Ring Rd',
        },
        fromPemex: {
          distanceKm: 43,
          driveMinutes: 39,
          corridorEs: 'Autopista Progreso–Mérida (Mex-261) → Periférico Poniente → MID',
          corridorEn: 'Progreso–Mérida Hwy (Mex-261) → West Ring Rd → MID',
        },
      },
    ],
  },

  mxman: {
    portId: 'mxman',
    asipona: {
      id: 'asipona',
      labelEs: 'ASIPONA Manzanillo (Recinto Fiscal San Pedrito)',
      labelEn: 'ASIPONA Manzanillo (Main Port Enclosure)',
      shortLabelEs: 'ASIPONA',
      shortLabelEn: 'ASIPONA',
      lat: 19.0604,
      lng: -104.2948,
      addressNoteEs: 'Av. Teniente Azueta 9, Col. Burócrata, Manzanillo, Col.',
      addressNoteEn: 'Av. Teniente Azueta 9, Burócrata, Manzanillo, Col.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX TASP / Terminal Marítima Manzanillo',
      labelEn: 'PEMEX TASP / Manzanillo Marine Terminal',
      shortLabelEs: 'PEMEX TASP',
      shortLabelEn: 'PEMEX TASP',
      lat: 19.0518,
      lng: -104.3168,
      addressNoteEs: 'Zona Sur Bahía de Manzanillo / Acceso Campos, Col.',
      addressNoteEn: 'South Manzanillo Bay / Campos Access Rd, Col.',
    },
    airports: [
      {
        iata: 'ZLO',
        name: 'Aeropuerto Internacional Playa de Oro (Manzanillo)',
        lat: 19.1448,
        lng: -104.5586,
        international: true,
        fromAsipona: {
          distanceKm: 42,
          driveMinutes: 48,
          corridorEs: 'Blvd. Miguel de la Madrid → Libramiento El Naranjo → Mex-200',
          corridorEn: 'Blvd. Miguel de la Madrid → El Naranjo Bypass → Mex-200',
        },
        fromPemex: {
          distanceKm: 47,
          driveMinutes: 55,
          corridorEs: 'Acceso Campos → Túnel Ferroviario / Centro → Blvd. Miguel de la Madrid → ZLO',
          corridorEn: 'Campos Rd → Downtown → Blvd. Miguel de la Madrid → ZLO',
        },
      },
      {
        iata: 'GDL',
        name: 'Aeropuerto Internacional de Guadalajara',
        lat: 20.5218,
        lng: -103.3112,
        international: true,
        fromAsipona: {
          distanceKm: 288,
          driveMinutes: 210,
          corridorEs: 'Autopista Manzanillo–Colima–Guadalajara (Mex-54D)',
          corridorEn: 'Manzanillo–Colima–Guadalajara Tollway (Mex-54D)',
        },
        fromPemex: {
          distanceKm: 284,
          driveMinutes: 205,
          corridorEs: 'Libramiento Tapeixtles → Autopista Mex-54D hacia Colima/GDL',
          corridorEn: 'Tapeixtles Bypass → Tollway Mex-54D to Colima/GDL',
        },
      },
    ],
  },

  mxpva: {
    portId: 'mxpva',
    asipona: {
      id: 'asipona',
      labelEs: 'ASIPONA Puerto Vallarta (Terminal Marítima)',
      labelEn: 'ASIPONA Puerto Vallarta (Marine Terminal)',
      shortLabelEs: 'ASIPONA',
      shortLabelEn: 'ASIPONA',
      lat: 20.6542,
      lng: -105.2412,
      addressNoteEs: 'Blvd. Francisco Medina Ascencio Km 4.5, Zona Hotelera Norte, Jal.',
      addressNoteEn: 'Blvd. Francisco Medina Ascencio Km 4.5, North Hotel Zone, Jal.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'Terminal de Combustibles / Marina Vallarta (Enlace TAD)',
      labelEn: 'Fuel Supply Dock / Marina Vallarta Access',
      shortLabelEs: 'Zona Combustible',
      shortLabelEn: 'Fuel Zone',
      lat: 20.6655,
      lng: -105.2498,
      addressNoteEs: 'Acceso Marina Vallarta / Av. Paseo de la Marina, Puerto Vallarta, Jal.',
      addressNoteEn: 'Marina Vallarta Gate / Paseo de la Marina, Puerto Vallarta, Jal.',
    },
    airports: [
      {
        iata: 'PVR',
        name: 'Aeropuerto Internacional Lic. Gustavo Díaz Ordaz (Puerto Vallarta)',
        lat: 20.6801,
        lng: -105.2542,
        international: true,
        fromAsipona: {
          distanceKm: 4.8,
          driveMinutes: 12,
          corridorEs: 'Blvd. Francisco Medina Ascencio Norte directo',
          corridorEn: 'Blvd. Francisco Medina Ascencio Northbound direct',
        },
        fromPemex: {
          distanceKm: 2.9,
          driveMinutes: 8,
          corridorEs: 'Paseo de la Marina → Blvd. Medina Ascencio → PVR',
          corridorEn: 'Paseo de la Marina → Blvd. Medina Ascencio → PVR',
        },
      },
    ],
  },

  mxens: {
    portId: 'mxens',
    asipona: {
      id: 'asipona',
      labelEs: 'ASIPONA Ensenada (Recinto Portuario)',
      labelEn: 'ASIPONA Ensenada (Main Port)',
      shortLabelEs: 'ASIPONA',
      shortLabelEn: 'ASIPONA',
      lat: 31.8595,
      lng: -116.6285,
      addressNoteEs: 'Blvd. Teniente Azueta 224, Recinto Portuario, Ensenada, B.C.',
      addressNoteEn: 'Blvd. Teniente Azueta 224, Port Enclosure, Ensenada, B.C.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX TAD Ensenada / Costa Azul (El Sauzal)',
      labelEn: 'PEMEX Storage / Costa Azul Energy Zone (El Sauzal)',
      shortLabelEs: 'PEMEX / Sauzal',
      shortLabelEn: 'PEMEX / Sauzal',
      lat: 31.9012,
      lng: -116.7015,
      addressNoteEs: 'Carr. Escénica Tijuana–Ensenada Km 103, Zona El Sauzal / Energía, B.C.',
      addressNoteEn: 'Scenic Hwy Tijuana–Ensenada Km 103, El Sauzal / Energy Zone, B.C.',
    },
    airports: [
      {
        iata: 'TIJ',
        name: 'Aeropuerto Internacional de Tijuana (CBX Cross Border Xpress)',
        lat: 32.5411,
        lng: -116.9702,
        international: true,
        fromAsipona: {
          distanceKm: 108,
          driveMinutes: 90,
          corridorEs: 'Autopista Escénica Ensenada–Tijuana (Mex-1D) → Blvd. Aeropuerto',
          corridorEn: 'Ensenada–Tijuana Scenic Tollway (Mex-1D) → Airport Blvd',
        },
        fromPemex: {
          distanceKm: 98,
          driveMinutes: 80,
          corridorEs: 'Acceso directo El Sauzal → Autopista Escénica Mex-1D → TIJ/CBX',
          corridorEn: 'Direct El Sauzal access → Scenic Tollway Mex-1D → TIJ/CBX',
        },
      },
      {
        iata: 'SAN',
        name: 'San Diego International Airport (vía cruce San Ysidro / CBX)',
        lat: 32.7338,
        lng: -117.1933,
        international: true,
        fromAsipona: {
          distanceKm: 138,
          driveMinutes: 145,
          corridorEs: 'Autopista Mex-1D → Cruce Fronterizo San Ysidro / I-5 Norte',
          corridorEn: 'Mex-1D Tollway → San Ysidro Border Crossing / I-5 North',
        },
        fromPemex: {
          distanceKm: 128,
          driveMinutes: 135,
          corridorEs: 'El Sauzal → Mex-1D → San Ysidro / I-5 Norte',
          corridorEn: 'El Sauzal → Mex-1D → San Ysidro / I-5 North',
        },
      },
    ],
  },

  mxlap: {
    portId: 'mxlap',
    asipona: {
      id: 'asipona',
      labelEs: 'API BCS / Puerto de Pichilingue (La Paz)',
      labelEn: 'API BCS / Pichilingue Port (La Paz)',
      shortLabelEs: 'API Pichilingue',
      shortLabelEn: 'API Pichilingue',
      lat: 24.2675,
      lng: -110.3268,
      addressNoteEs: 'Carr. a Pichilingue Km 17, Puerto Comercial Pichilingue, B.C.S.',
      addressNoteEn: 'Pichilingue Hwy Km 17, Commercial Port, La Paz, B.C.S.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX TASP / Terminal Marítima Punta Prieta',
      labelEn: 'PEMEX TASP / Punta Prieta Marine Terminal',
      shortLabelEs: 'PEMEX Prieta',
      shortLabelEn: 'PEMEX Prieta',
      lat: 24.2225,
      lng: -110.3055,
      addressNoteEs: 'Carr. a Pichilingue Km 9.5, Terminal PEMEX Punta Prieta, B.C.S.',
      addressNoteEn: 'Pichilingue Hwy Km 9.5, PEMEX Punta Prieta Terminal, B.C.S.',
    },
    airports: [
      {
        iata: 'LAP',
        name: 'Aeropuerto Internacional Manuel Márquez de León (La Paz)',
        lat: 24.0727,
        lng: -110.3625,
        international: true,
        fromAsipona: {
          distanceKm: 28,
          driveMinutes: 35,
          corridorEs: 'Carr. a Pichilingue → Malecón / Libramiento Norte → Carr. al Sur (Mex-1)',
          corridorEn: 'Pichilingue Hwy → North Bypass → Federal Hwy Mex-1',
        },
        fromPemex: {
          distanceKm: 21,
          driveMinutes: 27,
          corridorEs: 'Punta Prieta → Libramiento Santiago Oceguera → Mex-1 → LAP',
          corridorEn: 'Punta Prieta → Santiago Oceguera Bypass → Mex-1 → LAP',
        },
      },
      {
        iata: 'SJD',
        name: 'Aeropuerto Internacional de Los Cabos',
        lat: 23.1518,
        lng: -109.721,
        international: true,
        fromAsipona: {
          distanceKm: 194,
          driveMinutes: 155,
          corridorEs: 'Carr. Pichilingue → Carr. Transpeninsular Mex-1 Sur (vía San Antonio)',
          corridorEn: 'Pichilingue Hwy → Transpeninsular Hwy Mex-1 South',
        },
        fromPemex: {
          distanceKm: 187,
          driveMinutes: 148,
          corridorEs: 'Punta Prieta → Libramiento La Paz → Mex-1 Sur hacia SJD',
          corridorEn: 'Punta Prieta → La Paz Bypass → Mex-1 South to SJD',
        },
      },
    ],
  },

  mxmaz: {
    portId: 'mxmaz',
    asipona: {
      id: 'asipona',
      labelEs: 'ASIPONA Mazatlán (Recinto Fiscal)',
      labelEn: 'ASIPONA Mazatlán (Fiscal Port)',
      shortLabelEs: 'ASIPONA',
      shortLabelEn: 'ASIPONA',
      lat: 23.1955,
      lng: -106.4168,
      addressNoteEs: 'Interior Recinto Fiscal s/n, Col. Playa Sur, Mazatlán, Sin.',
      addressNoteEn: 'Fiscal Port Enclosure, Playa Sur, Mazatlán, Sin.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX TASP / Terminal Marítima Mazatlán',
      labelEn: 'PEMEX TASP / Mazatlán Marine Terminal',
      shortLabelEs: 'PEMEX TASP',
      shortLabelEn: 'PEMEX TASP',
      lat: 23.2045,
      lng: -106.4045,
      addressNoteEs: 'Col. Esperanza / Estero de Urías, Terminal Marítima PEMEX, Sin.',
      addressNoteEn: 'Estero de Urías, PEMEX Marine Terminal, Mazatlán, Sin.',
    },
    airports: [
      {
        iata: 'MZT',
        name: 'Aeropuerto Internacional General Rafael Buelna (Mazatlán)',
        lat: 23.1614,
        lng: -106.2661,
        international: true,
        fromAsipona: {
          distanceKm: 23,
          driveMinutes: 30,
          corridorEs: 'Av. Gabriel Leyva → Carr. Internacional México 15 Sur → Entronque MZT',
          corridorEn: 'Av. Gabriel Leyva → Federal Hwy 15 South → MZT Junction',
        },
        fromPemex: {
          distanceKm: 19.5,
          driveMinutes: 25,
          corridorEs: 'Calz. Gabriel Leyva (Urías) → Carr. Mex-15 Sur directo a MZT',
          corridorEn: 'Gabriel Leyva Rd (Urías) → Federal Hwy 15 South direct to MZT',
        },
      },
    ],
  },

  mxtop: {
    portId: 'mxtop',
    asipona: {
      id: 'asipona',
      labelEs: 'ASIPONA Topolobampo',
      labelEn: 'ASIPONA Topolobampo',
      shortLabelEs: 'ASIPONA',
      shortLabelEn: 'ASIPONA',
      lat: 25.5882,
      lng: -109.0622,
      addressNoteEs: 'Acceso Parque Industrial Pesquero, Topolobampo, Sin.',
      addressNoteEn: 'Port Access Rd, Topolobampo, Sin.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX TASP / Terminal Marítima Topolobampo',
      labelEn: 'PEMEX TASP / Topolobampo Marine Terminal',
      shortLabelEs: 'PEMEX TASP',
      shortLabelEn: 'PEMEX TASP',
      lat: 25.5968,
      lng: -109.0512,
      addressNoteEs: 'Carr. Los Mochis–Topolobampo Km 19.5, Terminal PEMEX, Sin.',
      addressNoteEn: 'Los Mochis–Topolobampo Hwy Km 19.5, PEMEX Terminal, Sin.',
    },
    airports: [
      {
        iata: 'LMM',
        name: 'Aeropuerto Internacional Federal del Valle del Fuerte (Los Mochis)',
        lat: 25.6852,
        lng: -109.0808,
        international: true,
        fromAsipona: {
          distanceKm: 19.5,
          driveMinutes: 22,
          corridorEs: 'Carr. Topolobampo–Los Mochis (4 carriles) → Desviación Aeropuerto LMM',
          corridorEn: 'Topolobampo–Los Mochis 4-lane Hwy → LMM Airport Exit',
        },
        fromPemex: {
          distanceKm: 17.8,
          driveMinutes: 19,
          corridorEs: 'Entronque PEMEX Km 19.5 → Carr. Topolobampo–Los Mochis → LMM',
          corridorEn: 'PEMEX Km 19.5 Gate → Topolobampo–Los Mochis Hwy → LMM',
        },
      },
    ],
  },

  mxgua: {
    portId: 'mxgua',
    asipona: {
      id: 'asipona',
      labelEs: 'ASIPONA Guaymas (Recinto Portuario)',
      labelEn: 'ASIPONA Guaymas (Port Enclosure)',
      shortLabelEs: 'ASIPONA',
      shortLabelEn: 'ASIPONA',
      lat: 27.9212,
      lng: -110.8924,
      addressNoteEs: 'Recinto Portuario Zona Franca, Guaymas, Son.',
      addressNoteEn: 'Port Enclosure Free Zone, Guaymas, Son.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX TASP / Terminal Marítima Guaymas (Punta Lastra)',
      labelEn: 'PEMEX TASP / Guaymas Marine Terminal (Punta Lastra)',
      shortLabelEs: 'PEMEX TASP',
      shortLabelEn: 'PEMEX TASP',
      lat: 27.9078,
      lng: -110.8805,
      addressNoteEs: 'Fracción Sur Bahía de Guaymas / Punta Lastra, Son.',
      addressNoteEn: 'South Guaymas Bay / Punta Lastra Terminal, Son.',
    },
    airports: [
      {
        iata: 'HMO',
        name: 'Aeropuerto Internacional de Hermosillo (Gral. Ignacio Pesqueira)',
        lat: 29.0959,
        lng: -111.0479,
        international: true,
        fromAsipona: {
          distanceKm: 138,
          driveMinutes: 95,
          corridorEs: 'Carr. Federal Mex-15 (4 carriles) → Periférico Poniente Hermosillo → HMO',
          corridorEn: 'Federal Hwy Mex-15 North → Hermosillo West Ring Rd → HMO',
        },
        fromPemex: {
          distanceKm: 142,
          driveMinutes: 100,
          corridorEs: 'Acceso Punta Lastra → Calz. Agustín García López → Mex-15 Norte',
          corridorEn: 'Punta Lastra Rd → Calz. García López → Mex-15 North',
        },
      },
      {
        iata: 'GYM',
        name: 'Aeropuerto Internacional de Guaymas',
        lat: 27.969,
        lng: -110.9252,
        international: true,
        fromAsipona: {
          distanceKm: 8.6,
          driveMinutes: 14,
          corridorEs: 'Blvd. Sánchez Taboada → Carr. Mex-15 Norte → Acceso GYM',
          corridorEn: 'Blvd. Sánchez Taboada → Mex-15 North → GYM Access',
        },
        fromPemex: {
          distanceKm: 11.4,
          driveMinutes: 19,
          corridorEs: 'Punta Lastra → Calz. García López → Acceso Aeropuerto GYM',
          corridorEn: 'Punta Lastra → Calz. García López → GYM Airport Road',
        },
      },
    ],
  },

  mxscz: {
    portId: 'mxscz',
    asipona: {
      id: 'asipona',
      labelEs: 'ASIPONA Salina Cruz (Puerto Comercial)',
      labelEn: 'ASIPONA Salina Cruz (Commercial Port)',
      shortLabelEs: 'ASIPONA',
      shortLabelEn: 'ASIPONA',
      lat: 16.1672,
      lng: -95.1972,
      addressNoteEs: 'Interior Recinto Fiscal s/n, Col. Cantarranas, Salina Cruz, Oax.',
      addressNoteEn: 'Fiscal Port Enclosure, Cantarranas, Salina Cruz, Oax.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX TASP / Terminal Marítima Salina Cruz (Refinería)',
      labelEn: 'PEMEX TASP / Salina Cruz Marine Terminal & Refinery',
      shortLabelEs: 'PEMEX TASP',
      shortLabelEn: 'PEMEX TASP',
      lat: 16.1602,
      lng: -95.2145,
      addressNoteEs: 'Calz. Refinería / Terminal Marítima PEMEX (Monoboyas y Muelles), Oax.',
      addressNoteEn: 'Refinery Ave / PEMEX Marine Terminal & SPMs, Salina Cruz, Oax.',
    },
    airports: [
      {
        iata: 'HUX',
        name: 'Aeropuerto Internacional de Bahías de Huatulco',
        lat: 15.7753,
        lng: -96.2626,
        international: true,
        fromAsipona: {
          distanceKm: 148,
          driveMinutes: 135,
          corridorEs: 'Carr. Costera Federal Mex-200 Poniente vía Astata–Huatulco',
          corridorEn: 'Coastal Federal Hwy Mex-200 West via Astata–Huatulco',
        },
        fromPemex: {
          distanceKm: 144,
          driveMinutes: 130,
          corridorEs: 'Salida directa Mex-200 Poniente desde zona Refinería/TASP',
          corridorEn: 'Direct Mex-200 Westbound exit from Refinery/TASP gate',
        },
      },
      {
        iata: 'IZT',
        name: 'Aeropuerto Nacional de Ixtepec',
        lat: 16.4493,
        lng: -95.0937,
        international: false,
        fromAsipona: {
          distanceKm: 42,
          driveMinutes: 46,
          corridorEs: 'Carr. Transístmica Mex-185 → Tehuantepec → Ixtepec',
          corridorEn: 'Trans-Isthmus Hwy Mex-185 → Tehuantepec → Ixtepec',
        },
        fromPemex: {
          distanceKm: 46,
          driveMinutes: 52,
          corridorEs: 'Calz. Refinería → Entronque Mex-185 → Tehuantepec → IZT',
          corridorEn: 'Refinery Ave → Mex-185 Junction → Tehuantepec → IZT',
        },
      },
    ],
  },

  mxczm: {
    portId: 'mxczm',
    asipona: {
      id: 'asipona',
      labelEs: 'APIQROO Cozumel (Punta Langosta / SSA / Puerta Maya)',
      labelEn: 'APIQROO Cozumel (Cruise & Cargo Terminals)',
      shortLabelEs: 'API Cozumel',
      shortLabelEn: 'API Cozumel',
      lat: 20.478,
      lng: -86.9735,
      addressNoteEs: 'Carretera Costera Sur Km 4.5, Cozumel, Q. Roo',
      addressNoteEn: 'South Coastal Hwy Km 4.5, Cozumel, Q. Roo',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'Terminal de Carga / Transbordador Banco Playa (Combustible)',
      labelEn: 'Banco Playa Cargo & Fuel Ferry Berth',
      shortLabelEs: 'Muelle Carga',
      shortLabelEn: 'Cargo Berth',
      lat: 20.5218,
      lng: -86.9422,
      addressNoteEs: 'Zona Norte Banco Playa / Terminal de Carga Marítima, Cozumel, Q. Roo',
      addressNoteEn: 'North Zone Banco Playa / Cargo & Fuel Ferry Pier, Cozumel, Q. Roo',
    },
    airports: [
      {
        iata: 'CZM',
        name: 'Aeropuerto Internacional de Cozumel',
        lat: 20.5224,
        lng: -86.9256,
        international: true,
        fromAsipona: {
          distanceKm: 7.4,
          driveMinutes: 14,
          corridorEs: 'Av. Rafael E. Melgar → Av. 65 Sur → Blvd. Aeropuerto',
          corridorEn: 'Av. Rafael E. Melgar → 65th Ave South → Airport Blvd',
        },
        fromPemex: {
          distanceKm: 3.1,
          driveMinutes: 7,
          corridorEs: 'Av. Félix González Canto → Blvd. Aeropuerto CZM',
          corridorEn: 'Av. Félix González Canto → CZM Airport Blvd',
        },
      },
      {
        iata: 'CUN',
        name: 'Aeropuerto Internacional de Cancún (vía ferry Playa del Carmen)',
        lat: 21.0365,
        lng: -86.8771,
        international: true,
        fromAsipona: {
          distanceKm: 78,
          driveMinutes: 120,
          corridorEs: 'Ferry Cozumel–Playa del Carmen (40 min) + Carr. Federal 307 Norte (55 km)',
          corridorEn: 'Cozumel–Playa del Carmen Ferry (40 min) + Federal Hwy 307 North (55 km)',
        },
        fromPemex: {
          distanceKm: 80,
          driveMinutes: 125,
          corridorEs: 'Traslado a Muelle Fiscal → Ferry Playa del Carmen → Carr. 307 Norte',
          corridorEn: 'Transfer to Fiscal Pier → Ferry to Playa del Carmen → Hwy 307 North',
        },
      },
    ],
  },

  mxcun: {
    portId: 'mxcun',
    asipona: {
      id: 'asipona',
      labelEs: 'APIQROO Puerto Juárez / Puerto Morelos',
      labelEn: 'APIQROO Puerto Juárez / Puerto Morelos',
      shortLabelEs: 'API Puerto',
      shortLabelEn: 'API Port',
      lat: 20.841,
      lng: -86.8758,
      addressNoteEs: 'Recinto Portuario Puerto Morelos / Puerto Juárez, Q. Roo',
      addressNoteEn: 'Puerto Morelos / Puerto Juárez Port Enclosure, Q. Roo',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'Terminal Logística / Zona Combustible Punta Sam',
      labelEn: 'Punta Sam Cargo & Fuel Logistics Pier',
      shortLabelEs: 'Punta Sam',
      shortLabelEn: 'Punta Sam',
      lat: 21.2368,
      lng: -86.8035,
      addressNoteEs: 'Carr. Punta Sam Km 5, Terminal Marítima de Carga, Cancún, Q. Roo',
      addressNoteEn: 'Punta Sam Rd Km 5, Cargo Marine Terminal, Cancún, Q. Roo',
    },
    airports: [
      {
        iata: 'CUN',
        name: 'Aeropuerto Internacional de Cancún',
        lat: 21.0365,
        lng: -86.8771,
        international: true,
        fromAsipona: {
          distanceKm: 26,
          driveMinutes: 28,
          corridorEs: 'Carr. Federal 307 Norte directo hacia Aeropuerto CUN',
          corridorEn: 'Federal Hwy 307 Northbound direct to CUN Airport',
        },
        fromPemex: {
          distanceKm: 29,
          driveMinutes: 36,
          corridorEs: 'Av. José López Portillo → Blvd. Luis Donaldo Colosio → CUN',
          corridorEn: 'Av. López Portillo → Blvd. Colosio → CUN Airport',
        },
      },
    ],
  },

  mxsey: {
    portId: 'mxsey',
    asipona: {
      id: 'asipona',
      labelEs: 'APICAM Puerto de Seybaplaya (Terminal Altura)',
      labelEn: 'APICAM Seybaplaya Port (Deepwater Pier)',
      shortLabelEs: 'APICAM Seyba',
      shortLabelEn: 'APICAM Seyba',
      lat: 19.6565,
      lng: -90.7082,
      addressNoteEs: 'Viaducto Marítimo Km 4.5, Seybaplaya, Camp.',
      addressNoteEn: '4.5 km Offshore Pier, Seybaplaya, Camp.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX TAD Lerma / Terminal Marítima Campeche',
      labelEn: 'PEMEX Lerma Marine Fuel Terminal (Campeche)',
      shortLabelEs: 'PEMEX Lerma',
      shortLabelEn: 'PEMEX Lerma',
      lat: 19.8058,
      lng: -90.5985,
      addressNoteEs: 'Carr. Costera Lerma Km 10, Terminal Marítima PEMEX, Camp.',
      addressNoteEn: 'Lerma Coastal Hwy Km 10, PEMEX Marine Terminal, Camp.',
    },
    airports: [
      {
        iata: 'CPE',
        name: 'Aeropuerto Internacional Ing. Alberto Acuña Ongay (Campeche)',
        lat: 19.8168,
        lng: -90.5003,
        international: true,
        fromAsipona: {
          distanceKm: 36,
          driveMinutes: 36,
          corridorEs: 'Autopista Champotón–Campeche (Mex-180D) → Periférico Pablo García → CPE',
          corridorEn: 'Champotón–Campeche Tollway (Mex-180D) → Campeche Ring Rd → CPE',
        },
        fromPemex: {
          distanceKm: 15.2,
          driveMinutes: 20,
          corridorEs: 'Carr. Lerma–Campeche → Av. López Portillo → Aeropuerto CPE',
          corridorEn: 'Lerma–Campeche Rd → Av. López Portillo → CPE Airport',
        },
      },
    ],
  },

  mxrst: {
    portId: 'mxrst',
    asipona: {
      id: 'asipona',
      labelEs: 'Capitanía / Terminal Marítima Rosarito',
      labelEn: 'Harbor Master / Rosarito Marine Terminal',
      shortLabelEs: 'Terminal Mar.',
      shortLabelEn: 'Marine Term.',
      lat: 32.362,
      lng: -117.0645,
      addressNoteEs: 'Zona Costera Playas de Rosarito, B.C.',
      addressNoteEn: 'Playas de Rosarito Coastal Terminal, B.C.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX TASP / Terminal Marítima Rosarito (Monoboyas)',
      labelEn: 'PEMEX TASP / Rosarito Offshore Terminal (SPMs)',
      shortLabelEs: 'PEMEX TASP',
      shortLabelEn: 'PEMEX TASP',
      lat: 32.3712,
      lng: -117.0628,
      addressNoteEs: 'Carr. Libre Tijuana–Ensenada Km 21.5, TASP PEMEX Rosarito, B.C.',
      addressNoteEn: 'Tijuana–Ensenada Hwy Km 21.5, PEMEX TASP Rosarito, B.C.',
    },
    airports: [
      {
        iata: 'TIJ',
        name: 'Aeropuerto Internacional de Tijuana (CBX)',
        lat: 32.5411,
        lng: -116.9702,
        international: true,
        fromAsipona: {
          distanceKm: 31,
          driveMinutes: 34,
          corridorEs: 'Autopista Escénica Rosarito–Tijuana → Libramiento Sur → Blvd. Aeropuerto',
          corridorEn: 'Rosarito–Tijuana Scenic Hwy → South Bypass → Airport Blvd',
        },
        fromPemex: {
          distanceKm: 28.5,
          driveMinutes: 30,
          corridorEs: 'Acceso TASP Km 21.5 → Corredor 2000 / Libramiento → TIJ/CBX',
          corridorEn: 'TASP Gate Km 21.5 → Corredor 2000 / Bypass → TIJ/CBX',
        },
      },
    ],
  },

  mxpmd: {
    portId: 'mxpmd',
    asipona: {
      id: 'asipona',
      labelEs: 'ASIPONA Puerto Chiapas (Puerto Madero)',
      labelEn: 'ASIPONA Puerto Chiapas (Puerto Madero)',
      shortLabelEs: 'ASIPONA',
      shortLabelEn: 'ASIPONA',
      lat: 14.7062,
      lng: -92.3982,
      addressNoteEs: 'Edificio Administrativo ASIPONA, Puerto Madero, Tapachula, Chis.',
      addressNoteEn: 'ASIPONA HQ, Puerto Madero, Tapachula, Chis.',
    },
    pemex: {
      id: 'pemex',
      labelEs: 'PEMEX TAD Tapachula / Terminal de Usos Múltiples',
      labelEn: 'PEMEX Tapachula Fuel Terminal / Multi-Purpose Berth',
      shortLabelEs: 'PEMEX TAD',
      shortLabelEn: 'PEMEX TAD',
      lat: 14.7825,
      lng: -92.3568,
      addressNoteEs: 'Carr. Tapachula–Puerto Madero Km 14, TAD PEMEX, Chis.',
      addressNoteEn: 'Tapachula–Puerto Madero Hwy Km 14, PEMEX Storage, Chis.',
    },
    airports: [
      {
        iata: 'TAP',
        name: 'Aeropuerto Internacional de Tapachula',
        lat: 14.7943,
        lng: -92.37,
        international: true,
        fromAsipona: {
          distanceKm: 13.4,
          driveMinutes: 17,
          corridorEs: 'Carr. Puerto Madero–Tapachula (4 carriles) → Desviación Aeropuerto TAP',
          corridorEn: 'Puerto Madero–Tapachula 4-lane Hwy → TAP Airport Exit',
        },
        fromPemex: {
          distanceKm: 3.6,
          driveMinutes: 6,
          corridorEs: 'Carr. a Puerto Madero → Acceso inmediato Terminal Aérea TAP',
          corridorEn: 'Puerto Madero Hwy → Immediate TAP Airport Access',
        },
      },
    ],
  },
};

export function getPortAirportMapProfile(portId: string): PortAirportMapProfile {
  return PORT_AIRPORT_ROUTE_PROFILES[portId] ?? PORT_AIRPORT_ROUTE_PROFILES.mxcoa;
}

export interface ProjectedGeoPoint {
  id: string;
  x: number;
  y: number;
  lat: number;
  lng: number;
}

export interface GeoProjectionResult {
  points: Record<string, ProjectedGeoPoint>;
  scaleBarKm: number;
  scaleBarPx: number;
  centerLat: number;
  centerLng: number;
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

/**
 * Projects a set of real WGS84 coordinates into an SVG viewport with cos(lat) aspect ratio preservation
 * and computes a realistic metric scale bar.
 */
export function projectGeoPointsToViewport(
  input: Array<{ id: string; lat: number; lng: number }>,
  width: number,
  height: number,
  padding = 64
): GeoProjectionResult {
  if (input.length === 0) {
    return {
      points: {},
      scaleBarKm: 10,
      scaleBarPx: 80,
      centerLat: 19.4,
      centerLng: -99.1,
    };
  }

  const avgLat = input.reduce((acc, p) => acc + p.lat, 0) / input.length;
  const avgLng = input.reduce((acc, p) => acc + p.lng, 0) / input.length;
  const cosLat = Math.max(0.2, Math.cos((avgLat * Math.PI) / 180));

  const raw = input.map((p) => ({
    ...p,
    rx: (p.lng - avgLng) * cosLat * 111.32, // km East
    ry: -(p.lat - avgLat) * 110.574, // km South (SVG y increases downward)
  }));

  const minX = Math.min(...raw.map((p) => p.rx));
  const maxX = Math.max(...raw.map((p) => p.rx));
  const minY = Math.min(...raw.map((p) => p.ry));
  const maxY = Math.max(...raw.map((p) => p.ry));

  const spanKmX = Math.max(4, maxX - minX);
  const spanKmY = Math.max(4, maxY - minY);

  const availW = Math.max(80, width - padding * 2);
  const availH = Math.max(80, height - padding * 2);
  const pxPerKm = Math.min(availW / spanKmX, availH / spanKmY);

  const midRawX = (minX + maxX) / 2;
  const midRawY = (minY + maxY) / 2;

  const points: Record<string, ProjectedGeoPoint> = {};
  for (const p of raw) {
    const x = width / 2 + (p.rx - midRawX) * pxPerKm;
    const y = height / 2 + (p.ry - midRawY) * pxPerKm;
    points[p.id] = {
      id: p.id,
      lat: p.lat,
      lng: p.lng,
      x: Number(Math.max(padding * 0.65, Math.min(width - padding * 0.65, x)).toFixed(1)),
      y: Number(Math.max(padding * 0.65, Math.min(height - padding * 0.65, y)).toFixed(1)),
    };
  }

  // Pick a clean rounded metric scale bar targeting ~70-130px width
  const targetKm = 95 / pxPerKm;
  const niceSteps = [1, 2, 5, 10, 15, 20, 25, 50, 75, 100, 150, 200];
  let scaleBarKm = niceSteps[0];
  for (const step of niceSteps) {
    if (step <= targetKm * 1.25) scaleBarKm = step;
  }
  const scaleBarPx = Math.max(44, Math.min(160, Math.round(scaleBarKm * pxPerKm)));

  return {
    points,
    scaleBarKm,
    scaleBarPx,
    centerLat: Number(avgLat.toFixed(4)),
    centerLng: Number(avgLng.toFixed(4)),
  };
}
