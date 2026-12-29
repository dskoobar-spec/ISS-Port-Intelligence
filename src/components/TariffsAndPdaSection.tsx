import { Fragment, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Calculator,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCopy,
  ClipboardPaste,
  Code2,
  Download,
  ExternalLink,
  Eye,
  FileDown,
  FileSpreadsheet,
  FolderOpen,
  History,
  Link2,
  LogOut,
  Minus,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  calculatePda,
  filterApplicableTariffs,
  inferChargeSection,
  normalizeChargeSection,
  round2,
} from '../utils/pdaEngine';
import { exportPdaToPdfWithArtifact, sanitizePdfFilename } from '../utils/pdfExporter';
import { groupPdaHistoryByMonth } from '../utils/packageExporter';
import {
  normalizeTariffSheetUrl,
  parseTariffRowsFromCsvOrJson,
} from '../utils/tariffSheetSync';
import {
  buildDefaultOpsRateCsvTemplate,
  DEFAULT_OPS_RATE_RULES,
  OPS_RATE_SHEET_HEADERS,
  parseOpsRateRulesFromCsvOrJson,
  resolveAutoOpsRate,
} from '../utils/rateSheetSync';
import {
  buildPdaHistoryCsv,
  buildPdaTsvRow,
  DEFAULT_PDA_CATALOG,
  findLatestPdaByVesselAndProduct,
  generatePdaAppsScriptCode,
  listUniqueVesselProductProfiles,
  parsePdaHistoryFromCsvOrJson,
  PDA_HISTORY_SHEET_HEADERS,
  pushPdaRecordToAppsScript,
} from '../utils/pdaSheetSync';
import {
  getGoogleWorkspaceAccessToken,
  initGoogleWorkspaceAuth,
  signInWithGoogleWorkspace,
  signOutGoogleWorkspace,
  type WorkspaceAuthUser,
} from '../utils/googleWorkspaceAuth';
import {
  createPdaRegistrySpreadsheet,
  extractSpreadsheetRef,
  fetchGoogleSheetAsTsvWithAuth,
  fetchPdaHistoryFromGoogleSheet,
  uploadPdaPdfToDriveFolder,
  upsertPdaRowInGoogleSheet,
} from '../utils/googleWorkspaceApi';
import { FilenamePromptModal } from './FilenamePromptModal';
import {
  GoogleSignInButton,
  WorkspaceConfirmModal,
  type WorkspaceConfirmRequest,
} from './WorkspaceConfirmModal';
import type {
  Language,
  OpsRateRule,
  PdaCatalogConfig,
  PdaChargeSection,
  PdaCustomField,
  PdaFormatPreset,
  PdaFormulaType,
  PdaHistoryRecord,
  PdaHistorySheetConfig,
  PdaInput,
  PdaLineItem,
  PdaOfficeAndBankProfile,
  PdaPurpose,
  PdaRubroMeta,
  PdaSubItemCalcMode,
  PdaSubItemDef,
  PdaVesselType,
  PortArea,
  PortProfile,
  ProductTechnicalDossier,
  RateSheetSyncConfig,
  TariffItem,
  TariffSheetSyncConfig,
  Terminal,
} from '../types/port';

interface TerminalOptionItem {
  id: string;
  name: string;
  kind: 'terminal' | 'concessionaire';
  areaId: string;
  parentTerminalId?: string;
  parentTerminalName?: string;
  productsList?: string[];
}

interface TariffsAndPdaSectionProps {
  port: PortProfile;
  allPorts?: PortProfile[];
  areas: PortArea[];
  terminals?: Terminal[];
  productDossiers?: ProductTechnicalDossier[];
  tariffs: TariffItem[];
  opsRateRules?: OpsRateRule[];
  rateSheetSync?: RateSheetSyncConfig;
  pdaFormats?: PdaFormatPreset[];
  pdaCatalogConfig?: PdaCatalogConfig;
  pdaOfficeProfile?: PdaOfficeAndBankProfile;
  pdaDriveFolderUrl?: string;
  pdaHistorySheetSync?: PdaHistorySheetConfig;
  pdaHistory?: PdaHistoryRecord[];
  tariffSheetSync?: TariffSheetSyncConfig;
  lang: Language;
  disableDownloads?: boolean;
  onSyncTariffsFromSheet: (payload: {
    items: TariffItem[];
    formats?: PdaFormatPreset[];
    replacePortTariffs: boolean;
    config: TariffSheetSyncConfig;
  }) => void;
  onSyncOpsRatesFromSheet?: (payload: {
    rules: OpsRateRule[];
    replacePortRules: boolean;
    config: RateSheetSyncConfig;
  }) => void;
  onAddOpsRateRule?: (rule: OpsRateRule) => void;
  onDeleteOpsRateRule?: (ruleId: string) => void;
  onAddTariffConcept?: (tariff: TariffItem) => void;
  onUpdateTariffConcept?: (tariffId: string, patch: Partial<TariffItem>) => void;
  onDeleteTariffConcept?: (tariffId: string) => void;
  onSavePdaFormat?: (fmt: PdaFormatPreset) => void;
  onSavePdaHistoryRecord?: (record: PdaHistoryRecord) => void;
  onMergePdaHistoryRecords?: (
    records: PdaHistoryRecord[],
    config?: PdaHistorySheetConfig
  ) => void;
  onDeletePdaHistoryRecord?: (id: string) => void;
  onUpdatePdaCatalogConfig?: (catalog: PdaCatalogConfig) => void;
  onUpdatePdaDriveFolderUrl?: (url: string) => void;
  onUpdatePdaHistorySheetSync?: (config: PdaHistorySheetConfig) => void;
  onSelectPort?: (portId: string) => void;
  onOpenContentManager: () => void;
}

const UNIT_LABELS: Record<TariffItem['unit'], { es: string; en: string }> = {
  per_gt: { es: 'Por UAB/GT', en: 'Per GT' },
  per_loa_m: { es: 'Por metro LOA', en: 'Per m LOA' },
  per_day: { es: 'Por día', en: 'Per day' },
  per_ton: { es: 'Por tonelada', en: 'Per MT' },
  per_tug_hour: { es: 'Por hora-remolcador', en: 'Per tug-hour' },
  flat: { es: 'Cuota fija', en: 'Flat fee' },
};

const FORMULA_LABELS: Record<PdaFormulaType, string> = {
  standard: 'Estándar (Qty × Tarifa)',
  port_dues_hybrid: 'Port Dues ((GRT×Factor + Fijo) + IVA)',
  dockage_loa_hours: 'Muellaje (LOA × Tarifa × Hrs + IVA)',
  pilotage_gt_movements: 'Practicaje (GRT × Factor × Mov + IVA)',
  towage_tugs: 'Remolque (Tarifa × Hrs × Remolcadores + IVA)',
  agency_extra_days: 'Días Adicionales (> Días Incl.)',
  flat_with_vat: 'Cuota Fija + IVA',
  sub_items_breakdown: 'Desglose por Sub-servicios (Qty × Tarifa)',
  custom_expression: 'Fórmula Personalizada',
};

function getSubModeLabel(mode: PdaSubItemCalcMode, lang: Language): string {
  switch (mode) {
    case 'fixed':
      return lang === 'es' ? 'Cuota fija' : 'Fixed fee';
    case 'per_qty':
      return lang === 'es' ? 'Por servicio' : 'Per service';
    case 'grt_rate':
      return 'GRT × factor';
    case 'grt_mov':
      return 'GRT × factor × mov';
    case 'loa_hrs':
      return 'LOA × factor × hrs';
    case 'tug_hrs':
      return lang === 'es' ? 'Tarifa × hrs remolque' : 'Rate × tug hrs';
  }
}

export function TariffsAndPdaSection({
  port,
  allPorts,
  areas,
  terminals = [],
  productDossiers = [],
  tariffs,
  opsRateRules = DEFAULT_OPS_RATE_RULES,
  rateSheetSync,
  pdaCatalogConfig,
  pdaOfficeProfile,
  pdaDriveFolderUrl = 'https://drive.google.com/drive/folders/1JizUaDQiSSoqaxc7X9_9oPByvTGQLAgO',
  pdaHistorySheetSync,
  pdaHistory = [],
  tariffSheetSync,
  lang,
  disableDownloads = false,
  onSyncTariffsFromSheet,
  onSyncOpsRatesFromSheet,
  onAddOpsRateRule,
  onDeleteOpsRateRule,
  onAddTariffConcept,
  onUpdateTariffConcept,
  onDeleteTariffConcept,
  onSavePdaHistoryRecord,
  onMergePdaHistoryRecords,
  onDeletePdaHistoryRecord,
  onUpdatePdaCatalogConfig,
  onUpdatePdaDriveFolderUrl,
  onUpdatePdaHistorySheetSync,
  onSelectPort,
  onOpenContentManager,
}: TariffsAndPdaSectionProps) {
  const catalog = useMemo<PdaCatalogConfig>(() => {
    const base = pdaCatalogConfig ?? DEFAULT_PDA_CATALOG;
    return {
      vesselTypes:
        base.vesselTypes.length > 0 ? base.vesselTypes : DEFAULT_PDA_CATALOG.vesselTypes,
      purposes: base.purposes.length > 0 ? base.purposes : DEFAULT_PDA_CATALOG.purposes,
      rubros:
        base.rubros.length === 4 ? base.rubros : DEFAULT_PDA_CATALOG.rubros,
    };
  }, [pdaCatalogConfig]);

  const rubroTitlesMap = useMemo(
    () =>
      Object.fromEntries(catalog.rubros.map((r) => [r.key, r.title])) as Partial<
        Record<PdaChargeSection, string>
      >,
    [catalog.rubros]
  );

  const portAreas = areas.filter((a) => a.portId === port.id);
  const portTerminals = useMemo(
    () => terminals.filter((t) => t.portId === port.id),
    [terminals, port.id]
  );

  const terminalOptions = useMemo<TerminalOptionItem[]>(() => {
    const list: TerminalOptionItem[] = [];
    for (const term of portTerminals) {
      list.push({
        id: term.id,
        name: lang === 'es' ? term.name : term.nameEn ?? term.name,
        kind: 'terminal',
        areaId: term.areaId,
        productsList: term.productSpecs?.map((ps) =>
          lang === 'es' ? ps.product : ps.productEn ?? ps.product
        ),
      });
      for (const conc of term.concessionaires ?? []) {
        list.push({
          id: conc.id,
          name: conc.name,
          kind: 'concessionaire',
          areaId: term.areaId,
          parentTerminalId: term.id,
          parentTerminalName: lang === 'es' ? term.name : term.nameEn ?? term.name,
          productsList: conc.productsList,
        });
      }
    }
    return list;
  }, [portTerminals, lang]);

  const [selectedAreaId, setSelectedAreaId] = useState<string>(
    portAreas[0]?.id ?? 'area-asipona-coa'
  );
  const [selectedTerminalId, setSelectedTerminalId] = useState<string>('ALL');
  const effectiveTerminalId =
    selectedTerminalId === 'ALL' ||
    terminalOptions.some((o) => o.id === selectedTerminalId)
      ? selectedTerminalId
      : 'ALL';
  const selectedTerminalMeta = useMemo(
    () =>
      effectiveTerminalId !== 'ALL'
        ? terminalOptions.find((o) => o.id === effectiveTerminalId)
        : undefined,
    [terminalOptions, effectiveTerminalId]
  );

  // Official PDA Header & Vessel Fields
  const [principal, setPrincipal] = useState('TO BE ADVISED');
  const [invoiceNumber, setInvoiceNumber] = useState('PDA-COA-2026-001');
  const [vesselName, setVesselName] = useState('TBN 2');
  const [vesselType, setVesselType] = useState<PdaVesselType>('Tanker / Chemical');
  const [purpose, setPurpose] = useState<PdaPurpose>('DISCHARGE');
  const [cargoDescription, setCargoDescription] = useState('VEG OIL');
  const [cargoTons, setCargoTons] = useState(7000);
  const [opsRateMtHr, setOpsRateMtHr] = useState(150);
  const [manualOpsRateLocked, setManualOpsRateLocked] = useState(false);
  const [dwt, setDwt] = useState(32292);
  const [gt, setGt] = useState(21296);
  const [loaM, setLoaM] = useState(174);
  const [beamM, setBeamM] = useState(27);
  const [manualPortStayHrs, setManualPortStayHrs] = useState<number | null>(null);
  const [eta, setEta] = useState('TBAD');
  const [tugsCount, setTugsCount] = useState(2);
  const [tugHours, setTugHours] = useState(1.25);
  const [movements, setMovements] = useState(2);
  const [usdToMxn, setUsdToMxn] = useState(17.0);

  // Active toggles for metadata fields + temporary exclusions + dynamic sub-quantities & overrides
  const [inactiveFieldKeys, setInactiveFieldKeys] = useState<string[]>([
    'invoiceNumber',
  ]);
  const [excludedTariffIds, setExcludedTariffIds] = useState<string[]>([]);
  const [serviceSubQuantities, setServiceSubQuantities] = useState<
    Record<string, Record<string, number>>
  >({});
  const [tariffSectionOverrides, setTariffSectionOverrides] = useState<
    Record<string, PdaChargeSection>
  >({});
  const [tariffRateOverrides, setTariffRateOverrides] = useState<
    Record<string, { rate?: number; vatRate?: number; subRates?: Record<string, number> }>
  >({});
  const [expandedTariffIds, setExpandedTariffIds] = useState<Record<string, boolean>>({});
  const [showCustomFields, setShowCustomFields] = useState(false);

  // Inline Catalog / Dropdowns / Rubros Editor Drawer
  const [showCatalogEditor, setShowCatalogEditor] = useState(false);
  const [newVesselTypeInput, setNewVesselTypeInput] = useState('');
  const [newPurposeInput, setNewPurposeInput] = useState('');

  const [customFields, setCustomFields] = useState<PdaCustomField[]>([]);
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldValue, setNewFieldValue] = useState('');
  const [newFieldColumn, setNewFieldColumn] = useState<'left' | 'right'>('left');

  // Google Workspace OAuth (Sheets + Drive) & Confirmation Modal State
  const [workspaceUser, setWorkspaceUser] = useState<WorkspaceAuthUser | null>(null);
  const [workspaceConnected, setWorkspaceConnected] = useState(false);
  const [workspaceAuthLoading, setWorkspaceAuthLoading] = useState(false);
  const [creatingPdaSheet, setCreatingPdaSheet] = useState(false);
  const [workspaceConfirm, setWorkspaceConfirm] = useState<WorkspaceConfirmRequest | null>(null);
  const [workspaceConfirmBusy, setWorkspaceConfirmBusy] = useState(false);
  const [autoFilledFromRec, setAutoFilledFromRec] = useState<PdaHistoryRecord | null>(null);
  const [editingMasterTariffId, setEditingMasterTariffId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initGoogleWorkspaceAuth(
      (user) => {
        setWorkspaceUser(user);
        setWorkspaceConnected(true);
      },
      () => {
        setWorkspaceUser(null);
        setWorkspaceConnected(false);
      }
    );
    return unsubscribe;
  }, []);

  // Per-Rubro Inline Add / Reassign Concept Panel
  const [activeAdderSection, setActiveAdderSection] = useState<PdaChargeSection | null>(null);
  const [adderMode, setAdderMode] = useState<'create' | 'move'>('create');
  const [qcConcept, setQcConcept] = useState('');
  const [qcProvider, setQcProvider] = useState('ISS / Proveedor');
  const [qcSection, setQcSection] = useState<PdaChargeSection>('port');
  const [qcTerminalId, setQcTerminalId] = useState<string>('ALL');
  const [qcFormulaType, setQcFormulaType] = useState<PdaFormulaType>('flat_with_vat');
  const [qcCustomExpr, setQcCustomExpr] = useState('grt * rate * 1.16');
  const [qcRate, setQcRate] = useState(250);
  const [qcCurrency, setQcCurrency] = useState<'USD' | 'MXN'>('USD');
  const [qcVatPct, setQcVatPct] = useState(16);
  const [qcVesselScope, setQcVesselScope] = useState<PdaVesselType | 'ALL'>('ALL');

  // Top Google Sheet & Drive Connector Tabs ('pda_sheet' | 'tariff_sheet' | 'rate_sheet')
  const [connectorTab, setConnectorTab] = useState<
    'pda_sheet' | 'tariff_sheet' | 'rate_sheet'
  >('pda_sheet');

  // PDA Sheet & Drive History Sync state
  const [pdaSheetUrlInput, setPdaSheetUrlInput] = useState(
    pdaHistorySheetSync?.sheetUrl ?? ''
  );
  const [pdaDriveUrlInput, setPdaDriveUrlInput] = useState(pdaDriveFolderUrl ?? '');
  const [pdaSyncLoading, setPdaSyncLoading] = useState(false);
  const [pdaPushLoading, setPdaPushLoading] = useState(false);
  const [showPdaPasteBox, setShowPdaPasteBox] = useState(false);
  const [pdaPasteText, setPdaPasteText] = useState('');
  const [showAppsScriptModal, setShowAppsScriptModal] = useState(false);
  const [copiedScriptFlag, setCopiedScriptFlag] = useState(false);
  const [pdaSheetFeedback, setPdaSheetFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  // Google Sheets Tariff Sync state
  const [sheetUrlInput, setSheetUrlInput] = useState(tariffSheetSync?.sheetUrl ?? '');
  const [replacePortTariffs, setReplacePortTariffs] = useState(true);
  const [syncLoading, setSyncLoading] = useState(false);
  const [showPasteFallback, setShowPasteFallback] = useState(false);
  const [pasteCsvText, setPasteCsvText] = useState('');
  const [syncFeedback, setSyncFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Google Sheets Ops Rate (Terminal + Product -> MT/hr) Sync state
  const [rateSheetUrlInput, setRateSheetUrlInput] = useState(rateSheetSync?.sheetUrl ?? '');
  const [replacePortRateRules, setReplacePortRateRules] = useState(true);
  const [rateSyncLoading, setRateSyncLoading] = useState(false);
  const [showRatePasteBox, setShowRatePasteBox] = useState(false);
  const [ratePasteText, setRatePasteText] = useState('');
  const [rateSyncFeedback, setRateSyncFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [newRuleTerminalId, setNewRuleTerminalId] = useState<string>('ALL');
  const [newRuleProduct, setNewRuleProduct] = useState('');
  const [newRuleVesselType, setNewRuleVesselType] = useState<string>('ALL');
  const [newRuleRate, setNewRuleRate] = useState<number>(300);
  const [newRuleNotes, setNewRuleNotes] = useState('');

  // PDF Filename Modal & History states
  const [pdfPromptOpen, setPdfPromptOpen] = useState(false);
  const [prefilledPdfName, setPrefilledPdfName] = useState<string | null>(null);
  const [editingHistoryId, setEditingHistoryId] = useState<string | null>(null);
  const [loadedHistoryBanner, setLoadedHistoryBanner] = useState<string | null>(null);
  const [historyMonthFilter, setHistoryMonthFilter] = useState<string>('ALL');
  const [historyPortFilter, setHistoryPortFilter] = useState<'THIS_PORT' | 'ALL'>('ALL');
  const [historySearch, setHistorySearch] = useState<string>('');
  const [viewingHistoryRecord, setViewingHistoryRecord] = useState<PdaHistoryRecord | null>(
    null
  );
  const [copiedRowId, setCopiedRowId] = useState<string | null>(null);
  const [confirmDeleteHistoryId, setConfirmDeleteHistoryId] = useState<string | null>(null);

  const effectiveAreaId = portAreas.some((a) => a.id === selectedAreaId)
    ? selectedAreaId
    : portAreas[0]?.id ?? '';
  const activeArea = portAreas.find((a) => a.id === effectiveAreaId);

  const autoStayHours =
    opsRateMtHr > 0 && cargoTons > 0 ? Math.round(cargoTons / opsRateMtHr) : 48;
  const effectiveStayHours =
    manualPortStayHrs !== null && manualPortStayHrs > 0
      ? manualPortStayHrs
      : autoStayHours;
  const derivedDaysAlongside = Math.max(0.5, round2(effectiveStayHours / 24));

  const isFieldActive = (key: string) => !inactiveFieldKeys.includes(key);
  const toggleFieldActive = (key: string) => {
    setInactiveFieldKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleExpandTariff = (tariffId: string) => {
    setExpandedTariffIds((prev) => ({ ...prev, [tariffId]: !prev[tariffId] }));
  };

  const setSubQty = (tariffId: string, subId: string, nextQty: number) => {
    const cleanQty = Math.max(0, Number.isFinite(nextQty) ? nextQty : 0);
    setServiceSubQuantities((prev) => ({
      ...prev,
      [tariffId]: {
        ...(prev[tariffId] ?? {}),
        [subId]: cleanQty,
      },
    }));
  };

  const setSubRateOverride = (tariffId: string, subId: string, nextRate: number) => {
    const cleanRate = Math.max(0, Number.isFinite(nextRate) ? nextRate : 0);
    setTariffRateOverrides((prev) => ({
      ...prev,
      [tariffId]: {
        ...(prev[tariffId] ?? {}),
        subRates: {
          ...(prev[tariffId]?.subRates ?? {}),
          [subId]: cleanRate,
        },
      },
    }));
  };

  const setTariffBaseRateOverride = (tariffId: string, nextRate: number) => {
    const cleanRate = Math.max(0, Number.isFinite(nextRate) ? nextRate : 0);
    setTariffRateOverrides((prev) => ({
      ...prev,
      [tariffId]: {
        ...(prev[tariffId] ?? {}),
        rate: cleanRate,
      },
    }));
  };

  const setTariffVatOverride = (tariffId: string, nextVatRate: number) => {
    const cleanVat = Math.max(0, Number.isFinite(nextVatRate) ? nextVatRate : 0);
    setTariffRateOverrides((prev) => ({
      ...prev,
      [tariffId]: {
        ...(prev[tariffId] ?? {}),
        vatRate: cleanVat,
      },
    }));
  };

  const handleAssignTariffSection = (tariffId: string, targetSection: PdaChargeSection) => {
    setTariffSectionOverrides((prev) => ({
      ...prev,
      [tariffId]: targetSection,
    }));
    setExcludedTariffIds((prev) => prev.filter((id) => id !== tariffId));
  };

  const resolveAutoMatchFor = (
    termId: string,
    cargoText: string,
    vType: PdaVesselType
  ) => {
    const meta =
      termId !== 'ALL' ? terminalOptions.find((o) => o.id === termId) : undefined;
    return resolveAutoOpsRate({
      portId: port.id,
      terminalId: meta?.id ?? 'ALL',
      terminalName: meta?.name,
      parentTerminalId: meta?.parentTerminalId,
      parentTerminalName: meta?.parentTerminalName,
      product: cargoText,
      vesselType: vType,
      rateRules: opsRateRules,
      portTerminals,
    });
  };

  const autoRateMatch = useMemo(
    () => resolveAutoMatchFor(effectiveTerminalId, cargoDescription, vesselType),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      port.id,
      effectiveTerminalId,
      cargoDescription,
      vesselType,
      opsRateRules,
      portTerminals,
      terminalOptions,
    ]
  );

  const cargoSuggestions = useMemo(() => {
    const set = new Set<string>();
    pdaHistory.forEach((rec) => {
      if (rec.cargoDescription?.trim()) set.add(rec.cargoDescription.trim());
    });
    opsRateRules
      .filter((r) => r.active && (r.portId === 'ALL' || r.portId === port.id))
      .forEach((r) => set.add(r.product));
    if (selectedTerminalMeta?.productsList) {
      selectedTerminalMeta.productsList.forEach((p) => {
        if (p.trim()) set.add(p.trim());
      });
    }
    portTerminals.forEach((t) => {
      t.productSpecs?.forEach((ps) => {
        const label = lang === 'es' ? ps.product : ps.productEn ?? ps.product;
        if (label.trim()) set.add(label.trim());
      });
    });
    productDossiers
      .filter((d) => d.portId === port.id)
      .forEach((d) => {
        const label = lang === 'es' ? d.name : d.nameEn;
        if (label.trim()) set.add(label.trim());
      });
    return Array.from(set);
  }, [
    pdaHistory,
    opsRateRules,
    port.id,
    selectedTerminalMeta,
    portTerminals,
    productDossiers,
    lang,
  ]);

  const uniqueVesselProductProfiles = useMemo(
    () => listUniqueVesselProductProfiles(pdaHistory, port.id),
    [pdaHistory, port.id]
  );

  // Auto-populate form defaults from the latest saved PDA for a Vessel Type + Product pair
  // (keeps editingHistoryId = null so the user saves a new PDA while only modifying what changed)
  const applyDefaultsFromLastPda = (
    rec: PdaHistoryRecord,
    options?: { overrideVesselType?: PdaVesselType; overrideCargo?: string; silent?: boolean }
  ) => {
    const inp = rec.input;
    if (inp.areaId && portAreas.some((a) => a.id === inp.areaId)) {
      setSelectedAreaId(inp.areaId);
    }
    if (
      inp.terminalId &&
      (inp.terminalId === 'ALL' || terminalOptions.some((o) => o.id === inp.terminalId))
    ) {
      setSelectedTerminalId(inp.terminalId);
    }
    setVesselType(options?.overrideVesselType ?? inp.vesselType ?? rec.vesselType);
    setPurpose(inp.purpose ?? rec.purpose);
    setCargoDescription(options?.overrideCargo ?? inp.cargoDescription ?? rec.cargoDescription);
    setCargoTons(inp.cargoTons ?? rec.cargoTons);
    setOpsRateMtHr(inp.opsRateMtHr ?? 150);
    setManualOpsRateLocked(Boolean(inp.opsRateMtHr));
    setDwt(inp.dwt ?? 32292);
    setGt(inp.gt);
    setLoaM(inp.loaM);
    setBeamM(inp.beamM ?? 27);
    setManualPortStayHrs(inp.portStayHours ?? null);
    setTugsCount(inp.tugsCount ?? 2);
    setTugHours(inp.tugHours);
    setMovements(inp.movements ?? 2);
    setUsdToMxn(inp.usdToMxn);
    setInactiveFieldKeys(inp.inactiveFieldKeys ? [...inp.inactiveFieldKeys] : []);
    setExcludedTariffIds(inp.excludedTariffIds ? [...inp.excludedTariffIds] : []);
    setCustomFields(inp.customFields ? inp.customFields.map((f) => ({ ...f })) : []);
    const loadedSubQtys = inp.serviceSubQuantities
      ? Object.fromEntries(
          Object.entries(inp.serviceSubQuantities).map(([k, v]) => [k, { ...v }])
        )
      : {};
    setServiceSubQuantities(loadedSubQtys);
    setTariffSectionOverrides(
      inp.tariffSectionOverrides ? { ...inp.tariffSectionOverrides } : {}
    );
    const loadedRateOverrides = inp.tariffRateOverrides
      ? Object.fromEntries(
          Object.entries(inp.tariffRateOverrides).map(([k, v]) => [
            k,
            { ...v, subRates: v.subRates ? { ...v.subRates } : undefined },
          ])
        )
      : {};
    setTariffRateOverrides(loadedRateOverrides);

    const autoExpand: Record<string, boolean> = {};
    Object.keys(loadedSubQtys).forEach((id) => {
      autoExpand[id] = true;
    });
    Object.keys(loadedRateOverrides).forEach((id) => {
      autoExpand[id] = true;
    });
    setExpandedTariffIds(autoExpand);

    setEditingHistoryId(null);
    setLoadedHistoryBanner(null);
    setAutoFilledFromRec(options?.silent ? null : rec);
  };

  const handleTerminalSelectChange = (nextTermId: string) => {
    setSelectedTerminalId(nextTermId);
    const meta =
      nextTermId !== 'ALL'
        ? terminalOptions.find((o) => o.id === nextTermId)
        : undefined;
    if (meta && meta.areaId && portAreas.some((a) => a.id === meta.areaId)) {
      setSelectedAreaId(meta.areaId);
    }
    setManualOpsRateLocked(false);
    const matched = resolveAutoMatchFor(nextTermId, cargoDescription, vesselType);
    if (matched) {
      setOpsRateMtHr(matched.opsRateMtHr);
      setManualPortStayHrs(null);
    }
  };

  const handleCargoChange = (nextCargo: string) => {
    setCargoDescription(nextCargo);
    if (!editingHistoryId && nextCargo.trim().length >= 2) {
      const lastMatch = findLatestPdaByVesselAndProduct(pdaHistory, {
        portId: port.id,
        vesselType,
        cargoDescription: nextCargo,
      });
      if (
        lastMatch &&
        (lastMatch.tier === 'port_vessel_product' || lastMatch.tier === 'global_vessel_product') &&
        autoFilledFromRec?.id !== lastMatch.record.id
      ) {
        applyDefaultsFromLastPda(lastMatch.record, {
          overrideVesselType: vesselType,
          overrideCargo: nextCargo,
        });
        return;
      }
      if (!lastMatch) {
        setAutoFilledFromRec(null);
      }
    } else if (!nextCargo.trim()) {
      setAutoFilledFromRec(null);
    }
    setManualOpsRateLocked(false);
    const matched = resolveAutoMatchFor(effectiveTerminalId, nextCargo, vesselType);
    if (matched) {
      setOpsRateMtHr(matched.opsRateMtHr);
      setManualPortStayHrs(null);
    }
  };

  const handleVesselTypeSelectChange = (nextVesselType: PdaVesselType) => {
    setVesselType(nextVesselType);
    if (!editingHistoryId && cargoDescription.trim().length >= 2) {
      const lastMatch = findLatestPdaByVesselAndProduct(pdaHistory, {
        portId: port.id,
        vesselType: nextVesselType,
        cargoDescription,
      });
      if (lastMatch && autoFilledFromRec?.id !== lastMatch.record.id) {
        applyDefaultsFromLastPda(lastMatch.record, {
          overrideVesselType: nextVesselType,
          overrideCargo: cargoDescription,
        });
        return;
      }
      if (!lastMatch) {
        setAutoFilledFromRec(null);
      }
    } else {
      setAutoFilledFromRec(null);
    }
    if (!manualOpsRateLocked) {
      const matched = resolveAutoMatchFor(
        effectiveTerminalId,
        cargoDescription,
        nextVesselType
      );
      if (matched) {
        setOpsRateMtHr(matched.opsRateMtHr);
        setManualPortStayHrs(null);
      }
    }
  };

  const handleAddCustomField = () => {
    if (!newFieldLabel.trim()) return;
    setCustomFields((prev) => [
      ...prev,
      {
        id: `cf-${Date.now()}`,
        label: newFieldLabel.trim().toUpperCase(),
        value: newFieldValue.trim() || '-',
        column: newFieldColumn,
        active: true,
      },
    ]);
    setNewFieldLabel('');
    setNewFieldValue('');
  };

  const openSectionAdder = (sec: PdaChargeSection) => {
    if (activeAdderSection === sec) {
      setActiveAdderSection(null);
      return;
    }
    setActiveAdderSection(sec);
    setQcSection(sec);
    setQcTerminalId(effectiveTerminalId);
    setAdderMode('create');
  };

  const handleAddQuickConcept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qcConcept.trim() || !onAddTariffConcept) return;
    const newId = `tar-${port.id}-${Date.now()}`;
    const cleanConcept = qcConcept.trim();
    const targetTermMeta =
      qcTerminalId !== 'ALL'
        ? terminalOptions.find((o) => o.id === qcTerminalId)
        : undefined;
    const initialSubItems: PdaSubItemDef[] | undefined =
      qcFormulaType === 'sub_items_breakdown'
        ? [
            {
              id: `sub-${Date.now()}`,
              label: cleanConcept,
              labelEn: cleanConcept,
              unitLabel: lang === 'es' ? 'Por servicio' : 'Per service',
              rate: Math.max(0, qcRate),
              calcMode: 'per_qty',
              defaultQty: 1,
            },
          ]
        : undefined;

    const item: TariffItem = {
      id: newId,
      portId: port.id,
      areaId: 'ALL',
      terminalId: targetTermMeta ? targetTermMeta.id : 'ALL',
      terminalName: targetTermMeta ? targetTermMeta.name : undefined,
      code: `${port.shortCode}-CUSTOM`,
      concept: cleanConcept,
      conceptEn: cleanConcept,
      provider: qcProvider.trim() || 'ISS / Proveedor',
      unit: 'flat',
      rate: Math.max(0, qcRate),
      currency: qcCurrency,
      effectiveFrom: new Date().toISOString().slice(0, 10),
      notes: 'Concepto agregado en calculadora PDA',
      notesEn: 'Custom PDA concept',
      verificationStatus: 'pending_validation',
      active: true,
      showZeroAmount: true,
      chargeSection: qcSection,
      formulaType: qcFormulaType,
      customFormula: qcFormulaType === 'custom_expression' ? qcCustomExpr.trim() : undefined,
      vatRate: Math.max(0, qcVatPct / 100),
      tugsCount,
      movements,
      applicableVesselTypes: qcVesselScope === 'ALL' ? 'ALL' : [qcVesselScope],
      applicablePurposes: 'ALL',
      subItems: initialSubItems,
    };
    onAddTariffConcept(item);
    setExpandedTariffIds((prev) => ({ ...prev, [newId]: true }));
    setQcConcept('');
    setActiveAdderSection(null);
  };

  const handleAddSubItemToTariff = (
    tariff: TariffItem,
    payload: {
      label: string;
      rate: number;
      calcMode: PdaSubItemCalcMode;
      qty: number;
    }
  ) => {
    if (!onUpdateTariffConcept || !payload.label.trim()) return;
    const cleanLabel = payload.label.trim();
    const cleanRate = Math.max(0, Number.isFinite(payload.rate) ? payload.rate : 0);
    const cleanQty = Math.max(0, Number.isFinite(payload.qty) ? payload.qty : 1);
    const newSub: PdaSubItemDef = {
      id: `sub-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      label: cleanLabel,
      labelEn: cleanLabel,
      unitLabel: getSubModeLabel(payload.calcMode, lang),
      rate: cleanRate,
      calcMode: payload.calcMode,
      defaultQty: cleanQty,
    };

    const existingSubs = tariff.subItems ?? [];
    let baseSubs: PdaSubItemDef[] = existingSubs;
    const initialQtyPatch: Record<string, number> = {
      ...(serviceSubQuantities[tariff.id] ?? {}),
      [newSub.id]: cleanQty,
    };

    if (existingSubs.length === 0) {
      const effectiveRate =
        tariffRateOverrides[tariff.id]?.rate !== undefined
          ? Math.max(0, tariffRateOverrides[tariff.id].rate!)
          : tariff.rate;
      const ft = tariff.formulaType ?? 'standard';
      if (ft === 'port_dues_hybrid') {
        const varId = `sub-base-var-${tariff.id}`;
        baseSubs = [
          {
            id: varId,
            label: `${tariff.concept} (Variable GRT)`,
            labelEn: `${tariff.conceptEn} (GRT Variable)`,
            unitLabel: 'GRT × factor',
            rate: effectiveRate,
            calcMode: 'grt_rate',
            defaultQty: 1,
          },
        ];
        initialQtyPatch[varId] = 1;
        if ((tariff.baseFixed ?? 0) > 0) {
          const fixId = `sub-base-fix-${tariff.id}`;
          baseSubs.push({
            id: fixId,
            label: `${tariff.concept} (Cuota fija)`,
            labelEn: `${tariff.conceptEn} (Fixed fee)`,
            unitLabel: lang === 'es' ? 'Cuota fija' : 'Fixed fee',
            rate: tariff.baseFixed ?? 0,
            calcMode: 'fixed',
            defaultQty: 1,
          });
          initialQtyPatch[fixId] = 1;
        }
      } else if (ft === 'dockage_loa_hours') {
        const baseId = `sub-base-dock-${tariff.id}`;
        baseSubs = [
          {
            id: baseId,
            label: tariff.concept,
            labelEn: tariff.conceptEn,
            unitLabel: 'LOA × hrs',
            rate: effectiveRate,
            calcMode: 'loa_hrs',
            defaultQty: 1,
          },
        ];
        initialQtyPatch[baseId] = 1;
      } else if (ft === 'pilotage_gt_movements') {
        const baseId = `sub-base-pilot-${tariff.id}`;
        baseSubs = [
          {
            id: baseId,
            label: tariff.concept,
            labelEn: tariff.conceptEn,
            unitLabel: 'GRT × mov',
            rate: effectiveRate,
            calcMode: 'grt_mov',
            defaultQty: movements,
          },
        ];
        initialQtyPatch[baseId] = movements;
      } else if (ft === 'towage_tugs') {
        const baseId = `sub-base-tow-${tariff.id}`;
        baseSubs = [
          {
            id: baseId,
            label: tariff.concept,
            labelEn: tariff.conceptEn,
            unitLabel: lang === 'es' ? 'Tarifa × hrs remolque' : 'Rate × tug hrs',
            rate: effectiveRate,
            calcMode: 'tug_hrs',
            defaultQty: tugsCount,
          },
        ];
        initialQtyPatch[baseId] = tugsCount;
      } else {
        const baseId = `sub-base-main-${tariff.id}`;
        const baseQty =
          ft === 'agency_extra_days'
            ? Math.max(0, Math.ceil(effectiveStayHours / 24) - (tariff.includedDays ?? 3))
            : 1;
        baseSubs = [
          {
            id: baseId,
            label: `${tariff.concept} (Base)`,
            labelEn: `${tariff.conceptEn} (Base)`,
            unitLabel:
              lang === 'es'
                ? UNIT_LABELS[tariff.unit]?.es ?? 'Por servicio'
                : UNIT_LABELS[tariff.unit]?.en ?? 'Per service',
            rate: effectiveRate,
            calcMode: 'per_qty',
            defaultQty: baseQty,
          },
        ];
        initialQtyPatch[baseId] = baseQty;
      }
    }

    onUpdateTariffConcept(tariff.id, {
      formulaType: 'sub_items_breakdown',
      showZeroAmount: true,
      subItems: [...baseSubs, newSub],
    });
    setServiceSubQuantities((prev) => ({
      ...prev,
      [tariff.id]: initialQtyPatch,
    }));
    setExpandedTariffIds((prev) => ({ ...prev, [tariff.id]: true }));
  };

  const handleEditSubItemInTariff = (
    tariff: TariffItem,
    subId: string,
    patch: { label?: string; calcMode?: PdaSubItemCalcMode; unitLabel?: string }
  ) => {
    if (!onUpdateTariffConcept || !tariff.subItems) return;
    onUpdateTariffConcept(tariff.id, {
      subItems: tariff.subItems.map((s) =>
        s.id === subId
          ? {
              ...s,
              ...(patch.label !== undefined
                ? { label: patch.label, labelEn: patch.label }
                : {}),
              ...(patch.calcMode !== undefined ? { calcMode: patch.calcMode } : {}),
              ...(patch.unitLabel !== undefined ? { unitLabel: patch.unitLabel } : {}),
            }
          : s
      ),
    });
  };

  const handleRemoveSubItemFromTariff = (tariff: TariffItem, subId: string) => {
    if (!onUpdateTariffConcept || !tariff.subItems) return;
    const remaining = tariff.subItems.filter((s) => s.id !== subId);
    onUpdateTariffConcept(tariff.id, {
      subItems: remaining,
    });
    setServiceSubQuantities((prev) => {
      const current = { ...(prev[tariff.id] ?? {}) };
      delete current[subId];
      return { ...prev, [tariff.id]: current };
    });
  };

  const pdaInput: PdaInput = useMemo(
    () => ({
      portId: port.id,
      areaId: effectiveAreaId,
      terminalId: selectedTerminalMeta ? selectedTerminalMeta.id : 'ALL',
      terminalName: selectedTerminalMeta?.name,
      parentTerminalId: selectedTerminalMeta?.parentTerminalId,
      parentTerminalName: selectedTerminalMeta?.parentTerminalName,
      principal,
      invoiceNumber,
      vesselName,
      vesselType,
      purpose,
      cargoDescription,
      dwt,
      gt,
      loaM,
      beamM,
      opsRateMtHr,
      portStayHours: effectiveStayHours,
      daysAlongside: derivedDaysAlongside,
      cargoTons,
      eta,
      tugsCount,
      tugHours,
      movements,
      usdToMxn,
      customFields,
      inactiveFieldKeys,
      excludedTariffIds,
      serviceSubQuantities,
      tariffSectionOverrides,
      tariffRateOverrides,
    }),
    [
      port.id,
      effectiveAreaId,
      selectedTerminalMeta,
      principal,
      invoiceNumber,
      vesselName,
      vesselType,
      purpose,
      cargoDescription,
      dwt,
      gt,
      loaM,
      beamM,
      opsRateMtHr,
      effectiveStayHours,
      derivedDaysAlongside,
      cargoTons,
      eta,
      tugsCount,
      tugHours,
      movements,
      usdToMxn,
      customFields,
      inactiveFieldKeys,
      excludedTariffIds,
      serviceSubQuantities,
      tariffSectionOverrides,
      tariffRateOverrides,
    ]
  );

  const pda = useMemo(() => calculatePda(pdaInput, tariffs), [pdaInput, tariffs]);

  const applicableTariffs = useMemo(
    () =>
      filterApplicableTariffs(tariffs, pdaInput, {
        ignoreExclusions: true,
        parentTerminalId: selectedTerminalMeta?.parentTerminalId,
        parentTerminalName: selectedTerminalMeta?.parentTerminalName,
      }),
    [tariffs, pdaInput, selectedTerminalMeta]
  );

  const previewLineMap = useMemo(() => {
    const forcedShowTariffs = applicableTariffs.map((t) => ({
      ...t,
      showZeroAmount: true,
    }));
    const previewResult = calculatePda(
      { ...pdaInput, excludedTariffIds: [] },
      forcedShowTariffs
    );
    return new Map<string, PdaLineItem>(
      previewResult.lineItems.map((l) => [l.tariffId, l])
    );
  }, [pdaInput, applicableTariffs]);

  const activeLineMap = useMemo(
    () => new Map<string, PdaLineItem>(pda.lineItems.map((l) => [l.tariffId, l])),
    [pda.lineItems]
  );

  const portTariffs = tariffs.filter((t) => t.portId === port.id);

  const vesselSpecificCount = useMemo(
    () =>
      applicableTariffs.filter(
        (t) =>
          t.active &&
          Array.isArray(t.applicableVesselTypes) &&
          t.applicableVesselTypes.includes(vesselType)
      ).length,
    [applicableTariffs, vesselType]
  );

  const terminalSpecificCount = useMemo(
    () =>
      applicableTariffs.filter(
        (t) => t.active && t.terminalId && t.terminalId !== 'ALL'
      ).length,
    [applicableTariffs]
  );

  const defaultPdaFilename = useMemo(() => {
    const vesselSlug = sanitizePdfFilename(vesselName || 'Vessel', 'Vessel').replace(/\.pdf$/i, '');
    const cargoSlug = sanitizePdfFilename(cargoDescription || 'CARGO', 'CARGO').replace(/\.pdf$/i, '');
    return `PDA-${port.shortCode}-${vesselSlug}-${purpose}-${cargoSlug}-${cargoTons}_TM`.replace(
      /_+/g,
      '_'
    );
  }, [vesselName, port.shortCode, purpose, cargoDescription, cargoTons]);

  const vesselTypeDropdownOptions = useMemo(() => {
    const set = new Set(catalog.vesselTypes);
    if (vesselType && !set.has(vesselType)) set.add(vesselType);
    return Array.from(set);
  }, [catalog.vesselTypes, vesselType]);

  const purposeDropdownOptions = useMemo(() => {
    const set = new Set(catalog.purposes);
    if (purpose && !set.has(purpose)) set.add(purpose);
    return Array.from(set);
  }, [catalog.purposes, purpose]);

  // Catalog Editing Helpers (Dropdowns & Rubros)
  const updateCatalog = (patch: Partial<PdaCatalogConfig>) => {
    if (!onUpdatePdaCatalogConfig) return;
    onUpdatePdaCatalogConfig({
      ...catalog,
      ...patch,
    });
  };

  const handleRenameVesselType = (index: number, nextVal: string) => {
    const prevVal = catalog.vesselTypes[index];
    const clean = nextVal;
    const nextList = catalog.vesselTypes.map((vt, idx) => (idx === index ? clean : vt));
    updateCatalog({ vesselTypes: nextList });
    if (vesselType === prevVal && clean.trim()) {
      setVesselType(clean.trim());
    }
  };

  const handleAddVesselType = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newVesselTypeInput.trim();
    if (!clean || catalog.vesselTypes.includes(clean)) return;
    updateCatalog({ vesselTypes: [...catalog.vesselTypes, clean] });
    setVesselType(clean);
    setNewVesselTypeInput('');
  };

  const handleRemoveVesselType = (index: number) => {
    if (catalog.vesselTypes.length <= 1) return;
    const removed = catalog.vesselTypes[index];
    const next = catalog.vesselTypes.filter((_, idx) => idx !== index);
    updateCatalog({ vesselTypes: next });
    if (vesselType === removed) setVesselType(next[0]);
  };

  const handleRenamePurpose = (index: number, nextVal: string) => {
    const prevVal = catalog.purposes[index];
    const nextList = catalog.purposes.map((p, idx) => (idx === index ? nextVal : p));
    updateCatalog({ purposes: nextList });
    if (purpose === prevVal && nextVal.trim()) {
      setPurpose(nextVal.trim());
    }
  };

  const handleAddPurpose = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newPurposeInput.trim().toUpperCase();
    if (!clean || catalog.purposes.includes(clean)) return;
    updateCatalog({ purposes: [...catalog.purposes, clean] });
    setPurpose(clean);
    setNewPurposeInput('');
  };

  const handleRemovePurpose = (index: number) => {
    if (catalog.purposes.length <= 1) return;
    const removed = catalog.purposes[index];
    const next = catalog.purposes.filter((_, idx) => idx !== index);
    updateCatalog({ purposes: next });
    if (purpose === removed) setPurpose(next[0]);
  };

  const handleUpdateRubroMeta = (
    key: PdaChargeSection,
    patch: Partial<PdaRubroMeta>
  ) => {
    updateCatalog({
      rubros: catalog.rubros.map((r) => (r.key === key ? { ...r, ...patch } : r)),
    });
  };

  // Build snapshot record from current form
  const buildCurrentHistoryRecord = (
    overrideFilename?: string,
    extra?: { driveFileUrl?: string; sheetSyncedAt?: string }
  ): PdaHistoryRecord => {
    const nowIso = new Date().toISOString();
    const existing = editingHistoryId
      ? pdaHistory.find((r) => r.id === editingHistoryId)
      : undefined;
    const finalName = overrideFilename
      ? sanitizePdfFilename(overrideFilename, defaultPdaFilename)
      : existing?.filename ?? sanitizePdfFilename(defaultPdaFilename, defaultPdaFilename);

    return {
      id: existing ? existing.id : `pda-rec-${Date.now()}`,
      monthKey: existing?.monthKey ?? nowIso.slice(0, 7),
      createdAt: existing?.createdAt ?? nowIso,
      updatedAt: nowIso,
      filename: finalName,
      portId: port.id,
      areaId: effectiveAreaId,
      vesselName: vesselName.trim() || 'TBN',
      vesselType,
      purpose,
      cargoDescription: cargoDescription.trim() || 'CARGO',
      cargoTons,
      portChargesUsd: pda.portChargesTotalUsd,
      crewChargesUsd: pda.crewChargesTotalUsd,
      husbandryChargesUsd: pda.husbandryChargesTotalUsd,
      agencyChargesUsd: pda.agencyChargesTotalUsd,
      totalUsd: pda.totalUsd,
      totalMxn: pda.totalMxn,
      driveFileUrl: extra?.driveFileUrl ?? existing?.driveFileUrl,
      sheetSyncedAt: extra?.sheetSyncedAt ?? existing?.sheetSyncedAt,
      lineItemsSnapshot: pda.lineItems.map((l) => ({
        ...l,
        subBreakdown: l.subBreakdown?.map((s) => ({ ...s })),
      })),
      input: {
        ...pdaInput,
        customFields: pdaInput.customFields?.map((f) => ({ ...f })),
        inactiveFieldKeys: [...(pdaInput.inactiveFieldKeys ?? [])],
        excludedTariffIds: [...(pdaInput.excludedTariffIds ?? [])],
        serviceSubQuantities: Object.fromEntries(
          Object.entries(serviceSubQuantities).map(([k, v]) => [k, { ...v }])
        ),
        tariffSectionOverrides: { ...tariffSectionOverrides },
        tariffRateOverrides: Object.fromEntries(
          Object.entries(tariffRateOverrides).map(([k, v]) => [
            k,
            { ...v, subRates: v.subRates ? { ...v.subRates } : undefined },
          ])
        ),
      },
    };
  };

  // Google Workspace Sign-In / Sign-Out handlers
  const handleWorkspaceSignIn = async () => {
    setWorkspaceAuthLoading(true);
    setPdaSheetFeedback(null);
    try {
      const { user } = await signInWithGoogleWorkspace();
      setWorkspaceUser(user);
      setWorkspaceConnected(true);
      setPdaSheetFeedback({
        type: 'success',
        message:
          lang === 'es'
            ? `Sesión iniciada como ${user.email || user.displayName}. Ya puedes crear la Hoja de PDAs, leer tu Tarifario privado y guardar PDFs en Drive.`
            : `Signed in as ${user.email || user.displayName}. Ready to sync Google Sheets & Drive.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setPdaSheetFeedback({
        type: 'error',
        message:
          lang === 'es'
            ? `No se pudo iniciar sesión con Google (${msg}).`
            : `Google sign-in failed (${msg}).`,
      });
    } finally {
      setWorkspaceAuthLoading(false);
    }
  };

  const handleWorkspaceSignOut = async () => {
    await signOutGoogleWorkspace();
    setWorkspaceUser(null);
    setWorkspaceConnected(false);
    setPdaSheetFeedback({
      type: 'info',
      message:
        lang === 'es'
          ? 'Sesión de Google cerrada.'
          : 'Signed out of Google Workspace.',
    });
  };

  // Helper to prompt explicit confirmation before any Google Sheets / Drive write
  const requestWorkspaceConfirmation = (req: WorkspaceConfirmRequest) => {
    setWorkspaceConfirm({
      ...req,
      onConfirm: async () => {
        setWorkspaceConfirmBusy(true);
        try {
          await req.onConfirm();
        } finally {
          setWorkspaceConfirmBusy(false);
          setWorkspaceConfirm(null);
        }
      },
    });
  };

  // Create a brand-new PDA Registry Google Sheet directly in the user's Google account
  const handleCreatePdaRegistrySheet = async () => {
    const token = await getGoogleWorkspaceAccessToken();
    if (!token) {
      setPdaSheetFeedback({
        type: 'info',
        message:
          lang === 'es'
            ? 'Inicia sesión con Google primero para crear automáticamente la Hoja de Registro de PDAs en tu cuenta.'
            : 'Sign in with Google first to create the PDA Registry Google Sheet.',
      });
      return;
    }

    const folderUrl = (pdaDriveUrlInput || pdaDriveFolderUrl || '').trim();
    requestWorkspaceConfirmation({
      title:
        lang === 'es'
          ? 'Crear Hoja de Registro de PDAs en Google Sheets'
          : 'Create PDA Registry Google Sheet',
      description:
        lang === 'es'
          ? 'Se creará una hoja de cálculo nueva en tu cuenta de Google Sheets con todas las columnas por tipo de barco, producto, terminal y tarifas, lista para guardar y precargar tus PDAs automáticamente.'
          : 'A new spreadsheet will be created in your Google account with columns for vessel type, product, terminal, and costs.',
      details: [
        lang === 'es'
          ? 'Nombre del archivo: ISS Port Intelligence — Registro de PDAs'
          : 'Spreadsheet title: ISS Port Intelligence — Registro de PDAs',
        lang === 'es'
          ? 'Pestaña principal: PDAs_Registro (31 columnas estructuradas)'
          : 'Main tab: PDAs_Registro (31 structured columns)',
        folderUrl
          ? lang === 'es'
            ? `Carpeta Drive destino: ${folderUrl}`
            : `Target Drive folder: ${folderUrl}`
          : lang === 'es'
          ? 'Ubicación: Mi unidad de Google Drive'
          : 'Location: Google Drive root',
        lang === 'es'
          ? `Registros locales a exportar inicialmente: ${pdaHistory.length} PDA(s)`
          : `Initial local records to export: ${pdaHistory.length} PDA(s)`,
      ],
      confirmLabel:
        lang === 'es' ? 'Confirmar y crear hoja' : 'Confirm & create sheet',
      onConfirm: async () => {
        setCreatingPdaSheet(true);
        setPdaSheetFeedback(null);
        try {
          const freshToken = await getGoogleWorkspaceAccessToken();
          if (!freshToken) throw new Error('Sesión de Google no activa.');
          const created = await createPdaRegistrySpreadsheet({
            accessToken: freshToken,
            driveFolderUrlOrId: folderUrl || undefined,
            initialRecords: pdaHistory,
          });
          const nowIso = new Date().toISOString();
          setPdaSheetUrlInput(created.spreadsheetUrl);
          onUpdatePdaHistorySheetSync?.({
            sheetUrl: created.spreadsheetUrl,
            lastSyncedAt: nowIso,
            lastRowCount: pdaHistory.length,
            autoSyncOnSave: true,
          });
          setPdaSheetFeedback({
            type: 'success',
            message:
              lang === 'es'
                ? `Hoja "${created.title}" creada y conectada${
                    created.movedToFolder ? ' dentro de tu carpeta de Drive' : ''
                  }. Todas tus próximas PDAs se registrarán automáticamente ahí.`
                : `Spreadsheet "${created.title}" created and connected.`,
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          setPdaSheetFeedback({
            type: 'error',
            message:
              lang === 'es'
                ? `No se pudo crear la hoja en Google Sheets (${msg}).`
                : `Failed to create Google Sheet (${msg}).`,
          });
        } finally {
          setCreatingPdaSheet(false);
        }
      },
    });
  };

  // Save current PDA into History + Google Sheets API v4 (with confirmation) or Apps Script
  const handleSaveToHistoryAndSheet = async () => {
    const wasEditing = Boolean(editingHistoryId);
    const rec = buildCurrentHistoryRecord();
    if (onSavePdaHistoryRecord) {
      onSavePdaHistoryRecord(rec);
    }
    setEditingHistoryId(null);
    setAutoFilledFromRec(null);
    setLoadedHistoryBanner(null);

    const targetUrl = (pdaSheetUrlInput || pdaHistorySheetSync?.sheetUrl || '').trim();
    const token = await getGoogleWorkspaceAccessToken();
    const isGoogleSheet = Boolean(extractSpreadsheetRef(targetUrl));

    if (token && isGoogleSheet) {
      const isUpdate = wasEditing;
      requestWorkspaceConfirmation({
        title: isUpdate
          ? lang === 'es'
            ? 'Actualizar PDA en Google Sheets'
            : 'Update PDA row in Google Sheets'
          : lang === 'es'
          ? 'Registrar nueva PDA en Google Sheets'
          : 'Register new PDA in Google Sheets',
        description: isUpdate
          ? lang === 'es'
            ? 'Se actualizará la fila existente de esta PDA en tu Hoja de Registro de Google Sheets con los nuevos montos y parámetros.'
            : 'This will update the existing row for this PDA in your Google Sheet.'
          : lang === 'es'
          ? 'Se agregará una nueva fila en tu Hoja de Registro de Google Sheets para precargar futuras escalas de este tipo de barco y producto.'
          : 'A new row will be appended to your PDA Registry Google Sheet.',
        details: [
          `${lang === 'es' ? 'Buque / Tipo' : 'Vessel / Type'}: ${rec.vesselName} (${rec.vesselType})`,
          `${lang === 'es' ? 'Producto / Cantidad' : 'Product / Qty'}: ${rec.cargoDescription} · ${rec.cargoTons.toLocaleString('en-US')} MT`,
          `${lang === 'es' ? 'Total estimado' : 'Total estimate'}: $${rec.totalUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD`,
        ],
        confirmLabel: isUpdate
          ? lang === 'es'
            ? 'Confirmar actualización'
            : 'Confirm update'
          : lang === 'es'
          ? 'Confirmar guardado en Sheet'
          : 'Confirm save to Sheet',
        onConfirm: async () => {
          setPdaPushLoading(true);
          setPdaSheetFeedback(null);
          try {
            const freshToken = await getGoogleWorkspaceAccessToken();
            if (!freshToken) throw new Error('Sesión de Google no activa.');
            const res = await upsertPdaRowInGoogleSheet({
              sheetUrlOrId: targetUrl,
              record: rec,
              accessToken: freshToken,
            });
            const nowIso = new Date().toISOString();
            onSavePdaHistoryRecord?.({
              ...rec,
              sheetSyncedAt: nowIso,
            });
            onUpdatePdaHistorySheetSync?.({
              sheetUrl: targetUrl,
              lastSyncedAt: nowIso,
              lastRowCount: pdaHistory.length + (editingHistoryId ? 0 : 1),
              autoSyncOnSave: true,
            });
            setPdaSheetFeedback({
              type: 'success',
              message:
                lang === 'es'
                  ? `PDA "${rec.filename}" ${
                      res.action === 'updated' ? 'actualizada' : 'registrada'
                    } en Google Sheets (pestaña ${res.tabTitle}, fila ${res.rowNumber}).`
                  : `PDA "${rec.filename}" ${res.action} in Google Sheets (${res.tabTitle}, row ${res.rowNumber}).`,
            });
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            setPdaSheetFeedback({
              type: 'error',
              message:
                lang === 'es'
                  ? `Guardada en historial local; no se pudo escribir en Google Sheets (${msg}).`
                  : `Saved locally; Google Sheets write failed (${msg}).`,
            });
          } finally {
            setPdaPushLoading(false);
          }
        },
      });
      return;
    }

    if (targetUrl && normalizeTariffSheetUrl(targetUrl)?.mode === 'apps_script') {
      setPdaPushLoading(true);
      setPdaSheetFeedback(null);
      try {
        const res = await pushPdaRecordToAppsScript({
          sheetOrScriptUrl: targetUrl,
          record: rec,
          driveFolderUrl: pdaDriveUrlInput || pdaDriveFolderUrl,
        });
        const nowIso = new Date().toISOString();
        const updated: PdaHistoryRecord = {
          ...rec,
          sheetSyncedAt: nowIso,
          driveFileUrl: res.driveFileUrl ?? rec.driveFileUrl,
        };
        onSavePdaHistoryRecord?.(updated);
        onUpdatePdaHistorySheetSync?.({
          sheetUrl: targetUrl,
          lastSyncedAt: nowIso,
          lastRowCount: pdaHistory.length,
          autoSyncOnSave: true,
        });
        setPdaSheetFeedback({
          type: 'success',
          message:
            lang === 'es'
              ? `PDA "${rec.filename}" guardada y sincronizada en Google Sheet.`
              : `PDA "${rec.filename}" saved and synced to Google Sheet.`,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setPdaSheetFeedback({
          type: 'error',
          message:
            lang === 'es'
              ? `Guardada en el historial local; no se pudo enviar al Apps Script (${msg}).`
              : `Saved locally; Apps Script sync failed (${msg}).`,
        });
      } finally {
        setPdaPushLoading(false);
      }
    } else {
      setPdaSheetFeedback({
        type: 'info',
        message:
          lang === 'es'
            ? `PDA "${rec.filename}" guardada en el historial local. Inicia sesión con Google arriba y pulsa "Crear Hoja de Registro de PDAs" (o pega la URL de tu Sheet) para sincronizarla directo en Google Sheets.`
            : `PDA "${rec.filename}" saved to local history. Sign in with Google above and create/connect your PDA Sheet to sync directly.`,
      });
    }
  };

  // Sync PDA History IN from Google Sheet (Google Sheets API v4 when signed in, or public CSV/Apps Script fallback)
  const handleSyncPdaHistoryFromSheet = async () => {
    const targetUrl = pdaSheetUrlInput.trim();
    if (!targetUrl) {
      setPdaSheetFeedback({
        type: 'error',
        message:
          lang === 'es'
            ? 'Ingresa la URL de tu Hoja de Registro de PDAs o créala con el botón "Crear Hoja de PDAs".'
            : 'Enter your PDA Registry Google Sheet URL or create one.',
      });
      return;
    }

    setPdaSyncLoading(true);
    setPdaSheetFeedback(null);
    try {
      const token = await getGoogleWorkspaceAccessToken();
      let records: PdaHistoryRecord[] = [];
      let skippedRows = 0;

      if (token && extractSpreadsheetRef(targetUrl)) {
        const res = await fetchPdaHistoryFromGoogleSheet({
          sheetUrlOrId: targetUrl,
          accessToken: token,
        });
        records = res.records;
        skippedRows = res.skippedRows;
      } else {
        const normalized = normalizeTariffSheetUrl(targetUrl);
        if (!normalized) {
          throw new Error('URL de Google Sheet inválida.');
        }
        const response = await fetch(normalized.fetchUrl);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const rawText = await response.text();
        const parsed = parsePdaHistoryFromCsvOrJson(rawText);
        records = parsed.records;
        skippedRows = parsed.skippedRows;
      }

      const nowIso = new Date().toISOString();
      onMergePdaHistoryRecords?.(records, {
        sheetUrl: targetUrl,
        lastSyncedAt: nowIso,
        lastRowCount: records.length,
        autoSyncOnSave: true,
      });
      setPdaSheetFeedback({
        type: 'success',
        message:
          lang === 'es'
            ? `Cargadas ${records.length} PDA(s) desde Google Sheets${
                skippedRows > 0 ? ` (${skippedRows} omitidas)` : ''
              }. Ya están disponibles en el historial y para precarga automática por tipo de barco y producto.`
            : `Loaded ${records.length} PDA(s) from Google Sheets.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setPdaSheetFeedback({
        type: 'error',
        message:
          lang === 'es'
            ? `No se pudo leer el Google Sheet (${msg}). Inicia sesión con Google arriba si la hoja es privada, o usa "Pegar filas de Sheet".`
            : `Failed to fetch Google Sheet (${msg}). Sign in with Google above for private sheets.`,
      });
    } finally {
      setPdaSyncLoading(false);
    }
  };

  const handleImportPastedPdaHistory = () => {
    if (!pdaPasteText.trim()) return;
    setPdaSheetFeedback(null);
    try {
      const { records, skippedRows } = parsePdaHistoryFromCsvOrJson(pdaPasteText);
      const nowIso = new Date().toISOString();
      onMergePdaHistoryRecords?.(records, {
        sheetUrl: pdaSheetUrlInput.trim(),
        lastSyncedAt: nowIso,
        lastRowCount: records.length,
        autoSyncOnSave: true,
      });
      setPdaPasteText('');
      setShowPdaPasteBox(false);
      setPdaSheetFeedback({
        type: 'success',
        message:
          lang === 'es'
            ? `Importadas ${records.length} PDA(s) al historial${
                skippedRows > 0 ? ` (${skippedRows} omitidas)` : ''
              }.`
            : `Imported ${records.length} PDA(s) to history.`,
      });
    } catch (err) {
      setPdaSheetFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handleDownloadHistoryCsv = () => {
    const csv = buildPdaHistoryCsv(pdaHistory);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ISS-PDA-Historial-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopySheetHeaders = async () => {
    try {
      await navigator.clipboard.writeText(PDA_HISTORY_SHEET_HEADERS.join('\t'));
      setPdaSheetFeedback({
        type: 'success',
        message:
          lang === 'es'
            ? 'Encabezados copiados al portapapeles. Pégalos en la fila 1 (A1) de tu Google Sheet.'
            : 'Headers copied! Paste them into Row 1 (A1) of your Google Sheet.',
      });
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCopyHistoryRowTsv = async (rec: PdaHistoryRecord) => {
    try {
      await navigator.clipboard.writeText(buildPdaTsvRow(rec, false));
      setCopiedRowId(rec.id);
      setTimeout(() => setCopiedRowId((prev) => (prev === rec.id ? null : prev)), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSyncRemoteSheet = async () => {
    const normalized = normalizeTariffSheetUrl(sheetUrlInput);
    const sheetRef = extractSpreadsheetRef(sheetUrlInput);
    if (!normalized && !sheetRef) {
      setSyncFeedback({
        type: 'error',
        message:
          lang === 'es'
            ? 'Ingresa una URL válida de Google Sheets, ID de hoja o Web App (/exec).'
            : 'Enter a valid Google Sheets URL, Spreadsheet ID, or Apps Script /exec endpoint.',
      });
      return;
    }

    setSyncLoading(true);
    setSyncFeedback(null);
    try {
      let rawText = '';
      let usedWorkspaceApi = false;
      const token = await getGoogleWorkspaceAccessToken();
      if (token && sheetRef) {
        try {
          const fetched = await fetchGoogleSheetAsTsvWithAuth({
            sheetUrlOrId: sheetUrlInput,
            accessToken: token,
          });
          rawText = fetched.tsv;
          usedWorkspaceApi = true;
        } catch (authErr) {
          if (!normalized) throw authErr;
        }
      }
      if (!usedWorkspaceApi && normalized) {
        const response = await fetch(normalized.fetchUrl);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        rawText = await response.text();
      }
      const { items, skippedRows } = parseTariffRowsFromCsvOrJson(
        rawText,
        port.id,
        allPorts ?? [port],
        terminals
      );
      if (items.length === 0) {
        throw new Error(
          lang === 'es'
            ? 'La hoja respondió pero no se encontraron tarifas válidas (revisa columnas: concept, rate, unit, currency).'
            : 'Sheet responded but no valid tariff rows were found.'
        );
      }
      const nowIso = new Date().toISOString();
      onSyncTariffsFromSheet({
        items,
        formats: [],
        replacePortTariffs,
        config: {
          sheetUrl: sheetUrlInput.trim(),
          lastSyncedAt: nowIso,
          lastRowCount: items.length,
          mode: normalized?.mode ?? 'google_sheet',
        },
      });
      setSyncFeedback({
        type: 'success',
        message:
          lang === 'es'
            ? `Sincronizadas ${items.length} tarifas desde tu Tarifario en Google Sheets${
                usedWorkspaceApi ? ' (conexión directa Google)' : ''
              }${skippedRows > 0 ? ` (${skippedRows} filas omitidas)` : ''}.`
            : `Synced ${items.length} tariffs from your Google Sheets Tariff Catalog${
                usedWorkspaceApi ? ' (direct Google API)' : ''
              }${skippedRows > 0 ? ` (${skippedRows} rows skipped)` : ''}.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setSyncFeedback({
        type: 'error',
        message:
          lang === 'es'
            ? `No se pudo leer automáticamente (${msg}). Inicia sesión con Google arriba para hojas privadas, verifica acceso "Lector" o usa "Pegar CSV / TSV" abajo.`
            : `Auto-fetch failed (${msg}). Sign in with Google above for private sheets, verify link viewer access, or use "Paste CSV / TSV" below.`,
      });
    } finally {
      setSyncLoading(false);
    }
  };

  const handleImportPastedTable = () => {
    if (!pasteCsvText.trim()) return;
    setSyncFeedback(null);
    try {
      const { items, skippedRows } = parseTariffRowsFromCsvOrJson(
        pasteCsvText,
        port.id,
        allPorts ?? [port],
        terminals
      );
      if (items.length === 0) {
        setSyncFeedback({
          type: 'error',
          message:
            lang === 'es'
              ? 'No se detectaron filas válidas. Incluye encabezados como: code, concept, provider, terminal, unit, rate, currency, formulaType, chargeSection, vatRate, vesselTypes.'
              : 'No valid tariff rows detected. Include headers like code, concept, provider, terminal, unit, rate, currency, formulaType.',
        });
        return;
      }
      const nowIso = new Date().toISOString();
      onSyncTariffsFromSheet({
        items,
        formats: [],
        replacePortTariffs,
        config: {
          sheetUrl: sheetUrlInput.trim() || tariffSheetSync?.sheetUrl || 'clipboard-import',
          lastSyncedAt: nowIso,
          lastRowCount: items.length,
          mode: 'manual_csv',
        },
      });
      setPasteCsvText('');
      setShowPasteFallback(false);
      setSyncFeedback({
        type: 'success',
        message:
          lang === 'es'
            ? `Importadas ${items.length} tarifas desde portapapeles${
                skippedRows > 0 ? ` (${skippedRows} omitidas)` : ''
              }.`
            : `Imported ${items.length} tariffs from clipboard.`,
      });
    } catch (err) {
      setSyncFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handleSyncRateSheet = async () => {
    const normalized = normalizeTariffSheetUrl(rateSheetUrlInput);
    const sheetRef = extractSpreadsheetRef(rateSheetUrlInput);
    if (!normalized && !sheetRef) {
      setRateSyncFeedback({
        type: 'error',
        message:
          lang === 'es'
            ? 'Ingresa una URL válida de Google Sheets o Apps Script (/exec) para tu tabla de Rates Ops.'
            : 'Enter a valid Google Sheets or Apps Script /exec URL for your Ops Rates sheet.',
      });
      return;
    }

    setRateSyncLoading(true);
    setRateSyncFeedback(null);
    try {
      let rawText = '';
      let usedWorkspaceApi = false;
      const token = await getGoogleWorkspaceAccessToken();
      if (token && sheetRef) {
        try {
          const fetched = await fetchGoogleSheetAsTsvWithAuth({
            sheetUrlOrId: rateSheetUrlInput,
            accessToken: token,
          });
          rawText = fetched.tsv;
          usedWorkspaceApi = true;
        } catch (authErr) {
          if (!normalized) throw authErr;
        }
      }
      if (!usedWorkspaceApi && normalized) {
        const response = await fetch(normalized.fetchUrl);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        rawText = await response.text();
      }
      const { rules, skippedRows } = parseOpsRateRulesFromCsvOrJson(
        rawText,
        port.id,
        allPorts ?? [port],
        terminals
      );
      const nowIso = new Date().toISOString();
      onSyncOpsRatesFromSheet?.({
        rules,
        replacePortRules: replacePortRateRules,
        config: {
          sheetUrl: rateSheetUrlInput.trim(),
          lastSyncedAt: nowIso,
          lastRowCount: rules.length,
          sourceMode:
            normalized?.mode === 'apps_script' ? 'apps_script' : 'google_sheet_csv',
        },
      });
      const immediateMatch = resolveAutoOpsRate({
        portId: port.id,
        terminalId: selectedTerminalMeta?.id ?? 'ALL',
        terminalName: selectedTerminalMeta?.name,
        parentTerminalId: selectedTerminalMeta?.parentTerminalId,
        parentTerminalName: selectedTerminalMeta?.parentTerminalName,
        product: cargoDescription,
        vesselType,
        rateRules: replacePortRateRules ? rules : [...rules, ...opsRateRules],
        portTerminals,
      });
      if (immediateMatch && !manualOpsRateLocked) {
        setOpsRateMtHr(immediateMatch.opsRateMtHr);
        setManualPortStayHrs(null);
      }
      setRateSyncFeedback({
        type: 'success',
        message:
          lang === 'es'
            ? `Sincronizados ${rules.length} rates operativos desde Google Sheet${
                usedWorkspaceApi ? ' (conexión directa Google)' : ''
              }${skippedRows > 0 ? ` (${skippedRows} filas omitidas)` : ''}.`
            : `Synced ${rules.length} ops rate rules from Google Sheet${
                usedWorkspaceApi ? ' (direct Google API)' : ''
              }${skippedRows > 0 ? ` (${skippedRows} skipped)` : ''}.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setRateSyncFeedback({
        type: 'error',
        message:
          lang === 'es'
            ? `No se pudo leer el Sheet de Rates (${msg}). Inicia sesión con Google arriba o verifica acceso "Lector".`
            : `Failed to fetch Rates Sheet (${msg}). Sign in with Google above or verify Viewer access.`,
      });
    } finally {
      setRateSyncLoading(false);
    }
  };

  const handleImportPastedRateRules = () => {
    if (!ratePasteText.trim()) return;
    setRateSyncFeedback(null);
    try {
      const { rules, skippedRows } = parseOpsRateRulesFromCsvOrJson(
        ratePasteText,
        port.id,
        allPorts ?? [port],
        terminals
      );
      const nowIso = new Date().toISOString();
      onSyncOpsRatesFromSheet?.({
        rules,
        replacePortRules: replacePortRateRules,
        config: {
          sheetUrl: rateSheetUrlInput.trim() || rateSheetSync?.sheetUrl || 'csv_paste',
          lastSyncedAt: nowIso,
          lastRowCount: rules.length,
          sourceMode: 'csv_paste',
        },
      });
      setRatePasteText('');
      setShowRatePasteBox(false);
      setRateSyncFeedback({
        type: 'success',
        message:
          lang === 'es'
            ? `Importados ${rules.length} rates operativos${
                skippedRows > 0 ? ` (${skippedRows} omitidos)` : ''
              }.`
            : `Imported ${rules.length} ops rate rules.`,
      });
    } catch (err) {
      setRateSyncFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handleCopyRateHeaders = async () => {
    try {
      await navigator.clipboard.writeText(buildDefaultOpsRateCsvTemplate());
      setRateSyncFeedback({
        type: 'success',
        message:
          lang === 'es'
            ? 'Plantilla de Rates Ops (incluye encabezados y ejemplo Multiver · Maíz) copiada al portapapeles.'
            : 'Ops Rates Sheet template copied to clipboard.',
      });
    } catch {
      // ignore
    }
  };

  const handleAddInlineRateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleProduct.trim() || !onAddOpsRateRule || newRuleRate <= 0) return;
    const termOpt =
      newRuleTerminalId !== 'ALL'
        ? terminalOptions.find((o) => o.id === newRuleTerminalId)
        : undefined;
    onAddOpsRateRule({
      id: `opsrate-${port.id}-${Date.now()}`,
      portId: port.id,
      terminalId: termOpt ? termOpt.id : 'ALL',
      terminalName: termOpt ? termOpt.name : undefined,
      product: newRuleProduct.trim(),
      vesselType: newRuleVesselType || 'ALL',
      opsRateMtHr: newRuleRate,
      unit: 'MT/hr',
      notes: newRuleNotes.trim() || undefined,
      active: true,
    });
    setNewRuleProduct('');
    setNewRuleNotes('');
  };

  const historyGroups = useMemo(
    () => groupPdaHistoryByMonth(pdaHistory),
    [pdaHistory]
  );

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return pdaHistory
      .filter((r) => historyPortFilter === 'ALL' || r.portId === port.id)
      .filter((r) => historyMonthFilter === 'ALL' || r.monthKey === historyMonthFilter)
      .filter((r) => {
        if (!q) return true;
        return (
          r.filename.toLowerCase().includes(q) ||
          r.vesselName.toLowerCase().includes(q) ||
          r.cargoDescription.toLowerCase().includes(q) ||
          r.purpose.toLowerCase().includes(q) ||
          (r.input.principal ?? '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt)
      );
  }, [pdaHistory, historyPortFilter, port.id, historyMonthFilter, historySearch]);

  const handleLoadHistoryRecord = (rec: PdaHistoryRecord) => {
    if (rec.portId !== port.id && onSelectPort) {
      onSelectPort(rec.portId);
    }
    const inp = rec.input;
    if (inp.areaId) setSelectedAreaId(inp.areaId);
    setSelectedTerminalId(inp.terminalId || 'ALL');
    setPrincipal(inp.principal ?? 'TO BE ADVISED');
    setInvoiceNumber(inp.invoiceNumber ?? 'PDA-COA-2026-001');
    setVesselName(inp.vesselName);
    setVesselType(inp.vesselType ?? 'Tanker / Chemical');
    setPurpose(inp.purpose ?? 'DISCHARGE');
    setCargoDescription(inp.cargoDescription ?? '');
    setCargoTons(inp.cargoTons);
    setOpsRateMtHr(inp.opsRateMtHr ?? 150);
    setManualOpsRateLocked(Boolean(inp.opsRateMtHr));
    setDwt(inp.dwt ?? 32292);
    setGt(inp.gt);
    setLoaM(inp.loaM);
    setBeamM(inp.beamM ?? 27);
    setManualPortStayHrs(inp.portStayHours ?? null);
    setEta(inp.eta ?? 'TBAD');
    setTugsCount(inp.tugsCount ?? 2);
    setTugHours(inp.tugHours);
    setMovements(inp.movements ?? 2);
    setUsdToMxn(inp.usdToMxn);
    setInactiveFieldKeys(inp.inactiveFieldKeys ? [...inp.inactiveFieldKeys] : []);
    setExcludedTariffIds(inp.excludedTariffIds ? [...inp.excludedTariffIds] : []);
    setCustomFields(inp.customFields ? inp.customFields.map((f) => ({ ...f })) : []);
    const loadedSubQtys = inp.serviceSubQuantities
      ? Object.fromEntries(
          Object.entries(inp.serviceSubQuantities).map(([k, v]) => [k, { ...v }])
        )
      : {};
    setServiceSubQuantities(loadedSubQtys);
    setTariffSectionOverrides(
      inp.tariffSectionOverrides ? { ...inp.tariffSectionOverrides } : {}
    );
    const loadedRateOverrides = inp.tariffRateOverrides
      ? Object.fromEntries(
          Object.entries(inp.tariffRateOverrides).map(([k, v]) => [
            k,
            { ...v, subRates: v.subRates ? { ...v.subRates } : undefined },
          ])
        )
      : {};
    setTariffRateOverrides(loadedRateOverrides);

    // Automatically expand concepts that have saved sub-quantities or overrides so the user sees them immediately
    const autoExpand: Record<string, boolean> = {};
    Object.keys(loadedSubQtys).forEach((id) => {
      autoExpand[id] = true;
    });
    Object.keys(loadedRateOverrides).forEach((id) => {
      autoExpand[id] = true;
    });
    setExpandedTariffIds(autoExpand);

    setEditingHistoryId(rec.id);
    setPrefilledPdfName(rec.filename.replace(/\.pdf$/i, ''));
    setLoadedHistoryBanner(
      lang === 'es'
        ? `Abierta para modificar: ${rec.filename} (${rec.vesselName})`
        : `Reopened for editing: ${rec.filename} (${rec.vesselName})`
    );
    setViewingHistoryRecord(null);

    if (typeof document !== 'undefined') {
      document.getElementById('pda-calculator-workspace')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  const handleConfirmPdaPdf = async (customFilename: string) => {
    const { filename: savedFilename, pdfBase64 } = exportPdaToPdfWithArtifact({
      filename: customFilename,
      port,
      area: activeArea,
      input: pdaInput,
      pdaResult: pda,
      lang,
      sheetSourceUrl:
        (sheetUrlInput || tariffSheetSync?.sheetUrl || '').trim() || undefined,
      officeProfile: pdaOfficeProfile,
      rubroTitles: rubroTitlesMap,
    });

    const rec = buildCurrentHistoryRecord(savedFilename);
    if (onSavePdaHistoryRecord) {
      onSavePdaHistoryRecord(rec);
    }
    setEditingHistoryId(rec.id);
    setAutoFilledFromRec(null);
    setLoadedHistoryBanner(
      lang === 'es'
        ? `Guardada y activa: ${rec.filename} (${rec.vesselName})`
        : `Saved & active: ${rec.filename} (${rec.vesselName})`
    );
    setPrefilledPdfName(null);
    setPdfPromptOpen(false);

    const targetUrl = (pdaSheetUrlInput || pdaHistorySheetSync?.sheetUrl || '').trim();
    const targetDriveFolder = (pdaDriveUrlInput || pdaDriveFolderUrl || '').trim();
    const token = await getGoogleWorkspaceAccessToken();

    // Direct Google Drive PDF upload + Google Sheet row upsert when signed in with Google
    if (token) {
      setPdaPushLoading(true);
      setPdaSheetFeedback(null);
      try {
        let driveFileUrl = rec.driveFileUrl;
        let driveUploaded = false;

        if (pdfBase64) {
          const uploadRes = await uploadPdaPdfToDriveFolder({
            accessToken: token,
            filename: savedFilename,
            pdfBase64,
            folderUrlOrId: targetDriveFolder || undefined,
          });
          driveFileUrl = uploadRes.webViewLink;
          driveUploaded = true;
        }

        const enrichedRec: PdaHistoryRecord = {
          ...rec,
          driveFileUrl,
        };

        let sheetSynced = false;
        let sheetNote = '';
        if (targetUrl && extractSpreadsheetRef(targetUrl)) {
          const sheetRes = await upsertPdaRowInGoogleSheet({
            sheetUrlOrId: targetUrl,
            record: enrichedRec,
            accessToken: token,
          });
          sheetSynced = true;
          sheetNote = ` (${sheetRes.tabTitle}, fila ${sheetRes.rowNumber})`;
        }

        const nowIso = new Date().toISOString();
        onSavePdaHistoryRecord?.({
          ...enrichedRec,
          sheetSyncedAt: sheetSynced ? nowIso : enrichedRec.sheetSyncedAt,
        });
        if (sheetSynced) {
          onUpdatePdaHistorySheetSync?.({
            sheetUrl: targetUrl,
            lastSyncedAt: nowIso,
            lastRowCount: pdaHistory.length + (editingHistoryId ? 0 : 1),
            autoSyncOnSave: true,
          });
        }

        setPdaSheetFeedback({
          type: 'success',
          message:
            driveUploaded && sheetSynced
              ? lang === 'es'
                ? `PDF "${savedFilename}" guardado en tu carpeta de Google Drive y PDA registrada en Google Sheets${sheetNote}.`
                : `PDF "${savedFilename}" uploaded to Google Drive and logged in Google Sheets${sheetNote}.`
              : driveUploaded
              ? lang === 'es'
                ? `PDF "${savedFilename}" guardado en tu carpeta de Google Drive. Crea o conecta tu Hoja de Registro de PDAs para sincronizar también la fila.`
                : `PDF "${savedFilename}" uploaded to Google Drive. Connect or create your PDA Registry Sheet to log rows too.`
              : lang === 'es'
              ? `PDF descargado y PDA registrada en Google Sheets${sheetNote}.`
              : `PDF downloaded and PDA logged in Google Sheets${sheetNote}.`,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setPdaSheetFeedback({
          type: 'error',
          message:
            lang === 'es'
              ? `PDF descargado localmente y guardado en historial; error al subir a Google Drive/Sheets (${msg}).`
              : `PDF downloaded locally & saved in history; Drive/Sheets upload failed (${msg}).`,
        });
      } finally {
        setPdaPushLoading(false);
      }
      return;
    }

    // Fallback: Apps Script /exec if user uses Apps Script instead of Google Sign-In
    if (targetUrl && normalizeTariffSheetUrl(targetUrl)?.mode === 'apps_script') {
      setPdaPushLoading(true);
      setPdaSheetFeedback(null);
      try {
        const res = await pushPdaRecordToAppsScript({
          sheetOrScriptUrl: targetUrl,
          record: rec,
          driveFolderUrl: targetDriveFolder,
          pdfBase64,
        });
        const nowIso = new Date().toISOString();
        onSavePdaHistoryRecord?.({
          ...rec,
          sheetSyncedAt: nowIso,
          driveFileUrl: res.driveFileUrl ?? rec.driveFileUrl,
        });
        onUpdatePdaHistorySheetSync?.({
          sheetUrl: targetUrl,
          lastSyncedAt: nowIso,
          lastRowCount: pdaHistory.length + (editingHistoryId ? 0 : 1),
          autoSyncOnSave: true,
        });
        setPdaSheetFeedback({
          type: 'success',
          message: res.driveFileUrl
            ? lang === 'es'
              ? `PDF "${savedFilename}" guardado en tu carpeta Drive y fila actualizada en Google Sheets.`
              : `PDF "${savedFilename}" uploaded to Drive folder and row updated in Google Sheets.`
            : lang === 'es'
            ? `PDF descargado y PDA guardada en Google Sheets.`
            : `PDF downloaded and PDA saved in Google Sheets.`,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setPdaSheetFeedback({
          type: 'error',
          message:
            lang === 'es'
              ? `PDF descargado localmente y guardado en historial; falló envío automático a Drive/Sheet (${msg}).`
              : `PDF downloaded locally & saved in history; Drive/Sheet upload failed (${msg}).`,
        });
      } finally {
        setPdaPushLoading(false);
      }
    }
  };

  const sectionSubtotalMap: Record<PdaChargeSection, number> = {
    port: pda.portChargesTotalUsd,
    crew: pda.crewChargesTotalUsd,
    husbandry: pda.husbandryChargesTotalUsd,
    agency: pda.agencyChargesTotalUsd,
  };

  const appsScriptCode = useMemo(
    () => generatePdaAppsScriptCode(pdaDriveUrlInput || pdaDriveFolderUrl),
    [pdaDriveUrlInput, pdaDriveFolderUrl]
  );

  return (
    <section id="tariffs-pda" className="bg-[#f5f5f7] py-20 lg:py-24 border-b border-[#e5e5ea]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#0066cc] mb-2">
              {lang === 'es'
                ? '09. Proforma PDA por Rubros, Google Sheet & Carpeta Drive'
                : '09. 4-Section PDA Engine, Google Sheet & Drive PDF Sync'}
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-semibold tracking-tight text-[#1d1d1f] [text-wrap:balance]">
              {lang === 'es'
                ? 'Proforma PDA en 4 rubros con guardado en Sheet y Drive.'
                : '4-Section PDA builder with Google Sheet & Drive PDF sync.'}
            </h2>
            <p className="mt-3 text-[16px] text-[#424245]">
              {lang === 'es'
                ? 'Edita desplegables, categorías, sub-servicios y rubros libremente; guarda tus PDAs en tu Google Sheet, descarga o sube el PDF a tu carpeta Drive y reabre cualquier PDA del historial cuando necesites modificarla.'
                : 'Edit dropdowns, categories, sub-services & sections freely; save PDAs to Google Sheet, store PDFs in your Drive folder, and reopen any historical PDA for edits.'}
            </p>
          </div>

          {!disableDownloads && (
            <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
              {pdaDriveUrlInput.trim() && (
                <a
                  href={pdaDriveUrlInput.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium text-[#0066cc] bg-[#eef6ff] hover:bg-[#dcebff] border border-[#cde3ff] rounded-lg transition-colors"
                >
                  <FolderOpen className="w-4 h-4" />
                  {lang === 'es' ? 'Carpeta Drive PDFs' : 'PDFs Drive Folder'}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={onOpenContentManager}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium text-[#1d1d1f] bg-white hover:bg-[#ebebef] border border-[#d2d2d7] rounded-lg transition-colors"
              >
                <SlidersHorizontal className="w-4 h-4" />
                {lang === 'es'
                  ? 'Editar tarifas y banco en Content Manager'
                  : 'Edit tariffs & bank in Content Manager'}
              </button>
            </div>
          )}
        </div>

        {/* Unified Google Sheet (PDAs + Tariffs) & Drive Folder Connector */}
        {!disableDownloads && (
          <div className="mt-8 bg-white rounded-2xl border border-[#e5e5ea] p-5 sm:p-6">
            {/* Google Workspace Direct Connection Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-[#e5e5ea]">
              <div>
                <div className="text-[13px] font-semibold text-[#1d1d1f]">
                  {lang === 'es'
                    ? 'Conexión directa con Google Sheets y Google Drive'
                    : 'Direct Google Sheets & Google Drive Connection'}
                </div>
                <p className="text-[12px] text-[#6e6e73] mt-0.5">
                  {workspaceConnected
                    ? lang === 'es'
                      ? `Conectado como ${workspaceUser?.email || workspaceUser?.displayName || 'Google'} · Lectura de Tarifario, registro automático de PDAs y subida de PDFs a Drive activos.`
                      : `Connected as ${workspaceUser?.email || workspaceUser?.displayName || 'Google'} · Tariff sync, PDA Sheet registry & Drive PDF upload enabled.`
                    : lang === 'es'
                    ? 'Inicia sesión con Google para leer tu Tarifario privado, crear tu Hoja de Registro de PDAs y guardar cada PDF directo en tu carpeta de Drive.'
                    : 'Sign in with Google to read private Tariff Sheets, create your PDA Registry Sheet, and upload every generated PDF to your Drive folder.'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {workspaceConnected ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ecfdf5] border border-[#a7f3d0] text-[12px] font-medium text-[#065f46]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {workspaceUser?.email || 'Google Workspace'}
                    </span>
                    <button
                      type="button"
                      onClick={handleWorkspaceSignOut}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#424245] bg-[#f5f5f7] hover:bg-[#e5e5ea] border border-[#d2d2d7] rounded-lg transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      {lang === 'es' ? 'Desconectar' : 'Sign out'}
                    </button>
                  </>
                ) : (
                  <GoogleSignInButton
                    label={
                      lang === 'es'
                        ? 'Conectar Google (Sheets y Drive)'
                        : 'Sign in with Google'
                    }
                    loading={workspaceAuthLoading}
                    onClick={handleWorkspaceSignIn}
                  />
                )}
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#e5e5ea]">
              <div className="inline-flex flex-wrap p-1 bg-[#f5f5f7] border border-[#e5e5ea] rounded-xl self-start gap-1">
                <button
                  type="button"
                  onClick={() => setConnectorTab('pda_sheet')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12.5px] font-medium rounded-lg transition-colors ${
                    connectorTab === 'pda_sheet'
                      ? 'bg-[#042447] text-white'
                      : 'text-[#424245] hover:text-[#1d1d1f]'
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  {lang === 'es'
                    ? 'Registro de PDAs (Sheet) y PDFs (Drive)'
                    : 'PDA Registry (Sheet) & PDFs (Drive)'}
                </button>
                <button
                  type="button"
                  onClick={() => setConnectorTab('tariff_sheet')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12.5px] font-medium rounded-lg transition-colors ${
                    connectorTab === 'tariff_sheet'
                      ? 'bg-[#042447] text-white'
                      : 'text-[#424245] hover:text-[#1d1d1f]'
                  }`}
                >
                  <Link2 className="w-3.5 h-3.5" />
                  {lang === 'es'
                    ? 'Tarifario Maestro (Google Sheet)'
                    : 'Master Tariff Catalog (Google Sheet)'}
                </button>
                <button
                  type="button"
                  onClick={() => setConnectorTab('rate_sheet')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12.5px] font-medium rounded-lg transition-colors ${
                    connectorTab === 'rate_sheet'
                      ? 'bg-[#042447] text-white'
                      : 'text-[#424245] hover:text-[#1d1d1f]'
                  }`}
                >
                  <Calculator className="w-3.5 h-3.5" />
                  {lang === 'es'
                    ? 'Sheet Rates Ops (Terminal + Producto)'
                    : 'Ops Rates Sheet (Terminal + Product)'}
                </button>
              </div>

              {connectorTab === 'pda_sheet' && pdaHistorySheetSync?.lastSyncedAt && (
                <div className="text-[11.5px] text-[#065f46] bg-[#ecfdf5] border border-[#a7f3d0] px-3 py-1.5 rounded-lg shrink-0 font-mono">
                  {lang === 'es' ? 'Sheet PDAs sync:' : 'PDAs Sheet sync:'}{' '}
                  {pdaHistorySheetSync.lastSyncedAt.slice(0, 16).replace('T', ' ')}
                </div>
              )}
              {connectorTab === 'tariff_sheet' && tariffSheetSync?.lastSyncedAt && (
                <div className="text-[11.5px] text-[#065f46] bg-[#ecfdf5] border border-[#a7f3d0] px-3 py-1.5 rounded-lg shrink-0 font-mono">
                  {lang === 'es' ? 'Tarifario sync:' : 'Tariff sync:'}{' '}
                  {tariffSheetSync.lastSyncedAt.slice(0, 16).replace('T', ' ')} (
                  {tariffSheetSync.lastRowCount ?? 0})
                </div>
              )}
              {connectorTab === 'rate_sheet' && rateSheetSync?.lastSyncedAt && (
                <div className="text-[11.5px] text-[#065f46] bg-[#ecfdf5] border border-[#a7f3d0] px-3 py-1.5 rounded-lg shrink-0 font-mono">
                  {lang === 'es' ? 'Rates sync:' : 'Rates sync:'}{' '}
                  {rateSheetSync.lastSyncedAt.slice(0, 16).replace('T', ' ')} (
                  {rateSheetSync.lastRowCount ?? 0})
                </div>
              )}
            </div>

            {connectorTab === 'pda_sheet' ? (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="pda-history-sheet-url"
                      className="block text-[11.5px] font-semibold text-[#1d1d1f] mb-1"
                    >
                      {lang === 'es'
                        ? 'Google Sheet de Registro de PDAs (por Tipo de Barco y Producto)'
                        : 'PDA Registry Google Sheet (by Vessel Type & Product)'}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="pda-history-sheet-url"
                        type="text"
                        value={pdaSheetUrlInput}
                        onChange={(e) => {
                          setPdaSheetUrlInput(e.target.value);
                          onUpdatePdaHistorySheetSync?.({
                            ...(pdaHistorySheetSync ?? { sheetUrl: '', autoSyncOnSave: true }),
                            sheetUrl: e.target.value,
                          });
                        }}
                        placeholder="https://docs.google.com/spreadsheets/d/..."
                        className="flex-1 min-w-0 px-3 py-2 text-[12.5px] font-mono bg-[#f5f5f7] border border-[#d2d2d7] rounded-xl text-[#1d1d1f]"
                      />
                      {extractSpreadsheetRef(pdaSheetUrlInput) && (
                        <a
                          href={pdaSheetUrlInput.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-[#065f46] bg-[#ecfdf5] hover:bg-[#d1fae5] border border-[#a7f3d0] rounded-xl shrink-0"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          {lang === 'es' ? 'Abrir Sheet' : 'Open Sheet'}
                        </a>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="pda-drive-folder-url"
                      className="block text-[11.5px] font-semibold text-[#1d1d1f] mb-1"
                    >
                      {lang === 'es'
                        ? 'Carpeta de Google Drive donde se guardan los PDFs generados'
                        : 'Google Drive Folder URL for generated PDA PDFs'}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="pda-drive-folder-url"
                        type="text"
                        value={pdaDriveUrlInput}
                        onChange={(e) => {
                          setPdaDriveUrlInput(e.target.value);
                          onUpdatePdaDriveFolderUrl?.(e.target.value);
                        }}
                        placeholder="https://drive.google.com/drive/folders/..."
                        className="flex-1 min-w-0 px-3 py-2 text-[12.5px] font-mono bg-[#f5f5f7] border border-[#d2d2d7] rounded-xl text-[#1d1d1f]"
                      />
                      {pdaDriveUrlInput.trim() && (
                        <a
                          href={pdaDriveUrlInput.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-[#0066cc] bg-[#eef6ff] hover:bg-[#dcebff] border border-[#cde3ff] rounded-xl shrink-0"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          {lang === 'es' ? 'Abrir' : 'Open'}
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCreatePdaRegistrySheet}
                      disabled={creatingPdaSheet}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-semibold text-white bg-[#042447] hover:bg-[#083669] disabled:opacity-50 rounded-xl transition-colors"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-[#f5b400]" />
                      {creatingPdaSheet
                        ? lang === 'es'
                          ? 'Creando Hoja...'
                          : 'Creating Sheet...'
                        : lang === 'es'
                        ? 'Crear Hoja de Registro de PDAs'
                        : 'Create PDA Registry Sheet'}
                    </button>

                    <button
                      type="button"
                      onClick={handleSyncPdaHistoryFromSheet}
                      disabled={pdaSyncLoading || !pdaSheetUrlInput.trim()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-medium text-white bg-[#0066cc] hover:bg-[#0052a3] disabled:opacity-50 rounded-xl transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${pdaSyncLoading ? 'animate-spin' : ''}`} />
                      {pdaSyncLoading
                        ? lang === 'es'
                          ? 'Leyendo Sheet...'
                          : 'Reading Sheet...'
                        : lang === 'es'
                        ? 'Cargar PDAs desde Sheet'
                        : 'Load PDAs from Sheet'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowPdaPasteBox((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-[#1d1d1f] bg-[#f5f5f7] hover:bg-[#e5e5ea] border border-[#d2d2d7] rounded-xl transition-colors"
                    >
                      <ClipboardPaste className="w-3.5 h-3.5" />
                      {lang === 'es' ? 'Pegar filas' : 'Paste rows'}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAppsScriptModal(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-[#424245] bg-white hover:bg-[#f5f5f7] border border-[#d2d2d7] rounded-xl transition-colors"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      {lang === 'es' ? 'Apps Script (opcional)' : 'Apps Script (optional)'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCopySheetHeaders}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-[#424245] bg-white hover:bg-[#f5f5f7] border border-[#d2d2d7] rounded-xl transition-colors"
                    >
                      <ClipboardCopy className="w-3.5 h-3.5" />
                      {lang === 'es' ? 'Encabezados' : 'Headers'}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadHistoryCsv}
                      disabled={pdaHistory.length === 0}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-[#1d1d1f] bg-white hover:bg-[#f5f5f7] disabled:opacity-40 border border-[#d2d2d7] rounded-xl transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {lang === 'es' ? 'Exportar (.CSV)' : 'Export (.CSV)'}
                    </button>
                  </div>
                </div>

                {pdaSheetFeedback && (
                  <div
                    className={`px-4 py-2.5 rounded-xl border text-[12.5px] flex items-start gap-2 ${
                      pdaSheetFeedback.type === 'success'
                        ? 'bg-[#ecfdf5] border-[#a7f3d0] text-[#065f46]'
                        : pdaSheetFeedback.type === 'error'
                        ? 'bg-[#fef2f2] border-[#fecaca] text-[#991b1b]'
                        : 'bg-[#eef6ff] border-[#cde3ff] text-[#042447]'
                    }`}
                  >
                    {pdaSheetFeedback.type === 'error' ? (
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                    )}
                    <span>{pdaSheetFeedback.message}</span>
                  </div>
                )}

                {showPdaPasteBox && (
                  <div className="p-4 rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] space-y-2.5">
                    <div className="text-[12px] font-medium text-[#1d1d1f]">
                      {lang === 'es'
                        ? 'Pega filas copiadas de tu Google Sheet de PDAs (incluyendo encabezados):'
                        : 'Paste rows copied from your PDAs Google Sheet (including header row):'}
                    </div>
                    <textarea
                      rows={4}
                      value={pdaPasteText}
                      onChange={(e) => setPdaPasteText(e.target.value)}
                      placeholder="id	monthKey	createdAt	updatedAt	filename	portId	areaId	principal	invoiceNumber	vesselName	vesselType	purpose	cargoDescription	cargoTons	..."
                      className="w-full p-2.5 text-[11.5px] font-mono bg-white border border-[#d2d2d7] rounded-xl"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowPdaPasteBox(false)}
                        className="px-3 py-1.5 text-[12px] font-medium text-[#424245] bg-white border border-[#d2d2d7] rounded-lg"
                      >
                        {lang === 'es' ? 'Cancelar' : 'Cancel'}
                      </button>
                      <button
                        type="button"
                        onClick={handleImportPastedPdaHistory}
                        disabled={!pdaPasteText.trim()}
                        className="px-3.5 py-1.5 text-[12px] font-medium text-white bg-[#1d1d1f] disabled:opacity-50 rounded-lg"
                      >
                        {lang === 'es' ? 'Importar al Historial' : 'Import to History'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : connectorTab === 'tariff_sheet' ? (
              <div className="mt-4 space-y-3">
                <p className="text-[12.5px] text-[#6e6e73]">
                  {lang === 'es'
                    ? 'Conecta tu Tarifario en Google Sheets para actualizar los costos de tarifas automáticamente. Columnas soportadas: code, concept, provider, terminal, unit, rate, currency, areaId, chargeSection (port/crew/husbandry/agency), formulaType, subItems, baseFixed, vatRate, applicableVesselTypes.'
                    : 'Connect your Master Tariff Google Sheet to update tariff costs automatically. Supported columns: code, concept, provider, terminal, unit, rate, currency, areaId, chargeSection (port/crew/husbandry/agency), formulaType, subItems, baseFixed, vatRate, applicableVesselTypes.'}
                </p>

                <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
                  <input
                    type="text"
                    value={sheetUrlInput}
                    onChange={(e) => setSheetUrlInput(e.target.value)}
                    aria-label={lang === 'es' ? 'URL de Google Sheet de Tarifas' : 'Tariff Google Sheet URL'}
                    placeholder="https://docs.google.com/spreadsheets/d/1ABC.../edit#gid=0  o  https://script.google.com/macros/s/.../exec"
                    className="flex-1 px-3.5 py-2.5 text-[13px] font-mono bg-[#f5f5f7] border border-[#d2d2d7] rounded-xl text-[#1d1d1f]"
                  />

                  <label className="inline-flex items-center gap-2 text-[12.5px] text-[#424245] px-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={replacePortTariffs}
                      onChange={(e) => setReplacePortTariffs(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#0066cc]"
                    />
                    {lang === 'es' ? 'Reemplazar tarifas del puerto' : 'Replace port tariffs'}
                  </label>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSyncRemoteSheet}
                      disabled={syncLoading || !sheetUrlInput.trim()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium text-white bg-[#0066cc] hover:bg-[#0052a3] disabled:opacity-50 rounded-xl transition-colors"
                    >
                      <RefreshCw className={`w-4 h-4 ${syncLoading ? 'animate-spin' : ''}`} />
                      {syncLoading
                        ? lang === 'es'
                          ? 'Sincronizando...'
                          : 'Syncing...'
                        : lang === 'es'
                        ? 'Sincronizar tarifas'
                        : 'Sync tariffs'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowPasteFallback((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-[12.5px] font-medium text-[#1d1d1f] bg-[#f5f5f7] hover:bg-[#e5e5ea] border border-[#d2d2d7] rounded-xl transition-colors"
                    >
                      <ClipboardPaste className="w-4 h-4" />
                      {lang === 'es' ? 'Pegar CSV / TSV' : 'Paste CSV / TSV'}
                    </button>
                  </div>
                </div>

                {syncFeedback && (
                  <div
                    className={`px-4 py-2.5 rounded-xl border text-[13px] flex items-start gap-2 ${
                      syncFeedback.type === 'success'
                        ? 'bg-[#ecfdf5] border-[#a7f3d0] text-[#065f46]'
                        : 'bg-[#fef2f2] border-[#fecaca] text-[#991b1b]'
                    }`}
                  >
                    {syncFeedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    )}
                    <span>{syncFeedback.message}</span>
                  </div>
                )}

                {showPasteFallback && (
                  <div className="p-4 rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] space-y-2.5">
                    <div className="text-[12.5px] font-medium text-[#1d1d1f]">
                      {lang === 'es'
                        ? 'Copia las celdas directo de Google Sheets (con encabezados) y pégalas aquí:'
                        : 'Copy cells directly from Google Sheets (including headers) and paste here:'}
                    </div>
                    <textarea
                      rows={4}
                      value={pasteCsvText}
                      onChange={(e) => setPasteCsvText(e.target.value)}
                      placeholder={
                        'code\tconcept\tprovider\tterminal\tunit\trate\tcurrency\tchargeSection\tformulaType\tvatRate\tvesselTypes\nCOA-PORT\tPort Dues\tASIPONA\tALL\tper_gt\t5.40\tMXN\tport\tport_dues_hybrid\t0.16\tALL'
                      }
                      className="w-full p-3 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-xl"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowPasteFallback(false)}
                        className="px-3 py-1.5 text-[12px] font-medium text-[#424245] bg-white border border-[#d2d2d7] rounded-lg"
                      >
                        {lang === 'es' ? 'Cancelar' : 'Cancel'}
                      </button>
                      <button
                        type="button"
                        onClick={handleImportPastedTable}
                        disabled={!pasteCsvText.trim()}
                        className="px-3.5 py-1.5 text-[12px] font-medium text-white bg-[#1d1d1f] disabled:opacity-50 rounded-lg"
                      >
                        {lang === 'es' ? 'Importar a Tarifario y PDA' : 'Import to Tariffs & PDA'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <p className="text-[12.5px] text-[#6e6e73]">
                  {lang === 'es'
                    ? `Enlaza tu Google Sheet de Rates Operativos (MT/hr) por Terminal y Producto. Columnas: ${OPS_RATE_SHEET_HEADERS.join(', ')}. Al seleccionar terminal y producto en la PDA, OPS RATE / HR se llenará en automático.`
                    : `Connect your Google Sheet of Operational Rates (MT/hr) by Terminal and Product. Columns: ${OPS_RATE_SHEET_HEADERS.join(', ')}.`}
                </p>

                <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
                  <input
                    type="text"
                    value={rateSheetUrlInput}
                    onChange={(e) => setRateSheetUrlInput(e.target.value)}
                    aria-label={lang === 'es' ? 'URL de Google Sheet de Rates Ops' : 'Ops Rates Google Sheet URL'}
                    placeholder="https://docs.google.com/spreadsheets/d/.../edit#gid=0  o  https://script.google.com/macros/s/.../exec"
                    className="flex-1 px-3.5 py-2.5 text-[13px] font-mono bg-[#f5f5f7] border border-[#d2d2d7] rounded-xl text-[#1d1d1f]"
                  />

                  <label className="inline-flex items-center gap-2 text-[12.5px] text-[#424245] px-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={replacePortRateRules}
                      onChange={(e) => setReplacePortRateRules(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#0066cc]"
                    />
                    {lang === 'es' ? 'Reemplazar rates del puerto' : 'Replace port rates'}
                  </label>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSyncRateSheet}
                      disabled={rateSyncLoading || !rateSheetUrlInput.trim()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium text-white bg-[#0066cc] hover:bg-[#0052a3] disabled:opacity-50 rounded-xl transition-colors"
                    >
                      <RefreshCw className={`w-4 h-4 ${rateSyncLoading ? 'animate-spin' : ''}`} />
                      {rateSyncLoading
                        ? lang === 'es'
                          ? 'Sincronizando...'
                          : 'Syncing...'
                        : lang === 'es'
                        ? 'Sincronizar Rates'
                        : 'Sync Ops Rates'}
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyRateHeaders}
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 text-[12px] font-medium text-[#424245] bg-white hover:bg-[#f5f5f7] border border-[#d2d2d7] rounded-xl transition-colors"
                    >
                      <ClipboardCopy className="w-4 h-4" />
                      {lang === 'es' ? 'Copiar plantilla' : 'Copy template'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowRatePasteBox((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-[12.5px] font-medium text-[#1d1d1f] bg-[#f5f5f7] hover:bg-[#e5e5ea] border border-[#d2d2d7] rounded-xl transition-colors"
                    >
                      <ClipboardPaste className="w-4 h-4" />
                      {lang === 'es' ? 'Pegar CSV / TSV' : 'Paste CSV / TSV'}
                    </button>
                  </div>
                </div>

                {rateSyncFeedback && (
                  <div
                    className={`px-4 py-2.5 rounded-xl border text-[13px] flex items-start gap-2 ${
                      rateSyncFeedback.type === 'success'
                        ? 'bg-[#ecfdf5] border-[#a7f3d0] text-[#065f46]'
                        : 'bg-[#fef2f2] border-[#fecaca] text-[#991b1b]'
                    }`}
                  >
                    {rateSyncFeedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    )}
                    <span>{rateSyncFeedback.message}</span>
                  </div>
                )}

                {showRatePasteBox && (
                  <div className="p-4 rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] space-y-2.5">
                    <div className="text-[12.5px] font-medium text-[#1d1d1f]">
                      {lang === 'es'
                        ? 'Pega las filas de tu hoja de Rates (terminal, product, vesselType, opsRateMtHr):'
                        : 'Paste rows from your Ops Rates Google Sheet:'}
                    </div>
                    <textarea
                      rows={4}
                      value={ratePasteText}
                      onChange={(e) => setRatePasteText(e.target.value)}
                      placeholder={
                        'portId\tterminal\tproduct\tvesselType\topsRateMtHr\nmxcoa\tMultiver\tMaíz amarillo\tDry Bulk\t350'
                      }
                      className="w-full p-3 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-xl"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowRatePasteBox(false)}
                        className="px-3 py-1.5 text-[12px] font-medium text-[#424245] bg-white border border-[#d2d2d7] rounded-lg"
                      >
                        {lang === 'es' ? 'Cancelar' : 'Cancel'}
                      </button>
                      <button
                        type="button"
                        onClick={handleImportPastedRateRules}
                        disabled={!ratePasteText.trim()}
                        className="px-3.5 py-1.5 text-[12px] font-medium text-white bg-[#1d1d1f] disabled:opacity-50 rounded-lg"
                      >
                        {lang === 'es' ? 'Importar Rates' : 'Import Rates'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Active Rules Preview & Quick Add */}
                <div className="p-3.5 rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold text-[#1d1d1f]">
                      {lang === 'es'
                        ? `Reglas activas en ${port.shortCode} (Terminal + Producto → OPS RATE / HR)`
                        : `Active rate rules in ${port.shortCode}`}
                    </span>
                    <span className="text-[11px] font-mono text-[#6e6e73]">
                      {
                        opsRateRules.filter(
                          (r) => r.active && (r.portId === port.id || r.portId === 'ALL')
                        ).length
                      }{' '}
                      {lang === 'es' ? 'reglas' : 'rules'}
                    </span>
                  </div>

                  {onAddOpsRateRule && (
                    <form
                      onSubmit={handleAddInlineRateRule}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                    >
                      <select
                        value={newRuleTerminalId}
                        onChange={(e) => setNewRuleTerminalId(e.target.value)}
                        aria-label={lang === 'es' ? 'Terminal para regla rate' : 'Rule terminal'}
                        className="sm:col-span-4 px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                      >
                        <option value="ALL">
                          {lang === 'es' ? 'Todas las terminales' : 'All terminals'}
                        </option>
                        {terminalOptions.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.kind === 'concessionaire' ? `↳ ${opt.name}` : opt.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        required
                        value={newRuleProduct}
                        onChange={(e) => setNewRuleProduct(e.target.value)}
                        placeholder={lang === 'es' ? 'Producto (ej. Maíz amarillo)' : 'Product'}
                        className="sm:col-span-3 px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                      />
                      <select
                        value={newRuleVesselType}
                        onChange={(e) => setNewRuleVesselType(e.target.value)}
                        className="sm:col-span-2 px-2 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                      >
                        <option value="ALL">{lang === 'es' ? 'Todo buque' : 'All vessels'}</option>
                        {vesselTypeDropdownOptions.map((vt) => (
                          <option key={vt} value={vt}>
                            {vt}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={1}
                        required
                        value={newRuleRate}
                        onChange={(e) => setNewRuleRate(Number(e.target.value) || 0)}
                        placeholder="MT/hr"
                        className="sm:col-span-1 px-2 py-1.5 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                      />
                      <button
                        type="submit"
                        className="sm:col-span-2 px-3 py-1.5 text-[12px] font-medium text-white bg-[#042447] hover:bg-[#0b315d] rounded-lg"
                      >
                        + {lang === 'es' ? 'Agregar rate' : 'Add rule'}
                      </button>
                    </form>
                  )}

                  <div className="max-h-40 overflow-y-auto divide-y divide-[#e5e5ea] bg-white rounded-lg border border-[#e5e5ea]">
                    {opsRateRules
                      .filter((r) => r.portId === port.id || r.portId === 'ALL')
                      .map((r) => (
                        <div
                          key={r.id}
                          className="px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[12px]"
                        >
                          <div className="min-w-0">
                            <span className="font-semibold text-[#1d1d1f]">
                              {r.terminalName || 'Todas las terminales'}
                            </span>
                            <span className="mx-1.5 text-[#6e6e73]">·</span>
                            <span className="text-[#0066cc] font-medium">{r.product}</span>
                            {r.vesselType && r.vesselType !== 'ALL' && (
                              <span className="ml-1.5 text-[11px] text-[#6e6e73]">
                                ({r.vesselType})
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className="font-mono font-semibold text-[#065f46]">
                              {r.opsRateMtHr} {r.unit ?? 'MT/hr'}
                            </span>
                            {onDeleteOpsRateRule && (
                              <button
                                type="button"
                                onClick={() => onDeleteOpsRateRule(r.id)}
                                aria-label={`Delete rate ${r.product}`}
                                className="text-[#6e6e73] hover:text-[#dc2626]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Main Workspace: Compact Call Data (Left) + 4-Rubro Live PDA Breakdown (Right) */}
        <div
          id="pda-calculator-workspace"
          className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-24"
        >
          {/* Left Panel: Compact Vessel & Call Parameters + Editable Dropdowns */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#e5e5ea] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#e5e5ea]">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-[#0066cc]" />
                <h3 className="font-display text-[16px] font-semibold text-[#1d1d1f]">
                  {lang === 'es' ? 'Datos de la PDA' : 'PDA Call Data'}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {!disableDownloads && onUpdatePdaCatalogConfig && (
                  <button
                    type="button"
                    onClick={() => setShowCatalogEditor((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors ${
                      showCatalogEditor
                        ? 'bg-[#042447] text-white border-[#042447]'
                        : 'bg-[#f5f5f7] text-[#1d1d1f] border-[#d2d2d7] hover:bg-[#e5e5ea]'
                    }`}
                  >
                    <Pencil className="w-3 h-3" />
                    {lang === 'es' ? 'Editar desplegables y rubros' : 'Edit dropdowns'}
                  </button>
                )}
              </div>
            </div>

            {loadedHistoryBanner && (
              <div className="p-2.5 rounded-xl bg-[#eef6ff] border border-[#cde3ff] flex items-center justify-between gap-2 text-[12px] text-[#042447]">
                <span className="font-medium truncate">{loadedHistoryBanner}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingHistoryId(null);
                      setLoadedHistoryBanner(null);
                      setAutoFilledFromRec(null);
                    }}
                    className="text-[11px] font-semibold text-[#0066cc] hover:underline"
                  >
                    {lang === 'es' ? 'Guardar como nueva' : 'Save as new'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingHistoryId(null);
                      setLoadedHistoryBanner(null);
                      setAutoFilledFromRec(null);
                      setServiceSubQuantities({});
                      setTariffSectionOverrides({});
                      setTariffRateOverrides({});
                      setExcludedTariffIds([]);
                      setExpandedTariffIds({});
                    }}
                    className="text-[11px] font-medium text-[#6e6e73] hover:text-[#1d1d1f]"
                  >
                    {lang === 'es' ? 'Limpiar' : 'Clear'}
                  </button>
                </div>
              </div>
            )}

            {autoFilledFromRec && !editingHistoryId && (
              <div className="p-2.5 rounded-xl bg-[#ecfdf5] border border-[#a7f3d0] flex items-center justify-between gap-2 text-[11.5px] text-[#065f46]">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-medium truncate">
                    {lang === 'es'
                      ? `Precargado desde última PDA (${autoFilledFromRec.vesselType} · ${autoFilledFromRec.cargoDescription || '—'} · ${autoFilledFromRec.updatedAt.slice(0, 10)}). Ajusta solo lo necesario.`
                      : `Auto-loaded from last PDA (${autoFilledFromRec.vesselType} · ${autoFilledFromRec.cargoDescription || '—'} · ${autoFilledFromRec.updatedAt.slice(0, 10)}). Edit only what changed.`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setAutoFilledFromRec(null)}
                  className="text-[11px] font-medium text-[#065f46] hover:underline shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Inline Editable Dropdowns & Rubro Names Drawer */}
            {showCatalogEditor && !disableDownloads && onUpdatePdaCatalogConfig && (
              <div className="p-3.5 rounded-xl bg-[#f8fafc] border border-[#cde3ff] space-y-3 text-[12px]">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#042447]">
                    {lang === 'es'
                      ? 'Editor de Desplegables, Categorías y Rubros'
                      : 'Dropdowns, Categories & Rubros Editor'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdatePdaCatalogConfig(DEFAULT_PDA_CATALOG)}
                      title={lang === 'es' ? 'Restaurar lista base' : 'Reset defaults'}
                      className="inline-flex items-center gap-1 text-[11px] text-[#6e6e73] hover:text-[#1d1d1f]"
                    >
                      <RotateCcw className="w-3 h-3" />
                      {lang === 'es' ? 'Restaurar' : 'Reset'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCatalogEditor(false)}
                      className="p-0.5 text-[#6e6e73] hover:text-[#1d1d1f]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Vessel Types List */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-[#424245]">
                    {lang === 'es' ? 'Tipos de Embarcación' : 'Vessel Types'}
                  </div>
                  <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                    {catalog.vesselTypes.map((vt, idx) => (
                      <div key={idx} className="flex items-center gap-1">
                        <input
                          type="text"
                          value={vt}
                          onChange={(e) => handleRenameVesselType(idx, e.target.value)}
                          className="flex-1 px-2 py-1 text-[11.5px] bg-white border border-[#d2d2d7] rounded"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveVesselType(idx)}
                          disabled={catalog.vesselTypes.length <= 1}
                          className="p-1 text-[#6e6e73] hover:text-[#dc2626] disabled:opacity-30"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleAddVesselType} className="flex gap-1.5">
                    <input
                      type="text"
                      value={newVesselTypeInput}
                      onChange={(e) => setNewVesselTypeInput(e.target.value)}
                      placeholder={lang === 'es' ? 'Nuevo tipo de buque...' : 'New vessel type...'}
                      className="flex-1 px-2 py-1 text-[11.5px] bg-white border border-[#d2d2d7] rounded"
                    />
                    <button
                      type="submit"
                      disabled={!newVesselTypeInput.trim()}
                      className="px-2.5 py-1 text-[11px] font-medium text-white bg-[#0066cc] disabled:opacity-40 rounded"
                    >
                      + {lang === 'es' ? 'Agregar' : 'Add'}
                    </button>
                  </form>
                </div>

                {/* Purposes List */}
                <div className="space-y-1.5 pt-2 border-t border-[#e2e8f0]">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-[#424245]">
                    {lang === 'es' ? 'Propósitos de Escala' : 'Purposes'}
                  </div>
                  <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                    {catalog.purposes.map((pr, idx) => (
                      <div key={idx} className="flex items-center gap-1">
                        <input
                          type="text"
                          value={pr}
                          onChange={(e) => handleRenamePurpose(idx, e.target.value)}
                          className="flex-1 px-2 py-1 text-[11.5px] font-mono bg-white border border-[#d2d2d7] rounded"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemovePurpose(idx)}
                          disabled={catalog.purposes.length <= 1}
                          className="p-1 text-[#6e6e73] hover:text-[#dc2626] disabled:opacity-30"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleAddPurpose} className="flex gap-1.5">
                    <input
                      type="text"
                      value={newPurposeInput}
                      onChange={(e) => setNewPurposeInput(e.target.value)}
                      placeholder={lang === 'es' ? 'Nuevo propósito (ej. LAY-UP)' : 'New purpose...'}
                      className="flex-1 px-2 py-1 text-[11.5px] bg-white border border-[#d2d2d7] rounded"
                    />
                    <button
                      type="submit"
                      disabled={!newPurposeInput.trim()}
                      className="px-2.5 py-1 text-[11px] font-medium text-white bg-[#0066cc] disabled:opacity-40 rounded"
                    >
                      + {lang === 'es' ? 'Agregar' : 'Add'}
                    </button>
                  </form>
                </div>

                {/* 4 Rubros Titles */}
                <div className="space-y-1.5 pt-2 border-t border-[#e2e8f0]">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-[#424245]">
                    {lang === 'es' ? 'Nombres de los 4 Rubros' : '4 Rubro Names'}
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {catalog.rubros.map((r) => (
                      <div key={r.key} className="p-2 bg-white border border-[#d2d2d7] rounded-lg space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono uppercase text-[#6e6e73] w-16 shrink-0">
                            {r.key}
                          </span>
                          <input
                            type="text"
                            value={r.title}
                            onChange={(e) =>
                              handleUpdateRubroMeta(r.key, { title: e.target.value })
                            }
                            className="flex-1 px-2 py-0.5 text-[11.5px] font-semibold bg-[#f5f5f7] border border-[#d2d2d7] rounded"
                          />
                        </div>
                        <input
                          type="text"
                          value={lang === 'es' ? r.subtitleEs : r.subtitleEn}
                          onChange={(e) =>
                            handleUpdateRubroMeta(
                              r.key,
                              lang === 'es'
                                ? { subtitleEs: e.target.value }
                                : { subtitleEn: e.target.value }
                            )
                          }
                          className="w-full px-2 py-0.5 text-[10.5px] text-[#424245] bg-[#f5f5f7] border border-[#d2d2d7] rounded"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Smart Auto-Fill from Last Generated PDA by Vessel Type + Product */}
            <div className="p-3 rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="pda-last-profile-select"
                  className="text-[11px] font-semibold text-[#042447] uppercase tracking-wider inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#0066cc]" />
                  {lang === 'es'
                    ? 'Últimas PDAs por Tipo de Barco y Producto'
                    : 'Latest PDAs by Vessel Type & Product'}
                </label>
                <span className="text-[10.5px] font-mono text-[#6e6e73]">
                  {uniqueVesselProductProfiles.length}{' '}
                  {lang === 'es' ? 'perfiles' : 'profiles'}
                </span>
              </div>
              {uniqueVesselProductProfiles.length > 0 ? (
                <select
                  id="pda-last-profile-select"
                  value=""
                  onChange={(e) => {
                    const rec = uniqueVesselProductProfiles.find((r) => r.id === e.target.value);
                    if (rec) applyDefaultsFromLastPda(rec);
                  }}
                  className="w-full px-2.5 py-1.5 text-[12.5px] font-medium bg-white border border-[#d2d2d7] rounded-lg"
                >
                  <option value="">
                    {lang === 'es'
                      ? '-- Seleccionar última PDA guardada para precargar --'
                      : '-- Pick latest saved PDA to prefill --'}
                  </option>
                  {uniqueVesselProductProfiles.map((rec) => (
                    <option key={rec.id} value={rec.id}>
                      {rec.vesselType} · {rec.cargoDescription || (lang === 'es' ? 'Sin producto' : 'No product')} (
                      {rec.portId.toUpperCase()} · {rec.updatedAt.slice(0, 10)})
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-[11.5px] text-[#6e6e73]">
                  {lang === 'es'
                    ? 'Al guardar tus PDAs en el registro (Sheet), cada vez que elijas Tipo de Barco y Producto aquí abajo se cargarán automáticamente los datos de tu última PDA.'
                    : 'As you save PDAs to the Sheet registry, choosing a Vessel Type & Product below will automatically prefill the latest matching PDA.'}
                </p>
              )}
            </div>

            {/* Row 1: TIPO EMBARCACION | PROPOSITO */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-vessel-type" className="text-[10.5px] font-semibold uppercase tracking-wide text-[#424245]">
                    {lang === 'es' ? 'Tipo Embarcación' : 'Vessel Type'}
                  </label>
                  <input
                    type="checkbox"
                    checked={isFieldActive('vesselType')}
                    onChange={() => toggleFieldActive('vesselType')}
                    className="w-3.5 h-3.5 accent-[#0066cc]"
                  />
                </div>
                <select
                  id="pda-vessel-type"
                  value={vesselType}
                  onChange={(e) => handleVesselTypeSelectChange(e.target.value as PdaVesselType)}
                  className="w-full px-2.5 py-1.5 text-[12.5px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                >
                  {vesselTypeDropdownOptions.map((vt) => (
                    <option key={vt} value={vt}>
                      {vt}
                    </option>
                  ))}
                </select>
                {vesselSpecificCount > 0 && (
                  <p className="mt-1 text-[10.5px] font-medium text-[#0066cc]">
                    +{vesselSpecificCount}{' '}
                    {lang === 'es' ? 'tarifa(s) por tipo de buque' : 'vessel-specific tariff(s)'}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-purpose" className="text-[10.5px] font-semibold uppercase tracking-wide text-[#424245]">
                    {lang === 'es' ? 'Propósito' : 'Purpose'}
                  </label>
                  <input
                    type="checkbox"
                    checked={isFieldActive('purpose')}
                    onChange={() => toggleFieldActive('purpose')}
                    className="w-3.5 h-3.5 accent-[#0066cc]"
                  />
                </div>
                <select
                  id="pda-purpose"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value as PdaPurpose)}
                  className="w-full px-2.5 py-1.5 text-[12.5px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                >
                  {purposeDropdownOptions.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 2: RECINTO | TERMINAL / SUBTERMINAL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-area" className="text-[10.5px] font-semibold uppercase tracking-wide text-[#424245]">
                    {lang === 'es' ? 'Recinto' : 'Enclosure'}
                  </label>
                  <input
                    type="checkbox"
                    checked={isFieldActive('port')}
                    onChange={() => toggleFieldActive('port')}
                    className="w-3.5 h-3.5 accent-[#0066cc]"
                  />
                </div>
                <select
                  id="pda-area"
                  value={effectiveAreaId}
                  onChange={(e) => setSelectedAreaId(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-[12.5px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                >
                  {portAreas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {lang === 'es' ? a.name : a.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-terminal" className="text-[10.5px] font-semibold uppercase tracking-wide text-[#424245]">
                    {lang === 'es' ? 'Terminal / Subterminal' : 'Terminal / Subterminal'}
                  </label>
                </div>
                <select
                  id="pda-terminal"
                  value={effectiveTerminalId}
                  onChange={(e) => handleTerminalSelectChange(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-[12.5px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                >
                  <option value="ALL">
                    {lang === 'es'
                      ? '-- Todas / General del Puerto --'
                      : '-- All / General Port --'}
                  </option>
                  {terminalOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.kind === 'concessionaire'
                        ? `↳ ${opt.name} (${opt.parentTerminalName})`
                        : opt.name}
                    </option>
                  ))}
                </select>
                {terminalSpecificCount > 0 && (
                  <p className="mt-1 text-[10.5px] font-medium text-[#065f46]">
                    +{terminalSpecificCount}{' '}
                    {lang === 'es'
                      ? 'tarifa(s) asignadas a esta terminal'
                      : 'terminal-specific tariff(s)'}
                  </p>
                )}
              </div>
            </div>

            {/* Row 3: PRINCIPAL | INVOICE */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-principal" className="text-[10.5px] font-semibold uppercase tracking-wide text-[#424245]">
                    Principal
                  </label>
                  <input
                    type="checkbox"
                    checked={isFieldActive('principal')}
                    onChange={() => toggleFieldActive('principal')}
                    className="w-3.5 h-3.5 accent-[#0066cc]"
                  />
                </div>
                <input
                  id="pda-principal"
                  type="text"
                  value={principal}
                  onChange={(e) => setPrincipal(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-[12.5px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-invoice" className="text-[10.5px] font-semibold uppercase tracking-wide text-[#424245]">
                    Invoice
                  </label>
                  <input
                    type="checkbox"
                    checked={isFieldActive('invoiceNumber')}
                    onChange={() => toggleFieldActive('invoiceNumber')}
                    className="w-3.5 h-3.5 accent-[#0066cc]"
                  />
                </div>
                <input
                  id="pda-invoice"
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-[12.5px] font-mono bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                />
              </div>
            </div>

            {/* Row 4: BUQUE | PRODUCTO (CARGO) */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-vessel" className="text-[10.5px] font-semibold uppercase tracking-wide text-[#424245]">
                    {lang === 'es' ? 'Buque' : 'Vessel'}
                  </label>
                  <input
                    type="checkbox"
                    checked={isFieldActive('vesselName')}
                    onChange={() => toggleFieldActive('vesselName')}
                    className="w-3.5 h-3.5 accent-[#0066cc]"
                  />
                </div>
                <input
                  id="pda-vessel"
                  type="text"
                  value={vesselName}
                  onChange={(e) => setVesselName(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-[12.5px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-cargo-desc" className="text-[10.5px] font-semibold uppercase tracking-wide text-[#424245]">
                    Producto (Cargo)
                  </label>
                  <input
                    type="checkbox"
                    checked={isFieldActive('cargo')}
                    onChange={() => toggleFieldActive('cargo')}
                    className="w-3.5 h-3.5 accent-[#0066cc]"
                  />
                </div>
                <input
                  id="pda-cargo-desc"
                  type="text"
                  list="pda-cargo-suggestions"
                  value={cargoDescription}
                  onChange={(e) => handleCargoChange(e.target.value)}
                  placeholder={lang === 'es' ? 'Ej. Maíz amarillo, VEG OIL...' : 'e.g. Yellow corn, VEG OIL...'}
                  className="w-full px-2.5 py-1.5 text-[12.5px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                />
                <datalist id="pda-cargo-suggestions">
                  {cargoSuggestions.map((prod) => (
                    <option key={prod} value={prod} />
                  ))}
                </datalist>
              </div>
            </div>

            {/* Row 5: DWT | GRT/UAB | LOA | BEAM */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-dwt" className="text-[10.5px] font-semibold uppercase text-[#424245]">
                    DWT
                  </label>
                  <input
                    type="checkbox"
                    checked={isFieldActive('dwt')}
                    onChange={() => toggleFieldActive('dwt')}
                    className="w-3 h-3 accent-[#0066cc]"
                  />
                </div>
                <input
                  id="pda-dwt"
                  type="number"
                  value={dwt}
                  onChange={(e) => setDwt(Number(e.target.value) || 0)}
                  className="w-full px-2 py-1.5 text-[12.5px] font-mono tabular-nums bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-gt" className="text-[10.5px] font-semibold uppercase text-[#424245]">
                    GRT/UAB
                  </label>
                  <input
                    type="checkbox"
                    checked={isFieldActive('grt')}
                    onChange={() => toggleFieldActive('grt')}
                    className="w-3 h-3 accent-[#0066cc]"
                  />
                </div>
                <input
                  id="pda-gt"
                  type="number"
                  min={100}
                  step={100}
                  value={gt}
                  onChange={(e) => setGt(Number(e.target.value) || 0)}
                  className="w-full px-2 py-1.5 text-[12.5px] font-mono tabular-nums bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-loa" className="text-[10.5px] font-semibold uppercase text-[#424245]">
                    LOA (m)
                  </label>
                  <input
                    type="checkbox"
                    checked={isFieldActive('loa')}
                    onChange={() => toggleFieldActive('loa')}
                    className="w-3 h-3 accent-[#0066cc]"
                  />
                </div>
                <input
                  id="pda-loa"
                  type="number"
                  min={20}
                  step={1}
                  value={loaM}
                  onChange={(e) => setLoaM(Number(e.target.value) || 0)}
                  className="w-full px-2 py-1.5 text-[12.5px] font-mono tabular-nums bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-beam" className="text-[10.5px] font-semibold uppercase text-[#424245]">
                    BEAM (m)
                  </label>
                  <input
                    type="checkbox"
                    checked={isFieldActive('beam')}
                    onChange={() => toggleFieldActive('beam')}
                    className="w-3 h-3 accent-[#0066cc]"
                  />
                </div>
                <input
                  id="pda-beam"
                  type="number"
                  min={5}
                  step={0.5}
                  value={beamM}
                  onChange={(e) => setBeamM(Number(e.target.value) || 0)}
                  className="w-full px-2 py-1.5 text-[12.5px] font-mono tabular-nums bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                />
              </div>
            </div>

            {/* Row 6: QUANTITY | OPS RATE / HR | PORT STAY */}
            <div className="grid grid-cols-3 gap-2">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-cargo" className="text-[10.5px] font-semibold uppercase text-[#424245]">
                    QUANTITY
                  </label>
                  <input
                    type="checkbox"
                    checked={isFieldActive('quantity')}
                    onChange={() => toggleFieldActive('quantity')}
                    className="w-3 h-3 accent-[#0066cc]"
                  />
                </div>
                <input
                  id="pda-cargo"
                  type="number"
                  min={0}
                  step={250}
                  value={cargoTons}
                  onChange={(e) => setCargoTons(Number(e.target.value) || 0)}
                  className="w-full px-2 py-1.5 text-[12.5px] font-mono tabular-nums bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-opsrate" className="text-[10.5px] font-semibold uppercase text-[#424245]">
                    OPS RATE / HR
                  </label>
                  <input
                    type="checkbox"
                    checked={isFieldActive('opsRate')}
                    onChange={() => toggleFieldActive('opsRate')}
                    className="w-3 h-3 accent-[#0066cc]"
                  />
                </div>
                <input
                  id="pda-opsrate"
                  type="number"
                  min={1}
                  step={10}
                  value={opsRateMtHr}
                  onChange={(e) => {
                    setOpsRateMtHr(Number(e.target.value) || 0);
                    setManualOpsRateLocked(true);
                  }}
                  className="w-full px-2 py-1.5 text-[12.5px] font-mono tabular-nums bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                />
                {autoRateMatch && (
                  <div className="mt-1 flex items-center justify-between gap-1 text-[10px]">
                    <span className="truncate font-medium text-[#065f46]" title={autoRateMatch.matchedLabel}>
                      {autoRateMatch.source === 'rate_sheet' ? 'Sheet' : 'Terminal'} ·{' '}
                      {autoRateMatch.opsRateMtHr} MT/hr
                    </span>
                    {opsRateMtHr !== autoRateMatch.opsRateMtHr && (
                      <button
                        type="button"
                        onClick={() => {
                          setOpsRateMtHr(autoRateMatch.opsRateMtHr);
                          setManualOpsRateLocked(false);
                          setManualPortStayHrs(null);
                        }}
                        className="text-[#0066cc] font-semibold hover:underline shrink-0"
                      >
                        {lang === 'es' ? 'Aplicar' : 'Apply'}
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-stay" className="text-[10.5px] font-semibold uppercase text-[#424245]">
                    PORT STAY
                  </label>
                  <input
                    type="checkbox"
                    checked={isFieldActive('portStay')}
                    onChange={() => toggleFieldActive('portStay')}
                    className="w-3 h-3 accent-[#0066cc]"
                  />
                </div>
                <input
                  id="pda-stay"
                  type="number"
                  min={1}
                  step={1}
                  value={effectiveStayHours}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setManualPortStayHrs(v > 0 ? v : null);
                  }}
                  className="w-full px-2 py-1.5 text-[12.5px] font-mono tabular-nums bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                />
              </div>
            </div>

            {/* Row 7: ROE & ETA */}
            <div className="pt-2.5 border-t border-[#e5e5ea] grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-fx" className="text-[10px] font-semibold uppercase text-[#6e6e73]">
                    ROE (USD/MXN)
                  </label>
                  <input
                    type="checkbox"
                    checked={isFieldActive('fxRate')}
                    onChange={() => toggleFieldActive('fxRate')}
                    className="w-3 h-3 accent-[#0066cc]"
                  />
                </div>
                <input
                  id="pda-fx"
                  type="number"
                  min={1}
                  step={0.1}
                  value={usdToMxn}
                  onChange={(e) => setUsdToMxn(Number(e.target.value) || 17)}
                  className="w-full px-2.5 py-1.5 text-[12px] font-mono tabular-nums bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pda-eta" className="text-[10px] font-semibold uppercase text-[#6e6e73]">
                    ETA
                  </label>
                  <input
                    type="checkbox"
                    checked={isFieldActive('eta')}
                    onChange={() => toggleFieldActive('eta')}
                    className="w-3 h-3 accent-[#0066cc]"
                  />
                </div>
                <input
                  id="pda-eta"
                  type="text"
                  value={eta}
                  onChange={(e) => setEta(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-[12px] font-mono bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                />
              </div>
            </div>

            {/* Collapsible Dynamic Custom Fields */}
            <div className="pt-2 border-t border-[#e5e5ea]">
              <button
                type="button"
                onClick={() => setShowCustomFields((v) => !v)}
                className="w-full flex items-center justify-between text-[12px] font-semibold text-[#1d1d1f] py-1 hover:text-[#0066cc] transition-colors"
              >
                <span>
                  {lang === 'es'
                    ? `Campos dinámicos en encabezado (${customFields.length})`
                    : `Dynamic Header Fields (${customFields.length})`}
                </span>
                {showCustomFields ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>

              {showCustomFields && (
                <div className="mt-2.5 space-y-2">
                  {customFields.map((cf) => (
                    <div
                      key={cf.id}
                      className="flex items-center gap-1.5 p-1.5 rounded-lg bg-[#f5f5f7] border border-[#e5e5ea]"
                    >
                      <input
                        type="checkbox"
                        checked={cf.active}
                        onChange={() =>
                          setCustomFields((prev) =>
                            prev.map((item) =>
                              item.id === cf.id ? { ...item, active: !item.active } : item
                            )
                          )
                        }
                        className="w-3.5 h-3.5 accent-[#0066cc] shrink-0"
                      />
                      <input
                        type="text"
                        value={cf.label}
                        onChange={(e) =>
                          setCustomFields((prev) =>
                            prev.map((item) =>
                              item.id === cf.id ? { ...item, label: e.target.value } : item
                            )
                          )
                        }
                        className="w-24 px-2 py-1 text-[11px] font-semibold bg-white border border-[#d2d2d7] rounded"
                      />
                      <input
                        type="text"
                        value={cf.value}
                        onChange={(e) =>
                          setCustomFields((prev) =>
                            prev.map((item) =>
                              item.id === cf.id ? { ...item, value: e.target.value } : item
                            )
                          )
                        }
                        className="flex-1 min-w-0 px-2 py-1 text-[11px] bg-white border border-[#d2d2d7] rounded"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setCustomFields((prev) => prev.filter((item) => item.id !== cf.id))
                        }
                        aria-label="Remove custom field"
                        className="p-1 text-[#6e6e73] hover:text-[#dc2626]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  <div className="flex flex-wrap gap-1.5">
                    <input
                      type="text"
                      value={newFieldLabel}
                      onChange={(e) => setNewFieldLabel(e.target.value)}
                      placeholder={lang === 'es' ? 'Campo (ej. BERTH)' : 'Label'}
                      className="w-24 px-2 py-1 text-[11.5px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                    />
                    <input
                      type="text"
                      value={newFieldValue}
                      onChange={(e) => setNewFieldValue(e.target.value)}
                      placeholder={lang === 'es' ? 'Valor' : 'Value'}
                      className="flex-1 min-w-[90px] px-2 py-1 text-[11.5px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                    />
                    <select
                      value={newFieldColumn}
                      onChange={(e) => setNewFieldColumn(e.target.value as 'left' | 'right')}
                      className="px-2 py-1 text-[11.5px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                    >
                      <option value="left">{lang === 'es' ? 'Izq' : 'Left'}</option>
                      <option value="right">{lang === 'es' ? 'Der' : 'Right'}</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleAddCustomField}
                      disabled={!newFieldLabel.trim()}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-medium text-white bg-[#1d1d1f] disabled:opacity-40 rounded-lg"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {lang === 'es' ? 'Agregar' : 'Add'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Live 4-Rubro PDA Tables with Expandable & Editable Sub-Services */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#e5e5ea] overflow-hidden">
            {/* Dark Header Banner */}
            <div className="p-5 sm:p-6 bg-[#042447] text-white flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#f5b400]">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#93c5fd]">
                  PROFORMA DISBURSEMENT ACCOUNT · {vesselType} · {purpose}
                </div>
                <div
                  data-testid="pda-total-usd"
                  className="mt-1 font-mono text-[28px] font-semibold tabular-nums"
                >
                  ${pda.totalUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="text-right mr-1">
                  <div className="text-[11px] text-[#93c5fd]">
                    ROE 1 USD = {usdToMxn.toFixed(2)} MXN
                  </div>
                  <div className="font-mono text-[15px] font-medium text-white tabular-nums">
                    ${pda.totalMxn.toLocaleString('en-US', { minimumFractionDigits: 2 })} MXN
                  </div>
                </div>

                {!disableDownloads && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSaveToHistoryAndSheet}
                      disabled={pdaPushLoading}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-[12.5px] font-medium text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      {pdaPushLoading
                        ? lang === 'es'
                          ? 'Guardando...'
                          : 'Saving...'
                        : editingHistoryId
                        ? lang === 'es'
                          ? 'Actualizar en Sheet'
                          : 'Update in Sheet'
                        : lang === 'es'
                        ? 'Guardar en Sheet'
                        : 'Save to Sheet'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setPdfPromptOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-[12.5px] font-medium text-white bg-[#0066cc] hover:bg-[#0077ed] rounded-xl transition-colors"
                    >
                      <FileDown className="w-4 h-4" />
                      {lang === 'es' ? 'Guardar PDF Oficial' : 'Save Official PDF'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 4-Rubro KPI Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#e5e5ea] bg-[#fafafa] border-b border-[#e5e5ea] text-[12px]">
              {catalog.rubros.map((rubro) => (
                <div key={rubro.key} className="px-4 py-2.5">
                  <div className="text-[11px] font-medium text-[#6e6e73] truncate">{rubro.title}</div>
                  <div className="font-mono font-semibold text-[#1d1d1f] tabular-nums mt-0.5">
                    ${sectionSubtotalMap[rubro.key].toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                </div>
              ))}
            </div>

            {/* Active Fields Preview Strip */}
            <div className="px-5 py-2.5 bg-[#f5f5f7] border-b border-[#e5e5ea] grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-[11.5px]">
              {isFieldActive('principal') && principal.trim() && (
                <div>
                  <span className="font-semibold text-[#6e6e73]">PRINCIPAL:</span>{' '}
                  <span className="font-medium text-[#1d1d1f]">{principal}</span>
                </div>
              )}
              {isFieldActive('invoiceNumber') && invoiceNumber.trim() && (
                <div className="font-mono">
                  <span className="font-semibold text-[#6e6e73]">INVOICE:</span>{' '}
                  <span className="font-medium text-[#1d1d1f]">{invoiceNumber}</span>
                </div>
              )}
              {isFieldActive('port') && activeArea && (
                <div className="truncate">
                  <span className="font-semibold text-[#6e6e73]">RECINTO:</span>{' '}
                  <span className="font-medium text-[#1d1d1f]">
                    {lang === 'es' ? activeArea.name : activeArea.nameEn}
                  </span>
                </div>
              )}
              {selectedTerminalMeta && (
                <div className="truncate">
                  <span className="font-semibold text-[#6e6e73]">TERMINAL:</span>{' '}
                  <span className="font-medium text-[#0066cc]">
                    {selectedTerminalMeta.name}
                  </span>
                </div>
              )}
              {isFieldActive('vesselName') && (
                <div>
                  <span className="font-semibold text-[#6e6e73]">VESSEL:</span>{' '}
                  <span className="font-medium text-[#1d1d1f]">{vesselName}</span>
                </div>
              )}
              {isFieldActive('cargo') && cargoDescription.trim() && (
                <div>
                  <span className="font-semibold text-[#6e6e73]">CARGO:</span>{' '}
                  <span className="font-medium text-[#1d1d1f]">
                    {cargoDescription}
                    {isFieldActive('quantity')
                      ? ` (${cargoTons.toLocaleString('en-US')} MT)`
                      : ''}
                  </span>
                </div>
              )}
              {(isFieldActive('grt') || isFieldActive('loa')) && (
                <div className="font-mono">
                  <span className="font-semibold text-[#6e6e73]">GRT/LOA:</span>{' '}
                  {isFieldActive('grt') ? gt.toLocaleString('en-US') : '-'} /{' '}
                  {isFieldActive('loa') ? `${loaM}m` : '-'}
                </div>
              )}
              {(isFieldActive('dwt') || isFieldActive('beam')) && (
                <div className="font-mono">
                  <span className="font-semibold text-[#6e6e73]">DWT/BEAM:</span>{' '}
                  {isFieldActive('dwt') ? dwt.toLocaleString('en-US') : '-'} /{' '}
                  {isFieldActive('beam') ? `${beamM}m` : '-'}
                </div>
              )}
              {isFieldActive('opsRate') && (
                <div className="font-mono">
                  <span className="font-semibold text-[#6e6e73]">OPS RATE:</span>{' '}
                  {opsRateMtHr.toLocaleString('en-US')} MT/HR
                </div>
              )}
              {isFieldActive('portStay') && (
                <div className="font-mono">
                  <span className="font-semibold text-[#6e6e73]">STAY:</span>{' '}
                  {Math.round(pda.effectivePortStayHours)} Hrs ({Math.max(1, Math.round(pda.effectivePortStayHours / 24))} Days)
                </div>
              )}
              {isFieldActive('eta') && eta.trim() && (
                <div className="font-mono">
                  <span className="font-semibold text-[#6e6e73]">ETA:</span> {eta}
                </div>
              )}
              {customFields
                .filter((cf) => cf.active)
                .map((cf) => (
                  <div key={cf.id}>
                    <span className="font-semibold text-[#6e6e73]">{cf.label}:</span>{' '}
                    <span className="font-medium text-[#1d1d1f]">{cf.value}</span>
                  </div>
                ))}
            </div>

            {/* 4 Separate Charge Rubro Tables */}
            <div className="divide-y divide-[#e5e5ea]">
              {catalog.rubros.map((rubro) => {
                const rubroTariffs = applicableTariffs.filter((t) => {
                  const effSec = normalizeChargeSection(
                    tariffSectionOverrides[t.id] ?? inferChargeSection(t)
                  );
                  return effSec === rubro.key;
                });

                const otherRubroTariffs = applicableTariffs.filter((t) => {
                  const effSec = normalizeChargeSection(
                    tariffSectionOverrides[t.id] ?? inferChargeSection(t)
                  );
                  return effSec !== rubro.key;
                });

                return (
                  <div key={rubro.key} className="bg-white">
                    {/* Rubro Navy Header */}
                    <div className="px-4 py-2.5 bg-[#0b1f33] text-white flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[12.5px] font-semibold tracking-wide">
                          {rubro.title}
                        </span>
                        <span className="ml-2 text-[11px] text-[#93c5fd] hidden sm:inline">
                          {lang === 'es' ? rubro.subtitleEs : rubro.subtitleEn}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[12.5px] font-semibold tabular-nums">
                          ${sectionSubtotalMap[rubro.key].toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                        </span>
                        {!disableDownloads && (
                          <button
                            type="button"
                            onClick={() => openSectionAdder(rubro.key)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                            {lang === 'es' ? 'Agregar / mover' : 'Add / move'}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Per-Rubro Inline Adder / Move Drawer */}
                    {activeAdderSection === rubro.key && !disableDownloads && (
                      <div className="p-4 bg-[#f5f5f7] border-b border-[#e5e5ea] space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="inline-flex p-0.5 bg-white border border-[#d2d2d7] rounded-lg text-[11.5px]">
                            <button
                              type="button"
                              onClick={() => setAdderMode('create')}
                              className={`px-3 py-1 rounded-md font-medium ${
                                adderMode === 'create'
                                  ? 'bg-[#042447] text-white'
                                  : 'text-[#424245]'
                              }`}
                            >
                              {lang === 'es'
                                ? `Crear nuevo en ${rubro.title}`
                                : `Create new in ${rubro.title}`}
                            </button>
                            <button
                              type="button"
                              onClick={() => setAdderMode('move')}
                              className={`px-3 py-1 rounded-md font-medium ${
                                adderMode === 'move'
                                  ? 'bg-[#042447] text-white'
                                  : 'text-[#424245]'
                              }`}
                            >
                              {lang === 'es'
                                ? `Mover concepto existente (${otherRubroTariffs.length})`
                                : `Move existing concept (${otherRubroTariffs.length})`}
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveAdderSection(null)}
                            className="text-[11.5px] font-medium text-[#6e6e73] hover:text-[#1d1d1f]"
                          >
                            {lang === 'es' ? 'Cerrar' : 'Close'}
                          </button>
                        </div>

                        {adderMode === 'move' ? (
                          <div className="space-y-2">
                            <p className="text-[11.5px] text-[#424245]">
                              {lang === 'es'
                                ? `Selecciona cualquier servicio del puerto (ej. Lancha) para reasignarlo a ${rubro.title}:`
                                : `Select any port tariff (e.g. Launch Service) to reassign it to ${rubro.title}:`}
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto">
                              {otherRubroTariffs.map((t) => {
                                const currentSec = normalizeChargeSection(
                                  tariffSectionOverrides[t.id] ?? inferChargeSection(t)
                                );
                                return (
                                  <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => {
                                      handleAssignTariffSection(t.id, rubro.key);
                                      setActiveAdderSection(null);
                                    }}
                                    className="flex items-center justify-between gap-2 px-3 py-2 text-left bg-white hover:bg-[#eef6ff] border border-[#d2d2d7] rounded-lg text-[12px] transition-colors"
                                  >
                                    <span className="font-medium text-[#1d1d1f] truncate">
                                      {lang === 'es' ? t.concept : t.conceptEn}
                                    </span>
                                    <span className="text-[10.5px] font-mono text-[#6e6e73] shrink-0">
                                      {currentSec} → {rubro.key}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          onAddTariffConcept && (
                            <form onSubmit={handleAddQuickConcept} className="space-y-2.5">
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <input
                                  type="text"
                                  required
                                  value={qcConcept}
                                  onChange={(e) => setQcConcept(e.target.value)}
                                  placeholder={lang === 'es' ? 'Nombre del concepto' : 'Concept name'}
                                  className="px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                                />
                                <input
                                  type="text"
                                  value={qcProvider}
                                  onChange={(e) => setQcProvider(e.target.value)}
                                  placeholder={lang === 'es' ? 'Proveedor' : 'Provider'}
                                  className="px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                                />
                                <select
                                  value={qcSection}
                                  onChange={(e) => setQcSection(e.target.value as PdaChargeSection)}
                                  className="px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                                >
                                  {catalog.rubros.map((r) => (
                                    <option key={r.key} value={r.key}>
                                      {r.title}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                                <select
                                  value={qcFormulaType}
                                  onChange={(e) => setQcFormulaType(e.target.value as PdaFormulaType)}
                                  className="col-span-2 px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                                >
                                  {(Object.keys(FORMULA_LABELS) as PdaFormulaType[]).map((ft) => (
                                    <option key={ft} value={ft}>
                                      {FORMULA_LABELS[ft]}
                                    </option>
                                  ))}
                                </select>
                                <input
                                  type="number"
                                  step="0.01"
                                  value={qcRate}
                                  onChange={(e) => setQcRate(Number(e.target.value) || 0)}
                                  placeholder="Rate"
                                  className="px-2.5 py-1.5 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                                />
                                <select
                                  value={qcCurrency}
                                  onChange={(e) => setQcCurrency(e.target.value as 'USD' | 'MXN')}
                                  className="px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                                >
                                  <option value="USD">USD</option>
                                  <option value="MXN">MXN</option>
                                </select>
                                <input
                                  type="number"
                                  min={0}
                                  max={30}
                                  value={qcVatPct}
                                  onChange={(e) => setQcVatPct(Number(e.target.value) || 0)}
                                  placeholder="IVA %"
                                  title="IVA %"
                                  className="px-2.5 py-1.5 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                                />
                              </div>

                              {qcFormulaType === 'custom_expression' && (
                                <div className="space-y-1.5">
                                  <input
                                    type="text"
                                    value={qcCustomExpr}
                                    onChange={(e) => setQcCustomExpr(e.target.value)}
                                    placeholder="Ej: (grt * rate + basefixed) * vat"
                                    className="w-full px-2.5 py-1.5 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                                  />
                                  <div className="flex flex-wrap gap-1 items-center text-[10.5px] text-[#6e6e73]">
                                    <span>{lang === 'es' ? 'Variables:' : 'Vars:'}</span>
                                    {['grt', 'loa', 'dwt', 'cargotons', 'portstayhours', 'days', 'movements', 'tugscount', 'tughours', 'rate', 'basefixed', 'vat', 'fx'].map(
                                      (vName) => (
                                        <button
                                          key={vName}
                                          type="button"
                                          onClick={() =>
                                            setQcCustomExpr((prev) =>
                                              prev ? `${prev} ${vName}` : vName
                                            )
                                          }
                                          className="px-1.5 py-0.5 font-mono bg-[#f5f5f7] hover:bg-[#e5e5ea] border border-[#d2d2d7] rounded text-[#042447]"
                                        >
                                          {vName}
                                        </button>
                                      )
                                    )}
                                  </div>
                                </div>
                              )}

                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <select
                                    value={qcVesselScope}
                                    onChange={(e) =>
                                      setQcVesselScope(e.target.value as PdaVesselType | 'ALL')
                                    }
                                    className="px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                                  >
                                    <option value="ALL">
                                      {lang === 'es' ? 'Aplica a todos los buques' : 'Applies to ALL vessels'}
                                    </option>
                                    {catalog.vesselTypes.map((vt) => (
                                      <option key={vt} value={vt}>
                                        {lang === 'es' ? `Solo: ${vt}` : `Only: ${vt}`}
                                      </option>
                                    ))}
                                  </select>
                                  <select
                                    value={qcTerminalId}
                                    onChange={(e) => setQcTerminalId(e.target.value)}
                                    className="px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                                  >
                                    <option value="ALL">
                                      {lang === 'es' ? 'Todas las terminales' : 'All terminals'}
                                    </option>
                                    {terminalOptions.map((opt) => (
                                      <option key={opt.id} value={opt.id}>
                                        {opt.kind === 'concessionaire' ? `↳ ${opt.name}` : opt.name}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <button
                                  type="submit"
                                  className="px-3.5 py-1.5 text-[12px] font-medium text-white bg-[#0066cc] rounded-lg"
                                >
                                  {lang === 'es' ? 'Guardar en este rubro' : 'Save to section'}
                                </button>
                              </div>
                            </form>
                          )
                        )}
                      </div>
                    )}

                    {/* Englobed Table Rows + Inline Expandable Sub-Services */}
                    {rubroTariffs.length === 0 ? (
                      <div className="px-4 py-4 text-[12px] text-[#6e6e73]">
                        {lang === 'es'
                          ? 'Sin conceptos asignados actualmente en este rubro. Usa "+ Agregar / mover" arriba para agregar o trasladar servicios.'
                          : 'No active concepts assigned to this section yet. Use "+ Add / move" above to add or assign services.'}
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-[12.5px]">
                          <thead>
                            <tr className="bg-[#f5f5f7] border-b border-[#e5e5ea] text-[11px] text-[#6e6e73]">
                              <th className="py-2 pl-4 pr-2 font-semibold w-8">Act</th>
                              <th className="py-2 px-2 font-semibold">
                                {lang === 'es' ? 'Concepto (pulsa para editar/desglose)' : 'Service (click to expand & edit)'}
                              </th>
                              <th className="py-2 px-3 font-semibold text-right w-32">Amount USD</th>
                              <th className="py-2 px-4 font-semibold">Remarks</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#e5e5ea]">
                            {rubroTariffs.map((t) => {
                              const included = !excludedTariffIds.includes(t.id);
                              const activeLine = activeLineMap.get(t.id);
                              const previewLine = previewLineMap.get(t.id);
                              const displayLine = activeLine ?? previewLine;
                              const amt = activeLine ? activeLine.amountUsd : previewLine?.amountUsd ?? 0;
                              const isExpanded = Boolean(expandedTariffIds[t.id]);
                              const subBreakdown = displayLine?.subBreakdown;
                              const hasSubItems = Boolean(subBreakdown && subBreakdown.length > 0);
                              const currentOverrideRate = tariffRateOverrides[t.id]?.rate;
                              const currentVat =
                                tariffRateOverrides[t.id]?.vatRate ?? t.vatRate ?? 0;

                              return (
                                <FragmentRows
                                  key={t.id}
                                  tariff={t}
                                  catalog={catalog}
                                  terminalOptions={terminalOptions}
                                  included={included}
                                  isExpanded={isExpanded}
                                  amt={amt}
                                  remarks={displayLine?.remarks ?? (lang === 'es' ? t.notes : t.notesEn ?? t.notes)}
                                  rubroKey={rubro.key}
                                  hasSubItems={hasSubItems}
                                  subBreakdown={subBreakdown}
                                  currentOverrideRate={currentOverrideRate}
                                  currentVat={currentVat}
                                  lang={lang}
                                  disableDownloads={disableDownloads}
                                  canEditStructure={Boolean(!disableDownloads && onUpdateTariffConcept)}
                                  onToggleInclude={() =>
                                    setExcludedTariffIds((prev) =>
                                      prev.includes(t.id)
                                        ? prev.filter((id) => id !== t.id)
                                        : [...prev, t.id]
                                    )
                                  }
                                  onToggleExpand={() => toggleExpandTariff(t.id)}
                                  onChangeSubQty={(subId, qty) => setSubQty(t.id, subId, qty)}
                                  onChangeSubRate={(subId, rate) => setSubRateOverride(t.id, subId, rate)}
                                  onEditSubItem={(subId, patch) =>
                                    handleEditSubItemInTariff(t, subId, patch)
                                  }
                                  onAddSubItem={(payload) => handleAddSubItemToTariff(t, payload)}
                                  onRemoveSubItem={(subId) => handleRemoveSubItemFromTariff(t, subId)}
                                  onChangeBaseRate={(rate) => setTariffBaseRateOverride(t.id, rate)}
                                  onChangeVatOverride={(vatRate) => setTariffVatOverride(t.id, vatRate)}
                                  onChangeSection={(sec) => handleAssignTariffSection(t.id, sec)}
                                  onUpdateTariff={(patch) => onUpdateTariffConcept?.(t.id, patch)}
                                  onDeleteTariff={
                                    onDeleteTariffConcept
                                      ? () => onDeleteTariffConcept(t.id)
                                      : undefined
                                  }
                                />
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Grand Total Estimate Bar aligned with ISS Navy & Gold Page Palette */}
            <div className="px-5 py-3.5 bg-[#042447] border-t-2 border-[#f5b400] flex flex-wrap items-center justify-between gap-2 text-white">
              <div>
                <span className="font-display font-bold text-[14px] tracking-wide">
                  Grand Total Estimate:
                </span>
                {isFieldActive('fxRate') && (
                  <span className="ml-2 text-[11px] font-mono text-[#93c5fd] tabular-nums">
                    (ROE {usdToMxn.toFixed(2)} · $
                    {pda.totalMxn.toLocaleString('en-US', { minimumFractionDigits: 2 })} MXN)
                  </span>
                )}
              </div>
              <span className="font-mono font-bold text-[16px] text-white tabular-nums">
                USD ${pda.totalUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div className="px-5 py-3 bg-[#f5f5f7] border-t border-[#e5e5ea] text-[12px] text-[#6e6e73]">
              {lang === 'es'
                ? 'Haz clic en cualquier servicio para desplegar sus sub-servicios, editar su nombre/fórmula/categoría/IVA, agregar más valores o reasignarlo a otro rubro.'
                : 'Click any line item to expand its sub-services, edit concept/formula/category/VAT, add breakdown values, or reassign between rubros.'}
            </div>
          </div>
        </div>

        {/* Monthly PDA Registry, Sheet Sync & Rapid Re-Edit */}
        <div className="mt-10 bg-white rounded-2xl border border-[#e5e5ea] overflow-hidden">
          <div className="px-6 py-5 border-b border-[#e5e5ea] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#eef6ff] border border-[#cde3ff] flex items-center justify-center shrink-0 text-[#0066cc]">
                <History className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-[16px] font-semibold text-[#1d1d1f]">
                  {lang === 'es'
                    ? 'Historial de PDAs (Ver, Reabrir en Formulario y Editar)'
                    : 'PDA History (Inspect, Reopen in Form & Edit)'}
                </h3>
                <p className="text-[12.5px] text-[#6e6e73] mt-0.5">
                  {lang === 'es'
                    ? 'Cada PDA guardada o sincronizada con tu Google Sheet conserva todos sus parámetros, desplegables, sub-servicios y rubros para volverla a abrir y modificar al instante.'
                    : 'Every saved or Sheet-synced PDA preserves all inputs, dropdowns, sub-services & rubros to reopen and edit in one click.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={historyPortFilter}
                onChange={(e) =>
                  setHistoryPortFilter(e.target.value as 'THIS_PORT' | 'ALL')
                }
                aria-label={lang === 'es' ? 'Filtrar historial por puerto' : 'Filter history by port'}
                className="px-2.5 py-1.5 text-[12.5px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-xl text-[#1d1d1f]"
              >
                <option value="ALL">
                  {lang === 'es' ? 'Todos los puertos' : 'All ports'}
                </option>
                <option value="THIS_PORT">
                  {lang === 'es' ? `Solo ${port.shortCode}` : `Only ${port.shortCode}`}
                </option>
              </select>

              <div className="flex items-center gap-1.5 bg-[#f5f5f7] border border-[#d2d2d7] rounded-xl px-2.5 py-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#6e6e73]" />
                <select
                  value={historyMonthFilter}
                  onChange={(e) => setHistoryMonthFilter(e.target.value)}
                  aria-label={lang === 'es' ? 'Filtrar PDAs por mes' : 'Filter PDAs by month'}
                  className="text-[12.5px] font-mono bg-transparent text-[#1d1d1f] focus:outline-none"
                >
                  <option value="ALL">
                    {lang === 'es' ? `Todos (${pdaHistory.length})` : `All (${pdaHistory.length})`}
                  </option>
                  {historyGroups.map((g) => (
                    <option key={g.monthKey} value={g.monthKey}>
                      {g.monthKey} ({g.records.length} · ${g.totalUsd.toLocaleString('en-US')})
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder={lang === 'es' ? 'Buscar buque, carga o archivo...' : 'Search vessel or file...'}
                className="px-3 py-1.5 text-[12.5px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-xl"
              />
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="px-6 py-8 text-center text-[13px] text-[#6e6e73]">
              {lang === 'es'
                ? 'Aún no hay PDAs guardadas con este filtro. Usa "Guardar en Sheet" o "Guardar PDF Oficial" arriba para registrar tu primera PDA.'
                : 'No PDAs match this filter yet. Click "Save to Sheet" or "Save Official PDF" above to archive your first PDA.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[#f5f5f7] border-b border-[#e5e5ea] text-[12px] text-[#6e6e73]">
                    <th className="py-2.5 px-5 font-medium">{lang === 'es' ? 'Fecha / Estado' : 'Date / Sync'}</th>
                    <th className="py-2.5 px-4 font-medium">{lang === 'es' ? 'Referencia / Principal' : 'Reference / Principal'}</th>
                    <th className="py-2.5 px-4 font-medium">{lang === 'es' ? 'Buque / Puerto' : 'Vessel / Port'}</th>
                    <th className="py-2.5 px-4 font-medium">{lang === 'es' ? 'Carga / Propósito' : 'Cargo / Purpose'}</th>
                    <th className="py-2.5 px-4 font-medium text-right">Total USD</th>
                    <th className="py-2.5 px-5 font-medium text-right">{lang === 'es' ? 'Acciones' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5ea]">
                  {filteredHistory.map((rec) => {
                    const isLoaded = editingHistoryId === rec.id;
                    const isConfirmDel = confirmDeleteHistoryId === rec.id;
                    const portLabel =
                      allPorts?.find((p) => p.id === rec.portId)?.shortCode ??
                      rec.portId.toUpperCase();
                    return (
                      <tr key={rec.id} className={isLoaded ? 'bg-[#eef6ff]/50' : ''}>
                        <td className="py-3 px-5 font-mono text-[12px] text-[#424245]">
                          <div className="font-semibold text-[#1d1d1f]">{rec.monthKey}</div>
                          <div className="text-[11px] text-[#6e6e73]">
                            {rec.updatedAt.slice(0, 16).replace('T', ' ')}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[10.5px]">
                            {rec.sheetSyncedAt && (
                              <span className="text-[#065f46] font-semibold">Sheet OK</span>
                            )}
                            {rec.driveFileUrl && (
                              <a
                                href={rec.driveFileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-0.5 text-[#0066cc] hover:underline font-sans font-medium"
                              >
                                Drive PDF <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-mono text-[12px] font-medium text-[#0066cc]">
                            {rec.filename}
                          </div>
                          {rec.input.principal && (
                            <div className="text-[11px] text-[#6e6e73] truncate max-w-[200px]">
                              {rec.input.principal}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#1d1d1f]">{rec.vesselName}</div>
                          <div className="text-[11px] text-[#6e6e73]">
                            {portLabel} · {rec.vesselType}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-[12.5px] text-[#424245]">
                          {rec.cargoDescription} · {rec.cargoTons.toLocaleString('en-US')} MT
                          <div className="text-[11px] font-mono text-[#6e6e73]">{rec.purpose}</div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#1d1d1f]">
                          <div>${rec.totalUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                          {(rec.portChargesUsd !== undefined ||
                            rec.agencyChargesUsd !== undefined) && (
                            <div className="text-[10px] font-normal text-[#6e6e73]">
                              P ${(rec.portChargesUsd ?? 0).toFixed(0)} · A $
                              {(rec.agencyChargesUsd ?? 0).toFixed(0)}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-5 text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingHistoryRecord(rec)}
                              title={lang === 'es' ? 'Ver detalle de PDA' : 'Inspect PDA details'}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11.5px] font-medium text-[#1d1d1f] bg-[#f5f5f7] hover:bg-[#e5e5ea] border border-[#d2d2d7] rounded-lg transition-colors"
                            >
                              <Eye className="w-3 h-3" />
                              {lang === 'es' ? 'Ver' : 'View'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleLoadHistoryRecord(rec)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11.5px] font-medium text-[#0066cc] bg-[#eef6ff] hover:bg-[#dcebff] border border-[#cde3ff] rounded-lg transition-colors"
                            >
                              <Pencil className="w-3 h-3" />
                              {lang === 'es' ? 'Abrir y Editar' : 'Reopen & Edit'}
                            </button>
                            {!disableDownloads && (
                              <button
                                type="button"
                                onClick={() => handleCopyHistoryRowTsv(rec)}
                                title={lang === 'es' ? 'Copiar fila para Google Sheet' : 'Copy row for Google Sheet'}
                                className="inline-flex items-center gap-1 px-2 py-1.5 text-[11px] font-medium text-[#424245] bg-white hover:bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                              >
                                {copiedRowId === rec.id ? (
                                  <Check className="w-3 h-3 text-[#065f46]" />
                                ) : (
                                  <ClipboardCopy className="w-3 h-3" />
                                )}
                              </button>
                            )}
                            {!disableDownloads && onDeletePdaHistoryRecord && (
                              isConfirmDel ? (
                                <span className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onDeletePdaHistoryRecord(rec.id);
                                      setConfirmDeleteHistoryId(null);
                                      if (editingHistoryId === rec.id) {
                                        setEditingHistoryId(null);
                                        setLoadedHistoryBanner(null);
                                      }
                                    }}
                                    className="px-2 py-1 text-[11px] font-semibold text-white bg-[#dc2626] rounded"
                                  >
                                    {lang === 'es' ? 'Confirmar' : 'Confirm'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteHistoryId(null)}
                                    className="px-1.5 py-1 text-[11px] text-[#6e6e73]"
                                  >
                                    ×
                                  </button>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteHistoryId(rec.id)}
                                  title={lang === 'es' ? 'Eliminar registro' : 'Delete record'}
                                  className="p-1.5 text-[#6e6e73] hover:text-[#dc2626] rounded-lg"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Shared Master Tariff Table */}
        <div className="mt-10 bg-white rounded-2xl border border-[#e5e5ea] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#e5e5ea] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-[16px] font-semibold text-[#1d1d1f]">
                {lang === 'es'
                  ? 'Catálogo maestro de tarifas, fórmulas editables y alcance por embarcación'
                  : 'Master Tariff Catalog, Editable Formulas & Vessel Scope'}
              </h3>
              <p className="text-[11.5px] text-[#6e6e73]">
                {lang === 'es'
                  ? 'Haz clic en "Editar fórmula" en cualquier tarifa para modificar su fórmula matemática, tarifa base, cuota fija o IVA al instante.'
                  : 'Click "Edit formula" on any tariff to adjust its formula, base rate, fixed fee, or VAT immediately.'}
              </p>
            </div>
            <span className="text-[12px] text-[#6e6e73]">
              {portTariffs.length} {lang === 'es' ? 'conceptos registrados' : 'registered items'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#f5f5f7] border-b border-[#e5e5ea] text-[12px] text-[#6e6e73]">
                  <th className="py-3 px-5 font-medium">
                    {lang === 'es' ? 'Código' : 'Code'}
                  </th>
                  <th className="py-3 px-4 font-medium">
                    {lang === 'es' ? 'Concepto' : 'Concept'}
                  </th>
                  <th className="py-3 px-4 font-medium">
                    Terminal
                  </th>
                  <th className="py-3 px-4 font-medium">
                    {lang === 'es' ? 'Fórmula / Rubro' : 'Formula / Section'}
                  </th>
                  <th className="py-3 px-4 font-medium">
                    {lang === 'es' ? 'Buques aplicables' : 'Vessel Scope'}
                  </th>
                  <th className="py-3 px-4 font-medium text-right">
                    {lang === 'es' ? 'Tarifa base' : 'Base Rate'}
                  </th>
                  <th className="py-3 px-4 font-medium">
                    {lang === 'es' ? 'Vigencia / IVA' : 'Effective / VAT'}
                  </th>
                  {!disableDownloads && onUpdateTariffConcept && (
                    <th className="py-3 px-5 font-medium text-right">
                      {lang === 'es' ? 'Fórmula' : 'Formula'}
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e5ea]">
                {portTariffs.map((t) => {
                  const effSec = normalizeChargeSection(
                    tariffSectionOverrides[t.id] ?? inferChargeSection(t)
                  );
                  const secLabel =
                    catalog.rubros.find((r) => r.key === effSec)?.title ?? 'Port Charges';
                  const termLabel =
                    t.terminalName ||
                    (t.terminalId && t.terminalId !== 'ALL'
                      ? terminalOptions.find((o) => o.id === t.terminalId)?.name ??
                        t.terminalId
                      : lang === 'es'
                      ? 'Todas'
                      : 'All');
                  const isEditingFormula = editingMasterTariffId === t.id;
                  return (
                    <Fragment key={t.id}>
                      <tr className={!t.active ? 'opacity-50' : isEditingFormula ? 'bg-[#f8fbff]' : ''}>
                        <td className="py-3 px-5 font-mono text-[12px] text-[#424245]">{t.code}</td>
                        <td className="py-3 px-4 font-medium text-[#1d1d1f]">
                          {lang === 'es' ? t.concept : t.conceptEn}
                          <div className="text-[11px] font-normal text-[#6e6e73]">
                            {t.provider}
                            {t.subItems && t.subItems.length > 0
                              ? ` · ${t.subItems.length} ${
                                  lang === 'es' ? 'sub-servicios' : 'sub-services'
                                }`
                              : ''}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-[12px] text-[#1d1d1f]">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${
                              t.terminalId && t.terminalId !== 'ALL'
                                ? 'bg-[#eef6ff] text-[#0066cc] border border-[#cde3ff]'
                                : 'bg-[#f5f5f7] text-[#6e6e73]'
                            }`}
                          >
                            {termLabel}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[12px] text-[#424245]">
                          <div>
                            {t.formulaType
                              ? FORMULA_LABELS[t.formulaType]
                              : lang === 'es'
                              ? UNIT_LABELS[t.unit].es
                              : UNIT_LABELS[t.unit].en}
                          </div>
                          {t.formulaType === 'custom_expression' && t.customFormula && (
                            <div className="text-[10.5px] font-mono text-[#065f46] truncate max-w-[220px]">
                              = {t.customFormula}
                            </div>
                          )}
                          <div className="text-[11px] font-mono text-[#0066cc]">{secLabel}</div>
                        </td>
                        <td className="py-3 px-4 text-[12px] text-[#424245]">
                          {!t.applicableVesselTypes || t.applicableVesselTypes === 'ALL'
                            ? lang === 'es'
                              ? 'Todos los buques'
                              : 'All vessels'
                            : t.applicableVesselTypes.join(', ')}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                          {t.rate.toFixed(2)} {t.currency}
                        </td>
                        <td className="py-3 px-4 text-[12px] text-[#6e6e73]">
                          {t.effectiveFrom} · IVA {Math.round((t.vatRate ?? 0) * 100)}%
                        </td>
                        {!disableDownloads && onUpdateTariffConcept && (
                          <td className="py-3 px-5 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                setEditingMasterTariffId(isEditingFormula ? null : t.id)
                              }
                              className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-medium rounded-lg border transition-colors ${
                                isEditingFormula
                                  ? 'bg-[#042447] text-white border-[#042447]'
                                  : 'bg-[#f5f5f7] hover:bg-[#e5e5ea] text-[#1d1d1f] border-[#d2d2d7]'
                              }`}
                            >
                              <Pencil className="w-3 h-3" />
                              {isEditingFormula
                                ? lang === 'es'
                                  ? 'Listo'
                                  : 'Done'
                                : lang === 'es'
                                ? 'Editar fórmula'
                                : 'Edit formula'}
                            </button>
                          </td>
                        )}
                      </tr>
                      {isEditingFormula && onUpdateTariffConcept && (
                        <tr className="bg-[#f8fbff]">
                          <td colSpan={8} className="px-5 py-4 border-t border-[#dbeafe]">
                            <div className="space-y-3">
                              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                                <div className="sm:col-span-4">
                                  <label className="block text-[10.5px] font-semibold uppercase text-[#424245] mb-1">
                                    {lang === 'es' ? 'Tipo de Fórmula' : 'Formula Type'}
                                  </label>
                                  <select
                                    value={t.formulaType ?? 'standard'}
                                    onChange={(e) =>
                                      onUpdateTariffConcept(t.id, {
                                        formulaType: e.target.value as PdaFormulaType,
                                      })
                                    }
                                    className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                                  >
                                    {(Object.keys(FORMULA_LABELS) as PdaFormulaType[]).map(
                                      (ft) => (
                                        <option key={ft} value={ft}>
                                          {FORMULA_LABELS[ft]}
                                        </option>
                                      )
                                    )}
                                  </select>
                                </div>

                                <div className="sm:col-span-2">
                                  <label className="block text-[10.5px] font-semibold uppercase text-[#424245] mb-1">
                                    {lang === 'es' ? 'Tarifa Base' : 'Base Rate'}
                                  </label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    value={t.rate}
                                    onChange={(e) =>
                                      onUpdateTariffConcept(t.id, {
                                        rate: Math.max(0, Number(e.target.value) || 0),
                                      })
                                    }
                                    className="w-full px-2.5 py-1.5 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                                  />
                                </div>

                                <div className="sm:col-span-2">
                                  <label className="block text-[10.5px] font-semibold uppercase text-[#424245] mb-1">
                                    {lang === 'es' ? 'Cuota Fija' : 'Fixed Base'}
                                  </label>
                                  <input
                                    type="number"
                                    step="1"
                                    value={t.baseFixed ?? 0}
                                    onChange={(e) =>
                                      onUpdateTariffConcept(t.id, {
                                        baseFixed: Math.max(0, Number(e.target.value) || 0),
                                      })
                                    }
                                    className="w-full px-2.5 py-1.5 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                                  />
                                </div>

                                <div className="sm:col-span-2">
                                  <label className="block text-[10.5px] font-semibold uppercase text-[#424245] mb-1">
                                    {lang === 'es' ? 'Moneda' : 'Currency'}
                                  </label>
                                  <select
                                    value={t.currency}
                                    onChange={(e) =>
                                      onUpdateTariffConcept(t.id, {
                                        currency: e.target.value as 'USD' | 'MXN',
                                      })
                                    }
                                    className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                                  >
                                    <option value="USD">USD</option>
                                    <option value="MXN">MXN</option>
                                  </select>
                                </div>

                                <div className="sm:col-span-2">
                                  <label className="block text-[10.5px] font-semibold uppercase text-[#424245] mb-1">
                                    IVA %
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    max={30}
                                    step={1}
                                    value={Math.round((t.vatRate ?? 0) * 100)}
                                    onChange={(e) =>
                                      onUpdateTariffConcept(t.id, {
                                        vatRate: Math.max(0, (Number(e.target.value) || 0) / 100),
                                      })
                                    }
                                    className="w-full px-2.5 py-1.5 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-lg"
                                  />
                                </div>
                              </div>

                              {t.formulaType === 'custom_expression' && (
                                <div className="space-y-1.5">
                                  <label className="block text-[10.5px] font-semibold uppercase text-[#042447]">
                                    {lang === 'es'
                                      ? 'Expresión Matemática Personalizada'
                                      : 'Custom Mathematical Expression'}
                                  </label>
                                  <input
                                    type="text"
                                    value={t.customFormula ?? ''}
                                    onChange={(e) =>
                                      onUpdateTariffConcept(t.id, {
                                        customFormula: e.target.value,
                                      })
                                    }
                                    placeholder="Ej: (grt * rate + basefixed) * vat"
                                    className="w-full px-3 py-2 text-[12.5px] font-mono bg-white border border-[#93c5fd] rounded-lg"
                                  />
                                  <div className="flex flex-wrap gap-1 items-center text-[10.5px] text-[#6e6e73]">
                                    <span>{lang === 'es' ? 'Insertar variable:' : 'Insert var:'}</span>
                                    {['grt', 'loa', 'dwt', 'cargotons', 'portstayhours', 'days', 'movements', 'tugscount', 'tughours', 'rate', 'basefixed', 'vat', 'fx'].map(
                                      (vName) => (
                                        <button
                                          key={vName}
                                          type="button"
                                          onClick={() =>
                                            onUpdateTariffConcept(t.id, {
                                              customFormula: t.customFormula
                                                ? `${t.customFormula} ${vName}`
                                                : vName,
                                            })
                                          }
                                          className="px-1.5 py-0.5 font-mono bg-white hover:bg-[#eef6ff] border border-[#cbd5e1] rounded text-[#042447]"
                                        >
                                          {vName}
                                        </button>
                                      )
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* PDF Filename Prompt Modal */}
      {!disableDownloads && (
        <FilenamePromptModal
          open={pdfPromptOpen}
          defaultFilename={prefilledPdfName ?? defaultPdaFilename}
          title={lang === 'es' ? 'Nombrar y guardar PDA Oficial en PDF' : 'Name and save Official PDA PDF'}
          subtitle={
            lang === 'es'
              ? 'Descarga el PDF oficial en tu equipo, súbelo automáticamente a tu carpeta de Google Drive y registra la PDA en tu Hoja de Google Sheets e Historial.'
              : 'Downloads the official PDF locally, uploads it to your Google Drive folder, and logs the PDA in your Google Sheet & History.'
          }
          lang={lang}
          onConfirm={handleConfirmPdaPdf}
          onClose={() => {
            setPrefilledPdfName(null);
            setPdfPromptOpen(false);
          }}
        />
      )}

      {/* Inspect Historical PDA Detail Modal */}
      {viewingHistoryRecord && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#e5e5ea] max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 bg-[#042447] text-white flex items-center justify-between border-b-2 border-[#f5b400]">
              <div>
                <div className="text-[11px] font-mono text-[#93c5fd]">
                  {viewingHistoryRecord.monthKey} · {viewingHistoryRecord.vesselType} ·{' '}
                  {viewingHistoryRecord.purpose}
                </div>
                <h4 className="font-display text-[17px] font-semibold">
                  {viewingHistoryRecord.vesselName} — {viewingHistoryRecord.filename}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setViewingHistoryRecord(null)}
                className="p-1.5 text-white/80 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-[13px]">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-[#f5f5f7] border border-[#e5e5ea]">
                  <div className="text-[10.5px] uppercase text-[#6e6e73]">Principal</div>
                  <div className="font-medium text-[#1d1d1f] truncate">
                    {viewingHistoryRecord.input.principal || 'TBA'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#f5f5f7] border border-[#e5e5ea]">
                  <div className="text-[10.5px] uppercase text-[#6e6e73]">Carga / Ton</div>
                  <div className="font-medium text-[#1d1d1f]">
                    {viewingHistoryRecord.cargoDescription} ·{' '}
                    {viewingHistoryRecord.cargoTons.toLocaleString('en-US')} MT
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#f5f5f7] border border-[#e5e5ea]">
                  <div className="text-[10.5px] uppercase text-[#6e6e73]">GRT / LOA</div>
                  <div className="font-mono font-medium text-[#1d1d1f]">
                    {viewingHistoryRecord.input.gt.toLocaleString('en-US')} /{' '}
                    {viewingHistoryRecord.input.loaM} m
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#eef6ff] border border-[#cde3ff]">
                  <div className="text-[10.5px] uppercase text-[#0066cc]">Total Estimado</div>
                  <div className="font-mono font-bold text-[#042447]">
                    ${viewingHistoryRecord.totalUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                  </div>
                </div>
              </div>

              {viewingHistoryRecord.lineItemsSnapshot &&
              viewingHistoryRecord.lineItemsSnapshot.length > 0 ? (
                <div className="border border-[#e5e5ea] rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-[12px]">
                    <thead>
                      <tr className="bg-[#f5f5f7] border-b border-[#e5e5ea] text-[#6e6e73]">
                        <th className="py-2 px-4 font-semibold">Rubro</th>
                        <th className="py-2 px-3 font-semibold">Concepto</th>
                        <th className="py-2 px-3 font-semibold text-right">USD</th>
                        <th className="py-2 px-4 font-semibold">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e5e5ea]">
                      {viewingHistoryRecord.lineItemsSnapshot.map((line) => (
                        <tr key={line.tariffId}>
                          <td className="py-2 px-4 font-mono text-[11px] uppercase text-[#6e6e73]">
                            {rubroTitlesMap[line.chargeSection] ?? line.chargeSection}
                          </td>
                          <td className="py-2 px-3 font-medium text-[#1d1d1f]">
                            {lang === 'es' ? line.concept : line.conceptEn}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold">
                            ${line.amountUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-2 px-4 text-[11px] text-[#424245]">
                            {line.remarks}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-[12.5px] text-[#6e6e73]">
                  {lang === 'es'
                    ? 'Haz clic en "Abrir en Formulario" para recalcular el desglose completo con el tarifario vigente y modificar cualquier concepto.'
                    : 'Click "Reopen in Form" to recalculate the full line-item breakdown and edit any parameter.'}
                </p>
              )}
            </div>

            <div className="px-6 py-4 bg-[#f5f5f7] border-t border-[#e5e5ea] flex flex-wrap items-center justify-between gap-3">
              {viewingHistoryRecord.driveFileUrl ? (
                <a
                  href={viewingHistoryRecord.driveFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#0066cc] hover:underline"
                >
                  <FolderOpen className="w-4 h-4" />
                  {lang === 'es' ? 'Abrir PDF en Drive' : 'Open PDF in Drive'}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewingHistoryRecord(null)}
                  className="px-4 py-2 text-[12.5px] font-medium text-[#424245] bg-white border border-[#d2d2d7] rounded-xl"
                >
                  {lang === 'es' ? 'Cerrar' : 'Close'}
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadHistoryRecord(viewingHistoryRecord)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-[12.5px] font-medium text-white bg-[#0066cc] hover:bg-[#0052a3] rounded-xl"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  {lang === 'es' ? 'Abrir en Formulario para Modificar' : 'Reopen in Form to Edit'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ready-to-Paste Google Apps Script Helper Modal */}
      {showAppsScriptModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#e5e5ea] max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 bg-[#042447] text-white flex items-center justify-between border-b-2 border-[#f5b400]">
              <div>
                <h4 className="font-display text-[16px] font-semibold">
                  {lang === 'es'
                    ? 'Conectar tu Google Sheet + Carpeta Drive (Apps Script)'
                    : 'Connect Google Sheet + Drive Folder (Apps Script)'}
                </h4>
                <p className="text-[11.5px] text-[#93c5fd] mt-0.5">
                  {lang === 'es'
                    ? 'Sin configurar APIs ni permisos complejos: pega este script en tu Google Sheet y obtén tu URL /exec.'
                    : 'Zero OAuth setup: paste this script into your Google Sheet and deploy as Web App.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAppsScriptModal(false)}
                className="p-1.5 text-white/80 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3 text-[12.5px]">
              <ol className="list-decimal pl-5 space-y-1 text-[#424245]">
                <li>
                  {lang === 'es'
                    ? 'Abre tu Google Sheet donde quieres guardar tus PDAs.'
                    : 'Open your Google Sheet for PDAs.'}
                </li>
                <li>
                  {lang === 'es'
                    ? 'Ve a Extensiones → Apps Script, borra el código anterior y pega el script de abajo.'
                    : 'Go to Extensions → Apps Script and paste the code below.'}
                </li>
                <li>
                  {lang === 'es'
                    ? 'Pulsa Implementar → Nueva implementación → Tipo: Aplicación web (Ejecutar como: Yo · Quién tiene acceso: Cualquier usuario).'
                    : 'Deploy → New deployment → Web app (Execute as: Me · Who has access: Anyone).'}
                </li>
                <li>
                  {lang === 'es'
                    ? 'Copia la URL terminada en /exec y pégala en el campo "Google Sheet o Apps Script (/exec)" arriba.'
                    : 'Paste the /exec Web App URL into the PDA Sheet field above.'}
                </li>
              </ol>

              <pre className="p-3 bg-[#f5f5f7] border border-[#d2d2d7] rounded-xl text-[11px] font-mono overflow-x-auto max-h-72 text-[#1d1d1f]">
                {appsScriptCode}
              </pre>
            </div>

            <div className="px-6 py-3.5 bg-[#f5f5f7] border-t border-[#e5e5ea] flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(appsScriptCode);
                    setCopiedScriptFlag(true);
                    setTimeout(() => setCopiedScriptFlag(false), 2500);
                  } catch {
                    // ignore
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-[12.5px] font-medium text-white bg-[#0066cc] hover:bg-[#0052a3] rounded-xl"
              >
                {copiedScriptFlag ? (
                  <>
                    <Check className="w-4 h-4" />
                    {lang === 'es' ? 'Código copiado' : 'Copied'}
                  </>
                ) : (
                  <>
                    <ClipboardCopy className="w-4 h-4" />
                    {lang === 'es' ? 'Copiar código Code.gs' : 'Copy Code.gs'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowAppsScriptModal(false)}
                className="px-4 py-2 text-[12.5px] font-medium text-[#424245] bg-white border border-[#d2d2d7] rounded-xl"
              >
                {lang === 'es' ? 'Cerrar' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Explicit Confirmation Modal for Google Sheets / Drive Mutations */}
      <WorkspaceConfirmModal
        request={workspaceConfirm}
        lang={lang}
        busy={workspaceConfirmBusy}
        onClose={() => setWorkspaceConfirm(null)}
      />
    </section>
  );
}

interface FragmentRowsProps {
  tariff: TariffItem;
  catalog: PdaCatalogConfig;
  terminalOptions: TerminalOptionItem[];
  included: boolean;
  isExpanded: boolean;
  amt: number;
  remarks: string;
  rubroKey: PdaChargeSection;
  hasSubItems: boolean;
  subBreakdown?: PdaLineItem['subBreakdown'];
  currentOverrideRate?: number;
  currentVat: number;
  lang: Language;
  disableDownloads?: boolean;
  canEditStructure?: boolean;
  onToggleInclude: () => void;
  onToggleExpand: () => void;
  onChangeSubQty: (subId: string, qty: number) => void;
  onChangeSubRate: (subId: string, rate: number) => void;
  onEditSubItem?: (
    subId: string,
    patch: { label?: string; calcMode?: PdaSubItemCalcMode; unitLabel?: string }
  ) => void;
  onAddSubItem?: (payload: {
    label: string;
    rate: number;
    calcMode: PdaSubItemCalcMode;
    qty: number;
  }) => void;
  onRemoveSubItem?: (subId: string) => void;
  onChangeBaseRate: (rate: number) => void;
  onChangeVatOverride: (vatRate: number) => void;
  onChangeSection: (sec: PdaChargeSection) => void;
  onUpdateTariff?: (patch: Partial<TariffItem>) => void;
  onDeleteTariff?: () => void;
}

function FragmentRows({
  tariff,
  catalog,
  terminalOptions,
  included,
  isExpanded,
  amt,
  remarks,
  rubroKey,
  hasSubItems,
  subBreakdown,
  currentOverrideRate,
  currentVat,
  lang,
  disableDownloads,
  canEditStructure,
  onToggleInclude,
  onToggleExpand,
  onChangeSubQty,
  onChangeSubRate,
  onEditSubItem,
  onAddSubItem,
  onRemoveSubItem,
  onChangeBaseRate,
  onChangeVatOverride,
  onChangeSection,
  onUpdateTariff,
  onDeleteTariff,
}: FragmentRowsProps) {
  const [showAddSubForm, setShowAddSubForm] = useState(false);
  const [showConceptEditor, setShowConceptEditor] = useState(false);
  const [confirmDeleteConcept, setConfirmDeleteConcept] = useState(false);
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [newSubLabel, setNewSubLabel] = useState('');
  const [newSubMode, setNewSubMode] = useState<PdaSubItemCalcMode>('per_qty');
  const [newSubRate, setNewSubRate] = useState<number>(0);
  const [newSubQty, setNewSubQty] = useState<number>(1);

  const handleSubmitSubItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddSubItem || !newSubLabel.trim()) return;
    onAddSubItem({
      label: newSubLabel.trim(),
      rate: newSubRate,
      calcMode: newSubMode,
      qty: newSubQty,
    });
    setNewSubLabel('');
    setNewSubRate(0);
    setNewSubQty(1);
    setShowAddSubForm(false);
  };

  const toggleVesselFilter = (vt: string) => {
    if (!onUpdateTariff) return;
    const current = tariff.applicableVesselTypes;
    if (!current || current === 'ALL') {
      onUpdateTariff({ applicableVesselTypes: [vt] });
      return;
    }
    const next = current.includes(vt)
      ? current.filter((x) => x !== vt)
      : [...current, vt];
    onUpdateTariff({ applicableVesselTypes: next.length === 0 ? 'ALL' : next });
  };

  const togglePurposeFilter = (pr: string) => {
    if (!onUpdateTariff) return;
    const current = tariff.applicablePurposes;
    if (!current || current === 'ALL') {
      onUpdateTariff({ applicablePurposes: [pr] });
      return;
    }
    const next = current.includes(pr)
      ? current.filter((x) => x !== pr)
      : [...current, pr];
    onUpdateTariff({ applicablePurposes: next.length === 0 ? 'ALL' : next });
  };

  return (
    <>
      <tr className={!included ? 'opacity-45 bg-[#fafafa]' : 'hover:bg-[#fafafa] transition-colors'}>
        <td className="py-2.5 pl-4 pr-2 align-top">
          <input
            type="checkbox"
            checked={included}
            onChange={onToggleInclude}
            aria-label={`Include ${tariff.conceptEn}`}
            className="w-3.5 h-3.5 accent-[#0066cc] mt-0.5"
          />
        </td>
        <td className="py-2.5 px-2 align-top">
          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={isExpanded}
            className="w-full text-left flex items-start gap-1.5 group"
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-[#0066cc] shrink-0 mt-0.5" />
            ) : (
              <ChevronRight className="w-4 h-4 text-[#6e6e73] group-hover:text-[#0066cc] shrink-0 mt-0.5" />
            )}
            <div className="min-w-0">
              <div className="font-medium text-[#1d1d1f] group-hover:text-[#0066cc] transition-colors">
                {lang === 'es' ? tariff.concept : tariff.conceptEn}
              </div>
              <div className="text-[11px] font-normal text-[#6e6e73]">
                {tariff.code} · {tariff.provider}
                {tariff.terminalId && tariff.terminalId !== 'ALL' && (
                  <span className="ml-1.5 text-[#065f46] font-medium">
                    · {tariff.terminalName ?? tariff.terminalId}
                  </span>
                )}
                {hasSubItems && (
                  <span className="ml-1.5 text-[#0066cc] font-medium">
                    · {subBreakdown!.length}{' '}
                    {lang === 'es' ? 'conceptos' : 'sub-items'}
                  </span>
                )}
              </div>
            </div>
          </button>
        </td>
        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-[#1d1d1f] align-top whitespace-nowrap">
          {amt > 0
            ? `$${amt.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
            : '-'}
        </td>
        <td className="py-2.5 px-4 text-[11.5px] text-[#424245] align-top">
          {remarks}
        </td>
      </tr>

      {isExpanded && (
        <tr className="bg-[#f8fafc]">
          <td colSpan={4} className="px-4 py-3 border-t border-[#e5e5ea]">
            <div className="space-y-3">
              {/* Top control bar: Reassign Rubro, Unit Rate, VAT %, Edit Concept, Add Breakdown */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#e5e5ea]">
                <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
                  <span className="font-semibold text-[#424245]">
                    {lang === 'es' ? 'Rubro:' : 'Section:'}
                  </span>
                  <select
                    value={rubroKey}
                    onChange={(e) => onChangeSection(e.target.value as PdaChargeSection)}
                    aria-label={`Assign section for ${tariff.concept}`}
                    className="px-2 py-1 text-[11.5px] font-medium bg-white border border-[#d2d2d7] rounded-md text-[#1d1d1f]"
                  >
                    {catalog.rubros.map((r) => (
                      <option key={r.key} value={r.key}>
                        {r.title}
                      </option>
                    ))}
                  </select>

                  {!hasSubItems && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[#6e6e73]">
                        {lang === 'es' ? 'Tarifa' : 'Rate'} ({tariff.currency}):
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        min={0}
                        value={currentOverrideRate ?? tariff.rate}
                        onChange={(e) => onChangeBaseRate(Number(e.target.value) || 0)}
                        className="w-24 px-2 py-1 text-right font-mono tabular-nums bg-white border border-[#d2d2d7] rounded-md"
                      />
                    </div>
                  )}

                  <div className="flex items-center gap-1">
                    <span className="text-[#6e6e73]">IVA%:</span>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      step={1}
                      value={Math.round(currentVat * 100)}
                      onChange={(e) =>
                        onChangeVatOverride(Math.max(0, (Number(e.target.value) || 0) / 100))
                      }
                      aria-label={`VAT percentage for ${tariff.concept}`}
                      className="w-14 px-1.5 py-1 text-right font-mono tabular-nums bg-white border border-[#d2d2d7] rounded-md"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!disableDownloads && canEditStructure && onUpdateTariff && (
                    <button
                      type="button"
                      onClick={() => setShowConceptEditor((v) => !v)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors ${
                        showConceptEditor
                          ? 'bg-[#042447] text-white border-[#042447]'
                          : 'bg-white text-[#1d1d1f] border-[#d2d2d7] hover:bg-[#ebebef]'
                      }`}
                    >
                      <Pencil className="w-3 h-3" />
                      {lang === 'es' ? 'Editar concepto / categorías' : 'Edit concept'}
                    </button>
                  )}

                  {!disableDownloads && canEditStructure && onAddSubItem && (
                    <button
                      type="button"
                      onClick={() => setShowAddSubForm((v) => !v)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#0066cc] bg-[#eef6ff] hover:bg-[#dcebff] border border-[#cde3ff] rounded-md transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                      {lang === 'es' ? 'Agregar valor al desplegable' : 'Add breakdown item'}
                    </button>
                  )}
                </div>
              </div>

              {/* Full Inline Concept, Formula & Category Editor */}
              {showConceptEditor && !disableDownloads && canEditStructure && onUpdateTariff && (
                <div className="p-3 bg-white border border-[#d2d2d7] rounded-xl space-y-2.5 text-[11.5px]">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#042447]">
                      {lang === 'es'
                        ? 'Editar concepto, fórmula y categorías aplicables'
                        : 'Edit concept, formula & applicable categories'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowConceptEditor(false)}
                      className="text-[11px] text-[#6e6e73] hover:text-[#1d1d1f]"
                    >
                      {lang === 'es' ? 'Cerrar' : 'Close'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={lang === 'es' ? tariff.concept : tariff.conceptEn}
                      onChange={(e) =>
                        onUpdateTariff(
                          lang === 'es'
                            ? { concept: e.target.value }
                            : { conceptEn: e.target.value }
                        )
                      }
                      placeholder="Nombre del concepto"
                      className="sm:col-span-5 px-2.5 py-1.5 bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg font-medium"
                    />
                    <input
                      type="text"
                      value={tariff.provider}
                      onChange={(e) => onUpdateTariff({ provider: e.target.value })}
                      placeholder="Proveedor"
                      className="sm:col-span-4 px-2.5 py-1.5 bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                    />
                    <input
                      type="text"
                      value={tariff.code}
                      onChange={(e) => onUpdateTariff({ code: e.target.value })}
                      placeholder="Código"
                      className="sm:col-span-3 px-2.5 py-1.5 font-mono bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-12 gap-2">
                    <select
                      value={tariff.formulaType ?? 'standard'}
                      onChange={(e) =>
                        onUpdateTariff({ formulaType: e.target.value as PdaFormulaType })
                      }
                      className="col-span-2 sm:col-span-5 px-2.5 py-1.5 bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                    >
                      {(Object.keys(FORMULA_LABELS) as PdaFormulaType[]).map((ft) => (
                        <option key={ft} value={ft}>
                          {FORMULA_LABELS[ft]}
                        </option>
                      ))}
                    </select>
                    <select
                      value={tariff.currency}
                      onChange={(e) =>
                        onUpdateTariff({ currency: e.target.value as 'USD' | 'MXN' })
                      }
                      className="sm:col-span-2 px-2 py-1.5 bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                    >
                      <option value="USD">USD</option>
                      <option value="MXN">MXN</option>
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      value={tariff.rate}
                      onChange={(e) =>
                        onUpdateTariff({ rate: Math.max(0, Number(e.target.value) || 0) })
                      }
                      title="Tarifa base"
                      placeholder="Tarifa"
                      className="sm:col-span-2 px-2 py-1.5 font-mono bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                    />
                    <input
                      type="number"
                      step="1"
                      value={tariff.baseFixed ?? 0}
                      onChange={(e) =>
                        onUpdateTariff({ baseFixed: Math.max(0, Number(e.target.value) || 0) })
                      }
                      title="Cuota fija base"
                      placeholder="Fijo"
                      className="sm:col-span-3 px-2 py-1.5 font-mono bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                    />
                  </div>

                  {tariff.formulaType === 'custom_expression' && (
                    <div className="space-y-1.5">
                      <input
                        type="text"
                        value={tariff.customFormula ?? ''}
                        onChange={(e) => onUpdateTariff({ customFormula: e.target.value })}
                        placeholder="Fórmula (ej. (grt * rate + basefixed) * vat)"
                        className="w-full px-2.5 py-1.5 font-mono bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                      />
                      <div className="flex flex-wrap gap-1 items-center text-[10px] text-[#6e6e73]">
                        <span>{lang === 'es' ? 'Variables:' : 'Vars:'}</span>
                        {['grt', 'loa', 'dwt', 'cargotons', 'portstayhours', 'days', 'movements', 'tugscount', 'tughours', 'rate', 'basefixed', 'vat', 'fx'].map(
                          (vName) => (
                            <button
                              key={vName}
                              type="button"
                              onClick={() =>
                                onUpdateTariff({
                                  customFormula: tariff.customFormula
                                    ? `${tariff.customFormula} ${vName}`
                                    : vName,
                                })
                              }
                              className="px-1.5 py-0.5 font-mono bg-[#f5f5f7] hover:bg-[#eef6ff] border border-[#d2d2d7] rounded text-[#042447]"
                            >
                              {vName}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  )}

                  {/* Terminal Scope Selector */}
                  <div>
                    <label className="block text-[10.5px] font-semibold uppercase text-[#6e6e73] mb-1">
                      {lang === 'es' ? 'Terminal / Subterminal aplicable:' : 'Applicable Terminal:'}
                    </label>
                    <select
                      value={tariff.terminalId || 'ALL'}
                      onChange={(e) => {
                        const val = e.target.value;
                        const found = terminalOptions.find((o) => o.id === val);
                        onUpdateTariff({
                          terminalId: val,
                          terminalName: found ? found.name : undefined,
                        });
                      }}
                      className="w-full px-2.5 py-1.5 text-[11.5px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                    >
                      <option value="ALL">
                        {lang === 'es' ? 'Todas las terminales del puerto' : 'All port terminals'}
                      </option>
                      {terminalOptions.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.kind === 'concessionaire' ? `↳ ${opt.name}` : opt.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Vessel Types & Purposes Filters */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10.5px] font-semibold uppercase text-[#6e6e73]">
                          {lang === 'es' ? 'Aplica a buques:' : 'Applies to vessels:'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateTariff({ applicableVesselTypes: 'ALL' })}
                          className={`text-[10.5px] font-medium ${
                            !tariff.applicableVesselTypes || tariff.applicableVesselTypes === 'ALL'
                              ? 'text-[#0066cc] font-semibold'
                              : 'text-[#6e6e73] hover:underline'
                          }`}
                        >
                          {lang === 'es' ? 'Todos' : 'All'}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {catalog.vesselTypes.map((vt) => {
                          const active =
                            !tariff.applicableVesselTypes ||
                            tariff.applicableVesselTypes === 'ALL' ||
                            tariff.applicableVesselTypes.includes(vt);
                          return (
                            <label
                              key={vt}
                              className="inline-flex items-center gap-1 text-[10.5px] px-1.5 py-0.5 rounded bg-[#f5f5f7] border border-[#e5e5ea] cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={active}
                                onChange={() => toggleVesselFilter(vt)}
                                className="w-3 h-3 accent-[#0066cc]"
                              />
                              <span>{vt}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10.5px] font-semibold uppercase text-[#6e6e73]">
                          {lang === 'es' ? 'Aplica a propósitos:' : 'Applies to purposes:'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateTariff({ applicablePurposes: 'ALL' })}
                          className={`text-[10.5px] font-medium ${
                            !tariff.applicablePurposes || tariff.applicablePurposes === 'ALL'
                              ? 'text-[#0066cc] font-semibold'
                              : 'text-[#6e6e73] hover:underline'
                          }`}
                        >
                          {lang === 'es' ? 'Todos' : 'All'}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {catalog.purposes.map((pr) => {
                          const active =
                            !tariff.applicablePurposes ||
                            tariff.applicablePurposes === 'ALL' ||
                            tariff.applicablePurposes.includes(pr);
                          return (
                            <label
                              key={pr}
                              className="inline-flex items-center gap-1 text-[10.5px] px-1.5 py-0.5 rounded bg-[#f5f5f7] border border-[#e5e5ea] cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={active}
                                onChange={() => togglePurposeFilter(pr)}
                                className="w-3 h-3 accent-[#0066cc]"
                              />
                              <span>{pr}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {onDeleteTariff && (
                    <div className="pt-2 border-t border-[#e5e5ea] flex justify-end">
                      {confirmDeleteConcept ? (
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-[#b91c1c]">
                            {lang === 'es' ? '¿Eliminar concepto del catálogo?' : 'Delete concept?'}
                          </span>
                          <button
                            type="button"
                            onClick={onDeleteTariff}
                            className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#dc2626] rounded"
                          >
                            {lang === 'es' ? 'Sí, eliminar' : 'Delete'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteConcept(false)}
                            className="px-2 py-1 text-[11px] text-[#6e6e73]"
                          >
                            {lang === 'es' ? 'Cancelar' : 'Cancel'}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteConcept(true)}
                          className="inline-flex items-center gap-1 text-[11px] text-[#dc2626] hover:underline"
                        >
                          <Trash2 className="w-3 h-3" />
                          {lang === 'es' ? 'Eliminar concepto' : 'Delete concept'}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Inline Form to Add a New Sub-Concept / Value inside this Concept's Dropdown */}
              {showAddSubForm && !disableDownloads && canEditStructure && onAddSubItem && (
                <form
                  onSubmit={handleSubmitSubItem}
                  className="p-3 bg-white border border-[#cde3ff] rounded-xl space-y-2"
                >
                  <div className="text-[11.5px] font-semibold text-[#042447]">
                    {lang === 'es'
                      ? `Agregar nuevo sub-concepto que se sumará a "${tariff.concept}"`
                      : `Add new breakdown item summed into "${tariff.conceptEn}"`}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      required
                      value={newSubLabel}
                      onChange={(e) => setNewSubLabel(e.target.value)}
                      placeholder={
                        lang === 'es'
                          ? 'Nombre (ej. Lancha Autoridades)'
                          : 'Label (e.g. Authorities Launch)'
                      }
                      className="sm:col-span-4 px-2.5 py-1.5 text-[12px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                    />
                    <select
                      value={newSubMode}
                      onChange={(e) => setNewSubMode(e.target.value as PdaSubItemCalcMode)}
                      aria-label="Sub-item calculation mode"
                      className="sm:col-span-3 px-2 py-1.5 text-[11.5px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                    >
                      <option value="per_qty">{lang === 'es' ? 'Por servicio' : 'Per service'}</option>
                      <option value="fixed">{lang === 'es' ? 'Cuota fija' : 'Fixed fee'}</option>
                      <option value="grt_rate">GRT × factor</option>
                      <option value="grt_mov">GRT × factor × mov</option>
                      <option value="loa_hrs">LOA × factor × hrs</option>
                      <option value="tug_hrs">{lang === 'es' ? 'Tarifa × hrs remolque' : 'Rate × tug hrs'}</option>
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      value={newSubRate}
                      onChange={(e) => setNewSubRate(Number(e.target.value) || 0)}
                      placeholder={`Tarifa ${tariff.currency}`}
                      aria-label={`New sub-item rate (${tariff.currency})`}
                      className="sm:col-span-2 px-2 py-1.5 text-right font-mono text-[12px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                    />
                    <input
                      type="number"
                      step={newSubMode === 'tug_hrs' ? 0.5 : 1}
                      min={0}
                      value={newSubQty}
                      onChange={(e) => setNewSubQty(Number(e.target.value) || 0)}
                      placeholder="Cant."
                      aria-label="New sub-item quantity"
                      className="sm:col-span-1 px-2 py-1.5 text-center font-mono text-[12px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg"
                    />
                    <div className="sm:col-span-2 flex items-center justify-end gap-1.5">
                      <button
                        type="submit"
                        className="px-3 py-1.5 text-[11.5px] font-medium text-white bg-[#042447] hover:bg-[#0b315d] rounded-lg"
                      >
                        {lang === 'es' ? 'Agregar' : 'Add'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddSubForm(false)}
                        className="px-2 py-1.5 text-[11.5px] text-[#6e6e73] hover:text-[#1d1d1f]"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Sub-services Individual Quantities, Unit Tariffs & Inline Editing */}
              {hasSubItems && subBreakdown && (
                <div className="space-y-1.5">
                  <div className="grid grid-cols-12 gap-2 text-[10.5px] font-semibold uppercase tracking-wide text-[#6e6e73] px-1">
                    <div className="col-span-5">
                      {lang === 'es' ? 'Sub-servicio incluido' : 'Sub-service'}
                    </div>
                    <div className="col-span-3 text-right">
                      {lang === 'es' ? `Tarifa (${tariff.currency})` : `Rate (${tariff.currency})`}
                    </div>
                    <div className="col-span-2 text-center">
                      {lang === 'es' ? 'Cant.' : 'Qty'}
                    </div>
                    <div className="col-span-2 text-right">USD</div>
                  </div>

                  {subBreakdown.map((sub) => {
                    const isEditingThisSub = editingSubId === sub.id;
                    return (
                      <div
                        key={sub.id}
                        className="grid grid-cols-12 gap-2 items-center bg-white border border-[#e5e5ea] rounded-lg px-2.5 py-1.5 text-[12px]"
                      >
                        <div className="col-span-5 min-w-0">
                          {isEditingThisSub && onEditSubItem ? (
                            <div className="space-y-1 pr-1">
                              <input
                                type="text"
                                value={lang === 'es' ? sub.label : sub.labelEn}
                                onChange={(e) =>
                                  onEditSubItem(sub.id, { label: e.target.value })
                                }
                                className="w-full px-1.5 py-0.5 text-[11.5px] font-medium bg-[#f5f5f7] border border-[#d2d2d7] rounded"
                              />
                              <select
                                value={sub.calcMode}
                                onChange={(e) =>
                                  onEditSubItem(sub.id, {
                                    calcMode: e.target.value as PdaSubItemCalcMode,
                                    unitLabel: getSubModeLabel(
                                      e.target.value as PdaSubItemCalcMode,
                                      lang
                                    ),
                                  })
                                }
                                className="w-full px-1.5 py-0.5 text-[10.5px] bg-[#f5f5f7] border border-[#d2d2d7] rounded"
                              >
                                <option value="per_qty">{lang === 'es' ? 'Por servicio' : 'Per service'}</option>
                                <option value="fixed">{lang === 'es' ? 'Cuota fija' : 'Fixed fee'}</option>
                                <option value="grt_rate">GRT × factor</option>
                                <option value="grt_mov">GRT × factor × mov</option>
                                <option value="loa_hrs">LOA × factor × hrs</option>
                                <option value="tug_hrs">{lang === 'es' ? 'Tarifa × hrs remolque' : 'Rate × tug hrs'}</option>
                              </select>
                            </div>
                          ) : (
                            <>
                              <div className="font-medium text-[#1d1d1f] truncate">
                                {lang === 'es' ? sub.label : sub.labelEn}
                              </div>
                              <div className="text-[10.5px] text-[#6e6e73]">
                                {getSubModeLabel(sub.calcMode, lang)}
                                {sub.unitLabel ? ` · ${sub.unitLabel}` : ''}
                              </div>
                            </>
                          )}
                        </div>

                        <div className="col-span-3 flex justify-end">
                          <input
                            type="number"
                            step="0.01"
                            min={0}
                            value={sub.unitRate}
                            onChange={(e) => onChangeSubRate(sub.id, Number(e.target.value) || 0)}
                            aria-label={`Rate for ${sub.label}`}
                            className="w-24 px-2 py-1 text-right font-mono text-[11.5px] tabular-nums bg-[#f5f5f7] border border-[#d2d2d7] rounded"
                          />
                        </div>

                        <div className="col-span-2 flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => onChangeSubQty(sub.id, Math.max(0, sub.qty - 1))}
                            aria-label={`Decrease quantity for ${sub.label}`}
                            className="w-6 h-6 rounded bg-[#f5f5f7] hover:bg-[#e5e5ea] border border-[#d2d2d7] flex items-center justify-center text-[#1d1d1f]"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <input
                            type="number"
                            min={0}
                            step={sub.calcMode === 'tug_hrs' ? 0.5 : 1}
                            value={sub.qty}
                            onChange={(e) => onChangeSubQty(sub.id, Number(e.target.value) || 0)}
                            aria-label={`Quantity for ${sub.label}`}
                            className="w-11 px-1 py-0.5 text-center font-mono text-[12px] tabular-nums bg-white border border-[#d2d2d7] rounded"
                          />
                          <button
                            type="button"
                            onClick={() => onChangeSubQty(sub.id, sub.qty + 1)}
                            aria-label={`Increase quantity for ${sub.label}`}
                            className="w-6 h-6 rounded bg-[#f5f5f7] hover:bg-[#e5e5ea] border border-[#d2d2d7] flex items-center justify-center text-[#1d1d1f]"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="col-span-2 flex items-center justify-end gap-1 font-mono tabular-nums font-semibold text-[#1d1d1f]">
                          <span>
                            {sub.subtotalUsd > 0
                              ? `$${sub.subtotalUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                              : '-'}
                          </span>
                          {!disableDownloads && canEditStructure && onEditSubItem && (
                            <button
                              type="button"
                              onClick={() =>
                                setEditingSubId((prev) => (prev === sub.id ? null : sub.id))
                              }
                              aria-label={`Edit ${sub.label}`}
                              title={lang === 'es' ? 'Editar nombre/modo' : 'Edit sub-item'}
                              className={`p-0.5 rounded ${
                                isEditingThisSub
                                  ? 'text-[#0066cc]'
                                  : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                              }`}
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                          )}
                          {!disableDownloads && canEditStructure && onRemoveSubItem && (
                            <button
                              type="button"
                              onClick={() => onRemoveSubItem(sub.id)}
                              aria-label={`Remove ${sub.label}`}
                              title={lang === 'es' ? 'Eliminar sub-concepto' : 'Remove sub-item'}
                              className="p-0.5 text-[#6e6e73] hover:text-[#dc2626] rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
