import type {
  OpsRateRule,
  PdaVesselType,
  PortProfile,
  Terminal,
} from '../types/port';
import { matchesSemanticCargo, normalizeSearchText } from './pdaEngine';

export const OPS_RATE_SHEET_HEADERS = [
  'portId',
  'terminal',
  'product',
  'vesselType',
  'opsRateMtHr',
  'unit',
  'notes',
  'active',
] as const;

export const DEFAULT_OPS_RATE_RULES: OpsRateRule[] = [
  {
    id: 'opsrate-coa-multiver-maiz',
    portId: 'mxcoa',
    terminalId: 'conc-multiver',
    terminalName: 'Multiver de Coatzacoalcos, S.A. de C.V.',
    product: 'Maíz amarillo',
    vesselType: 'Dry Bulk',
    opsRateMtHr: 350,
    unit: 'MT/hr',
    notes: 'Torres neumáticas / almejas Multiver (aprox. 8,400 MT/día)',
    active: true,
  },
  {
    id: 'opsrate-coa-multiver-trigo',
    portId: 'mxcoa',
    terminalId: 'conc-multiver',
    terminalName: 'Multiver de Coatzacoalcos, S.A. de C.V.',
    product: 'Trigo',
    vesselType: 'Dry Bulk',
    opsRateMtHr: 320,
    unit: 'MT/hr',
    notes: 'Descarga mecanizada Multiver',
    active: true,
  },
  {
    id: 'opsrate-coa-multiver-soya',
    portId: 'mxcoa',
    terminalId: 'conc-multiver',
    terminalName: 'Multiver de Coatzacoalcos, S.A. de C.V.',
    product: 'Frijol soya',
    vesselType: 'Dry Bulk',
    opsRateMtHr: 280,
    unit: 'MT/hr',
    notes: 'Descarga mecanizada Multiver',
    active: true,
  },
  {
    id: 'opsrate-coa-multiver-sorgo',
    portId: 'mxcoa',
    terminalId: 'conc-multiver',
    terminalName: 'Multiver de Coatzacoalcos, S.A. de C.V.',
    product: 'Sorgo',
    vesselType: 'Dry Bulk',
    opsRateMtHr: 320,
    unit: 'MT/hr',
    notes: 'Descarga mecanizada Multiver',
    active: true,
  },
  {
    id: 'opsrate-coa-asipona-vegoil',
    portId: 'mxcoa',
    terminalId: 'term-coa-asipona',
    terminalName: 'Recinto Portuario ASIPONA Coatzacoalcos',
    product: 'VEG OIL',
    vesselType: 'Tanker / Chemical',
    opsRateMtHr: 180,
    unit: 'MT/hr',
    notes: 'Bombeo aceite vegetal muelle fluidos sur',
    active: true,
  },
];

function normalizeHeaderKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_]/g, '');
}

function pickField(row: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const val = row[key];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return String(val).trim();
    }
  }
  return '';
}

function parseDelimitedLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseDelimitedTable(text: string): string[][] {
  const lines = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];
  const headerLine = lines[0];
  const commaCount = (headerLine.match(/,/g) ?? []).length;
  const tabCount = (headerLine.match(/\t/g) ?? []).length;
  const semiCount = (headerLine.match(/;/g) ?? []).length;
  const delimiter = tabCount >= commaCount && tabCount >= semiCount ? '\t' : semiCount > commaCount ? ';' : ',';
  return lines.map((line) => parseDelimitedLine(line, delimiter));
}

export function extractNumericOpsRateFromText(raw: string): number | null {
  const clean = raw.trim();
  if (!clean) return null;
  const lower = normalizeSearchText(clean);

  const matches = clean.match(/\d[\d,]*(?:\.\d+)?/g);
  if (!matches || matches.length === 0) return null;

  const numbers = matches
    .map((m) => Number(m.replace(/,/g, '')))
    .filter((n) => Number.isFinite(n) && n > 0);
  if (numbers.length === 0) return null;

  const baseValue =
    numbers.length >= 2 && (clean.includes('-') || clean.includes('–') || clean.includes('/'))
      ? (numbers[0] + numbers[1]) / 2
      : numbers[0];

  const isDaily =
    lower.includes('/dia') ||
    lower.includes('por dia') ||
    lower.includes('/day') ||
    lower.includes('per day') ||
    lower.includes('mt/d');

  if (isDaily) {
    return Math.max(1, Math.round(baseValue / 24));
  }
  return Math.max(1, Math.round(baseValue * 100) / 100);
}

function resolvePortId(raw: string, fallback: string, ports?: PortProfile[]): string {
  const clean = raw.trim().toLowerCase();
  if (!clean) return fallback;
  if (clean === 'all' || clean === 'todos') return 'ALL';
  if (!ports) return clean;
  const found = ports.find(
    (p) =>
      p.id.toLowerCase() === clean ||
      p.shortCode.toLowerCase() === clean ||
      p.unLocode.toLowerCase() === clean ||
      normalizeSearchText(p.name).includes(normalizeSearchText(raw))
  );
  return found ? found.id : fallback;
}

function resolveTerminalRef(
  rawTerminal: string,
  portId: string,
  terminals?: Terminal[]
): { terminalId?: string; terminalName?: string } {
  const clean = rawTerminal.trim();
  if (!clean) return { terminalId: 'ALL', terminalName: undefined };
  const norm = normalizeSearchText(clean);
  if (norm === 'all' || norm === 'todas' || norm === 'todos') {
    return { terminalId: 'ALL', terminalName: undefined };
  }
  const portTerms = (terminals ?? []).filter((t) => portId === 'ALL' || t.portId === portId);
  for (const t of portTerms) {
    if (
      normalizeSearchText(t.id) === norm ||
      normalizeSearchText(t.name) === norm ||
      (t.nameEn && normalizeSearchText(t.nameEn) === norm)
    ) {
      return { terminalId: t.id, terminalName: t.name };
    }
    for (const c of t.concessionaires ?? []) {
      if (
        normalizeSearchText(c.id) === norm ||
        normalizeSearchText(c.name) === norm ||
        normalizeSearchText(c.name).includes(norm)
      ) {
        return { terminalId: c.id, terminalName: c.name };
      }
    }
  }
  for (const t of portTerms) {
    if (normalizeSearchText(t.name).includes(norm) || norm.includes(normalizeSearchText(t.name))) {
      return { terminalId: t.id, terminalName: t.name };
    }
  }
  return { terminalId: clean, terminalName: clean };
}

export interface RateSheetParseResult {
  rules: OpsRateRule[];
  skippedRows: number;
}

export function parseOpsRateRulesFromCsvOrJson(
  rawText: string,
  defaultPortId: string,
  ports?: PortProfile[],
  terminals?: Terminal[]
): RateSheetParseResult {
  const trimmed = rawText.replace(/^\uFEFF/, '').trim();
  if (!trimmed) {
    throw new Error('No data received from Rate Google Sheet.');
  }
  if (trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html')) {
    throw new Error(
      'Google Sheet returned HTML instead of CSV/JSON. Share the sheet as "Anyone with the link (Viewer)" or publish as CSV.'
    );
  }

  let records: Record<string, unknown>[] = [];
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    const parsed = JSON.parse(trimmed) as unknown;
    const rawArray = Array.isArray(parsed)
      ? parsed
      : typeof parsed === 'object' && parsed !== null
      ? (parsed as Record<string, unknown>).rates ??
        (parsed as Record<string, unknown>).data ??
        (parsed as Record<string, unknown>).rows ??
        (parsed as Record<string, unknown>).items
      : null;
    if (!Array.isArray(rawArray)) {
      throw new Error('JSON response does not contain an array of rate rows.');
    }
    records = rawArray
      .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
      .map((item) => {
        const norm: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(item)) {
          norm[normalizeHeaderKey(k)] = v;
        }
        return norm;
      });
  } else {
    const table = parseDelimitedTable(trimmed);
    if (table.length < 2) {
      throw new Error('Rate Sheet CSV must contain a header row and at least one rate row.');
    }
    const headers = table[0].map((h) => normalizeHeaderKey(h));
    for (let r = 1; r < table.length; r++) {
      const cells = table[r];
      const rec: Record<string, unknown> = {};
      headers.forEach((h, idx) => {
        if (h) rec[h] = cells[idx] ?? '';
      });
      records.push(rec);
    }
  }

  const rules: OpsRateRule[] = [];
  let skippedRows = 0;

  records.forEach((rec, index) => {
    const product = pickField(rec, [
      'product',
      'producto',
      'cargo',
      'commodity',
      'mercancia',
      'carga',
    ]);
    const rawRate = pickField(rec, [
      'opsratemthr',
      'ops_rate_mt_hr',
      'opsrate',
      'ops_rate',
      'rate',
      'rendimiento',
      'ritmo',
      'tasa',
      'mt_hr',
    ]);

    const parsedRate = extractNumericOpsRateFromText(rawRate);
    if (!product || !parsedRate || parsedRate <= 0) {
      skippedRows++;
      return;
    }

    const portId = resolvePortId(
      pickField(rec, ['portid', 'port_id', 'puerto', 'port', 'unlocode']),
      defaultPortId,
      ports
    );
    const termRef = resolveTerminalRef(
      pickField(rec, [
        'terminal',
        'terminalname',
        'terminal_name',
        'terminalid',
        'terminal_id',
        'cesionario',
        'instalacion',
      ]),
      portId,
      terminals
    );
    const vesselTypeRaw = pickField(rec, ['vesseltype', 'vessel_type', 'tipo_buque', 'buque']);
    const activeRaw = pickField(rec, ['active', 'activo', 'status', 'estatus']).toLowerCase();
    const active =
      activeRaw === 'false' || activeRaw === '0' || activeRaw === 'no' || activeRaw === 'inactivo'
        ? false
        : true;

    rules.push({
      id: `opsrate-sheet-${portId}-${index + 1}-${Date.now().toString(36)}`,
      portId,
      terminalId: termRef.terminalId,
      terminalName: termRef.terminalName,
      product,
      vesselType: vesselTypeRaw || 'ALL',
      opsRateMtHr: parsedRate,
      unit: pickField(rec, ['unit', 'unidad']) || 'MT/hr',
      notes: pickField(rec, ['notes', 'notas', 'observaciones']) || undefined,
      active,
    });
  });

  if (rules.length === 0) {
    throw new Error(
      'No valid ops rate rows found. Expected columns like: terminal, product, opsRateMtHr.'
    );
  }

  return { rules, skippedRows };
}

export interface AutoOpsRateMatch {
  opsRateMtHr: number;
  source: 'rate_sheet' | 'terminal_spec';
  matchedLabel: string;
  matchedRule?: OpsRateRule;
}

function terminalMatchesCandidate(
  ruleTermId: string | undefined,
  ruleTermName: string | undefined,
  inputTermId: string | undefined,
  inputTermName: string | undefined,
  parentTermId?: string,
  parentTermName?: string
): 'exact' | 'parent' | 'all' | 'none' {
  const normRuleId = normalizeSearchText(ruleTermId ?? '');
  const normRuleName = normalizeSearchText(ruleTermName ?? '');
  if (
    (!normRuleId && !normRuleName) ||
    normRuleId === 'all' ||
    normRuleId === 'todas' ||
    normRuleName === 'all' ||
    normRuleName === 'todas'
  ) {
    return 'all';
  }

  const normInId = normalizeSearchText(inputTermId ?? '');
  const normInName = normalizeSearchText(inputTermName ?? '');
  const normParentId = normalizeSearchText(parentTermId ?? '');
  const normParentName = normalizeSearchText(parentTermName ?? '');

  if (
    (!normInId && !normInName) ||
    normInId === 'all' ||
    normInId === 'todas'
  ) {
    return 'none';
  }

  const textMatches = (a: string, b: string) =>
    Boolean(a && b && (a === b || (a.length >= 3 && b.length >= 3 && (a.includes(b) || b.includes(a)))));

  if (
    (normRuleId && normInId && normRuleId === normInId) ||
    textMatches(normRuleName, normInName) ||
    textMatches(normRuleId, normInName)
  ) {
    return 'exact';
  }

  if (
    (normParentId && normRuleId && normParentId === normRuleId) ||
    textMatches(normRuleName, normParentName)
  ) {
    return 'parent';
  }

  return 'none';
}

function scoreProductMatch(ruleProduct: string, inputProduct: string): number {
  const a = normalizeSearchText(ruleProduct);
  const b = normalizeSearchText(inputProduct);
  if (!a || !b) return 0;
  if (a === b) return 100;
  if (b.length >= 3 && (a.includes(b) || b.includes(a))) return 75;
  const wordsB = b.split(/\s+/).filter((w) => w.length >= 3);
  if (wordsB.length > 0 && wordsB.some((w) => a.includes(w))) return 55;
  if (matchesSemanticCargo(ruleProduct, inputProduct)) return 40;
  return 0;
}

export function resolveAutoOpsRate(params: {
  portId: string;
  terminalId?: string;
  terminalName?: string;
  parentTerminalId?: string;
  parentTerminalName?: string;
  product: string;
  vesselType?: PdaVesselType;
  rateRules: OpsRateRule[];
  portTerminals: Terminal[];
}): AutoOpsRateMatch | null {
  const {
    portId,
    terminalId,
    terminalName,
    parentTerminalId,
    parentTerminalName,
    product,
    vesselType,
    rateRules,
    portTerminals,
  } = params;

  const cleanProduct = product.trim();
  if (!cleanProduct) return null;

  let bestRule: { rule: OpsRateRule; score: number } | null = null;

  for (const rule of rateRules) {
    if (!rule.active) continue;
    if (rule.portId !== 'ALL' && rule.portId !== portId) continue;

    const prodScore = scoreProductMatch(rule.product, cleanProduct);
    if (prodScore === 0) continue;

    const termMatch = terminalMatchesCandidate(
      rule.terminalId,
      rule.terminalName,
      terminalId,
      terminalName,
      parentTerminalId,
      parentTerminalName
    );
    if (termMatch === 'none') continue;

    if (
      rule.vesselType &&
      rule.vesselType !== 'ALL' &&
      vesselType &&
      normalizeSearchText(rule.vesselType) !== normalizeSearchText(vesselType)
    ) {
      continue;
    }

    const termScore = termMatch === 'exact' ? 120 : termMatch === 'parent' ? 60 : 15;
    const vesselScore =
      rule.vesselType && rule.vesselType !== 'ALL' && vesselType ? 20 : 5;
    const portScore = rule.portId === portId ? 15 : 0;
    const totalScore = termScore + prodScore + vesselScore + portScore;

    if (!bestRule || totalScore > bestRule.score) {
      bestRule = { rule, score: totalScore };
    }
  }

  if (bestRule) {
    const labelTerm = bestRule.rule.terminalName || 'Puerto general';
    return {
      opsRateMtHr: bestRule.rule.opsRateMtHr,
      source: 'rate_sheet',
      matchedLabel: `${labelTerm} · ${bestRule.rule.product}`,
      matchedRule: bestRule.rule,
    };
  }

  // Fallback to Terminal productSpecs
  const candidateTerminals = portTerminals.filter((t) => {
    if (!terminalId || terminalId === 'ALL') return true;
    return (
      t.id === terminalId ||
      t.id === parentTerminalId ||
      (t.concessionaires ?? []).some((c) => c.id === terminalId)
    );
  });

  for (const term of candidateTerminals) {
    for (const ps of term.productSpecs ?? []) {
      const pScore = Math.max(
        scoreProductMatch(ps.product, cleanProduct),
        scoreProductMatch(ps.productEn ?? '', cleanProduct)
      );
      if (pScore > 0) {
        const rateNum = extractNumericOpsRateFromText(ps.dischargeRate);
        if (rateNum && rateNum > 0) {
          return {
            opsRateMtHr: rateNum,
            source: 'terminal_spec',
            matchedLabel: `${term.name} · ${ps.product}`,
          };
        }
      }
    }
  }

  return null;
}

export function buildDefaultOpsRateCsvTemplate(): string {
  const header = OPS_RATE_SHEET_HEADERS.join('\t');
  const rows = DEFAULT_OPS_RATE_RULES.map((r) =>
    [
      r.portId,
      r.terminalName ?? 'ALL',
      r.product,
      r.vesselType ?? 'ALL',
      String(r.opsRateMtHr),
      r.unit ?? 'MT/hr',
      r.notes ?? '',
      r.active ? 'TRUE' : 'FALSE',
    ].join('\t')
  );
  return [header, ...rows].join('\n');
}
