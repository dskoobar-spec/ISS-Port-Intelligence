import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Download,
  ExternalLink,
  Plus,
  RefreshCw,
  Ship,
  Trash2,
} from 'lucide-react';
import type {
  Language,
  PortCallSofRecord,
  PortProfile,
  VesselCallAgencyType,
  VesselCallServiceType,
  VesselCallVesselType,
} from '../types/port';
import {
  buildMonthlyTrafficAnalytics,
  exportVesselCallsToCsv,
  MONTH_LABELS_EN,
  MONTH_LABELS_ES,
  VESSEL_CALL_AGENCY_TYPES,
  VESSEL_CALL_SERVICE_TYPES,
  VESSEL_CALL_VESSEL_TYPES,
} from '../utils/vesselCallRegistry';
import { createDefaultSofRecord } from '../utils/portOperationsSuite';

interface VesselTrafficAnalyticsPanelProps {
  port: PortProfile;
  allPorts: PortProfile[];
  records: PortCallSofRecord[];
  defaultTerminalName: string;
  lang: Language;
  sheetUrl?: string;
  onQuickAddCall: (record: PortCallSofRecord) => void;
  onOpenCallInWorkspace: (record: PortCallSofRecord) => void;
  onDeleteCall: (recordId: string) => void;
  onSyncFromSheet?: () => void;
  syncBusy?: boolean;
}

type ChartViewMode = 'agency' | 'vessel_type' | 'service';

const VESSEL_TYPE_COLORS: Record<VesselCallVesselType, string> = {
  'Tanker / Chemical': '#042447',
  'Gas Carrier / LPG': '#0066cc',
  'Dry Bulk': '#0f766e',
  'General Cargo': '#d97706',
  Container: '#6366f1',
  'Offshore / Tug': '#64748b',
  'Ro-Ro / Cruise': '#be185d',
};

const SERVICE_TYPE_COLORS: Record<VesselCallServiceType, string> = {
  'Full Agency': '#042447',
  'Cargo Operations': '#0066cc',
  'Protective / Husbandry': '#d97706',
  'Crew Change': '#0f766e',
  'Bunkering / Stores': '#6366f1',
  'Repairs / Lay-up': '#64748b',
};

export const VesselTrafficAnalyticsPanel: React.FC<VesselTrafficAnalyticsPanelProps> = ({
  port,
  allPorts,
  records,
  defaultTerminalName,
  lang,
  sheetUrl,
  onQuickAddCall,
  onOpenCallInWorkspace,
  onDeleteCall,
  onSyncFromSheet,
  syncBusy,
}) => {
  const isEs = lang === 'es';

  const [scopePort, setScopePort] = useState<'active' | 'all'>('active');
  const [selectedYear, setSelectedYear] = useState<string>('ALL');
  const [filterAgency, setFilterAgency] = useState<VesselCallAgencyType | 'ALL'>('ALL');
  const [filterVesselType, setFilterVesselType] = useState<VesselCallVesselType | 'ALL'>('ALL');
  const [filterService, setFilterService] = useState<VesselCallServiceType | 'ALL'>('ALL');
  const [chartMode, setChartMode] = useState<ChartViewMode>('agency');
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);

  // Quick-add form state
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [qaDate, setQaDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [qaVessel, setQaVessel] = useState('');
  const [qaImo, setQaImo] = useState('');
  const [qaVesselType, setQaVesselType] =
    useState<VesselCallVesselType>('Tanker / Chemical');
  const [qaAgencyType, setQaAgencyType] = useState<VesselCallAgencyType>('Charter');
  const [qaServiceType, setQaServiceType] = useState<VesselCallServiceType>('Full Agency');
  const [qaTerminal, setQaTerminal] = useState(defaultTerminalName);
  const [qaCargo, setQaCargo] = useState('');
  const [qaQtyMt, setQaQtyMt] = useState<number>(15000);

  const analytics = useMemo(
    () =>
      buildMonthlyTrafficAnalytics(records, {
        portId: scopePort === 'active' ? port.id : 'ALL',
        year: selectedYear,
        agencyType: filterAgency,
        vesselType: filterVesselType,
        serviceType: filterService,
      }),
    [
      records,
      scopePort,
      port.id,
      selectedYear,
      filterAgency,
      filterVesselType,
      filterService,
    ]
  );

  const maxMonthlyCount = Math.max(
    1,
    ...analytics.months.map((m) => m.total)
  );

  const portNameMap = useMemo(() => {
    const m = new Map<string, string>();
    allPorts.forEach((p) => m.set(p.id, p.name.replace('Puerto de ', '')));
    return m;
  }, [allPorts]);

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qaVessel.trim()) return;
    const base = createDefaultSofRecord(port.id, qaTerminal || defaultTerminalName);
    const next: PortCallSofRecord = {
      ...base,
      id: `call-${port.id}-${Date.now().toString(36)}`,
      portId: port.id,
      portName: port.name,
      arrivalDate: qaDate || new Date().toISOString().slice(0, 10),
      vesselName: qaVessel.trim().toUpperCase(),
      imo: qaImo.trim(),
      vesselType: qaVesselType,
      agencyType: qaAgencyType,
      serviceType: qaServiceType,
      terminalName: qaTerminal.trim() || defaultTerminalName,
      cargo: qaCargo.trim() || 'General / Bulk',
      cargoQtyMt: Number(qaQtyMt) || 0,
      operationType: qaAgencyType === 'Husbandry' ? 'Bunkering / Husbandry' : 'Discharging',
      updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    onQuickAddCall(next);
    setQaVessel('');
    setQaImo('');
    setQaCargo('');
    setShowQuickAdd(false);
  };

  const handleDownloadCsv = () => {
    const csv = exportVesselCallsToCsv(analytics.filteredRecords);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ISS_Escalas_${scopePort === 'active' ? port.shortCode : '22_Puertos'}_${
      selectedYear === 'ALL' ? 'Historico' : selectedYear
    }.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeLegend = useMemo(() => {
    if (chartMode === 'agency') {
      return [
        { key: 'Charter', label: 'Charter', color: '#042447' },
        { key: 'Husbandry', label: 'Husbandry', color: '#d97706' },
      ];
    }
    if (chartMode === 'vessel_type') {
      return VESSEL_CALL_VESSEL_TYPES.filter((vt) =>
        analytics.byVesselType.some((item) => item.key === vt)
      ).map((vt) => ({
        key: vt,
        label: vt,
        color: VESSEL_TYPE_COLORS[vt],
      }));
    }
    return VESSEL_CALL_SERVICE_TYPES.filter((st) =>
      analytics.byServiceType.some((item) => item.key === st)
    ).map((st) => ({
      key: st,
      label: st,
      color: SERVICE_TYPE_COLORS[st],
    }));
  }, [chartMode, analytics.byVesselType, analytics.byServiceType]);

  const peakLabel =
    analytics.peakMonthCount > 0
      ? `${
          isEs
            ? MONTH_LABELS_ES[analytics.peakMonthIndex]
            : MONTH_LABELS_EN[analytics.peakMonthIndex]
        } · ${analytics.peakMonthCount} ${isEs ? 'buques' : 'vessels'}`
      : '—';

  const hoveredBucket =
    hoveredMonth !== null ? analytics.months[hoveredMonth] : null;

  return (
    <div className="space-y-6">
      {/* Header + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[16px] font-semibold text-[#1d1d1f]">
            {isEs
              ? `Afluencia Mensual y Registro de Escalas ISS · ${
                  scopePort === 'active'
                    ? port.name.replace('Puerto de ', '')
                    : '22 Puertos de México'
                }`
              : `Monthly Vessel Traffic & ISS Call Registry · ${
                  scopePort === 'active'
                    ? port.name.replace('Puerto de ', '')
                    : 'All 22 Mexican Ports'
                }`}
          </h3>
          <p className="text-[12.5px] text-[#6e6e73] mt-0.5">
            {isEs
              ? 'Alimentado automáticamente por las escalas guardadas en Daily Prospect, Checklist/SOF y Google Sheets.'
              : 'Automatically powered by calls saved in Daily Prospect, Checklist/SOF, and Google Sheets.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowQuickAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium rounded-lg bg-[#042447] text-white hover:bg-[#06315e] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            {isEs ? 'Registrar escala rápida' : 'Quick-log vessel call'}
          </button>
          {onSyncFromSheet && sheetUrl && (
            <button
              type="button"
              onClick={onSyncFromSheet}
              disabled={syncBusy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium rounded-lg border border-[#d2d2d7] bg-white text-[#1d1d1f] hover:bg-[#f5f5f7] disabled:opacity-60 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncBusy ? 'animate-spin' : ''}`} />
              {isEs ? 'Actualizar desde Sheets' : 'Sync from Sheets'}
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium rounded-lg border border-[#d2d2d7] bg-white text-[#1d1d1f] hover:bg-[#f5f5f7] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            CSV / Excel
          </button>
        </div>
      </div>

      {/* Optional Quick-Add Inline Form */}
      {showQuickAdd && (
        <form
          onSubmit={handleQuickAddSubmit}
          className="p-4 rounded-xl bg-[#f5f5f7] border border-[#d2d2d7] space-y-3"
        >
          <div className="text-[12.5px] font-semibold text-[#042447]">
            {isEs
              ? `Registrar nueva escala ISS en ${port.name}`
              : `Log new ISS vessel call at ${port.name}`}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            <div>
              <label className="block text-[11px] text-[#6e6e73] mb-1">
                {isEs ? 'Fecha arribo' : 'Arrival Date'}
              </label>
              <input
                type="date"
                value={qaDate}
                onChange={(e) => setQaDate(e.target.value)}
                required
                className="w-full px-2.5 py-1.5 text-[12.5px] bg-white border border-[#d2d2d7] rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] text-[#6e6e73] mb-1">
                {isEs ? 'Nombre del buque' : 'Vessel Name'}
              </label>
              <input
                type="text"
                value={qaVessel}
                onChange={(e) => setQaVessel(e.target.value)}
                placeholder="MV / MT ..."
                required
                className="w-full px-2.5 py-1.5 text-[12.5px] bg-white border border-[#d2d2d7] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#6e6e73] mb-1">
                {isEs ? 'Agenciamiento' : 'Agency'}
              </label>
              <select
                value={qaAgencyType}
                onChange={(e) =>
                  setQaAgencyType(e.target.value as VesselCallAgencyType)
                }
                className="w-full px-2.5 py-1.5 text-[12.5px] bg-white border border-[#d2d2d7] rounded-lg"
              >
                {VESSEL_CALL_AGENCY_TYPES.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#6e6e73] mb-1">
                {isEs ? 'Tipo de buque' : 'Vessel Type'}
              </label>
              <select
                value={qaVesselType}
                onChange={(e) =>
                  setQaVesselType(e.target.value as VesselCallVesselType)
                }
                className="w-full px-2.5 py-1.5 text-[12.5px] bg-white border border-[#d2d2d7] rounded-lg"
              >
                {VESSEL_CALL_VESSEL_TYPES.map((vt) => (
                  <option key={vt} value={vt}>
                    {vt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#6e6e73] mb-1">
                {isEs ? 'Servicio' : 'Service'}
              </label>
              <select
                value={qaServiceType}
                onChange={(e) =>
                  setQaServiceType(e.target.value as VesselCallServiceType)
                }
                className="w-full px-2.5 py-1.5 text-[12.5px] bg-white border border-[#d2d2d7] rounded-lg"
              >
                {VESSEL_CALL_SERVICE_TYPES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#6e6e73] mb-1">
                {isEs ? 'Terminal' : 'Terminal'}
              </label>
              <input
                type="text"
                value={qaTerminal}
                onChange={(e) => setQaTerminal(e.target.value)}
                className="w-full px-2.5 py-1.5 text-[12.5px] bg-white border border-[#d2d2d7] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#6e6e73] mb-1">
                {isEs ? 'Carga / MT' : 'Cargo'}
              </label>
              <input
                type="text"
                value={qaCargo}
                onChange={(e) => setQaCargo(e.target.value)}
                placeholder={isEs ? 'Producto...' : 'Product...'}
                className="w-full px-2.5 py-1.5 text-[12.5px] bg-white border border-[#d2d2d7] rounded-lg"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2 text-[11.5px] text-[#6e6e73]">
              <span>IMO:</span>
              <input
                type="text"
                value={qaImo}
                onChange={(e) => setQaImo(e.target.value)}
                placeholder="9765432"
                className="w-24 px-2 py-1 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded"
              />
              <span>MT:</span>
              <input
                type="number"
                min={0}
                value={qaQtyMt}
                onChange={(e) => setQaQtyMt(Number(e.target.value) || 0)}
                className="w-24 px-2 py-1 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowQuickAdd(false)}
                className="px-3 py-1.5 text-[12px] font-medium text-[#6e6e73] hover:text-[#1d1d1f]"
              >
                {isEs ? 'Cancelar' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-[12.5px] font-semibold bg-[#0066cc] text-white rounded-lg hover:bg-[#0055aa]"
              >
                {isEs ? 'Guardar escala en gráfico y Sheets' : 'Save call to chart & Sheets'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="p-3.5 rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] flex flex-wrap items-center gap-2.5 text-[12.5px]">
        <div className="inline-flex items-center p-0.5 bg-white border border-[#d2d2d7] rounded-lg">
          <button
            type="button"
            onClick={() => setScopePort('active')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
              scopePort === 'active'
                ? 'bg-[#042447] text-white'
                : 'text-[#424245] hover:text-[#1d1d1f]'
            }`}
          >
            {port.name.replace('Puerto de ', '')}
          </button>
          <button
            type="button"
            onClick={() => setScopePort('all')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
              scopePort === 'all'
                ? 'bg-[#042447] text-white'
                : 'text-[#424245] hover:text-[#1d1d1f]'
            }`}
          >
            {isEs ? 'Todos los 22 puertos' : 'All 22 ports'}
          </button>
        </div>

        <select
          aria-label={isEs ? 'Filtrar año' : 'Filter year'}
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          className="px-2.5 py-1.5 bg-white border border-[#d2d2d7] rounded-lg text-[12px] text-[#1d1d1f]"
        >
          <option value="ALL">{isEs ? 'Todos los años' : 'All years'}</option>
          {analytics.availableYears.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>

        <select
          aria-label={isEs ? 'Filtrar agenciamiento' : 'Filter agency type'}
          value={filterAgency}
          onChange={(e) =>
            setFilterAgency(e.target.value as VesselCallAgencyType | 'ALL')
          }
          className="px-2.5 py-1.5 bg-white border border-[#d2d2d7] rounded-lg text-[12px] text-[#1d1d1f]"
        >
          <option value="ALL">
            {isEs ? 'Agenciamiento: Todos' : 'Agency: All'}
          </option>
          {VESSEL_CALL_AGENCY_TYPES.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>

        <select
          aria-label={isEs ? 'Filtrar tipo de buque' : 'Filter vessel type'}
          value={filterVesselType}
          onChange={(e) =>
            setFilterVesselType(e.target.value as VesselCallVesselType | 'ALL')
          }
          className="px-2.5 py-1.5 bg-white border border-[#d2d2d7] rounded-lg text-[12px] text-[#1d1d1f]"
        >
          <option value="ALL">
            {isEs ? 'Tipo de buque: Todos' : 'Vessel Type: All'}
          </option>
          {VESSEL_CALL_VESSEL_TYPES.map((vt) => (
            <option key={vt} value={vt}>
              {vt}
            </option>
          ))}
        </select>

        <select
          aria-label={isEs ? 'Filtrar tipo de servicio' : 'Filter service type'}
          value={filterService}
          onChange={(e) =>
            setFilterService(e.target.value as VesselCallServiceType | 'ALL')
          }
          className="px-2.5 py-1.5 bg-white border border-[#d2d2d7] rounded-lg text-[12px] text-[#1d1d1f]"
        >
          <option value="ALL">
            {isEs ? 'Servicio: Todos' : 'Service: All'}
          </option>
          {VESSEL_CALL_SERVICE_TYPES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Executive KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-[#e5e5ea] bg-white">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73]">
            {isEs ? 'Escalas Totales ISS' : 'Total ISS Calls'}
          </div>
          <div className="text-[26px] font-mono font-semibold text-[#1d1d1f] mt-1 leading-none">
            {analytics.totalCalls}
          </div>
          <div className="text-[12px] text-[#6e6e73] mt-1.5">
            {analytics.totalCargoMt.toLocaleString('en-US')} MT{' '}
            {isEs ? 'movilizadas' : 'cargo handled'}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[#e5e5ea] bg-white">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#042447]">
            Charter
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-[26px] font-mono font-semibold text-[#042447] leading-none">
              {analytics.charterCount}
            </span>
            <span className="text-[13px] font-mono font-medium text-[#0066cc]">
              {analytics.charterPct}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-[#e5e5ea] rounded-full mt-2.5 overflow-hidden">
            <div
              className="h-full bg-[#042447]"
              style={{ width: `${analytics.charterPct}%` }}
            />
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[#e5e5ea] bg-white">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#b45309]">
            Husbandry
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-[26px] font-mono font-semibold text-[#b45309] leading-none">
              {analytics.husbandryCount}
            </span>
            <span className="text-[13px] font-mono font-medium text-[#d97706]">
              {analytics.husbandryPct}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-[#e5e5ea] rounded-full mt-2.5 overflow-hidden">
            <div
              className="h-full bg-[#d97706]"
              style={{ width: `${analytics.husbandryPct}%` }}
            />
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[#e5e5ea] bg-white">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73]">
            {isEs ? 'Mes Pico de Afluencia' : 'Peak Traffic Month'}
          </div>
          <div className="text-[22px] font-mono font-semibold text-[#1d1d1f] mt-1 leading-tight">
            {peakLabel}
          </div>
          <div className="text-[12px] text-[#6e6e73] mt-1">
            {analytics.byVesselType[0]
              ? `${isEs ? 'Líder:' : 'Top:'} ${analytics.byVesselType[0].key}`
              : isEs
              ? 'Sin registros'
              : 'No records'}
          </div>
        </div>
      </div>

      {/* Main Monthly Stacked Column Chart (Jan - Dec) */}
      <div className="border border-[#e5e5ea] rounded-xl bg-white overflow-hidden">
        <div className="px-5 py-4 bg-[#f5f5f7] border-b border-[#e5e5ea] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#042447]" />
            <div>
              <h4 className="text-[14.5px] font-semibold text-[#1d1d1f]">
                {isEs
                  ? 'Comparativa Mensual de Afluencia de Buques (Ene – Dic)'
                  : 'Monthly Vessel Traffic Comparison (Jan – Dec)'}
              </h4>
              <p className="text-[12px] text-[#6e6e73]">
                {chartMode === 'agency'
                  ? isEs
                    ? 'Barras apiladas por mes comparando escalas Charter vs Husbandry.'
                    : 'Monthly stacked bars comparing Charter vs Husbandry vessel calls.'
                  : chartMode === 'vessel_type'
                  ? isEs
                    ? 'Distribución mensual segmentada por tipo de buque atendido.'
                    : 'Monthly breakdown segmented by vessel type.'
                  : isEs
                  ? 'Distribución mensual segmentada por tipo de servicio ISS.'
                  : 'Monthly breakdown segmented by ISS service type.'}
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label={isEs ? 'Modo del gráfico' : 'Chart mode'}
            className="inline-flex items-center p-0.5 bg-white border border-[#d2d2d7] rounded-lg"
          >
            {(
              [
                ['agency', 'Charter vs Husbandry'],
                ['vessel_type', isEs ? 'Por Tipo de Buque' : 'By Vessel Type'],
                ['service', isEs ? 'Por Servicio' : 'By Service'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setChartMode(mode)}
                className={`px-2.5 py-1 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap ${
                  chartMode === mode
                    ? 'bg-[#042447] text-white'
                    : 'text-[#424245] hover:text-[#1d1d1f]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5">
          {/* Legend + Active Hover Summary */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap items-center gap-4 text-[12px]">
              {activeLegend.map((item) => (
                <span
                  key={item.key}
                  className="inline-flex items-center gap-1.5 text-[#424245]"
                >
                  <span
                    className="w-3 h-3 rounded-sm inline-block shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.label}
                </span>
              ))}
            </div>

            {hoveredBucket && (
              <div className="text-[12px] font-mono bg-[#f5f5f7] border border-[#e5e5ea] px-3 py-1 rounded-md text-[#1d1d1f]">
                <strong>
                  {isEs ? hoveredBucket.labelEs : hoveredBucket.labelEn}:
                </strong>{' '}
                {hoveredBucket.total} {isEs ? 'escalas' : 'calls'} · Charter{' '}
                {hoveredBucket.charter} / Husbandry {hoveredBucket.husbandry}
              </div>
            )}
          </div>

          {/* Responsive 12-Month Stacked Bar Grid */}
          <div className="relative pt-4 pb-2">
            {/* Horizontal guide lines */}
            <div className="grid grid-cols-12 gap-2 sm:gap-3 items-end h-[220px] border-b border-[#d2d2d7] pb-2">
              {analytics.months.map((bucket) => {
                const segments: Array<{ key: string; value: number; color: string }> =
                  chartMode === 'agency'
                    ? [
                        { key: 'Charter', value: bucket.charter, color: '#042447' },
                        { key: 'Husbandry', value: bucket.husbandry, color: '#d97706' },
                      ].filter((s) => s.value > 0)
                    : chartMode === 'vessel_type'
                    ? VESSEL_CALL_VESSEL_TYPES.map((vt) => ({
                        key: vt,
                        value: bucket.byVesselType[vt] ?? 0,
                        color: VESSEL_TYPE_COLORS[vt],
                      })).filter((s) => s.value > 0)
                    : VESSEL_CALL_SERVICE_TYPES.map((st) => ({
                        key: st,
                        value: bucket.byServiceType[st] ?? 0,
                        color: SERVICE_TYPE_COLORS[st],
                      })).filter((s) => s.value > 0);

                const totalHeightPct =
                  bucket.total > 0
                    ? Math.max(10, Math.round((bucket.total / maxMonthlyCount) * 100))
                    : 0;

                const isHovered = hoveredMonth === bucket.monthIndex;

                return (
                  <div
                    key={bucket.monthIndex}
                    onMouseEnter={() => setHoveredMonth(bucket.monthIndex)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    className="h-full flex flex-col items-center justify-end group cursor-pointer"
                  >
                    <div
                      className={`text-[11px] font-mono font-semibold mb-1.5 transition-colors ${
                        bucket.total > 0
                          ? isHovered
                            ? 'text-[#0066cc]'
                            : 'text-[#1d1d1f]'
                          : 'text-[#a1a1a6]'
                      }`}
                    >
                      {bucket.total > 0 ? bucket.total : '0'}
                    </div>

                    <div
                      className={`w-full max-w-[44px] rounded-t-md overflow-hidden flex flex-col-reverse transition-all ${
                        isHovered ? 'ring-2 ring-[#0066cc]/40' : ''
                      }`}
                      style={{
                        height: `${totalHeightPct}%`,
                        minHeight: bucket.total > 0 ? '8px' : '2px',
                        backgroundColor: bucket.total === 0 ? '#f1f5f9' : 'transparent',
                      }}
                    >
                      {segments.map((seg) => {
                        const segPct = (seg.value / Math.max(1, bucket.total)) * 100;
                        return (
                          <div
                            key={seg.key}
                            style={{
                              height: `${segPct}%`,
                              backgroundColor: seg.color,
                            }}
                            title={`${isEs ? bucket.labelEs : bucket.labelEn} · ${seg.key}: ${seg.value}`}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Month Labels + Mini Charter/Husbandry Split */}
            <div className="grid grid-cols-12 gap-2 sm:gap-3 pt-2 text-center">
              {analytics.months.map((bucket) => (
                <div key={bucket.monthIndex} className="leading-tight">
                  <div className="text-[11.5px] font-semibold text-[#1d1d1f]">
                    {isEs ? bucket.labelEs : bucket.labelEn}
                  </div>
                  <div className="text-[10px] font-mono text-[#6e6e73] mt-0.5">
                    {bucket.charter}C/{bucket.husbandry}H
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Breakdown Cards: By Vessel Type & By Service */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Vessel Type Breakdown */}
        <div className="border border-[#e5e5ea] rounded-xl p-5 bg-white space-y-3.5">
          <div className="flex items-center justify-between">
            <h4 className="text-[14px] font-semibold text-[#1d1d1f]">
              {isEs ? 'Afluencia por Tipo de Buque' : 'Traffic by Vessel Type'}
            </h4>
            <span className="text-[11.5px] font-mono text-[#6e6e73]">
              {analytics.byVesselType.length}{' '}
              {isEs ? 'segmentos' : 'segments'}
            </span>
          </div>

          {analytics.byVesselType.length === 0 ? (
            <p className="text-[12.5px] text-[#6e6e73] py-4">
              {isEs
                ? 'Aún no hay escalas registradas para los filtros seleccionados.'
                : 'No vessel calls match the active filters.'}
            </p>
          ) : (
            <div className="space-y-3">
              {analytics.byVesselType.map((item) => {
                const color =
                  VESSEL_TYPE_COLORS[item.key as VesselCallVesselType] ?? '#042447';
                return (
                  <div key={item.key} className="space-y-1">
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="font-medium text-[#1d1d1f]">{item.key}</span>
                      <span className="font-mono text-[#424245]">
                        <strong>{item.count}</strong> ({item.pct}%) ·{' '}
                        <span className="text-[#042447]">{item.charter}C</span> /{' '}
                        <span className="text-[#b45309]">{item.husbandry}H</span>
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#f1f5f9] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${item.pct}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Service Type Breakdown */}
        <div className="border border-[#e5e5ea] rounded-xl p-5 bg-white space-y-3.5">
          <div className="flex items-center justify-between">
            <h4 className="text-[14px] font-semibold text-[#1d1d1f]">
              {isEs ? 'Afluencia por Tipo de Servicio' : 'Traffic by Service Type'}
            </h4>
            <span className="text-[11.5px] font-mono text-[#6e6e73]">
              {analytics.byServiceType.length}{' '}
              {isEs ? 'servicios' : 'services'}
            </span>
          </div>

          {analytics.byServiceType.length === 0 ? (
            <p className="text-[12.5px] text-[#6e6e73] py-4">
              {isEs
                ? 'Aún no hay escalas registradas para los filtros seleccionados.'
                : 'No vessel calls match the active filters.'}
            </p>
          ) : (
            <div className="space-y-3">
              {analytics.byServiceType.map((item) => {
                const color =
                  SERVICE_TYPE_COLORS[item.key as VesselCallServiceType] ?? '#0066cc';
                return (
                  <div key={item.key} className="space-y-1">
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="font-medium text-[#1d1d1f]">{item.key}</span>
                      <span className="font-mono text-[#424245]">
                        <strong>{item.count}</strong> ({item.pct}%) ·{' '}
                        <span className="text-[#042447]">{item.charter}C</span> /{' '}
                        <span className="text-[#b45309]">{item.husbandry}H</span>
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#f1f5f9] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${item.pct}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Consultable Saved Calls Ledger */}
      <div className="border border-[#e5e5ea] rounded-xl overflow-hidden bg-white">
        <div className="px-5 py-3.5 bg-[#f5f5f7] border-b border-[#e5e5ea] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[#1d1d1f]">
            <Ship className="w-4 h-4 text-[#042447]" />
            {isEs
              ? `Historial Consultable de Escalas (${analytics.filteredRecords.length})`
              : `Consultable Vessel Call History (${analytics.filteredRecords.length})`}
          </div>
          <span className="text-[12px] text-[#6e6e73]">
            {isEs
              ? 'Haz clic en "Consultar / Editar" para reabrir Daily Prospect y Checklist/SOF.'
              : 'Click "Open / Edit" to reload the vessel into Daily Prospect & Checklist/SOF.'}
          </span>
        </div>

        <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-[12.5px]">
            <thead className="sticky top-0 bg-[#f8fafc] border-b border-[#e5e5ea] text-[11px] uppercase tracking-wider text-[#6e6e73]">
              <tr>
                <th className="py-2.5 px-4 font-semibold">{isEs ? 'Fecha' : 'Date'}</th>
                {scopePort === 'all' && (
                  <th className="py-2.5 px-3 font-semibold">{isEs ? 'Puerto' : 'Port'}</th>
                )}
                <th className="py-2.5 px-3 font-semibold">{isEs ? 'Buque' : 'Vessel'}</th>
                <th className="py-2.5 px-3 font-semibold">{isEs ? 'Agenciamiento' : 'Agency'}</th>
                <th className="py-2.5 px-3 font-semibold">{isEs ? 'Tipo' : 'Type'}</th>
                <th className="py-2.5 px-3 font-semibold">{isEs ? 'Servicio' : 'Service'}</th>
                <th className="py-2.5 px-3 font-semibold">{isEs ? 'Terminal / Carga' : 'Terminal / Cargo'}</th>
                <th className="py-2.5 px-3 font-semibold text-right">SOF</th>
                <th className="py-2.5 px-4 font-semibold text-right">{isEs ? 'Acciones' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e5ea]">
              {analytics.filteredRecords.map((rec) => {
                const done = rec.milestones.filter((m) => m.completed).length;
                const pct = Math.round((done / Math.max(1, rec.milestones.length)) * 100);
                const isHusbandry = rec.agencyType === 'Husbandry';
                return (
                  <tr key={rec.id} className="hover:bg-[#f8fafc]">
                    <td className="py-2.5 px-4 font-mono text-[#424245] whitespace-nowrap">
                      {rec.arrivalDate || rec.updatedAt.slice(0, 10)}
                    </td>
                    {scopePort === 'all' && (
                      <td className="py-2.5 px-3 text-[#424245] whitespace-nowrap">
                        {portNameMap.get(rec.portId) ?? rec.portId.toUpperCase()}
                      </td>
                    )}
                    <td className="py-2.5 px-3 font-semibold text-[#1d1d1f] whitespace-nowrap">
                      {rec.vesselName}
                      {rec.imo && (
                        <span className="block text-[11px] font-mono font-normal text-[#6e6e73]">
                          IMO {rec.imo}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded ${
                          isHusbandry
                            ? 'bg-[#fef3c7] text-[#92400e]'
                            : 'bg-[#e0f2fe] text-[#042447]'
                        }`}
                      >
                        {rec.agencyType ?? 'Charter'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[#424245] whitespace-nowrap">
                      {rec.vesselType ?? 'Dry Bulk'}
                    </td>
                    <td className="py-2.5 px-3 text-[#424245] whitespace-nowrap">
                      {rec.serviceType ?? 'Full Agency'}
                    </td>
                    <td className="py-2.5 px-3 text-[#424245]">
                      <div className="font-medium text-[#1d1d1f]">{rec.terminalName || '—'}</div>
                      <div className="text-[11px] text-[#6e6e73]">
                        {rec.cargo}
                        {rec.cargoQtyMt > 0 ? ` · ${rec.cargoQtyMt.toLocaleString('en-US')} MT` : ''}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[#424245] whitespace-nowrap">
                      {pct}%
                    </td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenCallInWorkspace(rec)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-medium text-[#0066cc] hover:bg-[#f0f7ff] rounded-md transition-colors"
                        >
                          <ExternalLink className="w-3 h-3" />
                          {isEs ? 'Consultar / Editar' : 'Open / Edit'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCall(rec.id)}
                          aria-label={isEs ? 'Eliminar registro' : 'Delete record'}
                          className="p-1 text-[#6e6e73] hover:text-[#b91c1c] rounded transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
