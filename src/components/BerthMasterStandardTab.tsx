import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  Edit3,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  BerthStandardColumnDef,
  BerthStandardSection,
  CargoEquipmentRow,
  CargoFacilityRow,
  CommodityRateRow,
  DataSourceRow,
  HubState,
  Language,
} from '../types/port';
import {
  BERTH_SECTION_LABELS_ES,
  BERTH_STANDARD_FIELDS,
  BERTH_STANDARD_SECTIONS,
  CARGO_EQUIPMENT_COLUMNS,
  CARGO_FACILITY_COLUMNS,
  COMMODITY_RATE_COLUMNS,
  DATA_SOURCE_COLUMNS,
  PRIORITY_FIELD_COUNT,
  STANDARD_FIELD_COUNT,
  STANDARD_SHEET_META,
  type StandardSheetKey,
} from '../utils/berthStandardCatalog';
import {
  buildSeededRelationalSheetsForPort,
  computeEquipmentDeduplicatedSummary,
  computeFacilityDeduplicatedSummary,
  computePortStandardCoverage,
  createEmptyBerthStandardStore,
  getEffectiveRelationalSheetsForPort,
  resolveBerthProfile,
} from '../utils/berthStandardEngine';
import {
  applyBerthStandardImport,
  downloadBerthStandardWorkbook,
  type BerthStandardImportPreview,
  type ExcelExportScope,
} from '../utils/berthStandardExcel';
import { BerthStandardImportModal } from './BerthStandardImportModal';
import { BerthStandardRowDrawer } from './BerthStandardRowDrawer';

type ProfileFilterMode = 'all' | 'priority' | 'pending' | 'priority_pending';

interface BerthMasterStandardTabProps {
  initialPortId: string;
  hubState: HubState;
  lang: Language;
  onUpdateState: (updater: (prev: HubState) => HubState) => void;
  onNotify: (msg: string) => void;
}

export function BerthMasterStandardTab({
  initialPortId,
  hubState,
  lang,
  onUpdateState,
  onNotify,
}: BerthMasterStandardTabProps) {
  const [selectedPortId, setSelectedPortId] = useState<string>(initialPortId);
  const [activeSheet, setActiveSheet] = useState<StandardSheetKey>('profile');
  const [selectedTerminalId, setSelectedTerminalId] = useState<string>('');
  const [selectedBerthId, setSelectedBerthId] = useState<string>('');

  // Sheet 1 filters & Sheets 2-4 berth filter
  const [profileFilter, setProfileFilter] = useState<ProfileFilterMode>('all');
  const [sectionFilter, setSectionFilter] = useState<BerthStandardSection | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterByCurrentBerth, setFilterByCurrentBerth] = useState<boolean>(false);

  // Export dropdown & modals
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);

  // Row drawer state for Sheets 2-5
  const [drawerState, setDrawerState] = useState<{
    open: boolean;
    sheetKey: Exclude<StandardSheetKey, 'profile'>;
    rowId: string | null;
    initialValues: Record<string, string>;
  }>({
    open: false,
    sheetKey: 'equipment',
    rowId: null,
    initialValues: {},
  });

  // Sync when modal opens with a different portId
  useEffect(() => {
    setSelectedPortId(initialPortId);
  }, [initialPortId]);

  const activePort = useMemo(
    () => hubState.ports.find((p) => p.id === selectedPortId) ?? hubState.ports[0],
    [hubState.ports, selectedPortId]
  );

  const portTerminals = useMemo(
    () => hubState.terminals.filter((t) => t.portId === activePort.id),
    [hubState.terminals, activePort.id]
  );

  // Keep selected terminal & berth valid whenever port changes
  useEffect(() => {
    if (portTerminals.length === 0) {
      setSelectedTerminalId('');
      setSelectedBerthId('');
      return;
    }
    const existingTerm = portTerminals.find((t) => t.id === selectedTerminalId);
    const term = existingTerm ?? portTerminals[0];
    if (term.id !== selectedTerminalId) {
      setSelectedTerminalId(term.id);
    }
    const existingBerth = term.berths.find((b) => b.id === selectedBerthId);
    const berth = existingBerth ?? term.berths[0];
    if ((berth?.id ?? '') !== selectedBerthId) {
      setSelectedBerthId(berth?.id ?? '');
    }
  }, [portTerminals, selectedTerminalId, selectedBerthId]);

  const activeTerminal = useMemo(
    () => portTerminals.find((t) => t.id === selectedTerminalId) ?? portTerminals[0],
    [portTerminals, selectedTerminalId]
  );

  const activeBerth = useMemo(
    () =>
      activeTerminal?.berths.find((b) => b.id === selectedBerthId) ??
      activeTerminal?.berths[0],
    [activeTerminal, selectedBerthId]
  );

  const resolvedProfile = useMemo(() => {
    if (!activePort || !activeTerminal || !activeBerth) return null;
    return resolveBerthProfile(hubState, activePort, activeTerminal, activeBerth);
  }, [hubState, activePort, activeTerminal, activeBerth]);

  const portCoverage = useMemo(
    () => computePortStandardCoverage(hubState, activePort.id),
    [hubState, activePort.id]
  );

  const relationalSheets = useMemo(
    () => getEffectiveRelationalSheetsForPort(hubState, activePort.id),
    [hubState, activePort.id]
  );

  const equipmentSummary = useMemo(
    () => computeEquipmentDeduplicatedSummary(relationalSheets.equipment),
    [relationalSheets.equipment]
  );

  const facilitySummary = useMemo(
    () => computeFacilityDeduplicatedSummary(relationalSheets.facilities),
    [relationalSheets.facilities]
  );

  // Filtered Sheet 1 fields
  const visibleProfileFields = useMemo(() => {
    if (!resolvedProfile) return [];
    const q = searchQuery.trim().toLowerCase();
    return resolvedProfile.fields.filter((f) => {
      if (sectionFilter !== 'ALL' && f.def.section !== sectionFilter) return false;
      if (profileFilter === 'priority' && f.def.priority !== 'Priority') return false;
      if (profileFilter === 'pending' && f.value) return false;
      if (profileFilter === 'priority_pending' && (f.def.priority !== 'Priority' || f.value)) {
        return false;
      }
      if (q) {
        const hay = `${f.def.section} ${f.def.field} ${f.def.helperEs ?? ''} ${f.value}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [resolvedProfile, sectionFilter, profileFilter, searchQuery]);

  // Handlers for Sheet 1 inline editing
  const handleUpdateProfileField = (fieldKey: string, nextValue: string) => {
    if (!resolvedProfile) return;
    const bKey = resolvedProfile.berthKey;
    onUpdateState((prev) => {
      const store = prev.berthStandardStore ?? createEmptyBerthStandardStore();
      const prevBerthOverrides = store.berthOverrides[bKey] ?? {};
      return {
        ...prev,
        berthStandardStore: {
          ...store,
          berthOverrides: {
            ...store.berthOverrides,
            [bKey]: {
              ...prevBerthOverrides,
              [fieldKey]: nextValue,
            },
          },
          lastUpdatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const handleRevertFieldToAuto = (fieldKey: string) => {
    if (!resolvedProfile) return;
    const bKey = resolvedProfile.berthKey;
    onUpdateState((prev) => {
      const store = prev.berthStandardStore ?? createEmptyBerthStandardStore();
      const prevBerthOverrides = { ...(store.berthOverrides[bKey] ?? {}) };
      delete prevBerthOverrides[fieldKey];
      return {
        ...prev,
        berthStandardStore: {
          ...store,
          berthOverrides: {
            ...store.berthOverrides,
            [bKey]: prevBerthOverrides,
          },
          lastUpdatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const handleResetBerthOverrides = () => {
    if (!resolvedProfile) return;
    const bKey = resolvedProfile.berthKey;
    onUpdateState((prev) => {
      const store = prev.berthStandardStore ?? createEmptyBerthStandardStore();
      const nextOverrides = { ...store.berthOverrides };
      delete nextOverrides[bKey];
      return {
        ...prev,
        berthStandardStore: {
          ...store,
          berthOverrides: nextOverrides,
          lastUpdatedAt: new Date().toISOString(),
        },
      };
    });
    onNotify(
      lang === 'es'
        ? `Campos del muelle ${resolvedProfile.berthName} restablecidos a los valores autocompletados.`
        : `Berth ${resolvedProfile.berthName} fields reset to auto-filled values.`
    );
  };

  // Handlers for Relational Sheets 2-5
  const openCreateRowDrawer = (
    sheetKey: Exclude<StandardSheetKey, 'profile'>,
    prefill?: Record<string, string>
  ) => {
    const code = (activePort.unLocode || activePort.shortCode || activePort.id).toUpperCase();
    const defaultTermName = activeTerminal?.nameEn || activeTerminal?.name || '';
    const defaultBerthName = activeBerth?.nameEn || activeBerth?.name || '';
    const defaultSourceId = relationalSheets.sources[0]?.values['Source ID'] ?? '';

    const defaults: Record<string, string> = {};
    if (sheetKey === 'equipment') {
      defaults.Terminal = defaultTermName;
      defaults.Berth = defaultBerthName;
      defaults['Equipment ID'] = `EQ-${code}-${String(relationalSheets.equipment.length + 1).padStart(2, '0')}`;
      defaults['Dedicated / shared'] = 'Dedicated';
      defaults.Quantity = '1';
      defaults['Source ID'] = defaultSourceId;
      defaults['Value status'] = 'Operator declared';
    } else if (sheetKey === 'rates') {
      defaults.Terminal = defaultTermName;
      defaults.Berth = defaultBerthName;
      defaults['Rate record ID'] = `RT-${code}-${String(relationalSheets.rates.length + 1).padStart(2, '0')}`;
      defaults['Loading / Discharge'] = 'Discharge';
      defaults['Rate unit'] = 't/h';
      defaults['Source ID'] = defaultSourceId;
      defaults['Value status'] = 'Operator declared';
    } else if (sheetKey === 'facilities') {
      defaults.Terminal = defaultTermName;
      defaults.Berth = defaultBerthName;
      defaults['Facility ID'] = `FAC-${code}-${String(relationalSheets.facilities.length + 1).padStart(2, '0')}`;
      defaults['Terminal ID'] = activeTerminal?.id.toUpperCase() ?? '';
      defaults['Acceptance status'] = 'Accepted';
      defaults['Dedicated / shared'] = 'Dedicated';
      defaults['Source ID'] = defaultSourceId;
      defaults['Value status'] = 'Operator declared';
    } else if (sheetKey === 'sources') {
      defaults['Source ID'] = `SRC-${code}-${String(relationalSheets.sources.length + 1).padStart(2, '0')}`;
      defaults['Source organisation'] = activePort.authority || `ASIPONA ${activePort.name}`;
      defaults['Last verified date'] = new Date().toISOString().slice(0, 10);
      defaults['Verified by'] = 'ISS Port Intelligence';
      defaults['Verification method'] = 'Official document review';
    }

    setDrawerState({
      open: true,
      sheetKey,
      rowId: null,
      initialValues: { ...defaults, ...(prefill ?? {}) },
    });
  };

  const openEditRowDrawer = (
    sheetKey: Exclude<StandardSheetKey, 'profile'>,
    rowId: string,
    values: Record<string, string>
  ) => {
    setDrawerState({
      open: true,
      sheetKey,
      rowId,
      initialValues: { ...values },
    });
  };

  const handleSaveRelationalRow = (values: Record<string, string>) => {
    const { sheetKey, rowId } = drawerState;
    const portId = activePort.id;

    onUpdateState((prev) => {
      const store = prev.berthStandardStore ?? createEmptyBerthStandardStore();
      const currentEffective = getEffectiveRelationalSheetsForPort(prev, portId);

      if (sheetKey === 'equipment') {
        const list: CargoEquipmentRow[] = [...currentEffective.equipment];
        if (rowId) {
          const idx = list.findIndex((r) => r.id === rowId);
          if (idx >= 0) list[idx] = { ...list[idx], values };
        } else {
          list.push({ id: `eq-${Date.now()}`, portId, values });
        }
        return {
          ...prev,
          berthStandardStore: {
            ...store,
            equipmentByPort: { ...store.equipmentByPort, [portId]: list },
            lastUpdatedAt: new Date().toISOString(),
          },
        };
      }

      if (sheetKey === 'rates') {
        const list: CommodityRateRow[] = [...currentEffective.rates];
        if (rowId) {
          const idx = list.findIndex((r) => r.id === rowId);
          if (idx >= 0) list[idx] = { ...list[idx], values };
        } else {
          list.push({ id: `rt-${Date.now()}`, portId, values });
        }
        return {
          ...prev,
          berthStandardStore: {
            ...store,
            ratesByPort: { ...store.ratesByPort, [portId]: list },
            lastUpdatedAt: new Date().toISOString(),
          },
        };
      }

      if (sheetKey === 'facilities') {
        const list: CargoFacilityRow[] = [...currentEffective.facilities];
        if (rowId) {
          const idx = list.findIndex((r) => r.id === rowId);
          if (idx >= 0) list[idx] = { ...list[idx], values };
        } else {
          list.push({ id: `fac-${Date.now()}`, portId, values });
        }
        return {
          ...prev,
          berthStandardStore: {
            ...store,
            facilitiesByPort: { ...store.facilitiesByPort, [portId]: list },
            lastUpdatedAt: new Date().toISOString(),
          },
        };
      }

      const list: DataSourceRow[] = [...currentEffective.sources];
      if (rowId) {
        const idx = list.findIndex((r) => r.id === rowId);
        if (idx >= 0) list[idx] = { ...list[idx], values };
      } else {
        list.push({ id: `src-${Date.now()}`, portId, values });
      }
      return {
        ...prev,
        berthStandardStore: {
          ...store,
          sourcesByPort: { ...store.sourcesByPort, [portId]: list },
          lastUpdatedAt: new Date().toISOString(),
        },
      };
    });

    setDrawerState((prev) => ({ ...prev, open: false }));
    onNotify(
      lang === 'es'
        ? 'Registro guardado en la ficha estándar.'
        : 'Record saved to standard workbook.'
    );
  };

  const handleDeleteRelationalRow = (
    sheetKey: Exclude<StandardSheetKey, 'profile'>,
    rowId: string
  ) => {
    const portId = activePort.id;
    onUpdateState((prev) => {
      const store = prev.berthStandardStore ?? createEmptyBerthStandardStore();
      const currentEffective = getEffectiveRelationalSheetsForPort(prev, portId);
      if (sheetKey === 'equipment') {
        return {
          ...prev,
          berthStandardStore: {
            ...store,
            equipmentByPort: {
              ...store.equipmentByPort,
              [portId]: currentEffective.equipment.filter((r) => r.id !== rowId),
            },
            lastUpdatedAt: new Date().toISOString(),
          },
        };
      }
      if (sheetKey === 'rates') {
        return {
          ...prev,
          berthStandardStore: {
            ...store,
            ratesByPort: {
              ...store.ratesByPort,
              [portId]: currentEffective.rates.filter((r) => r.id !== rowId),
            },
            lastUpdatedAt: new Date().toISOString(),
          },
        };
      }
      if (sheetKey === 'facilities') {
        return {
          ...prev,
          berthStandardStore: {
            ...store,
            facilitiesByPort: {
              ...store.facilitiesByPort,
              [portId]: currentEffective.facilities.filter((r) => r.id !== rowId),
            },
            lastUpdatedAt: new Date().toISOString(),
          },
        };
      }
      return {
        ...prev,
        berthStandardStore: {
          ...store,
          sourcesByPort: {
            ...store.sourcesByPort,
            [portId]: currentEffective.sources.filter((r) => r.id !== rowId),
          },
          lastUpdatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const handleReseedRelationalSheet = (sheetKey: Exclude<StandardSheetKey, 'profile'>) => {
    const portId = activePort.id;
    onUpdateState((prev) => {
      const store = prev.berthStandardStore ?? createEmptyBerthStandardStore();
      const seeded = buildSeededRelationalSheetsForPort(prev, portId);
      const nextStore = { ...store, lastUpdatedAt: new Date().toISOString() };
      if (sheetKey === 'equipment') {
        nextStore.equipmentByPort = { ...store.equipmentByPort, [portId]: seeded.equipment };
      } else if (sheetKey === 'rates') {
        nextStore.ratesByPort = { ...store.ratesByPort, [portId]: seeded.rates };
      } else if (sheetKey === 'facilities') {
        nextStore.facilitiesByPort = { ...store.facilitiesByPort, [portId]: seeded.facilities };
      } else {
        nextStore.sourcesByPort = { ...store.sourcesByPort, [portId]: seeded.sources };
      }
      return { ...prev, berthStandardStore: nextStore };
    });
    onNotify(
      lang === 'es'
        ? `Hoja ${STANDARD_SHEET_META[sheetKey].titleEs} re-sincronizada con los datos actuales de ${activePort.name}.`
        : `Sheet ${STANDARD_SHEET_META[sheetKey].excelName} re-synced from ${activePort.name}.`
    );
  };

  const handleExportExcel = (scope: ExcelExportScope) => {
    setExportMenuOpen(false);
    const filename = downloadBerthStandardWorkbook(hubState, {
      scope,
      portId: activePort.id,
    });
    onNotify(
      lang === 'es'
        ? `Excel descargado: ${filename} (5 hojas estándar).`
        : `Excel downloaded: ${filename} (5 standard sheets).`
    );
  };

  const handleApplyImport = (preview: BerthStandardImportPreview, sheetUrl?: string) => {
    onUpdateState((prev) => {
      const nextStore = applyBerthStandardImport(prev, preview);
      if (sheetUrl) nextStore.sheetSyncUrl = sheetUrl;
      return { ...prev, berthStandardStore: nextStore };
    });
    setImportModalOpen(false);
    onNotify(
      lang === 'es'
        ? `Importación aplicada: ${preview.fieldUpdateCount} campos de perfil, ${preview.counts.equipment} equipos, ${preview.counts.rates} rates, ${preview.counts.facilities} instalaciones y ${preview.counts.sources} fuentes.`
        : `Import applied: ${preview.fieldUpdateCount} profile fields, ${preview.counts.equipment} equipment, ${preview.counts.rates} rates, ${preview.counts.facilities} facilities, ${preview.counts.sources} sources.`
    );
  };

  const activeRelationalConfig = useMemo<{
    columns: BerthStandardColumnDef[];
    rows: { id: string; values: Record<string, string> }[];
  } | null>(() => {
    if (activeSheet === 'profile') return null;
    if (activeSheet === 'equipment') {
      return { columns: CARGO_EQUIPMENT_COLUMNS, rows: relationalSheets.equipment };
    }
    if (activeSheet === 'rates') {
      return { columns: COMMODITY_RATE_COLUMNS, rows: relationalSheets.rates };
    }
    if (activeSheet === 'facilities') {
      return { columns: CARGO_FACILITY_COLUMNS, rows: relationalSheets.facilities };
    }
    return { columns: DATA_SOURCE_COLUMNS, rows: relationalSheets.sources };
  }, [activeSheet, relationalSheets]);

  const filteredRelationalRows = useMemo(() => {
    if (!activeRelationalConfig) return [];
    const q = searchQuery.trim().toLowerCase();
    const activeBerthName = (activeBerth?.nameEn || activeBerth?.name || '').trim().toLowerCase();
    return activeRelationalConfig.rows.filter((row) => {
      if (filterByCurrentBerth && activeSheet !== 'sources' && activeBerthName) {
        const rowBerth = (row.values.Berth ?? '').trim().toLowerCase();
        if (rowBerth !== activeBerthName) return false;
      }
      if (!q) return true;
      return Object.values(row.values).some((v) => v.toLowerCase().includes(q));
    });
  }, [activeRelationalConfig, searchQuery, filterByCurrentBerth, activeSheet, activeBerth]);

  const hasManualOverrides = useMemo(() => {
    if (!resolvedProfile) return false;
    const ov = hubState.berthStandardStore?.berthOverrides?.[resolvedProfile.berthKey];
    return !!ov && Object.keys(ov).length > 0;
  }, [hubState.berthStandardStore, resolvedProfile]);

  return (
    <div className="space-y-4">
      {/* Top Hierarchy Selector & Primary Actions */}
      <div className="p-4 rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0066cc]">
              {lang === 'es'
                ? 'Estándar Corporativo de 5 Hojas · 22 Puertos'
                : 'Corporate 5-Sheet Master Standard · 22 Ports'}
            </div>
            <h3 className="text-[16px] font-semibold text-[#1d1d1f]">
              {lang === 'es'
                ? 'Ficha Maestra por Puerto, Terminal y Muelle'
                : 'Port, Terminal & Berth Master Workbook'}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 relative">
            <button
              type="button"
              onClick={() => setImportModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-[#1d1d1f] bg-white hover:bg-[#e5e5ea] border border-[#d2d2d7] rounded-lg transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-[#0066cc]" />
              {lang === 'es' ? 'Importar / Pegar' : 'Import / Paste'}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setExportMenuOpen((v) => !v)}
                aria-expanded={exportMenuOpen}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12px] font-medium text-white bg-[#042447] hover:bg-[#0b315d] rounded-lg transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                {lang === 'es' ? 'Exportar Excel (.xlsx)' : 'Export Excel (.xlsx)'}
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {exportMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    aria-hidden="true"
                    onClick={() => setExportMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-1.5 w-72 bg-white border border-[#d2d2d7] rounded-lg shadow-lg z-30 py-1">
                  <button
                    type="button"
                    onClick={() => handleExportExcel('port')}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#f5f5f7] flex items-start gap-2.5"
                  >
                    <Download className="w-4 h-4 text-[#0066cc] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[12px] font-semibold text-[#1d1d1f]">
                        {lang === 'es'
                          ? `Puerto actual: ${activePort.name}`
                          : `Current port: ${activePort.name}`}
                      </div>
                      <div className="text-[11px] text-[#6e6e73]">
                        {lang === 'es'
                          ? `5 hojas completas (${portCoverage?.berthCount ?? 0} muelles)`
                          : `All 5 sheets (${portCoverage?.berthCount ?? 0} berths)`}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExportExcel('all_ports')}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#f5f5f7] flex items-start gap-2.5 border-t border-[#e5e5ea]"
                  >
                    <Download className="w-4 h-4 text-[#042447] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[12px] font-semibold text-[#1d1d1f]">
                        {lang === 'es'
                          ? `Todos los ${hubState.ports.length} puertos consolidados`
                          : `All ${hubState.ports.length} ports consolidated`}
                      </div>
                      <div className="text-[11px] text-[#6e6e73]">
                        {lang === 'es'
                          ? 'Un solo .xlsx con las 5 hojas nacionales'
                          : 'Single .xlsx workbook covering all Mexican ports'}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExportExcel('template')}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#f5f5f7] flex items-start gap-2.5 border-t border-[#e5e5ea]"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-[#6e6e73] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[12px] font-semibold text-[#1d1d1f]">
                        {lang === 'es' ? 'Plantilla vacía (5 hojas)' : 'Blank 5-sheet template'}
                      </div>
                      <div className="text-[11px] text-[#6e6e73]">
                        {lang === 'es'
                          ? 'Para recopilar datos con operadores o agentes'
                          : 'For external collection with operators or sub-agents'}
                      </div>
                    </div>
                  </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Port -> Terminal -> Berth Cascade */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="std-port-select"
              className="block text-[11px] font-semibold text-[#424245] mb-1"
            >
              {lang === 'es' ? `Puerto (${hubState.ports.length} disponibles)` : `Port (${hubState.ports.length} available)`}
            </label>
            <select
              id="std-port-select"
              value={activePort.id}
              onChange={(e) => setSelectedPortId(e.target.value)}
              className="w-full px-3 py-2 text-[12px] font-medium bg-white border border-[#d2d2d7] rounded-lg text-[#1d1d1f]"
            >
              {hubState.ports.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.unLocode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="std-terminal-select"
              className="block text-[11px] font-semibold text-[#424245] mb-1"
            >
              {lang === 'es'
                ? `Terminal (${portTerminals.length})`
                : `Terminal (${portTerminals.length})`}
            </label>
            <select
              id="std-terminal-select"
              value={activeTerminal?.id ?? ''}
              onChange={(e) => {
                const nextTerm = portTerminals.find((t) => t.id === e.target.value);
                setSelectedTerminalId(e.target.value);
                setSelectedBerthId(nextTerm?.berths[0]?.id ?? '');
              }}
              className="w-full px-3 py-2 text-[12px] bg-white border border-[#d2d2d7] rounded-lg text-[#1d1d1f]"
            >
              {portTerminals.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nameEn || t.name} ({t.berths.length} {lang === 'es' ? 'muelles' : 'berths'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="std-berth-select"
              className="block text-[11px] font-semibold text-[#424245] mb-1"
            >
              {lang === 'es'
                ? `Muelle (${activeTerminal?.berths.length ?? 0})`
                : `Berth (${activeTerminal?.berths.length ?? 0})`}
            </label>
            <select
              id="std-berth-select"
              value={activeBerth?.id ?? ''}
              onChange={(e) => setSelectedBerthId(e.target.value)}
              className="w-full px-3 py-2 text-[12px] bg-white border border-[#d2d2d7] rounded-lg text-[#1d1d1f]"
            >
              {(activeTerminal?.berths ?? []).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nameEn || b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Flat Single-Elevation Real Coverage Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
          <div className="px-3 py-2 bg-white border border-[#e5e5ea] rounded-lg">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-[#6e6e73]">
              Priority (Muelle)
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5 font-mono tabular-nums">
              <span className="text-[15px] font-semibold text-[#042447]">
                {resolvedProfile?.stats.priorityFilled ?? 0}/{PRIORITY_FIELD_COUNT}
              </span>
              {(resolvedProfile?.stats.priorityPending ?? 0) > 0 && (
                <span className="text-[11px] font-medium text-[#b45309]">
                  ({resolvedProfile?.stats.priorityPending} pend.)
                </span>
              )}
            </div>
          </div>

          <div className="px-3 py-2 bg-white border border-[#e5e5ea] rounded-lg">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-[#6e6e73]">
              Standard (Muelle)
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5 font-mono tabular-nums">
              <span className="text-[15px] font-semibold text-[#1d1d1f]">
                {resolvedProfile?.stats.standardFilled ?? 0}/{STANDARD_FIELD_COUNT}
              </span>
              <span className="text-[11px] text-[#64748b]">
                ({resolvedProfile?.stats.standardPending ?? 0} pend.)
              </span>
            </div>
          </div>

          <div className="px-3 py-2 bg-white border border-[#e5e5ea] rounded-lg">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-[#6e6e73]">
              Puerto ({portCoverage?.berthCount ?? 0} muelles)
            </div>
            <div className="mt-0.5 flex items-baseline gap-1 font-mono tabular-nums whitespace-nowrap">
              <span className="text-[15px] font-semibold text-[#042447]">
                {portCoverage?.priorityFilled ?? 0}/{portCoverage?.priorityTotal ?? 0}
              </span>
              <span className="text-[11px] text-[#6e6e73]">Pri.</span>
            </div>
          </div>

          <div className="px-3 py-2 bg-white border border-[#e5e5ea] rounded-lg">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-[#6e6e73]">
              Equipos Únicos
            </div>
            <div className="mt-0.5 font-mono text-[13px] font-semibold text-[#1d1d1f] tabular-nums">
              {equipmentSummary.uniqueEquipmentIds}{' '}
              <span className="text-[11px] font-normal text-[#6e6e73]">
                ({equipmentSummary.totalAssignmentRows} filas)
              </span>
            </div>
          </div>

          <div className="px-3 py-2 bg-white border border-[#e5e5ea] rounded-lg">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-[#6e6e73]">
              Rates / Instalac.
            </div>
            <div className="mt-0.5 font-mono text-[13px] font-semibold text-[#1d1d1f] tabular-nums">
              {relationalSheets.rates.length} / {facilitySummary.uniqueFacilityIds}
            </div>
          </div>

          <div className="px-3 py-2 bg-white border border-[#e5e5ea] rounded-lg">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-[#6e6e73]">
              Fuentes (Hoja 5)
            </div>
            <div className="mt-0.5 font-mono text-[13px] font-semibold text-[#047857] tabular-nums">
              {relationalSheets.sources.length} Source IDs
            </div>
          </div>
        </div>
      </div>

      {/* 5-Sheet Sub-Navigation */}
      <div
        role="tablist"
        aria-label={lang === 'es' ? 'Hojas del estándar Excel' : '5-sheet standard tabs'}
        className="flex flex-wrap items-center gap-1 border-b border-[#e5e5ea] pb-2"
      >
        {(
          [
            ['profile', `1. Berth Master Profile (123)`],
            ['equipment', `2. Cargo Equipment (${relationalSheets.equipment.length})`],
            ['rates', `3. Rates (${relationalSheets.rates.length})`],
            ['facilities', `4. Cargo & Facilities (${relationalSheets.facilities.length})`],
            ['sources', `5. Sources (${relationalSheets.sources.length})`],
          ] as [StandardSheetKey, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={activeSheet === key}
            onClick={() => {
              setActiveSheet(key);
              setSearchQuery('');
            }}
            className={`px-3.5 py-2 text-[12px] font-medium rounded-lg border transition-colors ${
              activeSheet === key
                ? 'bg-[#042447] text-white border-[#042447]'
                : 'bg-white text-[#424245] border-[#e5e5ea] hover:bg-[#f5f5f7]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ======================== SHEET 1: BERTH MASTER PROFILE (123 FIELDS) ======================== */}
      {activeSheet === 'profile' && resolvedProfile && (
        <div className="space-y-3">
          {/* Filters Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['all', lang === 'es' ? `Todos (${BERTH_STANDARD_FIELDS.length})` : `All (${BERTH_STANDARD_FIELDS.length})`],
                  ['priority', `Priority (${PRIORITY_FIELD_COUNT})`],
                  [
                    'priority_pending',
                    lang === 'es'
                      ? `Priority Pendientes (${resolvedProfile.stats.priorityPending})`
                      : `Priority Pending (${resolvedProfile.stats.priorityPending})`,
                  ],
                  [
                    'pending',
                    lang === 'es'
                      ? `Todos Pendientes (${resolvedProfile.stats.priorityPending + resolvedProfile.stats.standardPending})`
                      : `All Pending (${resolvedProfile.stats.priorityPending + resolvedProfile.stats.standardPending})`,
                  ],
                ] as [ProfileFilterMode, string][]
              ).map(([modeKey, label]) => (
                <button
                  key={modeKey}
                  type="button"
                  onClick={() => setProfileFilter(modeKey)}
                  className={`px-2.5 py-1.5 text-[11px] font-medium rounded-md border transition-colors ${
                    profileFilter === modeKey
                      ? 'bg-[#0066cc] text-white border-[#0066cc]'
                      : 'bg-white text-[#424245] border-[#d2d2d7] hover:bg-[#f5f5f7]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label={lang === 'es' ? 'Filtrar por sección' : 'Filter by section'}
                value={sectionFilter}
                onChange={(e) => setSectionFilter(e.target.value as BerthStandardSection | 'ALL')}
                className="px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-md text-[#1d1d1f]"
              >
                <option value="ALL">
                  {lang === 'es' ? 'Todas las secciones (6)' : 'All sections (6)'}
                </option>
                {BERTH_STANDARD_SECTIONS.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec} — {BERTH_SECTION_LABELS_ES[sec]}
                  </option>
                ))}
              </select>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#6e6e73] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={lang === 'es' ? 'Buscar campo...' : 'Search field...'}
                  aria-label={lang === 'es' ? 'Buscar campo en perfil maestro' : 'Search profile field'}
                  className="pl-8 pr-3 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-md w-48"
                />
              </div>

              {hasManualOverrides && (
                <button
                  type="button"
                  onClick={handleResetBerthOverrides}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-[#6e6e73] hover:text-[#1d1d1f] bg-white border border-[#d2d2d7] rounded-md"
                >
                  <RotateCcw className="w-3 h-3" />
                  {lang === 'es' ? 'Restablecer Auto' : 'Reset to Auto'}
                </button>
              )}
            </div>
          </div>

          {/* 123-Field Table */}
          <div className="border border-[#e5e5ea] rounded-xl overflow-hidden bg-white">
            <div className="overflow-x-auto max-h-[52vh]">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#f5f5f7] border-b border-[#e5e5ea] sticky top-0 z-10">
                  <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#424245]">
                    <th className="py-2.5 px-3 w-32">Section</th>
                    <th className="py-2.5 px-3 min-w-[240px]">Field</th>
                    <th className="py-2.5 px-3 w-28">Unit / type</th>
                    <th className="py-2.5 px-3 w-24">Priority</th>
                    <th className="py-2.5 px-3 min-w-[260px]">
                      {lang === 'es' ? 'Valor (Editable)' : 'Value (Editable)'}
                    </th>
                    <th className="py-2.5 px-3 w-24 text-right">
                      {lang === 'es' ? 'Estado' : 'Source'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5ea] text-[12px]">
                  {visibleProfileFields.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[#6e6e73]">
                        {lang === 'es'
                          ? 'No hay campos que coincidan con el filtro actual.'
                          : 'No fields match the current filter.'}
                      </td>
                    </tr>
                  ) : (
                    visibleProfileFields.map((item) => {
                      const isPending = !item.value;
                      const isPriorityPending = isPending && item.def.priority === 'Priority';
                      const inputId = `profile-field-${item.def.key}`;

                      return (
                        <tr
                          key={item.def.key}
                          className={
                            isPriorityPending
                              ? 'bg-[#fffbeb]/60 hover:bg-[#fffbeb]'
                              : 'hover:bg-[#f5f5f7]/60'
                          }
                        >
                          <td className="py-2 px-3 align-middle text-[11px] font-medium text-[#6e6e73] whitespace-nowrap">
                            {item.def.section}
                          </td>
                          <td className="py-2 px-3 align-middle">
                            <label
                              htmlFor={inputId}
                              className="font-medium text-[#1d1d1f] block leading-snug"
                            >
                              {item.def.field}
                            </label>
                            {item.def.helperEs && lang === 'es' && (
                              <span className="text-[10px] text-[#6e6e73] block">
                                {item.def.helperEs}
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-3 align-middle font-mono text-[11px] text-[#64748b] whitespace-nowrap">
                            {item.def.unitOrType}
                          </td>
                          <td className="py-2 px-3 align-middle whitespace-nowrap">
                            <span
                              className={`text-[11px] font-semibold ${
                                item.def.priority === 'Priority'
                                  ? 'text-[#b45309]'
                                  : 'text-[#64748b] font-normal'
                              }`}
                            >
                              {item.def.priority}
                            </span>
                          </td>
                          <td className="py-2 px-3 align-middle">
                            {item.def.inputType === 'choice' && item.def.choices ? (
                              <select
                                id={inputId}
                                value={item.value}
                                onChange={(e) =>
                                  handleUpdateProfileField(item.def.key, e.target.value)
                                }
                                className={`w-full px-2.5 py-1.5 text-[12px] bg-white border rounded-md ${
                                  isPriorityPending
                                    ? 'border-[#f59e0b]/70'
                                    : 'border-[#d2d2d7]'
                                }`}
                              >
                                <option value="">
                                  {lang === 'es' ? '— Pendiente —' : '— Pending —'}
                                </option>
                                {item.def.choices.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                                {item.value && !item.def.choices.includes(item.value) && (
                                  <option value={item.value}>{item.value}</option>
                                )}
                              </select>
                            ) : (
                              <input
                                id={inputId}
                                type={item.def.inputType === 'date' ? 'date' : 'text'}
                                value={item.value}
                                onChange={(e) =>
                                  handleUpdateProfileField(item.def.key, e.target.value)
                                }
                                placeholder={
                                  isPriorityPending
                                    ? lang === 'es'
                                      ? 'Pendiente Priority...'
                                      : 'Pending Priority...'
                                    : lang === 'es'
                                    ? 'Sin dato'
                                    : 'Empty'
                                }
                                className={`w-full px-2.5 py-1.5 text-[12px] bg-white border rounded-md ${
                                  item.def.inputType === 'number' || item.def.inputType === 'date'
                                    ? 'font-mono tabular-nums'
                                    : ''
                                } ${
                                  isPriorityPending
                                    ? 'border-[#f59e0b]/70 placeholder:text-[#b45309]/70'
                                    : 'border-[#d2d2d7]'
                                }`}
                              />
                            )}
                          </td>
                          <td className="py-2 px-3 align-middle text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {item.source === 'auto' && (
                                <span className="text-[11px] font-medium text-[#047857]">
                                  Auto
                                </span>
                              )}
                              {item.source === 'manual' && (
                                <>
                                  <span className="text-[11px] font-semibold text-[#0066cc]">
                                    Manual
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleRevertFieldToAuto(item.def.key)}
                                    title={
                                      lang === 'es'
                                        ? 'Revertir al valor autocompletado'
                                        : 'Revert to auto-filled value'
                                    }
                                    aria-label={`Revert ${item.def.field} to auto`}
                                    className="text-[#6e6e73] hover:text-[#1d1d1f]"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                  </button>
                                </>
                              )}
                              {item.source === 'empty' && (
                                <span
                                  className={`text-[11px] ${
                                    item.def.priority === 'Priority'
                                      ? 'font-semibold text-[#b45309]'
                                      : 'text-[#94a3b8]'
                                  }`}
                                >
                                  {lang === 'es' ? 'Pendiente' : 'Pending'}
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================== SHEETS 2, 3, 4 & 5: RELATIONAL TABLES ======================== */}
      {activeSheet !== 'profile' && activeRelationalConfig && (
        <div className="space-y-3">
          {/* Normative Rule & Anti-Double-Counting Banner */}
          <div className="p-3.5 rounded-lg bg-[#f5f5f7] border border-[#e5e5ea] flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 max-w-3xl">
              <div className="text-[12px] font-semibold text-[#042447]">
                {STANDARD_SHEET_META[activeSheet].title} ({activeRelationalConfig.columns.length}{' '}
                {lang === 'es' ? 'columnas exactas' : 'exact columns'})
              </div>
              <p className="text-[11px] text-[#424245]">
                {lang === 'es'
                  ? STANDARD_SHEET_META[activeSheet].noteEs
                  : STANDARD_SHEET_META[activeSheet].note}
              </p>

              {activeSheet === 'equipment' && (
                <div className="pt-1 text-[11px] font-mono text-[#042447] tabular-nums">
                  {lang === 'es'
                    ? `Activos únicos (sin duplicar Equipment ID): ${equipmentSummary.uniqueEquipmentIds} IDs · ${equipmentSummary.uniqueTotalQuantity} unidades reales en ${equipmentSummary.totalAssignmentRows} filas de asignación${
                        equipmentSummary.sharedEquipmentIds.length > 0
                          ? ` · Compartidos: ${equipmentSummary.sharedEquipmentIds.join(', ')}`
                          : ''
                      }`
                    : `Unique assets (deduplicated by Equipment ID): ${equipmentSummary.uniqueEquipmentIds} IDs · ${equipmentSummary.uniqueTotalQuantity} units across ${equipmentSummary.totalAssignmentRows} assignment rows`}
                </div>
              )}

              {activeSheet === 'facilities' && (
                <div className="pt-1 text-[11px] font-mono text-[#042447] tabular-nums">
                  {lang === 'es'
                    ? `Instalaciones únicas (capacidades no aditivas por Facility ID): ${facilitySummary.uniqueFacilityIds} IDs · Área única: ${facilitySummary.uniqueStorageAreaM2.toLocaleString()} m² · Capacidad única: ${facilitySummary.uniqueStorageCapacityT.toLocaleString()} t (${facilitySummary.totalAssignmentRows} filas)`
                    : `Unique facilities (non-additive by Facility ID): ${facilitySummary.uniqueFacilityIds} IDs · Area: ${facilitySummary.uniqueStorageAreaM2.toLocaleString()} m² · Capacity: ${facilitySummary.uniqueStorageCapacityT.toLocaleString()} t`}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeSheet !== 'sources' && activeBerth && (
                <button
                  type="button"
                  onClick={() => setFilterByCurrentBerth((v) => !v)}
                  className={`px-2.5 py-1.5 text-[11px] font-medium rounded-md border transition-colors ${
                    filterByCurrentBerth
                      ? 'bg-[#0066cc] text-white border-[#0066cc]'
                      : 'bg-white text-[#424245] border-[#d2d2d7] hover:bg-[#e5e5ea]'
                  }`}
                >
                  {filterByCurrentBerth
                    ? lang === 'es'
                      ? 'Solo muelle activo'
                      : 'Active berth only'
                    : lang === 'es'
                    ? 'Todo el puerto'
                    : 'Whole port'}
                </button>
              )}

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#6e6e73] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={lang === 'es' ? 'Filtrar filas...' : 'Filter rows...'}
                  aria-label={lang === 'es' ? 'Filtrar filas de la hoja' : 'Filter sheet rows'}
                  className="pl-8 pr-3 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-md w-44"
                />
              </div>

              <button
                type="button"
                onClick={() => handleReseedRelationalSheet(activeSheet)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-[#424245] bg-white hover:bg-[#e5e5ea] border border-[#d2d2d7] rounded-md"
              >
                <RefreshCw className="w-3 h-3" />
                {lang === 'es' ? 'Re-sincronizar' : 'Re-sync'}
              </button>

              <button
                type="button"
                onClick={() => openCreateRowDrawer(activeSheet)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-white bg-[#042447] hover:bg-[#0b315d] rounded-md"
              >
                <Plus className="w-3.5 h-3.5" />
                {lang === 'es' ? 'Nuevo registro' : 'Add record'}
              </button>
            </div>
          </div>

          {/* Horizontal Scrollable Full-Column Table */}
          <div className="border border-[#e5e5ea] rounded-xl overflow-hidden bg-white">
            <div className="overflow-x-auto max-h-[50vh]">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#f5f5f7] border-b border-[#e5e5ea] sticky top-0 z-10">
                  <tr className="text-[11px] font-semibold text-[#424245]">
                    {activeRelationalConfig.columns.map((col, idx) => (
                      <th
                        key={col.key}
                        className={`py-2.5 px-3 whitespace-nowrap ${
                          idx === 0 ? 'sticky left-0 z-20 bg-[#f5f5f7] border-r border-[#e5e5ea]' : ''
                        }`}
                      >
                        {col.header}
                      </th>
                    ))}
                    <th className="py-2.5 px-3 whitespace-nowrap sticky right-0 z-20 bg-[#f5f5f7] border-l border-[#e5e5ea] text-right">
                      {lang === 'es' ? 'Acciones' : 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5ea] text-[12px]">
                  {filteredRelationalRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={activeRelationalConfig.columns.length + 1}
                        className="py-8 text-center text-[#6e6e73]"
                      >
                        {lang === 'es'
                          ? 'No hay registros en esta hoja todavía. Agrega uno nuevo o importa desde Excel/Sheets.'
                          : 'No records yet. Add a new record or import from Excel/Sheets.'}
                      </td>
                    </tr>
                  ) : (
                    filteredRelationalRows.map((row) => {
                      const rowLabel =
                        row.values['Equipment ID'] ||
                        row.values['Rate record ID'] ||
                        row.values['Facility ID'] ||
                        row.values['Source ID'] ||
                        row.id;

                      return (
                        <tr key={row.id} className="hover:bg-[#f5f5f7]/70">
                          {activeRelationalConfig.columns.map((col, idx) => {
                            const val = row.values[col.key] ?? '';
                            return (
                              <td
                                key={col.key}
                                className={`py-2 px-3 whitespace-nowrap max-w-[260px] truncate ${
                                  idx === 0
                                    ? 'sticky left-0 z-10 bg-white font-medium text-[#1d1d1f] border-r border-[#e5e5ea]'
                                    : ''
                                } ${
                                  col.isId || col.isSourceRef || col.inputType === 'number'
                                    ? 'font-mono tabular-nums text-[#042447]'
                                    : 'text-[#1d1d1f]'
                                }`}
                                title={val}
                              >
                                {val || <span className="text-[#cbd5e1]">—</span>}
                              </td>
                            );
                          })}
                          <td className="py-2 px-3 whitespace-nowrap sticky right-0 z-10 bg-white border-l border-[#e5e5ea] text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  openEditRowDrawer(activeSheet, row.id, row.values)
                                }
                                aria-label={`Edit ${rowLabel}`}
                                title={lang === 'es' ? 'Editar todas las columnas' : 'Edit all columns'}
                                className="p-1.5 rounded hover:bg-[#f5f5f7] text-[#0066cc]"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              {(activeSheet === 'equipment' || activeSheet === 'facilities') && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    openCreateRowDrawer(activeSheet, {
                                      ...row.values,
                                      'Dedicated / shared': 'Shared',
                                      Berth: '',
                                    })
                                  }
                                  aria-label={`Assign shared ${rowLabel} to another berth`}
                                  title={
                                    lang === 'es'
                                      ? 'Asignar este mismo ID compartido a otro muelle'
                                      : 'Repeat shared ID for another berth'
                                  }
                                  className="p-1.5 rounded hover:bg-[#f5f5f7] text-[#424245]"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteRelationalRow(activeSheet, row.id)}
                                aria-label={`Delete ${rowLabel}`}
                                title={lang === 'es' ? 'Eliminar fila' : 'Delete row'}
                                className="p-1.5 rounded hover:bg-[#fef2f2] text-[#dc2626]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {hubState.berthStandardStore?.lastUpdatedAt && (
            <div className="flex items-center gap-1.5 text-[11px] text-[#6e6e73]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" />
              {lang === 'es' ? 'Última actualización guardada:' : 'Last saved update:'}{' '}
              <span className="font-mono">
                {new Date(hubState.berthStandardStore.lastUpdatedAt).toLocaleString()}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Slide-over Row Editor Drawer for Sheets 2-5 */}
      <BerthStandardRowDrawer
        open={drawerState.open}
        sheetKey={drawerState.sheetKey}
        title={STANDARD_SHEET_META[drawerState.sheetKey].titleEs}
        columns={
          drawerState.sheetKey === 'equipment'
            ? CARGO_EQUIPMENT_COLUMNS
            : drawerState.sheetKey === 'rates'
            ? COMMODITY_RATE_COLUMNS
            : drawerState.sheetKey === 'facilities'
            ? CARGO_FACILITY_COLUMNS
            : DATA_SOURCE_COLUMNS
        }
        initialValues={drawerState.initialValues}
        isEditing={!!drawerState.rowId}
        terminals={portTerminals}
        sources={relationalSheets.sources}
        lang={lang}
        onSave={handleSaveRelationalRow}
        onClose={() => setDrawerState((prev) => ({ ...prev, open: false }))}
      />

      {/* Import / Paste Modal */}
      <BerthStandardImportModal
        open={importModalOpen}
        hubState={hubState}
        activePortId={activePort.id}
        activeBerthKey={resolvedProfile?.berthKey}
        defaultSheet={activeSheet}
        savedSheetUrl={hubState.berthStandardStore?.sheetSyncUrl}
        lang={lang}
        onApplyImport={handleApplyImport}
        onClose={() => setImportModalOpen(false)}
      />
    </div>
  );
}
