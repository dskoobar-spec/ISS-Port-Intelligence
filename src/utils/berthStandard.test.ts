import test from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import { INITIAL_HUB_STATE } from '../data/coatzacoalcosSeed';
import {
  BERTH_STANDARD_FIELDS,
  CARGO_EQUIPMENT_COLUMNS,
  CARGO_FACILITY_COLUMNS,
  COMMODITY_RATE_COLUMNS,
  DATA_SOURCE_COLUMNS,
  PRIORITY_FIELD_COUNT,
  STANDARD_FIELD_COUNT,
} from './berthStandardCatalog';
import {
  computeEquipmentDeduplicatedSummary,
  computeFacilityDeduplicatedSummary,
  computePortStandardCoverage,
  makeBerthKey,
  parseCoordinatesToDecimal,
  resolveAllBerthsForPort,
  resolveBerthProfile,
} from './berthStandardEngine';
import {
  applyBerthStandardImport,
  buildBerthStandardWorkbook,
  buildGoogleSheetCsvExportUrl,
  parseExcelWorkbookUpload,
  parseTsvOrCsvForSheet,
} from './berthStandardExcel';

test('catalog preserves 100% of user Excel fields and column counts', () => {
  assert.equal(BERTH_STANDARD_FIELDS.length, 123);
  assert.equal(PRIORITY_FIELD_COUNT, 25);
  assert.equal(STANDARD_FIELD_COUNT, 98);

  const bySection = (sec: string) =>
    BERTH_STANDARD_FIELDS.filter((f) => f.section === sec).length;
  assert.equal(bySection('Identity'), 22);
  assert.equal(bySection('Approach'), 16);
  assert.equal(bySection('Vessel limits'), 28);
  assert.equal(bySection('Berth structure'), 21);
  assert.equal(bySection('Operations'), 27);
  assert.equal(bySection('Services'), 9);

  // Unique internal keys
  const uniqueKeys = new Set(BERTH_STANDARD_FIELDS.map((f) => f.key));
  assert.equal(uniqueKeys.size, 123);

  // Relational sheet exact column counts
  assert.equal(CARGO_EQUIPMENT_COLUMNS.length, 39);
  assert.equal(COMMODITY_RATE_COLUMNS.length, 31);
  assert.equal(CARGO_FACILITY_COLUMNS.length, 36);
  assert.equal(DATA_SOURCE_COLUMNS.length, 12);
});

test('parseCoordinatesToDecimal converts DMS, DDM, and decimal strings accurately', () => {
  const dms = parseCoordinatesToDecimal(`18° 08' 56" N, 94° 24' 50" W`);
  assert.equal(dms.lat, '18.14889');
  assert.equal(dms.lon, '-94.41389');

  const ddm = parseCoordinatesToDecimal(`19° 12.5' N / 096° 08.0' W`);
  assert.equal(ddm.lat, '19.20833');
  assert.equal(ddm.lon, '-96.13333');

  const dec = parseCoordinatesToDecimal('22.24810, -97.85420');
  assert.equal(dec.lat, '22.24810');
  assert.equal(dec.lon, '-97.85420');

  const empty = parseCoordinatesToDecimal('');
  assert.equal(empty.lat, '');
  assert.equal(empty.lon, '');
});

test('auto-fill engine resolves all 22 Mexican ports without errors and tracks Priority/Standard gaps', () => {
  assert.ok(
    INITIAL_HUB_STATE.ports.length >= 22,
    `Expected at least 22 ports, got ${INITIAL_HUB_STATE.ports.length}`
  );

  let totalBerths = 0;
  for (const port of INITIAL_HUB_STATE.ports) {
    const coverage = computePortStandardCoverage(INITIAL_HUB_STATE, port.id);
    assert.ok(coverage, `Coverage missing for ${port.id}`);
    assert.ok(coverage.berthCount > 0, `Port ${port.id} should have >= 1 berth`);
    totalBerths += coverage.berthCount;

    assert.equal(coverage.priorityFilled + coverage.priorityPending, coverage.priorityTotal);
    assert.equal(coverage.standardFilled + coverage.standardPending, coverage.standardTotal);

    const berths = resolveAllBerthsForPort(INITIAL_HUB_STATE, port.id);
    for (const bp of berths) {
      assert.ok(bp.valueByKey.id_berth_id, `Missing Berth ID for ${bp.berthKey}`);
      assert.equal(bp.valueByKey.id_port_name, port.name);
      assert.ok(bp.valueByKey.id_terminal_name);
      assert.ok(bp.valueByKey.id_berth_name);
      assert.ok(bp.valueByKey.id_latitude, `Missing Latitude for ${port.id}`);
      assert.ok(bp.valueByKey.id_longitude, `Missing Longitude for ${port.id}`);
      assert.ok(
        !(bp.valueByKey.sv_shore_power_specs || '').toLowerCase().includes('slops'),
        `Shore power specs falsely matched slops for ${bp.berthKey}`
      );
      assert.equal(bp.stats.totalFields, 123);
    }
  }
  assert.ok(totalBerths > 50, `Expected rich national berth coverage, got ${totalBerths}`);
});

test('shared Equipment IDs and Facility IDs are never double-counted in summaries', () => {
  const eqSummary = computeEquipmentDeduplicatedSummary([
    {
      id: '1',
      portId: 'mxcoa',
      values: { Terminal: 'T1', Berth: 'B1', 'Equipment ID': 'MHC-01', Quantity: '2' },
    },
    {
      id: '2',
      portId: 'mxcoa',
      values: { Terminal: 'T1', Berth: 'B2', 'Equipment ID': 'MHC-01', Quantity: '2' },
    },
    {
      id: '3',
      portId: 'mxcoa',
      values: { Terminal: 'T1', Berth: 'B1', 'Equipment ID': 'SL-02', Quantity: '1' },
    },
  ]);

  assert.equal(eqSummary.totalAssignmentRows, 3);
  assert.equal(eqSummary.uniqueEquipmentIds, 2);
  assert.equal(eqSummary.uniqueTotalQuantity, 3); // 2 + 1, NOT 2 + 2 + 1 = 5
  assert.deepEqual(eqSummary.sharedEquipmentIds, ['MHC-01']);

  const facSummary = computeFacilityDeduplicatedSummary([
    {
      id: 'f1',
      portId: 'mxcoa',
      values: {
        Terminal: 'T1',
        Berth: 'B1',
        'Facility ID': 'SILO-01',
        'Storage area (m2)': '10000',
        'Storage capacity (t)': '45000',
      },
    },
    {
      id: 'f2',
      portId: 'mxcoa',
      values: {
        Terminal: 'T1',
        Berth: 'B2',
        'Facility ID': 'SILO-01',
        'Storage area (m2)': '10000',
        'Storage capacity (t)': '45000',
      },
    },
    {
      id: 'f3',
      portId: 'mxcoa',
      values: {
        Terminal: 'T1',
        Berth: 'B2',
        'Facility ID': 'YARD-02',
        'Storage area (m2)': '5000',
        'Storage capacity (t)': '12000',
      },
    },
  ]);

  assert.equal(facSummary.totalAssignmentRows, 3);
  assert.equal(facSummary.uniqueFacilityIds, 2);
  assert.equal(facSummary.uniqueStorageAreaM2, 15000); // 10000 + 5000, NOT 25000
  assert.equal(facSummary.uniqueStorageCapacityT, 57000); // 45000 + 12000, NOT 102000
  assert.deepEqual(facSummary.sharedFacilityIds, ['SILO-01']);
});

test('5-sheet .xlsx workbook exports, parses back, and upserts cleanly without duplicates', () => {
  const wb = buildBerthStandardWorkbook(INITIAL_HUB_STATE, {
    scope: 'port',
    portId: 'mxcoa',
  });
  assert.deepEqual(wb.SheetNames, [
    'Berth Master Profile',
    'Cargo equipment inventory',
    'Rates',
    'Cargo acceptance & facilities',
    'Sources and verification',
  ]);

  // Modify a Priority cell in Sheet 1 inside the exported workbook and re-import
  const ws1 = wb.Sheets['Berth Master Profile'];
  const aoa1 = XLSX.utils.sheet_to_json<string[]>(ws1, { header: 1, defval: '' });
  const surveyDateRowIdx = aoa1.findIndex((r) => r[1] === 'Latest depth survey date');
  assert.ok(surveyDateRowIdx > 0, 'Latest depth survey date row must exist');
  aoa1[surveyDateRowIdx][4] = '2026-03-15';
  wb.Sheets['Berth Master Profile'] = XLSX.utils.aoa_to_sheet(aoa1);

  const bytes = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as Uint8Array;
  const preview = parseExcelWorkbookUpload(bytes, INITIAL_HUB_STATE, 'mxcoa');

  assert.equal(preview.detectedSheets.length, 5);
  assert.ok(preview.berthUpdateCount >= 1);
  assert.ok(preview.fieldUpdateCount >= 10);

  const nextStore = applyBerthStandardImport(INITIAL_HUB_STATE, preview);
  const nextHubState = { ...INITIAL_HUB_STATE, berthStandardStore: nextStore };

  const port = INITIAL_HUB_STATE.ports.find((p) => p.id === 'mxcoa')!;
  const firstTerm = INITIAL_HUB_STATE.terminals.find((t) => t.portId === 'mxcoa')!;
  const firstBerth = firstTerm.berths[0];
  const resolved = resolveBerthProfile(nextHubState, port, firstTerm, firstBerth);
  assert.equal(resolved.valueByKey.bs_latest_survey_date, '2026-03-15');

  // Re-applying the exact same import must be idempotent (no duplicate rows)
  const countBefore = nextStore.sourcesByPort.mxcoa?.length ?? 0;
  const reappliedStore = applyBerthStandardImport(nextHubState, preview);
  assert.equal(reappliedStore.sourcesByPort.mxcoa?.length ?? 0, countBefore);
});

test('TSV paste parser handles Excel copy-paste for Profile, Rates, and Sources, plus Google Sheet URL conversion', () => {
  const port = INITIAL_HUB_STATE.ports.find((p) => p.id === 'mxcoa')!;
  const firstTerm = INITIAL_HUB_STATE.terminals.find((t) => t.portId === 'mxcoa')!;
  const firstBerth = firstTerm.berths[0];
  const berthKey = makeBerthKey(port.id, firstTerm.id, firstBerth.id);

  const profileTsv = [
    'Section\tField\tUnit / type\tCollection priority\tValue',
    'Approach\tMinimum approach UKC\tm\tStandard\t1.20',
    'Approach\tMinimum approach UKC\t%\tStandard\t10',
    'Berth structure\tLatest depth survey date\tDate\tPriority\t2026-04-01',
  ].join('\n');

  const pPreview = parseTsvOrCsvForSheet(profileTsv, 'profile', INITIAL_HUB_STATE, 'mxcoa', berthKey);
  assert.equal(pPreview.berthFieldUpdates[berthKey]?.app_min_ukc_m, '1.20');
  assert.equal(pPreview.berthFieldUpdates[berthKey]?.app_min_ukc_pct, '10');
  assert.equal(pPreview.berthFieldUpdates[berthKey]?.bs_latest_survey_date, '2026-04-01');

  const sourceTsv = [
    'Source ID\tSource organisation\tDocument / contact name\tLast verified date',
    'SRC-CUSTOM-99\tASIPONA Coatzacoalcos\tBathymetry Survey Q1 2026\t2026-04-02',
  ].join('\n');
  const sPreview = parseTsvOrCsvForSheet(sourceTsv, 'sources', INITIAL_HUB_STATE, 'mxcoa');
  assert.equal(sPreview.counts.sources, 1);
  assert.equal(sPreview.sourcesByPort.mxcoa[0].values['Source ID'], 'SRC-CUSTOM-99');

  const csvUrl = buildGoogleSheetCsvExportUrl(
    'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit#gid=123456'
  );
  assert.equal(
    csvUrl,
    'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/export?format=csv&gid=123456'
  );
});
