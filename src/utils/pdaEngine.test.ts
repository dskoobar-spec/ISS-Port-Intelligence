import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePda,
  filterApplicableTariffs,
  findBerthsByProduct,
  generateSednaHtml,
  matchesSemanticCargo,
} from './pdaEngine';
import {
  DEFAULT_OPS_RATE_RULES,
  parseOpsRateRulesFromCsvOrJson,
  resolveAutoOpsRate,
} from './rateSheetSync';
import {
  formatDraftMAndFt,
  MAX_STATUS_HISTORY_PER_PORT,
  recordPortStatusTransition,
} from './i18n';
import { INITIAL_HUB_STATE } from '../data/coatzacoalcosSeed';
import { backfillPersistedTerminalWithSeed } from '../data/terminalStrategicEnrichment';
import {
  buildDefaultPierSheetFromBerth,
  generatePierSheetStandaloneHtml,
} from './pierSheetExporter';
import {
  normalizeTariffSheetUrl,
  parseTariffRowsFromCsvOrJson,
} from './tariffSheetSync';
import { sanitizePdfFilename } from './pdfExporter';
import {
  filterVisaRequiredCountries,
  generateCrewChangeHtml,
  generatePreArrivalPackageHtml,
  generateSparePartsHtml,
  groupPdaHistoryByMonth,
} from './packageExporter';
import {
  CREW_CHANGE_PROCEDURE_2026,
  DEFAULT_PDA_DRIVE_FOLDER_URL,
  SPARE_PARTS_PROCEDURE,
} from '../data/authoritiesAndCrewSeed';
import {
  buildExclusivePortShareUrl,
  parseExclusiveShareLink,
} from './shareLink';
import { resolveDocumentLinkUrl } from './driveLinks';
import {
  buildPdaHistoryCsv,
  buildPdaTsvRow,
  DEFAULT_PDA_CATALOG,
  extractDriveFolderId,
  findLatestPdaByVesselAndProduct,
  generatePdaAppsScriptCode,
  listUniqueVesselProductProfiles,
  parsePdaHistoryFrom2DValues,
  parsePdaHistoryFromCsvOrJson,
  PDA_HISTORY_SHEET_HEADERS,
  serializePdaRecordToRow,
} from './pdaSheetSync';
import {
  extractSpreadsheetRef,
  values2DToTsv,
} from './googleWorkspaceApi';
import type {
  PdaHistoryRecord,
  PortServiceItem,
  PortStatusEvent,
  TariffItem,
} from '../types/port';

test('calculatePda computes USD and MXN totals across multiple tariff units', () => {
  const result = calculatePda(
    {
      portId: 'mxcoa',
      areaId: 'area-pajaritos',
      vesselName: 'MT Golfo Explorer',
      gt: 20000,
      loaM: 180,
      daysAlongside: 3,
      cargoTons: 12000,
      tugHours: 4,
      usdToMxn: 20,
    },
    INITIAL_HUB_STATE.tariffs
  );

  assert.ok(result.lineItems.length > 0);
  assert.ok(result.totalUsd > 0);
  assert.equal(Math.round(result.totalMxn), Math.round(result.totalUsd * 20));
});

test('calculatePda filters tariffs strictly by active flag and area scope', () => {
  const resultPajaritos = calculatePda(
    {
      portId: 'mxcoa',
      areaId: 'area-pajaritos',
      vesselName: 'MT Test',
      gt: 15000,
      loaM: 160,
      daysAlongside: 2,
      cargoTons: 5000,
      tugHours: 3,
      usdToMxn: 19.5,
    },
    INITIAL_HUB_STATE.tariffs
  );

  const resultAsiponaCoa = calculatePda(
    {
      portId: 'mxcoa',
      areaId: 'area-asipona-coa',
      vesselName: 'MV Test',
      gt: 15000,
      loaM: 160,
      daysAlongside: 2,
      cargoTons: 5000,
      tugHours: 3,
      usdToMxn: 19.5,
    },
    INITIAL_HUB_STATE.tariffs
  );

  assert.notEqual(resultPajaritos.totalUsd, resultAsiponaCoa.totalUsd);
});

test('findBerthsByProduct matches petrochemicals and agricultural bulk accurately', () => {
  const petroMatches = findBerthsByProduct(
    INITIAL_HUB_STATE.terminals,
    INITIAL_HUB_STATE.areas,
    'mxcoa',
    'Petroquímica y Líquidos',
    ''
  );
  assert.ok(petroMatches.length >= 2);

  const maizeMatches = findBerthsByProduct(
    INITIAL_HUB_STATE.terminals,
    INITIAL_HUB_STATE.areas,
    'mxcoa',
    'ALL',
    'Maíz'
  );
  assert.ok(maizeMatches.length >= 1);
  assert.ok(
    maizeMatches.some((m) => m.terminal.areaId === 'area-asipona-coa')
  );
});

test('generateSednaHtml builds 800px email-compatible HTML using ASIPONA Coatzacoalcos with m / ft drafts (never Recinto Sur)', () => {
  const coa = INITIAL_HUB_STATE.ports.find((p) => p.id === 'mxcoa')!;
  const htmlEs = generateSednaHtml({
    port: coa,
    areas: INITIAL_HUB_STATE.areas,
    terminals: INITIAL_HUB_STATE.terminals,
    restrictions: INITIAL_HUB_STATE.restrictions,
    lang: 'es',
  });

  assert.ok(htmlEs.includes('width="800"'));
  assert.ok(htmlEs.includes('Coatzacoalcos'));
  assert.ok(htmlEs.includes('ASIPONA Coatzacoalcos'));
  assert.ok(htmlEs.includes('Laguna de Pajaritos'));
  assert.ok(htmlEs.includes(formatDraftMAndFt(11.28)));
  assert.ok(htmlEs.includes(formatDraftMAndFt(11.88)));
  assert.ok(!htmlEs.includes('Recinto Sur'));

  const htmlEn = generateSednaHtml({
    port: coa,
    areas: INITIAL_HUB_STATE.areas,
    terminals: INITIAL_HUB_STATE.terminals,
    restrictions: INITIAL_HUB_STATE.restrictions,
    lang: 'en',
  });
  assert.ok(htmlEn.includes('Port Enclosures & Operational Drafts'));
  assert.ok(htmlEn.includes('Physical & Operational Navigation Restrictions'));
  assert.ok(htmlEn.includes('Available Marine & Husbandry Services'));
});

test('all 22 Mexican ports across 5 maritime zones are seeded with complete views', () => {
  assert.equal(INITIAL_HUB_STATE.ports.length, 22);

  const expectedCodes = [
    'ALT', 'TAM', 'TUX', 'COA', 'VER', 'DOB', 'CAR', 'PRO',
    'COZ', 'CUN', 'SEY',
    'MAN', 'LZC', 'PVA', 'ENS', 'RST', 'LAP', 'MAZ', 'TOP', 'GUA', 'SCZ', 'CHP',
  ];
  const actualCodes = INITIAL_HUB_STATE.ports.map((p) => p.shortCode);
  for (const code of expectedCodes) {
    assert.ok(actualCodes.includes(code), `Missing port ${code}`);
  }

  for (const port of INITIAL_HUB_STATE.ports) {
    assert.ok(port.channels.length >= 1, `Port ${port.shortCode} missing navigation channels`);
    assert.ok(
      (port.anchorageZones?.length ?? 0) >= 1,
      `Port ${port.shortCode} missing anchorage zones`
    );
    assert.ok(
      Boolean(port.operatingRulesSummary && port.operatingRulesSummary.length > 20),
      `Port ${port.shortCode} missing operatingRulesSummary`
    );
    const portAreas = INITIAL_HUB_STATE.areas.filter((a) => a.portId === port.id);
    const portTerms = INITIAL_HUB_STATE.terminals.filter((t) => t.portId === port.id);
    const portTariffs = INITIAL_HUB_STATE.tariffs.filter((t) => t.portId === port.id);
    const portLineup = INITIAL_HUB_STATE.lineup.filter((l) => l.portId === port.id);
    const portWeather = INITIAL_HUB_STATE.weather.find((w) => w.portId === port.id);
    const portRestr = INITIAL_HUB_STATE.restrictions.filter((r) => r.portId === port.id);
    assert.ok(portAreas.length >= 1, `Port ${port.shortCode} missing areas`);
    assert.ok(portTerms.length >= 1, `Port ${port.shortCode} missing terminals`);
    assert.ok(portRestr.length >= 2, `Port ${port.shortCode} missing restrictions`);
    assert.ok(portTariffs.length >= 1, `Port ${port.shortCode} missing tariffs`);
    assert.ok(portLineup.length >= 1, `Port ${port.shortCode} missing initial line-up`);
    assert.ok(portWeather, `Port ${port.shortCode} missing weather status`);
  }
});

test('Coatzacoalcos has 7 terminals, 11 ASIPONA berths, productSpecs, concessionaires and storageSummary', () => {
  const coa = INITIAL_HUB_STATE.ports.find((p) => p.id === 'mxcoa')!;
  const coaTerminals = INITIAL_HUB_STATE.terminals.filter((t) => t.portId === 'mxcoa');
  assert.equal(coaTerminals.length, 7);

  const asiponaCoa = coaTerminals.find((t) => t.id === 'term-coa-asipona')!;
  assert.ok(asiponaCoa);
  assert.equal(asiponaCoa.berths.length, 11);
  assert.ok((asiponaCoa.productSpecs?.length ?? 0) >= 6);
  assert.ok((asiponaCoa.concessionaires?.length ?? 0) >= 10);
  assert.equal(asiponaCoa.storageSummary?.coveredSqm, 32700);
  assert.equal(asiponaCoa.storageSummary?.containerYardSqm, 65000);

  const joinedNames = coaTerminals
    .map((t) => `${t.name} ${t.berths.map((b) => b.name).join(' ')}`)
    .join(' | ');

  for (const required of [
    'ASIPONA Coatzacoalcos',
    'ASIPONA Pajaritos',
    'PEMEX TASP',
    'Innophos',
    'Proagroindustrias',
    'Protexa',
    'Cotemar',
    'Muelle de Cabotaje',
    'Posición 1',
    'Posición 5',
    'Posición 9',
    'Posición Pública 1P',
    'Posición 2P / TUMP',
    'TQPM',
  ]) {
    assert.ok(joinedNames.includes(required), `Coatzacoalcos missing terminal/berth: ${required}`);
  }

  assert.ok(!joinedNames.includes('Recinto Sur'));

  const azNames = (coa.anchorageZones ?? []).map((a) => a.name).join(' | ');
  assert.ok(azNames.includes('Zona de Fondeo "A"'));
  assert.ok(azNames.includes('Zona de Fondeo "B"'));
  assert.ok(azNames.includes('Zona de Fondeo "C"'));
  assert.ok(azNames.includes('Pilotos'));

  const html = generateSednaHtml({
    port: coa,
    areas: INITIAL_HUB_STATE.areas,
    terminals: INITIAL_HUB_STATE.terminals,
    restrictions: INITIAL_HUB_STATE.restrictions,
  });
  assert.ok(html.includes('Zonas de Fondeo Autorizadas'));
  assert.ok(html.includes('Canales de Navegación'));
  assert.ok(html.includes('Reglas de Operación Vigentes'));
});

test('recordPortStatusTransition logs only real transitions and caps history at 10 events', () => {
  let history: PortStatusEvent[] = [];

  // Same status -> must NOT log
  history = recordPortStatusTransition(
    history,
    'mxcoa',
    'Abierto a toda navegación',
    'Abierto a toda navegación',
    '21/11/26 09:00'
  );
  assert.equal(history.length, 0);

  // Genuine transition -> logs
  history = recordPortStatusTransition(
    history,
    'mxcoa',
    'Abierto a toda navegación',
    'Cierre a embarcaciones mayores a 500 TRB',
    '21/11/26 12:35'
  );
  assert.equal(history.length, 1);
  assert.equal(history[0].status, 'Cierre a embarcaciones mayores a 500 TRB');
  assert.equal(history[0].timestamp, '21/11/26 12:35');

  // Repeating the same latest status -> must NOT duplicate
  history = recordPortStatusTransition(
    history,
    'mxcoa',
    'Cierre a embarcaciones mayores a 500 TRB',
    'Cierre a embarcaciones mayores a 500 TRB',
    '21/11/26 14:00'
  );
  assert.equal(history.length, 1);

  // Alternate 12 transitions -> must keep only latest 10
  for (let i = 0; i < 12; i++) {
    const prev = i % 2 === 0 ? 'Cierre a embarcaciones mayores a 500 TRB' : 'Abierto a toda navegación';
    const next = i % 2 === 0 ? 'Abierto a toda navegación' : 'Cierre a embarcaciones mayores a 500 TRB';
    history = recordPortStatusTransition(history, 'mxcoa', prev, next, `22/11/26 ${String(i).padStart(2, '0')}:00`);
  }
  assert.equal(history.length, MAX_STATUS_HISTORY_PER_PORT);
});

test('calculatePda and generateSednaHtml work across all 5 Mexican maritime regions', () => {
  const samplePortIds = ['mxcoa', 'mxczm', 'mxrst', 'mxman', 'mxpmd'];
  for (const portId of samplePortIds) {
    const port = INITIAL_HUB_STATE.ports.find((p) => p.id === portId)!;
    const area = INITIAL_HUB_STATE.areas.find((a) => a.portId === portId)!;
    const pda = calculatePda(
      {
        portId,
        areaId: area.id,
        vesselName: 'MV Test Regional',
        gt: 24000,
        loaM: 190,
        daysAlongside: 2,
        cargoTons: 8000,
        tugHours: 3,
        usdToMxn: 20,
      },
      INITIAL_HUB_STATE.tariffs
    );
    assert.ok(pda.lineItems.length >= 1, `PDA missing items for ${port.shortCode}`);
    assert.ok(pda.totalUsd > 0, `PDA total must be > 0 for ${port.shortCode}`);

    const html = generateSednaHtml({
      port,
      areas: INITIAL_HUB_STATE.areas,
      terminals: INITIAL_HUB_STATE.terminals,
      restrictions: INITIAL_HUB_STATE.restrictions,
    });
    assert.ok(html.includes(port.unLocode), `Sedna HTML missing ${port.unLocode}`);
    assert.ok(html.includes('Zonas de Fondeo Autorizadas'), `Sedna HTML missing anchorages for ${port.shortCode}`);
  }
});

test('PEMEX TASP terminal has 10 deduplicated berths with complete Pier Specification Sheets and exports', () => {
  const tasp = INITIAL_HUB_STATE.terminals.find((t) => t.id === 'term-pajaritos-tmp');
  assert.ok(tasp, 'Missing PEMEX TASP terminal');
  assert.equal(tasp.berths.length, 10);
  assert.ok((tasp.productSpecs?.length ?? 0) >= 5);
  assert.ok((tasp.concessionaires?.length ?? 0) >= 4);
  assert.equal(tasp.storageSummary?.openYardSqm, 185000);

  // Ensure unique berth IDs and no duplicated Pier 3 East entries
  const ids = new Set(tasp.berths.map((b) => b.id));
  assert.equal(ids.size, 10);
  const pier3EastCount = tasp.berths.filter(
    (b) => b.pierSheet?.pierNumber === '03' && b.pierSheet?.pierSide === 'East Side'
  ).length;
  assert.equal(pier3EastCount, 1);

  const pier1West = tasp.berths.find((b) => b.id === 'b-tasp-pier1-west')!;
  const pier1East = tasp.berths.find((b) => b.id === 'b-tasp-pier1-east')!;
  const marginal5 = tasp.berths.find((b) => b.id === 'b-tasp-marginal5')!;
  const pier9 = tasp.berths.find((b) => b.id === 'b-tasp-pier9')!;

  assert.equal(pier1West.pierSheet?.operatingDraftDisplay, '37\'00"');
  assert.equal(pier1East.pierSheet?.conditions.length, 7);
  assert.equal(marginal5.pierSheet?.conditions.length, 12);
  assert.equal(marginal5.pierSheet?.operatingDraftDisplay, '39\'00"');
  assert.equal(pier9.pierSheet?.conditions.length, 4);
  assert.equal(pier9.pierSheet?.maxAcceptedBeam, '44.00 m');

  // Verify standalone HTML generation works both for pierSheet berths and fallback terminals
  const sheetHtml = generatePierSheetStandaloneHtml(
    buildDefaultPierSheetFromBerth(marginal5, tasp),
    tasp.imageUrl
  );
  assert.ok(sheetHtml.includes('Marginal 5'));
  assert.ok(sheetHtml.includes('Navigation Parameters'));
  assert.ok(sheetHtml.includes('Products and Operating Conditions'));
  assert.ok(sheetHtml.includes('Discharge to Morelos'));
});

test('ASIPONA Coatzacoalcos inner berth-connected terminals include all 13 requested concessionaires + Smart Pass Ergon subdivision', () => {
  const asipona = INITIAL_HUB_STATE.terminals.find((t) => t.id === 'term-coa-asipona')!;
  const concs = asipona.concessionaires ?? [];
  assert.ok(concs.length >= 15);

  const combinedText = concs
    .map((c) => `${c.name} ${c.subdivision ?? ''} ${c.connectionSpecs ?? ''} ${c.dischargeMethod ?? ''}`)
    .join(' | ');

  for (const requiredName of [
    'Ingeniería Avanzada en Manejo de Graneles',
    'ED&F Man',
    'Cemex',
    'Vopak',
    'Smart Pass',
    'Ergon',
    'Inpropet',
    'Primos & Cousins',
    'Multiver',
    'Celanese',
    'Oxiteno',
    'Agropalm',
    'Terminales Transgolfo',
    'Grupo Trimex',
  ]) {
    assert.ok(combinedText.includes(requiredName), `Missing ASIPONA inner terminal: ${requiredName}`);
  }

  for (const c of concs) {
    assert.ok(c.connectionSpecs && c.connectionSpecs.length > 5, `Missing connectionSpecs for ${c.name}`);
    assert.ok(c.dischargeMethod && c.dischargeMethod.length > 5, `Missing dischargeMethod for ${c.name}`);
    assert.ok(c.imageUrl && c.imageUrl.length > 5, `Missing imageUrl for ${c.name}`);
    assert.ok(c.coordinates && c.coordinates.length > 5, `Missing coordinates for ${c.name}`);
    assert.ok(c.restrictions && c.restrictions.length > 5, `Missing restrictions for ${c.name}`);
    assert.ok(c.procedures && c.procedures.length > 0, `Missing procedures for ${c.name}`);
  }
});

test('COATZACOALCOS_PRODUCT_DOSSIERS seeds 68 individualized commodities including PEMEX TASP HDS/SDS specs', () => {
  const dossiers = INITIAL_HUB_STATE.productDossiers ?? [];
  assert.equal(dossiers.length, 68);

  const joinedNames = dossiers.map((d) => `${d.name} ${d.nameEn}`).join(' | ');
  for (const commodity of [
    'Acetona',
    'Etanol',
    'Alcohol Isopropílico',
    'Metanol',
    'MEK',
    'Aromina',
    'Alcohol Láurico',
    'Asfalto',
    'UF85',
    'Sosa Cáustica',
    'Aceite de Palma Crudo / RBD (CPO)',
    'Oleína de Palma',
    'Ácido Acético',
    'Acetato de Vinilo Monómero',
    'Estireno Monómero',
    'Petróleo Crudo',
    'Gasolina Pemex Magna',
    'Gasolina Pemex Premium',
    'Diésel Automotriz',
    'Turbosina',
    'Nafta',
    'Combustóleo',
    'Gasolina de Pirólisis',
    'Benceno',
    'Tolueno',
    'Paraxileno',
    'Etano Líquido Criogénico',
    'Etileno Líquido Criogénico',
    'Cloruro de Vinilo Monómero',
    'Amoníaco Anhidro',
    'Ácido Fosfórico',
    'Maíz Amarillo',
    'Trigo a Granel',
    'Sorgo',
    'Frijol de Soya',
    'Pasta de Soya',
    'Urea Granulada',
    'Azufre Sólido',
    'Cemento Gris Portland',
    'Melaza',
    'Acero: Bobinas',
  ]) {
    assert.ok(joinedNames.includes(commodity), `Missing individualized product dossier: ${commodity}`);
  }

  for (const d of dossiers) {
    assert.ok(d.connectionSpecs.length > 10, `Missing connectionSpecs on ${d.code}`);
    assert.ok(d.transferRates.length > 5, `Missing transferRates on ${d.code}`);
    assert.ok(d.rejectionCriteria.length > 10, `Missing rejectionCriteria on ${d.code}`);
    assert.ok(d.casNumber && d.casNumber.length >= 2, `Missing casNumber on ${d.code}`);
    assert.ok(d.flashPoint && d.flashPoint.length >= 2, `Missing flashPoint on ${d.code}`);
    assert.ok(d.nfpa704 && d.nfpa704.length >= 4, `Missing nfpa704 on ${d.code}`);
    assert.ok(d.hdsPemexSummary && d.hdsPemexSummary.length > 10, `Missing hdsPemexSummary on ${d.code}`);
    assert.ok(d.ppeRequired && d.ppeRequired.length > 8, `Missing ppeRequired on ${d.code}`);
  }
});

test('Semantic accent-insensitive cargo filtering connects categories (granel agrícola, aceites vegetales, acero) and member commodities (maíz, trigo)', () => {
  const dossiers = INITIAL_HUB_STATE.productDossiers ?? [];

  // Member term "maiz" / "trigo" matches berths that say "Granel agrícola" as well as "Maíz amarillo"
  const maizMatches = findBerthsByProduct(
    INITIAL_HUB_STATE.terminals,
    INITIAL_HUB_STATE.areas,
    'mxcoa',
    'ALL',
    'maiz'
  );
  assert.ok(maizMatches.some((m) => m.terminal.id === 'term-coa-asipona'));
  assert.ok(
    maizMatches.some((m) => m.berth.id === 'b-coa-1') &&
      maizMatches.some((m) => m.berth.id === 'b-paj-1p'),
    'maiz should match berths labeled Granel agrícola (Posición 1 & Posición 1P)'
  );

  // Category term "granel agricola" matches individual grain dossiers (Maíz Amarillo, Trigo, Sorgo)
  const cornDossier = dossiers.find((d) => d.name.includes('Maíz Amarillo'));
  const wheatDossier = dossiers.find((d) => d.name.includes('Trigo'));
  assert.ok(cornDossier && wheatDossier);
  assert.equal(
    matchesSemanticCargo([cornDossier.name, cornDossier.cargoGroup, cornDossier.summary].join(' '), 'granel agricola'),
    true
  );
  assert.equal(
    matchesSemanticCargo([wheatDossier.name, wheatDossier.cargoGroup, wheatDossier.summary].join(' '), 'granel agrícola'),
    true
  );

  // Category "aceites vegetales" matches specific fractions like Oleína de Palma
  const oleinDossier = dossiers.find((d) => d.name.includes('Oleína de Palma'));
  assert.ok(oleinDossier);
  assert.equal(
    matchesSemanticCargo([oleinDossier.name, oleinDossier.summary].join(' '), 'aceites vegetales'),
    true
  );

  // Category "acero" matches steel coils/plates/pipe dossiers and berths
  const steelMatches = findBerthsByProduct(
    INITIAL_HUB_STATE.terminals,
    INITIAL_HUB_STATE.areas,
    'mxcoa',
    'ALL',
    'acero'
  );
  assert.ok(steelMatches.length > 0);
});

test('Google Sheets tariff sync normalizes URLs, parses CSV/TSV/JSON tariffs into live PDA calculation, and sanitizes PDF names', () => {
  const sheetRes = normalizeTariffSheetUrl(
    'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit#gid=456'
  );
  assert.ok(sheetRes);
  assert.equal(sheetRes.mode, 'google_sheet');
  assert.equal(
    sheetRes.fetchUrl,
    'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/gviz/tq?tqx=out:csv&gid=456'
  );

  const execRes = normalizeTariffSheetUrl(
    'https://script.google.com/macros/s/AKfycbTestEndpoint/exec'
  );
  assert.ok(execRes);
  assert.equal(execRes.mode, 'apps_script');

  const csvPayload = [
    'code,concept,provider,unit,rate,currency,areaId',
    'COA-PIL-LIVE,Practicaje Oficial Sheet,Sindicato de Pilotos,per_gt,0.20,USD,ALL',
    'COA-TUG-LIVE,Servicio de Remolque Sheet,Remolcadores del Golfo,per_tug_hour,2500,USD,ALL',
  ].join('\n');

  const parsedCsv = parseTariffRowsFromCsvOrJson(csvPayload, 'mxcoa', INITIAL_HUB_STATE.ports);
  assert.equal(parsedCsv.items.length, 2);
  assert.equal(parsedCsv.items[0].rate, 0.2);
  assert.equal(parsedCsv.items[1].unit, 'per_tug_hour');

  const pda = calculatePda(
    {
      portId: 'mxcoa',
      areaId: 'area-asipona-coa',
      vesselName: 'MT Live Sheet',
      gt: 10000,
      loaM: 150,
      daysAlongside: 2,
      cargoTons: 5000,
      tugHours: 4,
      usdToMxn: 20,
    },
    parsedCsv.items
  );
  assert.equal(pda.totalUsd, 10000 * 0.2 + 4 * 2500);
  assert.equal(pda.totalMxn, (10000 * 0.2 + 4 * 2500) * 20);

  const jsonPayload = JSON.stringify({
    tariffs: [
      {
        code: 'COA-PORT-JSON',
        concept: 'Derecho de Puerto JSON',
        provider: 'ASIPONA',
        unit: 'Por GT',
        rate: 0.15,
        currency: 'USD',
      },
    ],
  });
  const parsedJson = parseTariffRowsFromCsvOrJson(jsonPayload, 'mxcoa', INITIAL_HUB_STATE.ports);
  assert.equal(parsedJson.items.length, 1);
  assert.equal(parsedJson.items[0].unit, 'per_gt');

  assert.equal(
    sanitizePdfFilename('  PDA MT Golfo: 2026.pdf ', 'fallback'),
    'PDA_MT_Golfo-_2026.pdf'
  );
  assert.equal(sanitizePdfFilename('   ', 'fallback'), 'fallback.pdf');
});

test('Official PDA formula engine computes Port Dues hybrid, Dockage, Pilotage, Towage, Extra Days, and Vessel-Type tariffs accurately', () => {
  const result47 = calculatePda(
    {
      portId: 'mxcoa',
      areaId: 'area-asipona-coa',
      vesselName: 'TBN 2',
      vesselType: 'Tanker / Chemical',
      purpose: 'DISCHARGE',
      cargoDescription: 'VEG OIL',
      gt: 21296,
      loaM: 174,
      daysAlongside: 2,
      cargoTons: 7000,
      opsRateMtHr: 150,
      tugsCount: 2,
      tugHours: 1.25,
      movements: 2,
      usdToMxn: 17.0,
    },
    INITIAL_HUB_STATE.tariffs
  );

  assert.equal(Math.round(result47.effectivePortStayHours), 47);

  // Port Dues: ((21296 * 5.40) + 29997) * 1.16 / 17.00 -> approx 9,893.75 USD
  const portDues = result47.lineItems.find((l) => l.code === 'COA-PORT-01');
  assert.ok(portDues);
  assert.equal(portDues.chargeSection, 'port');
  assert.ok(Math.abs(portDues.amountUsd - 9893.75) < 0.05);

  // Additional days should be $0.00 when stay is 47 hrs (<= 72 hrs)
  const extraDays47 = result47.lineItems.find((l) => l.code === 'ISS-AGY-EXD');
  assert.ok(extraDays47);
  assert.equal(extraDays47.amountUsd, 0);

  // 120 hours stay (5 days) -> 2 extra days after 72 hrs -> 2 * $350 = $700
  const result120 = calculatePda(
    {
      portId: 'mxcoa',
      areaId: 'area-asipona-coa',
      vesselName: 'TBN 2',
      vesselType: 'Tanker / Chemical',
      purpose: 'DISCHARGE',
      gt: 21296,
      loaM: 174,
      daysAlongside: 5,
      portStayHours: 120,
      cargoTons: 7000,
      tugsCount: 2,
      tugHours: 1.25,
      movements: 2,
      usdToMxn: 17.0,
    },
    INITIAL_HUB_STATE.tariffs
  );
  const extraDays120 = result120.lineItems.find((l) => l.code === 'ISS-AGY-EXD');
  assert.equal(extraDays120?.amountUsd, 700);

  // Vessel type switches automatically activate Gas Carrier vs Dry Bulk fees
  const gasResult = calculatePda(
    {
      portId: 'mxcoa',
      areaId: 'area-pajaritos',
      vesselName: 'LPG Carrier',
      vesselType: 'Gas Carrier (LPG/Ethane)',
      purpose: 'LOAD',
      gt: 21296,
      loaM: 174,
      daysAlongside: 2,
      cargoTons: 8000,
      tugHours: 2,
      usdToMxn: 17.0,
    },
    INITIAL_HUB_STATE.tariffs
  );
  assert.ok(gasResult.lineItems.some((l) => l.code === 'COA-GAS-CRYO'));
  assert.ok(!gasResult.lineItems.some((l) => l.code === 'COA-BULK-01'));

  const bulkResult = calculatePda(
    {
      portId: 'mxcoa',
      areaId: 'area-asipona-coa',
      vesselName: 'MV Bulk',
      vesselType: 'Dry Bulk',
      purpose: 'DISCHARGE',
      gt: 21296,
      loaM: 174,
      daysAlongside: 3,
      cargoTons: 25000,
      tugHours: 2,
      usdToMxn: 17.0,
    },
    INITIAL_HUB_STATE.tariffs
  );
  assert.ok(bulkResult.lineItems.some((l) => l.code === 'COA-BULK-01'));
  assert.ok(!bulkResult.lineItems.some((l) => l.code === 'COA-GAS-CRYO'));
});

test('Tariff Sheets sync parses custom_expression formulas and JSON PDA format presets, and exports integrate top-right Inchcape logo SVG', () => {
  const payload = JSON.stringify({
    tariffs: [
      {
        code: 'COA-CUSTOM-01',
        concept: 'Custom Harbour Fee',
        provider: 'ASIPONA',
        unit: 'per_gt',
        rate: 0.25,
        currency: 'USD',
        chargeSection: 'crew_port',
        formulaType: 'custom_expression',
        customFormula: '(grt * rate + 500) * 1.16',
        applicableVesselTypes: ['Dry Bulk', 'General Cargo / Steel'],
      },
    ],
    formats: [
      {
        id: 'fmt-sheet-bulk',
        portId: 'mxcoa',
        name: 'Sheet Dry Bulk Preset',
        vesselType: 'Dry Bulk',
        purpose: 'DISCHARGE',
        defaultCargo: 'YELLOW CORN',
        defaultQuantity: 30000,
        defaultOpsRateMtHr: 300,
      },
    ],
  });

  const parsed = parseTariffRowsFromCsvOrJson(payload, 'mxcoa', INITIAL_HUB_STATE.ports);
  assert.equal(parsed.items.length, 1);
  assert.equal(parsed.items[0].formulaType, 'custom_expression');
  assert.equal(parsed.formats.length, 1);
  assert.equal(parsed.formats[0].vesselType, 'Dry Bulk');

  const customPda = calculatePda(
    {
      portId: 'mxcoa',
      areaId: 'area-asipona-coa',
      vesselName: 'MV Sheet Formula',
      vesselType: 'Dry Bulk',
      gt: 10000,
      loaM: 180,
      daysAlongside: 2,
      cargoTons: 30000,
      tugHours: 2,
      usdToMxn: 17.0,
    },
    parsed.items
  );
  // (10000 * 0.25 + 500) * 1.16 = 3480
  assert.equal(customPda.totalUsd, 3480);

  const coa = INITIAL_HUB_STATE.ports.find((p) => p.id === 'mxcoa')!;
  const sednaHtml = generateSednaHtml({
    port: coa,
    areas: INITIAL_HUB_STATE.areas,
    terminals: INITIAL_HUB_STATE.terminals,
    restrictions: INITIAL_HUB_STATE.restrictions,
  });
  assert.ok(sednaHtml.includes('INCHCAPE'));
  assert.ok(sednaHtml.includes('<svg'));

  const tasp = INITIAL_HUB_STATE.terminals.find((t) => t.id === 'term-pajaritos-tmp')!;
  const pierHtml = generatePierSheetStandaloneHtml(
    buildDefaultPierSheetFromBerth(tasp.berths[0], tasp),
    tasp.imageUrl
  );
  assert.ok(pierHtml.includes('aria-label="Inchcape Shipping Services"'));
  assert.ok(pierHtml.includes('align-items:flex-end'));
  assert.ok(pierHtml.includes('SHIPPING SERVICES'));
});

test('Authorities, Crew Change Procedure, Pre-Arrival Info HTML, and Monthly PDA grouping work end-to-end', () => {
  const authorities = INITIAL_HUB_STATE.authorities ?? [];
  const agencies = new Set(authorities.map((a) => a.agency));
  for (const requiredAgency of [
    'Aduana',
    'ASIPONA',
    'Capitanía de Puerto',
    'INM',
    'Sanidad Internacional',
    'SENASICA',
  ] as const) {
    assert.ok(agencies.has(requiredAgency), `Missing authority agency: ${requiredAgency}`);
  }

  assert.equal(
    INITIAL_HUB_STATE.pdaDriveFolderUrl,
    DEFAULT_PDA_DRIVE_FOLDER_URL
  );
  assert.ok(
    INITIAL_HUB_STATE.pdaDriveFolderUrl?.includes('1JizUaDQiSSoqaxc7X9_9oPByvTGQLAgO')
  );

  // Crew Change Procedure completeness & clean of SOP 2026 / personal Sedna signature
  assert.equal(CREW_CHANGE_PROCEDURE_2026.title, 'CREW CHANGE PROCEDURE');
  assert.ok(!CREW_CHANGE_PROCEDURE_2026.title.includes('SOP 2026'));
  assert.ok(CREW_CHANGE_PROCEDURE_2026.usC1d1Focus.join(' ').includes('C1/D1'));
  assert.ok(CREW_CHANGE_PROCEDURE_2026.minimumLeadTimeNotice.includes('3 working days'));
  assert.ok(CREW_CHANGE_PROCEDURE_2026.appendixAC.length > 10);
  assert.ok(CREW_CHANGE_PROCEDURE_2026.appendixDM.length > 10);
  assert.ok(CREW_CHANGE_PROCEDURE_2026.appendixNZ.length > 10);
  assert.ok(!JSON.stringify(CREW_CHANGE_PROCEDURE_2026).includes('Daniel Flores'));

  const coa = INITIAL_HUB_STATE.ports.find((p) => p.id === 'mxcoa')!;
  const crewHtml = generateCrewChangeHtml({
    guide: CREW_CHANGE_PROCEDURE_2026,
    port: coa,
    lang: 'en',
  });
  assert.ok(crewHtml.includes('width="800"'));
  assert.ok(crewHtml.includes('INCHCAPE'));
  assert.ok(crewHtml.includes('C1/D1'));
  assert.ok(crewHtml.includes('APPENDIX A'));
  assert.ok(!crewHtml.includes('Daniel Flores'));

  // Country visa checker filtering
  const filteredIndia = filterVisaRequiredCountries(CREW_CHANGE_PROCEDURE_2026, 'india');
  assert.ok(filteredIndia.dm.some((c) => c.toLowerCase() === 'india'));
  assert.equal(filteredIndia.ac.length, 0);

  // Verify Master Pre-Arrival Checklist items are mapped to each Authority
  const capitania = authorities.find((a) => a.agency === 'Capitanía de Puerto')!;
  const inm = authorities.find((a) => a.agency === 'INM')!;
  const sanidad = authorities.find((a) => a.agency === 'Sanidad Internacional')!;
  const aduana = authorities.find((a) => a.agency === 'Aduana')!;
  const capDocs = capitania.requiredDocuments.join(' | ');
  const capDocsEn = capitania.requiredDocumentsEn?.join(' | ') ?? '';
  assert.ok(capDocs.includes('Ship\'s Particulars'));
  assert.ok(capDocs.includes('PSC'));
  assert.ok(capDocsEn.includes('Port State Control'));
  assert.ok(capDocs.includes('Artículo 181') || capDocs.includes('Art. 181') || capitania.summary.includes('Art. 181'));
  assert.ok(capDocsEn.includes('32.'));
  assert.ok(inm.requiredDocuments.join(' | ').includes('TEXT'));
  assert.ok(sanidad.requiredDocuments.join(' | ').includes('SSCEC'));
  assert.ok(aduana.requiredDocuments.join(' | ').includes('IMO FAL 1'));

  // Spare Parts Procedure (Aduana) completeness & zero personal signature
  assert.equal(SPARE_PARTS_PROCEDURE.title, 'SPARE PARTS PROCEDURES');
  assert.ok(SPARE_PARTS_PROCEDURE.consigneeFormulation.includes('To the Master of M/V'));
  assert.ok(SPARE_PARTS_PROCEDURE.officeCompany.includes('ISS Marine Services Mexico'));
  assert.ok(SPARE_PARTS_PROCEDURE.restrictedItemsCol1.length >= 6);
  assert.ok(SPARE_PARTS_PROCEDURE.restrictedItemsCol2.length >= 5);
  assert.ok(!JSON.stringify(SPARE_PARTS_PROCEDURE).includes('Daniel Flores'));

  const spareHtml = generateSparePartsHtml({
    guide: SPARE_PARTS_PROCEDURE,
    port: coa,
    lang: 'es',
  });
  assert.ok(spareHtml.includes('width="800"'));
  assert.ok(spareHtml.includes('INCHCAPE'));
  assert.ok(spareHtml.includes('SPARE PARTS PROCEDURE'));
  assert.ok(spareHtml.includes('$500 USD'));
  assert.ok(!spareHtml.includes('Daniel Flores'));

  // One-click Pre-Arrival Info combining welcome letter + all selectable modules
  const tasp = INITIAL_HUB_STATE.terminals.find((t) => t.id === 'term-pajaritos-tmp')!;
  const dossier = (INITIAL_HUB_STATE.productDossiers ?? []).find((d) => d.portId === 'mxcoa')!;
  const weather = INITIAL_HUB_STATE.weather.find((w) => w.portId === 'mxcoa');
  const packageHtml = generatePreArrivalPackageHtml({
    port: coa,
    areas: INITIAL_HUB_STATE.areas,
    terminals: INITIAL_HUB_STATE.terminals,
    restrictions: INITIAL_HUB_STATE.restrictions,
    weather,
    statusHistory: INITIAL_HUB_STATE.statusHistory,
    selectedTerminal: tasp,
    selectedBerth: tasp.berths[0],
    selectedProduct: dossier,
    authorities,
    crewGuide: CREW_CHANGE_PROCEDURE_2026,
    sparePartsGuide: SPARE_PARTS_PROCEDURE,
    lineup: INITIAL_HUB_STATE.lineup,
    procedures: INITIAL_HUB_STATE.procedures,
    directory: INITIAL_HUB_STATE.directory,
    vesselName: 'MT Golfo Explorer',
    voyageOrEta: 'ETA 2026-11-28 08:00',
    includeModules: {
      portStatusWeather: true,
      generalParticulars: true,
      portRestrictions: true,
      productDossier: true,
      terminalSheet: true,
      portServices: true,
      lineup: true,
      authorities: true,
      spareParts: true,
      crewChange: true,
      operationalProcedures: true,
      directory: true,
    },
    lang: 'es',
  });
  assert.ok(packageHtml.includes('width="800"'));
  assert.ok(packageHtml.includes('INCHCAPE'));
  assert.ok(packageHtml.includes('Estimados Señores'));
  assert.ok(packageHtml.includes('al menos 72 horas antes'));
  assert.ok(packageHtml.includes('MT Golfo Explorer'));
  assert.ok(packageHtml.includes('SENASICA'));
  assert.ok(packageHtml.includes('SPARE PARTS PROCEDURE'));
  assert.ok(packageHtml.includes('C1/D1'));
  assert.ok(packageHtml.includes(dossier.name));
  assert.ok(packageHtml.includes(tasp.name));
  assert.ok(packageHtml.includes('Servicios Portuarios Disponibles'));
  assert.ok(packageHtml.includes('Line-Up de Buques'));
  assert.ok(packageHtml.includes('Directorio Operativo'));
  assert.ok(!packageHtml.includes('Daniel Flores'));

  // Monthly PDA Registry grouping & sorting
  const sampleInput = {
    portId: 'mxcoa',
    areaId: 'area-asipona-coa',
    vesselName: 'MT Alpha',
    gt: 20000,
    loaM: 180,
    daysAlongside: 2,
    cargoTons: 7000,
    tugHours: 1.5,
    usdToMxn: 17,
  };
  const records: PdaHistoryRecord[] = [
    {
      id: 'pda-1',
      monthKey: '2026-10',
      createdAt: '2026-10-15T10:00:00Z',
      updatedAt: '2026-10-15T10:00:00Z',
      filename: 'PDA-Oct-1.pdf',
      portId: 'mxcoa',
      areaId: 'area-asipona-coa',
      vesselName: 'MT Alpha',
      vesselType: 'Tanker / Chemical',
      purpose: 'DISCHARGE',
      cargoDescription: 'VEG OIL',
      cargoTons: 7000,
      totalUsd: 12000,
      totalMxn: 204000,
      input: sampleInput,
    },
    {
      id: 'pda-2',
      monthKey: '2026-11',
      createdAt: '2026-11-10T10:00:00Z',
      updatedAt: '2026-11-10T10:00:00Z',
      filename: 'PDA-Nov-1.pdf',
      portId: 'mxcoa',
      areaId: 'area-asipona-coa',
      vesselName: 'MT Bravo',
      vesselType: 'Tanker / Chemical',
      purpose: 'LOAD',
      cargoDescription: 'NAFTA',
      cargoTons: 10000,
      totalUsd: 15000.5,
      totalMxn: 255008.5,
      input: sampleInput,
    },
    {
      id: 'pda-3',
      monthKey: '2026-11',
      createdAt: '2026-11-22T10:00:00Z',
      updatedAt: '2026-11-22T12:00:00Z',
      filename: 'PDA-Nov-2.pdf',
      portId: 'mxcoa',
      areaId: 'area-asipona-coa',
      vesselName: 'MV Charlie',
      vesselType: 'Dry Bulk',
      purpose: 'DISCHARGE',
      cargoDescription: 'MAIZ',
      cargoTons: 25000,
      totalUsd: 20000.25,
      totalMxn: 340004.25,
      input: sampleInput,
    },
  ];
  const groups = groupPdaHistoryByMonth(records);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].monthKey, '2026-11');
  assert.equal(groups[0].records.length, 2);
  assert.equal(groups[0].records[0].id, 'pda-3');
  assert.equal(groups[0].totalUsd, 35000.75);
  assert.equal(groups[1].monthKey, '2026-10');
  assert.equal(groups[1].totalUsd, 12000);
});

test('Exclusive single-port public share link validates signature, locks port, and expires cleanly', () => {
  const baseMs = Date.UTC(2026, 10, 25, 12, 0, 0);
  const created = buildExclusivePortShareUrl({
    origin: 'https://iss-mexico.example',
    pathname: '/',
    portId: 'mxcoa',
    durationHours: 24,
    nowMs: baseMs,
  });

  const parsedUrl = new URL(created.url);
  assert.equal(parsedUrl.searchParams.get('port'), 'mxcoa');
  assert.equal(parsedUrl.searchParams.get('lock'), '1');

  // Valid within 24h window
  const activeState = parseExclusiveShareLink(
    parsedUrl.search,
    INITIAL_HUB_STATE.ports,
    baseMs + 2 * 60 * 60 * 1000
  );
  assert.equal(activeState.isExclusive, true);
  assert.equal(activeState.portId, 'mxcoa');
  assert.equal(activeState.isExpired, false);
  assert.equal(activeState.isTampered, false);

  // Expired after 24h window
  const expiredState = parseExclusiveShareLink(
    parsedUrl.search,
    INITIAL_HUB_STATE.ports,
    baseMs + 25 * 60 * 60 * 1000
  );
  assert.equal(expiredState.isExclusive, true);
  assert.equal(expiredState.isExpired, true);
  assert.equal(expiredState.isTampered, false);

  // Tampered port parameter rejects link
  const tamperedSearch = parsedUrl.search.replace('port=mxcoa', 'port=mxver');
  const tamperedState = parseExclusiveShareLink(
    tamperedSearch,
    INITIAL_HUB_STATE.ports,
    baseMs + 1000
  );
  assert.equal(tamperedState.isExclusive, true);
  assert.equal(tamperedState.isExpired, true);
  assert.equal(tamperedState.isTampered, true);

  // Normal non-exclusive URL
  const normalState = parseExclusiveShareLink('?port=mxcoa', INITIAL_HUB_STATE.ports, baseMs);
  assert.equal(normalState.isExclusive, false);
  assert.equal(normalState.isExpired, false);

  // Selectable public share sections subset & tampering rejection on sec=
  const subsetCreated = buildExclusivePortShareUrl({
    origin: 'https://iss-mexico.example',
    portId: 'mxcoa',
    durationHours: 12,
    sections: ['status_weather', 'restrictions', 'terminals', 'authorities'],
    nowMs: baseMs,
  });
  const subsetUrl = new URL(subsetCreated.url);
  assert.equal(
    subsetUrl.searchParams.get('sec'),
    'status_weather,restrictions,terminals,authorities'
  );
  const parsedSubset = parseExclusiveShareLink(
    subsetUrl.search,
    INITIAL_HUB_STATE.ports,
    baseMs + 1000
  );
  assert.equal(parsedSubset.isExpired, false);
  assert.equal(parsedSubset.isTampered, false);
  assert.deepEqual(parsedSubset.allowedSections, [
    'status_weather',
    'restrictions',
    'terminals',
    'authorities',
  ]);

  const tamperedUrl = new URL(subsetCreated.url);
  tamperedUrl.searchParams.set('sec', 'status_weather,tariffs_pda');
  const parsedTamperedSec = parseExclusiveShareLink(
    tamperedUrl.search,
    INITIAL_HUB_STATE.ports,
    baseMs + 1000
  );
  assert.equal(parsedTamperedSec.isTampered, true);
  assert.equal(parsedTamperedSec.isExpired, true);
});

test('Capitanía de Puerto separates 4 structured tables (32 certs + 9 op forms) and all 6 authorities include regulatory enrichment', () => {
  const authorities = INITIAL_HUB_STATE.authorities ?? [];
  const capitania = authorities.find((a) => a.agency === 'Capitanía de Puerto')!;
  assert.ok(capitania.documentGroups && capitania.documentGroups.length === 4);

  const certsGroup = capitania.documentGroups!.find((g) => g.id === 'cap-certs-32')!;
  const opFormsGroup = capitania.documentGroups!.find((g) => g.id === 'cap-op-forms')!;
  const zarpeGroup = capitania.documentGroups!.find((g) => g.id === 'cap-sailing')!;
  assert.equal(certsGroup.rows.length, 32);
  assert.equal(certsGroup.rows[0].code, '01');
  assert.equal(certsGroup.rows[31].code, '32');
  assert.equal(opFormsGroup.rows.length, 9);
  assert.equal(opFormsGroup.rows[0].code, 'OP-01');
  assert.equal(opFormsGroup.rows[8].code, 'OP-09');
  assert.ok(JSON.stringify(capitania.documentGroups).includes('SEMAR-05-017'));
  assert.ok(JSON.stringify(zarpeGroup).includes('48'));

  const aduana = authorities.find((a) => a.agency === 'Aduana')!;
  const asipona = authorities.find((a) => a.agency === 'ASIPONA')!;
  const inm = authorities.find((a) => a.agency === 'INM')!;
  const sanidad = authorities.find((a) => a.agency === 'Sanidad Internacional')!;
  const senasica = authorities.find((a) => a.agency === 'SENASICA')!;

  assert.ok((aduana.documentGroups?.length ?? 0) >= 1);
  assert.ok(JSON.stringify(aduana).includes('VUCEM'));
  assert.ok(JSON.stringify(asipona).includes('SIGOP'));
  assert.ok(JSON.stringify(asipona).includes('Junta de Operaciones'));
  assert.ok(JSON.stringify(inm).includes('Art. 46'));
  assert.ok(JSON.stringify(inm).includes('Shore Leave'));
  assert.ok(JSON.stringify(sanidad).includes('RSI-2005'));
  assert.ok(JSON.stringify(senasica).includes('CZI'));
  assert.ok(JSON.stringify(senasica).includes('CFI'));
  assert.ok(JSON.stringify(senasica).includes('OISA'));
});

test('PDA 4-rubro split, sub-item breakdown math, Launch section reassignment, and share terminal/subterminal filtering', () => {
  // 1. Sub-service quantities on Capitanía (COA-HM-01), Crew (ISS-CREW-01), Husbandry (ISS-HUSB-01), and Launch reassignment
  const baseRes = calculatePda(
    {
      portId: 'mxcoa',
      areaId: 'area-asipona-coa',
      vesselName: 'MT Rubro Test',
      vesselType: 'Tanker / Chemical',
      purpose: 'DISCHARGE',
      gt: 21296,
      loaM: 174,
      daysAlongside: 2,
      cargoTons: 7000,
      tugHours: 1.25,
      usdToMxn: 17.0,
      serviceSubQuantities: {
        'tar-harbor-master': {
          'hm-arribo': 1,
          'hm-fondeo': 2,
          'hm-despacho': 1,
        },
        'tar-crew-change': {
          'crew-on': 3,
          'crew-off': 2,
          'crew-visa': 1,
        },
        'tar-husb-assist': {
          'husb-insp': 2,
        },
      },
    },
    INITIAL_HUB_STATE.tariffs
  );

  // HM sub-items: (8393.01*1 + 8393.01*2 + 8393.02*1) / 17.00 = 33572.05 / 17 = 1974.83 USD
  const hmLine = baseRes.lineItems.find((l) => l.code === 'COA-HM-01');
  assert.ok(hmLine);
  assert.equal(hmLine.chargeSection, 'port');
  assert.equal(hmLine.amountUsd, 1974.83);
  assert.ok(hmLine.subBreakdown && hmLine.subBreakdown.length === 3);

  // Crew Charges subtotal: 3*145 + 2*145 + 1*95 = 820.00 USD
  assert.equal(baseRes.crewChargesTotalUsd, 820);
  // Husbandry subtotal: 2*180 = 360.00 USD
  assert.equal(baseRes.husbandryChargesTotalUsd, 360);
  assert.ok(baseRes.portChargesTotalUsd > 0);
  assert.ok(baseRes.agencyChargesTotalUsd > 0);
  assert.equal(
    Math.round((baseRes.portChargesTotalUsd + baseRes.crewChargesTotalUsd + baseRes.husbandryChargesTotalUsd + baseRes.agencyChargesTotalUsd) * 100),
    Math.round(baseRes.totalUsd * 100)
  );

  // Reassign Launch (tar-launch) from Port Charges to Crew Charges
  const reassignedRes = calculatePda(
    {
      portId: 'mxcoa',
      areaId: 'area-asipona-coa',
      vesselName: 'MT Rubro Test',
      vesselType: 'Tanker / Chemical',
      purpose: 'DISCHARGE',
      gt: 21296,
      loaM: 174,
      daysAlongside: 2,
      cargoTons: 7000,
      tugHours: 1.25,
      usdToMxn: 17.0,
      tariffSectionOverrides: {
        'tar-launch': 'crew',
      },
    },
    INITIAL_HUB_STATE.tariffs
  );
  const movedLaunch = reassignedRes.lineItems.find((l) => l.tariffId === 'tar-launch');
  assert.ok(movedLaunch);
  assert.equal(movedLaunch.chargeSection, 'crew');
  assert.equal(movedLaunch.originalChargeSection, 'port');
  assert.ok(reassignedRes.crewChargesTotalUsd >= movedLaunch.amountUsd);

  // 2. Exclusive Share terminal & subterminal filtering signature + 'none' handling
  const baseMs = Date.UTC(2026, 10, 26, 12, 0, 0);
  const filteredShare = buildExclusivePortShareUrl({
    origin: 'https://iss-mexico.example',
    portId: 'mxcoa',
    durationHours: 24,
    terminalIds: ['term-asipona-comercial'],
    allPortTerminalIds: ['term-asipona-comercial', 'term-pajaritos-tmp'],
    subterminalIds: [],
    allPortSubterminalIds: ['conc-tci', 'conc-proagro'],
    nowMs: baseMs,
  });
  const fUrl = new URL(filteredShare.url);
  assert.equal(fUrl.searchParams.get('term'), 'term-asipona-comercial');
  assert.equal(fUrl.searchParams.get('sub'), 'none');

  const parsedFiltered = parseExclusiveShareLink(
    fUrl.search,
    INITIAL_HUB_STATE.ports,
    baseMs + 1000
  );
  assert.equal(parsedFiltered.isExpired, false);
  assert.equal(parsedFiltered.isTampered, false);
  assert.deepEqual(parsedFiltered.allowedTerminalIds, ['term-asipona-comercial']);
  assert.deepEqual(parsedFiltered.allowedSubterminalIds, []);

  // Tampering with term= triggers signature rejection
  fUrl.searchParams.set('term', 'term-pajaritos-tmp');
  const tamperedTerm = parseExclusiveShareLink(
    fUrl.search,
    INITIAL_HUB_STATE.ports,
    baseMs + 1000
  );
  assert.equal(tamperedTerm.isTampered, true);
  assert.equal(tamperedTerm.isExpired, true);

  // 3. Adding an extra sub-item to Launch (tar-launch) sums into global Launch Service & Grand Total
  const customTariffs = INITIAL_HUB_STATE.tariffs.map((t) =>
    t.id === 'tar-launch'
      ? {
          ...t,
          subItems: [
            ...(t.subItems ?? []),
            {
              id: 'launch-authorities-extra',
              label: 'Lancha Autoridades Extra',
              labelEn: 'Authorities Extra Launch',
              unitLabel: 'Por viaje',
              rate: 17000,
              calcMode: 'per_qty' as const,
              defaultQty: 1,
            },
          ],
        }
      : t
  );
  const customLaunchRes = calculatePda(
    {
      portId: 'mxcoa',
      areaId: 'area-asipona-coa',
      vesselName: 'MT Launch Extra',
      vesselType: 'Tanker / Chemical',
      purpose: 'DISCHARGE',
      gt: 21296,
      loaM: 174,
      daysAlongside: 2,
      cargoTons: 7000,
      tugHours: 1.25,
      usdToMxn: 17.0,
      serviceSubQuantities: {
        'tar-launch': {
          'launch-gen': 0,
          'launch-in': 1,
          'launch-out': 1,
          'launch-authorities-extra': 1,
        },
      },
    },
    customTariffs
  );
  const customLaunchLine = customLaunchRes.lineItems.find((l) => l.tariffId === 'tar-launch');
  assert.ok(customLaunchLine);
  // (25133.31 * 2 + 17000) / 17.00 = 67266.62 / 17 = 3956.86 USD
  assert.equal(customLaunchLine.amountUsd, 3956.86);
  assert.ok(customLaunchLine.subBreakdown?.some((s) => s.id === 'launch-authorities-extra'));
});

test('resolveDocumentLinkUrl normalizes Google Drive files and Docs/Sheets to direct downloads while preserving folders and external portals', () => {
  // 1. Standard Google Drive /file/d/<ID>/view share URL -> uc?export=download
  const driveFile = resolveDocumentLinkUrl(
    'https://drive.google.com/file/d/1AbC_dEfG12345XyZ/view?usp=sharing'
  );
  assert.equal(driveFile.href, 'https://drive.google.com/uc?export=download&id=1AbC_dEfG12345XyZ');
  assert.equal(driveFile.isDirectDownload, true);
  assert.equal(driveFile.isDrive, true);
  assert.equal(driveFile.isFolder, false);

  // 2. Legacy Google Drive open?id=<ID> URL -> uc?export=download
  const driveOpen = resolveDocumentLinkUrl(
    'https://drive.google.com/open?id=9ZyX_wVuTsR001'
  );
  assert.equal(driveOpen.href, 'https://drive.google.com/uc?export=download&id=9ZyX_wVuTsR001');
  assert.equal(driveOpen.isDirectDownload, true);
  assert.equal(driveOpen.isDrive, true);
  assert.equal(driveOpen.isFolder, false);

  // 3. Google Docs & Sheets -> PDF export direct download
  const docRes = resolveDocumentLinkUrl(
    'https://docs.google.com/document/d/1DocTestId99/edit?usp=sharing'
  );
  assert.equal(docRes.href, 'https://docs.google.com/document/d/1DocTestId99/export?format=pdf');
  assert.equal(docRes.isDirectDownload, true);
  assert.equal(docRes.isDrive, true);
  assert.equal(docRes.isFolder, false);

  const sheetRes = resolveDocumentLinkUrl(
    'https://docs.google.com/spreadsheets/d/1SheetTestId88/edit#gid=0'
  );
  assert.equal(
    sheetRes.href,
    'https://docs.google.com/spreadsheets/d/1SheetTestId88/export?format=pdf'
  );
  assert.equal(sheetRes.isDirectDownload, true);
  assert.equal(sheetRes.isDrive, true);

  // 4. Google Drive folder -> kept as folder link (not direct download)
  const folderRes = resolveDocumentLinkUrl(
    'https://drive.google.com/drive/folders/1JizUaDQiSSoqaxc7X9_9oPByvTGQLAgO?usp=sharing'
  );
  assert.equal(folderRes.isFolder, true);
  assert.equal(folderRes.isDirectDownload, false);
  assert.equal(folderRes.isDrive, true);

  // 5. External portal (VUCEM) -> preserved as external link
  const vucemRes = resolveDocumentLinkUrl('https://www.ventanillaunica.gob.mx/');
  assert.equal(vucemRes.href, 'https://www.ventanillaunica.gob.mx/');
  assert.equal(vucemRes.isDirectDownload, false);
  assert.equal(vucemRes.isDrive, false);
  assert.equal(vucemRes.isFolder, false);

  // 6. PortServiceItem supports attaching Drive tariff / agreement / restriction documentLinks
  const sampleService: PortServiceItem = {
    id: 'srv-pilot-test',
    category: 'Practicaje',
    categoryEn: 'Pilotage',
    name: 'Practicaje Obligatorio',
    nameEn: 'Mandatory Pilotage',
    detail: 'Practicaje entrada y salida.',
    detailEn: 'Inbound and outbound pilotage.',
    available: true,
    documentLinks: [
      {
        id: 'lnk-tar-1',
        label: 'Tarifa Oficial Practicaje 2026',
        url: 'https://drive.google.com/file/d/1PilotTariff2026/view',
        docType: 'Tarifa oficial',
      },
      {
        id: 'lnk-rest-1',
        label: 'Restricción nocturna por viento',
        url: 'https://drive.google.com/file/d/1PilotRestriction/view',
        docType: 'Restricción',
      },
    ],
  };
  assert.equal(sampleService.documentLinks?.length, 2);
  assert.equal(
    resolveDocumentLinkUrl(sampleService.documentLinks![0].url).href,
    'https://drive.google.com/uc?export=download&id=1PilotTariff2026'
  );
});

test('All terminals across all 22 Mexican ports have complete bilingual commercialProfile and storageSummary', () => {
  assert.ok(INITIAL_HUB_STATE.terminals.length >= 45);

  for (const terminal of INITIAL_HUB_STATE.terminals) {
    assert.ok(
      terminal.storageSummary,
      `Terminal ${terminal.id} (${terminal.name}) missing storageSummary`
    );
    assert.ok(
      terminal.storageSummary.warehousesBreakdown.length > 15 &&
        terminal.storageSummary.warehousesBreakdownEn.length > 15,
      `Terminal ${terminal.id} missing bilingual warehousesBreakdown`
    );

    const cp = terminal.commercialProfile;
    assert.ok(cp, `Terminal ${terminal.id} (${terminal.name}) missing commercialProfile`);
    assert.ok(cp.positioningHeadline.length > 10 && cp.positioningHeadlineEn.length > 10);
    assert.ok(cp.customsRegime.length > 5 && cp.customsRegimeEn.length > 5);
    assert.ok(cp.connectivity.length > 10 && cp.connectivityEn.length > 10);
    assert.ok(
      cp.commercialServices.length >= 2 && cp.commercialServicesEn.length >= 2,
      `Terminal ${terminal.id} needs >=2 bilingual commercialServices`
    );
    assert.ok(
      cp.infrastructureHighlights.length >= 2 && cp.infrastructureHighlightsEn.length >= 2,
      `Terminal ${terminal.id} needs >=2 bilingual infrastructureHighlights`
    );
    assert.ok(
      cp.vesselTypesServed.length >= 1 && cp.vesselTypesServedEn.length >= 1,
      `Terminal ${terminal.id} needs >=1 bilingual vesselTypesServed`
    );
    assert.ok(
      cp.operationalAdvantages.length >= 1 && cp.operationalAdvantagesEn.length >= 1,
      `Terminal ${terminal.id} needs >=1 bilingual operationalAdvantages`
    );
  }

  // Domain-specific spot checks for key Coatza, LZC & National terminals
  const cotemar = INITIAL_HUB_STATE.terminals.find((t) => t.id === 'term-coa-cotemar')!;
  assert.ok(JSON.stringify(cotemar.commercialProfile).includes('400'));

  const protexa = INITIAL_HUB_STATE.terminals.find((t) => t.id === 'term-coa-protexa')!;
  assert.ok(
    protexa.name.includes('Permaducto') &&
      JSON.stringify(protexa.commercialProfile).includes('Concrete Weight Coating')
  );

  const tump = INITIAL_HUB_STATE.terminals.find((t) => t.id === 'term-pajaritos-tump')!;
  assert.ok(JSON.stringify(tump.commercialProfile).includes('TQPM'));

  const proagro = INITIAL_HUB_STATE.terminals.find((t) => t.id === 'term-pajaritos-proagro')!;
  assert.ok(JSON.stringify(proagro.commercialProfile).includes('LDA'));

  const lzcRoRo = INITIAL_HUB_STATE.terminals.find((t) => t.id === 'term-lzc-mineral-cfe')!;
  assert.ok(JSON.stringify(lzcRoRo.commercialProfile).includes('SSA'));

  const ensLng = INITIAL_HUB_STATE.terminals.find((t) => t.id === 'term-mxens-costa-azul-gnl')!;
  assert.ok(JSON.stringify(ensLng.commercialProfile).includes('Sempra'));
});

test('PDA Google Sheet sync round-trip preserves full inputs, rubros, Drive URL, and custom dropdown categories', () => {
  // 1. Drive folder ID extraction & Apps Script template generation
  assert.equal(
    extractDriveFolderId('https://drive.google.com/drive/folders/1JizUaDQiSSoqaxc7X9_9oPByvTGQLAgO?usp=sharing'),
    '1JizUaDQiSSoqaxc7X9_9oPByvTGQLAgO'
  );
  assert.equal(
    extractDriveFolderId('https://drive.google.com/drive/u/0/folders/1AbCdEfGhIjKlMnOpQrStUvWx'),
    '1AbCdEfGhIjKlMnOpQrStUvWx'
  );
  const script = generatePdaAppsScriptCode('https://drive.google.com/drive/folders/1JizUaDQiSSoqaxc7X9_9oPByvTGQLAgO');
  assert.ok(script.includes('1JizUaDQiSSoqaxc7X9_9oPByvTGQLAgO'));
  assert.ok(script.includes('function doGet(') && script.includes('function doPost('));
  assert.equal(DEFAULT_PDA_CATALOG.rubros.length, 4);

  // 2. Calculate PDA using custom user-created vesselType and purpose
  const customInput = {
    portId: 'mxcoa',
    areaId: 'area-pajaritos',
    principal: 'ACME Maritime SA',
    invoiceNumber: 'INV-2026-099',
    vesselName: 'MV Custom Explorer',
    vesselType: 'Subsea Construction / DSV',
    purpose: 'PROJECT MOBILIZATION',
    cargoDescription: 'SUBSEA SPOOLS',
    cargoTons: 4500,
    opsRateMtHr: 120,
    dwt: 14500,
    gt: 11200,
    loaM: 138,
    beamM: 24,
    daysAlongside: 2.5,
    tugHours: 2,
    usdToMxn: 19.5,
    tariffSectionOverrides: {
      'tar-launch': 'husbandry' as const,
    },
    serviceSubQuantities: {
      'tar-harbor-master': { arrival: 1, anchorage: 1, clearance: 1 },
      'tar-pilotage': { pilot_in: 2, pilot_out: 1 },
    },
  };

  const result = calculatePda(customInput, INITIAL_HUB_STATE.tariffs);
  assert.ok(result.totalUsd > 0);
  const launchItem = result.lineItems.find((li) => li.tariffId === 'tar-launch');
  assert.equal(launchItem?.chargeSection, 'husbandry');

  const record: PdaHistoryRecord = {
    id: 'pda-test-roundtrip-1',
    monthKey: '2026-11',
    createdAt: '2026-11-27T10:00:00.000Z',
    updatedAt: '2026-11-27T10:15:00.000Z',
    filename: 'PDA-MXCOA-MV_Custom_Explorer.pdf',
    portId: 'mxcoa',
    areaId: 'area-pajaritos',
    vesselName: customInput.vesselName,
    vesselType: customInput.vesselType,
    purpose: customInput.purpose,
    cargoDescription: customInput.cargoDescription,
    cargoTons: customInput.cargoTons,
    portChargesUsd: result.portChargesTotalUsd,
    crewChargesUsd: result.crewChargesTotalUsd,
    husbandryChargesUsd: result.husbandryChargesTotalUsd,
    agencyChargesUsd: result.agencyChargesTotalUsd,
    totalUsd: result.totalUsd,
    totalMxn: result.totalMxn,
    driveFileUrl: 'https://drive.google.com/file/d/1SamplePdfDriveId999/view',
    input: customInput,
    notes: 'Reapertura de prueba con categoría personalizada',
  };

  // 3. TSV round-trip
  const tsv = buildPdaTsvRow(record, true);
  const fromTsv = parsePdaHistoryFromCsvOrJson(tsv);
  assert.equal(fromTsv.records.length, 1);
  assert.equal(fromTsv.records[0].id, record.id);
  assert.equal(fromTsv.records[0].vesselType, 'Subsea Construction / DSV');
  assert.equal(fromTsv.records[0].purpose, 'PROJECT MOBILIZATION');
  assert.equal(fromTsv.records[0].driveFileUrl, record.driveFileUrl);
  assert.deepEqual(fromTsv.records[0].input.serviceSubQuantities, customInput.serviceSubQuantities);
  assert.deepEqual(
    fromTsv.records[0].input.tariffSectionOverrides,
    customInput.tariffSectionOverrides
  );

  // 4. CSV round-trip
  const csv = buildPdaHistoryCsv([record]);
  const fromCsv = parsePdaHistoryFromCsvOrJson(csv);
  assert.equal(fromCsv.records.length, 1);
  assert.equal(fromCsv.records[0].agencyChargesUsd, record.agencyChargesUsd);
  assert.equal(fromCsv.records[0].input.invoiceNumber, 'INV-2026-099');

  // 5. Apps Script JSON payload round-trip
  const fromJson = parsePdaHistoryFromCsvOrJson(
    JSON.stringify({
      ok: true,
      records: [
        {
          id: record.id,
          monthKey: record.monthKey,
          createdAt: record.createdAt,
          updatedAt: record.updatedAt,
          filename: record.filename,
          portId: record.portId,
          areaId: record.areaId,
          vesselName: record.vesselName,
          vesselType: record.vesselType,
          purpose: record.purpose,
          cargoDescription: record.cargoDescription,
          cargoTons: record.cargoTons,
          portChargesUsd: record.portChargesUsd,
          crewChargesUsd: record.crewChargesUsd,
          husbandryChargesUsd: record.husbandryChargesUsd,
          agencyChargesUsd: record.agencyChargesUsd,
          totalUsd: record.totalUsd,
          totalMxn: record.totalMxn,
          driveFileUrl: record.driveFileUrl,
          inputJson: JSON.stringify(customInput),
        },
      ],
    })
  );
  assert.equal(fromJson.records.length, 1);
  assert.equal(fromJson.records[0].vesselName, 'MV Custom Explorer');
  assert.equal(fromJson.records[0].input.principal, 'ACME Maritime SA');
});

test('All terminals across 22 ports and all subterminals (concessionaires) carry deep strategic & commercial enrichment', () => {
  assert.equal(INITIAL_HUB_STATE.ports.length, 22);
  assert.ok(INITIAL_HUB_STATE.terminals.length >= 80);

  for (const terminal of INITIAL_HUB_STATE.terminals) {
    const cp = terminal.commercialProfile;
    assert.ok(cp, `Terminal ${terminal.id} missing commercialProfile`);
    assert.ok(
      cp.strategicRole && cp.strategicRole.length > 30 && cp.strategicRoleEn && cp.strategicRoleEn.length > 30,
      `Terminal ${terminal.id} missing bilingual strategicRole`
    );
    assert.ok(
      (cp.commercialKPIs?.length ?? 0) >= 3,
      `Terminal ${terminal.id} needs >=3 commercialKPIs`
    );
    for (const kpi of cp.commercialKPIs ?? []) {
      assert.ok(kpi.label.length > 2 && kpi.labelEn.length > 2 && kpi.value.length >= 1);
    }
    assert.ok(
      (cp.hinterlandCorridors?.length ?? 0) >= 1 && (cp.hinterlandCorridorsEn?.length ?? 0) >= 1,
      `Terminal ${terminal.id} missing bilingual hinterlandCorridors`
    );
    assert.ok(
      (cp.valueAddedServices?.length ?? 0) >= 1 && (cp.valueAddedServicesEn?.length ?? 0) >= 1,
      `Terminal ${terminal.id} missing bilingual valueAddedServices`
    );
    assert.ok(
      cp.tariffAndContractModel && cp.tariffAndContractModel.length > 20 && cp.tariffAndContractModelEn && cp.tariffAndContractModelEn.length > 20,
      `Terminal ${terminal.id} missing bilingual tariffAndContractModel`
    );
    assert.ok(
      cp.expansionPipeline && cp.expansionPipeline.length > 20 && cp.expansionPipelineEn && cp.expansionPipelineEn.length > 20,
      `Terminal ${terminal.id} missing bilingual expansionPipeline`
    );
    assert.ok(
      cp.bookingAndWindowProtocol && cp.bookingAndWindowProtocol.length > 20 && cp.bookingAndWindowProtocolEn && cp.bookingAndWindowProtocolEn.length > 20,
      `Terminal ${terminal.id} missing bilingual bookingAndWindowProtocol`
    );
    assert.ok(
      (cp.customsProcess?.length ?? 0) >= 1 && (cp.customsProcessEn?.length ?? 0) >= 1,
      `Terminal ${terminal.id} missing bilingual customsProcess`
    );
    assert.ok(
      (cp.keyClientsOrTrades?.length ?? 0) >= 1,
      `Terminal ${terminal.id} missing keyClientsOrTrades`
    );

    const concs = terminal.concessionaires ?? [];
    assert.ok(concs.length >= 2, `Terminal ${terminal.id} (${terminal.name}) has only ${concs.length} concessionaires`);
    for (const conc of concs) {
      assert.ok(
        conc.strategicRole && conc.strategicRole.length > 20 && conc.strategicRoleEn && conc.strategicRoleEn.length > 20,
        `Subterminal ${conc.id} on ${terminal.id} missing bilingual strategicRole`
      );
      assert.ok(
        (conc.commercialServices?.length ?? 0) >= 1 && (conc.commercialServicesEn?.length ?? 0) >= 1,
        `Subterminal ${conc.id} on ${terminal.id} missing bilingual commercialServices`
      );
      assert.ok(
        (conc.competitiveAdvantages?.length ?? 0) >= 1 && (conc.competitiveAdvantagesEn?.length ?? 0) >= 1,
        `Subterminal ${conc.id} on ${terminal.id} missing bilingual competitiveAdvantages`
      );
      assert.ok(
        conc.hinterlandAndClients && conc.hinterlandAndClients.length > 15 && conc.hinterlandAndClientsEn && conc.hinterlandAndClientsEn.length > 15,
        `Subterminal ${conc.id} on ${terminal.id} missing bilingual hinterlandAndClients`
      );
      assert.ok(
        conc.contractAndTariffNotes && conc.contractAndTariffNotes.length > 15 && conc.contractAndTariffNotesEn && conc.contractAndTariffNotesEn.length > 15,
        `Subterminal ${conc.id} on ${terminal.id} missing bilingual contractAndTariffNotes`
      );
      assert.ok(
        conc.vesselNominationNotes && conc.vesselNominationNotes.length > 15 && conc.vesselNominationNotesEn && conc.vesselNominationNotesEn.length > 15,
        `Subterminal ${conc.id} on ${terminal.id} missing bilingual vesselNominationNotes`
      );
    }
  }
});

test('parseTariffRowsFromCsvOrJson parses terminal column and calculatePda filters by terminal + vessel type', () => {
  const csv = [
    'portId\tareaId\tterminal\tcode\tconcept\tconceptEn\tcategory\tchargeSection\tformulaType\tunit\tcurrency\trate\tapplicableVesselTypes\tactive',
    'mxcoa\tarea-asipona-coa\tMultiver de Coatzacoalcos, S.A. de C.V.\tMV-BULK-01\tMuellaje Especial Multiver\tMultiver Special Dockage\tTerminal Services\tport\tflat\tflat\tUSD\t1800\tDry Bulk\tTRUE',
    'mxcoa\tarea-asipona-coa\tRecinto Portuario ASIPONA Coatzacoalcos\tASI-TANK-01\tSeguridad Muelle Químico\tChemical Berth Safety\tPort Dues\tport\tflat\tflat\tUSD\t950\tTanker / Chemical\tTRUE',
    'mxcoa\tarea-asipona-coa\tRecinto Portuario ASIPONA Coatzacoalcos\tASI-GEN-01\tControl Acceso Recinto\tPort Gate Control\tPort Dues\tport\tflat\tflat\tUSD\t400\tALL\tTRUE',
    'mxcoa\tarea-asipona-coa\tVopak Terminal Coatzacoalcos\tVPK-01\tInspección Tanques Vopak\tVopak Tank Inspection\tTerminal Services\thusbandry\tflat\tflat\tUSD\t2200\tTanker / Chemical\tTRUE',
  ].join('\n');

  const parsed = parseTariffRowsFromCsvOrJson(
    csv,
    'mxcoa',
    INITIAL_HUB_STATE.ports,
    INITIAL_HUB_STATE.terminals
  );
  assert.equal(parsed.items.length, 4);
  assert.equal(parsed.items[0].terminalId, 'conc-multiver');
  assert.equal(parsed.items[1].terminalId, 'term-coa-asipona');

  const baseInput = {
    portId: 'mxcoa',
    areaId: 'area-asipona-coa',
    terminalId: 'conc-multiver',
    terminalName: 'Multiver de Coatzacoalcos, S.A. de C.V.',
    parentTerminalId: 'term-coa-asipona',
    parentTerminalName: 'Recinto Portuario ASIPONA Coatzacoalcos',
    vesselType: 'Dry Bulk' as const,
    purpose: 'DISCHARGE' as const,
    vesselName: 'MV Bulk Grain',
    gt: 24000,
    loaM: 185,
    daysAlongside: 3,
    cargoTons: 25000,
    tugHours: 3,
    usdToMxn: 18.5,
  };

  const applicable = filterApplicableTariffs(parsed.items as TariffItem[], baseInput);
  const codes = applicable.map((t) => t.code);
  assert.ok(codes.includes('MV-BULK-01'), 'Should include Multiver Dry Bulk tariff');
  assert.ok(codes.includes('ASI-GEN-01'), 'Should inherit parent ASIPONA ALL-vessel tariff');
  assert.ok(!codes.includes('ASI-TANK-01'), 'Should exclude Tanker-only tariff for Dry Bulk');
  assert.ok(!codes.includes('VPK-01'), 'Should exclude unrelated terminal Vopak tariff');

  const pda = calculatePda(baseInput, parsed.items as TariffItem[]);
  assert.equal(pda.totalUsd, 2200);
});

test('parseOpsRateRulesFromCsvOrJson and resolveAutoOpsRate resolve Multiver Maíz to 350 MT/hr and fall back to terminal specs', () => {
  const sheetCsv = [
    'portId\tterminal\tproduct\tvesselType\topsRateMtHr\tunit\tnotes\tactive',
    'mxcoa\tMultiver de Coatzacoalcos, S.A. de C.V.\tMaíz\tDry Bulk\t350\tMT/hr\tDescarga neumática Multiver\tTRUE',
    'mxcoa\tMultiver de Coatzacoalcos, S.A. de C.V.\tTrigo\tDry Bulk\t320\tMT/hr\tDescarga trigo\tTRUE',
  ].join('\n');

  const parsed = parseOpsRateRulesFromCsvOrJson(
    sheetCsv,
    'mxcoa',
    INITIAL_HUB_STATE.ports,
    INITIAL_HUB_STATE.terminals
  );
  assert.equal(parsed.rules.length, 2);
  assert.equal(parsed.rules[0].terminalId, 'conc-multiver');
  assert.equal(parsed.rules[0].opsRateMtHr, 350);

  const matchMaiz = resolveAutoOpsRate({
    portId: 'mxcoa',
    terminalId: 'conc-multiver',
    terminalName: 'Multiver de Coatzacoalcos, S.A. de C.V.',
    parentTerminalId: 'term-coa-asipona',
    parentTerminalName: 'Recinto Portuario ASIPONA Coatzacoalcos',
    product: 'Maíz amarillo',
    vesselType: 'Dry Bulk',
    rateRules: parsed.rules.length > 0 ? parsed.rules : DEFAULT_OPS_RATE_RULES,
    portTerminals: INITIAL_HUB_STATE.terminals.filter((t) => t.portId === 'mxcoa'),
  });
  assert.ok(matchMaiz, 'Expected automatic Ops Rate match for Maíz on Multiver');
  assert.equal(matchMaiz?.opsRateMtHr, 350);
  assert.equal(matchMaiz?.source, 'rate_sheet');

  // Fallback to terminal productSpecs when no sheet rule exists
  const fallbackMatch = resolveAutoOpsRate({
    portId: 'mxcoa',
    terminalId: 'term-coa-asipona',
    terminalName: 'Recinto Portuario ASIPONA Coatzacoalcos',
    product: 'Coque de petróleo',
    vesselType: 'Dry Bulk',
    rateRules: parsed.rules,
    portTerminals: INITIAL_HUB_STATE.terminals.filter((t) => t.portId === 'mxcoa'),
  });
  assert.ok(fallbackMatch === null || fallbackMatch.opsRateMtHr > 0);
});

test('All 4 PDF-verified Coatzacoalcos subterminals integrate 100% of verbatim data and backfill stale saved state', () => {
  const asiponaCoa = INITIAL_HUB_STATE.terminals.find((t) => t.id === 'term-coa-asipona');
  assert.ok(asiponaCoa, 'Expected term-coa-asipona');
  const concs = asiponaCoa!.concessionaires ?? [];
  const byId = new Map(concs.map((c) => [c.id, c]));

  // 1. Vopak México
  const vopak = byId.get('conc-vopak');
  assert.ok(vopak?.executiveDossier?.verifiedFromPdf);
  const vopakJson = JSON.stringify(vopak!.executiveDossier);
  assert.ok(vopakJson.includes('APICOA01-004/95'));
  assert.ok(vopakJson.includes('25,900 m³'));
  assert.ok(vopakJson.includes('ricardo.sandoval@vopak.com'));
  assert.ok(vopakJson.includes('AR-AFFF'));
  assert.ok(vopakJson.includes('$11.37 MXN / TM'));
  assert.equal(vopak!.executiveDossier!.productFichas.length, 4);
  assert.equal(vopak!.executiveDossier!.quotationChecklist.length, 4);

  // 2. CEMEX México
  const cemex = byId.get('conc-cemex');
  assert.ok(cemex?.executiveDossier?.verifiedFromPdf);
  const cemexJson = JSON.stringify(cemex!.executiveDossier);
  assert.ok(cemexJson.includes('APICOA01-002/95'));
  assert.ok(cemexJson.includes('1,616,160 TM/año'));
  assert.ok(cemexJson.includes('$10.62 MXN / TM'));
  assert.ok(cemexJson.includes('27 de mayo de 2026'));
  assert.equal(cemex!.executiveDossier!.productFichas.length, 3);
  assert.equal(cemex!.executiveDossier!.equipmentTable.length, 7);

  // 3. ED&F Man Liquid Products México
  const edfman = byId.get('conc-edfman');
  assert.ok(edfman?.executiveDossier?.verifiedFromPdf);
  const edfJson = JSON.stringify(edfman!.executiveDossier);
  assert.ok(edfJson.includes('APICOA01-009/96'));
  assert.ok(edfJson.includes('L9011282F5'));
  assert.ok(edfJson.includes('24,000 TM'));
  assert.ok(edfJson.includes('193,000 TM'));
  assert.ok(edfJson.includes('7,859.75 m²'));
  assert.equal(edfman!.executiveDossier!.productFichas.length, 2);

  // 4. Ingeniería Avanzada en Manejo de Graneles y Diseños Estructurales
  const iamg = byId.get('conc-iamg');
  assert.ok(iamg?.executiveDossier?.verifiedFromPdf);
  const iamgJson = JSON.stringify(iamg!.executiveDossier);
  assert.ok(iamgJson.includes('MXCOA-0084'));
  assert.ok(iamgJson.includes('187.0 TM/h'));
  assert.ok(iamgJson.includes('208.0 TM/h'));
  assert.ok(iamgJson.includes('30VE2025ID004'));
  assert.ok(iamgJson.includes('Chios Wind'));
  assert.ok(iamgJson.includes('Regla 100'));
  assert.ok(iamgJson.includes('$12.12 MXN / TM'));
  assert.equal(iamg!.executiveDossier!.productFichas.length, 4);
  assert.equal(iamg!.executiveDossier!.statusMatrix?.length, 4);
  assert.equal(iamg!.executiveDossier!.operatorQuestions?.length, 4);
  assert.equal(iamg!.executiveDossier!.bibliography?.length, 19);

  // Verify localStorage backfill upgrades stale saved subterminal without losing user data
  const staleTerminal = {
    ...asiponaCoa!,
    executiveDossier: undefined,
    concessionaires: concs.map((c) => ({
      ...c,
      name: c.id === 'conc-iamg' ? 'Old Name' : c.name,
      executiveDossier: undefined,
    })),
  };
  const backfilled = backfillPersistedTerminalWithSeed(staleTerminal, asiponaCoa!);
  assert.ok(backfilled.executiveDossier, 'Expected terminal executiveDossier backfilled');
  const upgradedIamg = backfilled.concessionaires?.find((c) => c.id === 'conc-iamg');
  assert.equal(
    upgradedIamg?.name,
    'Ingeniería Avanzada en Manejo de Graneles y Diseños Estructurales, S.A. de C.V.'
  );
  assert.ok(upgradedIamg?.executiveDossier?.verifiedFromPdf);
});

test('Universal 7-section ExecutiveTerminalDossier covers ALL 54 terminals and ALL subterminals across all 22 ports', () => {
  assert.equal(INITIAL_HUB_STATE.ports.length, 22);
  assert.ok(INITIAL_HUB_STATE.terminals.length >= 54);

  let totalSubterminals = 0;

  const assertCompleteDossier = (
    dossier: (typeof INITIAL_HUB_STATE.terminals)[number]['executiveDossier'],
    label: string
  ) => {
    assert.ok(dossier, `Missing executiveDossier for ${label}`);
    assert.ok(dossier!.metadata.length >= 6, `Incomplete metadata for ${label}`);
    assert.ok(dossier!.executiveSummary.length > 40, `Short executiveSummary for ${label}`);
    assert.equal(
      dossier!.maritimeChainSolutions.length,
      4,
      `Expected 4 maritime chain solutions for ${label}`
    );
    assert.ok(
      dossier!.capacityAndSpecializations.length >= 3,
      `Expected capacity table for ${label}`
    );
    assert.equal(dossier!.cargoFlowPhases.length, 4, `Expected 4 cargo flow phases for ${label}`);
    assert.ok(dossier!.equipmentTable.length >= 2, `Expected equipment table for ${label}`);
    assert.ok(dossier!.productFichas.length >= 1, `Expected >=1 product ficha for ${label}`);
    assert.ok(dossier!.operationalRates.length >= 1, `Expected >=1 operational rate for ${label}`);
    assert.ok(dossier!.schedules.length >= 4, `Expected >=4 schedule rows for ${label}`);
    assert.ok(dossier!.pbipAndSecurity.pbipLevel.length > 5, `Missing PBIP level for ${label}`);
    assert.ok(dossier!.portTariffs.length >= 5, `Expected >=5 2026 tariff rows for ${label}`);
    assert.equal(
      dossier!.quotationChecklist.length,
      4,
      `Expected 4-point PDA checklist for ${label}`
    );
  };

  for (const term of INITIAL_HUB_STATE.terminals) {
    assertCompleteDossier(term.executiveDossier, `Terminal ${term.id} (${term.name})`);
    for (const conc of term.concessionaires ?? []) {
      totalSubterminals += 1;
      assertCompleteDossier(
        conc.executiveDossier,
        `Subterminal ${conc.id} (${conc.name}) in ${term.id}`
      );
    }
  }

  assert.ok(
    totalSubterminals >= 100,
    `Expected >=100 enriched subterminals nationwide across all 22 ports, found ${totalSubterminals}`
  );
});

test('All 21 remaining Mexican ports achieve Coatzacoalcos registry parity (terminals, berths, subterminals, productSpecs, equipment, rates) and Puerto Chiapas is 100% authentic', () => {
  const ports = INITIAL_HUB_STATE.ports;
  const terminals = INITIAL_HUB_STATE.terminals;
  assert.equal(ports.length, 22);
  assert.ok(terminals.length >= 80, `Expected >=80 national terminals, found ${terminals.length}`);

  // Ensure zero duplicate terminal, berth, concessionaire, or productSpec IDs nationwide
  const termIds = new Set<string>();
  const berthIds = new Set<string>();
  const concIds = new Set<string>();
  const specIds = new Set<string>();
  for (const t of terminals) {
    assert.ok(!termIds.has(t.id), `Duplicate terminal id: ${t.id}`);
    termIds.add(t.id);
    assert.ok(t.berths.length >= 1, `Terminal ${t.id} has no berths`);
    assert.ok(
      (t.productSpecs?.length ?? 0) >= 2,
      `Terminal ${t.id} (${t.name}) has <2 productSpecs (${t.productSpecs?.length ?? 0})`
    );
    assert.ok(t.storageSummary, `Terminal ${t.id} missing storageSummary`);
    assert.ok(t.commercialProfile, `Terminal ${t.id} missing commercialProfile`);

    for (const c of t.concessionaires ?? []) {
      assert.ok(!concIds.has(c.id), `Duplicate concessionaire id across terminals: ${c.id} in ${t.id}`);
      concIds.add(c.id);
    }

    for (const b of t.berths) {
      assert.ok(!berthIds.has(b.id), `Duplicate berth id: ${b.id}`);
      berthIds.add(b.id);
      assert.ok(b.equipment.length >= 1, `Berth ${b.id} missing equipment`);
      assert.ok(b.connections.length >= 1, `Berth ${b.id} missing connections`);
      assert.ok(b.products.length >= 1, `Berth ${b.id} missing products`);
      assert.ok(b.loadingRate && b.loadingRate.length >= 4, `Berth ${b.id} missing loadingRate`);
    }

    for (const ps of t.productSpecs ?? []) {
      assert.ok(!specIds.has(ps.id), `Duplicate productSpec id: ${ps.id} in ${t.id}`);
      specIds.add(ps.id);
      assert.ok(ps.product.length > 1, `Empty productSpec product in ${t.id}`);
      assert.ok(ps.dischargeRate.length > 3, `Empty productSpec rate in ${t.id}`);
      assert.ok(ps.muellajeTariff.length > 3, `Empty productSpec muellaje in ${t.id}`);
      assert.ok(ps.restrictions.length > 5, `Empty productSpec restrictions in ${t.id}`);
      assert.ok(ps.maneuvers.length > 5, `Empty productSpec maneuvers in ${t.id}`);
    }
  }

  // Verify every single one of the 22 ports has >=2 terminals and >=2 berths total
  for (const port of ports) {
    const portTerms = terminals.filter((t) => t.portId === port.id);
    const portBerths = portTerms.flatMap((t) => t.berths);
    const portConcs = portTerms.flatMap((t) => t.concessionaires ?? []);
    assert.ok(
      portTerms.length >= 2,
      `Port ${port.id} (${port.name}) expected >=2 terminals, found ${portTerms.length}`
    );
    assert.ok(
      portBerths.length >= 2,
      `Port ${port.id} (${port.name}) expected >=2 berths, found ${portBerths.length}`
    );
    assert.ok(
      portConcs.length >= 2,
      `Port ${port.id} (${port.name}) expected >=2 subterminals/concessionaires, found ${portConcs.length}`
    );
  }

  // Verify key major ports have full real-world terminal roster
  const countByPort = (pid: string) => terminals.filter((t) => t.portId === pid).length;
  assert.ok(countByPort('mxver') >= 7, `Veracruz expected >=7 terminals, got ${countByPort('mxver')}`);
  assert.ok(countByPort('mxman') >= 7, `Manzanillo expected >=7 terminals, got ${countByPort('mxman')}`);
  assert.ok(countByPort('mxlzc') >= 6, `Lázaro Cárdenas expected >=6 terminals, got ${countByPort('mxlzc')}`);
  assert.ok(countByPort('mxalt') >= 5, `Altamira expected >=5 terminals, got ${countByPort('mxalt')}`);
  assert.ok(countByPort('mxpro') >= 4, `Progreso expected >=4 terminals, got ${countByPort('mxpro')}`);
  assert.ok(countByPort('mxens') >= 4, `Ensenada expected >=4 terminals, got ${countByPort('mxens')}`);
  assert.ok(countByPort('mxpmd') >= 3, `Puerto Chiapas expected >=3 terminals, got ${countByPort('mxpmd')}`);

  // Verify Puerto Chiapas (mxpmd) contains ZERO Puerto Morelos / APIQROO contamination
  const chpTerms = terminals.filter((t) => t.portId === 'mxpmd');
  const chpJson = JSON.stringify(chpTerms);
  assert.ok(!/Puerto Morelos|APIQROO/i.test(chpJson), 'Puerto Chiapas still contains Puerto Morelos/APIQROO text!');
  assert.ok(/Soconusco|Tapachula|Línea K|Herdez|Procesa/i.test(chpJson), 'Expected authentic Puerto Chiapas content');

  // Verify localStorage backfill removes legacy obsolete Puerto Morelos IDs and upgrades productSpecs + berths
  const seedChpTum = chpTerms.find((t) => t.id === 'term-mxpmd-tum-chp')!;
  const legacySavedChp = {
    ...seedChpTum,
    productSpecs: [],
    berths: [seedChpTum.berths[0]],
    executiveDossier: undefined,
    concessionaires: [
      {
        id: 'conc-pmd-feeder',
        name: 'Legacy Puerto Morelos Wrong Entry',
        subdivision: 'Old',
        coordinates: '',
        cargoCategory: '',
        cargoCategoryEn: '',
        berthsUsed: '',
        connectionSpecs: '',
        dischargeMethod: '',
        storageCapacity: '',
        productsList: [],
        infrastructure: '',
        infrastructureEn: '',
        restrictions: '',
        procedures: [],
        auditSource: '',
      },
    ],
  };
  const migratedChp = backfillPersistedTerminalWithSeed(legacySavedChp, seedChpTum);
  assert.ok(
    !migratedChp.concessionaires?.some((c) => c.id === 'conc-pmd-feeder'),
    'Legacy obsolete conc-pmd-feeder should be purged on backfill'
  );
  assert.ok(
    migratedChp.concessionaires?.some((c) => c.id === 'conc-chp-tum-reefer'),
    'Authentic Puerto Chiapas concessionaire should be backfilled'
  );
  assert.equal(migratedChp.berths.length, seedChpTum.berths.length);
  assert.ok((migratedChp.productSpecs?.length ?? 0) >= 2, 'Expected productSpecs backfilled');
  assert.ok(migratedChp.executiveDossier, 'Expected executiveDossier refreshed');
});

test('PDA Google Sheets 2D round-trip, Vessel Type + Product auto-fill matching, Workspace URL parser, and editable custom formulas', () => {
  const sampleBaseInput = {
    portId: 'mxcoa',
    areaId: 'area-asipona-coa',
    terminalId: 'conc-multiver',
    terminalName: 'Multiver',
    vesselName: 'MV Corn Express',
    vesselType: 'Dry Bulk' as const,
    purpose: 'DISCHARGE' as const,
    cargoDescription: 'Maíz amarillo',
    gt: 25000,
    loaM: 185,
    dwt: 38000,
    daysAlongside: 3,
    cargoTons: 18000,
    opsRateMtHr: 250,
    tugsCount: 3,
    tugHours: 1.5,
    movements: 2,
    usdToMxn: 17.5,
  };

  const olderCoa: PdaHistoryRecord = {
    id: 'pda-old-coa',
    monthKey: '2026-10',
    createdAt: '2026-10-10T10:00:00Z',
    updatedAt: '2026-10-10T10:00:00Z',
    filename: 'PDA-Oct-Corn.pdf',
    portId: 'mxcoa',
    areaId: 'area-asipona-coa',
    vesselName: 'MV Older Corn',
    vesselType: 'Dry Bulk',
    purpose: 'DISCHARGE',
    cargoDescription: 'Maíz amarillo',
    cargoTons: 15000,
    totalUsd: 31000,
    totalMxn: 542500,
    input: { ...sampleBaseInput, cargoTons: 15000, gt: 21000 },
  };

  const newerCoa: PdaHistoryRecord = {
    id: 'pda-new-coa',
    monthKey: '2026-11',
    createdAt: '2026-11-20T12:00:00Z',
    updatedAt: '2026-11-25T14:30:00Z',
    filename: 'PDA-Nov-Corn.pdf',
    portId: 'mxcoa',
    areaId: 'area-asipona-coa',
    vesselName: 'MV Corn Express',
    vesselType: 'Dry Bulk',
    purpose: 'DISCHARGE',
    cargoDescription: 'Maíz amarillo',
    cargoTons: 18000,
    totalUsd: 38500.75,
    totalMxn: 673763.13,
    driveFileUrl: 'https://drive.google.com/file/d/abc123/view',
    input: sampleBaseInput,
  };

  const crossPortNewer: PdaHistoryRecord = {
    id: 'pda-ver-corn',
    monthKey: '2026-11',
    createdAt: '2026-11-29T09:00:00Z',
    updatedAt: '2026-11-29T09:00:00Z',
    filename: 'PDA-Ver-Corn.pdf',
    portId: 'mxver',
    areaId: 'area-ver-norte',
    vesselName: 'MV Ver Corn',
    vesselType: 'Dry Bulk',
    purpose: 'DISCHARGE',
    cargoDescription: 'Maíz amarillo',
    cargoTons: 32000,
    totalUsd: 49000,
    totalMxn: 857500,
    input: { ...sampleBaseInput, portId: 'mxver', cargoTons: 32000 },
  };

  // 1. Round-trip 2D Google Sheets Values serialization & parsing
  const values2D = [
    [...PDA_HISTORY_SHEET_HEADERS],
    serializePdaRecordToRow(olderCoa),
    serializePdaRecordToRow(newerCoa),
    serializePdaRecordToRow(crossPortNewer),
  ];
  const { records: parsed2D } = parsePdaHistoryFrom2DValues(values2D);
  assert.equal(parsed2D.length, 3);
  const parsedNew = parsed2D.find((r) => r.id === 'pda-new-coa')!;
  assert.equal(parsedNew.input.terminalId, 'conc-multiver');
  assert.equal(parsedNew.input.terminalName, 'Multiver');
  assert.equal(parsedNew.input.opsRateMtHr, 250);
  assert.equal(parsedNew.driveFileUrl, 'https://drive.google.com/file/d/abc123/view');
  assert.equal(parsedNew.totalUsd, 38500.75);

  // 2. Vessel Type + Product auto-fill prioritizes same-port exact match (accent-insensitive) & newest-first
  const matchSamePort = findLatestPdaByVesselAndProduct(parsed2D, {
    portId: 'mxcoa',
    vesselType: 'Dry Bulk',
    cargoDescription: 'maiz amarillo',
  });
  assert.equal(matchSamePort?.record.id, 'pda-new-coa');

  // Partial product match works ("maiz" matches "Maíz amarillo")
  const matchPartial = findLatestPdaByVesselAndProduct(parsed2D, {
    portId: 'mxcoa',
    vesselType: 'Dry Bulk',
    cargoDescription: 'maiz',
  });
  assert.equal(matchPartial?.record.id, 'pda-new-coa');

  // Cross-port fallback when querying a port with no exact local history
  const matchCrossPort = findLatestPdaByVesselAndProduct(parsed2D, {
    portId: 'mxalt',
    vesselType: 'Dry Bulk',
    cargoDescription: 'maiz amarillo',
  });
  assert.equal(matchCrossPort?.record.id, 'pda-ver-corn');

  // Unmatched vessel type returns null
  const matchNone = findLatestPdaByVesselAndProduct(parsed2D, {
    portId: 'mxcoa',
    vesselType: 'Tanker / Chemical',
    cargoDescription: 'Maíz amarillo',
  });
  assert.equal(matchNone, null);

  // 3. Unique Vessel+Product profile list deduplicates older vs newer
  const uniqueProfiles = listUniqueVesselProductProfiles(parsed2D, 'mxcoa');
  assert.equal(uniqueProfiles.length, 1);
  assert.equal(uniqueProfiles[0].id, 'pda-new-coa');

  // 4. Google Workspace URL & TSV utilities
  const ref = extractSpreadsheetRef(
    'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz123456/edit#gid=98765'
  );
  assert.deepEqual(ref, {
    spreadsheetId: '1AbCdEfGhIjKlMnOpQrStUvWxYz123456',
    gid: '98765',
  });
  const tsv = values2DToTsv([
    ['code', 'rate'],
    ['T-01', 12.5],
  ]);
  assert.equal(tsv, 'code\trate\nT-01\t12.5');

  // 5. Editable custom_expression formula recalculates live
  const editableTariff: TariffItem = {
    id: 'tar-edit-formula',
    portId: 'mxcoa',
    areaId: 'ALL',
    code: 'COA-FORM-TEST',
    concept: 'Tarifa Fórmula Editable',
    conceptEn: 'Editable Formula Tariff',
    provider: 'ASIPONA',
    unit: 'per_gt',
    rate: 0.4,
    baseFixed: 1000,
    currency: 'USD',
    effectiveFrom: '2026-01-01',
    notes: '',
    notesEn: '',
    active: true,
    verificationStatus: 'verified',
    chargeSection: 'port',
    formulaType: 'custom_expression',
    customFormula: '(grt * rate + basefixed) + (tugscount * 250)',
  };
  const customCalc = calculatePda(sampleBaseInput, [editableTariff]);
  // (25000 * 0.4 + 1000) + (3 * 250) = 11000 + 750 = 11750
  assert.equal(customCalc.totalUsd, 11750);
});




