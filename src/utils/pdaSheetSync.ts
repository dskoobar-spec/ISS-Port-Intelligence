import { normalizeTariffSheetUrl, parseDelimitedTable } from './tariffSheetSync';
import type { PdaCatalogConfig, PdaHistoryRecord, PdaInput } from '../types/port';

export const DEFAULT_PDA_CATALOG: PdaCatalogConfig = {
  vesselTypes: [
    'Tanker / Chemical',
    'Crude / Aframax',
    'Gas Carrier (LPG/Ethane)',
    'Dry Bulk',
    'General Cargo / Steel',
    'Container',
    'Rail Ferry',
    'Offshore',
  ],
  purposes: [
    'DISCHARGE',
    'LOAD',
    'LOAD & DISCHARGE',
    'BUNKERING',
    'CREW CHANGE',
    'REPAIRS',
    'ANCHORAGE',
  ],
  rubros: [
    {
      key: 'port',
      title: 'Port Charges',
      subtitleEs: 'Derechos de puerto, muellaje, practicaje, remolque, lancha y autoridades',
      subtitleEn: 'Harbour dues, dockage, pilotage, towage, launch & port authorities',
    },
    {
      key: 'crew',
      title: 'Crew Charges',
      subtitleEs: 'Cambio de tripulación (ON/OFF-Signers), traslados, hotel y visas',
      subtitleEn: 'Crew change (ON/OFF-Signers), shore transfers, hotel & immigration',
    },
    {
      key: 'husbandry',
      title: 'Husbandry Charges',
      subtitleEs: 'Inspectores, técnicos, visitas médicas, lancha husbandry y logística',
      subtitleEn: 'Surveyors, technicians, medical attendance, launch & logistics',
    },
    {
      key: 'agency',
      title: 'Agency Charges',
      subtitleEs: 'Honorarios de agenciamiento, estadía adicional, comunicación y gastos',
      subtitleEn: 'Agency fee, extra port stay days, communications & handling',
    },
  ],
};

export function extractDriveFolderId(rawUrlOrId?: string): string | null {
  const trimmed = (rawUrlOrId ?? '').trim();
  if (!trimmed) return null;
  const folderMatch = trimmed.match(
    /drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([a-zA-Z0-9_-]+)/i
  );
  if (folderMatch?.[1]) return folderMatch[1];
  const openMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/i);
  if (openMatch?.[1]) return openMatch[1];
  if (/^[a-zA-Z0-9_-]{18,}$/.test(trimmed)) return trimmed;
  return null;
}

export const PDA_HISTORY_SHEET_HEADERS = [
  'id',
  'monthKey',
  'createdAt',
  'updatedAt',
  'filename',
  'portId',
  'areaId',
  'terminalId',
  'terminalName',
  'principal',
  'invoiceNumber',
  'vesselName',
  'vesselType',
  'purpose',
  'cargoDescription',
  'cargoTons',
  'opsRateMtHr',
  'gt',
  'loaM',
  'dwt',
  'beamM',
  'portChargesUsd',
  'crewChargesUsd',
  'husbandryChargesUsd',
  'agencyChargesUsd',
  'totalUsd',
  'totalMxn',
  'usdToMxn',
  'driveFileUrl',
  'notes',
  'inputJson',
] as const;

export function serializePdaRecordToRow(rec: PdaHistoryRecord): string[] {
  const inp = rec.input;
  return [
    rec.id,
    rec.monthKey,
    rec.createdAt,
    rec.updatedAt,
    rec.filename,
    rec.portId,
    rec.areaId,
    inp.terminalId ?? 'ALL',
    inp.terminalName ?? '',
    inp.principal ?? '',
    inp.invoiceNumber ?? '',
    rec.vesselName,
    rec.vesselType,
    rec.purpose,
    rec.cargoDescription,
    String(rec.cargoTons ?? 0),
    String(inp.opsRateMtHr ?? 150),
    String(inp.gt ?? 0),
    String(inp.loaM ?? 0),
    String(inp.dwt ?? 0),
    String(inp.beamM ?? 0),
    String(rec.portChargesUsd ?? 0),
    String(rec.crewChargesUsd ?? 0),
    String(rec.husbandryChargesUsd ?? 0),
    String(rec.agencyChargesUsd ?? 0),
    String(rec.totalUsd ?? 0),
    String(rec.totalMxn ?? 0),
    String(inp.usdToMxn ?? 17),
    rec.driveFileUrl ?? '',
    rec.notes ?? '',
    JSON.stringify(inp),
  ];
}

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function buildPdaTsvRow(rec: PdaHistoryRecord, includeHeader = false): string {
  const cleanCell = (v: string) => v.replace(/[\t\r\n]+/g, ' ');
  const dataRow = serializePdaRecordToRow(rec).map(cleanCell).join('\t');
  if (!includeHeader) return dataRow;
  return `${PDA_HISTORY_SHEET_HEADERS.join('\t')}\n${dataRow}`;
}

export function buildPdaHistoryCsv(records: PdaHistoryRecord[]): string {
  const headerLine = PDA_HISTORY_SHEET_HEADERS.map(escapeCsvCell).join(',');
  const rows = records.map((r) =>
    serializePdaRecordToRow(r).map(escapeCsvCell).join(',')
  );
  return [headerLine, ...rows].join('\r\n');
}

function normalizeColKey(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function numVal(v: unknown, fallback = 0): number {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  const cleaned = String(v ?? '')
    .replace(/[^0-9.-]/g, '')
    .trim();
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function strVal(rec: Record<string, unknown>, keys: string[], fallback = ''): string {
  for (const k of keys) {
    const v = rec[k];
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      return String(v).trim();
    }
  }
  return fallback;
}

function mapRawRecordToPdaHistory(
  rawRec: Record<string, unknown>,
  idx: number
): PdaHistoryRecord | null {
  const normalized: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(rawRec)) {
    normalized[normalizeColKey(k)] = v;
  }

  const vesselName = strVal(normalized, ['vesselname', 'vessel_name', 'vessel', 'buque']);
  const filename = strVal(normalized, ['filename', 'archivo', 'referencia', 'file']);
  if (!vesselName && !filename) return null;

  const nowIso = new Date().toISOString();
  const createdAt = strVal(normalized, ['createdat', 'created_at', 'fecha'], nowIso);
  const updatedAt = strVal(normalized, ['updatedat', 'updated_at', 'actualizado'], createdAt);
  const monthKey = strVal(
    normalized,
    ['monthkey', 'month_key', 'mes'],
    createdAt.slice(0, 7) || nowIso.slice(0, 7)
  );
  const portId = strVal(normalized, ['portid', 'port_id', 'puerto'], 'mxcoa');
  const areaId = strVal(normalized, ['areaid', 'area_id', 'recinto'], 'area-asipona-coa');
  const vesselType = strVal(normalized, ['vesseltype', 'vessel_type', 'tipo_embarcacion'], 'Tanker / Chemical');
  const purpose = strVal(normalized, ['purpose', 'proposito'], 'DISCHARGE');
  const cargoDescription = strVal(normalized, ['cargodescription', 'cargo_description', 'cargo', 'producto'], 'CARGO');
  const cargoTons = numVal(normalized.cargotons ?? normalized.cargo_tons ?? normalized.quantity, 7000);
  const totalUsd = numVal(normalized.totalusd ?? normalized.total_usd ?? normalized.grandtotal, 0);
  const totalMxn = numVal(normalized.totalmxn ?? normalized.total_mxn, totalUsd * 17);

  let parsedInput: PdaInput | null = null;
  const rawInputJson = normalized.inputjson ?? normalized.input_json ?? normalized.input;
  if (rawInputJson && typeof rawInputJson === 'object') {
    parsedInput = rawInputJson as PdaInput;
  } else if (typeof rawInputJson === 'string' && rawInputJson.trim().startsWith('{')) {
    try {
      parsedInput = JSON.parse(rawInputJson) as PdaInput;
    } catch {
      parsedInput = null;
    }
  }

  const gt = numVal(normalized.gt ?? normalized.grt, 21296);
  const loaM = numVal(normalized.loam ?? normalized.loa_m ?? normalized.loa, 174);
  const usdToMxn = numVal(normalized.usdtomxn ?? normalized.usd_to_mxn ?? normalized.roe, 17);
  const opsRateMtHr = numVal(normalized.opsratemthr ?? normalized.ops_rate, 150);

  const terminalId = strVal(normalized, ['terminalid', 'terminal_id'], 'ALL');
  const terminalName = strVal(normalized, ['terminalname', 'terminal_name', 'terminal']) || undefined;

  const fallbackInput: PdaInput = {
    portId,
    areaId,
    terminalId,
    terminalName,
    principal: strVal(normalized, ['principal'], 'TO BE ADVISED'),
    invoiceNumber: strVal(normalized, ['invoicenumber', 'invoice_number', 'invoice'], ''),
    vesselName: vesselName || 'TBN',
    vesselType,
    purpose,
    cargoDescription,
    cargoTons,
    opsRateMtHr,
    dwt: numVal(normalized.dwt, 32292),
    gt,
    loaM,
    beamM: numVal(normalized.beamm ?? normalized.beam_m ?? normalized.beam, 27),
    daysAlongside: Math.max(0.5, Math.round(((cargoTons / Math.max(1, opsRateMtHr)) / 24) * 100) / 100),
    tugHours: numVal(normalized.tughours ?? normalized.tug_hours, 1.25),
    usdToMxn,
  };

  const finalInput: PdaInput = parsedInput
    ? {
        ...fallbackInput,
        ...parsedInput,
        portId: parsedInput.portId || portId,
        areaId: parsedInput.areaId || areaId,
        terminalId: parsedInput.terminalId || terminalId,
        terminalName: parsedInput.terminalName || terminalName,
        vesselName: parsedInput.vesselName || vesselName || 'TBN',
      }
    : fallbackInput;

  const id = strVal(
    normalized,
    ['id'],
    `pda-sheet-${portId}-${idx + 1}-${Date.now().toString(36)}`
  );

  return {
    id,
    monthKey,
    createdAt,
    updatedAt,
    filename: filename || `PDA-${portId.toUpperCase()}-${vesselName || 'Vessel'}.pdf`,
    portId,
    areaId,
    vesselName: vesselName || finalInput.vesselName,
    vesselType: finalInput.vesselType ?? vesselType,
    purpose: finalInput.purpose ?? purpose,
    cargoDescription: finalInput.cargoDescription ?? cargoDescription,
    cargoTons: finalInput.cargoTons ?? cargoTons,
    portChargesUsd: numVal(normalized.portchargesusd ?? normalized.port_charges_usd, 0),
    crewChargesUsd: numVal(normalized.crewchargesusd ?? normalized.crew_charges_usd, 0),
    husbandryChargesUsd: numVal(normalized.husbandrychargesusd ?? normalized.husbandry_charges_usd, 0),
    agencyChargesUsd: numVal(normalized.agencychargesusd ?? normalized.agency_charges_usd, 0),
    totalUsd,
    totalMxn,
    driveFileUrl: strVal(normalized, ['drivefileurl', 'drive_file_url', 'driveurl', 'pdfurl']) || undefined,
    sheetSyncedAt: nowIso,
    input: finalInput,
    notes: strVal(normalized, ['notes', 'notas']) || undefined,
  };
}

/**
 * Parses a 2D array returned directly by Google Sheets API v4 (values[][])
 * into normalized PdaHistoryRecord objects.
 */
export function parsePdaHistoryFrom2DValues(values: unknown[][]): {
  records: PdaHistoryRecord[];
  skippedRows: number;
} {
  if (!Array.isArray(values) || values.length < 2) {
    return { records: [], skippedRows: 0 };
  }
  const headers = values[0].map((h) => normalizeColKey(String(h ?? '')));
  const records: PdaHistoryRecord[] = [];
  let skippedRows = 0;

  for (let r = 1; r < values.length; r++) {
    const cells = values[r] ?? [];
    const rec: Record<string, unknown> = {};
    let hasValue = false;
    headers.forEach((h, idx) => {
      if (h) {
        const val = cells[idx] ?? '';
        if (String(val).trim() !== '') hasValue = true;
        rec[h] = val;
      }
    });
    if (!hasValue) continue;
    const mapped = mapRawRecordToPdaHistory(rec, r - 1);
    if (mapped) records.push(mapped);
    else skippedRows++;
  }

  return { records, skippedRows };
}

function normalizeLookupText(raw?: string): string {
  return (raw ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export type LatestPdaMatchTier =
  | 'port_vessel_product'
  | 'global_vessel_product'
  | 'port_vessel_partial'
  | 'global_vessel_partial';

export interface LatestPdaMatchResult {
  record: PdaHistoryRecord;
  tier: LatestPdaMatchTier;
}

/**
 * Finds the most recently updated PDA in history matching Vessel Type + Product (Cargo).
 * Prioritizes:
 *   1. Same port + exact vesselType + exact cargoDescription
 *   2. Any port + exact vesselType + exact cargoDescription
 *   3. Same port + exact vesselType + partial cargoDescription containment
 *   4. Any port + exact vesselType + partial cargoDescription containment
 */
export function findLatestPdaByVesselAndProduct(
  history: PdaHistoryRecord[],
  criteria: {
    portId?: string;
    vesselType: string;
    cargoDescription: string;
    excludeRecordId?: string | null;
  }
): LatestPdaMatchResult | null {
  const targetVessel = normalizeLookupText(criteria.vesselType);
  const targetCargo = normalizeLookupText(criteria.cargoDescription);
  if (!targetVessel || !targetCargo || targetCargo.length < 2) return null;

  const sorted = [...history]
    .filter((rec) => !criteria.excludeRecordId || rec.id !== criteria.excludeRecordId)
    .sort((a, b) =>
      (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt)
    );

  let best: { record: PdaHistoryRecord; score: number; tier: LatestPdaMatchTier } | null = null;

  for (const rec of sorted) {
    const recVessel = normalizeLookupText(rec.vesselType || rec.input?.vesselType);
    if (!recVessel || recVessel !== targetVessel) continue;

    const recCargo = normalizeLookupText(rec.cargoDescription || rec.input?.cargoDescription);
    if (!recCargo) continue;

    const samePort = Boolean(criteria.portId && rec.portId === criteria.portId);
    const exactCargo = recCargo === targetCargo;
    const partialCargo =
      !exactCargo &&
      targetCargo.length >= 3 &&
      (recCargo.includes(targetCargo) || targetCargo.includes(recCargo));

    if (!exactCargo && !partialCargo) continue;

    let score = 0;
    let tier: LatestPdaMatchTier = 'global_vessel_partial';
    if (samePort && exactCargo) {
      score = 100;
      tier = 'port_vessel_product';
    } else if (!samePort && exactCargo) {
      score = 80;
      tier = 'global_vessel_product';
    } else if (samePort && partialCargo) {
      score = 65;
      tier = 'port_vessel_partial';
    } else {
      score = 50;
      tier = 'global_vessel_partial';
    }

    if (!best || score > best.score) {
      best = { record: rec, score, tier };
      if (score === 100) break; // Already sorted newest first; cannot beat 100
    }
  }

  return best ? { record: best.record, tier: best.tier } : null;
}

/**
 * Lists deduplicated latest PDA records grouped by (vesselType, cargoDescription)
 * so the operator can see and load any saved Vessel Type + Product profile in 1 click.
 */
export function listUniqueVesselProductProfiles(
  history: PdaHistoryRecord[],
  portId?: string
): PdaHistoryRecord[] {
  const sorted = [...history].sort((a, b) => {
    const aSame = portId && a.portId === portId ? 1 : 0;
    const bSame = portId && b.portId === portId ? 1 : 0;
    if (aSame !== bSame) return bSame - aSame;
    return (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt);
  });

  const seen = new Set<string>();
  const profiles: PdaHistoryRecord[] = [];
  for (const rec of sorted) {
    const key = `${normalizeLookupText(rec.vesselType)}||${normalizeLookupText(
      rec.cargoDescription
    )}`;
    if (!key || key === '||' || seen.has(key)) continue;
    seen.add(key);
    profiles.push(rec);
  }
  return profiles;
}

export function parsePdaHistoryFromCsvOrJson(rawText: string): {
  records: PdaHistoryRecord[];
  skippedRows: number;
} {
  const trimmed = rawText.replace(/^\uFEFF/, '').trim();
  if (!trimmed) {
    throw new Error('No se recibieron datos de la hoja de PDAs.');
  }
  if (trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html')) {
    throw new Error(
      'Google Sheet devolvió una página HTML en lugar de CSV/JSON. Verifica que el acceso sea "Cualquier persona con el enlace (Lector)" o inicia sesión con Google.'
    );
  }

  let rawObjects: Record<string, unknown>[] = [];
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    const parsed = JSON.parse(trimmed) as unknown;
    const arr = Array.isArray(parsed)
      ? parsed
      : typeof parsed === 'object' && parsed !== null
      ? (parsed as Record<string, unknown>).records ??
        (parsed as Record<string, unknown>).pdas ??
        (parsed as Record<string, unknown>).data ??
        (parsed as Record<string, unknown>).rows
      : null;
    if (!Array.isArray(arr)) {
      throw new Error('La respuesta JSON no contiene un arreglo records[].');
    }
    rawObjects = arr.filter(
      (item): item is Record<string, unknown> => typeof item === 'object' && item !== null
    );
  } else {
    const table = parseDelimitedTable(trimmed);
    if (table.length < 2) {
      throw new Error('El CSV/TSV de PDAs debe incluir fila de encabezados y al menos una PDA.');
    }
    const headers = table[0].map((h) => normalizeColKey(h));
    for (let r = 1; r < table.length; r++) {
      const cells = table[r];
      const rec: Record<string, unknown> = {};
      headers.forEach((h, idx) => {
        if (h) rec[h] = cells[idx] ?? '';
      });
      rawObjects.push(rec);
    }
  }

  const records: PdaHistoryRecord[] = [];
  let skippedRows = 0;

  rawObjects.forEach((raw, idx) => {
    const mapped = mapRawRecordToPdaHistory(raw, idx);
    if (mapped) records.push(mapped);
    else skippedRows++;
  });

  return { records, skippedRows };
}

export async function pushPdaRecordToAppsScript(params: {
  sheetOrScriptUrl: string;
  record: PdaHistoryRecord;
  driveFolderUrl?: string;
  pdfBase64?: string;
}): Promise<{
  ok: boolean;
  mode: 'apps_script' | 'manual_sheet';
  driveFileUrl?: string;
  message?: string;
}> {
  const normalized = normalizeTariffSheetUrl(params.sheetOrScriptUrl);
  if (!normalized || normalized.mode !== 'apps_script') {
    return {
      ok: false,
      mode: 'manual_sheet',
    };
  }

  const folderId = extractDriveFolderId(params.driveFolderUrl);
  const payload = {
    action: 'upsert_pda',
    headers: PDA_HISTORY_SHEET_HEADERS,
    record: {
      ...params.record,
      inputJson: JSON.stringify(params.record.input),
      principal: params.record.input.principal ?? '',
      invoiceNumber: params.record.input.invoiceNumber ?? '',
      gt: params.record.input.gt,
      loaM: params.record.input.loaM,
      dwt: params.record.input.dwt ?? 0,
      beamM: params.record.input.beamM ?? 0,
      usdToMxn: params.record.input.usdToMxn,
    },
    driveFolderId: folderId ?? '',
    pdfBase64: params.pdfBase64 ?? '',
  };

  const res = await fetch(normalized.fetchUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
    redirect: 'follow',
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const text = await res.text();
  try {
    const json = JSON.parse(text) as {
      ok?: boolean;
      driveFileUrl?: string;
      error?: string;
    };
    if (json.ok === false) {
      throw new Error(json.error || 'Apps Script error');
    }
    return {
      ok: true,
      mode: 'apps_script',
      driveFileUrl: json.driveFileUrl,
    };
  } catch (err) {
    if (err instanceof SyntaxError) {
      return {
        ok: true,
        mode: 'apps_script',
      };
    }
    throw err;
  }
}

export function generatePdaAppsScriptCode(defaultDriveFolderUrlOrId?: string): string {
  const folderId =
    extractDriveFolderId(defaultDriveFolderUrlOrId) || '1JizUaDQiSSoqaxc7X9_9oPByvTGQLAgO';

  return `// ============================================================================
// ISS Port Intelligence Hub · Google Apps Script (Guardar PDAs en Sheet + PDF en Drive)
// Pega este código en Extensiones -> Apps Script de tu Google Sheet de PDAs
// y publícalo como "Aplicación web" (Ejecutar como: Yo | Acceso: Cualquier usuario).
// ============================================================================

const PDA_SHEET_NAME = 'PDAs_Historial';
const DEFAULT_DRIVE_FOLDER_ID = '${folderId}';
const HEADERS = [
  'id', 'monthKey', 'createdAt', 'updatedAt', 'filename', 'portId', 'areaId',
  'principal', 'invoiceNumber', 'vesselName', 'vesselType', 'purpose',
  'cargoDescription', 'cargoTons', 'gt', 'loaM', 'dwt', 'beamM',
  'portChargesUsd', 'crewChargesUsd', 'husbandryChargesUsd', 'agencyChargesUsd',
  'totalUsd', 'totalMxn', 'usdToMxn', 'driveFileUrl', 'notes', 'inputJson'
];

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(PDA_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(PDA_SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

function doGet() {
  const sheet = getOrCreateSheet_();
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) {
    return ContentService.createTextOutput(JSON.stringify({ ok: true, records: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  const headers = data[0];
  const records = [];
  for (let r = 1; r < data.length; r++) {
    const obj = {};
    headers.forEach((h, c) => { obj[h] = data[r][c]; });
    if (obj.vesselName || obj.filename) records.push(obj);
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: true, records }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const rec = body.record || {};
    const folderId = body.driveFolderId || DEFAULT_DRIVE_FOLDER_ID;
    let driveFileUrl = rec.driveFileUrl || '';

    // 1. Guardar PDF en carpeta de Google Drive si viene pdfBase64
    if (body.pdfBase64 && folderId) {
      const folder = DriveApp.getFolderById(folderId);
      const pdfBytes = Utilities.base64Decode(body.pdfBase64);
      const fname = rec.filename || ('PDA_' + Date.now() + '.pdf');
      const existingFiles = folder.getFilesByName(fname);
      while (existingFiles.hasNext()) {
        existingFiles.next().setTrashed(true);
      }
      const file = folder.createFile(Utilities.newBlob(pdfBytes, 'application/pdf', fname));
      driveFileUrl = file.getUrl();
    }

    // 2. Insertar o actualizar PDA por ID en el Google Sheet
    const sheet = getOrCreateSheet_();
    const rowValues = HEADERS.map((key) => {
      if (key === 'driveFileUrl') return driveFileUrl;
      return rec[key] !== undefined && rec[key] !== null ? rec[key] : '';
    });

    const values = sheet.getDataRange().getValues();
    let targetRow = -1;
    for (let i = 1; i < values.length; i++) {
      if (String(values[i][0]) === String(rec.id)) {
        targetRow = i + 1;
        break;
      }
    }
    if (targetRow > 0) {
      sheet.getRange(targetRow, 1, 1, HEADERS.length).setValues([rowValues]);
    } else {
      sheet.appendRow(rowValues);
    }

    return ContentService.createTextOutput(JSON.stringify({
      ok: true,
      id: rec.id,
      driveFileUrl
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      ok: false,
      error: String(err)
    })).setMimeType(ContentService.MimeType.JSON);
  }
}`;
}
