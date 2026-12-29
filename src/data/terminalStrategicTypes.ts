import type {
  ConcessionaireTerminal,
  PortProfile,
  Terminal,
  TerminalCommercialProfile,
} from '../types/port';
import {
  buildConcessionaireExecutiveDossier,
  buildTerminalExecutiveDossier,
} from './executiveDossierGenerator';
import {
  enrichTerminalWithNationalSpecs,
  type TerminalExpansionPatch,
} from './nationalProductSpecsBuilder';

export interface ConcessionaireEnrichmentPatch {
  strategicRole: string;
  strategicRoleEn: string;
  commercialServices: string[];
  commercialServicesEn: string[];
  hinterlandAndClients: string;
  hinterlandAndClientsEn: string;
  contractAndTariffNotes: string;
  contractAndTariffNotesEn: string;
  competitiveAdvantages: string[];
  competitiveAdvantagesEn: string[];
  vesselNominationNotes: string;
  vesselNominationNotesEn: string;
}

export interface TerminalStrategicEnrichmentEntry {
  commercialPatch: Partial<TerminalCommercialProfile>;
  addConcessionaires?: ConcessionaireTerminal[];
  concessionairePatches?: Record<string, ConcessionaireEnrichmentPatch>;
}

function buildFallbackPortProfile(portId: string): PortProfile {
  return {
    id: portId,
    shortCode: portId.toUpperCase(),
    country: 'México',
    region: 'GOLFO DE MÉXICO',
    name: `Puerto ${portId.toUpperCase()}`,
    unLocode: portId.toUpperCase(),
    state: 'México',
    coordinates: 'N/D',
    timezone: 'UTC -6',
    vhfChannel: 'CH 16 / CH 12',
    authority: 'ASIPONA / Capitanía de Puerto',
    lineupSourceUrl: '',
    lineupConnector: '',
    heroHeadline: '',
    heroHeadlineEn: '',
    heroSubheadline: '',
    heroSubheadlineEn: '',
    overview: '',
    overviewEn: '',
    heroImageUrl: '',
    channelImageUrl: '',
    isCompleteProfile: false,
    channels: [],
  };
}

export function mergeTerminalStrategicEnrichment(
  terminals: Terminal[],
  enrichmentMap: Record<string, TerminalStrategicEnrichmentEntry>,
  imageFallbacks: {
    hero: string;
    pajaritos: string;
    recintoSur: string;
    channel: string;
  },
  ports: PortProfile[] = [],
  expansionPatches: Record<string, TerminalExpansionPatch> = {}
): Terminal[] {
  const portById = new Map<string, PortProfile>(ports.map((p) => [p.id, p]));

  return terminals.map((term) => {
    const entry = enrichmentMap[term.id];
    const expansion = expansionPatches[term.id];
    const resolvedFallbackImg = term.imageUrl || imageFallbacks.hero;
    const port = portById.get(term.portId) ?? buildFallbackPortProfile(term.portId);

    const existingBerthIds = new Set(term.berths.map((b) => b.id));
    const mergedBerths = [
      ...term.berths,
      ...(expansion?.addBerths ?? []).filter((b) => !existingBerthIds.has(b.id)),
    ];

    const mergedStorageSummary =
      term.storageSummary && expansion?.storageSummaryPatch
        ? { ...term.storageSummary, ...expansion.storageSummaryPatch }
        : term.storageSummary;

    const mergedCommercial: TerminalCommercialProfile | undefined = term.commercialProfile
      ? {
          ...term.commercialProfile,
          ...entry?.commercialPatch,
          customsProcess:
            term.commercialProfile.customsProcess &&
            term.commercialProfile.customsProcess.length > 0
              ? term.commercialProfile.customsProcess
              : entry?.commercialPatch?.customsProcess ?? [],
          customsProcessEn:
            term.commercialProfile.customsProcessEn &&
            term.commercialProfile.customsProcessEn.length > 0
              ? term.commercialProfile.customsProcessEn
              : entry?.commercialPatch?.customsProcessEn ?? [],
          keyClientsOrTrades:
            term.commercialProfile.keyClientsOrTrades &&
            term.commercialProfile.keyClientsOrTrades.length > 0
              ? term.commercialProfile.keyClientsOrTrades
              : entry?.commercialPatch?.keyClientsOrTrades ?? [],
        }
      : undefined;

    const baseConcs = term.concessionaires ?? [];
    const existingIds = new Set(baseConcs.map((c) => c.id));
    const addedConcs: ConcessionaireTerminal[] = [];
    for (const candidate of [
      ...(entry?.addConcessionaires ?? []),
      ...(expansion?.addConcessionaires ?? []),
    ]) {
      if (!existingIds.has(candidate.id)) {
        existingIds.add(candidate.id);
        addedConcs.push({
          ...candidate,
          imageUrl: candidate.imageUrl || resolvedFallbackImg,
        });
      }
    }

    const patchedConcsPreDossier = [...baseConcs, ...addedConcs].map((conc) => {
      const cPatch = entry?.concessionairePatches?.[conc.id];
      return cPatch ? { ...conc, ...cPatch } : conc;
    });

    const enrichedTerminal = enrichTerminalWithNationalSpecs(
      {
        ...term,
        berths: mergedBerths,
        storageSummary: mergedStorageSummary,
        commercialProfile: mergedCommercial,
        concessionaires: patchedConcsPreDossier,
      },
      port,
      expansion?.productSpecs
    );

    const combinedConcs = (enrichedTerminal.concessionaires ?? []).map((conc) => ({
      ...conc,
      executiveDossier:
        conc.executiveDossier ??
        buildConcessionaireExecutiveDossier(conc, enrichedTerminal, port),
    }));

    const finalTerminal: Terminal = {
      ...enrichedTerminal,
      concessionaires: combinedConcs,
    };

    return {
      ...finalTerminal,
      executiveDossier:
        finalTerminal.executiveDossier ??
        buildTerminalExecutiveDossier(finalTerminal, port),
    };
  });
}
