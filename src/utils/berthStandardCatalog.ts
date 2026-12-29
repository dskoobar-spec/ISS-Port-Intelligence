import type {
  BerthStandardColumnDef,
  BerthStandardFieldDef,
  BerthStandardSection,
} from '../types/port';

export type StandardSheetKey =
  | 'profile'
  | 'equipment'
  | 'rates'
  | 'facilities'
  | 'sources';

export const STANDARD_SHEET_META: Record<
  StandardSheetKey,
  {
    excelName: string;
    title: string;
    titleEs: string;
    note: string;
    noteEs: string;
  }
> = {
  profile: {
    excelName: 'Berth Master Profile',
    title: 'Berth Master Profile',
    titleEs: '1. Perfil Maestro de Muelle',
    note: 'Standardized port, terminal and berth specifications across Identity, Approach, Vessel limits, Berth structure, Operations and Services.',
    noteEs:
      'Especificaciones estandarizadas por puerto, terminal y muelle en 6 secciones (123 campos: 25 Priority y 98 Standard).',
  },
  equipment: {
    excelName: 'Cargo equipment inventory',
    title: 'Cargo equipment inventory',
    titleEs: '2. Inventario de Equipo de Carga',
    note: 'One row per equipment unit/configuration and berth served. Repeat shared Equipment IDs for each berth served; do not total repeated assets.',
    noteEs:
      'Una fila por equipo/configuración y muelle atendido. Repite los Equipment ID compartidos por cada muelle sin sumar activos repetidos.',
  },
  rates: {
    excelName: 'Rates',
    title: 'Commodity handling and productivity',
    titleEs: '3. Rendimientos y Rates',
    note: 'One row per berth, commodity, direction and equipment configuration. Separate rated capacity from achieved rates and specify the denominator.',
    noteEs:
      'Una fila por muelle, producto, sentido (carga/descarga) y configuración de equipo. Separa capacidad nominal de tasa lograda y especifica el denominador.',
  },
  facilities: {
    excelName: 'Cargo acceptance & facilities',
    title: 'Cargo acceptance and landside facilities',
    titleEs: '4. Aceptación de Carga e Instalaciones',
    note: 'One row per berth, commodity and facility. Repeat shared Facility IDs for each berth served; capacities are not additive across repeated IDs.',
    noteEs:
      'Una fila por muelle, producto e instalación. Repite los Facility ID compartidos por muelle; las capacidades no son aditivas entre IDs repetidos.',
  },
  sources: {
    excelName: 'Sources and verification',
    title: 'Sources and verification',
    titleEs: '5. Fuentes y Verificación',
    note: 'Assign a unique Source ID. Use multiple source rows when verification dates or applicability differ; cite exact pages or sections.',
    noteEs:
      'Asigna un Source ID único. Usa múltiples filas cuando difieran fechas de verificación o aplicabilidad; cita páginas o secciones exactas.',
  },
};

export const BERTH_STANDARD_SECTIONS: BerthStandardSection[] = [
  'Identity',
  'Approach',
  'Vessel limits',
  'Berth structure',
  'Operations',
  'Services',
];

export const BERTH_SECTION_LABELS_ES: Record<BerthStandardSection, string> = {
  Identity: 'Identidad',
  Approach: 'Aproximación y Canal',
  'Vessel limits': 'Límites de Buque',
  'Berth structure': 'Estructura de Muelle',
  Operations: 'Operaciones',
  Services: 'Servicios',
};

const YES_NO_CONDITIONAL = ['Yes', 'No', 'Conditional', 'On request', 'Unknown'];
const VALUE_STATUS_CHOICES = ['Verified', 'Estimated', 'Operator declared', 'Pending verification', 'Superseded'];

/**
 * Complete 123-field Berth Master Profile specification matching the user's Excel template verbatim:
 * Identity (22) + Approach (16) + Vessel limits (28) + Berth structure (21) + Operations (27) + Services (9) = 123 fields
 * Priority: 25 fields | Standard: 98 fields
 */
export const BERTH_STANDARD_FIELDS: BerthStandardFieldDef[] = [
  // ======================== IDENTITY (22) ========================
  { key: 'id_berth_id', section: 'Identity', field: 'Berth ID', unitOrType: 'Text', priority: 'Priority', inputType: 'text', helperEs: 'Identificador único del muelle' },
  { key: 'id_port_name', section: 'Identity', field: 'Port name', unitOrType: 'Text', priority: 'Priority', inputType: 'text', helperEs: 'Nombre oficial del puerto' },
  { key: 'id_terminal_name', section: 'Identity', field: 'Terminal name', unitOrType: 'Text', priority: 'Priority', inputType: 'text', helperEs: 'Nombre oficial de la terminal' },
  { key: 'id_berth_name', section: 'Identity', field: 'Berth name', unitOrType: 'Text', priority: 'Priority', inputType: 'text', helperEs: 'Nombre o número del muelle / posición' },
  { key: 'id_alt_berth_names', section: 'Identity', field: 'Alternative berth names', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Nombres alternos o alias operativos' },
  { key: 'id_country', section: 'Identity', field: 'Country', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'País del puerto' },
  { key: 'id_un_locode', section: 'Identity', field: 'UN/LOCODE', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Código UN/LOCODE (ej. MXCOA)' },
  { key: 'id_terminal_id', section: 'Identity', field: 'Terminal ID', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Código interno o oficial de la terminal' },
  { key: 'id_latitude', section: 'Identity', field: 'Latitude', unitOrType: 'decimal degrees', priority: 'Priority', inputType: 'number', helperEs: 'Latitud en grados decimales (WGS84)' },
  { key: 'id_longitude', section: 'Identity', field: 'Longitude', unitOrType: 'decimal degrees', priority: 'Priority', inputType: 'number', helperEs: 'Longitud en grados decimales (WGS84)' },
  { key: 'id_crs', section: 'Identity', field: 'Coordinate reference system', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Sistema geodésico (ej. WGS84)' },
  { key: 'id_endpoints_polygon', section: 'Identity', field: 'Berth endpoints / polygon', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Coordenadas de extremos o polígono del muelle' },
  { key: 'id_berth_heading', section: 'Identity', field: 'Berth heading', unitOrType: 'degrees true', priority: 'Standard', inputType: 'number', helperEs: 'Rumbo verdadero de la línea de atraque' },
  { key: 'id_berth_type', section: 'Identity', field: 'Berth type', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Tipo (Granelero, Líquidos, Multiusos, Contenedores)' },
  { key: 'id_berth_style', section: 'Identity', field: 'Berth style', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Estilo (Marginal quay, Finger pier, Jetty, Dolphin)' },
  { key: 'id_operator_name', section: 'Identity', field: 'Operator name', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Operador o concesionario del muelle' },
  { key: 'id_booking_contact', section: 'Identity', field: 'Booking contact', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Contacto comercial / programación de ventanas' },
  { key: 'id_operational_contact', section: 'Identity', field: 'Operational contact', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Contacto operativo 24/7 o agencia local' },
  { key: 'id_emergency_contact', section: 'Identity', field: 'Emergency contact', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Contacto de emergencias / Capitanía / CUMAR' },
  { key: 'id_vhf_channel', section: 'Identity', field: 'VHF channel', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Canal VHF de control portuario y maniobras' },
  { key: 'id_operational_status', section: 'Identity', field: 'Operational status', unitOrType: 'Choice', priority: 'Standard', inputType: 'choice', choices: ['Operational', 'Restricted', 'Under maintenance', 'Under construction', 'Decommissioned'], helperEs: 'Estatus operativo actual del muelle' },
  { key: 'id_berth_notes', section: 'Identity', field: 'Berth notes', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Observaciones generales del muelle' },

  // ======================== APPROACH (16) ========================
  { key: 'app_max_transit_air_draught', section: 'Approach', field: 'Maximum transit air draught', unitOrType: 'm', priority: 'Priority', inputType: 'number', helperEs: 'Calado aéreo máximo en tránsito (puentes/líneas)' },
  { key: 'app_air_clearance_ref', section: 'Approach', field: 'Air clearance reference / conditions', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Referencia o condición de galibo aéreo' },
  { key: 'app_max_approach_draught', section: 'Approach', field: 'Maximum approach draught', unitOrType: 'm', priority: 'Priority', inputType: 'number', helperEs: 'Calado máximo operativo de aproximación/canal' },
  { key: 'app_approach_depth', section: 'Approach', field: 'Approach depth', unitOrType: 'm', priority: 'Priority', inputType: 'number', helperEs: 'Profundidad del canal de acceso' },
  { key: 'app_approach_depth_datum', section: 'Approach', field: 'Approach depth datum', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Datum de profundidad de canal (ej. NBMI / MLLW)' },
  { key: 'app_min_ukc_m', section: 'Approach', field: 'Minimum approach UKC', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Margen mínimo bajo quilla (UKC) en metros' },
  { key: 'app_min_ukc_pct', section: 'Approach', field: 'Minimum approach UKC', unitOrType: '%', priority: 'Standard', inputType: 'number', helperEs: 'Margen mínimo bajo quilla (UKC) en porcentaje' },
  { key: 'app_ukc_rule', section: 'Approach', field: 'Approach UKC rule', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Regla oficial de UKC y squat en canal' },
  { key: 'app_channel_width', section: 'Approach', field: 'Channel width', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Ancho de plantilla del canal de navegación' },
  { key: 'app_one_way_traffic', section: 'Approach', field: 'One-way traffic restrictions', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Restricciones de tráfico en un solo sentido' },
  { key: 'app_lock_dimensions', section: 'Approach', field: 'Lock dimensions / restrictions', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Dimensiones de esclusas (si aplica)' },
  { key: 'app_turning_basin_diam', section: 'Approach', field: 'Turning basin diameter', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Diámetro de dársena de ciaboga' },
  { key: 'app_turning_basin_depth', section: 'Approach', field: 'Turning basin depth', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Profundidad de dársena de ciaboga' },
  { key: 'app_turning_restrictions', section: 'Approach', field: 'Turning restrictions', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Condiciones especiales de ciaboga' },
  { key: 'app_pilot_requirements', section: 'Approach', field: 'Pilot requirements', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Requisitos de practicaje obligatorio' },
  { key: 'app_tug_requirements', section: 'Approach', field: 'Tug requirements', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Requisitos de remolcadores y tiro a punto fijo' },

  // ======================== VESSEL LIMITS (28) ========================
  { key: 'vl_max_arrival_disp', section: 'Vessel limits', field: 'Maximum arrival displacement', unitOrType: 't', priority: 'Priority', inputType: 'number', helperEs: 'Desplazamiento máximo de arribo (toneladas)' },
  { key: 'vl_max_disp_alongside', section: 'Vessel limits', field: 'Maximum displacement alongside', unitOrType: 't', priority: 'Priority', inputType: 'number', helperEs: 'Desplazamiento máximo atracado' },
  { key: 'vl_min_disp_alongside', section: 'Vessel limits', field: 'Minimum displacement alongside', unitOrType: 't', priority: 'Priority', inputType: 'number', helperEs: 'Desplazamiento mínimo atracado' },
  { key: 'vl_max_dwt', section: 'Vessel limits', field: 'Maximum deadweight', unitOrType: 't', priority: 'Priority', inputType: 'number', helperEs: 'Peso muerto máximo (DWT)' },
  { key: 'vl_min_dwt', section: 'Vessel limits', field: 'Minimum deadweight', unitOrType: 't', priority: 'Priority', inputType: 'number', helperEs: 'Peso muerto mínimo (DWT)' },
  { key: 'vl_max_loa', section: 'Vessel limits', field: 'Maximum LOA', unitOrType: 'm', priority: 'Priority', inputType: 'number', helperEs: 'Eslora total máxima permitida (m)' },
  { key: 'vl_min_loa', section: 'Vessel limits', field: 'Minimum LOA', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Eslora mínima permitida (m)' },
  { key: 'vl_max_beam', section: 'Vessel limits', field: 'Maximum beam', unitOrType: 'm', priority: 'Priority', inputType: 'number', helperEs: 'Manga máxima permitida (m)' },
  { key: 'vl_max_arrival_draught', section: 'Vessel limits', field: 'Maximum arrival draught', unitOrType: 'm', priority: 'Priority', inputType: 'number', helperEs: 'Calado máximo de arribo (m)' },
  { key: 'vl_max_departure_draught', section: 'Vessel limits', field: 'Maximum departure draught', unitOrType: 'm', priority: 'Priority', inputType: 'number', helperEs: 'Calado máximo de zarpe (m)' },
  { key: 'vl_max_draught_alongside', section: 'Vessel limits', field: 'Maximum draught alongside', unitOrType: 'm', priority: 'Priority', inputType: 'number', helperEs: 'Calado máximo atracado en muelle (m)' },
  { key: 'vl_min_alongside_ukc_m', section: 'Vessel limits', field: 'Minimum alongside UKC', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'UKC mínimo atracado en metros' },
  { key: 'vl_min_alongside_ukc_pct', section: 'Vessel limits', field: 'Minimum alongside UKC', unitOrType: '%', priority: 'Standard', inputType: 'number', helperEs: 'UKC mínimo atracado en porcentaje' },
  { key: 'vl_alongside_ukc_rule', section: 'Vessel limits', field: 'Alongside UKC rule', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Regla de UKC en posición de atraque' },
  { key: 'vl_water_density', section: 'Vessel limits', field: 'Water density', unitOrType: 't/m3', priority: 'Standard', inputType: 'number', helperEs: 'Densidad del agua en muelle (ej. 1.008 / 1.025)' },
  { key: 'vl_permitted_side', section: 'Vessel limits', field: 'Permitted side alongside', unitOrType: 'Choice', priority: 'Standard', inputType: 'choice', choices: ['Port', 'Starboard', 'Either', 'Port preferred', 'Starboard preferred'], helperEs: 'Banda permitida de atraque' },
  { key: 'vl_required_bow_dir', section: 'Vessel limits', field: 'Required bow direction', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Orientación requerida de proa (hacia mar/canal)' },
  { key: 'vl_bow_overhang', section: 'Vessel limits', field: 'Bow overhang allowance', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Sobresaliente permitido en proa (m)' },
  { key: 'vl_stern_overhang', section: 'Vessel limits', field: 'Stern overhang allowance', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Sobresaliente permitido en popa (m)' },
  { key: 'vl_adjacent_berth_restr', section: 'Vessel limits', field: 'Adjacent berth restrictions', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Restricciones con muelles adyacentes' },
  { key: 'vl_always_afloat', section: 'Vessel limits', field: 'Always-afloat requirement', unitOrType: 'Choice', priority: 'Standard', inputType: 'choice', choices: ['Yes', 'No', 'Unknown'], helperEs: 'Requisito Always Afloat (AA)' },
  { key: 'vl_naabsa_permitted', section: 'Vessel limits', field: 'NAABSA permitted', unitOrType: 'Choice', priority: 'Standard', inputType: 'choice', choices: ['Yes', 'No', 'Conditional', 'Unknown'], helperEs: 'Not Always Afloat But Safely Aground permitido' },
  { key: 'vl_naabsa_conditions', section: 'Vessel limits', field: 'NAABSA approval conditions', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Condiciones de aprobación NAABSA' },
  { key: 'vl_geared_accepted', section: 'Vessel limits', field: 'Geared vessels accepted', unitOrType: 'Choice', priority: 'Priority', inputType: 'choice', choices: YES_NO_CONDITIONAL, helperEs: 'Acepta buques con grúas propias (Geared)' },
  { key: 'vl_gearless_accepted', section: 'Vessel limits', field: 'Gearless vessels accepted', unitOrType: 'Choice', priority: 'Priority', inputType: 'choice', choices: YES_NO_CONDITIONAL, helperEs: 'Acepta buques sin grúas propias (Gearless)' },
  { key: 'vl_ship_crane_reqs', section: 'Vessel limits', field: 'Ship crane requirements / restrictions', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Requisitos/límites de grúas del buque' },
  { key: 'vl_acceptance_lead_time', section: 'Vessel limits', field: 'Vessel acceptance lead time', unitOrType: 'hours', priority: 'Standard', inputType: 'number', helperEs: 'Anticipación requerida para aceptación de buque (h)' },
  { key: 'vl_approval_authority', section: 'Vessel limits', field: 'Approval authority / exceptions', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Autoridad que aprueba excepciones de buque' },

  // ======================== BERTH STRUCTURE (21) ========================
  { key: 'bs_berth_length', section: 'Berth structure', field: 'Berth length', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Longitud física del muelle (m)' },
  { key: 'bs_continuous_quay_length', section: 'Berth structure', field: 'Continuous quay / wharf length', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Longitud continua del frente de atraque (m)' },
  { key: 'bs_berth_width', section: 'Berth structure', field: 'Berth width', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Ancho de delantal / muelle (m)' },
  { key: 'bs_usable_contact_length', section: 'Berth structure', field: 'Usable berth contact length', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Longitud útil de contacto con defensas (m)' },
  { key: 'bs_parallel_body_length', section: 'Berth structure', field: 'Required vessel parallel body length', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Longitud mínima de cuerpo paralelo del buque (m)' },
  { key: 'bs_charted_depth', section: 'Berth structure', field: 'Charted depth alongside', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Profundidad de diseño / carta náutica en muelle (m)' },
  { key: 'bs_maintained_depth', section: 'Berth structure', field: 'Maintained depth alongside', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Profundidad de mantenimiento de dragado (m)' },
  { key: 'bs_latest_surveyed_depth', section: 'Berth structure', field: 'Latest surveyed depth alongside', unitOrType: 'm', priority: 'Priority', inputType: 'number', helperEs: 'Última profundidad batimétrica sondeada en muelle (m)' },
  { key: 'bs_depth_datum', section: 'Berth structure', field: 'Depth datum', unitOrType: 'Text', priority: 'Priority', inputType: 'text', helperEs: 'Datum batimétrico (ej. NBMI / MLLW / CD)' },
  { key: 'bs_latest_survey_date', section: 'Berth structure', field: 'Latest depth survey date', unitOrType: 'Date', priority: 'Priority', inputType: 'date', helperEs: 'Fecha del último sondeo batimétrico (YYYY-MM-DD)' },
  { key: 'bs_controlling_depth_loc', section: 'Berth structure', field: 'Controlling depth location', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Ubicación del punto de menor sonda en el muelle' },
  { key: 'bs_siltation_dredging', section: 'Berth structure', field: 'Siltation / dredging restrictions', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Azolve o restricciones de dragado' },
  { key: 'bs_wharf_height', section: 'Berth structure', field: 'Wharf height', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Altura de corona del muelle sobre datum (m)' },
  { key: 'bs_point_load_limit', section: 'Berth structure', field: 'Wharf point load limit', unitOrType: 't', priority: 'Standard', inputType: 'number', helperEs: 'Límite de carga puntual en muelle (t)' },
  { key: 'bs_distributed_load_limit', section: 'Berth structure', field: 'Wharf distributed load limit', unitOrType: 't/m2', priority: 'Standard', inputType: 'number', helperEs: 'Carga uniformemente distribuida máxima (t/m2)' },
  { key: 'bs_axle_load_limit', section: 'Berth structure', field: 'Wharf axle / wheel load limit', unitOrType: 't', priority: 'Standard', inputType: 'number', helperEs: 'Carga máxima por eje / rueda en muelle (t)' },
  { key: 'bs_load_assessment_ref', section: 'Berth structure', field: 'Load assessment reference', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Referencia de memoria de cálculo estructural' },
  { key: 'bs_bollard_inventory', section: 'Berth structure', field: 'Bollard / hook inventory', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Inventario y capacidad de bitas / ganchos de escape' },
  { key: 'bs_mooring_plan_ref', section: 'Berth structure', field: 'Mooring plan reference', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Referencia de plano de amarre oficial' },
  { key: 'bs_fender_type_spacing', section: 'Berth structure', field: 'Fender type and spacing', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Tipo y espaciamiento de defensas' },
  { key: 'bs_fender_design_ref', section: 'Berth structure', field: 'Fender design / compatibility reference', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Referencia de diseño/compatibilidad de defensas' },

  // ======================== OPERATIONS (27) ========================
  { key: 'op_night_berthing', section: 'Operations', field: 'Night berthing possible', unitOrType: 'Choice', priority: 'Standard', inputType: 'choice', choices: YES_NO_CONDITIONAL, helperEs: 'Atraque nocturno permitido' },
  { key: 'op_night_unberthing', section: 'Operations', field: 'Night unberthing possible', unitOrType: 'Choice', priority: 'Standard', inputType: 'choice', choices: YES_NO_CONDITIONAL, helperEs: 'Desatraque nocturno permitido' },
  { key: 'op_night_cargo_ops', section: 'Operations', field: 'Night cargo operations', unitOrType: 'Choice', priority: 'Standard', inputType: 'choice', choices: YES_NO_CONDITIONAL, helperEs: 'Operaciones de carga/descarga nocturnas' },
  { key: 'op_tidal_restrictions', section: 'Operations', field: 'Tidal restrictions', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Restricciones o ventanas de marea' },
  { key: 'op_berthing_wind_limits', section: 'Operations', field: 'Berthing wind / gust limits', unitOrType: 'knots', priority: 'Standard', inputType: 'number', helperEs: 'Límite de viento/rachas para atraque (nudos)' },
  { key: 'op_unberthing_wind_limits', section: 'Operations', field: 'Unberthing wind / gust limits', unitOrType: 'knots', priority: 'Standard', inputType: 'number', helperEs: 'Límite de viento/rachas para desatraque (nudos)' },
  { key: 'op_alongside_wind_limits', section: 'Operations', field: 'Alongside wind / gust limits', unitOrType: 'knots', priority: 'Standard', inputType: 'number', helperEs: 'Límite de viento atracado / suspensión de carga (nudos)' },
  { key: 'op_current_limits', section: 'Operations', field: 'Berthing / unberthing current limits', unitOrType: 'knots', priority: 'Standard', inputType: 'number', helperEs: 'Límite de corriente para maniobras (nudos)' },
  { key: 'op_wave_swell_limits', section: 'Operations', field: 'Wave / swell limits', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Límite de altura de ola / mar de fondo (m)' },
  { key: 'op_min_visibility', section: 'Operations', field: 'Minimum visibility', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Visibilidad mínima requerida para maniobras (m)' },
  { key: 'op_working_hours', section: 'Operations', field: 'Working hours / shifts', unitOrType: 'Text', priority: 'Priority', inputType: 'text', helperEs: 'Horarios laborales y turnos operativos' },
  { key: 'op_weekend_holiday', section: 'Operations', field: 'Weekend / holiday operations', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Operación en fines de semana y días festivos' },
  { key: 'op_meal_breaks_overtime', section: 'Operations', field: 'Meal breaks / overtime', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Pausas de comida y esquema de tiempo extra' },
  { key: 'op_berth_allocation_rules', section: 'Operations', field: 'Berth allocation / priority rules', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Reglas de asignación y prioridad de atraque' },
  { key: 'op_booking_laycan_reqs', section: 'Operations', field: 'Booking / laycan requirements', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Requisitos de reserva, ventana o laycan' },
  { key: 'op_ballast_constraints', section: 'Operations', field: 'Ballast / deballast constraints', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Restricciones de lastre / deslastre' },
  { key: 'op_max_simultaneous_holds', section: 'Operations', field: 'Maximum simultaneous holds', unitOrType: 'count', priority: 'Standard', inputType: 'number', helperEs: 'Número máximo de bodegas trabajadas simultáneamente' },
  { key: 'op_max_simultaneous_gangs', section: 'Operations', field: 'Maximum simultaneous gangs', unitOrType: 'count', priority: 'Standard', inputType: 'number', helperEs: 'Número máximo de cuadrillas simultáneas' },
  { key: 'op_vessel_shifting_req', section: 'Operations', field: 'Vessel shifting required', unitOrType: 'Choice', priority: 'Standard', inputType: 'choice', choices: YES_NO_CONDITIONAL, helperEs: 'Requiere corrimiento de buque durante operación' },
  { key: 'op_vessel_shifting_cond', section: 'Operations', field: 'Vessel shifting conditions', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Condiciones de corrimiento en muelle' },
  { key: 'op_gear_availability', section: 'Operations', field: 'Gear availability', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Disponibilidad de equipo de tierra / aparejos' },
  { key: 'op_cargo_gear_notes', section: 'Operations', field: 'Cargo gear notes', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Notas técnicas de equipo de manejo de carga' },
  { key: 'op_max_shore_gear_clearance', section: 'Operations', field: 'Maximum operational shore-gear clearance', unitOrType: 'm', priority: 'Standard', inputType: 'number', helperEs: 'Altura libre máxima operativa bajo equipo de tierra (m)' },
  { key: 'op_trimming_equip', section: 'Operations', field: 'Trimming equipment available', unitOrType: 'Choice', priority: 'Standard', inputType: 'choice', choices: YES_NO_CONDITIONAL, helperEs: 'Disponibilidad de equipo de trimado (payloader/bobcat)' },
  { key: 'op_hold_cleaning_equip', section: 'Operations', field: 'Hold-cleaning equipment available', unitOrType: 'Choice', priority: 'Standard', inputType: 'choice', choices: YES_NO_CONDITIONAL, helperEs: 'Disponibilidad de equipo para limpieza de bodegas' },
  { key: 'op_cargo_weighing', section: 'Operations', field: 'Cargo weighing methods', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Métodos de pesaje (báscula camión/ferrocarril/draft survey)' },
  { key: 'op_sampling_lab', section: 'Operations', field: 'Sampling / laboratory facilities', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Instalaciones de muestreo y laboratorio' },

  // ======================== SERVICES (9) ========================
  { key: 'sv_bunkers_available', section: 'Services', field: 'Bunkers available', unitOrType: 'Choice', priority: 'Standard', inputType: 'choice', choices: YES_NO_CONDITIONAL, helperEs: 'Disponibilidad de combustible (Bunkers)' },
  { key: 'sv_bunker_delivery_method', section: 'Services', field: 'Bunker delivery method / restrictions', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Método de entrega de combustible (barcaza/pipa/ducto)' },
  { key: 'sv_fresh_water_available', section: 'Services', field: 'Fresh water available', unitOrType: 'Choice', priority: 'Standard', inputType: 'choice', choices: YES_NO_CONDITIONAL, helperEs: 'Disponibilidad de agua potable' },
  { key: 'sv_fresh_water_rate', section: 'Services', field: 'Fresh water delivery rate', unitOrType: 'm3/h', priority: 'Standard', inputType: 'number', helperEs: 'Tasa de suministro de agua potable (m3/h)' },
  { key: 'sv_shore_power_available', section: 'Services', field: 'Shore power available', unitOrType: 'Choice', priority: 'Standard', inputType: 'choice', choices: YES_NO_CONDITIONAL, helperEs: 'Disponibilidad de energía eléctrica de tierra (OPS)' },
  { key: 'sv_shore_power_specs', section: 'Services', field: 'Shore power specifications', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Voltaje, frecuencia y potencia de conexión a tierra' },
  { key: 'sv_hold_washwater', section: 'Services', field: 'Hold washwater reception', unitOrType: 'Choice', priority: 'Standard', inputType: 'choice', choices: YES_NO_CONDITIONAL, helperEs: 'Recepción de aguas de lavado de bodegas' },
  { key: 'sv_cargo_residue', section: 'Services', field: 'Cargo residue reception', unitOrType: 'Choice', priority: 'Standard', inputType: 'choice', choices: YES_NO_CONDITIONAL, helperEs: 'Recepción de residuos de carga (MARPOL)' },
  { key: 'sv_waste_restrictions', section: 'Services', field: 'Waste reception restrictions', unitOrType: 'Text', priority: 'Standard', inputType: 'text', helperEs: 'Restricciones o requisitos de recepción de residuos' },
];

/**
 * Sheet 2: Cargo equipment inventory — 39 exact columns
 */
export const CARGO_EQUIPMENT_COLUMNS: BerthStandardColumnDef[] = [
  { key: 'Terminal', header: 'Terminal', group: 'Assignment', groupEs: 'Asignación y Equipo' },
  { key: 'Berth', header: 'Berth', group: 'Assignment', groupEs: 'Asignación y Equipo' },
  { key: 'Equipment ID', header: 'Equipment ID', group: 'Assignment', groupEs: 'Asignación y Equipo', isId: true, placeholder: 'EQ-COA-01' },
  { key: 'Equipment type', header: 'Equipment type', group: 'Assignment', groupEs: 'Asignación y Equipo', placeholder: 'Mobile Harbour Crane / Ship Loader / Pipeline' },
  { key: 'Dedicated / shared', header: 'Dedicated / shared', group: 'Assignment', groupEs: 'Asignación y Equipo', inputType: 'choice', choices: ['Dedicated', 'Shared'] },
  { key: 'Quantity', header: 'Quantity', group: 'Assignment', groupEs: 'Asignación y Equipo', inputType: 'number' },
  { key: 'Availability', header: 'Availability', group: 'Assignment', groupEs: 'Asignación y Equipo' },
  { key: 'Booking requirement', header: 'Booking requirement', group: 'Assignment', groupEs: 'Asignación y Equipo' },
  { key: 'Loading / discharge method', header: 'Loading / discharge method', group: 'Assignment', groupEs: 'Asignación y Equipo' },

  { key: 'SWL (t)', header: 'SWL (t)', group: 'Capacity & Grabs', groupEs: 'Capacidad y Almejas (Grabs)', inputType: 'number' },
  { key: 'SWL radius (m)', header: 'SWL radius (m)', group: 'Capacity & Grabs', groupEs: 'Capacidad y Almejas (Grabs)', inputType: 'number' },
  { key: 'Load chart reference', header: 'Load chart reference', group: 'Capacity & Grabs', groupEs: 'Capacidad y Almejas (Grabs)' },
  { key: 'Grab type', header: 'Grab type', group: 'Capacity & Grabs', groupEs: 'Capacidad y Almejas (Grabs)' },
  { key: 'Grab volume (m3)', header: 'Grab volume (m3)', group: 'Capacity & Grabs', groupEs: 'Capacidad y Almejas (Grabs)', inputType: 'number' },
  { key: 'Grab tare (t)', header: 'Grab tare (t)', group: 'Capacity & Grabs', groupEs: 'Capacidad y Almejas (Grabs)', inputType: 'number' },
  { key: 'Cargo density range (t/m3)', header: 'Cargo density range (t/m3)', group: 'Capacity & Grabs', groupEs: 'Capacidad y Almejas (Grabs)' },

  { key: 'Waterside outreach (m)', header: 'Waterside outreach (m)', group: 'Geometry & Reach', groupEs: 'Geometría y Alcance', inputType: 'number' },
  { key: 'Reach reference', header: 'Reach reference', group: 'Geometry & Reach', groupEs: 'Geometría y Alcance' },
  { key: 'Longitudinal travel (m)', header: 'Longitudinal travel (m)', group: 'Geometry & Reach', groupEs: 'Geometría y Alcance', inputType: 'number' },
  { key: 'Minimum working height (m)', header: 'Minimum working height (m)', group: 'Geometry & Reach', groupEs: 'Geometría y Alcance', inputType: 'number' },
  { key: 'Maximum working height (m)', header: 'Maximum working height (m)', group: 'Geometry & Reach', groupEs: 'Geometría y Alcance', inputType: 'number' },
  { key: 'Height datum', header: 'Height datum', group: 'Geometry & Reach', groupEs: 'Geometría y Alcance' },
  { key: 'Maximum digging depth (m)', header: 'Maximum digging depth (m)', group: 'Geometry & Reach', groupEs: 'Geometría y Alcance', inputType: 'number' },
  { key: 'Digging depth reference', header: 'Digging depth reference', group: 'Geometry & Reach', groupEs: 'Geometría y Alcance' },

  { key: 'Minimum hatch length (m)', header: 'Minimum hatch length (m)', group: 'Hatch & Heavy Lift', groupEs: 'Escotillas y Carga Pesada', inputType: 'number' },
  { key: 'Minimum hatch width (m)', header: 'Minimum hatch width (m)', group: 'Hatch & Heavy Lift', groupEs: 'Escotillas y Carga Pesada', inputType: 'number' },
  { key: 'Deck obstruction clearance', header: 'Deck obstruction clearance', group: 'Hatch & Heavy Lift', groupEs: 'Escotillas y Carga Pesada' },
  { key: 'Inaccessible zones', header: 'Inaccessible zones', group: 'Hatch & Heavy Lift', groupEs: 'Escotillas y Carga Pesada' },
  { key: 'All holds without shifting', header: 'All holds without shifting', group: 'Hatch & Heavy Lift', groupEs: 'Escotillas y Carga Pesada', inputType: 'choice', choices: YES_NO_CONDITIONAL },
  { key: 'Machine placed in hold weight (t)', header: 'Machine placed in hold weight (t)', group: 'Hatch & Heavy Lift', groupEs: 'Escotillas y Carga Pesada', inputType: 'number' },
  { key: 'Machine dimensions (m)', header: 'Machine dimensions (m)', group: 'Hatch & Heavy Lift', groupEs: 'Escotillas y Carga Pesada' },
  { key: 'Heavy-lift piece limit (t)', header: 'Heavy-lift piece limit (t)', group: 'Hatch & Heavy Lift', groupEs: 'Escotillas y Carga Pesada', inputType: 'number' },
  { key: 'Heavy-lift size limit (m)', header: 'Heavy-lift size limit (m)', group: 'Hatch & Heavy Lift', groupEs: 'Escotillas y Carga Pesada' },
  { key: 'Tandem lifting conditions', header: 'Tandem lifting conditions', group: 'Hatch & Heavy Lift', groupEs: 'Escotillas y Carga Pesada' },

  { key: 'Source ID', header: 'Source ID', group: 'Governance', groupEs: 'Fuente y Vigencia', isSourceRef: true },
  { key: 'Value status', header: 'Value status', group: 'Governance', groupEs: 'Fuente y Vigencia', inputType: 'choice', choices: VALUE_STATUS_CHOICES },
  { key: 'Effective from', header: 'Effective from', group: 'Governance', groupEs: 'Fuente y Vigencia', inputType: 'date' },
  { key: 'Expiry date', header: 'Expiry date', group: 'Governance', groupEs: 'Fuente y Vigencia', inputType: 'date' },
  { key: 'Conditions', header: 'Conditions', group: 'Governance', groupEs: 'Fuente y Vigencia' },
];

/**
 * Sheet 3: Rates (Commodity handling and productivity) — 31 exact columns
 */
export const COMMODITY_RATE_COLUMNS: BerthStandardColumnDef[] = [
  { key: 'Terminal', header: 'Terminal', group: 'Scope', groupEs: 'Alcance y Producto' },
  { key: 'Berth', header: 'Berth', group: 'Scope', groupEs: 'Alcance y Producto' },
  { key: 'Rate record ID', header: 'Rate record ID', group: 'Scope', groupEs: 'Alcance y Producto', isId: true, placeholder: 'RT-COA-01' },
  { key: 'Commodity', header: 'Commodity', group: 'Scope', groupEs: 'Alcance y Producto' },
  { key: 'Cargo presentation', header: 'Cargo presentation', group: 'Scope', groupEs: 'Alcance y Producto', placeholder: 'Dry bulk / Liquid bulk / Breakbulk / Bagged' },
  { key: 'Loading / Discharge', header: 'Loading / Discharge', group: 'Scope', groupEs: 'Alcance y Producto', inputType: 'choice', choices: ['Loading', 'Discharge', 'Loading / Discharge'] },
  { key: 'Equipment IDs / configuration', header: 'Equipment IDs / configuration', group: 'Scope', groupEs: 'Alcance y Producto' },

  { key: 'Number of cranes / loaders', header: 'Number of cranes / loaders', group: 'Productivity', groupEs: 'Capacidad y Rendimiento', inputType: 'number' },
  { key: 'Number of gangs', header: 'Number of gangs', group: 'Productivity', groupEs: 'Capacidad y Rendimiento', inputType: 'number' },
  { key: 'Simultaneous holds', header: 'Simultaneous holds', group: 'Productivity', groupEs: 'Capacidad y Rendimiento', inputType: 'number' },
  { key: 'Rated capacity', header: 'Rated capacity', group: 'Productivity', groupEs: 'Capacidad y Rendimiento', inputType: 'number' },
  { key: 'Achieved rate', header: 'Achieved rate', group: 'Productivity', groupEs: 'Capacidad y Rendimiento', inputType: 'number' },
  { key: 'Rate unit', header: 'Rate unit', group: 'Productivity', groupEs: 'Capacidad y Rendimiento', placeholder: 't/h | t/day | m3/h | bbl/h' },
  { key: 'Rate basis', header: 'Rate basis', group: 'Productivity', groupEs: 'Capacidad y Rendimiento', placeholder: 'per gross working hour / per net hook hour / per WWDSHEX' },
  { key: 'Cargo density (t/m3)', header: 'Cargo density (t/m3)', group: 'Productivity', groupEs: 'Capacidad y Rendimiento', inputType: 'number' },
  { key: 'Vessel configuration', header: 'Vessel configuration', group: 'Productivity', groupEs: 'Capacidad y Rendimiento' },

  { key: 'Observation start date', header: 'Observation start date', group: 'Observation & Stoppages', groupEs: 'Observación y Paros', inputType: 'date' },
  { key: 'Observation end date', header: 'Observation end date', group: 'Observation & Stoppages', groupEs: 'Observación y Paros', inputType: 'date' },
  { key: 'Sample size (calls)', header: 'Sample size (calls)', group: 'Observation & Stoppages', groupEs: 'Observación y Paros', inputType: 'number' },
  { key: 'Typical trimming time (h)', header: 'Typical trimming time (h)', group: 'Observation & Stoppages', groupEs: 'Observación y Paros', inputType: 'number' },
  { key: 'Typical clean-up time (h)', header: 'Typical clean-up time (h)', group: 'Observation & Stoppages', groupEs: 'Observación y Paros', inputType: 'number' },
  { key: 'Rain restrictions', header: 'Rain restrictions', group: 'Observation & Stoppages', groupEs: 'Observación y Paros' },
  { key: 'Wind limits / basis', header: 'Wind limits / basis', group: 'Observation & Stoppages', groupEs: 'Observación y Paros' },
  { key: 'Lightning restrictions', header: 'Lightning restrictions', group: 'Observation & Stoppages', groupEs: 'Observación y Paros' },
  { key: 'Dust stoppage rules', header: 'Dust stoppage rules', group: 'Observation & Stoppages', groupEs: 'Observación y Paros' },
  { key: 'Rate reduction / ballast conditions', header: 'Rate reduction / ballast conditions', group: 'Observation & Stoppages', groupEs: 'Observación y Paros' },

  { key: 'Source ID', header: 'Source ID', group: 'Governance', groupEs: 'Fuente y Vigencia', isSourceRef: true },
  { key: 'Value status', header: 'Value status', group: 'Governance', groupEs: 'Fuente y Vigencia', inputType: 'choice', choices: VALUE_STATUS_CHOICES },
  { key: 'Effective from', header: 'Effective from', group: 'Governance', groupEs: 'Fuente y Vigencia', inputType: 'date' },
  { key: 'Expiry date', header: 'Expiry date', group: 'Governance', groupEs: 'Fuente y Vigencia', inputType: 'date' },
  { key: 'Notes', header: 'Notes', group: 'Governance', groupEs: 'Fuente y Vigencia' },
];

/**
 * Sheet 4: Cargo acceptance and landside facilities — 35 exact columns
 */
export const CARGO_FACILITY_COLUMNS: BerthStandardColumnDef[] = [
  { key: 'Terminal', header: 'Terminal', group: 'Acceptance', groupEs: 'Aceptación y Normativa' },
  { key: 'Berth', header: 'Berth', group: 'Acceptance', groupEs: 'Aceptación y Normativa' },
  { key: 'Facility ID', header: 'Facility ID', group: 'Acceptance', groupEs: 'Aceptación y Normativa', isId: true, placeholder: 'FAC-COA-01' },
  { key: 'Terminal ID', header: 'Terminal ID', group: 'Acceptance', groupEs: 'Aceptación y Normativa' },
  { key: 'Commodity', header: 'Commodity', group: 'Acceptance', groupEs: 'Aceptación y Normativa' },
  { key: 'Cargo presentation', header: 'Cargo presentation', group: 'Acceptance', groupEs: 'Aceptación y Normativa' },
  { key: 'Acceptance status', header: 'Acceptance status', group: 'Acceptance', groupEs: 'Aceptación y Normativa', inputType: 'choice', choices: ['Accepted', 'Conditional', 'Prohibited', 'On special approval'] },
  { key: 'Prohibitions / conditions', header: 'Prohibitions / conditions', group: 'Acceptance', groupEs: 'Aceptación y Normativa' },
  { key: 'IMSBC group / schedule', header: 'IMSBC group / schedule', group: 'Acceptance', groupEs: 'Aceptación y Normativa', placeholder: 'Group A / B / C' },
  { key: 'Dangerous-goods restrictions', header: 'Dangerous-goods restrictions', group: 'Acceptance', groupEs: 'Aceptación y Normativa' },
  { key: 'Grain / food-grade approvals', header: 'Grain / food-grade approvals', group: 'Acceptance', groupEs: 'Aceptación y Normativa' },
  { key: 'Contamination / segregation controls', header: 'Contamination / segregation controls', group: 'Acceptance', groupEs: 'Aceptación y Normativa' },
  { key: 'Dust / spill controls', header: 'Dust / spill controls', group: 'Acceptance', groupEs: 'Aceptación y Normativa' },

  { key: 'Storage type', header: 'Storage type', group: 'Storage', groupEs: 'Almacenamiento' },
  { key: 'Dedicated / shared', header: 'Dedicated / shared', group: 'Storage', groupEs: 'Almacenamiento', inputType: 'choice', choices: ['Dedicated', 'Shared'] },
  { key: 'Storage area (m2)', header: 'Storage area (m2)', group: 'Storage', groupEs: 'Almacenamiento', inputType: 'number' },
  { key: 'Storage volume (m3)', header: 'Storage volume (m3)', group: 'Storage', groupEs: 'Almacenamiento', inputType: 'number' },
  { key: 'Storage capacity (t)', header: 'Storage capacity (t)', group: 'Storage', groupEs: 'Almacenamiento', inputType: 'number' },
  { key: 'Capacity commodity basis', header: 'Capacity commodity basis', group: 'Storage', groupEs: 'Almacenamiento' },
  { key: 'Allocation / availability', header: 'Allocation / availability', group: 'Storage', groupEs: 'Almacenamiento' },
  { key: 'Direct delivery required', header: 'Direct delivery required', group: 'Storage', groupEs: 'Almacenamiento', inputType: 'choice', choices: YES_NO_CONDITIONAL },

  { key: 'Road connection', header: 'Road connection', group: 'Landside Connectivity', groupEs: 'Conectividad y Puertas' },
  { key: 'Rail connection', header: 'Rail connection', group: 'Landside Connectivity', groupEs: 'Conectividad y Puertas' },
  { key: 'Barge connection', header: 'Barge connection', group: 'Landside Connectivity', groupEs: 'Conectividad y Puertas' },
  { key: 'Conveyor connection', header: 'Conveyor connection', group: 'Landside Connectivity', groupEs: 'Conectividad y Puertas' },
  { key: 'Truck throughput / units', header: 'Truck throughput / units', group: 'Landside Connectivity', groupEs: 'Conectividad y Puertas' },
  { key: 'Rail throughput / units', header: 'Rail throughput / units', group: 'Landside Connectivity', groupEs: 'Conectividad y Puertas' },
  { key: 'Barge throughput / units', header: 'Barge throughput / units', group: 'Landside Connectivity', groupEs: 'Conectividad y Puertas' },
  { key: 'Gate operating hours', header: 'Gate operating hours', group: 'Landside Connectivity', groupEs: 'Conectividad y Puertas' },
  { key: 'Treatment services', header: 'Treatment services', group: 'Landside Connectivity', groupEs: 'Conectividad y Puertas' },
  { key: 'Breakbulk handling facilities', header: 'Breakbulk handling facilities', group: 'Landside Connectivity', groupEs: 'Conectividad y Puertas' },

  { key: 'Source ID', header: 'Source ID', group: 'Governance', groupEs: 'Fuente y Vigencia', isSourceRef: true },
  { key: 'Value status', header: 'Value status', group: 'Governance', groupEs: 'Fuente y Vigencia', inputType: 'choice', choices: VALUE_STATUS_CHOICES },
  { key: 'Effective from', header: 'Effective from', group: 'Governance', groupEs: 'Fuente y Vigencia', inputType: 'date' },
  { key: 'Expiry date', header: 'Expiry date', group: 'Governance', groupEs: 'Fuente y Vigencia', inputType: 'date' },
  { key: 'Notes', header: 'Notes', group: 'Governance', groupEs: 'Fuente y Vigencia' },
];

/**
 * Sheet 5: Sources and verification — 12 exact columns
 */
export const DATA_SOURCE_COLUMNS: BerthStandardColumnDef[] = [
  { key: 'Source ID', header: 'Source ID', group: 'Source Identity', groupEs: 'Identificación de Fuente', isId: true, placeholder: 'SRC-COA-01' },
  { key: 'Source organisation', header: 'Source organisation', group: 'Source Identity', groupEs: 'Identificación de Fuente' },
  { key: 'Document / contact name', header: 'Document / contact name', group: 'Source Identity', groupEs: 'Identificación de Fuente' },
  { key: 'URL / file reference', header: 'URL / file reference', group: 'Source Identity', groupEs: 'Identificación de Fuente' },
  { key: 'Page / section', header: 'Page / section', group: 'Source Identity', groupEs: 'Identificación de Fuente' },
  { key: 'Publication date', header: 'Publication date', group: 'Verification', groupEs: 'Verificación y Aplicabilidad', inputType: 'date' },
  { key: 'Last verified date', header: 'Last verified date', group: 'Verification', groupEs: 'Verificación y Aplicabilidad', inputType: 'date' },
  { key: 'Verified by', header: 'Verified by', group: 'Verification', groupEs: 'Verificación y Aplicabilidad' },
  { key: 'Verification method', header: 'Verification method', group: 'Verification', groupEs: 'Verificación y Aplicabilidad', inputType: 'choice', choices: ['Official document review', 'Terminal operator confirmation', 'Port authority / ASIPONA circular', 'Harbour Master / Pilot confirmation', 'Field survey / inspection', 'Historical port call observation'] },
  { key: 'Approval authority', header: 'Approval authority', group: 'Verification', groupEs: 'Verificación y Aplicabilidad' },
  { key: 'Applicability / conditions', header: 'Applicability / conditions', group: 'Verification', groupEs: 'Verificación y Aplicabilidad' },
  { key: 'Notes', header: 'Notes', group: 'Verification', groupEs: 'Verificación y Aplicabilidad' },
];

export const PRIORITY_FIELD_COUNT = BERTH_STANDARD_FIELDS.filter(
  (f) => f.priority === 'Priority'
).length;

export const STANDARD_FIELD_COUNT = BERTH_STANDARD_FIELDS.filter(
  (f) => f.priority === 'Standard'
).length;
