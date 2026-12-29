import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardPaste,
  FileSpreadsheet,
  Link2,
  Upload,
  X,
} from 'lucide-react';
import type { HubState, Language } from '../types/port';
import {
  STANDARD_SHEET_META,
  type StandardSheetKey,
} from '../utils/berthStandardCatalog';
import {
  buildGoogleSheetCsvExportUrl,
  parseExcelWorkbookUpload,
  parseTsvOrCsvForSheet,
  type BerthStandardImportPreview,
} from '../utils/berthStandardExcel';

type ImportMode = 'xlsx' | 'paste' | 'gsheet';

interface BerthStandardImportModalProps {
  open: boolean;
  hubState: HubState;
  activePortId: string;
  activeBerthKey?: string;
  defaultSheet: StandardSheetKey;
  savedSheetUrl?: string;
  lang: Language;
  onApplyImport: (preview: BerthStandardImportPreview, sheetUrl?: string) => void;
  onClose: () => void;
}

export function BerthStandardImportModal({
  open,
  hubState,
  activePortId,
  activeBerthKey,
  defaultSheet,
  savedSheetUrl,
  lang,
  onApplyImport,
  onClose,
}: BerthStandardImportModalProps) {
  const [mode, setMode] = useState<ImportMode>('xlsx');
  const [targetSheet, setTargetSheet] = useState<StandardSheetKey>(defaultSheet);
  const [pasteText, setPasteText] = useState('');
  const [sheetUrl, setSheetUrl] = useState(savedSheetUrl ?? '');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [preview, setPreview] = useState<BerthStandardImportPreview | null>(null);

  if (!open) return null;

  const activePort = hubState.ports.find((p) => p.id === activePortId);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setLoading(true);
    try {
      const buf = await file.arrayBuffer();
      const parsed = parseExcelWorkbookUpload(buf, hubState, activePortId, activeBerthKey);
      setPreview(parsed);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : lang === 'es'
          ? 'No se pudo leer el archivo Excel.'
          : 'Could not read Excel file.'
      );
      setPreview(null);
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  const handleParsePaste = () => {
    setErrorMsg('');
    if (!pasteText.trim()) {
      setErrorMsg(
        lang === 'es'
          ? 'Pega primero las celdas copiadas desde Excel o Google Sheets.'
          : 'Paste copied cells from Excel or Google Sheets first.'
      );
      return;
    }
    const parsed = parseTsvOrCsvForSheet(
      pasteText,
      targetSheet,
      hubState,
      activePortId,
      activeBerthKey
    );
    setPreview(parsed);
  };

  const handleFetchGoogleSheet = async () => {
    setErrorMsg('');
    const csvUrl = buildGoogleSheetCsvExportUrl(sheetUrl);
    if (!csvUrl) {
      setErrorMsg(
        lang === 'es'
          ? 'Ingresa un enlace válido de Google Sheets.'
          : 'Enter a valid Google Sheets URL.'
      );
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(csvUrl);
      if (!res.ok) {
        throw new Error(
          lang === 'es'
            ? `Error HTTP ${res.status}. Verifica que el Google Sheet sea visible por enlace (Cualquiera con el enlace) o pega los datos en la pestaña "Pegar tabla".`
            : `HTTP ${res.status}. Verify the Google Sheet is shared via link or use Paste mode.`
        );
      }
      const csvText = await res.text();
      const parsed = parseTsvOrCsvForSheet(
        csvText,
        targetSheet,
        hubState,
        activePortId,
        activeBerthKey
      );
      setPreview(parsed);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : lang === 'es'
          ? 'No se pudo descargar el CSV del enlace.'
          : 'Failed to fetch CSV from Google Sheets URL.'
      );
      setPreview(null);
    } finally {
      setLoading(false);
    }
  };

  const totalActionableChanges = preview
    ? preview.fieldUpdateCount +
      preview.counts.equipment +
      preview.counts.rates +
      preview.counts.facilities +
      preview.counts.sources
    : 0;

  return (
    <div
      className="fixed inset-0 z-[150] bg-black/45 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'es' ? 'Importar o pegar datos de las 5 hojas' : 'Import or paste 5-sheet data'}
    >
      <div className="w-full max-w-2xl bg-white rounded-xl border border-[#d2d2d7] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="px-5 py-4 bg-[#f5f5f7] border-b border-[#e5e5ea] flex items-center justify-between gap-3">
          <div>
            <h3 className="text-[16px] font-semibold text-[#1d1d1f]">
              {lang === 'es'
                ? 'Importar / Pegar desde Excel o Google Sheets'
                : 'Import / Paste from Excel or Google Sheets'}
            </h3>
            <p className="text-[12px] text-[#6e6e73]">
              {lang === 'es'
                ? `Puerto destino por defecto: ${activePort?.name ?? activePortId}. Empareja registros por ID sin duplicar.`
                : `Default target port: ${activePort?.name ?? activePortId}. Upserts cleanly by ID without duplicates.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'es' ? 'Cerrar modal de importación' : 'Close import modal'}
            className="w-8 h-8 rounded-lg bg-white border border-[#d2d2d7] hover:bg-[#e5e5ea] flex items-center justify-center text-[#1d1d1f]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Mode Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#f5f5f7] rounded-lg border border-[#e5e5ea]">
            <button
              type="button"
              onClick={() => {
                setMode('xlsx');
                setPreview(null);
                setErrorMsg('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 text-[12px] font-medium rounded-md transition-colors ${
                mode === 'xlsx'
                  ? 'bg-white text-[#042447] border border-[#d2d2d7]'
                  : 'text-[#6e6e73] hover:text-[#1d1d1f]'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              {lang === 'es' ? 'Subir .xlsx' : 'Upload .xlsx'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('paste');
                setPreview(null);
                setErrorMsg('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 text-[12px] font-medium rounded-md transition-colors ${
                mode === 'paste'
                  ? 'bg-white text-[#042447] border border-[#d2d2d7]'
                  : 'text-[#6e6e73] hover:text-[#1d1d1f]'
              }`}
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              {lang === 'es' ? 'Pegar tabla' : 'Paste cells'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('gsheet');
                setPreview(null);
                setErrorMsg('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 text-[12px] font-medium rounded-md transition-colors ${
                mode === 'gsheet'
                  ? 'bg-white text-[#042447] border border-[#d2d2d7]'
                  : 'text-[#6e6e73] hover:text-[#1d1d1f]'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              Google Sheets
            </button>
          </div>

          {mode === 'xlsx' && (
            <div className="p-6 border border-dashed border-[#0066cc]/40 rounded-lg bg-[#f5f5f7] text-center space-y-2.5">
              <Upload className="w-6 h-6 text-[#0066cc] mx-auto" />
              <div className="text-[13px] font-medium text-[#1d1d1f]">
                {lang === 'es'
                  ? 'Selecciona un libro Excel (.xlsx / .xls) con hasta 5 hojas'
                  : 'Select an Excel workbook (.xlsx / .xls) with up to 5 sheets'}
              </div>
              <p className="text-[11px] text-[#6e6e73] max-w-md mx-auto">
                {lang === 'es'
                  ? 'Detecta automáticamente Berth Master Profile, Cargo equipment inventory, Rates, Cargo acceptance & facilities y Sources and verification.'
                  : 'Auto-detects all 5 standard sheets by sheet name or column headers.'}
              </p>
              <label className="inline-flex items-center gap-1.5 px-4 py-2 text-[12px] font-medium text-white bg-[#042447] hover:bg-[#0b315d] rounded-lg cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {loading
                  ? lang === 'es'
                    ? 'Analizando...'
                    : 'Parsing...'
                  : lang === 'es'
                  ? 'Elegir archivo Excel'
                  : 'Choose Excel file'}
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {(mode === 'paste' || mode === 'gsheet') && (
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="import-target-sheet"
                  className="block text-[11px] font-semibold text-[#424245] mb-1"
                >
                  {lang === 'es' ? 'Hoja destino' : 'Target sheet'}
                </label>
                <select
                  id="import-target-sheet"
                  value={targetSheet}
                  onChange={(e) => {
                    setTargetSheet(e.target.value as StandardSheetKey);
                    setPreview(null);
                  }}
                  className="w-full px-3 py-2 text-[12px] bg-white border border-[#d2d2d7] rounded-lg text-[#1d1d1f]"
                >
                  {(Object.keys(STANDARD_SHEET_META) as StandardSheetKey[]).map((key) => (
                    <option key={key} value={key}>
                      {STANDARD_SHEET_META[key].titleEs} ({STANDARD_SHEET_META[key].excelName})
                    </option>
                  ))}
                </select>
              </div>

              {mode === 'paste' && (
                <div className="space-y-2">
                  <label
                    htmlFor="import-paste-area"
                    className="block text-[11px] font-semibold text-[#424245]"
                  >
                    {lang === 'es'
                      ? 'Pega aquí las filas copiadas desde Excel o Google Sheets (con encabezados)'
                      : 'Paste copied rows from Excel or Google Sheets (with headers)'}
                  </label>
                  <textarea
                    id="import-paste-area"
                    rows={7}
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    placeholder={
                      targetSheet === 'profile'
                        ? 'Section\tField\tUnit / type\tCollection priority\tValue\nBerth structure\tLatest depth survey date\tDate\tPriority\t2026-04-01'
                        : 'Terminal\tBerth\t...\n...'
                    }
                    className="w-full px-3 py-2 text-[11px] font-mono bg-[#f5f5f7] border border-[#d2d2d7] rounded-lg text-[#1d1d1f]"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleParsePaste}
                      className="px-3.5 py-1.5 text-[12px] font-medium text-white bg-[#0066cc] hover:bg-[#0055aa] rounded-lg"
                    >
                      {lang === 'es' ? 'Analizar vista previa' : 'Analyze preview'}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'gsheet' && (
                <div className="space-y-2">
                  <label
                    htmlFor="import-gsheet-url"
                    className="block text-[11px] font-semibold text-[#424245]"
                  >
                    {lang === 'es'
                      ? 'Enlace público de Google Sheets (incluye #gid=... de la pestaña deseada)'
                      : 'Public Google Sheets URL (include #gid=... for the specific tab)'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="import-gsheet-url"
                      type="url"
                      value={sheetUrl}
                      onChange={(e) => setSheetUrl(e.target.value)}
                      placeholder="https://docs.google.com/spreadsheets/d/.../edit#gid=0"
                      className="flex-1 px-3 py-2 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-lg text-[#1d1d1f]"
                    />
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleFetchGoogleSheet}
                      className="px-3.5 py-2 text-[12px] font-medium text-white bg-[#0066cc] hover:bg-[#0055aa] rounded-lg disabled:opacity-50"
                    >
                      {loading
                        ? lang === 'es'
                          ? 'Leyendo...'
                          : 'Fetching...'
                        : lang === 'es'
                        ? 'Leer hoja'
                        : 'Fetch tab'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-lg bg-[#fef2f2] border border-[#fecaca] text-[12px] text-[#b91c1c] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Dry-run preview summary */}
          {preview && (
            <div className="p-4 rounded-lg bg-[#f5f5f7] border border-[#d2d2d7] space-y-3">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[#042447]">
                <CheckCircle2 className="w-4 h-4 text-[#047857]" />
                {lang === 'es'
                  ? 'Vista previa lista para aplicar'
                  : 'Dry-run preview ready to apply'}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[12px]">
                <div className="p-2.5 bg-white border border-[#e5e5ea] rounded-md">
                  <div className="text-[10px] uppercase text-[#6e6e73]">Hoja 1 (Campos)</div>
                  <div className="font-mono font-semibold text-[#1d1d1f] tabular-nums">
                    {preview.fieldUpdateCount}
                  </div>
                  <div className="text-[10px] text-[#6e6e73]">
                    {preview.berthUpdateCount} {lang === 'es' ? 'muelles' : 'berths'}
                  </div>
                </div>
                <div className="p-2.5 bg-white border border-[#e5e5ea] rounded-md">
                  <div className="text-[10px] uppercase text-[#6e6e73]">Hoja 2 (Equipos)</div>
                  <div className="font-mono font-semibold text-[#1d1d1f] tabular-nums">
                    {preview.counts.equipment}
                  </div>
                </div>
                <div className="p-2.5 bg-white border border-[#e5e5ea] rounded-md">
                  <div className="text-[10px] uppercase text-[#6e6e73]">Hoja 3 (Rates)</div>
                  <div className="font-mono font-semibold text-[#1d1d1f] tabular-nums">
                    {preview.counts.rates}
                  </div>
                </div>
                <div className="p-2.5 bg-white border border-[#e5e5ea] rounded-md">
                  <div className="text-[10px] uppercase text-[#6e6e73]">Hoja 4 (Instal.)</div>
                  <div className="font-mono font-semibold text-[#1d1d1f] tabular-nums">
                    {preview.counts.facilities}
                  </div>
                </div>
                <div className="p-2.5 bg-white border border-[#e5e5ea] rounded-md">
                  <div className="text-[10px] uppercase text-[#6e6e73]">Hoja 5 (Fuentes)</div>
                  <div className="font-mono font-semibold text-[#1d1d1f] tabular-nums">
                    {preview.counts.sources}
                  </div>
                </div>
              </div>

              {preview.warnings.length > 0 && (
                <div className="p-2.5 rounded-md bg-[#fffbeb] border border-[#fde68a] text-[11px] text-[#92400e] space-y-1 max-h-28 overflow-y-auto">
                  <div className="font-semibold">
                    {lang === 'es' ? 'Avisos detectados:' : 'Warnings:'}
                  </div>
                  {preview.warnings.slice(0, 8).map((w, idx) => (
                    <div key={idx}>• {w}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 bg-[#f5f5f7] border-t border-[#e5e5ea] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-[12px] font-medium text-[#424245] bg-white border border-[#d2d2d7] hover:bg-[#e5e5ea] rounded-lg"
          >
            {lang === 'es' ? 'Cancelar' : 'Cancel'}
          </button>
          <button
            type="button"
            disabled={!preview || totalActionableChanges === 0}
            onClick={() => {
              if (!preview) return;
              onApplyImport(preview, mode === 'gsheet' ? sheetUrl : undefined);
            }}
            className="px-4 py-2 text-[12px] font-medium text-white bg-[#042447] hover:bg-[#0b315d] rounded-lg disabled:opacity-45"
          >
            {lang === 'es'
              ? `Confirmar e Importar (${totalActionableChanges})`
              : `Confirm & Import (${totalActionableChanges})`}
          </button>
        </div>
      </div>
    </div>
  );
}
