import * as XLSX from 'xlsx';
import type {
  BerthStandardColumnDef,
  CargoEquipmentRow,
  CargoFacilityRow,
  CommodityRateRow,
  DataSourceRow,
  HubState,
  PortBerthStandardStore,
} from '../types/port';
import {
  BERTH_STANDARD_FIELDS,
  CARGO_EQUIPMENT_COLUMNS,
  CARGO_FACILITY_COLUMNS,
  COMMODITY_RATE_COLUMNS,
  DATA_SOURCE_COLUMNS,
  STANDARD_SHEET_META,
  type StandardSheetKey,
} from './berthStandardCatalog';
import {
  createEmptyBerthStandardStore,
  getEffectiveRelationalSheetsForPort,
  makeBerthKey,
  resolveAllBerthsForPort,
  type ResolvedBerthProfile,
} from './berthStandardEngine';

export type ExcelExportScope = 'port' | 'all_ports' | 'template';

export interface BerthStandardExportOptions {
  scope: ExcelExportScope;
  portId?: string;
}

export interface BerthStandardImportPreview {
  detectedSheets: StandardSheetKey[];
  berthFieldUpdates: Record<string, Record<string, string>>; // berthKey -> fieldKey -> value
  berthUpdateCount: number;
  fieldUpdateCount: number;
  equipmentByPort: Record<string, CargoEquipmentRow[]>;
  ratesByPort: Record<string, CommodityRateRow[]>;
  facilitiesByPort: Record<string, CargoFacilityRow[]>;
  sourcesByPort: Record<string, DataSourceRow[]>;
  counts: {
    equipment: number;
    rates: number;
    facilities: number;
    sources: number;
  };
  warnings: string[];
}

function normalizeHeader(str: string): string {
  return str
    .toLowerCase()
    .replace(/\u00a0/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function buildFieldLookupMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (const def of BERTH_STANDARD_FIELDS) {
    // Disambiguate fields with identical names but different units (Minimum approach UKC m vs %, Minimum alongside UKC m vs %)
    const withUnit = normalizeHeader(`${def.section} ${def.field} ${def.unitOrType}`);
    const fieldUnit = normalizeHeader(`${def.field} ${def.unitOrType}`);
    const sectionField = normalizeHeader(`${def.section} ${def.field}`);
    const fieldOnly = normalizeHeader(def.field);

    map.set(withUnit, def.key);
    map.set(fieldUnit, def.key);
    if (!map.has(sectionField)) map.set(sectionField, def.key);
    if (!map.has(fieldOnly)) map.set(fieldOnly, def.key);
  }
  return map;
}

const FIELD_LOOKUP_MAP = buildFieldLookupMap();

function matchBerthStandardFieldKey(
  sectionRaw: string,
  fieldRaw: string,
  unitRaw: string
): string | null {
  const candidates = [
    normalizeHeader(`${sectionRaw} ${fieldRaw} ${unitRaw}`),
    normalizeHeader(`${fieldRaw} ${unitRaw}`),
    normalizeHeader(`${sectionRaw} ${fieldRaw}`),
    normalizeHeader(fieldRaw),
  ];
  for (const c of candidates) {
    if (!c) continue;
    const hit = FIELD_LOOKUP_MAP.get(c);
    if (hit) return hit;
  }
  return null;
}

function makeSheet1Aoa(
  profiles: ResolvedBerthProfile[],
  isTemplate: boolean
): (string | number)[][] {
  const headers: string[] = ['Section', 'Field', 'Unit / type', 'Collection priority'];
  if (isTemplate) {
    headers.push('Berth 1 Value', 'Berth 2 Value');
  } else {
    for (const p of profiles) {
      const berthIdVal = p.valueByKey.id_berth_id || p.berthId;
      headers.push(`${p.portName} | ${p.terminalName} | ${p.berthName} [${berthIdVal}]`);
    }
  }

  const rows: (string | number)[][] = [headers];
  for (const def of BERTH_STANDARD_FIELDS) {
    const row: (string | number)[] = [def.section, def.field, def.unitOrType, def.priority];
    if (isTemplate) {
      row.push('', '');
    } else {
      for (const p of profiles) {
        row.push(p.valueByKey[def.key] ?? '');
      }
    }
    rows.push(row);
  }
  return rows;
}

function makeRelationalAoa(
  sheetKey: Exclude<StandardSheetKey, 'profile'>,
  columns: BerthStandardColumnDef[],
  rowsData: { portName: string; values: Record<string, string> }[],
  includePortColumn: boolean
): string[][] {
  const meta = STANDARD_SHEET_META[sheetKey];
  const headerRow = includePortColumn
    ? ['Port', ...columns.map((c) => c.header)]
    : columns.map((c) => c.header);

  const aoa: string[][] = [
    [meta.title],
    [meta.note],
    headerRow,
  ];

  for (const item of rowsData) {
    const rowValues = columns.map((c) => item.values[c.key] ?? '');
    aoa.push(includePortColumn ? [item.portName, ...rowValues] : rowValues);
  }
  return aoa;
}

/**
 * Builds a complete, standards-compliant 5-sheet Excel Workbook (.xlsx) via SheetJS.
 */
export function buildBerthStandardWorkbook(
  hubState: HubState,
  options: BerthStandardExportOptions
): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();
  const isTemplate = options.scope === 'template';
  const includePortCol = options.scope === 'all_ports';

  const targetPorts =
    options.scope === 'all_ports'
      ? hubState.ports
      : options.scope === 'port' && options.portId
      ? hubState.ports.filter((p) => p.id === options.portId)
      : [];

  const allProfiles: ResolvedBerthProfile[] = [];
  const allEquipment: { portName: string; values: Record<string, string> }[] = [];
  const allRates: { portName: string; values: Record<string, string> }[] = [];
  const allFacilities: { portName: string; values: Record<string, string> }[] = [];
  const allSources: { portName: string; values: Record<string, string> }[] = [];

  if (!isTemplate) {
    for (const port of targetPorts) {
      const profiles = resolveAllBerthsForPort(hubState, port.id);
      allProfiles.push(...profiles);

      const sheets = getEffectiveRelationalSheetsForPort(hubState, port.id);
      for (const r of sheets.equipment) allEquipment.push({ portName: port.name, values: r.values });
      for (const r of sheets.rates) allRates.push({ portName: port.name, values: r.values });
      for (const r of sheets.facilities) allFacilities.push({ portName: port.name, values: r.values });
      for (const r of sheets.sources) allSources.push({ portName: port.name, values: r.values });
    }
  }

  // Sheet 1: Berth Master Profile
  const ws1 = XLSX.utils.aoa_to_sheet(makeSheet1Aoa(allProfiles, isTemplate));
  ws1['!cols'] = [
    { wch: 18 },
    { wch: 38 },
    { wch: 18 },
    { wch: 18 },
    ...Array(Math.max(allProfiles.length, 2)).fill({ wch: 34 }),
  ];
  XLSX.utils.book_append_sheet(wb, ws1, STANDARD_SHEET_META.profile.excelName);

  // Sheet 2: Cargo equipment inventory
  const ws2 = XLSX.utils.aoa_to_sheet(
    makeRelationalAoa('equipment', CARGO_EQUIPMENT_COLUMNS, allEquipment, includePortCol)
  );
  ws2['!cols'] = (includePortCol ? [{ wch: 18 }] : []).concat(
    CARGO_EQUIPMENT_COLUMNS.map((c) => ({ wch: Math.max(16, Math.min(34, c.header.length + 4)) }))
  );
  XLSX.utils.book_append_sheet(wb, ws2, STANDARD_SHEET_META.equipment.excelName);

  // Sheet 3: Rates
  const ws3 = XLSX.utils.aoa_to_sheet(
    makeRelationalAoa('rates', COMMODITY_RATE_COLUMNS, allRates, includePortCol)
  );
  ws3['!cols'] = (includePortCol ? [{ wch: 18 }] : []).concat(
    COMMODITY_RATE_COLUMNS.map((c) => ({ wch: Math.max(16, Math.min(34, c.header.length + 4)) }))
  );
  XLSX.utils.book_append_sheet(wb, ws3, STANDARD_SHEET_META.rates.excelName);

  // Sheet 4: Cargo acceptance & facilities
  const ws4 = XLSX.utils.aoa_to_sheet(
    makeRelationalAoa('facilities', CARGO_FACILITY_COLUMNS, allFacilities, includePortCol)
  );
  ws4['!cols'] = (includePortCol ? [{ wch: 18 }] : []).concat(
    CARGO_FACILITY_COLUMNS.map((c) => ({ wch: Math.max(16, Math.min(34, c.header.length + 4)) }))
  );
  XLSX.utils.book_append_sheet(wb, ws4, STANDARD_SHEET_META.facilities.excelName);

  // Sheet 5: Sources and verification
  const ws5 = XLSX.utils.aoa_to_sheet(
    makeRelationalAoa('sources', DATA_SOURCE_COLUMNS, allSources, includePortCol)
  );
  ws5['!cols'] = (includePortCol ? [{ wch: 18 }] : []).concat(
    DATA_SOURCE_COLUMNS.map((c) => ({ wch: Math.max(18, Math.min(38, c.header.length + 6)) }))
  );
  XLSX.utils.book_append_sheet(wb, ws5, STANDARD_SHEET_META.sources.excelName);

  return wb;
}

export function downloadBerthStandardWorkbook(
  hubState: HubState,
  options: BerthStandardExportOptions
): string {
  const wb = buildBerthStandardWorkbook(hubState, options);
  const dateStamp = new Date().toISOString().slice(0, 10);
  let filename = `Port_Berth_Standard_5Sheets_${dateStamp}.xlsx`;
  if (options.scope === 'port' && options.portId) {
    const port = hubState.ports.find((p) => p.id === options.portId);
    const slug = (port?.unLocode || options.portId).toUpperCase();
    filename = `${slug}_Berth_Master_5Sheets_${dateStamp}.xlsx`;
  } else if (options.scope === 'all_ports') {
    filename = `Mexico_22_Ports_Berth_Master_5Sheets_${dateStamp}.xlsx`;
  } else if (options.scope === 'template') {
    filename = `Blank_Template_Berth_Master_5Sheets_${dateStamp}.xlsx`;
  }

  const arrayBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([arrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}

// ============================================================================
// IMPORT / PARSING ENGINE (.xlsx Upload, Excel/Sheets TSV Paste, CSV URL)
// ============================================================================

function findBerthKeyForColumnHeader(
  colHeader: string,
  hubState: HubState,
  fallbackPortId: string,
  fallbackBerthKey?: string
): string | null {
  const bracketMatch = colHeader.match(/\[([^\]]+)\]\s*$/);
  const candidateBerthId = bracketMatch ? bracketMatch[1].trim().toLowerCase() : '';
  const normCol = normalizeHeader(colHeader);

  // Search across all ports/terminals/berths for exact Berth ID match or Port|Terminal|Berth match
  for (const port of hubState.ports) {
    const profiles = resolveAllBerthsForPort(hubState, port.id);
    for (const p of profiles) {
      const stdId = (p.valueByKey.id_berth_id || '').toLowerCase();
      if (candidateBerthId && (stdId === candidateBerthId || p.berthId.toLowerCase() === candidateBerthId)) {
        return p.berthKey;
      }
      const composite = normalizeHeader(`${p.portName} ${p.terminalName} ${p.berthName}`);
      if (normCol && composite && (normCol.includes(composite) || composite === normCol)) {
        return p.berthKey;
      }
    }
  }

  // Fallback: match berth name within fallbackPortId
  const fallbackProfiles = resolveAllBerthsForPort(hubState, fallbackPortId);
  for (const p of fallbackProfiles) {
    if (normCol && normCol.includes(normalizeHeader(p.berthName))) {
      return p.berthKey;
    }
  }

  return fallbackBerthKey ?? fallbackProfiles[0]?.berthKey ?? null;
}

function resolvePortIdFromRowValues(
  portHint: string,
  terminalHint: string,
  hubState: HubState,
  fallbackPortId: string
): string {
  const cleanPort = normalizeHeader(portHint);
  if (cleanPort) {
    const byPort = hubState.ports.find(
      (p) =>
        normalizeHeader(p.name) === cleanPort ||
        normalizeHeader(p.unLocode) === cleanPort ||
        normalizeHeader(p.id) === cleanPort
    );
    if (byPort) return byPort.id;
  }
  const cleanTerm = normalizeHeader(terminalHint);
  if (cleanTerm) {
    const byTerm = hubState.terminals.find(
      (t) =>
        normalizeHeader(t.name) === cleanTerm ||
        normalizeHeader(t.nameEn || '') === cleanTerm ||
        normalizeHeader(t.id) === cleanTerm
    );
    if (byTerm) return byTerm.portId;
  }
  return fallbackPortId;
}

function detectSheetTypeFromNameOrRows(
  sheetName: string,
  aoa: string[][]
): StandardSheetKey | null {
  const n = normalizeHeader(sheetName);
  if (n.includes('berth master') || n.includes('profile') || n.includes('perfil')) return 'profile';
  if (n.includes('equipment') || n.includes('equipo')) return 'equipment';
  if (n.includes('rate') || n.includes('productivity') || n.includes('rendimiento')) return 'rates';
  if (n.includes('acceptance') || n.includes('facilit') || n.includes('instalacion')) return 'facilities';
  if (n.includes('source') || n.includes('verification') || n.includes('fuente')) return 'sources';

  // Fallback by scanning first 5 rows for signature headers
  const sample = aoa
    .slice(0, 5)
    .map((r) => r.map((c) => normalizeHeader(String(c ?? ''))).join(' '))
    .join(' ');
  if (sample.includes('collection priority') || (sample.includes('section') && sample.includes('field'))) {
    return 'profile';
  }
  if (sample.includes('equipment id') || sample.includes('swl t')) return 'equipment';
  if (sample.includes('rate record id') || sample.includes('achieved rate')) return 'rates';
  if (sample.includes('facility id') || sample.includes('imsbc')) return 'facilities';
  if (sample.includes('source organisation') || sample.includes('last verified date')) return 'sources';
  return null;
}

function parseSheet1Aoa(
  aoa: string[][],
  hubState: HubState,
  fallbackPortId: string,
  fallbackBerthKey?: string
): {
  berthFieldUpdates: Record<string, Record<string, string>>;
  warnings: string[];
} {
  const berthFieldUpdates: Record<string, Record<string, string>> = {};
  const warnings: string[] = [];

  // Find header row containing 'Field'
  let headerRowIdx = -1;
  for (let i = 0; i < Math.min(aoa.length, 6); i++) {
    const rowNorm = aoa[i].map((c) => normalizeHeader(String(c ?? '')));
    if (rowNorm.includes('field')) {
      headerRowIdx = i;
      break;
    }
  }

  // Case A: Standard structured Sheet 1 (Section | Field | Unit / type | Collection priority | Value Cols...)
  if (headerRowIdx >= 0) {
    const headers = aoa[headerRowIdx].map((c) => String(c ?? '').trim());
    const normHeaders = headers.map(normalizeHeader);
    const secIdx = normHeaders.findIndex((h) => h === 'section');
    const fieldIdx = normHeaders.findIndex((h) => h === 'field');
    const unitIdx = normHeaders.findIndex((h) => h.includes('unit'));
    const prioIdx = normHeaders.findIndex((h) => h.includes('priority'));

    const metaCols = new Set([secIdx, fieldIdx, unitIdx, prioIdx].filter((x) => x >= 0));
    const valueCols: { colIdx: number; berthKey: string }[] = [];

    for (let c = 0; c < headers.length; c++) {
      if (metaCols.has(c)) continue;
      const colLabel = headers[c];
      if (!colLabel) continue;
      const resolvedKey = findBerthKeyForColumnHeader(
        colLabel,
        hubState,
        fallbackPortId,
        fallbackBerthKey
      );
      if (resolvedKey) {
        valueCols.push({ colIdx: c, berthKey: resolvedKey });
      }
    }

    // If user pasted 4 metadata cols + 1 unnamed value column, map to fallbackBerthKey
    if (valueCols.length === 0 && fallbackBerthKey) {
      const firstDataRow = aoa[headerRowIdx + 1] ?? [];
      const maxCols = Math.max(headers.length, firstDataRow.length);
      for (let c = 0; c < maxCols; c++) {
        if (!metaCols.has(c)) {
          valueCols.push({ colIdx: c, berthKey: fallbackBerthKey });
          break;
        }
      }
    }

    for (let r = headerRowIdx + 1; r < aoa.length; r++) {
      const row = aoa[r];
      if (!row || row.every((cell) => !String(cell ?? '').trim())) continue;
      const secVal = secIdx >= 0 ? String(row[secIdx] ?? '').trim() : '';
      const fieldVal = fieldIdx >= 0 ? String(row[fieldIdx] ?? '').trim() : '';
      const unitVal = unitIdx >= 0 ? String(row[unitIdx] ?? '').trim() : '';
      if (!fieldVal) continue;

      const fieldKey = matchBerthStandardFieldKey(secVal, fieldVal, unitVal);
      if (!fieldKey) {
        warnings.push(`Campo no reconocido en Perfil Maestro: "${fieldVal}"`);
        continue;
      }

      for (const vc of valueCols) {
        const val = String(row[vc.colIdx] ?? '').trim();
        if (!val) continue;
        if (!berthFieldUpdates[vc.berthKey]) berthFieldUpdates[vc.berthKey] = {};
        berthFieldUpdates[vc.berthKey][fieldKey] = val;
      }
    }
    return { berthFieldUpdates, warnings };
  }

  // Case B: Simple 2-column paste ("Field\tValue") for active berth
  if (fallbackBerthKey) {
    for (const row of aoa) {
      if (!row || row.length < 2) continue;
      const first = String(row[0] ?? '').trim();
      const second = String(row[1] ?? '').trim();
      if (!first || !second) continue;
      const fieldKey = matchBerthStandardFieldKey('', first, '');
      if (fieldKey) {
        if (!berthFieldUpdates[fallbackBerthKey]) berthFieldUpdates[fallbackBerthKey] = {};
        berthFieldUpdates[fallbackBerthKey][fieldKey] = second;
      }
    }
  } else {
    warnings.push('No se encontró cabecera "Field" ni muelle destino para la Hoja 1.');
  }

  return { berthFieldUpdates, warnings };
}

function parseRelationalSheetAoa(
  aoa: string[][],
  columns: BerthStandardColumnDef[],
  hubState: HubState,
  fallbackPortId: string
): {
  rows: { portId: string; values: Record<string, string> }[];
  warnings: string[];
} {
  const warnings: string[] = [];
  const colLookup = new Map<string, string>();
  for (const col of columns) {
    colLookup.set(normalizeHeader(col.header), col.key);
  }

  // Locate header row (first row with >= 2 matching known column headers)
  let headerIdx = -1;
  let colIndexMap: { colIdx: number; key: string }[] = [];
  let portColIdx = -1;

  for (let i = 0; i < Math.min(aoa.length, 8); i++) {
    const row = aoa[i] ?? [];
    const matches: { colIdx: number; key: string }[] = [];
    let foundPortIdx = -1;

    for (let c = 0; c < row.length; c++) {
      const h = normalizeHeader(String(row[c] ?? ''));
      if (!h) continue;
      if (h === 'port' || h === 'port name' || h === 'puerto') {
        foundPortIdx = c;
        continue;
      }
      const key = colLookup.get(h);
      if (key) matches.push({ colIdx: c, key });
    }

    if (matches.length >= 2) {
      headerIdx = i;
      colIndexMap = matches;
      portColIdx = foundPortIdx;
      break;
    }
  }

  if (headerIdx < 0) {
    warnings.push('No se detectó fila de encabezados válida en la tabla pegada/cargada.');
    return { rows: [], warnings };
  }

  const parsedRows: { portId: string; values: Record<string, string> }[] = [];
  for (let r = headerIdx + 1; r < aoa.length; r++) {
    const row = aoa[r];
    if (!row || row.every((cell) => !String(cell ?? '').trim())) continue;

    const values: Record<string, string> = {};
    let nonEmpty = 0;
    for (const mapping of colIndexMap) {
      const val = String(row[mapping.colIdx] ?? '').trim();
      if (val) {
        values[mapping.key] = val;
        nonEmpty += 1;
      }
    }
    if (nonEmpty === 0) continue;

    const portHint = portColIdx >= 0 ? String(row[portColIdx] ?? '').trim() : '';
    const terminalHint = values.Terminal || '';
    const resolvedPortId = resolvePortIdFromRowValues(
      portHint,
      terminalHint,
      hubState,
      fallbackPortId
    );
    parsedRows.push({ portId: resolvedPortId, values });
  }

  return { rows: parsedRows, warnings };
}

function createEmptyPreview(): BerthStandardImportPreview {
  return {
    detectedSheets: [],
    berthFieldUpdates: {},
    berthUpdateCount: 0,
    fieldUpdateCount: 0,
    equipmentByPort: {},
    ratesByPort: {},
    facilitiesByPort: {},
    sourcesByPort: {},
    counts: { equipment: 0, rates: 0, facilities: 0, sources: 0 },
    warnings: [],
  };
}

function finalizePreviewCounts(preview: BerthStandardImportPreview): BerthStandardImportPreview {
  const berthKeys = Object.keys(preview.berthFieldUpdates);
  preview.berthUpdateCount = berthKeys.length;
  preview.fieldUpdateCount = berthKeys.reduce(
    (sum, k) => sum + Object.keys(preview.berthFieldUpdates[k]).length,
    0
  );
  preview.counts.equipment = Object.values(preview.equipmentByPort).reduce((s, l) => s + l.length, 0);
  preview.counts.rates = Object.values(preview.ratesByPort).reduce((s, l) => s + l.length, 0);
  preview.counts.facilities = Object.values(preview.facilitiesByPort).reduce((s, l) => s + l.length, 0);
  preview.counts.sources = Object.values(preview.sourcesByPort).reduce((s, l) => s + l.length, 0);
  return preview;
}

/**
 * Parses an uploaded Excel (.xlsx / .xls / .csv) binary ArrayBuffer into a structured dry-run preview.
 */
export function parseExcelWorkbookUpload(
  data: ArrayBuffer | Uint8Array,
  hubState: HubState,
  fallbackPortId: string,
  fallbackBerthKey?: string
): BerthStandardImportPreview {
  const wb = XLSX.read(data, { type: 'array' });
  const preview = createEmptyPreview();

  for (const sheetName of wb.SheetNames) {
    const ws = wb.Sheets[sheetName];
    if (!ws) continue;
    const rawAoa = XLSX.utils.sheet_to_json<(string | number | boolean | null)[]>(ws, {
      header: 1,
      defval: '',
      raw: false,
    });
    const aoa: string[][] = rawAoa.map((row) =>
      Array.isArray(row) ? row.map((cell) => String(cell ?? '')) : []
    );
    const sheetType = detectSheetTypeFromNameOrRows(sheetName, aoa);
    if (!sheetType) {
      preview.warnings.push(`Hoja "${sheetName}" omitida (no coincide con ninguna de las 5 hojas estándar).`);
      continue;
    }

    if (!preview.detectedSheets.includes(sheetType)) {
      preview.detectedSheets.push(sheetType);
    }

    if (sheetType === 'profile') {
      const res = parseSheet1Aoa(aoa, hubState, fallbackPortId, fallbackBerthKey);
      preview.warnings.push(...res.warnings);
      for (const [bKey, fields] of Object.entries(res.berthFieldUpdates)) {
        preview.berthFieldUpdates[bKey] = {
          ...(preview.berthFieldUpdates[bKey] ?? {}),
          ...fields,
        };
      }
    } else if (sheetType === 'equipment') {
      const res = parseRelationalSheetAoa(aoa, CARGO_EQUIPMENT_COLUMNS, hubState, fallbackPortId);
      preview.warnings.push(...res.warnings);
      res.rows.forEach((r, idx) => {
        if (!preview.equipmentByPort[r.portId]) preview.equipmentByPort[r.portId] = [];
        preview.equipmentByPort[r.portId].push({
          id: `imp-eq-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          portId: r.portId,
          values: r.values,
        });
      });
    } else if (sheetType === 'rates') {
      const res = parseRelationalSheetAoa(aoa, COMMODITY_RATE_COLUMNS, hubState, fallbackPortId);
      preview.warnings.push(...res.warnings);
      res.rows.forEach((r, idx) => {
        if (!preview.ratesByPort[r.portId]) preview.ratesByPort[r.portId] = [];
        preview.ratesByPort[r.portId].push({
          id: `imp-rt-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          portId: r.portId,
          values: r.values,
        });
      });
    } else if (sheetType === 'facilities') {
      const res = parseRelationalSheetAoa(aoa, CARGO_FACILITY_COLUMNS, hubState, fallbackPortId);
      preview.warnings.push(...res.warnings);
      res.rows.forEach((r, idx) => {
        if (!preview.facilitiesByPort[r.portId]) preview.facilitiesByPort[r.portId] = [];
        preview.facilitiesByPort[r.portId].push({
          id: `imp-fac-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          portId: r.portId,
          values: r.values,
        });
      });
    } else if (sheetType === 'sources') {
      const res = parseRelationalSheetAoa(aoa, DATA_SOURCE_COLUMNS, hubState, fallbackPortId);
      preview.warnings.push(...res.warnings);
      res.rows.forEach((r, idx) => {
        if (!preview.sourcesByPort[r.portId]) preview.sourcesByPort[r.portId] = [];
        preview.sourcesByPort[r.portId].push({
          id: `imp-src-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          portId: r.portId,
          values: r.values,
        });
      });
    }
  }

  return finalizePreviewCounts(preview);
}

/**
 * Parses pasted TSV (Excel / Google Sheets copy-paste) or CSV text into a 2D array.
 */
export function parseDelimitedTextToAoa(rawText: string): string[][] {
  const cleaned = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!cleaned) return [];
  const firstLine = cleaned.split('\n')[0] ?? '';
  const delimiter = firstLine.includes('\t') ? '\t' : ',';

  if (delimiter === '\t') {
    return cleaned.split('\n').map((line) => line.split('\t').map((cell) => cell.trim()));
  }

  // RFC-4180 compliant CSV parser for quoted fields
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell.trim());
        cell = '';
      } else if (ch === '\n') {
        row.push(cell.trim());
        rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
  }
  row.push(cell.trim());
  rows.push(row);
  return rows;
}

/**
 * Parses pasted Excel/Google Sheets TSV or CSV text for a chosen target sheet.
 */
export function parseTsvOrCsvForSheet(
  rawText: string,
  targetSheet: StandardSheetKey,
  hubState: HubState,
  fallbackPortId: string,
  fallbackBerthKey?: string
): BerthStandardImportPreview {
  const preview = createEmptyPreview();
  const aoa = parseDelimitedTextToAoa(rawText);
  if (aoa.length === 0) {
    preview.warnings.push('No se detectaron datos en el texto pegado.');
    return preview;
  }

  preview.detectedSheets.push(targetSheet);

  if (targetSheet === 'profile') {
    const res = parseSheet1Aoa(aoa, hubState, fallbackPortId, fallbackBerthKey);
    preview.berthFieldUpdates = res.berthFieldUpdates;
    preview.warnings.push(...res.warnings);
  } else if (targetSheet === 'equipment') {
    const res = parseRelationalSheetAoa(aoa, CARGO_EQUIPMENT_COLUMNS, hubState, fallbackPortId);
    preview.warnings.push(...res.warnings);
    res.rows.forEach((r, idx) => {
      if (!preview.equipmentByPort[r.portId]) preview.equipmentByPort[r.portId] = [];
      preview.equipmentByPort[r.portId].push({
        id: `paste-eq-${Date.now()}-${idx}`,
        portId: r.portId,
        values: r.values,
      });
    });
  } else if (targetSheet === 'rates') {
    const res = parseRelationalSheetAoa(aoa, COMMODITY_RATE_COLUMNS, hubState, fallbackPortId);
    preview.warnings.push(...res.warnings);
    res.rows.forEach((r, idx) => {
      if (!preview.ratesByPort[r.portId]) preview.ratesByPort[r.portId] = [];
      preview.ratesByPort[r.portId].push({
        id: `paste-rt-${Date.now()}-${idx}`,
        portId: r.portId,
        values: r.values,
      });
    });
  } else if (targetSheet === 'facilities') {
    const res = parseRelationalSheetAoa(aoa, CARGO_FACILITY_COLUMNS, hubState, fallbackPortId);
    preview.warnings.push(...res.warnings);
    res.rows.forEach((r, idx) => {
      if (!preview.facilitiesByPort[r.portId]) preview.facilitiesByPort[r.portId] = [];
      preview.facilitiesByPort[r.portId].push({
        id: `paste-fac-${Date.now()}-${idx}`,
        portId: r.portId,
        values: r.values,
      });
    });
  } else if (targetSheet === 'sources') {
    const res = parseRelationalSheetAoa(aoa, DATA_SOURCE_COLUMNS, hubState, fallbackPortId);
    preview.warnings.push(...res.warnings);
    res.rows.forEach((r, idx) => {
      if (!preview.sourcesByPort[r.portId]) preview.sourcesByPort[r.portId] = [];
      preview.sourcesByPort[r.portId].push({
        id: `paste-src-${Date.now()}-${idx}`,
        portId: r.portId,
        values: r.values,
      });
    });
  }

  return finalizePreviewCounts(preview);
}

/**
 * Converts a Google Sheets share/edit URL to its direct CSV export URL.
 */
export function buildGoogleSheetCsvExportUrl(sheetUrl: string): string {
  const trimmed = sheetUrl.trim();
  if (!trimmed) return '';
  if (trimmed.includes('output=csv') || trimmed.includes('format=csv')) return trimmed;
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (!match) return trimmed;
  const docId = match[1];
  const gidMatch = trimmed.match(/[#&?]gid=(\d+)/);
  const gid = gidMatch ? gidMatch[1] : '0';
  return `https://docs.google.com/spreadsheets/d/${docId}/export?format=csv&gid=${gid}`;
}

function upsertByCompositeKey<T extends { id: string; values: Record<string, string> }>(
  existing: T[],
  incoming: T[],
  keyFn: (row: T) => string
): T[] {
  const result = existing.map((item) => ({ ...item, values: { ...item.values } }));
  const indexByKey = new Map<string, number>();

  result.forEach((row, idx) => {
    const k = keyFn(row);
    if (k) indexByKey.set(k, idx);
  });

  for (const inc of incoming) {
    const k = keyFn(inc);
    if (k && indexByKey.has(k)) {
      const idx = indexByKey.get(k)!;
      result[idx] = {
        ...result[idx],
        values: {
          ...result[idx].values,
          ...inc.values,
        },
      };
    } else {
      if (k) indexByKey.set(k, result.length);
      result.push(inc);
    }
  }
  return result;
}

/**
 * Pure deterministic upsert/merge applying a confirmed import preview onto PortBerthStandardStore.
 */
export function applyBerthStandardImport(
  hubState: HubState,
  preview: BerthStandardImportPreview
): PortBerthStandardStore {
  const prev = hubState.berthStandardStore ?? createEmptyBerthStandardStore();
  const next: PortBerthStandardStore = {
    ...prev,
    berthOverrides: { ...prev.berthOverrides },
    equipmentByPort: { ...prev.equipmentByPort },
    ratesByPort: { ...prev.ratesByPort },
    facilitiesByPort: { ...prev.facilitiesByPort },
    sourcesByPort: { ...prev.sourcesByPort },
    lastUpdatedAt: new Date().toISOString(),
  };

  // 1) Sheet 1 overrides
  for (const [berthKey, fields] of Object.entries(preview.berthFieldUpdates)) {
    next.berthOverrides[berthKey] = {
      ...(next.berthOverrides[berthKey] ?? {}),
      ...fields,
    };
  }

  // 2) Sheet 2 Equipment (upsert by Equipment ID + Terminal + Berth)
  for (const [portId, incoming] of Object.entries(preview.equipmentByPort)) {
    const base = getEffectiveRelationalSheetsForPort(hubState, portId).equipment;
    next.equipmentByPort[portId] = upsertByCompositeKey(base, incoming, (r) => {
      const eqId = (r.values['Equipment ID'] ?? '').trim().toLowerCase();
      if (!eqId) return '';
      const term = (r.values.Terminal ?? '').trim().toLowerCase();
      const berth = (r.values.Berth ?? '').trim().toLowerCase();
      return `${eqId}::${term}::${berth}`;
    });
  }

  // 3) Sheet 3 Rates (upsert by Rate record ID)
  for (const [portId, incoming] of Object.entries(preview.ratesByPort)) {
    const base = getEffectiveRelationalSheetsForPort(hubState, portId).rates;
    next.ratesByPort[portId] = upsertByCompositeKey(base, incoming, (r) =>
      (r.values['Rate record ID'] ?? '').trim().toLowerCase()
    );
  }

  // 4) Sheet 4 Facilities (upsert by Facility ID + Terminal + Berth + Commodity)
  for (const [portId, incoming] of Object.entries(preview.facilitiesByPort)) {
    const base = getEffectiveRelationalSheetsForPort(hubState, portId).facilities;
    next.facilitiesByPort[portId] = upsertByCompositeKey(base, incoming, (r) => {
      const fid = (r.values['Facility ID'] ?? '').trim().toLowerCase();
      if (!fid) return '';
      const term = (r.values.Terminal ?? '').trim().toLowerCase();
      const berth = (r.values.Berth ?? '').trim().toLowerCase();
      const comm = (r.values.Commodity ?? '').trim().toLowerCase();
      return `${fid}::${term}::${berth}::${comm}`;
    });
  }

  // 5) Sheet 5 Sources (upsert by Source ID)
  for (const [portId, incoming] of Object.entries(preview.sourcesByPort)) {
    const base = getEffectiveRelationalSheetsForPort(hubState, portId).sources;
    next.sourcesByPort[portId] = upsertByCompositeKey(base, incoming, (r) =>
      (r.values['Source ID'] ?? '').trim().toLowerCase()
    );
  }

  return next;
}

export { makeBerthKey };
