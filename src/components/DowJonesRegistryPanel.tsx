import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  FileDown,
  Loader2,
  Paperclip,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { resolveDocumentLinkUrl } from '../utils/driveLinks';
import { getGoogleWorkspaceAccessToken } from '../utils/googleWorkspaceAuth';
import { downloadDriveFileWithToken } from '../utils/googleWorkspaceApi';
import { DriveFolderSyncBar } from './DriveFolderSyncBar';
import type {
  DowJonesCompanyRecord,
  DowJonesRiskStatus,
  DriveSyncedFile,
  Language,
} from '../types/port';

interface DowJonesRegistryPanelProps {
  records: DowJonesCompanyRecord[];
  driveFolderUrl: string;
  driveFiles: DriveSyncedFile[];
  lang: Language;
  disableDownloads?: boolean;
  onSaveRecord: (record: DowJonesCompanyRecord) => void;
  onDeleteRecord: (id: string) => void;
  onSaveDriveFolderUrl: (url: string) => void;
  onUpdateDriveFiles: (files: DriveSyncedFile[]) => void;
}

type RiskFilter = 'ALL' | 'NO_RISK' | 'LOW_MED' | 'HIGH_PENDING';

const RISK_OPTIONS: DowJonesRiskStatus[] = [
  'NO RISK',
  'LOW RISK',
  'MEDIUM RISK',
  'HIGH RISK',
  'PENDING REVIEW',
];

function getRiskStyle(status: DowJonesRiskStatus): {
  textClass: string;
  dotIcon: 'ok' | 'warn';
} {
  switch (status) {
    case 'NO RISK':
      return { textClass: 'text-[#15803d]', dotIcon: 'ok' };
    case 'LOW RISK':
      return { textClass: 'text-[#0066cc]', dotIcon: 'ok' };
    case 'MEDIUM RISK':
      return { textClass: 'text-[#b45309]', dotIcon: 'warn' };
    case 'HIGH RISK':
      return { textClass: 'text-[#b91c1c]', dotIcon: 'warn' };
    case 'PENDING REVIEW':
      return { textClass: 'text-[#6e6e73]', dotIcon: 'warn' };
  }
}

export function formatDowJonesCopyText(rec: DowJonesCompanyRecord): string {
  const lines = [
    `DOW JONES COMPLIANCE VALIDATION`,
    `Empresa: ${rec.companyName}`,
    `Tipo: ${rec.validationType}`,
    `Estatus: ${rec.riskStatus}`,
    `Fecha: ${rec.validationDate}`,
    `Periodo: ${rec.validityPeriod}`,
    `Observación: ${rec.observation || '—'}`,
  ];
  if (rec.countryOrImo?.trim()) {
    lines.push(`Perfil / Referencia: ${rec.countryOrImo.trim()}`);
  }
  if (rec.documentUrl?.trim()) {
    lines.push(`Respaldo Drive: ${rec.documentUrl.trim()}`);
  }
  return lines.join('\n');
}

export function DowJonesRegistryPanel({
  records,
  driveFolderUrl,
  driveFiles,
  lang,
  disableDownloads = false,
  onSaveRecord,
  onDeleteRecord,
  onSaveDriveFolderUrl,
  onUpdateDriveFiles,
}: DowJonesRegistryPanelProps) {
  const isEs = lang === 'es';
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Add / Edit form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [companyName, setCompanyName] = useState('');
  const [validationType, setValidationType] = useState('Validación comercial');
  const [riskStatus, setRiskStatus] = useState<DowJonesRiskStatus>('NO RISK');
  const [validationDate, setValidationDate] = useState('');
  const [validityPeriod, setValidityPeriod] = useState('');
  const [observation, setObservation] = useState('');
  const [countryOrImo, setCountryOrImo] = useState('');
  const [documentLabel, setDocumentLabel] = useState('');
  const [documentUrl, setDocumentUrl] = useState('');
  const [driveFileId, setDriveFileId] = useState<string | undefined>(undefined);
  const [driveMimeType, setDriveMimeType] = useState<string | undefined>(undefined);

  const openNewForm = (prefillFile?: DriveSyncedFile) => {
    setEditingId(null);
    setCompanyName(
      prefillFile
        ? prefillFile.name
            .replace(/\.[^.]+$/, '')
            .replace(/[_-]+/g, ' ')
            .replace(/^dow\s*jones\s*/i, '')
            .trim()
            .toUpperCase()
        : ''
    );
    setValidationType(isEs ? 'Validación comercial' : 'Commercial validation');
    setRiskStatus('NO RISK');
    const now = new Date();
    const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const dd = String(now.getDate()).padStart(2, '0');
    const yy = String(now.getFullYear()).slice(-2);
    setValidationDate(`${dd} ${months[now.getMonth()]} ${yy}`);
    setValidityPeriod(
      `${months[now.getMonth()].toUpperCase()} ${now.getFullYear()} - ${now.getFullYear() + 1}`
    );
    setObservation('—');
    setCountryOrImo('');
    setDocumentLabel(prefillFile?.name ?? '');
    setDocumentUrl(prefillFile?.webViewLink ?? '');
    setDriveFileId(prefillFile?.id);
    setDriveMimeType(prefillFile?.mimeType);
    setFormOpen(true);
  };

  const openEditForm = (rec: DowJonesCompanyRecord) => {
    setEditingId(rec.id);
    setCompanyName(rec.companyName);
    setValidationType(rec.validationType);
    setRiskStatus(rec.riskStatus);
    setValidationDate(rec.validationDate);
    setValidityPeriod(rec.validityPeriod);
    setObservation(rec.observation);
    setCountryOrImo(rec.countryOrImo ?? '');
    setDocumentLabel(rec.documentLabel ?? '');
    setDocumentUrl(rec.documentUrl ?? '');
    setDriveFileId(rec.driveFileId);
    setDriveMimeType(rec.driveMimeType);
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return;
    const rec: DowJonesCompanyRecord = {
      id: editingId ?? `dwj-${Date.now().toString(36)}`,
      companyName: companyName.trim().toUpperCase(),
      validationType: validationType.trim() || 'Validación comercial',
      validationTypeEn: validationType.trim() || 'Commercial validation',
      riskStatus,
      validationDate: validationDate.trim() || '—',
      validityPeriod: validityPeriod.trim() || '—',
      observation: observation.trim() || '—',
      countryOrImo: countryOrImo.trim() || undefined,
      documentLabel: documentLabel.trim() || undefined,
      documentUrl: documentUrl.trim() || undefined,
      driveFileId,
      driveMimeType,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    onSaveRecord(rec);
    setFormOpen(false);
    setEditingId(null);
  };

  const handleCopy = async (rec: DowJonesCompanyRecord) => {
    try {
      await navigator.clipboard.writeText(formatDowJonesCopyText(rec));
      setCopiedId(rec.id);
      setTimeout(() => setCopiedId((curr) => (curr === rec.id ? null : curr)), 1800);
    } catch {
      // ignore clipboard errors in restricted frames
    }
  };

  const handleDownloadBackup = async (rec: DowJonesCompanyRecord) => {
    if (disableDownloads) return;
    if (!rec.documentUrl?.trim() && !rec.driveFileId) {
      openEditForm(rec);
      return;
    }

    setDownloadingId(rec.id);
    try {
      const token = await getGoogleWorkspaceAccessToken();
      if (rec.driveFileId && token) {
        await downloadDriveFileWithToken({
          fileId: rec.driveFileId,
          filename: rec.documentLabel || `${rec.companyName}-DowJones.pdf`,
          mimeType: rec.driveMimeType,
          accessToken: token,
        });
        return;
      }
      if (rec.documentUrl?.trim()) {
        const resolved = resolveDocumentLinkUrl(rec.documentUrl);
        const a = document.createElement('a');
        a.href = resolved.href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        if (resolved.isDirectDownload) a.download = rec.documentLabel || '';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } finally {
      setDownloadingId(null);
    }
  };

  const counts = useMemo(() => {
    const noRisk = records.filter((r) => r.riskStatus === 'NO RISK').length;
    const lowMed = records.filter(
      (r) => r.riskStatus === 'LOW RISK' || r.riskStatus === 'MEDIUM RISK'
    ).length;
    const high = records.filter(
      (r) => r.riskStatus === 'HIGH RISK' || r.riskStatus === 'PENDING REVIEW'
    ).length;
    return { total: records.length, noRisk, lowMed, high };
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (riskFilter === 'NO_RISK' && r.riskStatus !== 'NO RISK') return false;
      if (
        riskFilter === 'LOW_MED' &&
        r.riskStatus !== 'LOW RISK' &&
        r.riskStatus !== 'MEDIUM RISK'
      ) {
        return false;
      }
      if (
        riskFilter === 'HIGH_PENDING' &&
        r.riskStatus !== 'HIGH RISK' &&
        r.riskStatus !== 'PENDING REVIEW'
      ) {
        return false;
      }
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        r.companyName.toLowerCase().includes(q) ||
        r.validationType.toLowerCase().includes(q) ||
        r.validityPeriod.toLowerCase().includes(q) ||
        r.observation.toLowerCase().includes(q) ||
        (r.countryOrImo ?? '').toLowerCase().includes(q) ||
        (r.documentLabel ?? '').toLowerCase().includes(q)
      );
    });
  }, [records, riskFilter, search]);

  return (
    <div className="rounded-2xl bg-[#f5f5f7] border border-[#e5e5ea] p-6 sm:p-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#0066cc]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              {isEs
                ? 'Dow Jones Risk & Compliance · Registro de Empresas Validadas'
                : 'Dow Jones Risk & Compliance · Validated Companies Registry'}
            </span>
          </div>
          <h3 className="mt-1 font-display text-[20px] font-semibold text-[#1d1d1f]">
            {isEs
              ? 'Empresas validadas, vigencia y respaldos descargables desde Drive'
              : 'Validated companies, screening validity & downloadable Drive certificates'}
          </h3>
          <p className="mt-1 text-[13px] text-[#424245] tabular-nums">
            {counts.total} {isEs ? 'empresas registradas' : 'registered companies'} ·{' '}
            <span className="text-[#15803d] font-medium">{counts.noRisk} NO RISK</span> ·{' '}
            <span className="text-[#0066cc] font-medium">
              {counts.lowMed} {isEs ? 'Riesgo Bajo/Medio' : 'Low/Medium'}
            </span>
            {counts.high > 0 && (
              <>
                {' '}
                ·{' '}
                <span className="text-[#b91c1c] font-medium">
                  {counts.high} {isEs ? 'Alto / Revisión' : 'High / Review'}
                </span>
              </>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => openNewForm()}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-white bg-[#042447] hover:bg-[#083566] rounded-lg transition-colors whitespace-nowrap self-start lg:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{isEs ? 'Registrar empresa validada' : 'Add validated company'}</span>
        </button>
      </div>

      {/* Google Drive Folder Connector for Dow Jones Certificates */}
      <DriveFolderSyncBar
        title={
          isEs
            ? 'Carpeta Google Drive · Certificados y Respaldos Dow Jones'
            : 'Google Drive Folder · Dow Jones Certificates & Backups'
        }
        subtitle={
          isEs
            ? 'Conecta tu carpeta de Google Drive donde guardas los PDFs de validación Dow Jones para descargarlos o vincularlos a cada empresa en 1 clic.'
            : 'Connect your Google Drive folder containing Dow Jones screening PDFs to download or attach them to any company in 1 click.'
        }
        folderUrl={driveFolderUrl}
        syncedFiles={driveFiles}
        lang={lang}
        disableDownloads={disableDownloads}
        onSaveFolderUrl={onSaveDriveFolderUrl}
        onSyncedFiles={onUpdateDriveFiles}
        onAttachFile={(file) => openNewForm(file)}
        attachActionLabel={isEs ? 'Crear ficha' : 'Create record'}
        compact
      />

      {/* Add / Edit Validation Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl bg-white border border-[#d2d2d7] p-5 space-y-4"
        >
          <div className="flex items-center justify-between pb-2.5 border-b border-[#e5e5ea]">
            <h4 className="font-display text-[15px] font-semibold text-[#1d1d1f]">
              {editingId
                ? isEs
                  ? 'Editar validación Dow Jones'
                  : 'Edit Dow Jones validation'
                : isEs
                ? 'Nueva validación Dow Jones'
                : 'New Dow Jones validation'}
            </h4>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditingId(null);
              }}
              className="text-[#6e6e73] hover:text-[#1d1d1f]"
              aria-label={isEs ? 'Cerrar formulario' : 'Close form'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div>
              <label
                htmlFor="dwj-company"
                className="block text-[11.5px] font-semibold text-[#424245] mb-1"
              >
                {isEs ? 'Empresa / Razón Social *' : 'Company Name *'}
              </label>
              <input
                id="dwj-company"
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Ej. KANAKIA SHIPPING AS."
                className="w-full px-3 py-1.5 text-[13px] bg-[#f8fafc] border border-[#d2d2d7] rounded-lg"
              />
            </div>

            <div>
              <label
                htmlFor="dwj-type"
                className="block text-[11.5px] font-semibold text-[#424245] mb-1"
              >
                {isEs ? 'Tipo de validación' : 'Validation Type'}
              </label>
              <input
                id="dwj-type"
                type="text"
                value={validationType}
                onChange={(e) => setValidationType(e.target.value)}
                placeholder="Validación comercial"
                className="w-full px-3 py-1.5 text-[13px] bg-[#f8fafc] border border-[#d2d2d7] rounded-lg"
              />
            </div>

            <div>
              <label
                htmlFor="dwj-risk"
                className="block text-[11.5px] font-semibold text-[#424245] mb-1"
              >
                {isEs ? 'Resultado / Nivel de riesgo' : 'Risk Result'}
              </label>
              <select
                id="dwj-risk"
                value={riskStatus}
                onChange={(e) => setRiskStatus(e.target.value as DowJonesRiskStatus)}
                className="w-full px-3 py-1.5 text-[13px] bg-[#f8fafc] border border-[#d2d2d7] rounded-lg"
              >
                {RISK_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dwj-date"
                className="block text-[11.5px] font-semibold text-[#424245] mb-1"
              >
                {isEs ? 'Fecha de validación' : 'Validation Date'}
              </label>
              <input
                id="dwj-date"
                type="text"
                value={validationDate}
                onChange={(e) => setValidationDate(e.target.value)}
                placeholder="01 sep 26"
                className="w-full px-3 py-1.5 text-[13px] bg-[#f8fafc] border border-[#d2d2d7] rounded-lg font-mono"
              />
            </div>

            <div>
              <label
                htmlFor="dwj-period"
                className="block text-[11.5px] font-semibold text-[#424245] mb-1"
              >
                {isEs ? 'Periodo de vigencia' : 'Validity Period'}
              </label>
              <input
                id="dwj-period"
                type="text"
                value={validityPeriod}
                onChange={(e) => setValidityPeriod(e.target.value)}
                placeholder="SEP 2026 - 2027"
                className="w-full px-3 py-1.5 text-[13px] bg-[#f8fafc] border border-[#d2d2d7] rounded-lg font-mono"
              />
            </div>

            <div>
              <label
                htmlFor="dwj-country"
                className="block text-[11.5px] font-semibold text-[#424245] mb-1"
              >
                {isEs ? 'País / Perfil / IMO (opcional)' : 'Country / Role / IMO (optional)'}
              </label>
              <input
                id="dwj-country"
                type="text"
                value={countryOrImo}
                onChange={(e) => setCountryOrImo(e.target.value)}
                placeholder="Ej. Noruega · Charterer"
                className="w-full px-3 py-1.5 text-[13px] bg-[#f8fafc] border border-[#d2d2d7] rounded-lg"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label
                htmlFor="dwj-obs"
                className="block text-[11.5px] font-semibold text-[#424245] mb-1"
              >
                {isEs ? 'Observación' : 'Observation'}
              </label>
              <input
                id="dwj-obs"
                type="text"
                value={observation}
                onChange={(e) => setObservation(e.target.value)}
                placeholder="— o notas de cumplimiento"
                className="w-full px-3 py-1.5 text-[13px] bg-[#f8fafc] border border-[#d2d2d7] rounded-lg"
              />
            </div>

            {/* Drive File Attachment */}
            {driveFiles.length > 0 && (
              <div className="sm:col-span-2 lg:col-span-3">
                <label
                  htmlFor="dwj-drive-pick"
                  className="block text-[11.5px] font-semibold text-[#0066cc] mb-1"
                >
                  {isEs
                    ? 'Elegir respaldo desde la carpeta de Google Drive conectada'
                    : 'Pick backup certificate from connected Google Drive folder'}
                </label>
                <select
                  id="dwj-drive-pick"
                  value={driveFileId ?? ''}
                  onChange={(e) => {
                    const picked = driveFiles.find((f) => f.id === e.target.value);
                    if (picked) {
                      setDriveFileId(picked.id);
                      setDriveMimeType(picked.mimeType);
                      setDocumentLabel(picked.name);
                      setDocumentUrl(picked.webViewLink);
                    }
                  }}
                  className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#0066cc]/40 rounded-lg"
                >
                  <option value="">
                    {isEs
                      ? '— Seleccionar archivo sincronizado de Drive —'
                      : '— Select synced Drive file —'}
                  </option>
                  {driveFiles.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.docTypeLabel})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="dwj-doc-label"
                className="block text-[11.5px] font-semibold text-[#424245] mb-1"
              >
                {isEs ? 'Nombre del documento adjunto' : 'Attached Document Name'}
              </label>
              <input
                id="dwj-doc-label"
                type="text"
                value={documentLabel}
                onChange={(e) => setDocumentLabel(e.target.value)}
                placeholder="DowJones_KANAKIA_2026.pdf"
                className="w-full px-3 py-1.5 text-[13px] bg-[#f8fafc] border border-[#d2d2d7] rounded-lg"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="dwj-doc-url"
                className="block text-[11.5px] font-semibold text-[#424245] mb-1"
              >
                {isEs
                  ? 'URL de archivo en Google Drive (descarga directa)'
                  : 'Google Drive File URL (direct download)'}
              </label>
              <input
                id="dwj-doc-url"
                type="url"
                value={documentUrl}
                onChange={(e) => {
                  setDocumentUrl(e.target.value);
                  setDriveFileId(undefined);
                }}
                placeholder="https://drive.google.com/file/d/..."
                className="w-full px-3 py-1.5 text-[13px] bg-[#f8fafc] border border-[#d2d2d7] rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#e5e5ea]">
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditingId(null);
              }}
              className="px-4 py-2 text-[12.5px] font-medium text-[#424245] bg-white border border-[#d2d2d7] rounded-lg hover:bg-[#f5f5f7]"
            >
              {isEs ? 'Cancelar' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-[12.5px] font-medium text-white bg-[#0066cc] hover:bg-[#0052a3] rounded-lg"
            >
              {editingId
                ? isEs
                  ? 'Guardar cambios'
                  : 'Save changes'
                : isEs
                ? 'Guardar validación'
                : 'Save validation'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white rounded-lg border border-[#e5e5ea]">
          {[
            { id: 'ALL' as RiskFilter, label: isEs ? 'Todas' : 'All' },
            { id: 'NO_RISK' as RiskFilter, label: 'NO RISK' },
            { id: 'LOW_MED' as RiskFilter, label: isEs ? 'Bajo / Medio' : 'Low / Medium' },
            { id: 'HIGH_PENDING' as RiskFilter, label: isEs ? 'Alto / Revisión' : 'High / Review' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setRiskFilter(btn.id)}
              className={`px-3 py-1.5 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap ${
                riskFilter === btn.id
                  ? 'bg-[#042447] text-white'
                  : 'text-[#6e6e73] hover:text-[#1d1d1f]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#6e6e73] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isEs
                ? 'Buscar empresa, periodo o respaldo...'
                : 'Search company, period or document...'
            }
            aria-label={isEs ? 'Buscar empresa validada Dow Jones' : 'Search Dow Jones company'}
            className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-white border border-[#d2d2d7] rounded-lg"
          />
        </div>
      </div>

      {/* Validated Companies Grid (ISS-adapted design inspired by reference screenshot) */}
      {filteredRecords.length === 0 ? (
        <div className="rounded-xl bg-white border border-[#e5e5ea] p-8 text-center">
          <p className="text-[14px] font-medium text-[#1d1d1f]">
            {isEs
              ? 'No hay empresas que coincidan con el filtro actual.'
              : 'No validated companies match the current filter.'}
          </p>
          <button
            type="button"
            onClick={() => openNewForm()}
            className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-[12.5px] font-medium text-white bg-[#0066cc] rounded-lg hover:bg-[#0052a3]"
          >
            <Plus className="w-3.5 h-3.5" />
            {isEs ? 'Registrar primera empresa' : 'Add first company'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredRecords.map((rec) => {
            const riskStyle = getRiskStyle(rec.riskStatus);
            const hasAttachedDoc = Boolean(rec.documentUrl?.trim() || rec.driveFileId);
            const isCopied = copiedId === rec.id;
            const isDownloading = downloadingId === rec.id;

            return (
              <article
                key={rec.id}
                className="rounded-2xl bg-white border border-[#e5e5ea] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  {/* Card Top: DWJ Monogram + Company Title + Risk Status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        aria-hidden="true"
                        className="w-11 h-11 rounded-full bg-[#042447] text-[#f5b400] font-mono text-[11px] font-bold tracking-wider flex items-center justify-center shrink-0"
                      >
                        DWJ
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-display text-[16.5px] font-semibold text-[#042447] leading-snug truncate">
                          {rec.companyName}
                        </h4>
                        <p className="text-[12.5px] text-[#6e6e73] truncate">
                          {isEs ? rec.validationType : rec.validationTypeEn ?? rec.validationType}
                          {rec.countryOrImo ? ` · ${rec.countryOrImo}` : ''}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`inline-flex items-center gap-1 text-[11.5px] font-semibold tracking-wide shrink-0 ${riskStyle.textClass}`}
                    >
                      {riskStyle.dotIcon === 'ok' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{rec.riskStatus}</span>
                    </div>
                  </div>

                  {/* Structured Validation Details (FECHA / PERIODO / OBSERVACIÓN) */}
                  <dl className="mt-4 pt-3.5 border-t border-[#e5e5ea] space-y-2 text-[13px]">
                    <div className="grid grid-cols-[110px_1fr] gap-2 items-baseline">
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73]">
                        {isEs ? 'FECHA' : 'DATE'}
                      </dt>
                      <dd className="font-mono text-[#1d1d1f] tabular-nums">
                        {rec.validationDate}
                      </dd>
                    </div>

                    <div className="grid grid-cols-[110px_1fr] gap-2 items-baseline">
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73]">
                        {isEs ? 'PERIODO' : 'PERIOD'}
                      </dt>
                      <dd className="font-mono font-medium text-[#1d1d1f] tabular-nums">
                        {rec.validityPeriod}
                      </dd>
                    </div>

                    <div className="grid grid-cols-[110px_1fr] gap-2 items-baseline">
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73]">
                        {isEs ? 'OBSERVACIÓN' : 'REMARKS'}
                      </dt>
                      <dd className="text-[#424245] leading-snug">{rec.observation || '—'}</dd>
                    </div>
                  </dl>
                </div>

                {/* Actions Footer: Copy + Authorities-style Drive Download + Edit/Delete */}
                <div className="pt-3 border-t border-[#f0f0f3] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(rec)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#1d1d1f] bg-[#f8fafc] hover:bg-[#ebebef] border border-[#d2d2d7] rounded-lg transition-colors whitespace-nowrap"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-[#15803d]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#424245]" />
                      )}
                      <span>
                        {isCopied
                          ? isEs
                            ? 'Copiado'
                            : 'Copied'
                          : isEs
                          ? 'Copiar'
                          : 'Copy'}
                      </span>
                    </button>

                    {!disableDownloads && (
                      <button
                        type="button"
                        onClick={() => handleDownloadBackup(rec)}
                        disabled={isDownloading}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-lg border transition-colors whitespace-nowrap ${
                          hasAttachedDoc
                            ? 'bg-white border-[#d2d2d7] hover:border-[#0066cc] text-[#0066cc]'
                            : 'bg-white border-dashed border-[#cbd5e1] hover:border-[#0066cc] text-[#424245]'
                        }`}
                      >
                        {isDownloading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                        ) : hasAttachedDoc ? (
                          <FileDown className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Paperclip className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span className="max-w-[190px] truncate">
                          {hasAttachedDoc
                            ? rec.documentLabel ||
                              (isEs ? 'Descargar respaldo Drive' : 'Download Drive PDF')
                            : isEs
                            ? 'Adjuntar PDF Drive'
                            : 'Attach Drive PDF'}
                        </span>
                      </button>
                    )}

                    {!disableDownloads && rec.documentUrl?.trim() && (
                      <a
                        href={rec.documentUrl.trim()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 text-[#6e6e73] hover:text-[#0066cc] rounded-lg border border-transparent hover:border-[#e5e5ea]"
                        aria-label={
                          isEs
                            ? `Abrir respaldo de ${rec.companyName} en Drive`
                            : `Open ${rec.companyName} certificate in Drive`
                        }
                        title={isEs ? 'Ver en Google Drive' : 'View in Google Drive'}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditForm(rec)}
                      className="p-1.5 text-[#6e6e73] hover:text-[#0066cc] hover:bg-[#f5f5f7] rounded-lg transition-colors"
                      aria-label={isEs ? `Editar ${rec.companyName}` : `Edit ${rec.companyName}`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(rec.id)}
                      className="p-1.5 text-[#6e6e73] hover:text-[#b91c1c] hover:bg-[#fef2f2] rounded-lg transition-colors"
                      aria-label={isEs ? `Eliminar ${rec.companyName}` : `Delete ${rec.companyName}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
