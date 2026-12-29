import type {
  ConcessionaireTerminal,
  PortProfile,
  Terminal,
  TerminalCommercialProfile,
} from '../types/port';
import { TERMINAL_STRATEGIC_GULF_PART1 } from './terminalStrategicGulfPart1';
import { TERMINAL_STRATEGIC_GULF_PART2 } from './terminalStrategicGulfPart2';
import { TERMINAL_STRATEGIC_PACIFIC_PART1 } from './terminalStrategicPacificPart1';
import { TERMINAL_STRATEGIC_PACIFIC_PART2 } from './terminalStrategicPacificPart2';
import { GULF_TERMINAL_EXPANSION_PATCHES } from './nationalTerminalsExpansionGulf';
import { PACIFIC_TERMINAL_EXPANSION_PATCHES } from './nationalTerminalsExpansionPacific';
import type { TerminalExpansionPatch } from './nationalProductSpecsBuilder';
import {
  mergeTerminalStrategicEnrichment,
  type TerminalStrategicEnrichmentEntry,
} from './terminalStrategicTypes';

export const ALL_TERMINAL_STRATEGIC_ENRICHMENT: Record<
  string,
  TerminalStrategicEnrichmentEntry
> = {
  ...TERMINAL_STRATEGIC_GULF_PART1,
  ...TERMINAL_STRATEGIC_GULF_PART2,
  ...TERMINAL_STRATEGIC_PACIFIC_PART1,
  ...TERMINAL_STRATEGIC_PACIFIC_PART2,
};

export const ALL_TERMINAL_EXPANSION_PATCHES: Record<string, TerminalExpansionPatch> = {
  ...GULF_TERMINAL_EXPANSION_PATCHES,
  ...PACIFIC_TERMINAL_EXPANSION_PATCHES,
};

export function applyStrategicTerminalEnrichment(
  terminals: Terminal[],
  imageFallbacks: {
    hero: string;
    pajaritos: string;
    recintoSur: string;
    channel: string;
  },
  ports: PortProfile[] = []
): Terminal[] {
  return mergeTerminalStrategicEnrichment(
    terminals,
    ALL_TERMINAL_STRATEGIC_ENRICHMENT,
    imageFallbacks,
    ports,
    ALL_TERMINAL_EXPANSION_PATCHES
  );
}

function mergeCommercialBackfill(
  existing: TerminalCommercialProfile | undefined,
  seed: TerminalCommercialProfile | undefined
): TerminalCommercialProfile | undefined {
  if (!seed) return existing;
  if (!existing) return seed;

  return {
    ...seed,
    ...existing,
    customsProcess:
      existing.customsProcess && existing.customsProcess.length > 0
        ? existing.customsProcess
        : seed.customsProcess ?? [],
    customsProcessEn:
      existing.customsProcessEn && existing.customsProcessEn.length > 0
        ? existing.customsProcessEn
        : seed.customsProcessEn ?? [],
    keyClientsOrTrades:
      existing.keyClientsOrTrades && existing.keyClientsOrTrades.length > 0
        ? existing.keyClientsOrTrades
        : seed.keyClientsOrTrades ?? [],
    strategicRole: existing.strategicRole || seed.strategicRole,
    strategicRoleEn: existing.strategicRoleEn || seed.strategicRoleEn,
    hinterlandCorridors:
      existing.hinterlandCorridors && existing.hinterlandCorridors.length > 0
        ? existing.hinterlandCorridors
        : seed.hinterlandCorridors,
    hinterlandCorridorsEn:
      existing.hinterlandCorridorsEn && existing.hinterlandCorridorsEn.length > 0
        ? existing.hinterlandCorridorsEn
        : seed.hinterlandCorridorsEn,
    valueAddedServices:
      existing.valueAddedServices && existing.valueAddedServices.length > 0
        ? existing.valueAddedServices
        : seed.valueAddedServices,
    valueAddedServicesEn:
      existing.valueAddedServicesEn && existing.valueAddedServicesEn.length > 0
        ? existing.valueAddedServicesEn
        : seed.valueAddedServicesEn,
    commercialKPIs:
      existing.commercialKPIs && existing.commercialKPIs.length > 0
        ? existing.commercialKPIs
        : seed.commercialKPIs,
    tariffAndContractModel:
      existing.tariffAndContractModel || seed.tariffAndContractModel,
    tariffAndContractModelEn:
      existing.tariffAndContractModelEn || seed.tariffAndContractModelEn,
    expansionPipeline: existing.expansionPipeline || seed.expansionPipeline,
    expansionPipelineEn: existing.expansionPipelineEn || seed.expansionPipelineEn,
    bookingAndWindowProtocol:
      existing.bookingAndWindowProtocol || seed.bookingAndWindowProtocol,
    bookingAndWindowProtocolEn:
      existing.bookingAndWindowProtocolEn || seed.bookingAndWindowProtocolEn,
  };
}

function mergeConcessionaireBackfill(
  existing: ConcessionaireTerminal[],
  seed: ConcessionaireTerminal[]
): ConcessionaireTerminal[] {
  if (seed.length === 0) return existing;
  if (existing.length === 0) return seed;

  const seedById = new Map(seed.map((s) => [s.id, s]));
  const updated = existing.map((conc) => {
    const s = seedById.get(conc.id);
    if (!s) return conc;
    const isVerifiedPdf = Boolean(s.executiveDossier?.verifiedFromPdf);
    return {
      ...s,
      ...conc,
      name: isVerifiedPdf ? s.name : conc.name,
      subdivision: isVerifiedPdf ? s.subdivision : conc.subdivision || s.subdivision,
      subdivisionEn: isVerifiedPdf ? s.subdivisionEn : conc.subdivisionEn || s.subdivisionEn,
      coordinates: isVerifiedPdf ? s.coordinates : conc.coordinates || s.coordinates,
      storageCapacity: isVerifiedPdf
        ? s.storageCapacity
        : conc.storageCapacity || s.storageCapacity,
      storageCapacityEn: isVerifiedPdf
        ? s.storageCapacityEn
        : conc.storageCapacityEn || s.storageCapacityEn,
      productsList: isVerifiedPdf
        ? s.productsList
        : conc.productsList && conc.productsList.length > 0
        ? conc.productsList
        : s.productsList,
      auditSource: isVerifiedPdf ? s.auditSource : conc.auditSource || s.auditSource,
      strategicRole: conc.strategicRole || s.strategicRole,
      strategicRoleEn: conc.strategicRoleEn || s.strategicRoleEn,
      commercialServices:
        conc.commercialServices && conc.commercialServices.length > 0
          ? conc.commercialServices
          : s.commercialServices,
      commercialServicesEn:
        conc.commercialServicesEn && conc.commercialServicesEn.length > 0
          ? conc.commercialServicesEn
          : s.commercialServicesEn,
      hinterlandAndClients: conc.hinterlandAndClients || s.hinterlandAndClients,
      hinterlandAndClientsEn: conc.hinterlandAndClientsEn || s.hinterlandAndClientsEn,
      contractAndTariffNotes:
        conc.contractAndTariffNotes || s.contractAndTariffNotes,
      contractAndTariffNotesEn:
        conc.contractAndTariffNotesEn || s.contractAndTariffNotesEn,
      competitiveAdvantages:
        conc.competitiveAdvantages && conc.competitiveAdvantages.length > 0
          ? conc.competitiveAdvantages
          : s.competitiveAdvantages,
      competitiveAdvantagesEn:
        conc.competitiveAdvantagesEn && conc.competitiveAdvantagesEn.length > 0
          ? conc.competitiveAdvantagesEn
          : s.competitiveAdvantagesEn,
      vesselNominationNotes:
        conc.vesselNominationNotes || s.vesselNominationNotes,
      vesselNominationNotesEn:
        conc.vesselNominationNotesEn || s.vesselNominationNotesEn,
      executiveDossier: isVerifiedPdf
        ? s.executiveDossier
        : conc.executiveDossier ?? s.executiveDossier,
    };
  });

  const existingIds = new Set(updated.map((c) => c.id));
  const missingSeedConcs = seed.filter((s) => !existingIds.has(s.id));
  return [...updated, ...missingSeedConcs];
}

const LEGACY_OBSOLETE_PMD_CONC_IDS = new Set([
  'conc-pmd-feeder',
  'conc-pmd-chp',
  'conc-pmd-fuel',
  'conc-pmd-tender',
]);

export function backfillPersistedTerminalWithSeed(
  saved: Terminal,
  seedMatch: Terminal
): Terminal {
  const isPuertoChiapas = seedMatch.portId === 'mxpmd';
  const rawSavedConcs = saved.concessionaires ?? [];
  const hadObsoletePmd =
    isPuertoChiapas && rawSavedConcs.some((c) => LEGACY_OBSOLETE_PMD_CONC_IDS.has(c.id));
  const sanitizedSavedConcs = isPuertoChiapas
    ? rawSavedConcs.filter((c) => !LEGACY_OBSOLETE_PMD_CONC_IDS.has(c.id))
    : rawSavedConcs;

  const savedBerths = saved.berths ?? [];
  const seedBerthById = new Map(seedMatch.berths.map((b) => [b.id, b]));
  const updatedExistingBerths = savedBerths.map((b) => {
    const sb = seedBerthById.get(b.id);
    if (!sb) return b;
    return {
      ...sb,
      ...b,
      equipment: b.equipment && b.equipment.length > 0 ? b.equipment : sb.equipment,
      connections: b.connections && b.connections.length > 0 ? b.connections : sb.connections,
      products: b.products && b.products.length > 0 ? b.products : sb.products,
      loadingRate: b.loadingRate || sb.loadingRate,
      notes: b.notes || sb.notes,
    };
  });
  const savedBerthIds = new Set(updatedExistingBerths.map((b) => b.id));
  const missingSeedBerths = seedMatch.berths.filter((b) => !savedBerthIds.has(b.id));
  const mergedBerths = [...updatedExistingBerths, ...missingSeedBerths];

  const mergedConcs = mergeConcessionaireBackfill(
    sanitizedSavedConcs,
    seedMatch.concessionaires ?? []
  );

  const seedSpecs = seedMatch.productSpecs ?? [];
  const savedSpecs = saved.productSpecs ?? [];
  const specsBackfilled = savedSpecs.length < seedSpecs.length;
  const mergedProductSpecs = specsBackfilled ? seedSpecs : savedSpecs;

  const shouldRefreshDossier =
    !saved.executiveDossier ||
    missingSeedBerths.length > 0 ||
    mergedConcs.length > sanitizedSavedConcs.length ||
    specsBackfilled ||
    hadObsoletePmd;

  return {
    ...saved,
    storageSummary: saved.storageSummary ?? seedMatch.storageSummary,
    commercialProfile: hadObsoletePmd
      ? seedMatch.commercialProfile
      : mergeCommercialBackfill(saved.commercialProfile, seedMatch.commercialProfile),
    productSpecs: mergedProductSpecs,
    executiveDossier: shouldRefreshDossier
      ? seedMatch.executiveDossier
      : saved.executiveDossier,
    concessionaires: mergedConcs,
    berths: mergedBerths,
  };
}
