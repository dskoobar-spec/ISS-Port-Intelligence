import type {
  PortCallSofRecord,
  SofMilestoneItem,
  VesselCallAgencyType,
  VesselCallServiceType,
  VesselCallVesselType,
} from '../types/port';
import { createDefaultSofRecord } from './portOperationsSuite';

export const VESSEL_CALL_REGISTRY_TAB_NAME = 'Escalas_SOF_ISS';

export const VESSEL_CALL_VESSEL_TYPES: VesselCallVesselType[] = [
  'Tanker / Chemical',
  'Gas Carrier / LPG',
  'Dry Bulk',
  'General Cargo',
  'Container',
  'Offshore / Tug',
  'Ro-Ro / Cruise',
];

export const VESSEL_CALL_AGENCY_TYPES: VesselCallAgencyType[] = [
  'Charter',
  'Husbandry',
];

export const VESSEL_CALL_SERVICE_TYPES: VesselCallServiceType[] = [
  'Full Agency',
  'Protective / Husbandry',
  'Crew Change',
  'Bunkering / Stores',
  'Cargo Operations',
  'Repairs / Lay-up',
];

export const MONTH_LABELS_ES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
] as const;

export const MONTH_LABELS_EN = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const VESSEL_CALL_SHEET_HEADERS = [
  'id',
  'port_id',
  'port_name',
  'arrival_date',
  'vessel_name',
  'imo',
  'vessel_type',
  'agency_type',
  'service_type',
  'terminal_name',
  'berth_name',
  'cargo',
  'cargo_qty_mt',
  'completed_cargo_mt',
  'ops_rate_mt_hr',
  'operation_type',
  'etb_or_all_fast',
  'etc_estimate',
  'master_name',
  'next_24h_prospects',
  'remarks',
  'sof_progress_pct',
  'updated_at',
  'milestones_json',
] as const;

export function inferVesselTypeFromCargoOrName(
  vesselName: string,
  cargo: string
): VesselCallVesselType {
  const hay = `${vesselName} ${cargo}`.toLowerCase();
  if (/gas|lpg|lng|etano|etileno|amon[ií]aco|propano|butano|criog/.test(hay)) {
    return 'Gas Carrier / LPG';
  }
  if (
    /^m\/?t\b|tanker|qu[ií]mic|petroqu|aceite|diesel|gasolina|crudo|metanol|paraxileno|benceno|azufre l[ií]q|combust|nafta|melaza/.test(
      hay
    )
  ) {
    return 'Tanker / Chemical';
  }
  if (/contened|teu|container|reefer/.test(hay)) {
    return 'Container';
  }
  if (/offshore|psv|ahts|barcaza|remolcad|plataforma|submar|ducto/.test(hay)) {
    return 'Offshore / Tug';
  }
  if (/crucer|cruise|ro-?ro|auto|veh[ií]cul|ferry|ferrobuque/.test(hay)) {
    return 'Ro-Ro / Cruise';
  }
  if (/ma[ií]z|trigo|soya|sorgo|granel|mineral|cemento|clinker|urea|fertiliz|fosfat|carb[oó]n|az[uú]car/.test(hay)) {
    return 'Dry Bulk';
  }
  return 'General Cargo';
}

export function normalizeVesselCallRecord(
  raw: PortCallSofRecord,
  fallbackPortName?: string
): PortCallSofRecord {
  const today = new Date().toISOString().slice(0, 10);
  const arrivalDate =
    raw.arrivalDate && /^\d{4}-\d{2}-\d{2}/.test(raw.arrivalDate)
      ? raw.arrivalDate.slice(0, 10)
      : raw.updatedAt && /^\d{4}-\d{2}-\d{2}/.test(raw.updatedAt)
      ? raw.updatedAt.slice(0, 10)
      : today;

  return {
    ...raw,
    portName: raw.portName || fallbackPortName || raw.portId.toUpperCase(),
    arrivalDate,
    vesselType:
      raw.vesselType ?? inferVesselTypeFromCargoOrName(raw.vesselName, raw.cargo),
    agencyType: raw.agencyType ?? 'Charter',
    serviceType:
      raw.serviceType ??
      (raw.agencyType === 'Husbandry' ? 'Protective / Husbandry' : 'Full Agency'),
    berthName: raw.berthName ?? '',
    completedCargoMt: raw.completedCargoMt ?? 0,
    opsRateMtHr: raw.opsRateMtHr ?? 300,
    etbOrAllFast: raw.etbOrAllFast ?? '',
    etcEstimate: raw.etcEstimate ?? '',
    next24hProspects: raw.next24hProspects ?? '',
    remarks: raw.remarks ?? '',
    milestones:
      Array.isArray(raw.milestones) && raw.milestones.length > 0
        ? raw.milestones
        : createDefaultSofRecord(raw.portId, raw.terminalName).milestones,
  };
}

export function serializeVesselCallToRow(record: PortCallSofRecord): string[] {
  const norm = normalizeVesselCallRecord(record);
  const completedCount = norm.milestones.filter((m) => m.completed).length;
  const progressPct = Math.round(
    (completedCount / Math.max(1, norm.milestones.length)) * 100
  );
  return [
    norm.id,
    norm.portId,
    norm.portName ?? '',
    norm.arrivalDate ?? '',
    norm.vesselName,
    norm.imo,
    norm.vesselType ?? 'Dry Bulk',
    norm.agencyType ?? 'Charter',
    norm.serviceType ?? 'Full Agency',
    norm.terminalName,
    norm.berthName ?? '',
    norm.cargo,
    String(norm.cargoQtyMt ?? 0),
    String(norm.completedCargoMt ?? 0),
    String(norm.opsRateMtHr ?? 0),
    String(norm.operationType ?? 'Discharging'),
    norm.etbOrAllFast ?? '',
    norm.etcEstimate ?? '',
    norm.masterName ?? '',
    norm.next24hProspects ?? '',
    norm.remarks ?? '',
    `${progressPct}%`,
    norm.updatedAt,
    JSON.stringify(norm.milestones),
  ];
}

export function parseVesselCallsFrom2DValues(values: unknown[][]): {
  records: PortCallSofRecord[];
  skippedRows: number;
} {
  if (!Array.isArray(values) || values.length < 2) {
    return { records: [], skippedRows: 0 };
  }
  const headerRow = values[0].map((c) => String(c ?? '').trim().toLowerCase());
  const idx = (name: string) => headerRow.indexOf(name);

  const iId = idx('id');
  const iPortId = idx('port_id');
  const iPortName = idx('port_name');
  const iArrivalDate = idx('arrival_date');
  const iVessel = idx('vessel_name');
  const iImo = idx('imo');
  const iVesselType = idx('vessel_type');
  const iAgencyType = idx('agency_type');
  const iServiceType = idx('service_type');
  const iTerminal = idx('terminal_name');
  const iBerth = idx('berth_name');
  const iCargo = idx('cargo');
  const iQty = idx('cargo_qty_mt');
  const iCompleted = idx('completed_cargo_mt');
  const iRate = idx('ops_rate_mt_hr');
  const iOp = idx('operation_type');
  const iEtb = idx('etb_or_all_fast');
  const iEtc = idx('etc_estimate');
  const iMaster = idx('master_name');
  const iNext24 = idx('next_24h_prospects');
  const iRemarks = idx('remarks');
  const iUpdated = idx('updated_at');
  const iMilestones = idx('milestones_json');

  const records: PortCallSofRecord[] = [];
  let skippedRows = 0;

  for (let r = 1; r < values.length; r++) {
    const row = values[r] ?? [];
    const get = (i: number) => (i >= 0 ? String(row[i] ?? '').trim() : '');
    const id = get(iId);
    const portId = get(iPortId);
    const vesselName = get(iVessel);
    if (!id || !portId || !vesselName) {
      skippedRows++;
      continue;
    }

    let milestones: SofMilestoneItem[] = [];
    const rawJson = get(iMilestones);
    if (rawJson) {
      try {
        const parsed = JSON.parse(rawJson);
        if (Array.isArray(parsed)) {
          milestones = parsed as SofMilestoneItem[];
        }
      } catch {
        milestones = [];
      }
    }

    const rawVesselType = get(iVesselType) as VesselCallVesselType;
    const rawAgencyType = get(iAgencyType);
    const rawServiceType = get(iServiceType) as VesselCallServiceType;

    const record: PortCallSofRecord = normalizeVesselCallRecord({
      id,
      portId,
      portName: get(iPortName) || undefined,
      arrivalDate: get(iArrivalDate) || undefined,
      vesselName,
      imo: get(iImo),
      vesselType: VESSEL_CALL_VESSEL_TYPES.includes(rawVesselType)
        ? rawVesselType
        : inferVesselTypeFromCargoOrName(vesselName, get(iCargo)),
      agencyType: rawAgencyType === 'Husbandry' ? 'Husbandry' : 'Charter',
      serviceType: VESSEL_CALL_SERVICE_TYPES.includes(rawServiceType)
        ? rawServiceType
        : rawAgencyType === 'Husbandry'
        ? 'Protective / Husbandry'
        : 'Full Agency',
      terminalName: get(iTerminal),
      berthName: get(iBerth),
      cargo: get(iCargo),
      cargoQtyMt: Number(get(iQty)) || 0,
      completedCargoMt: Number(get(iCompleted)) || 0,
      opsRateMtHr: Number(get(iRate)) || 300,
      operationType: (get(iOp) || 'Discharging') as PortCallSofRecord['operationType'],
      etbOrAllFast: get(iEtb),
      etcEstimate: get(iEtc),
      masterName: get(iMaster),
      next24hProspects: get(iNext24),
      remarks: get(iRemarks),
      milestones,
      updatedAt: get(iUpdated) || new Date().toISOString().slice(0, 16).replace('T', ' '),
      syncedToSheet: true,
    });
    records.push(record);
  }

  return { records, skippedRows };
}

export function exportVesselCallsToCsv(records: PortCallSofRecord[]): string {
  const escapeCsv = (val: string) => {
    const clean = String(val ?? '');
    if (/[",\n\r]/.test(clean)) {
      return `"${clean.replace(/"/g, '""')}"`;
    }
    return clean;
  };
  const header = VESSEL_CALL_SHEET_HEADERS.slice(0, -1).join(',');
  const rows = records.map((rec) =>
    serializeVesselCallToRow(rec)
      .slice(0, -1)
      .map(escapeCsv)
      .join(',')
  );
  return `\uFEFF${[header, ...rows].join('\n')}`;
}

export interface MonthlyTrafficBucket {
  monthIndex: number; // 0-11
  labelEs: string;
  labelEn: string;
  total: number;
  charter: number;
  husbandry: number;
  byVesselType: Record<VesselCallVesselType, number>;
  byServiceType: Record<VesselCallServiceType, number>;
  totalCargoMt: number;
}

export interface CategoryBreakdownItem {
  key: string;
  count: number;
  pct: number;
  charter: number;
  husbandry: number;
}

export interface VesselTrafficAnalyticsResult {
  filteredRecords: PortCallSofRecord[];
  availableYears: string[];
  months: MonthlyTrafficBucket[];
  totalCalls: number;
  charterCount: number;
  husbandryCount: number;
  charterPct: number;
  husbandryPct: number;
  peakMonthIndex: number;
  peakMonthCount: number;
  totalCargoMt: number;
  byVesselType: CategoryBreakdownItem[];
  byServiceType: CategoryBreakdownItem[];
}

export interface TrafficAnalyticsFilters {
  portId?: string | 'ALL';
  year?: string | 'ALL';
  agencyType?: VesselCallAgencyType | 'ALL';
  vesselType?: VesselCallVesselType | 'ALL';
  serviceType?: VesselCallServiceType | 'ALL';
}

export function buildMonthlyTrafficAnalytics(
  allRecords: PortCallSofRecord[],
  filters: TrafficAnalyticsFilters
): VesselTrafficAnalyticsResult {
  const normalized = allRecords.map((r) => normalizeVesselCallRecord(r));

  const portScoped =
    filters.portId && filters.portId !== 'ALL'
      ? normalized.filter((r) => r.portId === filters.portId)
      : normalized;

  const yearSet = new Set<string>();
  portScoped.forEach((r) => {
    const y = (r.arrivalDate ?? '').slice(0, 4);
    if (/^\d{4}$/.test(y)) yearSet.add(y);
  });
  const availableYears = Array.from(yearSet).sort((a, b) => b.localeCompare(a));

  const filteredRecords = portScoped.filter((r) => {
    if (filters.year && filters.year !== 'ALL') {
      if (!(r.arrivalDate ?? '').startsWith(filters.year)) return false;
    }
    if (filters.agencyType && filters.agencyType !== 'ALL') {
      if (r.agencyType !== filters.agencyType) return false;
    }
    if (filters.vesselType && filters.vesselType !== 'ALL') {
      if (r.vesselType !== filters.vesselType) return false;
    }
    if (filters.serviceType && filters.serviceType !== 'ALL') {
      if (r.serviceType !== filters.serviceType) return false;
    }
    return true;
  });

  const emptyVesselMap = (): Record<VesselCallVesselType, number> => ({
    'Tanker / Chemical': 0,
    'Gas Carrier / LPG': 0,
    'Dry Bulk': 0,
    'General Cargo': 0,
    Container: 0,
    'Offshore / Tug': 0,
    'Ro-Ro / Cruise': 0,
  });

  const emptyServiceMap = (): Record<VesselCallServiceType, number> => ({
    'Full Agency': 0,
    'Protective / Husbandry': 0,
    'Crew Change': 0,
    'Bunkering / Stores': 0,
    'Cargo Operations': 0,
    'Repairs / Lay-up': 0,
  });

  const months: MonthlyTrafficBucket[] = Array.from({ length: 12 }, (_, idx) => ({
    monthIndex: idx,
    labelEs: MONTH_LABELS_ES[idx],
    labelEn: MONTH_LABELS_EN[idx],
    total: 0,
    charter: 0,
    husbandry: 0,
    byVesselType: emptyVesselMap(),
    byServiceType: emptyServiceMap(),
    totalCargoMt: 0,
  }));

  const vesselAgg = new Map<string, { count: number; charter: number; husbandry: number }>();
  const serviceAgg = new Map<string, { count: number; charter: number; husbandry: number }>();

  let charterCount = 0;
  let husbandryCount = 0;
  let totalCargoMt = 0;

  filteredRecords.forEach((rec) => {
    const monthStr = (rec.arrivalDate ?? '').slice(5, 7);
    const parsedMonth = Number.parseInt(monthStr, 10);
    const mIdx = Number.isFinite(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12
      ? parsedMonth - 1
      : 0;
    const bucket = months[mIdx];
    const agency = rec.agencyType ?? 'Charter';
    const vType = rec.vesselType ?? 'Dry Bulk';
    const sType = rec.serviceType ?? 'Full Agency';
    const qty = Number(rec.cargoQtyMt) || 0;

    bucket.total += 1;
    if (agency === 'Husbandry') {
      bucket.husbandry += 1;
      husbandryCount += 1;
    } else {
      bucket.charter += 1;
      charterCount += 1;
    }
    bucket.byVesselType[vType] = (bucket.byVesselType[vType] ?? 0) + 1;
    bucket.byServiceType[sType] = (bucket.byServiceType[sType] ?? 0) + 1;
    bucket.totalCargoMt += qty;
    totalCargoMt += qty;

    const vCur = vesselAgg.get(vType) ?? { count: 0, charter: 0, husbandry: 0 };
    vCur.count += 1;
    if (agency === 'Husbandry') vCur.husbandry += 1;
    else vCur.charter += 1;
    vesselAgg.set(vType, vCur);

    const sCur = serviceAgg.get(sType) ?? { count: 0, charter: 0, husbandry: 0 };
    sCur.count += 1;
    if (agency === 'Husbandry') sCur.husbandry += 1;
    else sCur.charter += 1;
    serviceAgg.set(sType, sCur);
  });

  const totalCalls = filteredRecords.length;
  let peakMonthIndex = 0;
  let peakMonthCount = 0;
  months.forEach((m) => {
    if (m.total > peakMonthCount) {
      peakMonthCount = m.total;
      peakMonthIndex = m.monthIndex;
    }
  });

  const toBreakdown = (
    map: Map<string, { count: number; charter: number; husbandry: number }>
  ): CategoryBreakdownItem[] =>
    Array.from(map.entries())
      .map(([key, stats]) => ({
        key,
        count: stats.count,
        pct: totalCalls > 0 ? Math.round((stats.count / totalCalls) * 100) : 0,
        charter: stats.charter,
        husbandry: stats.husbandry,
      }))
      .sort((a, b) => b.count - a.count);

  return {
    filteredRecords: [...filteredRecords].sort((a, b) =>
      (b.arrivalDate ?? '').localeCompare(a.arrivalDate ?? '')
    ),
    availableYears,
    months,
    totalCalls,
    charterCount,
    husbandryCount,
    charterPct: totalCalls > 0 ? Math.round((charterCount / totalCalls) * 100) : 0,
    husbandryPct: totalCalls > 0 ? Math.round((husbandryCount / totalCalls) * 100) : 0,
    peakMonthIndex,
    peakMonthCount,
    totalCargoMt,
    byVesselType: toBreakdown(vesselAgg),
    byServiceType: toBreakdown(serviceAgg),
  };
}

/**
 * Seeds realistic historical ISS calls across Coatzacoalcos (all 12 months) and key Mexican ports
 * so traffic charts work immediately while allowing full editing, deletion, and new additions.
 */
export function createSeededVesselCallRecords(): PortCallSofRecord[] {
  const make = (
    id: string,
    portId: string,
    portName: string,
    arrivalDate: string,
    vesselName: string,
    imo: string,
    vesselType: VesselCallVesselType,
    agencyType: VesselCallAgencyType,
    serviceType: VesselCallServiceType,
    terminalName: string,
    berthName: string,
    cargo: string,
    cargoQtyMt: number,
    operationType: PortCallSofRecord['operationType'],
    completedMilestones = 6
  ): PortCallSofRecord => {
    const base = createDefaultSofRecord(portId, terminalName);
    const milestones = base.milestones.map((m, idx) => ({
      ...m,
      completed: idx < completedMilestones,
      timestamp: idx < completedMilestones ? `${arrivalDate} ${String(8 + idx).padStart(2, '0')}:00` : '',
    }));
    return {
      ...base,
      id,
      portId,
      portName,
      arrivalDate,
      vesselName,
      imo,
      vesselType,
      agencyType,
      serviceType,
      terminalName,
      berthName,
      cargo,
      cargoQtyMt,
      completedCargoMt: Math.round(cargoQtyMt * 0.65),
      opsRateMtHr: vesselType === 'Dry Bulk' ? 350 : 480,
      operationType,
      etbOrAllFast: `${arrivalDate} 08:30 LT`,
      etcEstimate: `${arrivalDate} 22:00 LT`,
      masterName: 'Capt. A. Morales',
      next24hProspects: 'Continuar operaciones en 3 turnos continuos (24h SHINC).',
      remarks: 'Registro histórico de escala ISS.',
      milestones,
      updatedAt: `${arrivalDate} 12:00`,
    };
  };

  return [
    // Coatzacoalcos (MXCOA) — 12-month ISS operational distribution (Charter vs Husbandry, vessel types & services)
    make('call-coa-2601a', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-01-12', 'MT STOLT MERCURY', '9614201', 'Tanker / Chemical', 'Charter', 'Full Agency', 'PEMEX TASP', 'Pier 3 East', 'Paraxileno / Aromáticos', 14500, 'Discharging', 12),
    make('call-coa-2601b', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-01-24', 'MV NORDIC BULKER', '9741102', 'Dry Bulk', 'Husbandry', 'Crew Change', 'ASIPONA Coatzacoalcos', 'Posición 2A / 3', 'Maíz Amarillo', 28000, 'Discharging', 12),
    make('call-coa-2602a', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-02-08', 'MT ETHANE CRYSTAL', '9789012', 'Gas Carrier / LPG', 'Charter', 'Cargo Operations', 'ASIPONA Pajaritos', 'TQPM Criogénico', 'Etano Líquido', 18000, 'Discharging', 12),
    make('call-coa-2602b', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-02-19', 'MT BOW FORTUNE', '9552310', 'Tanker / Chemical', 'Husbandry', 'Protective / Husbandry', 'ASIPONA Coatzacoalcos', 'Posición 5', 'Sosa Cáustica', 11200, 'Loading', 12),
    make('call-coa-2602c', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-02-26', 'OSV GULF SUPPORT', '9690118', 'Offshore / Tug', 'Husbandry', 'Bunkering / Stores', 'Cotemar', 'Muelle Base Cotemar', 'Avituallamiento Offshore', 650, 'Bunkering / Husbandry', 12),
    make('call-coa-2603a', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-03-05', 'MV ATLANTIC GRAIN', '9801445', 'Dry Bulk', 'Charter', 'Full Agency', 'ASIPONA Coatzacoalcos', 'Posición 7', 'Trigo / Granel Agrícola', 31500, 'Discharging', 12),
    make('call-coa-2603b', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-03-14', 'MT CHEM NAVIGATOR', '9632098', 'Tanker / Chemical', 'Charter', 'Cargo Operations', 'PEMEX TASP', 'Pier 2 West', 'Monoetilenglicol (MEG)', 9800, 'Loading', 12),
    make('call-coa-2603c', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-03-22', 'MT GAS VERACRUZ', '9711402', 'Gas Carrier / LPG', 'Husbandry', 'Protective / Husbandry', 'ASIPONA Pajaritos', 'Posición 1P', 'Amoníaco Anhidro', 12500, 'Discharging', 12),
    make('call-coa-2604a', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-04-04', 'MV PACIFIC HARVEST', '9775001', 'Dry Bulk', 'Charter', 'Full Agency', 'ASIPONA Coatzacoalcos', 'Posición 2A / 3', 'Frijol Soya', 33000, 'Discharging', 12),
    make('call-coa-2604b', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-04-16', 'MT ODFJELL STAR', '9588721', 'Tanker / Chemical', 'Charter', 'Cargo Operations', 'PEMEX TASP', 'Pier 4 East', 'Metanol', 16200, 'Discharging', 12),
    make('call-coa-2604c', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-04-21', 'MV STEEL CARRIER', '9642880', 'General Cargo', 'Husbandry', 'Crew Change', 'ASIPONA Coatzacoalcos', 'Posición 2', 'Rollo de Acero', 14000, 'Discharging', 12),
    make('call-coa-2604d', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-04-28', 'MV INNOPHOS ROCK', '9703419', 'Dry Bulk', 'Charter', 'Full Agency', 'Innophos', 'Muelle Innophos', 'Roca Fosfórica', 29500, 'Discharging', 12),
    make('call-coa-2605a', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-05-07', 'MT CARIBBEAN ETHYLENE', '9812390', 'Gas Carrier / LPG', 'Charter', 'Full Agency', 'ASIPONA Pajaritos', 'TQPM Criogénico', 'Etileno / Etano', 19500, 'Discharging', 12),
    make('call-coa-2605b', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-05-15', 'MT SOLARIS CHEM', '9620911', 'Tanker / Chemical', 'Charter', 'Cargo Operations', 'PEMEX TASP', 'Pier 5 West', 'Diésel UBA', 24000, 'Discharging', 12),
    make('call-coa-2605c', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-05-24', 'MV PROAGRO UREA', '9739912', 'Dry Bulk', 'Husbandry', 'Protective / Husbandry', 'Proagroindustrias', 'Espigón Sur', 'Urea Granulada', 22000, 'Discharging', 12),
    make('call-coa-2606a', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-06-06', 'MV GOLDEN CORN', '9791204', 'Dry Bulk', 'Charter', 'Full Agency', 'ASIPONA Coatzacoalcos', 'Posición 7', 'Maíz Amarillo', 34000, 'Discharging', 12),
    make('call-coa-2606b', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-06-18', 'MT TULUM TANKER', '9658100', 'Tanker / Chemical', 'Husbandry', 'Bunkering / Stores', 'PEMEX TASP', 'Pier 1 West', 'Benceno / Aromáticos', 10500, 'Loading', 12),
    make('call-coa-2607a', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-07-03', 'MT AZTECA GAS', '9820045', 'Gas Carrier / LPG', 'Charter', 'Full Agency', 'ASIPONA Pajaritos', 'TQPM Criogénico', 'Etano Criogénico', 20200, 'Discharging', 12),
    make('call-coa-2607b', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-07-12', 'MV CEMEX BULK', '9677312', 'Dry Bulk', 'Charter', 'Cargo Operations', 'ASIPONA Coatzacoalcos', 'Posición 4', 'Cemento Gris a Granel', 18500, 'Loading', 12),
    make('call-coa-2607c', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-07-23', 'OSV PERMADUCTO IV', '9599201', 'Offshore / Tug', 'Husbandry', 'Repairs / Lay-up', 'Protexa', 'Muelle Permaducto', 'Tubería Submarina', 1200, 'Bunkering / Husbandry', 12),
    make('call-coa-2608a', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-08-09', 'MT CHEM PACIFIC', '9745510', 'Tanker / Chemical', 'Charter', 'Full Agency', 'ASIPONA Coatzacoalcos', 'Posición 6', 'Ácido Sulfúrico', 15000, 'Loading', 12),
    make('call-coa-2608b', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-08-20', 'MV ISTMO CARGO', '9684432', 'General Cargo', 'Husbandry', 'Crew Change', 'ASIPONA Coatzacoalcos', 'Posición 1', 'Carga Proyecto CIIT', 8400, 'Discharging', 12),
    make('call-coa-2609a', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-09-04', 'MV VERACRUZ BULK', '9762291', 'Dry Bulk', 'Charter', 'Full Agency', 'ASIPONA Coatzacoalcos', 'Posición 2A / 3', 'Sorgo / Granel', 30000, 'Discharging', 12),
    make('call-coa-2609b', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-09-15', 'MT PEMEX EAGLE', '9718804', 'Tanker / Chemical', 'Charter', 'Cargo Operations', 'PEMEX TASP', 'Pier 6 East', 'Gasolina Regular', 32000, 'Discharging', 12),
    make('call-coa-2609c', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-09-25', 'MT OLMECA LPG', '9809911', 'Gas Carrier / LPG', 'Husbandry', 'Protective / Husbandry', 'ASIPONA Pajaritos', 'Posición 2P', 'GLP / Propano', 14800, 'Discharging', 12),
    make('call-coa-2610a', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-10-03', 'MV GULF PIONEER', '9765432', 'Dry Bulk', 'Charter', 'Full Agency', 'ASIPONA Coatzacoalcos', 'Posición 7', 'Maíz Amarillo', 35000, 'Discharging', 12),
    make('call-coa-2610b', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-10-10', 'MT NORDIC CHEMIST', '9691234', 'Tanker / Chemical', 'Charter', 'Full Agency', 'PEMEX TASP', 'Pier 3 West', 'Estireno / Químicos', 13600, 'Discharging', 12),
    make('call-coa-2610c', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-10-17', 'MT ETHANE VOYAGER', '9831102', 'Gas Carrier / LPG', 'Charter', 'Cargo Operations', 'ASIPONA Pajaritos', 'TQPM Criogénico', 'Etano Líquido', 21000, 'Discharging', 12),
    make('call-coa-2610d', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-10-22', 'MV BALI TRADER', '9705561', 'General Cargo', 'Husbandry', 'Crew Change', 'ASIPONA Coatzacoalcos', 'Posición 1', 'Acero / Estructura', 11500, 'Discharging', 12),
    make('call-coa-2610e', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-10-29', 'MT MAYA SPIRIT', '9660044', 'Tanker / Chemical', 'Husbandry', 'Bunkering / Stores', 'ASIPONA Coatzacoalcos', 'Posición 5', 'Aceite Vegetal', 9200, 'Discharging', 12),
    make('call-coa-2611a', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-11-06', 'MT GOLFO EXPLORER', '9654321', 'Gas Carrier / LPG', 'Charter', 'Full Agency', 'ASIPONA Pajaritos', 'TQPM / 1P', 'Amoníaco Anhidro', 12500, 'Discharging', 7),
    make('call-coa-2611b', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-11-14', 'MV ATLANTIC VENTURE', '9845120', 'Dry Bulk', 'Charter', 'Full Agency', 'ASIPONA Coatzacoalcos', 'Posición 2A / 3', 'Maíz Amarillo', 30000, 'Discharging', 10),
    make('call-coa-2611c', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-11-21', 'MT CHEMICAL EXPRESS', '9721099', 'Tanker / Chemical', 'Husbandry', 'Protective / Husbandry', 'PEMEX TASP', 'Pier 2 East', 'Paraxileno', 15400, 'Discharging', 9),
    make('call-coa-2611d', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-11-28', 'OSV COATZA MASTER', '9604512', 'Offshore / Tug', 'Husbandry', 'Crew Change', 'Cotemar', 'Base Pajaritos', 'Soporte Offshore', 450, 'Bunkering / Husbandry', 11),
    make('call-coa-2612a', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-12-04', 'MT PAJARITOS GAS', '9815540', 'Gas Carrier / LPG', 'Charter', 'Full Agency', 'ASIPONA Pajaritos', 'TQPM Criogénico', 'Etano Criogénico', 19800, 'Discharging', 4),
    make('call-coa-2612b', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-12-11', 'MV ISTMO HARVEST', '9753201', 'Dry Bulk', 'Charter', 'Cargo Operations', 'ASIPONA Coatzacoalcos', 'Posición 7', 'Trigo / Soya', 31000, 'Discharging', 3),
    make('call-coa-2612c', 'mxcoa', 'Puerto de Coatzacoalcos', '2026-12-18', 'MT VERACRUZ CHEM', '9698702', 'Tanker / Chemical', 'Husbandry', 'Bunkering / Stores', 'PEMEX TASP', 'Pier 4 West', 'Nafta / Refinados', 22000, 'Loading', 2),

    // Representative seeded calls for other key Mexican ports (editable/expandable per port)
    make('call-ver-2603a', 'mxver', 'Puerto de Veracruz', '2026-03-10', 'MV VERACRUZ GRAIN', '9745001', 'Dry Bulk', 'Charter', 'Full Agency', 'Bahía Norte', 'Muelle Granelero', 'Maíz / Trigo', 36000, 'Discharging', 12),
    make('call-ver-2606a', 'mxver', 'Puerto de Veracruz', '2026-06-15', 'MV AUTO LEADER', '9611234', 'Ro-Ro / Cruise', 'Husbandry', 'Crew Change', 'TMA Veracruz', 'Muelle Autos', 'Vehículos', 4200, 'Loading', 12),
    make('call-ver-2610a', 'mxver', 'Puerto de Veracruz', '2026-10-18', 'MT GOLFO REFINED', '9781022', 'Tanker / Chemical', 'Charter', 'Cargo Operations', 'IENOVA Veracruz', 'Muelle Fluidos', 'Diésel / Gasolina', 28000, 'Discharging', 10),
    make('call-man-2604a', 'mxman', 'Puerto de Manzanillo', '2026-04-12', 'MV PACIFIC BOX', '9824511', 'Container', 'Charter', 'Full Agency', 'SSA México', 'Posición 14', 'Contenedores TEU', 42000, 'Discharging', 12),
    make('call-man-2609a', 'mxman', 'Puerto de Manzanillo', '2026-09-20', 'MV COLIMA BULK', '9733109', 'Dry Bulk', 'Husbandry', 'Protective / Husbandry', 'TIMSA', 'Muelle Mineral', 'Concentrado Mineral', 34000, 'Loading', 12),
    make('call-alt-2605a', 'mxalt', 'Puerto de Altamira', '2026-05-11', 'MT TAMAULIPAS CHEM', '9709811', 'Tanker / Chemical', 'Charter', 'Full Agency', 'Odfjell / Vopak Altamira', 'Muelle Fluidos', 'Químicos a Granel', 16500, 'Discharging', 12),
    make('call-alt-2610a', 'mxalt', 'Puerto de Altamira', '2026-10-14', 'MV ALTAMIRA STEEL', '9655400', 'General Cargo', 'Husbandry', 'Crew Change', 'IPM Altamira', 'Posición 2', 'Acero / Carga Proyecto', 14800, 'Discharging', 12),
    make('call-lzc-2607a', 'mxlzc', 'Puerto de Lázaro Cárdenas', '2026-07-19', 'MV MICHOACAN ORE', '9778801', 'Dry Bulk', 'Charter', 'Full Agency', 'ArcelorMittal / LCTPC', 'Muelle Mineral', 'Mineral de Hierro', 65000, 'Discharging', 12),
    make('call-tux-2608a', 'mxtux', 'Puerto de Tuxpan', '2026-08-14', 'MT HUASTECA FUEL', '9794402', 'Tanker / Chemical', 'Charter', 'Cargo Operations', 'Monoboya / Terminal Fluidos', 'Muelle Fluidos', 'Gasolina / Diésel', 35000, 'Discharging', 12),
    make('call-dob-2606a', 'mxdob', 'Puerto de Dos Bocas', '2026-06-22', 'OSV OLMECA SUPPLY', '9681090', 'Offshore / Tug', 'Husbandry', 'Bunkering / Stores', 'ASIPONA Dos Bocas', 'Muelle Offshore', 'Abastecimiento Plataformas', 1800, 'Bunkering / Husbandry', 12),
  ];
}
