import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_HUB_STATE } from '../data/coatzacoalcosSeed';
import { PORT_OPERATIONAL_SUPPLEMENTS } from '../data/portOperationsEnrichment';
import {
  getPortAirportMapProfile,
  haversineKm,
  PORT_AIRPORT_ROUTE_PROFILES,
  projectGeoPointsToViewport,
} from '../data/portAirportRoutes';
import {
  calculateDailyProspectMetrics,
  comparePortsSideBySide,
  createDefaultSofRecord,
  evaluateVesselFitForPort,
  generateDailyProspectEmailHtml,
  generateDailyProspectPlainText,
  generateSofStandaloneHtml,
} from './portOperationsSuite';
import {
  buildMonthlyTrafficAnalytics,
  createSeededVesselCallRecords,
  exportVesselCallsToCsv,
  parseVesselCallsFrom2DValues,
  serializeVesselCallToRow,
  VESSEL_CALL_SHEET_HEADERS,
} from './vesselCallRegistry';
import {
  classifyTechnicalServiceKey,
  createSeededClsDocuments,
  createSeededDowJonesRecords,
  getTechnicalServiceMatrix,
} from '../data/technicalServicesEnrichment';
import { getDefaultMarineServices } from './i18n';
import {
  detectDriveDocTypeLabel,
  formatDriveFileSize,
  normalizeDriveApiFile,
} from './googleWorkspaceApi';

test('all 22 Mexican ports have complete airport route profiles (ASIPONA & PEMEX) and bunkering/intermodal data', () => {
  assert.equal(INITIAL_HUB_STATE.ports.length, 22);

  for (const port of INITIAL_HUB_STATE.ports) {
    const sup = PORT_OPERATIONAL_SUPPLEMENTS[port.id];
    assert.ok(sup, `Missing operational supplement for port ${port.id} (${port.name})`);
    assert.ok(sup.intermodal.airports.length >= 1, `Expected >=1 airport for ${port.id}`);
    assert.ok(sup.intermodal.hospitals.length >= 1, `Expected >=1 Medevac hospital for ${port.id}`);
    assert.ok(sup.intermodal.railOperators.length >= 1, `Expected >=1 rail entry for ${port.id}`);
    assert.ok(sup.intermodal.highwayCorridors.length >= 1, `Expected >=1 highway corridor for ${port.id}`);
    assert.equal(sup.bunkeringMarpol.marpolAnnexes.length, 4, `Expected 4 MARPOL annexes for ${port.id}`);

    const routeProfile = PORT_AIRPORT_ROUTE_PROFILES[port.id];
    assert.ok(routeProfile, `Missing airport route map profile for port ${port.id}`);
    assert.equal(routeProfile.portId, port.id);
    assert.ok(routeProfile.airports.length >= 1, `Expected >=1 mapped airport for ${port.id}`);

    for (const ap of routeProfile.airports) {
      assert.ok(ap.fromAsipona.distanceKm > 0, `Expected positive ASIPONA distance for ${port.id}->${ap.iata}`);
      assert.ok(ap.fromAsipona.driveMinutes > 0, `Expected positive ASIPONA minutes for ${port.id}->${ap.iata}`);
      assert.ok(ap.fromPemex.distanceKm > 0, `Expected positive PEMEX distance for ${port.id}->${ap.iata}`);
      assert.ok(ap.fromPemex.driveMinutes > 0, `Expected positive PEMEX minutes for ${port.id}->${ap.iata}`);
    }
  }

  // Coatzacoalcos explicitly has ASIPONA and PEMEX TASP routes to MTT & VSA
  const coa = getPortAirportMapProfile('mxcoa');
  assert.ok(coa.asipona.labelEs.includes('ASIPONA'));
  assert.ok(coa.pemex.labelEs.includes('PEMEX TASP'));
  assert.ok(coa.airports.some((a) => a.iata === 'MTT'));
  assert.ok(coa.airports.some((a) => a.iata === 'VSA'));
});

test('projectGeoPointsToViewport keeps all projected pins inside SVG bounds with valid scale bar', () => {
  const coa = getPortAirportMapProfile('mxcoa');
  const mtt = coa.airports[0];
  const proj = projectGeoPointsToViewport(
    [
      { id: 'asipona', lat: coa.asipona.lat, lng: coa.asipona.lng },
      { id: 'pemex', lat: coa.pemex.lat, lng: coa.pemex.lng },
      { id: mtt.iata, lat: mtt.lat, lng: mtt.lng },
    ],
    760,
    420,
    80
  );

  for (const key of ['asipona', 'pemex', mtt.iata]) {
    const pt = proj.points[key];
    assert.ok(pt, `Expected projected point for ${key}`);
    assert.ok(pt.x >= 40 && pt.x <= 720, `x out of bounds for ${key}: ${pt.x}`);
    assert.ok(pt.y >= 40 && pt.y <= 380, `y out of bounds for ${key}: ${pt.y}`);
  }
  assert.ok(proj.scaleBarKm > 0);
  assert.ok(proj.scaleBarPx >= 44 && proj.scaleBarPx <= 160);
  const straightKm = haversineKm(coa.asipona.lat, coa.asipona.lng, mtt.lat, mtt.lng);
  assert.ok(straightKm > 10 && straightKm < 25, `Unexpected Coatzacoalcos->MTT air distance: ${straightKm}`);
});

test('evaluateVesselFitForPort classifies fit, conditional and no_fit berths accurately', () => {
  const coaAreas = INITIAL_HUB_STATE.areas.filter((a) => a.portId === 'mxcoa');
  const coaTerminals = INITIAL_HUB_STATE.terminals.filter((t) => t.portId === 'mxcoa');

  const smallFit = evaluateVesselFitForPort(
    { loaM: 120, beamM: 20, draftM: 7.5 },
    coaTerminals,
    coaAreas
  );
  assert.ok(smallFit.length > 0);
  assert.ok(smallFit.some((r) => r.verdict === 'fit'));

  const oversized = evaluateVesselFitForPort(
    { loaM: 330, beamM: 58, draftM: 18.0 },
    coaTerminals,
    coaAreas
  );
  assert.ok(oversized.every((r) => r.verdict === 'no_fit'));
  assert.ok(oversized[0].draftMarginM < 0);

  const grainSearch = evaluateVesselFitForPort(
    { loaM: 140, beamM: 22, draftM: 8.5, productQuery: 'Maíz' },
    coaTerminals,
    coaAreas
  );
  assert.ok(grainSearch.some((r) => r.cargoMatches));
  assert.ok(grainSearch.some((r) => !r.cargoMatches && r.verdict !== 'fit'));
});

test('calculateDailyProspectMetrics and Daily Prospect text/HTML generators produce accurate operational updates', () => {
  const metrics = calculateDailyProspectMetrics(30000, 12000, 300);
  assert.equal(metrics.remainingMt, 18000);
  assert.equal(metrics.progressPct, 40);
  assert.equal(metrics.estRemainingHours, 60);

  const coa = INITIAL_HUB_STATE.ports.find((p) => p.id === 'mxcoa')!;
  const weather = INITIAL_HUB_STATE.weather.find((w) => w.portId === 'mxcoa');
  const lineup = INITIAL_HUB_STATE.lineup.filter((l) => l.portId === 'mxcoa');

  const input = {
    port: coa,
    weather,
    vesselName: 'M/V GULF PIONEER',
    imo: '9765432',
    terminalName: 'Multiver Coatzacoalcos',
    berthName: 'Muelle 4',
    agencyRole: 'Charterers Agent' as const,
    operationType: 'Discharging' as const,
    cargo: 'Yellow Corn',
    totalCargoMt: 30000,
    completedCargoMt: 12000,
    opsRateMtHr: 300,
    etbOrAllFast: '2026-11-30 07:30 LT',
    etcEstimate: '',
    next24hProspects: 'Continuous discharge 24h SHINC.',
    remarks: 'No weather delays.',
    reportDateTime: '2026-11-30 12:00 LT',
    includeLineupSummary: true,
    activeLineup: lineup,
  };

  const textEn = generateDailyProspectPlainText(input, 'en');
  assert.ok(textEn.includes('DAILY PROSPECT / OPERATIONAL UPDATE'));
  assert.ok(textEn.includes('M/V GULF PIONEER'));
  assert.ok(textEn.includes('18,000 MT'));
  assert.ok(textEn.includes('~60 h'));

  const htmlEs = generateDailyProspectEmailHtml(input, 'es');
  assert.ok(htmlEs.includes('width="760"'));
  assert.ok(htmlEs.includes('DAILY PROSPECT / REPORTE OPERATIVO'));
  assert.ok(htmlEs.includes('M/V GULF PIONEER'));
  assert.ok(htmlEs.includes('Charterers Agent'));
});

test('comparePortsSideBySide evaluates 3 Mexican ports with real PDA calculations and ASIPONA/PEMEX airport distances', () => {
  const rows = comparePortsSideBySide(
    ['mxcoa', 'mxver', 'mxman'],
    {
      vesselType: 'Dry Bulk',
      grt: 24000,
      loaM: 185,
      beamM: 32.2,
      draftM: 10.5,
      cargoTons: 30000,
      productQuery: 'Maíz',
      exchangeRateMxnPerUsd: 18.2,
    },
    INITIAL_HUB_STATE
  );

  assert.equal(rows.length, 3);
  for (const r of rows) {
    assert.ok(r.maxOperationalDraftM > 0);
    assert.ok(r.totalBerthsCount > 0);
    assert.ok(r.estimatedPdaUsd > 1000);
    assert.ok(r.nearestAirportLabel.includes('km'));
  }
  const coa = rows.find((r) => r.port.id === 'mxcoa')!;
  assert.ok(coa.nearestAirportLabel.includes('MTT'));
  assert.ok(coa.nearestAirportLabel.includes('ASIPONA'));
  assert.ok(coa.nearestAirportLabel.includes('PEMEX TASP'));
});

test('generateSofStandaloneHtml renders 800px corporate Statement of Facts with milestones', () => {
  const coa = INITIAL_HUB_STATE.ports.find((p) => p.id === 'mxcoa')!;
  const rec = createDefaultSofRecord('mxcoa', 'Multiver Coatzacoalcos');
  rec.vesselName = 'M/V PACIFIC HORIZON';
  rec.milestones[0].timestamp = '2026-03-10 08:30';
  rec.milestones[0].remarks = 'VUMCE filed OK';

  const html = generateSofStandaloneHtml(rec, coa, 'es');
  assert.ok(html.includes('width="800"'));
  assert.ok(html.includes('STATEMENT OF FACTS (SOF)'));
  assert.ok(html.includes('M/V PACIFIC HORIZON'));
  assert.ok(html.includes('2026-03-10 08:30'));
  assert.ok(html.includes('VUMCE filed OK'));
});

test('Vessel Call Registry Google Sheets 2D round-trip preserves editable SOF milestones, Charter/Husbandry, Vessel Type, and Service Type', () => {
  const seeded = createSeededVesselCallRecords();
  assert.ok(seeded.length >= 30);

  const sample = seeded[0];
  const customSample = {
    ...sample,
    milestones: [
      ...sample.milestones,
      {
        id: 'ms-custom-senasica',
        phase: 'pre-arrival' as const,
        labelEs: 'Inspección SENASICA personalizada',
        labelEn: 'Custom SENASICA Inspection',
        completed: true,
        timestamp: '2026-01-12 06:15',
        remarks: 'Liberado sin demoras',
      },
    ],
  };

  const rows: unknown[][] = [
    [...VESSEL_CALL_SHEET_HEADERS],
    serializeVesselCallToRow(customSample),
  ];

  const parsed = parseVesselCallsFrom2DValues(rows);
  assert.equal(parsed.skippedRows, 0);
  assert.equal(parsed.records.length, 1);

  const restored = parsed.records[0];
  assert.equal(restored.id, customSample.id);
  assert.equal(restored.portId, customSample.portId);
  assert.equal(restored.vesselName, customSample.vesselName);
  assert.equal(restored.agencyType, customSample.agencyType);
  assert.equal(restored.vesselType, customSample.vesselType);
  assert.equal(restored.serviceType, customSample.serviceType);
  assert.equal(restored.milestones.length, customSample.milestones.length);
  assert.ok(
    restored.milestones.some(
      (m) => m.id === 'ms-custom-senasica' && m.remarks === 'Liberado sin demoras'
    )
  );

  const csv = exportVesselCallsToCsv([restored]);
  assert.ok(csv.includes(restored.vesselName));
  assert.ok(csv.includes(restored.agencyType ?? 'Charter'));
});

test('buildMonthlyTrafficAnalytics aggregates 12-month Charter vs Husbandry, Vessel Type, and Service breakdowns accurately', () => {
  const seeded = createSeededVesselCallRecords();
  const coaStats = buildMonthlyTrafficAnalytics(seeded, { portId: 'mxcoa', year: '2026' });

  assert.equal(coaStats.months.length, 12);
  assert.ok(coaStats.totalCalls >= 30);
  assert.equal(coaStats.charterCount + coaStats.husbandryCount, coaStats.totalCalls);
  assert.ok(coaStats.charterCount > 0 && coaStats.husbandryCount > 0);
  assert.ok(coaStats.peakMonthCount > 0);
  assert.ok(coaStats.byVesselType.length >= 4);
  assert.ok(coaStats.byServiceType.length >= 4);
  // Every month in Coatzacoalcos seeded year has calls
  assert.ok(coaStats.months.every((m) => m.total > 0));

  // Filtering by Husbandry only
  const husbandryOnly = buildMonthlyTrafficAnalytics(seeded, {
    portId: 'mxcoa',
    agencyType: 'Husbandry',
  });
  assert.equal(husbandryOnly.charterCount, 0);
  assert.equal(husbandryOnly.husbandryCount, husbandryOnly.totalCalls);
  assert.equal(husbandryOnly.husbandryPct, 100);

  // All 22 ports scope includes more calls than Coatzacoalcos alone
  const nationalStats = buildMonthlyTrafficAnalytics(seeded, { portId: 'ALL' });
  assert.ok(nationalStats.totalCalls > coaStats.totalCalls);
});

test('all 12 technical services across all 22 Mexican ports resolve complete technical matrices', () => {
  assert.equal(INITIAL_HUB_STATE.ports.length, 22);
  for (const port of INITIAL_HUB_STATE.ports) {
    const services = getDefaultMarineServices(port);
    assert.ok(services.length >= 10, `Expected >=10 services for ${port.id}`);
    for (const srv of services) {
      const key = classifyTechnicalServiceKey(srv);
      assert.ok(key.length > 0);
      if (key !== 'bunker') {
        const matrix = getTechnicalServiceMatrix(port, srv);
        assert.equal(matrix.summaryColumns.length, 3);
        assert.ok(matrix.specRows.length >= 2, `Missing specRows for ${port.id}:${srv.id}`);
        assert.ok(matrix.localRulesEs.length > 10);
        assert.ok(matrix.complianceNoteEs.length > 10);
      }
    }
  }
});

test('Drive file normalization & Dow Jones / CLS seeds resolve direct downloads cleanly', () => {
  const pdfFile = normalizeDriveApiFile(
    {
      id: '1AbCdEfGhIjKlMnOp',
      name: 'DowJones_KANAKIA_2026.pdf',
      mimeType: 'application/pdf',
      size: '245760',
    },
    'folder-123'
  );
  assert.equal(pdfFile.docTypeLabel, 'PDF');
  assert.equal(pdfFile.sizeLabel, '240 KB');
  assert.equal(pdfFile.isGoogleNative, false);
  assert.ok(pdfFile.downloadUrl.includes('export=download'));

  const gSheetFile = normalizeDriveApiFile({
    id: '2ZyXwVuTsRqPoNm',
    name: 'Tarifario CLS 2026',
    mimeType: 'application/vnd.google-apps.spreadsheet',
  });
  assert.equal(gSheetFile.docTypeLabel, 'Google Sheet (XLSX)');
  assert.equal(gSheetFile.isGoogleNative, true);
  assert.ok(gSheetFile.downloadUrl.includes('export?format=xlsx'));
  assert.equal(detectDriveDocTypeLabel('application/pdf'), 'PDF');
  assert.equal(formatDriveFileSize(1024 * 1024 * 2.5), '2.5 MB');

  const dwj = createSeededDowJonesRecords();
  assert.ok(dwj.length >= 4);
  const kanakia = dwj.find((r) => r.companyName === 'KANAKIA SHIPPING AS.');
  assert.ok(kanakia);
  assert.equal(kanakia?.riskStatus, 'NO RISK');
  assert.equal(kanakia?.validationDate, '01 sep 26');
  assert.equal(kanakia?.validityPeriod, 'SEP 2026 - 2027');

  const clsDocs = createSeededClsDocuments();
  assert.ok(clsDocs.length >= 1);
});

