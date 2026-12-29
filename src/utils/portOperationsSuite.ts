import type {
  HubState,
  Language,
  PdaInput,
  PdaVesselType,
  PortArea,
  PortCallSofRecord,
  PortProfile,
  SofMilestoneItem,
  Terminal,
  VesselFitBerthResult,
  VesselFitInput,
  VesselFitVerdict,
  VesselLineupEntry,
  WeatherStatus,
} from '../types/port';
import {
  getAnnualClosureDays,
  getPortOperationalSupplement,
} from '../data/portOperationsEnrichment';
import { getPortAirportMapProfile } from '../data/portAirportRoutes';
import { calculatePda, matchesSemanticCargo } from './pdaEngine';

function parseDwtFromText(text?: string): number | undefined {
  if (!text) return undefined;
  const match = text.replace(/,/g, '').match(/(\d{4,6})\s*(dwt|tpm|mt|ton)/i);
  if (!match) return undefined;
  const val = Number(match[1]);
  return Number.isFinite(val) && val > 500 ? val : undefined;
}

/**
 * Evaluates every berth across the port's terminals against a candidate vessel's dimensions
 * and optional target commodity.
 */
export function evaluateVesselFitForPort(
  input: VesselFitInput,
  terminals: Terminal[],
  areas: PortArea[]
): VesselFitBerthResult[] {
  const areaById = new Map(areas.map((a) => [a.id, a]));
  const query = (input.productQuery ?? '').trim();
  const results: VesselFitBerthResult[] = [];

  for (const terminal of terminals) {
    const area = areaById.get(terminal.areaId);
    const areaName = area?.name ?? terminal.areaId;

    const terminalCommodityHaystack = [
      terminal.name,
      terminal.operator,
      terminal.shortDesc,
      ...(terminal.cargoGroups ?? []),
      ...(terminal.productSpecs ?? []).flatMap((ps) => [ps.product, ps.productEn]),
      ...(terminal.concessionaires ?? []).flatMap((c) => [
        c.name,
        c.cargoCategory,
        ...(c.productsList ?? []),
        c.infrastructure ?? '',
      ]),
    ].join(' ');

    for (const berth of terminal.berths) {
      const maxLoaM = Number(berth.maxLoaM) || 0;
      const maxBeamM = Number(berth.maxBeamM) || 0;
      const maxDraftM = Number(berth.maxDraftM) || Number(area?.operationalDraftM) || 0;
      const maxDwtMt = parseDwtFromText(
        `${berth.pierSheet?.maxDwt ?? ''} ${berth.pierSheet?.maxDisplacement ?? ''} ${berth.restrictions ?? ''}`
      );

      const loaMarginM = Number((maxLoaM - input.loaM).toFixed(2));
      const beamMarginM = Number((maxBeamM - input.beamM).toFixed(2));
      const draftMarginM = Number((maxDraftM - input.draftM).toFixed(2));

      const berthHaystack = `${terminalCommodityHaystack} ${berth.name} ${(berth.products ?? []).join(' ')} ${(berth.cargoGroups ?? []).join(' ')}`;
      const cargoMatches = !query || matchesSemanticCargo(berthHaystack, query);

      const reasonsEs: string[] = [];
      const reasonsEn: string[] = [];
      let verdict: VesselFitVerdict = 'fit';

      // Hard physical limit breaches -> No Fit
      if (maxLoaM > 0 && input.loaM > maxLoaM) {
        verdict = 'no_fit';
        reasonsEs.push(`Eslora excede límite (+${Math.abs(loaMarginM).toFixed(1)} m sobre ${maxLoaM} m)`);
        reasonsEn.push(`LOA exceeds limit (+${Math.abs(loaMarginM).toFixed(1)} m over ${maxLoaM} m)`);
      }
      if (maxBeamM > 0 && input.beamM > maxBeamM) {
        verdict = 'no_fit';
        reasonsEs.push(`Manga excede límite (+${Math.abs(beamMarginM).toFixed(1)} m sobre ${maxBeamM} m)`);
        reasonsEn.push(`Beam exceeds limit (+${Math.abs(beamMarginM).toFixed(1)} m over ${maxBeamM} m)`);
      }
      if (maxDraftM > 0 && input.draftM > maxDraftM) {
        verdict = 'no_fit';
        reasonsEs.push(`Calado excede autorizado (+${Math.abs(draftMarginM).toFixed(2)} m sobre ${maxDraftM} m)`);
        reasonsEn.push(`Draft exceeds limit (+${Math.abs(draftMarginM).toFixed(2)} m over ${maxDraftM} m)`);
      }
      if (input.dwtMt && maxDwtMt && input.dwtMt > maxDwtMt) {
        verdict = 'no_fit';
        reasonsEs.push(`DWT excede tope estructural (${input.dwtMt.toLocaleString()} > ${maxDwtMt.toLocaleString()} MT)`);
        reasonsEn.push(`DWT exceeds berth rating (${input.dwtMt.toLocaleString()} > ${maxDwtMt.toLocaleString()} MT)`);
      }

      // Marginal / operational conditions when physically within envelope
      if (verdict !== 'no_fit') {
        if (maxDraftM > 0 && draftMarginM < 0.4) {
          verdict = 'conditional';
          reasonsEs.push(`Margen UKC ajustado (${draftMarginM.toFixed(2)} m): validar marea/densidad`);
          reasonsEn.push(`Tight UKC margin (${draftMarginM.toFixed(2)} m): verify tide/density`);
        }
        if (maxLoaM > 0 && loaMarginM < 5) {
          verdict = 'conditional';
          reasonsEs.push(`Eslora al límite (margen ${loaMarginM.toFixed(1)} m): confirmar bolardos y remolcadores`);
          reasonsEn.push(`Near LOA ceiling (${loaMarginM.toFixed(1)} m margin): confirm bollards & tugs`);
        }
        if (maxBeamM > 0 && beamMarginM < 1.5) {
          verdict = 'conditional';
          reasonsEs.push(`Manga estrecha (margen ${beamMarginM.toFixed(1)} m): alcance de grúas/brazos`);
          reasonsEn.push(`Tight beam clearance (${beamMarginM.toFixed(1)} m): verify crane/arm outreach`);
        }
        const restrictionText = `${berth.restrictions ?? ''} ${berth.restrictionsEn ?? ''}`.toLowerCase();
        if (
          area?.daylightOnly ||
          restrictionText.includes('diurn') ||
          restrictionText.includes('daylight') ||
          restrictionText.includes('marea') ||
          restrictionText.includes('tide')
        ) {
          if (verdict === 'fit') verdict = 'conditional';
          reasonsEs.push('Aplica ventana diurna o restricción de marea/corriente');
          reasonsEn.push('Daylight-only or tidal/current window applies');
        }
        if (!cargoMatches) {
          verdict = 'conditional';
          reasonsEs.push(`Producto "${query}" no figura como especialidad principal de este muelle`);
          reasonsEn.push(`Commodity "${query}" is not listed as primary specialty at this berth`);
        }
      }

      if (reasonsEs.length === 0) {
        reasonsEs.push('Dimensiones y especialidad dentro de parámetros estándar');
        reasonsEn.push('Dimensions and cargo profile within standard limits');
      }

      results.push({
        terminalId: terminal.id,
        terminalName: terminal.name,
        areaName,
        berthId: berth.id,
        berthName: berth.name,
        verdict,
        maxLoaM,
        maxBeamM,
        maxDraftM,
        maxDwtMt,
        loaMarginM,
        beamMarginM,
        draftMarginM,
        cargoMatches,
        reasonsEs,
        reasonsEn,
      });
    }
  }

  const order: Record<VesselFitVerdict, number> = {
    fit: 0,
    conditional: 1,
    no_fit: 2,
  };

  return results.sort((a, b) => {
    if (order[a.verdict] !== order[b.verdict]) return order[a.verdict] - order[b.verdict];
    if (a.cargoMatches !== b.cargoMatches) return a.cargoMatches ? -1 : 1;
    return b.draftMarginM - a.draftMarginM;
  });
}

export interface FwaCalculationResult {
  fwaMm: number;
  dwaMm: number;
  dwaM: number;
  adjustedDockDraftM: number;
  isApproximated: boolean;
  waterLabelEs: string;
  waterLabelEn: string;
}

/**
 * Calculates Fresh Water Allowance (FWA) and Dock Water Allowance (DWA) for transitioning
 * from seawater (1025 kg/m³) into brackish or freshwater port basins.
 */
export function calculateFreshWaterAllowance(params: {
  summerDraftM: number;
  waterDensityKgM3: number;
  displacementMt?: number;
  tpcMtPerCm?: number;
}): FwaCalculationResult {
  const safeDraft = Math.max(0.5, Number(params.summerDraftM) || 10);
  const clampedDensity = Math.min(1026, Math.max(1000, Number(params.waterDensityKgM3) || 1025));

  const hasHydrostatics =
    Number(params.displacementMt) > 0 && Number(params.tpcMtPerCm) > 0;

  // Standard hydrostatic formula: FWA (cm) = Displacement / (40 * TPC) -> mm = * 10
  // Rule-of-thumb fallback when hydrostatics omitted: FWA ≈ Summer Draft / 48
  const fwaMmRaw = hasHydrostatics
    ? ((params.displacementMt! / (40 * params.tpcMtPerCm!)) * 10)
    : (safeDraft / 48) * 1000;

  const fwaMm = Math.round(fwaMmRaw);
  const densityDelta = Math.max(0, 1025 - clampedDensity);
  const dwaMm = Math.round((fwaMmRaw * densityDelta) / 25);
  const dwaM = Number((dwaMm / 1000).toFixed(3));
  const adjustedDockDraftM = Number((safeDraft + dwaM).toFixed(3));

  const waterLabelEs =
    clampedDensity <= 1004
      ? 'Agua dulce fluvial'
      : clampedDensity < 1022
      ? 'Agua salobre (estuario / río)'
      : 'Agua de mar plena';
  const waterLabelEn =
    clampedDensity <= 1004
      ? 'Fresh river water'
      : clampedDensity < 1022
      ? 'Brackish water (estuary / river)'
      : 'Full seawater';

  return {
    fwaMm,
    dwaMm,
    dwaM,
    adjustedDockDraftM,
    isApproximated: !hasHydrostatics,
    waterLabelEs,
    waterLabelEn,
  };
}

export interface MultiPortComparisonInput {
  vesselType: PdaVesselType;
  grt: number;
  loaM: number;
  beamM: number;
  draftM: number;
  cargoTons: number;
  productQuery: string;
  exchangeRateMxnPerUsd: number;
}

export interface MultiPortComparisonRow {
  port: PortProfile;
  maxOperationalDraftM: number;
  draftFits: boolean;
  fitBerthsCount: number;
  conditionalBerthsCount: number;
  totalBerthsCount: number;
  lineupActiveCount: number;
  annualClosureDays: number;
  waterDensityKgM3: number;
  nearestAirportLabel: string;
  estimatedOpsRateMtHr: number;
  estimatedStayHours: number;
  estimatedPdaUsd: number;
  estimatedPdaMxn: number;
  hasPortSpecificTariffs: boolean;
}

export function comparePortsSideBySide(
  portIds: string[],
  input: MultiPortComparisonInput,
  hubState: HubState
): MultiPortComparisonRow[] {
  const uniqueIds = Array.from(new Set(portIds)).slice(0, 3);
  const rows: MultiPortComparisonRow[] = [];

  for (const pid of uniqueIds) {
    const port = hubState.ports.find((p) => p.id === pid);
    if (!port) continue;

    const portAreas = hubState.areas.filter((a) => a.portId === pid);
    const portTerminals = hubState.terminals.filter((t) => t.portId === pid);
    const maxOperationalDraftM =
      portAreas.length > 0
        ? Math.max(...portAreas.map((a) => Number(a.operationalDraftM) || 0))
        : 0;

    const fitResults = evaluateVesselFitForPort(
      {
        loaM: input.loaM,
        beamM: input.beamM,
        draftM: input.draftM,
        productQuery: input.productQuery,
      },
      portTerminals,
      portAreas
    );
    const fitBerthsCount = fitResults.filter((r) => r.verdict === 'fit').length;
    const conditionalBerthsCount = fitResults.filter((r) => r.verdict === 'conditional').length;

    const lineupActiveCount = (hubState.lineup ?? []).filter(
      (l) =>
        l.portId === pid &&
        (l.status === 'EXPECTED' || l.status === 'ANCHORED' || l.status === 'BERTHED')
    ).length;

    const supplement = getPortOperationalSupplement(pid);
    const annualClosureDays = getAnnualClosureDays(supplement);
    const airportMap = getPortAirportMapProfile(pid);
    const primaryAirportRoute = airportMap.airports[0];
    const nearestAirportLabel = primaryAirportRoute
      ? `${primaryAirportRoute.iata} · ${airportMap.asipona.shortLabelEs} ${primaryAirportRoute.fromAsipona.distanceKm} km / ${airportMap.pemex.shortLabelEs} ${primaryAirportRoute.fromPemex.distanceKm} km`
      : 'N/A';

    // Match an operational rate rule if present for port + product, else vessel-type baseline
    const matchingRule = (hubState.opsRateRules ?? []).find(
      (r) =>
        r.active !== false &&
        (r.portId === pid || r.portId === 'ALL') &&
        (!input.productQuery.trim() ||
          matchesSemanticCargo(r.product, input.productQuery))
    );
    const baselineRateByType: Record<string, number> = {
      'Dry Bulk': 280,
      'Tanker / Chemical': 260,
      'Crude / Aframax': 950,
      'Gas Carrier (LPG/Ethane)': 220,
      'Container': 450,
      'General Cargo / Steel': 140,
      'Rail Ferry': 350,
      'Offshore': 180,
    };
    const estimatedOpsRateMtHr =
      matchingRule?.opsRateMtHr && matchingRule.opsRateMtHr > 0
        ? matchingRule.opsRateMtHr
        : baselineRateByType[input.vesselType] ?? 220;

    const estimatedStayHours = Math.max(
      18,
      Math.ceil((Math.max(1000, input.cargoTons) / estimatedOpsRateMtHr) + 10)
    );

    const portTariffs = hubState.tariffs.filter((t) => t.portId === pid);
    const effectiveTariffs =
      portTariffs.length > 0
        ? portTariffs
        : hubState.tariffs.filter((t) => t.portId === 'mxcoa');

    const safeGt = Math.max(1000, input.grt);
    const pdaInput: PdaInput = {
      portId: portTariffs.length > 0 ? pid : 'mxcoa',
      areaId: portAreas[0]?.id ?? 'area-coa-recinto',
      terminalId: portTerminals[0]?.id,
      terminalName: portTerminals[0]?.name ?? '',
      vesselName: 'BENCHMARK VESSEL',
      vesselType: input.vesselType,
      purpose: 'DISCHARGE',
      cargoDescription: input.productQuery || 'General Cargo',
      gt: safeGt,
      dwt: Math.round(safeGt * 1.55),
      loaM: input.loaM,
      beamM: input.beamM,
      cargoTons: input.cargoTons,
      opsRateMtHr: estimatedOpsRateMtHr,
      portStayHours: estimatedStayHours,
      daysAlongside: Math.max(1, Math.ceil(estimatedStayHours / 24)),
      tugsCount: input.loaM >= 180 ? 2 : 1,
      tugHours: 2,
      movements: 2,
      usdToMxn: input.exchangeRateMxnPerUsd || 18.2,
    };

    const pdaResult = calculatePda(pdaInput, effectiveTariffs);

    rows.push({
      port,
      maxOperationalDraftM,
      draftFits: maxOperationalDraftM >= input.draftM,
      fitBerthsCount,
      conditionalBerthsCount,
      totalBerthsCount: fitResults.length,
      lineupActiveCount,
      annualClosureDays,
      waterDensityKgM3: supplement.seasonality.waterDensityKgM3,
      nearestAirportLabel,
      estimatedOpsRateMtHr,
      estimatedStayHours,
      estimatedPdaUsd: pdaResult.totalUsd,
      estimatedPdaMxn: pdaResult.totalMxn,
      hasPortSpecificTariffs: portTariffs.length > 0,
    });
  }

  return rows;
}

export const DEFAULT_SOF_MILESTONES: Omit<SofMilestoneItem, 'completed' | 'timestamp' | 'remarks'>[] = [
  {
    id: 'sof-pre-72h',
    phase: 'pre-arrival',
    labelEs: 'Aviso Pre-Arribo 72/48 h y Declaración VUMCE',
    labelEn: '72/48h Pre-Arrival Notice & VUMCE Filing',
  },
  {
    id: 'sof-pre-ops',
    phase: 'pre-arrival',
    labelEs: 'Junta de Operaciones ASIPONA y asignación de muelle',
    labelEn: 'ASIPONA Operations Meeting & Berth Allocation',
  },
  {
    id: 'sof-arr-eosp',
    phase: 'arrival',
    labelEs: 'EOSP / Arribo a boya de recalada / Fondeo',
    labelEn: 'EOSP / Arrived Pilot Station / Anchored',
  },
  {
    id: 'sof-arr-nor',
    phase: 'arrival',
    labelEs: 'Notice of Readiness (NOR) presentado',
    labelEn: 'Notice of Readiness (NOR) Tendered',
  },
  {
    id: 'sof-arr-pob',
    phase: 'arrival',
    labelEs: 'Piloto a bordo (POB) e inicio de maniobra de entrada',
    labelEn: 'Pilot On Board (POB) & Inward Transit',
  },
  {
    id: 'sof-arr-allfast',
    phase: 'arrival',
    labelEs: 'Buque atracado y amarrado firme (All Fast)',
    labelEn: 'Vessel Berthed & All Fast Alongside',
  },
  {
    id: 'sof-arr-pratique',
    phase: 'arrival',
    labelEs: 'Libre Plática (Sanidad / INM / Aduana / SENASICA)',
    labelEn: 'Free Pratique Granted (Health / INM / Customs / SENASICA)',
  },
  {
    id: 'sof-ops-survey',
    phase: 'operations',
    labelEs: 'Draft Survey inicial / Inspección de bodegas o tanques',
    labelEn: 'Initial Draft Survey / Hold or Tank Inspection',
  },
  {
    id: 'sof-ops-commenced',
    phase: 'operations',
    labelEs: 'Inicio de carga / descarga',
    labelEn: 'Cargo Operations Commenced',
  },
  {
    id: 'sof-ops-completed',
    phase: 'operations',
    labelEs: 'Término de carga / descarga y Draft Survey final',
    labelEn: 'Cargo Operations Completed & Final Draft Survey',
  },
  {
    id: 'sof-dep-docs',
    phase: 'departure',
    labelEs: 'Cierre documental y Despacho de Salida (Capitanía)',
    labelEn: 'Cargo Docs Signed & Port Clearance (Harbor Master)',
  },
  {
    id: 'sof-dep-castoff',
    phase: 'departure',
    labelEs: 'Piloto a bordo salida, desatraque (Cast Off) y COSP',
    labelEn: 'Outbound POB, Cast Off & COSP / Sailed',
  },
];

export function createDefaultSofRecord(
  portId: string,
  defaultTerminal = ''
): PortCallSofRecord {
  return {
    id: `sof-${portId}-${Date.now()}`,
    portId,
    vesselName: 'M/V SAMPLE VESSEL',
    imo: '9876543',
    terminalName: defaultTerminal,
    cargo: 'Yellow Corn / Bulk',
    cargoQtyMt: 25000,
    operationType: 'Discharge',
    masterName: 'Capt. A. Master',
    milestones: DEFAULT_SOF_MILESTONES.map((step, idx) => ({
      ...step,
      completed: idx < 2,
      timestamp: '',
      remarks: '',
    })),
    updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generateSofStandaloneHtml(
  record: PortCallSofRecord,
  port: PortProfile,
  lang: Language
): string {
  const isEs = lang === 'es';
  const rowsHtml = record.milestones
    .map((m) => {
      const statusLabel = m.completed
        ? isEs
          ? 'COMPLETADO'
          : 'DONE'
        : isEs
        ? 'PENDIENTE'
        : 'PENDING';
      const statusColor = m.completed ? '#15803d' : '#64748b';
      return `
        <tr>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;font-size:12px;color:#0f172a;font-weight:600;">${escapeHtml(
            isEs ? m.labelEs : m.labelEn
          )}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;font-size:12px;font-family:monospace;color:#1e293b;white-space:nowrap;">${escapeHtml(
            m.timestamp || '—'
          )}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;font-size:11px;font-weight:700;color:${statusColor};white-space:nowrap;">${statusLabel}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;font-size:12px;color:#475569;">${escapeHtml(
            m.remarks || '—'
          )}</td>
        </tr>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="${lang}">
<head><meta charset="utf-8" /><title>Statement of Facts — ${escapeHtml(record.vesselName)}</title></head>
<body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="800" cellpadding="0" cellspacing="0" align="center" style="width:800px;max-width:100%;margin:0 auto;background:#ffffff;border:1px solid #cbd5e1;border-collapse:collapse;">
    <tr>
      <td style="background:#042447;color:#ffffff;padding:20px 24px;">
        <div style="font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#93c5fd;font-weight:700;">INCHCAPE SHIPPING SERVICES · MEXICO</div>
        <div style="font-size:20px;font-weight:700;margin-top:4px;">STATEMENT OF FACTS (SOF)</div>
        <div style="font-size:12px;color:#cbd5e1;margin-top:2px;">${escapeHtml(port.name)} (${escapeHtml(port.unLocode)}) · ${escapeHtml(record.updatedAt)}</div>
      </td>
    </tr>
    <tr>
      <td style="padding:18px 24px;background:#f8fafc;border-bottom:1px solid #e2e8f0;">
        <table role="presentation" width="100%" cellpadding="4" cellspacing="0" style="font-size:12px;border-collapse:collapse;">
          <tr>
            <td style="color:#64748b;width:18%;"><strong>${isEs ? 'Buque:' : 'Vessel:'}</strong></td>
            <td style="color:#0f172a;width:32%;font-weight:700;">${escapeHtml(record.vesselName)} (IMO ${escapeHtml(record.imo || 'N/A')})</td>
            <td style="color:#64748b;width:18%;"><strong>${isEs ? 'Terminal:' : 'Terminal:'}</strong></td>
            <td style="color:#0f172a;width:32%;">${escapeHtml(record.terminalName || 'N/A')}</td>
          </tr>
          <tr>
            <td style="color:#64748b;"><strong>${isEs ? 'Operación:' : 'Operation:'}</strong></td>
            <td style="color:#0f172a;">${escapeHtml(record.operationType)}</td>
            <td style="color:#64748b;"><strong>${isEs ? 'Carga / Ton.:' : 'Cargo / Qty:'}</strong></td>
            <td style="color:#0f172a;">${escapeHtml(record.cargo)} · ${record.cargoQtyMt.toLocaleString('en-US')} MT</td>
          </tr>
          <tr>
            <td style="color:#64748b;"><strong>${isEs ? 'Capitán:' : 'Master:'}</strong></td>
            <td style="color:#0f172a;">${escapeHtml(record.masterName || 'N/A')}</td>
            <td style="color:#64748b;"><strong>${isEs ? 'Autoridad:' : 'Authority:'}</strong></td>
            <td style="color:#0f172a;">${escapeHtml(port.authority)}</td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:18px 24px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #e2e8f0;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th align="left" style="padding:8px 10px;font-size:11px;text-transform:uppercase;color:#334155;border-bottom:1px solid #cbd5e1;">${isEs ? 'Hito Operativo' : 'Operational Milestone'}</th>
              <th align="left" style="padding:8px 10px;font-size:11px;text-transform:uppercase;color:#334155;border-bottom:1px solid #cbd5e1;">${isEs ? 'Fecha / Hora (LT)' : 'Date / Time (LT)'}</th>
              <th align="left" style="padding:8px 10px;font-size:11px;text-transform:uppercase;color:#334155;border-bottom:1px solid #cbd5e1;">${isEs ? 'Estatus' : 'Status'}</th>
              <th align="left" style="padding:8px 10px;font-size:11px;text-transform:uppercase;color:#334155;border-bottom:1px solid #cbd5e1;">${isEs ? 'Observaciones' : 'Remarks'}</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:16px 24px 24px 24px;font-size:11px;color:#475569;">
        <table role="presentation" width="100%" cellpadding="8" cellspacing="0">
          <tr>
            <td width="50%" style="border-top:1px solid #94a3b8;padding-top:8px;"><strong>Master / Chief Officer</strong><br/>M/V ${escapeHtml(record.vesselName)}</td>
            <td width="50%" style="border-top:1px solid #94a3b8;padding-top:8px;"><strong>Inchcape Shipping Services</strong><br/>Port Agency · ${escapeHtml(port.name)}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export interface DailyProspectInput {
  port: PortProfile;
  weather?: WeatherStatus;
  vesselName: string;
  imo: string;
  terminalName: string;
  berthName: string;
  agencyRole: 'Charterers Agent' | 'Owners / Husbandry Agent' | 'Full Agency';
  operationType: 'Discharging' | 'Loading' | 'Waiting Berth / Anchorage' | 'Bunkering / Husbandry';
  cargo: string;
  totalCargoMt: number;
  completedCargoMt: number;
  opsRateMtHr: number;
  etbOrAllFast: string;
  etcEstimate: string;
  next24hProspects: string;
  remarks: string;
  reportDateTime: string;
  includeLineupSummary: boolean;
  activeLineup: VesselLineupEntry[];
}

export interface DailyProspectMetrics {
  totalMt: number;
  completedMt: number;
  remainingMt: number;
  progressPct: number;
  estRemainingHours: number;
}

export function calculateDailyProspectMetrics(
  totalCargoMt: number,
  completedCargoMt: number,
  opsRateMtHr: number
): DailyProspectMetrics {
  const totalMt = Math.max(0, Number(totalCargoMt) || 0);
  const completedMt = Math.max(0, Math.min(totalMt, Number(completedCargoMt) || 0));
  const remainingMt = Math.max(0, Number((totalMt - completedMt).toFixed(2)));
  const progressPct = totalMt > 0 ? Math.min(100, Math.round((completedMt / totalMt) * 100)) : 0;
  const safeRate = Number(opsRateMtHr) > 0 ? Number(opsRateMtHr) : 0;
  const estRemainingHours =
    safeRate > 0 && remainingMt > 0 ? Number((remainingMt / safeRate).toFixed(1)) : 0;

  return {
    totalMt,
    completedMt,
    remainingMt,
    progressPct,
    estRemainingHours,
  };
}

export function generateDailyProspectPlainText(
  input: DailyProspectInput,
  lang: Language
): string {
  const isEs = lang === 'es';
  const metrics = calculateDailyProspectMetrics(
    input.totalCargoMt,
    input.completedCargoMt,
    input.opsRateMtHr
  );
  const portStatus = input.weather?.portStatus ?? (isEs ? 'Abierto a toda navegación' : 'Open to all navigation');
  const weatherSummary = input.weather
    ? `${input.weather.windKnots} kt ${input.weather.windDirection} · ${isEs ? 'Oleaje' : 'Swell'} ${input.weather.waveHeightM} m · Vis. ${isEs ? input.weather.visibilityNm : (input.weather.visibilityNmEn ?? input.weather.visibilityNm)}`
    : 'N/A';

  const lines: string[] = [
    isEs
      ? `DAILY PROSPECT / REPORTE OPERATIVO — ${input.port.name.toUpperCase()} (${input.port.unLocode})`
      : `DAILY PROSPECT / OPERATIONAL UPDATE — ${input.port.name.toUpperCase()} (${input.port.unLocode})`,
    `${isEs ? 'Fecha/Hora' : 'Date/Time'}: ${input.reportDateTime}`,
    `${isEs ? 'Estatus Puerto' : 'Port Status'}: ${portStatus} (${weatherSummary})`,
    '------------------------------------------',
    `${isEs ? 'Buque' : 'Vessel'}: ${input.vesselName || 'TBN'}${input.imo ? ` (IMO ${input.imo})` : ''}`,
    `${isEs ? 'Agenciamiento' : 'Agency Role'}: ${input.agencyRole}`,
    `${isEs ? 'Terminal / Muelle' : 'Terminal / Berth'}: ${input.terminalName || 'TBC'}${input.berthName ? ` — ${input.berthName}` : ''}`,
    `${isEs ? 'Operación / Carga' : 'Operation / Cargo'}: ${input.operationType} · ${input.cargo || 'N/A'}`,
    `${isEs ? 'ETB / Atraque' : 'ETB / All Fast'}: ${input.etbOrAllFast || 'TBC'}`,
    `${isEs ? 'ETC / ETD Est.' : 'Est. ETC / ETD'}: ${input.etcEstimate || (metrics.estRemainingHours > 0 ? `~${metrics.estRemainingHours} h ${isEs ? 'restantes' : 'remaining'}` : 'TBC')}`,
    '------------------------------------------',
    `${isEs ? 'Avance de Carga' : 'Cargo Progress'}: ${metrics.completedMt.toLocaleString('en-US')} / ${metrics.totalMt.toLocaleString('en-US')} MT (${metrics.progressPct}%)`,
    `${isEs ? 'Pendiente (ROB/Rem.)' : 'Balance Remaining'}: ${metrics.remainingMt.toLocaleString('en-US')} MT${
      input.opsRateMtHr > 0
        ? ` @ ${input.opsRateMtHr} MT/hr (~${metrics.estRemainingHours} h)`
        : ''
    }`,
  ];

  if (input.next24hProspects.trim()) {
    lines.push(
      '',
      isEs ? 'PROSPECTO PRÓXIMAS 24 HRS:' : 'NEXT 24 HRS PROSPECTS:',
      input.next24hProspects.trim()
    );
  }

  if (input.remarks.trim()) {
    lines.push(
      '',
      isEs ? 'OBSERVACIONES / RESTRICCIONES:' : 'REMARKS / CONSTRAINTS:',
      input.remarks.trim()
    );
  }

  if (input.includeLineupSummary && input.activeLineup.length > 0) {
    lines.push(
      '',
      isEs
        ? `RESUMEN LINE-UP ACTIVO (${input.activeLineup.length} buques en puerto/fondeo):`
        : `ACTIVE PORT LINE-UP SNAPSHOT (${input.activeLineup.length} vessels):`
    );
    input.activeLineup.slice(0, 6).forEach((v) => {
      lines.push(
        `• ${v.vesselName} [${v.status}] — ${v.terminalOrBerth || 'TBC'} · ${v.cargo} (${v.etaOrEtd})`
      );
    });
  }

  lines.push(
    '',
    'Best regards / Saludos cordiales,',
    `Inchcape Shipping Services Mexico · ${input.port.name}`
  );

  return lines.join('\n');
}

export function generateDailyProspectEmailHtml(
  input: DailyProspectInput,
  lang: Language
): string {
  const isEs = lang === 'es';
  const metrics = calculateDailyProspectMetrics(
    input.totalCargoMt,
    input.completedCargoMt,
    input.opsRateMtHr
  );
  const portStatus = input.weather?.portStatus ?? (isEs ? 'Abierto a toda navegación' : 'Open to all navigation');
  const weatherLine = input.weather
    ? `${input.weather.windKnots} kt ${input.weather.windDirection} · ${isEs ? 'Oleaje' : 'Swell'} ${input.weather.waveHeightM} m · Vis. ${isEs ? input.weather.visibilityNm : (input.weather.visibilityNmEn ?? input.weather.visibilityNm)}`
    : 'N/A';

  const lineupRows =
    input.includeLineupSummary && input.activeLineup.length > 0
      ? `
    <tr>
      <td style="padding:14px 24px 6px 24px;">
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:#042447;margin-bottom:8px;">${
          isEs ? 'Line-Up Activo en Puerto' : 'Active Port Line-Up Snapshot'
        } (${input.activeLineup.length})</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #e2e8f0;font-size:12px;">
          <thead>
            <tr style="background:#f1f5f9;color:#334155;">
              <th align="left" style="padding:6px 8px;border-bottom:1px solid #cbd5e1;">${isEs ? 'Buque' : 'Vessel'}</th>
              <th align="left" style="padding:6px 8px;border-bottom:1px solid #cbd5e1;">${isEs ? 'Estatus' : 'Status'}</th>
              <th align="left" style="padding:6px 8px;border-bottom:1px solid #cbd5e1;">Terminal / Muelle</th>
              <th align="right" style="padding:6px 8px;border-bottom:1px solid #cbd5e1;">ETA / ETD</th>
            </tr>
          </thead>
          <tbody>
            ${input.activeLineup
              .slice(0, 6)
              .map(
                (v) => `
              <tr>
                <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a;">${escapeHtml(v.vesselName)}</td>
                <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;color:#0369a1;font-weight:600;">${escapeHtml(v.status)}</td>
                <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;color:#475569;">${escapeHtml(v.terminalOrBerth || 'TBC')}</td>
                <td align="right" style="padding:6px 8px;border-bottom:1px solid #e2e8f0;font-family:monospace;color:#0f172a;">${escapeHtml(v.etaOrEtd || 'TBC')}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </td>
    </tr>`
      : '';

  return `<!DOCTYPE html>
<html lang="${lang}">
<head><meta charset="utf-8" /><title>Daily Prospect — ${escapeHtml(input.vesselName || input.port.name)}</title></head>
<body style="margin:0;padding:20px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="760" cellpadding="0" cellspacing="0" align="center" style="width:760px;max-width:100%;margin:0 auto;background:#ffffff;border:1px solid #cbd5e1;border-collapse:collapse;">
    <tr>
      <td style="background:#042447;color:#ffffff;padding:18px 24px;">
        <div style="font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#93c5fd;font-weight:700;">INCHCAPE SHIPPING SERVICES · MEXICO</div>
        <div style="font-size:19px;font-weight:700;margin-top:4px;">${
          isEs ? 'DAILY PROSPECT / REPORTE OPERATIVO' : 'DAILY PROSPECT / OPERATIONAL UPDATE'
        }</div>
        <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">${escapeHtml(input.port.name)} (${escapeHtml(input.port.unLocode)}) · ${escapeHtml(input.reportDateTime)}</div>
      </td>
    </tr>
    <tr>
      <td style="padding:12px 24px;background:#f0f7ff;border-bottom:1px solid #bfdbfe;font-size:12.5px;color:#042447;">
        <strong>${isEs ? 'Estatus Portuario:' : 'Port Status:'}</strong> ${escapeHtml(portStatus)} &nbsp;|&nbsp; <strong>${isEs ? 'Clima:' : 'Weather:'}</strong> ${escapeHtml(weatherLine)}
      </td>
    </tr>
    <tr>
      <td style="padding:18px 24px;">
        <table role="presentation" width="100%" cellpadding="5" cellspacing="0" style="font-size:12.5px;border-collapse:collapse;">
          <tr>
            <td style="color:#64748b;width:20%;"><strong>${isEs ? 'Buque / IMO:' : 'Vessel / IMO:'}</strong></td>
            <td style="color:#0f172a;width:30%;font-weight:700;">${escapeHtml(input.vesselName || 'TBN')}${input.imo ? ` (${escapeHtml(input.imo)})` : ''}</td>
            <td style="color:#64748b;width:20%;"><strong>${isEs ? 'Agenciamiento:' : 'Agency Role:'}</strong></td>
            <td style="color:#0f172a;width:30%;">${escapeHtml(input.agencyRole)}</td>
          </tr>
          <tr>
            <td style="color:#64748b;"><strong>${isEs ? 'Terminal / Muelle:' : 'Terminal / Berth:'}</strong></td>
            <td style="color:#0f172a;">${escapeHtml(input.terminalName || 'TBC')}${input.berthName ? ` — ${escapeHtml(input.berthName)}` : ''}</td>
            <td style="color:#64748b;"><strong>${isEs ? 'Operación / Carga:' : 'Op. / Cargo:'}</strong></td>
            <td style="color:#0f172a;">${escapeHtml(input.operationType)} · ${escapeHtml(input.cargo || 'N/A')}</td>
          </tr>
          <tr>
            <td style="color:#64748b;"><strong>${isEs ? 'ETB / All Fast:' : 'ETB / All Fast:'}</strong></td>
            <td style="color:#0f172a;font-family:monospace;">${escapeHtml(input.etbOrAllFast || 'TBC')}</td>
            <td style="color:#64748b;"><strong>${isEs ? 'ETC / ETD Est.:' : 'Est. ETC / ETD:'}</strong></td>
            <td style="color:#0f172a;font-family:monospace;">${escapeHtml(input.etcEstimate || (metrics.estRemainingHours > 0 ? `~${metrics.estRemainingHours} h` : 'TBC'))}</td>
          </tr>
        </table>

        <table role="presentation" width="100%" cellpadding="10" cellspacing="0" style="margin-top:14px;background:#f8fafc;border:1px solid #e2e8f0;border-collapse:collapse;font-size:12px;">
          <tr>
            <td width="33%" style="border-right:1px solid #e2e8f0;">
              <div style="color:#64748b;font-size:10.5px;text-transform:uppercase;">${isEs ? 'Operado / Total' : 'Worked / Total'}</div>
              <div style="font-family:monospace;font-size:15px;font-weight:700;color:#042447;margin-top:3px;">${metrics.completedMt.toLocaleString('en-US')} / ${metrics.totalMt.toLocaleString('en-US')} MT</div>
            </td>
            <td width="33%" style="border-right:1px solid #e2e8f0;">
              <div style="color:#64748b;font-size:10.5px;text-transform:uppercase;">${isEs ? 'Pendiente (Balance)' : 'Balance Remaining'}</div>
              <div style="font-family:monospace;font-size:15px;font-weight:700;color:#0f172a;margin-top:3px;">${metrics.remainingMt.toLocaleString('en-US')} MT (${metrics.progressPct}%)</div>
            </td>
            <td width="34%">
              <div style="color:#64748b;font-size:10.5px;text-transform:uppercase;">${isEs ? 'Ritmo / Tiempo Rest.' : 'Rate / Est. Remaining'}</div>
              <div style="font-family:monospace;font-size:15px;font-weight:700;color:#0066cc;margin-top:3px;">${input.opsRateMtHr > 0 ? `${input.opsRateMtHr} MT/h · ~${metrics.estRemainingHours} h` : 'TBC'}</div>
            </td>
          </tr>
        </table>

        ${
          input.next24hProspects.trim()
            ? `<div style="margin-top:14px;"><div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#042447;">${
                isEs ? 'Prospecto Próximas 24 Horas' : 'Next 24 Hours Prospects'
              }</div><div style="margin-top:4px;font-size:12.5px;color:#334155;line-height:1.5;">${escapeHtml(input.next24hProspects).replace(/\n/g, '<br/>')}</div></div>`
            : ''
        }
        ${
          input.remarks.trim()
            ? `<div style="margin-top:12px;"><div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#042447;">${
                isEs ? 'Observaciones y Restricciones' : 'Remarks & Constraints'
              }</div><div style="margin-top:4px;font-size:12.5px;color:#334155;line-height:1.5;">${escapeHtml(input.remarks).replace(/\n/g, '<br/>')}</div></div>`
            : ''
        }
      </td>
    </tr>
    ${lineupRows}
    <tr>
      <td style="padding:14px 24px 20px 24px;border-top:1px solid #e2e8f0;font-size:11.5px;color:#475569;">
        <strong>Inchcape Shipping Services Mexico</strong> · Port Agency ${escapeHtml(input.port.name)} (${escapeHtml(input.port.authority)})
      </td>
    </tr>
  </table>
</body>
</html>`;
}
