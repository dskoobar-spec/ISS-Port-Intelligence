import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  CloudUpload,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  GitCompare,
  HeartPulse,
  History,
  Plane,
  Plus,
  RefreshCw,
  Save,
  Send,
  Train,
  Trash2,
  Truck,
} from 'lucide-react';
import type {
  DailyProspectOperationType,
  HubState,
  Language,
  PortArea,
  PortCallSofRecord,
  PortProfile,
  SofMilestoneItem,
  Terminal,
  VesselCallAgencyType,
  VesselCallServiceType,
  VesselCallSheetSyncConfig,
  VesselCallVesselType,
  WeatherStatus,
} from '../types/port';
import { getPortOperationalSupplement } from '../data/portOperationsEnrichment';
import { getPortAirportMapProfile } from '../data/portAirportRoutes';
import {
  calculateDailyProspectMetrics,
  comparePortsSideBySide,
  createDefaultSofRecord,
  generateDailyProspectEmailHtml,
  generateDailyProspectPlainText,
  generateSofStandaloneHtml,
} from '../utils/portOperationsSuite';
import {
  exportVesselCallsToCsv,
  inferVesselTypeFromCargoOrName,
  normalizeVesselCallRecord,
  VESSEL_CALL_AGENCY_TYPES,
  VESSEL_CALL_SERVICE_TYPES,
  VESSEL_CALL_VESSEL_TYPES,
} from '../utils/vesselCallRegistry';
import {
  getGoogleWorkspaceAccessToken,
  initGoogleWorkspaceAuth,
  signInWithGoogleWorkspace,
  type WorkspaceAuthUser,
} from '../utils/googleWorkspaceAuth';
import {
  createVesselCallRegistrySpreadsheet,
  fetchVesselCallsFromGoogleSheet,
  upsertVesselCallRowInGoogleSheet,
} from '../utils/googleWorkspaceApi';
import { exportExecutivePortDossierPdf } from '../utils/pdfExporter';
import { AirportRouteMap } from './AirportRouteMap';
import { VesselTrafficAnalyticsPanel } from './VesselTrafficAnalyticsPanel';

interface PortIntelligenceSuiteSectionProps {
  port: PortProfile;
  areas: PortArea[];
  terminals: Terminal[];
  hubState: HubState;
  weather?: WeatherStatus;
  sofRecords: PortCallSofRecord[];
  vesselCallSheetSync?: VesselCallSheetSyncConfig;
  lang: Language;
  disableDownloads?: boolean;
  onSelectPort?: (portId: string) => void;
  onSaveSofRecord: (record: PortCallSofRecord) => void;
  onDeleteSofRecord: (recordId: string) => void;
  onMergeSofRecords: (records: PortCallSofRecord[]) => void;
  onUpdateVesselCallSheetSync: (config: VesselCallSheetSyncConfig) => void;
}

type SuiteTab = 'intermodal' | 'daily_prospect' | 'sof' | 'traffic' | 'compare';

function extractCargoMt(cargoText?: string): number | null {
  if (!cargoText) return null;
  const match = cargoText.match(/([\d,.]+)\s*(?:MT|TM|TON)/i);
  if (!match) return null;
  const parsed = Number(match[1].replace(/,/g, ''));
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : null;
}

function nowStamp(): string {
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

function normalizeDailyProspectOp(
  raw?: PortCallSofRecord['operationType']
): DailyProspectOperationType {
  if (raw === 'Loading' || raw === 'Load') return 'Loading';
  if (raw === 'Waiting Berth / Anchorage') return 'Waiting Berth / Anchorage';
  if (raw === 'Bunkering / Husbandry') return 'Bunkering / Husbandry';
  return 'Discharging';
}

export const PortIntelligenceSuiteSection: React.FC<PortIntelligenceSuiteSectionProps> = ({
  port,
  areas,
  terminals,
  hubState,
  weather,
  sofRecords,
  vesselCallSheetSync,
  lang,
  disableDownloads,
  onSelectPort,
  onSaveSofRecord,
  onDeleteSofRecord,
  onMergeSofRecords,
  onUpdateVesselCallSheetSync,
}) => {
  const isEs = lang === 'es';
  const [activeTab, setActiveTab] = useState<SuiteTab>('intermodal');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const supplement = useMemo(() => getPortOperationalSupplement(port.id), [port.id]);
  const airportMap = useMemo(() => getPortAirportMapProfile(port.id), [port.id]);
  const portAreas = useMemo(
    () => areas.filter((a) => a.portId === port.id),
    [areas, port.id]
  );
  const portTerminals = useMemo(
    () => terminals.filter((t) => t.portId === port.id),
    [terminals, port.id]
  );
  const activePortLineup = useMemo(
    () => (hubState.lineup ?? []).filter((v) => v.portId === port.id),
    [hubState.lineup, port.id]
  );

  // Saved calls for active port (consultable in Daily Prospect, Checklist/SOF, and Analytics)
  const portSavedCalls = useMemo(
    () =>
      sofRecords
        .filter((r) => r.portId === port.id)
        .map((r) => normalizeVesselCallRecord(r, port.name))
        .sort((a, b) => (b.arrivalDate ?? '').localeCompare(a.arrivalDate ?? '')),
    [sofRecords, port.id, port.name]
  );

  // Build initial synchronized Active Vessel Call (shared 1:1 between Daily Prospect & Checklist/SOF)
  const buildDraftFromLineupOrDefault = (
    targetPort: PortProfile,
    fallbackTerm: string
  ): PortCallSofRecord => {
    const firstLineup = (hubState.lineup ?? []).find((v) => v.portId === targetPort.id);
    if (firstLineup) {
      const existingByVessel = sofRecords.find(
        (r) =>
          r.portId === targetPort.id &&
          r.vesselName.trim().toLowerCase() === firstLineup.vesselName.trim().toLowerCase()
      );
      if (existingByVessel) {
        return normalizeVesselCallRecord(existingByVessel, targetPort.name);
      }
      const base = createDefaultSofRecord(
        targetPort.id,
        firstLineup.terminalOrBerth || fallbackTerm
      );
      const parsedMt = extractCargoMt(firstLineup.cargo) ?? 25000;
      const vType = inferVesselTypeFromCargoOrName(firstLineup.vesselName, firstLineup.cargo);
      return normalizeVesselCallRecord(
        {
          ...base,
          id: `call-${targetPort.id}-${firstLineup.id}`,
          portId: targetPort.id,
          portName: targetPort.name,
          arrivalDate: new Date().toISOString().slice(0, 10),
          vesselName: firstLineup.vesselName,
          imo: firstLineup.imo || '',
          vesselType: vType,
          agencyType: 'Charter',
          serviceType: 'Full Agency',
          terminalName: firstLineup.terminalOrBerth || fallbackTerm,
          berthName: '',
          cargo: firstLineup.cargo || 'Bulk Cargo',
          cargoQtyMt: parsedMt,
          completedCargoMt: Math.round(parsedMt * 0.4),
          opsRateMtHr: 320,
          operationType:
            firstLineup.status === 'ANCHORED' || firstLineup.status === 'EXPECTED'
              ? 'Waiting Berth / Anchorage'
              : 'Discharging',
          etbOrAllFast: firstLineup.etaOrEtd || 'TBC',
          etcEstimate: '',
          next24hProspects: isEs
            ? 'Continuar operaciones en 3 turnos continuos (24h SHINC); confirmar prácticos y remolcadores para zarpe.'
            : 'Continue operations across 3 shifts (24h SHINC); confirm pilot & tugs prior to sailing.',
          remarks: isEs
            ? 'Puerto abierto a toda navegación. Sin demoras climáticas reportadas.'
            : 'Port open to all navigation. No weather delays reported.',
        },
        targetPort.name
      );
    }

    const firstSaved = sofRecords.find((r) => r.portId === targetPort.id);
    if (firstSaved) {
      return normalizeVesselCallRecord(firstSaved, targetPort.name);
    }

    const fresh = createDefaultSofRecord(targetPort.id, fallbackTerm);
    return normalizeVesselCallRecord(
      {
        ...fresh,
        id: `call-${targetPort.id}-${Date.now().toString(36)}`,
        portName: targetPort.name,
        arrivalDate: new Date().toISOString().slice(0, 10),
        vesselType: 'Dry Bulk',
        agencyType: 'Charter',
        serviceType: 'Full Agency',
        completedCargoMt: 10000,
        opsRateMtHr: 320,
        operationType: 'Discharging',
        etbOrAllFast: 'All Fast 08:00 LT',
        next24hProspects: isEs
          ? 'Continuar operaciones en 3 turnos continuos (24h SHINC).'
          : 'Continue operations across 3 shifts (24h SHINC).',
        remarks: isEs
          ? 'Puerto abierto a toda navegación.'
          : 'Port open to all navigation.',
      },
      targetPort.name
    );
  };

  // UNIFIED ACTIVE VESSEL STATE — 100% shared between Daily Prospect & Checklist/SOF!
  const [activeCall, setActiveCall] = useState<PortCallSofRecord>(() =>
    buildDraftFromLineupOrDefault(port, portTerminals[0]?.name ?? '')
  );
  const [activeSelectionKey, setActiveSelectionKey] = useState<string>(() =>
    activePortLineup[0]
      ? `lineup:${activePortLineup[0].id}`
      : portSavedCalls[0]
      ? `saved:${portSavedCalls[0].id}`
      : 'new'
  );
  const [prospectIncludeLineup, setProspectIncludeLineup] = useState<boolean>(true);
  const [prospectReportLang, setProspectReportLang] = useState<Language>('en');

  // New custom milestone form state (Checklist & SOF)
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [newMilestonePhase, setNewMilestonePhase] =
    useState<SofMilestoneItem['phase']>('operations');
  const [newMilestoneTimestamp, setNewMilestoneTimestamp] = useState('');
  const [newMilestoneRemarks, setNewMilestoneRemarks] = useState('');
  const [showSavedHistoryDrawer, setShowSavedHistoryDrawer] = useState(false);

  // Google Sheets integration state (reuses app's Google OAuth)
  const [workspaceUser, setWorkspaceUser] = useState<WorkspaceAuthUser | null>(null);
  const [sheetUrlInput, setSheetUrlInput] = useState<string>(
    vesselCallSheetSync?.sheetUrl ?? ''
  );
  const [sheetsBusy, setSheetsBusy] = useState<boolean>(false);

  // Multi-port comparator state
  const [comparePortIds, setComparePortIds] = useState<string[]>(() => {
    const others = hubState.ports
      .filter((p) => p.id !== port.id)
      .slice(0, 2)
      .map((p) => p.id);
    return [port.id, ...others];
  });
  const [compVesselType, setCompVesselType] = useState<string>('Dry Bulk');
  const [compGrt, setCompGrt] = useState<number>(24000);
  const [compLoa, setCompLoa] = useState<number>(185);
  const [compBeam, setCompBeam] = useState<number>(32.2);
  const [compDraft, setCompDraft] = useState<number>(10.5);
  const [compCargoTons, setCompCargoTons] = useState<number>(30000);
  const [compProduct, setCompProduct] = useState<string>('Maíz');
  const [compFx, setCompFx] = useState<number>(19.5);

  useEffect(() => {
    setSheetUrlInput(vesselCallSheetSync?.sheetUrl ?? '');
  }, [vesselCallSheetSync?.sheetUrl]);

  useEffect(() => {
    const unsub = initGoogleWorkspaceAuth(
      (user) => setWorkspaceUser(user),
      () => setWorkspaceUser(null)
    );
    return () => unsub();
  }, []);

  // Keep activeCall synced when active port changes
  useEffect(() => {
    const nextDraft = buildDraftFromLineupOrDefault(port, portTerminals[0]?.name ?? '');
    setActiveCall(nextDraft);
    const firstLineup = (hubState.lineup ?? []).find((v) => v.portId === port.id);
    if (firstLineup) {
      setActiveSelectionKey(`lineup:${firstLineup.id}`);
    } else {
      const firstSaved = sofRecords.find((r) => r.portId === port.id);
      setActiveSelectionKey(firstSaved ? `saved:${firstSaved.id}` : 'new');
    }
    setComparePortIds((prev) => {
      if (prev.includes(port.id)) return prev;
      return [port.id, ...prev.slice(0, 2)];
    });
  }, [port.id]);

  const flashMessage = (msg: string) => {
    setFeedbackMsg(msg);
    window.setTimeout(() => setFeedbackMsg(null), 4200);
  };

  // Switch active vessel in BOTH Daily Prospect and Checklist/SOF simultaneously
  const handleSelectActiveVesselKey = (selectionKey: string) => {
    setActiveSelectionKey(selectionKey);
    if (selectionKey === 'new') {
      const fresh = createDefaultSofRecord(port.id, portTerminals[0]?.name ?? '');
      setActiveCall(
        normalizeVesselCallRecord(
          {
            ...fresh,
            id: `call-${port.id}-${Date.now().toString(36)}`,
            portName: port.name,
            arrivalDate: new Date().toISOString().slice(0, 10),
            vesselName: '',
            imo: '',
            vesselType: 'Dry Bulk',
            agencyType: 'Charter',
            serviceType: 'Full Agency',
            cargo: '',
            cargoQtyMt: 0,
            completedCargoMt: 0,
            opsRateMtHr: 320,
            operationType: 'Discharging',
            etbOrAllFast: '',
            etcEstimate: '',
            next24hProspects: '',
            remarks: '',
          },
          port.name
        )
      );
      return;
    }

    if (selectionKey.startsWith('saved:')) {
      const savedId = selectionKey.slice('saved:'.length);
      const foundSaved = sofRecords.find((r) => r.id === savedId);
      if (foundSaved) {
        setActiveCall(normalizeVesselCallRecord(foundSaved, port.name));
      }
      return;
    }

    if (selectionKey.startsWith('lineup:')) {
      const lineupId = selectionKey.slice('lineup:'.length);
      const found = activePortLineup.find((v) => v.id === lineupId);
      if (!found) return;
      // If we already saved a Checklist/SOF record for this vessel in this port, load it seamlessly!
      const existingSaved = portSavedCalls.find(
        (r) => r.vesselName.trim().toLowerCase() === found.vesselName.trim().toLowerCase()
      );
      if (existingSaved) {
        setActiveCall(
          normalizeVesselCallRecord(
            {
              ...existingSaved,
              imo: found.imo || existingSaved.imo,
              terminalName: found.terminalOrBerth || existingSaved.terminalName,
              cargo: found.cargo || existingSaved.cargo,
              etbOrAllFast: found.etaOrEtd || existingSaved.etbOrAllFast,
            },
            port.name
          )
        );
        return;
      }

      const base = createDefaultSofRecord(
        port.id,
        found.terminalOrBerth || portTerminals[0]?.name || ''
      );
      const parsedMt = extractCargoMt(found.cargo) ?? 25000;
      setActiveCall(
        normalizeVesselCallRecord(
          {
            ...base,
            id: `call-${port.id}-${found.id}`,
            portId: port.id,
            portName: port.name,
            arrivalDate: new Date().toISOString().slice(0, 10),
            vesselName: found.vesselName,
            imo: found.imo || '',
            vesselType: inferVesselTypeFromCargoOrName(found.vesselName, found.cargo),
            agencyType: 'Charter',
            serviceType: 'Full Agency',
            terminalName: found.terminalOrBerth || portTerminals[0]?.name || '',
            berthName: '',
            cargo: found.cargo || '',
            cargoQtyMt: parsedMt,
            completedCargoMt: Math.round(parsedMt * 0.4),
            opsRateMtHr: 320,
            operationType:
              found.status === 'ANCHORED' || found.status === 'EXPECTED'
                ? 'Waiting Berth / Anchorage'
                : 'Discharging',
            etbOrAllFast: found.etaOrEtd || '',
            etcEstimate: '',
            next24hProspects: isEs
              ? 'Continuar operaciones en 3 turnos continuos (24h SHINC).'
              : 'Continue operations across 3 shifts (24h SHINC).',
            remarks: isEs
              ? 'Puerto abierto a toda navegación.'
              : 'Port open to all navigation.',
          },
          port.name
        )
      );
    }
  };

  const patchActiveCall = (patch: Partial<PortCallSofRecord>) => {
    setActiveCall((prev) => ({
      ...prev,
      ...patch,
      portId: port.id,
      portName: port.name,
      updatedAt: nowStamp(),
    }));
  };

  // Persist active call locally AND upsert to Google Sheets if connected
  const handleSaveActiveCall = async (recordOverride?: PortCallSofRecord) => {
    const target = normalizeVesselCallRecord(
      {
        ...(recordOverride ?? activeCall),
        portId: recordOverride?.portId ?? port.id,
        portName: recordOverride?.portName ?? port.name,
        updatedAt: nowStamp(),
      },
      port.name
    );

    if (!target.vesselName.trim()) {
      flashMessage(
        isEs
          ? 'Ingresa el nombre del buque antes de guardar el registro.'
          : 'Enter a vessel name before saving the call record.'
      );
      return;
    }

    onSaveSofRecord(target);
    if (!recordOverride) {
      setActiveCall(target);
      setActiveSelectionKey(`saved:${target.id}`);
    }

    const activeSheetUrl = (sheetUrlInput || vesselCallSheetSync?.sheetUrl || '').trim();
    const token = await getGoogleWorkspaceAccessToken();
    if (activeSheetUrl && token) {
      setSheetsBusy(true);
      try {
        const res = await upsertVesselCallRowInGoogleSheet({
          sheetUrlOrId: activeSheetUrl,
          record: target,
          accessToken: token,
        });
        const syncedRec = { ...target, syncedToSheet: true };
        onSaveSofRecord(syncedRec);
        if (!recordOverride) setActiveCall(syncedRec);
        onUpdateVesselCallSheetSync({
          sheetUrl: activeSheetUrl,
          spreadsheetTitle: vesselCallSheetSync?.spreadsheetTitle,
          tabTitle: res.tabTitle,
          lastSyncedAt: nowStamp(),
        });
        flashMessage(
          isEs
            ? `Escala "${target.vesselName}" guardada en Registro local y Google Sheets (${res.tabTitle}, fila ${res.rowNumber}).`
            : `Call "${target.vesselName}" saved locally & synced to Google Sheets (${res.tabTitle}, row ${res.rowNumber}).`
        );
      } catch (err) {
        flashMessage(
          isEs
            ? `Guardado localmente. Aviso Sheets: ${
                err instanceof Error ? err.message : 'error de conexión'
              }`
            : `Saved locally. Sheets notice: ${
                err instanceof Error ? err.message : 'sync error'
              }`
        );
      } finally {
        setSheetsBusy(false);
      }
    } else {
      flashMessage(
        isEs
          ? `Escala "${target.vesselName}" guardada en el registro de ${port.name.replace(
              'Puerto de ',
              ''
            )} (ya visible en Historial y Gráfico de Afluencia).`
          : `Call "${target.vesselName}" saved to ${port.name} registry (available in History & Traffic Chart).`
      );
    }
  };

  // Google Sheets Auth & Sync Actions
  const ensureGoogleToken = async (): Promise<string | null> => {
    const existing = await getGoogleWorkspaceAccessToken();
    if (existing) return existing;
    try {
      const res = await signInWithGoogleWorkspace();
      setWorkspaceUser(res.user);
      return res.accessToken;
    } catch (err) {
      flashMessage(
        err instanceof Error
          ? err.message
          : isEs
          ? 'No se completó el inicio de sesión con Google.'
          : 'Google sign-in did not complete.'
      );
      return null;
    }
  };

  const handleCreateGoogleSheet = async () => {
    setSheetsBusy(true);
    try {
      const token = await ensureGoogleToken();
      if (!token) return;
      const created = await createVesselCallRegistrySpreadsheet({
        accessToken: token,
        initialRecords: sofRecords,
      });
      setSheetUrlInput(created.spreadsheetUrl);
      onUpdateVesselCallSheetSync({
        sheetUrl: created.spreadsheetUrl,
        spreadsheetTitle: created.title,
        tabTitle: created.tabTitle,
        lastSyncedAt: nowStamp(),
      });
      flashMessage(
        isEs
          ? `Hoja "${created.title}" creada en tu Google Sheets con ${sofRecords.length} escalas iniciales.`
          : `Spreadsheet "${created.title}" created in Google Sheets with ${sofRecords.length} initial calls.`
      );
    } catch (err) {
      flashMessage(
        err instanceof Error
          ? err.message
          : isEs
          ? 'No se pudo crear la hoja de Google Sheets.'
          : 'Unable to create Google Sheet.'
      );
    } finally {
      setSheetsBusy(false);
    }
  };

  const handleSyncFromGoogleSheet = async () => {
    const url = (sheetUrlInput || vesselCallSheetSync?.sheetUrl || '').trim();
    if (!url) {
      flashMessage(
        isEs
          ? 'Pega primero la URL de tu Google Sheet o haz clic en "Crear Hoja en Sheets".'
          : 'Paste your Google Sheet URL first or click "Create Sheet".'
      );
      return;
    }
    setSheetsBusy(true);
    try {
      const token = await ensureGoogleToken();
      if (!token) return;
      const fetched = await fetchVesselCallsFromGoogleSheet({
        sheetUrlOrId: url,
        accessToken: token,
      });
      onMergeSofRecords(fetched.records);
      onUpdateVesselCallSheetSync({
        sheetUrl: url,
        spreadsheetTitle: fetched.spreadsheetTitle,
        tabTitle: fetched.tabTitle,
        lastSyncedAt: nowStamp(),
      });
      flashMessage(
        isEs
          ? `Sincronizado desde "${fetched.spreadsheetTitle}" (${fetched.records.length} escalas cargadas).`
          : `Synced from "${fetched.spreadsheetTitle}" (${fetched.records.length} calls loaded).`
      );
    } catch (err) {
      flashMessage(
        err instanceof Error
          ? err.message
          : isEs
          ? 'Error al leer desde Google Sheets.'
          : 'Failed reading Google Sheet.'
      );
    } finally {
      setSheetsBusy(false);
    }
  };

  // Editable Checklist / SOF Milestone Mutations
  const handleUpdateMilestone = (
    milestoneId: string,
    patch: Partial<SofMilestoneItem>
  ) => {
    setActiveCall((prev) => ({
      ...prev,
      updatedAt: nowStamp(),
      milestones: prev.milestones.map((m) =>
        m.id === milestoneId ? { ...m, ...patch } : m
      ),
    }));
  };

  const handleAddCustomMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMilestoneTitle.trim()) return;
    const item: SofMilestoneItem = {
      id: `ms-custom-${Date.now().toString(36)}`,
      phase: newMilestonePhase,
      labelEs: newMilestoneTitle.trim(),
      labelEn: newMilestoneTitle.trim(),
      completed: Boolean(newMilestoneTimestamp.trim()),
      timestamp: newMilestoneTimestamp.trim(),
      remarks: newMilestoneRemarks.trim(),
    };
    setActiveCall((prev) => ({
      ...prev,
      updatedAt: nowStamp(),
      milestones: [...prev.milestones, item],
    }));
    setNewMilestoneTitle('');
    setNewMilestoneTimestamp('');
    setNewMilestoneRemarks('');
  };

  const handleDeleteMilestone = (milestoneId: string) => {
    setActiveCall((prev) => ({
      ...prev,
      updatedAt: nowStamp(),
      milestones: prev.milestones.filter((m) => m.id !== milestoneId),
    }));
  };

  const handleMoveMilestone = (index: number, direction: -1 | 1) => {
    setActiveCall((prev) => {
      const nextIdx = index + direction;
      if (nextIdx < 0 || nextIdx >= prev.milestones.length) return prev;
      const copy = [...prev.milestones];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return { ...prev, updatedAt: nowStamp(), milestones: copy };
    });
  };

  const handleResetMilestonesTemplate = () => {
    const fresh = createDefaultSofRecord(port.id, activeCall.terminalName);
    setActiveCall((prev) => ({
      ...prev,
      updatedAt: nowStamp(),
      milestones: fresh.milestones,
    }));
    flashMessage(
      isEs
        ? 'Plantilla base de hitos restaurada para este buque.'
        : 'Base SOF milestones restored for this vessel.'
    );
  };

  // Daily Prospect derived metrics & payload (100% driven by activeCall!)
  const prospectMetrics = useMemo(
    () =>
      calculateDailyProspectMetrics(
        activeCall.cargoQtyMt,
        activeCall.completedCargoMt ?? 0,
        activeCall.opsRateMtHr ?? 0
      ),
    [activeCall.cargoQtyMt, activeCall.completedCargoMt, activeCall.opsRateMtHr]
  );

  const prospectAgencyLabel = useMemo(() => {
    if (activeCall.agencyType === 'Husbandry') {
      return 'Owners / Husbandry Agent' as const;
    }
    if (activeCall.serviceType === 'Full Agency') {
      return 'Full Agency' as const;
    }
    return 'Charterers Agent' as const;
  }, [activeCall.agencyType, activeCall.serviceType]);

  const prospectPayload = useMemo(
    () => ({
      port,
      weather,
      vesselName: activeCall.vesselName,
      imo: activeCall.imo,
      terminalName: activeCall.terminalName,
      berthName: activeCall.berthName ?? '',
      agencyRole: prospectAgencyLabel,
      operationType: normalizeDailyProspectOp(activeCall.operationType),
      cargo: activeCall.cargo,
      totalCargoMt: activeCall.cargoQtyMt,
      completedCargoMt: activeCall.completedCargoMt ?? 0,
      opsRateMtHr: activeCall.opsRateMtHr ?? 0,
      etbOrAllFast: activeCall.etbOrAllFast ?? '',
      etcEstimate: activeCall.etcEstimate ?? '',
      next24hProspects: activeCall.next24hProspects ?? '',
      remarks: activeCall.remarks ?? '',
      reportDateTime: `${nowStamp()} LT`,
      includeLineupSummary: prospectIncludeLineup,
      activeLineup: activePortLineup,
    }),
    [
      port,
      weather,
      activeCall,
      prospectAgencyLabel,
      prospectIncludeLineup,
      activePortLineup,
    ]
  );

  const dailyProspectPreviewText = useMemo(
    () => generateDailyProspectPlainText(prospectPayload, prospectReportLang),
    [prospectPayload, prospectReportLang]
  );

  const comparisonRows = useMemo(
    () =>
      comparePortsSideBySide(
        comparePortIds,
        {
          vesselType: compVesselType,
          grt: compGrt,
          loaM: compLoa,
          beamM: compBeam,
          draftM: compDraft,
          cargoTons: compCargoTons,
          productQuery: compProduct,
          exchangeRateMxnPerUsd: compFx,
        },
        hubState
      ),
    [
      comparePortIds,
      compVesselType,
      compGrt,
      compLoa,
      compBeam,
      compDraft,
      compCargoTons,
      compProduct,
      compFx,
      hubState,
    ]
  );

  const sofCompletedCount = activeCall.milestones.filter((m) => m.completed).length;
  const sofProgressPct = Math.round(
    (sofCompletedCount / Math.max(1, activeCall.milestones.length)) * 100
  );

  const copyTextWithFallback = async (content: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(content);
        return true;
      }
    } catch {
      // Fallback below for iframe clipboard restrictions
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = content;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(ta);
      return copied;
    } catch {
      return false;
    }
  };

  const handleCopyDailyProspectText = async () => {
    const ok = await copyTextWithFallback(dailyProspectPreviewText);
    flashMessage(
      ok
        ? isEs
          ? 'Daily Prospect copiado (listo para WhatsApp / Correo / Sedna)'
          : 'Daily Prospect copied (ready for WhatsApp / Email / Sedna)'
        : isEs
        ? 'No se pudo copiar automáticamente; seleccione el texto de la vista previa'
        : 'Clipboard unavailable; copy directly from preview box'
    );
  };

  const handleCopyDailyProspectHtml = async () => {
    const html = generateDailyProspectEmailHtml(prospectPayload, prospectReportLang);
    const ok = await copyTextWithFallback(html);
    flashMessage(
      ok
        ? isEs
          ? 'HTML corporativo del Daily Prospect copiado para Sedna / Outlook'
          : 'Corporate Daily Prospect HTML copied for Sedna / Outlook'
        : isEs
        ? 'No se pudo copiar HTML al portapapeles'
        : 'Unable to copy HTML to clipboard'
    );
  };

  const handleExportDossierPdf = () => {
    const file = exportExecutivePortDossierPdf({
      port,
      areas,
      terminals,
      supplement,
      airportMap,
      lineup: hubState.lineup ?? [],
      directory: hubState.directory,
      weather,
      lang,
    });
    flashMessage(
      isEs
        ? `Dossier Ejecutivo exportado: ${file}`
        : `Executive Port Dossier exported: ${file}`
    );
  };

  const handleExportSofHtml = () => {
    const html = generateSofStandaloneHtml(activeCall, port, lang);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeVessel = (activeCall.vesselName || 'Vessel')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .slice(0, 32);
    a.href = url;
    a.download = `SOF_${port.shortCode}_${safeVessel}.html`;
    a.click();
    URL.revokeObjectURL(url);
    flashMessage(
      isEs
        ? `SOF descargado para ${activeCall.vesselName || 'escala actual'}.`
        : `SOF downloaded for ${activeCall.vesselName || 'current call'}.`
    );
  };

  const handleCopySofSummary = async () => {
    const lines = [
      `SOF / CHECKLIST — ${activeCall.vesselName || 'TBN'} (${activeCall.agencyType ?? 'Charter'} · ${
        activeCall.vesselType ?? 'Dry Bulk'
      })`,
      `Port: ${port.name} (${port.unLocode}) | Terminal: ${activeCall.terminalName || 'TBC'}`,
      `Cargo: ${activeCall.cargo} (${activeCall.cargoQtyMt.toLocaleString('en-US')} MT)`,
      '------------------------------------------',
      ...activeCall.milestones.map(
        (m) =>
          `[${m.completed ? 'X' : ' '}] ${isEs ? m.labelEs : m.labelEn} — ${
            m.timestamp || 'Pendiente'
          }${m.remarks ? ` (${m.remarks})` : ''}`
      ),
    ];
    const ok = await copyTextWithFallback(lines.join('\n'));
    flashMessage(
      ok
        ? isEs
          ? 'Checklist / SOF copiado al portapapeles'
          : 'Checklist / SOF copied to clipboard'
        : isEs
        ? 'No se pudo copiar el Checklist'
        : 'Unable to copy Checklist'
    );
  };

  const handleDownloadPortCallsCsv = () => {
    const csv = exportVesselCallsToCsv(portSavedCalls);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ISS_Escalas_SOF_${port.shortCode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleOpenSavedCall = (rec: PortCallSofRecord, targetTab: SuiteTab = 'sof') => {
    if (rec.portId !== port.id && onSelectPort) {
      onSelectPort(rec.portId);
    }
    const norm = normalizeVesselCallRecord(rec, port.name);
    setActiveCall(norm);
    setActiveSelectionKey(`saved:${norm.id}`);
    setActiveTab(targetTab);
    setShowSavedHistoryDrawer(false);
    flashMessage(
      isEs
        ? `Buque "${norm.vesselName}" cargado en Daily Prospect y Checklist/SOF.`
        : `Vessel "${norm.vesselName}" loaded into Daily Prospect & Checklist/SOF.`
    );
  };

  const primaryAirport = airportMap.airports[0];

  const tabs: { id: SuiteTab; labelEs: string; labelEn: string; icon: React.ReactNode }[] = [
    {
      id: 'intermodal',
      labelEs: 'Aeropuerto y Mapa',
      labelEn: 'Airport & Route Map',
      icon: <Plane className="w-4 h-4" />,
    },
    {
      id: 'daily_prospect',
      labelEs: 'Daily Prospect (1 clic)',
      labelEn: 'Daily Prospect (1-Click)',
      icon: <Send className="w-4 h-4" />,
    },
    {
      id: 'sof',
      labelEs: 'Checklist y SOF',
      labelEn: 'Checklist & SOF',
      icon: <ClipboardCheck className="w-4 h-4" />,
    },
    {
      id: 'traffic',
      labelEs: 'Afluencia y Escalas ISS',
      labelEn: 'ISS Traffic & Calls',
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      id: 'compare',
      labelEs: 'Comparador',
      labelEn: 'Comparator',
      icon: <GitCompare className="w-4 h-4" />,
    },
  ];

  const maxPortDraft = useMemo(() => {
    const drafts = portTerminals.flatMap((t) => t.berths.map((b) => b.maxDraftM));
    return drafts.length > 0 ? Math.max(...drafts) : 0;
  }, [portTerminals]);

  const phaseLabels: Record<SofMilestoneItem['phase'], { es: string; en: string }> = {
    'pre-arrival': { es: 'Pre-Arribo', en: 'Pre-Arrival' },
    arrival: { es: 'Maniobra', en: 'Arrival' },
    operations: { es: 'Operaciones', en: 'Operations' },
    departure: { es: 'Zarpe', en: 'Departure' },
  };

  return (
    <section
      id="port-suite"
      className="py-16 border-t border-[#e5e5ea] bg-white scroll-mt-20"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#e5e5ea]">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0066cc]">
              {isEs
                ? `12. Inteligencia Operativa Avanzada · ${port.name}`
                : `12. Advanced Port Intelligence Suite · ${port.name}`}
            </p>
            <h2 className="font-display text-[28px] md:text-[32px] font-semibold tracking-tight text-[#1d1d1f] mt-1">
              {isEs
                ? 'Suite de Escalas, Rutas, Daily Prospect y Afluencia ISS'
                : 'Port Calls, Real Route Map, Daily Prospect & ISS Traffic Suite'}
            </h2>
            <p className="text-[14.5px] text-[#6e6e73] mt-1.5 max-w-3xl">
              {isEs
                ? 'Mapa cartográfico real al aeropuerto desde ASIPONA y PEMEX TASP, Daily Prospect sincronizado con Checklist y SOF editables (guardado en Sheets) y gráfico mensual de afluencia por Charter vs Husbandry, tipo de buque y servicio.'
                : 'Real cartographic airport route map from ASIPONA & PEMEX, synced Daily Prospect + editable Checklist/SOF backed by Google Sheets, and monthly Charter vs Husbandry traffic analytics across all 22 ports.'}
            </p>
          </div>

          {!disableDownloads && (
            <button
              type="button"
              onClick={handleExportDossierPdf}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#042447] hover:bg-[#06315e] text-white text-[13px] font-medium rounded-lg transition-colors shrink-0 self-start md:self-auto"
            >
              <FileText className="w-4 h-4" />
              {isEs ? 'Dossier Ejecutivo PDF' : 'Executive Port Dossier PDF'}
            </button>
          )}
        </div>

        {/* Executive Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 py-5 border-b border-[#e5e5ea]">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#6e6e73]">
              {isEs ? 'Buque Activo (Prospect / SOF)' : 'Active Vessel (Synced)'}
            </div>
            <div className="text-[16px] font-semibold text-[#1d1d1f] mt-1 truncate">
              {activeCall.vesselName || (isEs ? 'Sin seleccionar' : 'Not selected')}
            </div>
            <div className="text-[12px] text-[#6e6e73]">
              {activeCall.agencyType ?? 'Charter'} · SOF {sofProgressPct}%
            </div>
          </div>

          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#6e6e73]">
              {isEs
                ? `${airportMap.asipona.shortLabelEs} → ${primaryAirport?.iata ?? 'IATA'}`
                : `${airportMap.asipona.shortLabelEn} → ${primaryAirport?.iata ?? 'IATA'}`}
            </div>
            <div className="text-[19px] font-mono font-semibold text-[#042447] mt-0.5">
              {primaryAirport
                ? `${primaryAirport.fromAsipona.distanceKm} km · ${primaryAirport.fromAsipona.driveMinutes} min`
                : 'N/A'}
            </div>
            <div className="text-[12px] text-[#6e6e73] truncate">
              {primaryAirport ? primaryAirport.name : ''}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#6e6e73]">
              {isEs
                ? `${airportMap.pemex.shortLabelEs} → ${primaryAirport?.iata ?? 'IATA'}`
                : `${airportMap.pemex.shortLabelEn} → ${primaryAirport?.iata ?? 'IATA'}`}
            </div>
            <div className="text-[19px] font-mono font-semibold text-[#92400e] mt-0.5">
              {primaryAirport
                ? `${primaryAirport.fromPemex.distanceKm} km · ${primaryAirport.fromPemex.driveMinutes} min`
                : 'N/A'}
            </div>
            <div className="text-[12px] text-[#6e6e73] truncate">
              {isEs ? airportMap.pemex.labelEs : airportMap.pemex.labelEn}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#6e6e73]">
              {isEs ? 'Escalas Registradas · Calado' : 'Saved Calls · Max Draft'}
            </div>
            <div className="text-[19px] font-mono font-semibold text-[#1d1d1f] mt-0.5">
              {portSavedCalls.length}{' '}
              <span className="text-[13px] font-normal text-[#6e6e73]">
                {isEs ? 'escalas' : 'calls'}
              </span>
            </div>
            <div className="text-[12px] text-[#6e6e73]">
              {isEs ? 'Calado máx.' : 'Max draft'}: {maxPortDraft.toFixed(2)} m ·{' '}
              {portTerminals.length} {isEs ? 'terminales' : 'terminals'}
            </div>
          </div>
        </div>

        {/* Feedback Banner */}
        {feedbackMsg && (
          <div className="mt-4 px-4 py-2.5 rounded-lg bg-[#f0f7ff] border border-[#bfdbfe] text-[13px] text-[#042447] font-medium flex items-center justify-between gap-2">
            <span>{feedbackMsg}</span>
            <button
              type="button"
              onClick={() => setFeedbackMsg(null)}
              className="text-[12px] text-[#0066cc] hover:underline shrink-0"
            >
              OK
            </button>
          </div>
        )}

        {/* 5 Clean Single-Row Tabs */}
        <div
          role="tablist"
          aria-label={isEs ? 'Módulos de inteligencia operativa' : 'Port intelligence modules'}
          className="flex items-center gap-1 overflow-x-auto border-b border-[#e5e5ea] mt-5 pb-0 no-scrollbar"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-[13px] font-medium whitespace-nowrap border-b-2 transition-colors ${
                  isActive
                    ? 'border-[#042447] text-[#042447] font-semibold'
                    : 'border-transparent text-[#6e6e73] hover:text-[#1d1d1f]'
                }`}
              >
                {tab.icon}
                {isEs ? tab.labelEs : tab.labelEn}
              </button>
            );
          })}
        </div>

        {/* ================================================================= */}
        {/* TAB 1: AEROPUERTO, MAPA CARTOGRÁFICO REAL E INTERMODAL            */}
        {/* ================================================================= */}
        {activeTab === 'intermodal' && (
          <div className="pt-6 space-y-6">
            <AirportRouteMap port={port} lang={lang} />

            {/* Airports & Hospitals */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="border border-[#e5e5ea] rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 text-[14px] font-semibold text-[#1d1d1f]">
                  <Plane className="w-4 h-4 text-[#0066cc]" />
                  {isEs
                    ? 'Aeropuertos y Traslado de Tripulación (Crew Change)'
                    : 'Airports & Crew Change Transfers'}
                </div>

                <div className="divide-y divide-[#e5e5ea]">
                  {supplement.intermodal.airports.map((ap) => (
                    <div key={ap.iata} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-semibold text-[13.5px] text-[#1d1d1f]">
                          <span className="font-mono text-[#0066cc] mr-1.5">{ap.iata}</span>
                          {ap.name}
                        </div>
                        <span className="font-mono text-[12px] text-[#424245] shrink-0">
                          {ap.distanceKm} km · {ap.driveMinutes} min
                        </span>
                      </div>
                      <p className="text-[12.5px] text-[#6e6e73] mt-1">
                        {isEs ? ap.notesEs : ap.notesEn}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#e5e5ea] text-[12.5px] text-[#424245]">
                  <strong className="text-[#1d1d1f]">
                    {isEs ? 'Logística Crew Change: ' : 'Crew Logistics: '}
                  </strong>
                  {isEs
                    ? supplement.intermodal.crewLogisticsNoteEs
                    : supplement.intermodal.crewLogisticsNoteEn}
                </div>
              </div>

              <div className="border border-[#e5e5ea] rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 text-[14px] font-semibold text-[#1d1d1f]">
                  <HeartPulse className="w-4 h-4 text-[#b91c1c]" />
                  {isEs
                    ? 'Hospitales y Evacuación Médica (Medevac)'
                    : 'Hospitals & Medical Evacuation (Medevac)'}
                </div>

                <div className="divide-y divide-[#e5e5ea]">
                  {supplement.intermodal.hospitals.map((h) => (
                    <div key={h.name} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[13.5px] text-[#1d1d1f]">
                          {h.name}
                        </span>
                        <span className="font-mono text-[12px] text-[#424245] shrink-0">
                          {h.distanceKm} km · {h.driveMinutes} min
                        </span>
                      </div>
                      <p className="text-[12.5px] text-[#6e6e73] mt-1">
                        {isEs ? h.capabilityEs : h.capabilityEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Rail & Highway Corridors */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="border border-[#e5e5ea] rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[14px] font-semibold text-[#1d1d1f]">
                    <Train className="w-4 h-4 text-[#042447]" />
                    {isEs ? 'Conectividad Ferroviaria' : 'Rail Connectivity'}
                  </div>
                  <span className="text-[12px] font-medium text-[#0066cc]">
                    {supplement.intermodal.railOperators.some((r) => r.onDockAccess)
                      ? isEs
                        ? 'Espuela en muelle'
                        : 'On-dock rail'
                      : supplement.intermodal.railOperators.length > 0
                      ? isEs
                        ? 'Conexión regional'
                        : 'Regional rail'
                      : isEs
                      ? 'Sin acceso ferroviario'
                      : 'No direct rail'}
                  </span>
                </div>
                {supplement.intermodal.railOperators.length === 0 ? (
                  <p className="text-[12.5px] text-[#6e6e73]">
                    {isEs
                      ? 'Operación principalmente carretera o marítima.'
                      : 'Primarily highway and maritime intermodal transfer.'}
                  </p>
                ) : (
                  <div className="divide-y divide-[#e5e5ea]">
                    {supplement.intermodal.railOperators.map((op) => (
                      <div key={op.operator} className="py-2 first:pt-0 last:pb-0">
                        <div className="text-[13px] font-semibold text-[#1d1d1f]">
                          {op.operator}
                        </div>
                        <p className="text-[12.5px] text-[#424245] leading-relaxed mt-0.5">
                          {isEs ? op.corridorsEs : op.corridorsEn}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border border-[#e5e5ea] rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-[14px] font-semibold text-[#1d1d1f]">
                  <Truck className="w-4 h-4 text-[#042447]" />
                  {isEs ? 'Corredores Carreteros Principales' : 'Primary Highway Corridors'}
                </div>
                <div className="divide-y divide-[#e5e5ea]">
                  {supplement.intermodal.highwayCorridors.map((hw) => (
                    <div key={hw.route} className="py-2 first:pt-0 last:pb-0">
                      <div className="text-[13px] font-semibold text-[#1d1d1f]">
                        {hw.route}
                      </div>
                      <div className="text-[12.5px] text-[#6e6e73]">
                        {isEs ? hw.destinationsEs : hw.destinationsEn}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 2: GENERADOR DAILY PROSPECT (1 CLIC) — SINCRONIZADO CON SOF   */}
        {/* ================================================================= */}
        {activeTab === 'daily_prospect' && (
          <div className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Form Column (7 cols) */}
            <div className="lg:col-span-7 border border-[#e5e5ea] rounded-xl p-5 bg-[#fafafa] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#e5e5ea]">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#1d1d1f]">
                    {isEs
                      ? `Generador de Daily Prospect / Operational Update · ${port.name.replace(
                          'Puerto de ',
                          ''
                        )}`
                      : `Daily Prospect / Operational Update Generator · ${port.name.replace(
                          'Puerto de ',
                          ''
                        )}`}
                  </h3>
                  <p className="text-[12px] text-[#0066cc] font-medium mt-0.5">
                    {isEs
                      ? 'Sincronizado en vivo con Checklist y SOF: al cambiar o editar el buque aquí se actualiza automáticamente el otro apartado.'
                      : 'Live-synced with Checklist & SOF: selecting or editing a vessel here updates both tabs instantly.'}
                  </p>
                </div>

                <div className="inline-flex items-center p-0.5 bg-white border border-[#d2d2d7] rounded-lg">
                  {(['en', 'es'] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setProspectReportLang(code)}
                      className={`px-2.5 py-1 text-[11.5px] font-semibold uppercase rounded-md transition-colors ${
                        prospectReportLang === code
                          ? 'bg-[#042447] text-white'
                          : 'text-[#424245] hover:text-[#1d1d1f]'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>

              {/* Unified Vessel Selector (Active Line-Up + Saved History + New Call) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="prospect-vessel-selector"
                    className="text-[11.5px] font-semibold uppercase tracking-wider text-[#6e6e73]"
                  >
                    {isEs
                      ? 'Buque activo (Line-Up o Historial Guardado)'
                      : 'Active Vessel (Line-Up or Saved History)'}
                  </label>
                  <button
                    type="button"
                    onClick={() => setActiveTab('sof')}
                    className="text-[11.5px] font-semibold text-[#0066cc] hover:underline"
                  >
                    {isEs
                      ? 'Ir al Checklist / SOF de este buque →'
                      : 'Open this vessel’s Checklist / SOF →'}
                  </button>
                </div>
                <select
                  id="prospect-vessel-selector"
                  value={activeSelectionKey}
                  onChange={(e) => handleSelectActiveVesselKey(e.target.value)}
                  className="w-full px-3 py-2 text-[13px] font-medium bg-white border border-[#d2d2d7] rounded-lg text-[#1d1d1f]"
                >
                  {activePortLineup.length > 0 && (
                    <optgroup label={isEs ? 'Line-Up Activo en Puerto' : 'Active Port Line-Up'}>
                      {activePortLineup.map((v) => (
                        <option key={`lineup:${v.id}`} value={`lineup:${v.id}`}>
                          [Line-Up] {v.vesselName} — {v.status} · {v.terminalOrBerth || 'TBC'} (
                          {v.cargo})
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {portSavedCalls.length > 0 && (
                    <optgroup
                      label={
                        isEs
                          ? `Escalas Guardadas en ${port.name.replace('Puerto de ', '')} (${
                              portSavedCalls.length
                            })`
                          : `Saved Calls (${portSavedCalls.length})`
                      }
                    >
                      {portSavedCalls.map((rec) => (
                        <option key={`saved:${rec.id}`} value={`saved:${rec.id}`}>
                          [{rec.arrivalDate}] {rec.vesselName} · {rec.agencyType ?? 'Charter'} ·{' '}
                          {rec.vesselType ?? 'Dry Bulk'} ({rec.terminalName || 'TBC'})
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <option value="new">
                    {isEs ? '+ Nueva escala / captura manual...' : '+ New vessel call / manual entry...'}
                  </option>
                </select>
              </div>

              {/* Row 1: Vessel, IMO, Arrival Date */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="dp-vessel" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                    {isEs ? 'Nombre del buque' : 'Vessel Name'}
                  </label>
                  <input
                    id="dp-vessel"
                    type="text"
                    value={activeCall.vesselName}
                    onChange={(e) => patchActiveCall({ vesselName: e.target.value })}
                    placeholder="M/V ..."
                    className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#d2d2d7] rounded-lg font-medium"
                  />
                </div>
                <div>
                  <label htmlFor="dp-imo" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                    IMO
                  </label>
                  <input
                    id="dp-imo"
                    type="text"
                    value={activeCall.imo}
                    onChange={(e) => patchActiveCall({ imo: e.target.value })}
                    className="w-full px-3 py-1.5 text-[13px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="dp-date" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                    {isEs ? 'Fecha de arribo' : 'Arrival Date'}
                  </label>
                  <input
                    id="dp-date"
                    type="date"
                    value={activeCall.arrivalDate ?? new Date().toISOString().slice(0, 10)}
                    onChange={(e) => patchActiveCall({ arrivalDate: e.target.value })}
                    className="w-full px-3 py-1.5 text-[13px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                  />
                </div>
              </div>

              {/* Row 2: Charter vs Husbandry, Vessel Type, Service Type (Feeds Analytics Chart!) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="dp-agency" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                    {isEs ? 'Agenciamiento (Charter / Husbandry)' : 'Agency (Charter / Husbandry)'}
                  </label>
                  <select
                    id="dp-agency"
                    value={activeCall.agencyType ?? 'Charter'}
                    onChange={(e) =>
                      patchActiveCall({ agencyType: e.target.value as VesselCallAgencyType })
                    }
                    className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#d2d2d7] rounded-lg font-medium"
                  >
                    {VESSEL_CALL_AGENCY_TYPES.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="dp-vtype" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                    {isEs ? 'Tipo de buque' : 'Vessel Type'}
                  </label>
                  <select
                    id="dp-vtype"
                    value={activeCall.vesselType ?? 'Dry Bulk'}
                    onChange={(e) =>
                      patchActiveCall({ vesselType: e.target.value as VesselCallVesselType })
                    }
                    className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#d2d2d7] rounded-lg"
                  >
                    {VESSEL_CALL_VESSEL_TYPES.map((vt) => (
                      <option key={vt} value={vt}>
                        {vt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="dp-service" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                    {isEs ? 'Tipo de servicio ISS' : 'ISS Service Type'}
                  </label>
                  <select
                    id="dp-service"
                    value={activeCall.serviceType ?? 'Full Agency'}
                    onChange={(e) =>
                      patchActiveCall({ serviceType: e.target.value as VesselCallServiceType })
                    }
                    className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#d2d2d7] rounded-lg"
                  >
                    {VESSEL_CALL_SERVICE_TYPES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 3: Terminal, Berth, Operation */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="dp-terminal" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                    Terminal
                  </label>
                  <input
                    id="dp-terminal"
                    type="text"
                    value={activeCall.terminalName}
                    onChange={(e) => patchActiveCall({ terminalName: e.target.value })}
                    className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#d2d2d7] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="dp-berth" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                    {isEs ? 'Muelle / Posición' : 'Berth / Position'}
                  </label>
                  <input
                    id="dp-berth"
                    type="text"
                    value={activeCall.berthName ?? ''}
                    onChange={(e) => patchActiveCall({ berthName: e.target.value })}
                    placeholder={isEs ? 'Ej. Posición 2A / Pier 3' : 'e.g. Berth 2A / Pier 3'}
                    className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#d2d2d7] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="dp-op" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                    {isEs ? 'Operación' : 'Operation'}
                  </label>
                  <select
                    id="dp-op"
                    value={normalizeDailyProspectOp(activeCall.operationType)}
                    onChange={(e) =>
                      patchActiveCall({
                        operationType: e.target.value as DailyProspectOperationType,
                      })
                    }
                    className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#d2d2d7] rounded-lg"
                  >
                    <option value="Discharging">Discharging</option>
                    <option value="Loading">Loading</option>
                    <option value="Waiting Berth / Anchorage">Waiting Berth / Anchorage</option>
                    <option value="Bunkering / Husbandry">Bunkering / Husbandry</option>
                  </select>
                </div>
              </div>

              {/* Row 4: Cargo & Tonnage */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor="dp-cargo" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                    {isEs ? 'Carga' : 'Cargo'}
                  </label>
                  <input
                    id="dp-cargo"
                    type="text"
                    value={activeCall.cargo}
                    onChange={(e) => patchActiveCall({ cargo: e.target.value })}
                    className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#d2d2d7] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="dp-total" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                    {isEs ? 'Total MT' : 'Total MT'}
                  </label>
                  <input
                    id="dp-total"
                    type="number"
                    min={0}
                    value={activeCall.cargoQtyMt}
                    onChange={(e) => patchActiveCall({ cargoQtyMt: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-1.5 text-[13px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="dp-done" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                    {isEs ? 'Avance MT' : 'Completed MT'}
                  </label>
                  <input
                    id="dp-done"
                    type="number"
                    min={0}
                    value={activeCall.completedCargoMt ?? 0}
                    onChange={(e) =>
                      patchActiveCall({ completedCargoMt: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-1.5 text-[13px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="dp-rate" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                    {isEs ? 'Ritmo MT/hr' : 'Rate MT/hr'}
                  </label>
                  <input
                    id="dp-rate"
                    type="number"
                    min={0}
                    value={activeCall.opsRateMtHr ?? 0}
                    onChange={(e) => patchActiveCall({ opsRateMtHr: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-1.5 text-[13px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                  />
                </div>
              </div>

              {/* Row 5: ETB / ETC */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="dp-etb" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                    {isEs ? 'ETB / Atraque (All Fast)' : 'ETB / All Fast'}
                  </label>
                  <input
                    id="dp-etb"
                    type="text"
                    value={activeCall.etbOrAllFast ?? ''}
                    onChange={(e) => patchActiveCall({ etbOrAllFast: e.target.value })}
                    className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#d2d2d7] rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="dp-etc" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                    {isEs ? 'ETC / ETD Estimado (auto si vacío)' : 'Est. ETC / ETD (auto if blank)'}
                  </label>
                  <input
                    id="dp-etc"
                    type="text"
                    value={activeCall.etcEstimate ?? ''}
                    onChange={(e) => patchActiveCall({ etcEstimate: e.target.value })}
                    placeholder={
                      prospectMetrics.estRemainingHours > 0
                        ? `~${prospectMetrics.estRemainingHours} h ${
                            isEs ? 'restantes' : 'remaining'
                          }`
                        : 'YYYY-MM-DD HH:mm LT'
                    }
                    className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#d2d2d7] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="dp-next24" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                  {isEs ? 'Prospecto próximas 24 hrs' : 'Next 24 hrs Prospects'}
                </label>
                <textarea
                  id="dp-next24"
                  rows={2}
                  value={activeCall.next24hProspects ?? ''}
                  onChange={(e) => patchActiveCall({ next24hProspects: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#d2d2d7] rounded-lg"
                />
              </div>

              <div>
                <label htmlFor="dp-remarks" className="block text-[11.5px] font-medium text-[#6e6e73] mb-1">
                  {isEs ? 'Observaciones / Restricciones' : 'Remarks / Constraints'}
                </label>
                <textarea
                  id="dp-remarks"
                  rows={2}
                  value={activeCall.remarks ?? ''}
                  onChange={(e) => patchActiveCall({ remarks: e.target.value })}
                  className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#d2d2d7] rounded-lg"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 text-[12.5px] text-[#424245] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prospectIncludeLineup}
                    onChange={(e) => setProspectIncludeLineup(e.target.checked)}
                    className="w-4 h-4 accent-[#042447]"
                  />
                  {isEs
                    ? `Anexar resumen del Line-Up activo (${activePortLineup.length} buques)`
                    : `Attach active port Line-Up snapshot (${activePortLineup.length} vessels)`}
                </label>

                <button
                  type="button"
                  onClick={() => handleSaveActiveCall()}
                  disabled={sheetsBusy}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-semibold bg-[#0066cc] hover:bg-[#0055aa] text-white rounded-lg disabled:opacity-60 transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  {isEs ? 'Guardar en Registro (+ Sheets)' : 'Save to Registry (+ Sheets)'}
                </button>
              </div>
            </div>

            {/* Live Preview & 1-Click Actions (5 cols) */}
            <div className="lg:col-span-5 border border-[#e5e5ea] rounded-xl overflow-hidden bg-white">
              <div className="px-4 py-3.5 bg-[#042447] text-white flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#93c5fd] font-semibold">
                    {isEs ? 'Vista Previa Lista para Enviar' : 'Ready-to-Send Preview'}
                  </div>
                  <div className="text-[14px] font-semibold mt-0.5">
                    Daily Prospect · {activeCall.vesselName || 'TBN'}
                  </div>
                </div>
                <span className="font-mono text-[12px] text-[#cbd5e1] uppercase">
                  {prospectReportLang}
                </span>
              </div>

              <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyDailyProspectText}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-[12.5px] font-semibold bg-[#042447] hover:bg-[#06315e] text-white rounded-lg transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                    {isEs ? 'Copiar Texto / WhatsApp' : 'Copy Text / WhatsApp'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyDailyProspectHtml}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-[12.5px] font-semibold bg-[#f0f7ff] hover:bg-[#e0effe] text-[#042447] border border-[#bfdbfe] rounded-lg transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    {isEs ? 'Copiar HTML (Sedna)' : 'Copy HTML (Sedna)'}
                  </button>
                </div>

                {/* Cargo Progress Bar */}
                <div className="p-3 rounded-lg bg-[#f5f5f7] border border-[#e5e5ea]">
                  <div className="flex items-center justify-between text-[12px] font-medium text-[#1d1d1f]">
                    <span>{isEs ? 'Avance de carga' : 'Cargo progress'}</span>
                    <span className="font-mono">
                      {prospectMetrics.progressPct}% ({prospectMetrics.remainingMt.toLocaleString('en-US')} MT{' '}
                      {isEs ? 'pend.' : 'rem.'})
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#e5e5ea] rounded-full mt-1.5 overflow-hidden">
                    <div
                      className="h-full bg-[#0066cc] transition-all"
                      style={{ width: `${prospectMetrics.progressPct}%` }}
                    />
                  </div>
                </div>

                <pre className="p-3.5 rounded-lg bg-[#f8fafc] border border-[#e2e8f0] text-[12px] font-mono text-[#1d1d1f] whitespace-pre-wrap leading-relaxed max-h-[380px] overflow-y-auto">
                  {dailyProspectPreviewText}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 3: CHECKLIST Y SOF — 100% EDITABLE + SINCRONIZADO + SHEETS    */}
        {/* ================================================================= */}
        {activeTab === 'sof' && (
          <div className="pt-6 space-y-5">
            {/* Synced Active Vessel Header Bar */}
            <div className="p-4 rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0066cc]">
                    {isEs
                      ? 'Buque sincronizado automáticamente desde Daily Prospect'
                      : 'Vessel auto-synced from Daily Prospect'}
                  </div>
                  <div className="text-[17px] font-semibold text-[#1d1d1f] mt-0.5 flex flex-wrap items-center gap-2">
                    <span>{activeCall.vesselName || (isEs ? 'Nuevo Buque' : 'New Vessel')}</span>
                    {activeCall.imo && (
                      <span className="text-[12.5px] font-mono font-normal text-[#6e6e73]">
                        IMO {activeCall.imo}
                      </span>
                    )}
                    <span className="text-[12px] font-medium text-[#424245]">
                      · {activeCall.agencyType ?? 'Charter'} · {activeCall.vesselType ?? 'Dry Bulk'} ·{' '}
                      {activeCall.serviceType ?? 'Full Agency'}
                    </span>
                  </div>
                  <div className="text-[12.5px] text-[#6e6e73] mt-0.5">
                    {activeCall.terminalName || 'TBC'}
                    {activeCall.berthName ? ` — ${activeCall.berthName}` : ''} · {activeCall.cargo}{' '}
                    ({activeCall.cargoQtyMt.toLocaleString('en-US')} MT) ·{' '}
                    {isEs ? 'Fecha:' : 'Date:'} {activeCall.arrivalDate}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSaveActiveCall()}
                    disabled={sheetsBusy}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-semibold bg-[#042447] hover:bg-[#06315e] text-white rounded-lg disabled:opacity-60 transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {isEs ? 'Guardar en Registro (+ Sheets)' : 'Save to Registry (+ Sheets)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSavedHistoryDrawer((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-[12.5px] font-medium bg-white border border-[#d2d2d7] hover:bg-[#f0f7ff] text-[#1d1d1f] rounded-lg transition-colors"
                  >
                    <History className="w-3.5 h-3.5 text-[#0066cc]" />
                    {isEs
                      ? `Consultar Guardados (${portSavedCalls.length})`
                      : `Saved History (${portSavedCalls.length})`}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopySofSummary}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-[12.5px] font-medium bg-white border border-[#d2d2d7] hover:bg-[#fafafa] text-[#1d1d1f] rounded-lg transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {isEs ? 'Copiar SOF' : 'Copy SOF'}
                  </button>
                  {!disableDownloads && (
                    <button
                      type="button"
                      onClick={handleExportSofHtml}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-[12.5px] font-medium bg-white border border-[#d2d2d7] hover:bg-[#fafafa] text-[#1d1d1f] rounded-lg transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      HTML SOF
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Switcher (stays 100% locked with Daily Prospect) + Captain field */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-[#e5e5ea]">
                <div className="md:col-span-6">
                  <label
                    htmlFor="sof-vessel-selector"
                    className="block text-[11px] font-medium text-[#6e6e73] mb-1"
                  >
                    {isEs
                      ? 'Cambiar buque (sincroniza con Daily Prospect)'
                      : 'Switch vessel (syncs with Daily Prospect)'}
                  </label>
                  <select
                    id="sof-vessel-selector"
                    value={activeSelectionKey}
                    onChange={(e) => handleSelectActiveVesselKey(e.target.value)}
                    className="w-full px-3 py-1.5 text-[12.5px] bg-white border border-[#d2d2d7] rounded-lg"
                  >
                    {activePortLineup.length > 0 && (
                      <optgroup label={isEs ? 'Line-Up Activo' : 'Active Line-Up'}>
                        {activePortLineup.map((v) => (
                          <option key={`lineup:${v.id}`} value={`lineup:${v.id}`}>
                            [Line-Up] {v.vesselName} — {v.terminalOrBerth || 'TBC'}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {portSavedCalls.length > 0 && (
                      <optgroup label={isEs ? 'Escalas Guardadas' : 'Saved Calls'}>
                        {portSavedCalls.map((rec) => (
                          <option key={`saved:${rec.id}`} value={`saved:${rec.id}`}>
                            [{rec.arrivalDate}] {rec.vesselName} ({rec.agencyType ?? 'Charter'})
                          </option>
                        ))}
                      </optgroup>
                    )}
                    <option value="new">
                      {isEs ? '+ Nueva escala manual...' : '+ New manual call...'}
                    </option>
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label htmlFor="sof-master" className="block text-[11px] font-medium text-[#6e6e73] mb-1">
                    {isEs ? 'Capitán / Master' : 'Master Name'}
                  </label>
                  <input
                    id="sof-master"
                    type="text"
                    value={activeCall.masterName}
                    onChange={(e) => patchActiveCall({ masterName: e.target.value })}
                    placeholder="Capt. ..."
                    className="w-full px-3 py-1.5 text-[12.5px] bg-white border border-[#d2d2d7] rounded-lg"
                  />
                </div>

                <div className="md:col-span-3 flex items-end justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('daily_prospect')}
                    className="w-full px-3 py-1.5 text-[12.5px] font-medium bg-white border border-[#d2d2d7] hover:bg-[#f0f7ff] text-[#0066cc] rounded-lg transition-colors"
                  >
                    {isEs ? '← Editar datos en Daily Prospect' : '← Edit in Daily Prospect'}
                  </button>
                </div>
              </div>
            </div>

            {/* Google Sheets Persistent Storage Bar */}
            <div className="p-4 rounded-xl border border-[#e5e5ea] bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <FileSpreadsheet className="w-5 h-5 text-[#15803d] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[13px] font-semibold text-[#1d1d1f]">
                    {isEs
                      ? 'Respaldo y Consulta en Google Sheets (Pestaña Escalas_SOF_ISS)'
                      : 'Google Sheets Registry Sync (Escalas_SOF_ISS Tab)'}
                  </div>
                  <div className="text-[12px] text-[#6e6e73]">
                    {workspaceUser?.email
                      ? isEs
                        ? `Conectado como ${workspaceUser.email}${
                            vesselCallSheetSync?.lastSyncedAt
                              ? ` · Última sync: ${vesselCallSheetSync.lastSyncedAt}`
                              : ''
                          }`
                        : `Connected as ${workspaceUser.email}`
                      : isEs
                      ? 'Todos los cambios se guardan en el registro local de los 22 puertos. Conecta tu Google Sheets para respaldar y consultar entre equipos.'
                      : 'Records save locally across all 22 ports. Connect Google Sheets to back up and share across your team.'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="url"
                  value={sheetUrlInput}
                  onChange={(e) => setSheetUrlInput(e.target.value)}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  aria-label={isEs ? 'URL de Google Sheet de Escalas' : 'Vessel calls Google Sheet URL'}
                  className="w-60 sm:w-72 px-2.5 py-1.5 text-[12px] bg-[#fafafa] border border-[#d2d2d7] rounded-lg"
                />
                <button
                  type="button"
                  onClick={handleCreateGoogleSheet}
                  disabled={sheetsBusy}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[12px] font-medium bg-[#15803d] hover:bg-[#166534] text-white rounded-lg disabled:opacity-60 transition-colors"
                >
                  <CloudUpload className="w-3.5 h-3.5" />
                  {isEs ? 'Crear Hoja Sheets' : 'Create Sheet'}
                </button>
                <button
                  type="button"
                  onClick={handleSyncFromGoogleSheet}
                  disabled={sheetsBusy}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[12px] font-medium bg-white border border-[#d2d2d7] hover:bg-[#f5f5f7] text-[#1d1d1f] rounded-lg disabled:opacity-60 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${sheetsBusy ? 'animate-spin' : ''}`} />
                  {isEs ? 'Cargar Sheets' : 'Load Sheet'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPortCallsCsv}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[12px] font-medium bg-white border border-[#d2d2d7] hover:bg-[#f5f5f7] text-[#1d1d1f] rounded-lg transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  CSV
                </button>
              </div>
            </div>

            {/* Consultable Saved Calls History Drawer */}
            {showSavedHistoryDrawer && (
              <div className="border border-[#bfdbfe] rounded-xl bg-[#f8fbff] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[#042447]">
                    <FolderOpen className="w-4 h-4" />
                    {isEs
                      ? `Escalas Guardadas en ${port.name} (${portSavedCalls.length})`
                      : `Saved Vessel Calls at ${port.name} (${portSavedCalls.length})`}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSavedHistoryDrawer(false)}
                    className="text-[12px] text-[#0066cc] hover:underline"
                  >
                    {isEs ? 'Cerrar' : 'Close'}
                  </button>
                </div>

                {portSavedCalls.length === 0 ? (
                  <p className="text-[12.5px] text-[#6e6e73]">
                    {isEs
                      ? 'Aún no hay escalas guardadas en este puerto.'
                      : 'No saved calls yet for this port.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[260px] overflow-y-auto">
                    {portSavedCalls.map((rec) => {
                      const done = rec.milestones.filter((m) => m.completed).length;
                      const pct = Math.round((done / Math.max(1, rec.milestones.length)) * 100);
                      const isCurrent = rec.id === activeCall.id;
                      return (
                        <div
                          key={rec.id}
                          className={`p-3 rounded-lg border bg-white flex flex-col justify-between gap-2 ${
                            isCurrent ? 'border-[#0066cc] ring-1 ring-[#0066cc]/30' : 'border-[#e5e5ea]'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-semibold text-[13px] text-[#1d1d1f] truncate">
                                {rec.vesselName}
                              </span>
                              <span className="font-mono text-[11px] text-[#6e6e73]">
                                {rec.arrivalDate}
                              </span>
                            </div>
                            <div className="text-[11.5px] text-[#424245] mt-0.5">
                              {rec.agencyType ?? 'Charter'} · {rec.vesselType ?? 'Dry Bulk'} · SOF {pct}%
                            </div>
                            <div className="text-[11.5px] text-[#6e6e73] truncate">
                              {rec.terminalName} · {rec.cargo}
                            </div>
                          </div>
                          <div className="flex items-center justify-between pt-1 border-t border-[#f1f5f9]">
                            <button
                              type="button"
                              onClick={() => handleOpenSavedCall(rec, 'sof')}
                              className="text-[12px] font-semibold text-[#0066cc] hover:underline"
                            >
                              {isEs ? 'Cargar buque' : 'Load vessel'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteSofRecord(rec.id)}
                              className="text-[11.5px] text-[#6e6e73] hover:text-[#b91c1c]"
                            >
                              {isEs ? 'Eliminar' : 'Delete'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Add Custom Checklist / SOF Milestone Composer */}
            <form
              onSubmit={handleAddCustomMilestone}
              className="p-4 rounded-xl border border-[#d2d2d7] bg-[#fafafa] space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12.5px] font-semibold text-[#042447]">
                  {isEs
                    ? '+ Agregar punto personalizado al Checklist / SOF'
                    : '+ Add custom item to Checklist / SOF'}
                </span>
                <div className="flex items-center gap-3 text-[12px] text-[#6e6e73]">
                  <span>
                    {isEs ? 'Avance actual:' : 'Progress:'}{' '}
                    <strong className="font-mono text-[#1d1d1f]">
                      {sofCompletedCount}/{activeCall.milestones.length} ({sofProgressPct}%)
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleResetMilestonesTemplate}
                    className="text-[#0066cc] hover:underline"
                  >
                    {isEs ? 'Restaurar plantilla base' : 'Reset base template'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <input
                  type="text"
                  value={newMilestoneTitle}
                  onChange={(e) => setNewMilestoneTitle(e.target.value)}
                  placeholder={
                    isEs
                      ? 'Ej. Inspección SENASICA / Conexión de brazos / Cambio de tripulación...'
                      : 'e.g. SENASICA inspection / Hose connection / Crew change...'
                  }
                  className="sm:col-span-5 px-3 py-1.5 text-[12.5px] bg-white border border-[#d2d2d7] rounded-lg"
                />
                <select
                  value={newMilestonePhase}
                  onChange={(e) =>
                    setNewMilestonePhase(e.target.value as SofMilestoneItem['phase'])
                  }
                  className="sm:col-span-2 px-2.5 py-1.5 text-[12.5px] bg-white border border-[#d2d2d7] rounded-lg"
                >
                  <option value="pre-arrival">{isEs ? 'Pre-Arribo' : 'Pre-Arrival'}</option>
                  <option value="arrival">{isEs ? 'Maniobra' : 'Arrival'}</option>
                  <option value="operations">{isEs ? 'Operaciones' : 'Operations'}</option>
                  <option value="departure">{isEs ? 'Zarpe' : 'Departure'}</option>
                </select>
                <input
                  type="text"
                  value={newMilestoneTimestamp}
                  onChange={(e) => setNewMilestoneTimestamp(e.target.value)}
                  placeholder="YYYY-MM-DD HH:mm"
                  className="sm:col-span-2 px-2.5 py-1.5 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                />
                <input
                  type="text"
                  value={newMilestoneRemarks}
                  onChange={(e) => setNewMilestoneRemarks(e.target.value)}
                  placeholder={isEs ? 'Observación...' : 'Remarks...'}
                  className="sm:col-span-2 px-2.5 py-1.5 text-[12.5px] bg-white border border-[#d2d2d7] rounded-lg"
                />
                <button
                  type="submit"
                  className="sm:col-span-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 text-[12.5px] font-semibold bg-[#0066cc] hover:bg-[#0055aa] text-white rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  {isEs ? 'Añadir' : 'Add'}
                </button>
              </div>
            </form>

            {/* 100% Inline Editable Checklist & SOF Table */}
            <div className="border border-[#e5e5ea] rounded-xl overflow-hidden bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[12.5px]">
                  <thead>
                    <tr className="bg-[#f5f5f7] border-b border-[#e5e5ea] text-[11px] uppercase tracking-wider text-[#6e6e73]">
                      <th className="py-2.5 px-3 w-10 text-center">OK</th>
                      <th className="py-2.5 px-3 w-32">{isEs ? 'Etapa' : 'Phase'}</th>
                      <th className="py-2.5 px-3">{isEs ? 'Hito / Punto Editable' : 'Editable Milestone'}</th>
                      <th className="py-2.5 px-3 w-48">{isEs ? 'Fecha y Hora (LT)' : 'Timestamp (LT)'}</th>
                      <th className="py-2.5 px-3 w-56">{isEs ? 'Observaciones' : 'Remarks'}</th>
                      <th className="py-2.5 px-3 w-24 text-right">{isEs ? 'Orden' : 'Order'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e5ea]">
                    {activeCall.milestones.map((m, idx) => (
                      <tr
                        key={m.id}
                        className={m.completed ? 'bg-[#f8fcf9]' : 'bg-white hover:bg-[#fafafa]'}
                      >
                        <td className="py-2 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={m.completed}
                            onChange={(e) =>
                              handleUpdateMilestone(m.id, {
                                completed: e.target.checked,
                                timestamp:
                                  e.target.checked && !m.timestamp ? nowStamp() : m.timestamp,
                              })
                            }
                            aria-label={isEs ? m.labelEs : m.labelEn}
                            className="w-4 h-4 accent-[#042447] cursor-pointer"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <select
                            value={m.phase}
                            onChange={(e) =>
                              handleUpdateMilestone(m.id, {
                                phase: e.target.value as SofMilestoneItem['phase'],
                              })
                            }
                            className="w-full px-2 py-1 text-[11.5px] font-medium bg-white border border-[#e5e5ea] rounded"
                          >
                            {(Object.keys(phaseLabels) as SofMilestoneItem['phase'][]).map(
                              (ph) => (
                                <option key={ph} value={ph}>
                                  {isEs ? phaseLabels[ph].es : phaseLabels[ph].en}
                                </option>
                              )
                            )}
                          </select>
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            value={isEs ? m.labelEs : m.labelEn}
                            onChange={(e) =>
                              handleUpdateMilestone(
                                m.id,
                                isEs
                                  ? { labelEs: e.target.value, labelEn: e.target.value }
                                  : { labelEn: e.target.value, labelEs: e.target.value }
                              )
                            }
                            className={`w-full px-2.5 py-1 text-[12.5px] border border-transparent hover:border-[#d2d2d7] focus:border-[#0066cc] focus:bg-white rounded outline-none ${
                              m.completed ? 'font-semibold text-[#15803d]' : 'font-medium text-[#1d1d1f]'
                            }`}
                          />
                        </td>
                        <td className="py-2 px-3">
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              value={m.timestamp}
                              onChange={(e) =>
                                handleUpdateMilestone(m.id, { timestamp: e.target.value })
                              }
                              placeholder="YYYY-MM-DD HH:mm"
                              className="w-full px-2 py-1 text-[11.5px] font-mono bg-white border border-[#d2d2d7] rounded"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateMilestone(m.id, {
                                  completed: true,
                                  timestamp: nowStamp(),
                                })
                              }
                              className="px-2 py-1 text-[11px] font-medium text-[#0066cc] bg-[#f0f7ff] hover:bg-[#e0effe] rounded shrink-0"
                            >
                              {isEs ? 'Ahora' : 'Now'}
                            </button>
                          </div>
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="text"
                            value={m.remarks}
                            onChange={(e) =>
                              handleUpdateMilestone(m.id, { remarks: e.target.value })
                            }
                            placeholder={isEs ? 'Agregar nota...' : 'Add remarks...'}
                            className="w-full px-2 py-1 text-[12px] bg-white border border-[#e5e5ea] focus:border-[#0066cc] rounded outline-none"
                          />
                        </td>
                        <td className="py-2 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => handleMoveMilestone(idx, -1)}
                              disabled={idx === 0}
                              aria-label={isEs ? 'Subir' : 'Move up'}
                              className="p-1 text-[#6e6e73] hover:text-[#1d1d1f] disabled:opacity-30"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveMilestone(idx, 1)}
                              disabled={idx === activeCall.milestones.length - 1}
                              aria-label={isEs ? 'Bajar' : 'Move down'}
                              className="p-1 text-[#6e6e73] hover:text-[#1d1d1f] disabled:opacity-30"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteMilestone(m.id)}
                              aria-label={isEs ? 'Eliminar hito' : 'Delete milestone'}
                              className="p-1 text-[#6e6e73] hover:text-[#b91c1c]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 4: AFLUENCIA Y ESCALAS ISS (GRÁFICO MENSUAL CHARTER/HUSBANDRY)*/}
        {/* ================================================================= */}
        {activeTab === 'traffic' && (
          <div className="pt-6">
            <VesselTrafficAnalyticsPanel
              port={port}
              allPorts={hubState.ports}
              records={sofRecords}
              defaultTerminalName={portTerminals[0]?.name ?? ''}
              lang={lang}
              sheetUrl={sheetUrlInput || vesselCallSheetSync?.sheetUrl}
              onQuickAddCall={(rec) => {
                handleSaveActiveCall(rec);
              }}
              onOpenCallInWorkspace={(rec) => handleOpenSavedCall(rec, 'daily_prospect')}
              onDeleteCall={(id) => {
                onDeleteSofRecord(id);
                flashMessage(
                  isEs
                    ? 'Registro de escala eliminado.'
                    : 'Vessel call record deleted.'
                );
              }}
              onSyncFromSheet={handleSyncFromGoogleSheet}
              syncBusy={sheetsBusy}
            />
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 5: COMPARADOR COMERCIAL MULTI-PUERTO                          */}
        {/* ================================================================= */}
        {activeTab === 'compare' && (
          <div className="pt-6 space-y-5">
            <div className="p-4 rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] grid grid-cols-2 md:grid-cols-6 gap-3">
              {[0, 1, 2].map((slotIdx) => (
                <div key={slotIdx} className="col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73] mb-1">
                    {isEs ? `Puerto ${slotIdx + 1}` : `Port ${slotIdx + 1}`}
                  </label>
                  <select
                    value={comparePortIds[slotIdx] ?? ''}
                    onChange={(e) => {
                      const next = [...comparePortIds];
                      next[slotIdx] = e.target.value;
                      setComparePortIds(next);
                    }}
                    className="w-full px-2.5 py-1.5 text-[12.5px] bg-white border border-[#d2d2d7] rounded-lg"
                  >
                    {hubState.ports.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.shortCode})
                      </option>
                    ))}
                  </select>
                </div>
              ))}

              <div>
                <label className="block text-[11px] text-[#6e6e73] mb-1">
                  {isEs ? 'Tipo buque' : 'Vessel Type'}
                </label>
                <select
                  value={compVesselType}
                  onChange={(e) => setCompVesselType(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                >
                  <option value="Dry Bulk">Dry Bulk</option>
                  <option value="Tanker">Tanker</option>
                  <option value="Gas Carrier">Gas Carrier</option>
                  <option value="General Cargo">General Cargo</option>
                  <option value="Container">Container</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#6e6e73] mb-1">GRT</label>
                <input
                  type="number"
                  value={compGrt}
                  onChange={(e) => setCompGrt(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#6e6e73] mb-1">LOA (m)</label>
                <input
                  type="number"
                  value={compLoa}
                  onChange={(e) => setCompLoa(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#6e6e73] mb-1">
                  {isEs ? 'Calado (m)' : 'Draft (m)'}
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={compDraft}
                  onChange={(e) => setCompDraft(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#6e6e73] mb-1">
                  {isEs ? 'Carga (MT)' : 'Cargo (MT)'}
                </label>
                <input
                  type="number"
                  value={compCargoTons}
                  onChange={(e) => setCompCargoTons(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#6e6e73] mb-1">FX MXN/USD</label>
                <input
                  type="number"
                  step="0.1"
                  value={compFx}
                  onChange={(e) => setCompFx(Number(e.target.value) || 19.5)}
                  className="w-full px-2.5 py-1.5 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                />
              </div>
            </div>

            <div className="border border-[#e5e5ea] rounded-xl overflow-x-auto bg-white">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[#f5f5f7] border-b border-[#e5e5ea]">
                    <th className="py-3 px-4 font-semibold text-[#6e6e73] w-56">
                      {isEs ? 'Indicador Comparativo' : 'Comparison Metric'}
                    </th>
                    {comparisonRows.map((row) => (
                      <th key={row.port.id} className="py-3 px-4 font-semibold text-[#042447]">
                        {row.port.name}
                        <span className="block text-[11px] font-mono font-normal text-[#6e6e73]">
                          {row.port.unLocode} · {row.port.region}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5ea]">
                  <tr>
                    <td className="py-3 px-4 font-medium text-[#424245]">
                      {isEs ? 'Calado operativo máx.' : 'Max operational draft'}
                    </td>
                    {comparisonRows.map((r) => (
                      <td key={r.port.id} className="py-3 px-4 font-mono font-semibold text-[#1d1d1f]">
                        {r.maxOperationalDraftM.toFixed(2)} m
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-[#424245]">
                      {isEs ? 'Muelles aptos / condicionales / total' : 'Fit / conditional / total berths'}
                    </td>
                    {comparisonRows.map((r) => (
                      <td key={r.port.id} className="py-3 px-4 font-mono">
                        <span className="text-[#15803d] font-semibold">{r.fitBerthsCount}</span> /{' '}
                        <span className="text-[#b45309]">{r.conditionalBerthsCount}</span> /{' '}
                        {r.totalBerthsCount}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-[#424245]">
                      {isEs ? 'PDA Estimada (USD)' : 'Estimated PDA (USD)'}
                    </td>
                    {comparisonRows.map((r) => (
                      <td key={r.port.id} className="py-3 px-4 font-mono font-semibold text-[#042447]">
                        ${Math.round(r.estimatedPdaUsd).toLocaleString('en-US')} USD
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-[#424245]">
                      {isEs ? 'Ritmo / Estadía estimada' : 'Est. Ops Rate / Stay'}
                    </td>
                    {comparisonRows.map((r) => (
                      <td key={r.port.id} className="py-3 px-4 font-mono text-[#424245]">
                        {Math.round(r.estimatedOpsRateMtHr)} MT/hr · {r.estimatedStayHours.toFixed(1)} h
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-[#424245]">
                      {isEs ? 'Line-Up activo en puerto' : 'Active Line-Up vessels'}
                    </td>
                    {comparisonRows.map((r) => (
                      <td key={r.port.id} className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 font-mono text-[#1d1d1f] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#0066cc]" />
                          {r.lineupActiveCount} {isEs ? 'buques' : 'vessels'}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-[#424245]">
                      {isEs ? 'Distancia aeropuerto (ASIPONA / PEMEX)' : 'Airport distance (ASIPONA / PEMEX)'}
                    </td>
                    {comparisonRows.map((r) => (
                      <td key={r.port.id} className="py-3 px-4 text-[12px] text-[#424245]">
                        {r.nearestAirportLabel}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="hidden">
              <input value={compBeam} onChange={(e) => setCompBeam(Number(e.target.value) || 0)} />
              <input value={compProduct} onChange={(e) => setCompProduct(e.target.value)} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
