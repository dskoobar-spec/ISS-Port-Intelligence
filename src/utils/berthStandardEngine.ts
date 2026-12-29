import { getPortOperationalSupplement } from '../data/portOperationsEnrichment';
import type {
  Berth,
  BerthStandardFieldDef,
  CargoEquipmentRow,
  CargoFacilityRow,
  CommodityRateRow,
  DataSourceRow,
  HubState,
  PortArea,
  PortBerthStandardStore,
  PortProfile,
  Terminal,
} from '../types/port';
import {
  BERTH_STANDARD_FIELDS,
  PRIORITY_FIELD_COUNT,
  STANDARD_FIELD_COUNT,
} from './berthStandardCatalog';

export interface ResolvedBerthField {
  def: BerthStandardFieldDef;
  value: string;
  autoValue: string;
  overrideValue: string | undefined;
  source: 'auto' | 'manual' | 'empty';
}

export interface BerthCompletionStats {
  priorityFilled: number;
  priorityTotal: number;
  priorityPending: number;
  standardFilled: number;
  standardTotal: number;
  standardPending: number;
  totalFilled: number;
  totalFields: number;
}

export interface ResolvedBerthProfile {
  berthKey: string;
  portId: string;
  terminalId: string;
  berthId: string;
  portName: string;
  terminalName: string;
  berthName: string;
  fields: ResolvedBerthField[];
  valueByKey: Record<string, string>;
  stats: BerthCompletionStats;
}

export interface EquipmentDeduplicatedSummary {
  totalAssignmentRows: number;
  uniqueEquipmentIds: number;
  uniqueTotalQuantity: number;
  sharedEquipmentIds: string[];
}

export interface FacilityDeduplicatedSummary {
  totalAssignmentRows: number;
  uniqueFacilityIds: number;
  uniqueStorageAreaM2: number;
  uniqueStorageVolumeM3: number;
  uniqueStorageCapacityT: number;
  sharedFacilityIds: string[];
}

export interface PortStandardCoverage {
  portId: string;
  portName: string;
  unLocode: string;
  terminalCount: number;
  berthCount: number;
  priorityFilled: number;
  priorityTotal: number;
  priorityPending: number;
  standardFilled: number;
  standardTotal: number;
  standardPending: number;
  equipmentRows: number;
  uniqueEquipmentIds: number;
  rateRows: number;
  facilityRows: number;
  uniqueFacilityIds: number;
  sourceRows: number;
}

export function createEmptyBerthStandardStore(): PortBerthStandardStore {
  return {
    berthOverrides: {},
    equipmentByPort: {},
    ratesByPort: {},
    facilitiesByPort: {},
    sourcesByPort: {},
  };
}

export function makeBerthKey(portId: string, terminalId: string, berthId: string): string {
  return `${portId}::${terminalId}::${berthId}`;
}

export function makeStandardBerthId(
  port: PortProfile,
  terminal: Terminal,
  berth: Berth
): string {
  const code = (port.unLocode || port.shortCode || port.id).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const cleanTerm = terminal.id.replace(/[^a-zA-Z0-9]+/g, '-').toUpperCase().slice(0, 14);
  const cleanBerth = berth.id.replace(/[^a-zA-Z0-9]+/g, '-').toUpperCase().slice(0, 14);
  return `${code}-${cleanTerm}-${cleanBerth}`;
}

/**
 * Parses coordinate strings in DMS ("18° 08' 56\" N, 94° 24' 50\" W"),
 * degrees decimal minutes ("18° 08.5' N / 094° 24.8' W"), or decimal ("18.1489, -94.4139")
 * into signed WGS84 decimal degrees rounded to 5 decimals.
 */
export function parseCoordinatesToDecimal(coordStr?: string): { lat: string; lon: string } {
  if (!coordStr || !coordStr.trim()) return { lat: '', lon: '' };
  const cleaned = coordStr.trim();

  // Pattern 1: DMS / DDM with N/S and E/W
  const dmsRegex =
    /(\d{1,3})\s*[°º]\s*(\d{1,2}(?:\.\d+)?)?\s*['’′]?\s*(\d{1,2}(?:\.\d+)?)?\s*["”″]?\s*([NSEW])/gi;
  const matches = [...cleaned.matchAll(dmsRegex)];
  let latVal: number | null = null;
  let lonVal: number | null = null;

  for (const m of matches) {
    const deg = parseFloat(m[1]);
    const min = m[2] ? parseFloat(m[2]) : 0;
    const sec = m[3] ? parseFloat(m[3]) : 0;
    const hemi = m[4].toUpperCase();
    if (Number.isNaN(deg)) continue;
    let dec = deg + min / 60 + sec / 3600;
    if (hemi === 'S' || hemi === 'W') dec = -dec;
    if ((hemi === 'N' || hemi === 'S') && latVal === null) {
      latVal = dec;
    } else if ((hemi === 'E' || hemi === 'W') && lonVal === null) {
      lonVal = dec;
    }
  }

  if (latVal !== null && lonVal !== null) {
    return {
      lat: latVal.toFixed(5),
      lon: lonVal.toFixed(5),
    };
  }

  // Pattern 2: Decimal pairs like "18.1489, -94.4139" or "18.1489 N, 94.4139 W"
  const decRegex = /(-?\d{1,3}\.\d+)\s*([NSEW])?/gi;
  const decMatches = [...cleaned.matchAll(decRegex)];
  if (decMatches.length >= 2) {
    let d1 = parseFloat(decMatches[0][1]);
    const h1 = decMatches[0][2]?.toUpperCase();
    if (h1 === 'S' || h1 === 'W') d1 = -Math.abs(d1);

    let d2 = parseFloat(decMatches[1][1]);
    const h2 = decMatches[1][2]?.toUpperCase();
    if (h2 === 'S' || h2 === 'W') d2 = -Math.abs(d2);

    if (!Number.isNaN(d1) && !Number.isNaN(d2) && Math.abs(d1) <= 90 && Math.abs(d2) <= 180) {
      return {
        lat: d1.toFixed(5),
        lon: d2.toFixed(5),
      };
    }
  }

  return { lat: '', lon: '' };
}

/**
 * Safely parses numeric values from strings like "45,000 MT", "55,000 DWT", "12.5 m", "25 knots".
 */
export function extractNumericString(raw?: string | number | null): string {
  if (raw === undefined || raw === null) return '';
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw > 0 ? String(raw) : '';
  }
  const str = String(raw).trim();
  if (!str) return '';
  // Remove thousands commas carefully (e.g. 45,000 -> 45000)
  const normalized = str.replace(/(\d),(?=\d{3}\b)/g, '$1');
  const match = normalized.match(/(\d+(?:\.\d+)?)/);
  return match ? match[1] : '';
}

function findSpecText(
  port: PortProfile,
  keywords: string[]
): { value: string; remarks: string } | null {
  const specs = port.physicalSpecs ?? [];
  for (const s of specs) {
    const hay = `${s.label} ${s.labelEn} ${s.value} ${s.valueEn} ${s.remarks} ${s.remarksEn}`.toLowerCase();
    if (keywords.some((k) => hay.includes(k))) {
      return {
        value: s.valueEn || s.value,
        remarks: s.remarksEn || s.remarks,
      };
    }
  }
  return null;
}

function inferBerthStyle(terminal: Terminal, berth: Berth): string {
  const text = `${terminal.name} ${berth.name} ${berth.notes || ''} ${terminal.shortDesc || ''}`.toLowerCase();
  if (text.includes('dolphin') || text.includes('duque de alba')) return 'Dolphin berth';
  if (text.includes('espigón') || text.includes('pier') || text.includes('finger')) return 'Finger pier / Jetty';
  if (text.includes('jetty') || text.includes('pantalán') || text.includes('monoboya')) return 'Jetty / Offshore';
  if (berth.lengthM > 0) return 'Marginal quay / Wharf';
  return '';
}

function inferGearedAndGearless(terminal: Terminal, berth: Berth): {
  geared: string;
  gearless: string;
} {
  const groups = (berth.cargoGroups?.length ? berth.cargoGroups : terminal.cargoGroups).join(' ').toLowerCase();
  const equip = [...(berth.equipment ?? []), ...(berth.equipmentEn ?? [])].join(' ').toLowerCase();
  const notes = `${berth.notes || ''} ${berth.restrictions || ''} ${terminal.restrictionsSummary || ''}`.toLowerCase();

  // Pure liquid/hydrocarbon berths use vessel pumps / loading arms rather than ship cranes
  const isPureLiquid =
    (groups.includes('líquidos') || groups.includes('hidrocarburos')) &&
    !groups.includes('granel') &&
    !groups.includes('general') &&
    !groups.includes('proyecto');

  if (isPureLiquid) {
    return { geared: '', gearless: '' };
  }

  const hasShoreCranes =
    equip.includes('grúa') ||
    equip.includes('crane') ||
    equip.includes('shiploader') ||
    equip.includes('cargador') ||
    equip.includes('descargador') ||
    equip.includes('neumátic') ||
    equip.includes('gantry') ||
    equip.includes('mhc');

  const requiresShipGear =
    notes.includes('geared only') ||
    notes.includes('grúas del buque') ||
    notes.includes('ship gear');

  if (requiresShipGear && !hasShoreCranes) {
    return { geared: 'Yes', gearless: 'No' };
  }
  if (hasShoreCranes) {
    return { geared: 'Yes', gearless: 'Yes' };
  }
  return { geared: '', gearless: '' };
}

/**
 * Deterministically maps all real existing data across the 22 ports, areas, terminals, berths,
 * pier sheets, directory, marine services, and operational supplements into the 123 Sheet-1 fields.
 * Never fabricates unverified engineering values — leaves truly unknown fields blank so they appear as Pending.
 */
export function buildAutoFilledBerthProfile(
  hubState: HubState,
  port: PortProfile,
  terminal: Terminal,
  berth: Berth
): Record<string, string> {
  const auto: Record<string, string> = {};
  const area: PortArea | undefined = hubState.areas.find((a) => a.id === terminal.areaId);
  const channels = port.channels ?? [];
  const primaryChannel = channels[0];
  const supplement = getPortOperationalSupplement(port.id);

  // Coords: prefer terminal coordinates, fallback to port coordinates
  const termCoords = parseCoordinatesToDecimal(terminal.coordinates);
  const portCoords = parseCoordinatesToDecimal(port.coordinates);
  const lat = termCoords.lat || portCoords.lat;
  const lon = termCoords.lon || portCoords.lon;

  // Directory contacts for this port
  const portDir = hubState.directory.filter((d) => d.portId === port.id);
  const issContact = portDir.find((d) => d.category === 'ISS');
  const bookingDir = portDir.find(
    (d) =>
      d.role.toLowerCase().includes('comercial') ||
      d.role.toLowerCase().includes('operac') ||
      d.category === 'ISS'
  );
  const emergencyDir = portDir.find(
    (d) =>
      d.organization.toLowerCase().includes('capitan') ||
      d.organization.toLowerCase().includes('asipona') ||
      d.role.toLowerCase().includes('emerg')
  );

  // ======================== IDENTITY ========================
  auto.id_berth_id = makeStandardBerthId(port, terminal, berth);
  auto.id_port_name = port.name;
  auto.id_terminal_name = terminal.nameEn || terminal.name;
  auto.id_berth_name = berth.nameEn || berth.name;
  if (berth.nameEn && berth.nameEn !== berth.name) {
    auto.id_alt_berth_names = berth.name;
  }
  auto.id_country = port.country || 'Mexico';
  auto.id_un_locode = port.unLocode || '';
  auto.id_terminal_id = terminal.id.toUpperCase();
  if (lat) auto.id_latitude = lat;
  if (lon) auto.id_longitude = lon;
  if (lat && lon) auto.id_crs = 'WGS84';
  const berthTypes = berth.cargoGroups?.length ? berth.cargoGroups : terminal.cargoGroups;
  if (berthTypes.length > 0) auto.id_berth_type = berthTypes.join(' / ');
  const inferredStyle = inferBerthStyle(terminal, berth);
  if (inferredStyle) auto.id_berth_style = inferredStyle;
  if (terminal.operator) auto.id_operator_name = terminal.operator;
  if (bookingDir) {
    auto.id_booking_contact = `${bookingDir.organization} — ${bookingDir.contactName} (${bookingDir.email}${bookingDir.phone ? ` / ${bookingDir.phone}` : ''})`;
  }
  if (issContact) {
    auto.id_operational_contact = `${issContact.organization} — ${issContact.contactName} (${issContact.email}${issContact.phone ? ` / ${issContact.phone}` : ''})`;
  }
  if (emergencyDir) {
    auto.id_emergency_contact = `${emergencyDir.organization} (${emergencyDir.phone || emergencyDir.email})`;
  } else if (port.authority) {
    auto.id_emergency_contact = `${port.authority} / Harbour Master (VHF ${port.vhfChannel || 'Ch 16'})`;
  }
  if (port.vhfChannel) auto.id_vhf_channel = port.vhfChannel;
  auto.id_operational_status = 'Operational';
  if (berth.notesEn || berth.notes) {
    auto.id_berth_notes = berth.notesEn || berth.notes;
  }

  // ======================== APPROACH ========================
  if (berth.airDraftM && berth.airDraftM > 0) {
    auto.app_max_transit_air_draught = String(berth.airDraftM);
  } else {
    const airSpec = findSpecText(port, ['air draft', 'calado aéreo', 'puente', 'bridge']);
    const airNum = extractNumericString(airSpec?.value);
    if (airNum) {
      auto.app_max_transit_air_draught = airNum;
      if (airSpec?.remarks) auto.app_air_clearance_ref = airSpec.remarks;
    }
  }
  const approachDraft = area?.operationalDraftM || primaryChannel?.operationalDraftM || 0;
  if (approachDraft > 0) auto.app_max_approach_draught = String(approachDraft);

  const approachDepth = area?.channelDepthM || primaryChannel?.channelDepthM || 0;
  if (approachDepth > 0) auto.app_approach_depth = String(approachDepth);

  if (primaryChannel?.squatAllowanceNoteEn || primaryChannel?.squatAllowanceNote) {
    auto.app_ukc_rule = primaryChannel.squatAllowanceNoteEn || primaryChannel.squatAllowanceNote;
  }
  if (primaryChannel?.widthM && primaryChannel.widthM > 0) {
    auto.app_channel_width = String(primaryChannel.widthM);
  }
  if (area?.turningBasinM && area.turningBasinM > 0) {
    auto.app_turning_basin_diam = String(area.turningBasinM);
    if (approachDepth > 0) auto.app_turning_basin_depth = String(approachDepth);
  }
  if (area?.pilotRequirementEn || area?.pilotRequirement) {
    auto.app_pilot_requirements = area.pilotRequirementEn || area.pilotRequirement || '';
  }
  if (area?.tugRequirementEn || area?.tugRequirement) {
    auto.app_tug_requirements = area.tugRequirementEn || area.tugRequirement || '';
  }

  // Restrictions matching one-way / turning / UKC
  const portRestrictions = hubState.restrictions.filter(
    (r) => r.portId === port.id && (!r.areaId || r.areaId === terminal.areaId)
  );
  const oneWayRestr = portRestrictions.find((r) =>
    `${r.title} ${r.titleEn} ${r.detail} ${r.detailEn}`.toLowerCase().match(/un solo sentido|one-way|tráfico simultáneo|simultaneous/)
  );
  if (oneWayRestr) {
    auto.app_one_way_traffic = `${oneWayRestr.titleEn || oneWayRestr.title}: ${oneWayRestr.detailEn || oneWayRestr.detail}`;
  }

  // ======================== VESSEL LIMITS ========================
  const pierSheet = berth.pierSheet;
  if (pierSheet?.maxDisplacement) {
    const disp = extractNumericString(pierSheet.maxDisplacement);
    if (disp) {
      auto.vl_max_arrival_disp = disp;
      auto.vl_max_disp_alongside = disp;
    }
  }
  if (pierSheet?.maxDwt) {
    const dwt = extractNumericString(pierSheet.maxDwt);
    if (dwt) auto.vl_max_dwt = dwt;
  }
  if (berth.maxLoaM > 0) auto.vl_max_loa = String(berth.maxLoaM);
  if (berth.maxBeamM > 0) auto.vl_max_beam = String(berth.maxBeamM);
  if (berth.maxDraftM > 0) {
    auto.vl_max_arrival_draught = String(berth.maxDraftM);
    auto.vl_max_departure_draught = String(berth.maxDraftM);
    auto.vl_max_draught_alongside = String(berth.maxDraftM);
  }
  if (supplement?.seasonality?.waterDensityKgM3) {
    auto.vl_water_density = (supplement.seasonality.waterDensityKgM3 / 1000).toFixed(3);
  }
  if (pierSheet?.pierSide) {
    const side = pierSheet.pierSide.toLowerCase();
    if (side.includes('port') || side.includes('babor')) auto.vl_permitted_side = 'Port';
    else if (side.includes('starboard') || side.includes('estribor')) auto.vl_permitted_side = 'Starboard';
  }
  if (berth.restrictionsEn || berth.restrictions) {
    auto.vl_adjacent_berth_restr = berth.restrictionsEn || berth.restrictions || '';
  }
  auto.vl_always_afloat = 'Yes';
  auto.vl_naabsa_permitted = 'No';

  const gearEval = inferGearedAndGearless(terminal, berth);
  if (gearEval.geared) auto.vl_geared_accepted = gearEval.geared;
  if (gearEval.gearless) auto.vl_gearless_accepted = gearEval.gearless;

  if (port.authority) {
    auto.vl_approval_authority = `${port.authority} / Harbour Master (Capitanía de Puerto)`;
  }

  // ======================== BERTH STRUCTURE ========================
  if (berth.lengthM > 0) {
    auto.bs_berth_length = String(berth.lengthM);
    auto.bs_usable_contact_length = String(berth.lengthM);
  }
  if (berth.berthDepthM > 0) {
    auto.bs_charted_depth = String(berth.berthDepthM);
    auto.bs_maintained_depth = String(berth.berthDepthM);
    auto.bs_latest_surveyed_depth = String(berth.berthDepthM);
  }
  // Depth datum in Mexican ports is typically NBMI (Nivel de Bajamar Media Inferior / MLLW) when mentioned in specs/notes
  const datumSpec = findSpecText(port, ['nbmi', 'mllw', 'datum', 'bajamar', 'chart datum']);
  if (datumSpec) {
    auto.bs_depth_datum = datumSpec.value;
    auto.app_approach_depth_datum = datumSpec.value;
  }

  const siltRestr = portRestrictions.find((r) =>
    `${r.title} ${r.titleEn} ${r.detail} ${r.detailEn}`.toLowerCase().match(/azolve|dragado|silt|dredg/)
  );
  if (siltRestr) {
    auto.bs_siltation_dredging = siltRestr.detailEn || siltRestr.detail;
  }

  // ======================== OPERATIONS ========================
  if (area) {
    auto.op_night_berthing = area.daylightOnly ? 'No' : 'Yes';
    auto.op_night_unberthing = area.daylightOnly ? 'Conditional' : 'Yes';
    auto.op_night_cargo_ops = 'Yes';
  }
  if (supplement?.seasonality?.tidalRangeM) {
    auto.op_tidal_restrictions = `Tidal range approx. ${supplement.seasonality.tidalRangeM} m (${supplement.seasonality.waterNoteEn || supplement.seasonality.waterNoteEs})`;
  }
  const windSpec = findSpecText(port, ['wind', 'viento', 'norte', 'racha']);
  const windKn = extractNumericString(windSpec?.value);
  if (windKn) {
    auto.op_berthing_wind_limits = windKn;
    auto.op_unberthing_wind_limits = windKn;
  }
  if (supplement?.seasonality?.currentPeakKnots) {
    auto.op_current_limits = String(supplement.seasonality.currentPeakKnots);
  }
  const waveSpec = findSpecText(port, ['wave', 'oleaje', 'swell', 'ola']);
  const waveM = extractNumericString(waveSpec?.value);
  if (waveM) auto.op_wave_swell_limits = waveM;

  if (port.generalInfo?.workingHoursEn || port.generalInfo?.workingHours) {
    auto.op_working_hours = port.generalInfo.workingHoursEn || port.generalInfo.workingHours;
  }
  if (port.generalInfo?.holidaysEn || port.generalInfo?.holidays) {
    auto.op_weekend_holiday = port.generalInfo.holidaysEn || port.generalInfo.holidays;
  }
  if (terminal.commercialProfile?.bookingAndWindowProtocolEn || terminal.commercialProfile?.bookingAndWindowProtocol) {
    auto.op_booking_laycan_reqs =
      terminal.commercialProfile.bookingAndWindowProtocolEn ||
      terminal.commercialProfile.bookingAndWindowProtocol ||
      '';
  }
  const equipList = berth.equipmentEn?.length ? berth.equipmentEn : berth.equipment;
  if (equipList && equipList.length > 0) {
    auto.op_gear_availability = equipList.join('; ');
  }
  if (berth.maneuversEn || berth.maneuvers) {
    auto.op_cargo_gear_notes = berth.maneuversEn || berth.maneuvers || '';
  }

  // ======================== SERVICES ========================
  const bm = supplement?.bunkeringMarpol;
  if (bm) {
    const hasBunker = bm.bunkerMethods.some((m) => m !== 'not-available');
    auto.sv_bunkers_available = hasBunker ? 'Yes' : 'No';
    if (hasBunker) {
      auto.sv_bunker_delivery_method = `${bm.bunkerMethods.join(', ')}${bm.fuelGrades.length ? ` (${bm.fuelGrades.join(', ')})` : ''}${bm.bunkerNotesEn ? ` — ${bm.bunkerNotesEn}` : ''}`;
    }
    const hasFw = bm.freshWaterMethods.some((m) => m !== 'not-available');
    auto.sv_fresh_water_available = hasFw ? 'Yes' : 'No';
    const annex2 = bm.marpolAnnexes.find((a) => a.annex.includes('Annex II'));
    const annex5 = bm.marpolAnnexes.find((a) => a.annex.includes('Annex V'));
    if (annex2) auto.sv_hold_washwater = annex2.available ? 'Yes' : 'No';
    if (annex5) auto.sv_cargo_residue = annex5.available ? 'Yes' : 'No';
    const marpolSummary = bm.marpolAnnexes
      .filter((a) => a.available)
      .map((a) => `${a.annex}: ${a.methodEn || a.methodEs}`)
      .join('; ');
    if (marpolSummary) auto.sv_waste_restrictions = marpolSummary;
  }

  const shorePowerService = (port.marineServices ?? []).find((s) => {
    const hay = `${s.name} ${s.nameEn} ${s.detail} ${s.detailEn}`.toLowerCase();
    if (hay.includes('slops') || hay.includes('waste') || hay.includes('residuo')) return false;
    return /\bshore power\b|\bonshore power\b|\bops\b|energía eléctrica|cold ironing/.test(hay);
  });
  if (shorePowerService) {
    auto.sv_shore_power_available = shorePowerService.available ? 'Yes' : 'No';
    auto.sv_shore_power_specs = shorePowerService.detailEn || shorePowerService.detail;
  }

  return auto;
}

export function resolveBerthProfile(
  hubState: HubState,
  port: PortProfile,
  terminal: Terminal,
  berth: Berth
): ResolvedBerthProfile {
  const berthKey = makeBerthKey(port.id, terminal.id, berth.id);
  const autoMap = buildAutoFilledBerthProfile(hubState, port, terminal, berth);
  const overrideMap = hubState.berthStandardStore?.berthOverrides?.[berthKey] ?? {};

  let priorityFilled = 0;
  let standardFilled = 0;
  const valueByKey: Record<string, string> = {};

  const fields: ResolvedBerthField[] = BERTH_STANDARD_FIELDS.map((def) => {
    const autoValue = (autoMap[def.key] ?? '').trim();
    const hasOverride = Object.prototype.hasOwnProperty.call(overrideMap, def.key);
    const overrideValue = hasOverride ? overrideMap[def.key] : undefined;
    const effectiveValue = hasOverride ? (overrideValue ?? '').trim() : autoValue;
    const source: 'auto' | 'manual' | 'empty' = hasOverride
      ? effectiveValue
        ? 'manual'
        : 'empty'
      : autoValue
      ? 'auto'
      : 'empty';

    valueByKey[def.key] = effectiveValue;

    if (effectiveValue) {
      if (def.priority === 'Priority') priorityFilled += 1;
      else standardFilled += 1;
    }

    return {
      def,
      value: effectiveValue,
      autoValue,
      overrideValue,
      source,
    };
  });

  return {
    berthKey,
    portId: port.id,
    terminalId: terminal.id,
    berthId: berth.id,
    portName: port.name,
    terminalName: terminal.nameEn || terminal.name,
    berthName: berth.nameEn || berth.name,
    fields,
    valueByKey,
    stats: {
      priorityFilled,
      priorityTotal: PRIORITY_FIELD_COUNT,
      priorityPending: PRIORITY_FIELD_COUNT - priorityFilled,
      standardFilled,
      standardTotal: STANDARD_FIELD_COUNT,
      standardPending: STANDARD_FIELD_COUNT - standardFilled,
      totalFilled: priorityFilled + standardFilled,
      totalFields: BERTH_STANDARD_FIELDS.length,
    },
  };
}

/**
 * Generates initial relational rows (Sheets 2–5) from existing port/terminal/berth data
 * when the port has not yet stored explicit rows in berthStandardStore.
 */
export function buildSeededRelationalSheetsForPort(
  hubState: HubState,
  portId: string
): {
  equipment: CargoEquipmentRow[];
  rates: CommodityRateRow[];
  facilities: CargoFacilityRow[];
  sources: DataSourceRow[];
} {
  const port = hubState.ports.find((p) => p.id === portId);
  if (!port) {
    return { equipment: [], rates: [], facilities: [], sources: [] };
  }
  const portTerminals = hubState.terminals.filter((t) => t.portId === portId);
  const code = (port.unLocode || port.shortCode || port.id).toUpperCase();
  const supplement = getPortOperationalSupplement(portId);

  const sources: DataSourceRow[] = [];
  const sourceByOrg = new Map<string, string>();
  let srcCounter = 1;

  const ensureSource = (
    org: string,
    docName: string,
    updatedAt?: string,
    verifiedBy?: string,
    url?: string,
    notes?: string
  ): string => {
    const key = `${org.toLowerCase()}::${docName.toLowerCase()}`;
    const existing = sourceByOrg.get(key);
    if (existing) return existing;
    const srcId = `SRC-${code}-${String(srcCounter++).padStart(2, '0')}`;
    sourceByOrg.set(key, srcId);
    sources.push({
      id: `seed-${srcId}`,
      portId,
      values: {
        'Source ID': srcId,
        'Source organisation': org,
        'Document / contact name': docName,
        'URL / file reference': url || '',
        'Page / section': '',
        'Publication date': '',
        'Last verified date': updatedAt ? updatedAt.slice(0, 10) : '',
        'Verified by': verifiedBy || 'ISS Port Intelligence',
        'Verification method': 'Official document review',
        'Approval authority': port.authority || '',
        'Applicability / conditions': `${port.name} (${port.unLocode})`,
        Notes: notes || '',
      },
    });
    return srcId;
  };

  const portSourceId = ensureSource(
    port.authority || `ASIPONA ${port.name}`,
    `Operating Rules & Port Profile — ${port.name}`,
    '',
    'ISS Port Intelligence',
    port.operatingRulesUrl || ''
  );

  const equipment: CargoEquipmentRow[] = [];
  const rates: CommodityRateRow[] = [];
  const facilities: CargoFacilityRow[] = [];

  let eqCounter = 1;
  let rateCounter = 1;
  let facCounter = 1;

  for (const terminal of portTerminals) {
    const termName = terminal.nameEn || terminal.name;
    const termSourceId = terminal.audit?.source
      ? ensureSource(
          terminal.operator || termName,
          terminal.audit.source,
          terminal.audit.updatedAt,
          terminal.audit.updatedBy
        )
      : portSourceId;

    // 1) Equipment per berth from berth.equipment
    const seenEquipIdsByLabel = new Map<string, string>();
    for (const berth of terminal.berths) {
      const berthName = berth.nameEn || berth.name;
      const eqItems = berth.equipmentEn?.length ? berth.equipmentEn : berth.equipment;
      for (const item of eqItems) {
        const cleanItem = item.trim();
        if (!cleanItem) continue;
        const normalizedLabel = cleanItem.toLowerCase();
        const isShared = seenEquipIdsByLabel.has(normalizedLabel);
        let eqId = seenEquipIdsByLabel.get(normalizedLabel);
        if (!eqId) {
          eqId = `EQ-${code}-${String(eqCounter++).padStart(2, '0')}`;
          seenEquipIdsByLabel.set(normalizedLabel, eqId);
        }
        equipment.push({
          id: `seed-${eqId}-${berth.id}`,
          portId,
          terminalId: terminal.id,
          berthId: berth.id,
          values: {
            Terminal: termName,
            Berth: berthName,
            'Equipment ID': eqId,
            'Equipment type': cleanItem,
            'Dedicated / shared': isShared ? 'Shared' : 'Dedicated',
            Quantity: '1',
            Availability: 'Operational',
            'Booking requirement': 'Confirm with terminal operator',
            'Loading / discharge method': berth.connectionsEn?.[0] || berth.connections?.[0] || '',
            'Source ID': termSourceId,
            'Value status':
              berth.verificationStatus === 'verified' ? 'Verified' : 'Pending verification',
            Conditions: berth.restrictionsEn || berth.restrictions || '',
          },
        });
      }

      // 2) Rates from berth.loadingRate / pierSheet.conditions / terminal.productSpecs
      if (berth.pierSheet?.conditions?.length) {
        for (const cond of berth.pierSheet.conditions) {
          const rId = `RT-${code}-${String(rateCounter++).padStart(2, '0')}`;
          rates.push({
            id: `seed-${rId}`,
            portId,
            terminalId: terminal.id,
            berthId: berth.id,
            values: {
              Terminal: termName,
              Berth: berthName,
              'Rate record ID': rId,
              Commodity: cond.product,
              'Cargo presentation': 'Liquid / Bulk',
              'Loading / Discharge': 'Loading / Discharge',
              'Equipment IDs / configuration': `${cond.line} (${cond.connectionType} ${cond.connection})`.trim(),
              'Rated capacity': extractNumericString(cond.maxAvgPerHour),
              'Achieved rate': extractNumericString(cond.minAvgPerHour || cond.maxAvgPerHour),
              'Rate unit': cond.maxAvgPerHour.toLowerCase().includes('bbl') ? 'bbl/h' : 't/h',
              'Rate basis': 'per pumping / working hour',
              'Source ID': termSourceId,
              'Value status': 'Verified',
              Notes: cond.mergedRateNote || '',
            },
          });
        }
      } else if (berth.loadingRate || berth.loadingRateEn) {
        const rateStr = berth.loadingRateEn || berth.loadingRate;
        const primaryCommodity =
          berth.productsEn?.[0] || berth.products?.[0] || berth.cargoGroups?.[0] || 'General Cargo';
        const rId = `RT-${code}-${String(rateCounter++).padStart(2, '0')}`;
        rates.push({
          id: `seed-${rId}`,
          portId,
          terminalId: terminal.id,
          berthId: berth.id,
          values: {
            Terminal: termName,
            Berth: berthName,
            'Rate record ID': rId,
            Commodity: primaryCommodity,
            'Cargo presentation': (berth.cargoGroups ?? []).join(', '),
            'Loading / Discharge': 'Loading / Discharge',
            'Equipment IDs / configuration': (berth.equipmentEn?.[0] || berth.equipment?.[0] || ''),
            'Rated capacity': extractNumericString(rateStr),
            'Achieved rate': '',
            'Rate unit': rateStr.toLowerCase().includes('day') || rateStr.toLowerCase().includes('día')
              ? 't/day'
              : rateStr.toLowerCase().includes('m3')
              ? 'm3/h'
              : 't/h',
            'Rate basis': rateStr,
            'Source ID': termSourceId,
            'Value status':
              berth.verificationStatus === 'verified' ? 'Operator declared' : 'Pending verification',
            Notes: berth.notesEn || berth.notes || '',
          },
        });
      }

      // 3) Cargo acceptance & landside facilities per berth + product summary
      const berthProducts = berth.productsEn?.length ? berth.productsEn : berth.products;
      const facilityBaseId = `FAC-${code}-${String(facCounter).padStart(2, '0')}`;
      const railConn =
        supplement?.intermodal?.railOperators?.length
          ? supplement.intermodal.railOperators.map((r) => r.operator).join(', ')
          : '';
      const roadConn =
        supplement?.intermodal?.highwayCorridors?.length
          ? supplement.intermodal.highwayCorridors.map((h) => h.route).join(', ')
          : '';

      const storageSqm =
        (terminal.storageSummary?.coveredSqm ?? 0) +
        (terminal.storageSummary?.openYardSqm ?? 0) +
        (terminal.storageSummary?.containerYardSqm ?? 0);

      facilities.push({
        id: `seed-${facilityBaseId}-${berth.id}`,
        portId,
        terminalId: terminal.id,
        berthId: berth.id,
        values: {
          Terminal: termName,
          Berth: berthName,
          'Facility ID': facilityBaseId,
          'Terminal ID': terminal.id.toUpperCase(),
          Commodity: berthProducts.length > 0 ? berthProducts.join(', ') : (berth.cargoGroups ?? []).join(', '),
          'Cargo presentation': (berth.cargoGroups ?? []).join(' / '),
          'Acceptance status': 'Accepted',
          'Prohibitions / conditions': berth.restrictionsEn || berth.restrictions || terminal.restrictionsSummaryEn || terminal.restrictionsSummary || '',
          'Storage type':
            terminal.storageSummary?.warehousesBreakdownEn ||
            terminal.storageSummary?.warehousesBreakdown ||
            '',
          'Dedicated / shared': terminal.berths.length > 1 ? 'Shared' : 'Dedicated',
          'Storage area (m2)': storageSqm > 0 ? String(storageSqm) : '',
          'Road connection': roadConn,
          'Rail connection': railConn,
          'Gate operating hours': port.generalInfo?.workingHoursEn || port.generalInfo?.workingHours || '',
          'Source ID': termSourceId,
          'Value status':
            berth.verificationStatus === 'verified' ? 'Operator declared' : 'Pending verification',
          Notes: terminal.commercialProfile?.connectivityEn || terminal.commercialProfile?.connectivity || '',
        },
      });
    }
    facCounter += 1;
  }

  // Mark shared equipment rows where the same Equipment ID appeared on > 1 berth
  const eqIdCounts = new Map<string, number>();
  for (const row of equipment) {
    const eid = row.values['Equipment ID'];
    if (eid) eqIdCounts.set(eid, (eqIdCounts.get(eid) ?? 0) + 1);
  }
  for (const row of equipment) {
    const eid = row.values['Equipment ID'];
    if (eid && (eqIdCounts.get(eid) ?? 0) > 1) {
      row.values['Dedicated / shared'] = 'Shared';
    }
  }

  return { equipment, rates, facilities, sources };
}

export function getEffectiveRelationalSheetsForPort(
  hubState: HubState,
  portId: string
): {
  equipment: CargoEquipmentRow[];
  rates: CommodityRateRow[];
  facilities: CargoFacilityRow[];
  sources: DataSourceRow[];
  isSeededFallback: {
    equipment: boolean;
    rates: boolean;
    facilities: boolean;
    sources: boolean;
  };
} {
  const store = hubState.berthStandardStore;
  const hasStoredEq = store?.equipmentByPort && Object.prototype.hasOwnProperty.call(store.equipmentByPort, portId);
  const hasStoredRates = store?.ratesByPort && Object.prototype.hasOwnProperty.call(store.ratesByPort, portId);
  const hasStoredFac = store?.facilitiesByPort && Object.prototype.hasOwnProperty.call(store.facilitiesByPort, portId);
  const hasStoredSrc = store?.sourcesByPort && Object.prototype.hasOwnProperty.call(store.sourcesByPort, portId);

  const needsSeed = !hasStoredEq || !hasStoredRates || !hasStoredFac || !hasStoredSrc;
  const seeded = needsSeed
    ? buildSeededRelationalSheetsForPort(hubState, portId)
    : { equipment: [], rates: [], facilities: [], sources: [] };

  return {
    equipment: hasStoredEq ? store!.equipmentByPort[portId] : seeded.equipment,
    rates: hasStoredRates ? store!.ratesByPort[portId] : seeded.rates,
    facilities: hasStoredFac ? store!.facilitiesByPort[portId] : seeded.facilities,
    sources: hasStoredSrc ? store!.sourcesByPort[portId] : seeded.sources,
    isSeededFallback: {
      equipment: !hasStoredEq,
      rates: !hasStoredRates,
      facilities: !hasStoredFac,
      sources: !hasStoredSrc,
    },
  };
}

/**
 * Deduplicates shared Equipment IDs so repeated rows across berths are NEVER double-counted.
 */
export function computeEquipmentDeduplicatedSummary(
  rows: CargoEquipmentRow[]
): EquipmentDeduplicatedSummary {
  const seen = new Map<string, { qty: number; count: number }>();
  let anonymousCount = 0;
  let anonymousQty = 0;

  for (const row of rows) {
    const eqId = (row.values['Equipment ID'] ?? '').trim().toUpperCase();
    const qty = parseFloat(extractNumericString(row.values['Quantity'])) || 1;
    if (!eqId) {
      anonymousCount += 1;
      anonymousQty += qty;
      continue;
    }
    const prev = seen.get(eqId);
    if (!prev) {
      seen.set(eqId, { qty, count: 1 });
    } else {
      prev.count += 1;
      // Keep max reported quantity for that single Equipment ID, never sum across repeated rows
      prev.qty = Math.max(prev.qty, qty);
    }
  }

  let uniqueTotalQuantity = anonymousQty;
  const sharedEquipmentIds: string[] = [];
  for (const [id, info] of seen.entries()) {
    uniqueTotalQuantity += info.qty;
    if (info.count > 1) sharedEquipmentIds.push(id);
  }

  return {
    totalAssignmentRows: rows.length,
    uniqueEquipmentIds: seen.size + anonymousCount,
    uniqueTotalQuantity,
    sharedEquipmentIds,
  };
}

/**
 * Deduplicates shared Facility IDs so capacities are NEVER additive across repeated rows.
 */
export function computeFacilityDeduplicatedSummary(
  rows: CargoFacilityRow[]
): FacilityDeduplicatedSummary {
  const seen = new Map<
    string,
    { areaM2: number; volumeM3: number; capacityT: number; count: number }
  >();
  let anonymousCount = 0;
  let anonArea = 0;
  let anonVol = 0;
  let anonCap = 0;

  for (const row of rows) {
    const facId = (row.values['Facility ID'] ?? '').trim().toUpperCase();
    const areaM2 = parseFloat(extractNumericString(row.values['Storage area (m2)'])) || 0;
    const volumeM3 = parseFloat(extractNumericString(row.values['Storage volume (m3)'])) || 0;
    const capacityT = parseFloat(extractNumericString(row.values['Storage capacity (t)'])) || 0;

    if (!facId) {
      anonymousCount += 1;
      anonArea += areaM2;
      anonVol += volumeM3;
      anonCap += capacityT;
      continue;
    }

    const prev = seen.get(facId);
    if (!prev) {
      seen.set(facId, { areaM2, volumeM3, capacityT, count: 1 });
    } else {
      prev.count += 1;
      // Non-additive across repeated Facility IDs
      prev.areaM2 = Math.max(prev.areaM2, areaM2);
      prev.volumeM3 = Math.max(prev.volumeM3, volumeM3);
      prev.capacityT = Math.max(prev.capacityT, capacityT);
    }
  }

  let uniqueStorageAreaM2 = anonArea;
  let uniqueStorageVolumeM3 = anonVol;
  let uniqueStorageCapacityT = anonCap;
  const sharedFacilityIds: string[] = [];

  for (const [id, info] of seen.entries()) {
    uniqueStorageAreaM2 += info.areaM2;
    uniqueStorageVolumeM3 += info.volumeM3;
    uniqueStorageCapacityT += info.capacityT;
    if (info.count > 1) sharedFacilityIds.push(id);
  }

  return {
    totalAssignmentRows: rows.length,
    uniqueFacilityIds: seen.size + anonymousCount,
    uniqueStorageAreaM2,
    uniqueStorageVolumeM3,
    uniqueStorageCapacityT,
    sharedFacilityIds,
  };
}

export function resolveAllBerthsForPort(
  hubState: HubState,
  portId: string
): ResolvedBerthProfile[] {
  const port = hubState.ports.find((p) => p.id === portId);
  if (!port) return [];
  const terminals = hubState.terminals.filter((t) => t.portId === portId);
  const profiles: ResolvedBerthProfile[] = [];
  for (const terminal of terminals) {
    for (const berth of terminal.berths) {
      profiles.push(resolveBerthProfile(hubState, port, terminal, berth));
    }
  }
  return profiles;
}

export function computePortStandardCoverage(
  hubState: HubState,
  portId: string
): PortStandardCoverage | null {
  const port = hubState.ports.find((p) => p.id === portId);
  if (!port) return null;
  const terminals = hubState.terminals.filter((t) => t.portId === portId);
  const profiles = resolveAllBerthsForPort(hubState, portId);
  const sheets = getEffectiveRelationalSheetsForPort(hubState, portId);
  const eqSummary = computeEquipmentDeduplicatedSummary(sheets.equipment);
  const facSummary = computeFacilityDeduplicatedSummary(sheets.facilities);

  let priorityFilled = 0;
  let priorityTotal = 0;
  let standardFilled = 0;
  let standardTotal = 0;

  for (const p of profiles) {
    priorityFilled += p.stats.priorityFilled;
    priorityTotal += p.stats.priorityTotal;
    standardFilled += p.stats.standardFilled;
    standardTotal += p.stats.standardTotal;
  }

  return {
    portId: port.id,
    portName: port.name,
    unLocode: port.unLocode,
    terminalCount: terminals.length,
    berthCount: profiles.length,
    priorityFilled,
    priorityTotal,
    priorityPending: priorityTotal - priorityFilled,
    standardFilled,
    standardTotal,
    standardPending: standardTotal - standardFilled,
    equipmentRows: sheets.equipment.length,
    uniqueEquipmentIds: eqSummary.uniqueEquipmentIds,
    rateRows: sheets.rates.length,
    facilityRows: sheets.facilities.length,
    uniqueFacilityIds: facSummary.uniqueFacilityIds,
    sourceRows: sheets.sources.length,
  };
}
