import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileDown,
  FolderOpen,
  Fuel,
  Plus,
  SlidersHorizontal,
  Trash2,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import { resolveDocumentLinkUrl } from '../utils/driveLinks';
import { getDefaultMarineServices } from '../utils/i18n';
import { getPortOperationalSupplement } from '../data/portOperationsEnrichment';
import { getTechnicalServiceMatrix } from '../data/technicalServicesEnrichment';
import { DriveFolderSyncBar } from './DriveFolderSyncBar';
import type {
  AuthorityFormatLink,
  DriveSyncedFile,
  Language,
  PortProfile,
  ServiceDeliveryMethod,
} from '../types/port';

interface PortServicesSectionProps {
  port: PortProfile;
  lang: Language;
  servicesDriveFolderUrl?: string;
  servicesDriveFiles?: DriveSyncedFile[];
  disableDownloads?: boolean;
  onOpenServicesManager?: () => void;
  onUpdateServicesDriveFolderUrl?: (url: string) => void;
  onUpdateServicesDriveFiles?: (files: DriveSyncedFile[]) => void;
  onAddServiceDocument?: (serviceId: string, doc: AuthorityFormatLink) => void;
  onRemoveServiceDocument?: (serviceId: string, docId: string) => void;
}

function formatDeliveryMethod(method: ServiceDeliveryMethod, lang: Language): string {
  const isEs = lang === 'es';
  switch (method) {
    case 'ex-pipe':
      return isEs ? 'Ex-Pipe (ducto en muelle)' : 'Ex-Pipe (berth manifold)';
    case 'barge':
      return isEs ? 'Barcaza' : 'Barge';
    case 'truck':
      return isEs ? 'Autotanque / Pipa' : 'Road Tanker';
    case 'not-available':
      return isEs ? 'No disponible' : 'Not available';
  }
}

export function PortServicesSection({
  port,
  lang,
  servicesDriveFolderUrl = '',
  servicesDriveFiles = [],
  disableDownloads = false,
  onOpenServicesManager,
  onUpdateServicesDriveFolderUrl,
  onUpdateServicesDriveFiles,
  onAddServiceDocument,
  onRemoveServiceDocument,
}: PortServicesSectionProps) {
  const isEs = lang === 'es';
  const services = getDefaultMarineServices(port);
  const availableCount = services.filter((s) => s.available).length;
  const bunkeringProfile = getPortOperationalSupplement(port.id).bunkeringMarpol;

  const [showFullBunkeringMatrix, setShowFullBunkeringMatrix] = useState(false);
  const [expandedServiceIds, setExpandedServiceIds] = useState<Record<string, boolean>>({});
  const [addingDocForServiceId, setAddingDocForServiceId] = useState<string | null>(null);
  const [docLabel, setDocLabel] = useState('');
  const [docUrl, setDocUrl] = useState('');
  const [docType, setDocType] = useState('PDF / Tarifa');

  const toggleServiceMatrix = (serviceId: string) => {
    setExpandedServiceIds((prev) => ({ ...prev, [serviceId]: !prev[serviceId] }));
  };

  const openAddDocForm = (serviceId: string) => {
    if (addingDocForServiceId === serviceId) {
      setAddingDocForServiceId(null);
      return;
    }
    setAddingDocForServiceId(serviceId);
    setDocLabel('');
    setDocUrl('');
    setDocType('PDF / Tarifa');
  };

  const handleConfirmAddDoc = (serviceId: string) => {
    if (!docLabel.trim() || !docUrl.trim() || !onAddServiceDocument) return;
    onAddServiceDocument(serviceId, {
      id: `srv-doc-${Date.now().toString(36)}`,
      label: docLabel.trim(),
      labelEn: docLabel.trim(),
      url: docUrl.trim(),
      docType: docType.trim() || 'PDF',
    });
    setAddingDocForServiceId(null);
    setDocLabel('');
    setDocUrl('');
  };

  return (
    <section id="services" className="bg-[#f5f5f7] py-20 lg:py-24 border-b border-[#e5e5ea]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#0066cc] mb-2">
              {isEs
                ? '07. Servicios Portuarios Disponibles (Marítimos y Avituallamiento)'
                : '07. Available Marine & Husbandry Services'}
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3.2vw,2.65rem)] font-semibold tracking-tight text-[#1d1d1f] [text-wrap:balance]">
              {isEs
                ? `Servicios técnicos y logísticos autorizados en ${port.name.replace('Puerto de ', '')}.`
                : `Authorized technical & husbandry services — ${port.name.replace('Puerto de ', '')}.`}
            </h2>
            <p className="mt-3 text-[15px] text-[#424245]">
              {isEs
                ? 'Matriz técnica y operativa completa por servicio autorizado (practicaje, remolque, amarre, lanchas, avituallamiento, agua, bunkering, MARPOL, estiba, fumigación y tripulación) con archivos descargables conectados a Google Drive.'
                : 'Complete technical & operational matrix per authorized port service (pilotage, towage, mooring, launch, chandling, water, bunkering, MARPOL, stevedoring, fumigation & crew) with Google Drive downloadable files.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
            {!disableDownloads && servicesDriveFolderUrl.trim() && (
              <a
                href={servicesDriveFolderUrl.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-[#1d1d1f] bg-white hover:bg-[#ebebef] border border-[#d2d2d7] rounded-lg transition-colors whitespace-nowrap"
              >
                <FolderOpen className="w-4 h-4 text-[#0066cc]" />
                {isEs ? 'Carpeta Drive Servicios' : 'Services Drive Folder'}
              </a>
            )}
            {!disableDownloads && onOpenServicesManager && (
              <button
                type="button"
                onClick={onOpenServicesManager}
                className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-[#1d1d1f] bg-white hover:bg-[#ebebef] border border-[#d2d2d7] rounded-lg transition-colors whitespace-nowrap"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#0066cc]" />
                {isEs ? 'Gestionar Servicios' : 'Manage Services'}
              </button>
            )}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#e5e5ea] text-[13px] font-medium text-[#1d1d1f] whitespace-nowrap">
              <Wrench className="w-4 h-4 text-[#0066cc]" />
              <span className="tabular-nums">
                {availableCount} / {services.length}{' '}
                {isEs ? 'servicios habilitados' : 'permitted services'}
              </span>
            </div>
          </div>
        </div>

        {/* Google Drive Folder Sync Bar for Technical Services */}
        {!disableDownloads && onUpdateServicesDriveFolderUrl && onUpdateServicesDriveFiles && (
          <div className="mt-6">
            <DriveFolderSyncBar
              title={
                isEs
                  ? 'Carpeta Google Drive · Archivos y Tarifarios de Servicios Técnicos'
                  : 'Google Drive Folder · Technical Services Files & Tariffs'
              }
              subtitle={
                isEs
                  ? 'Conecta tu carpeta de Drive para jalar automáticamente tarifarios, permisos, formatos y acuerdos listos para descarga en el mismo formato que Autoridades.'
                  : 'Connect your Drive folder to automatically pull tariff sheets, permits, forms & contractor agreements ready for 1-click download.'
              }
              folderUrl={servicesDriveFolderUrl}
              syncedFiles={servicesDriveFiles}
              lang={lang}
              disableDownloads={disableDownloads}
              onSaveFolderUrl={onUpdateServicesDriveFolderUrl}
              onSyncedFiles={onUpdateServicesDriveFiles}
            />
          </div>
        )}

        {/* Structured Services Grid with Technical Matrices + Authorities-style Downloads */}
        <div className="mt-6 bg-white rounded-2xl border border-[#e5e5ea] p-6 sm:p-8 shadow-2xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            {services.map((srv) => {
              const visibleDocs = (srv.documentLinks ?? []).filter((lnk) => {
                if (!lnk.url?.trim()) return false;
                const resolved = resolveDocumentLinkUrl(lnk.url);
                return !(disableDownloads && resolved.isDirectDownload);
              });

              const isFuelService =
                srv.id.toLowerCase().includes('bunker') ||
                /combustible|bunker|fuel/i.test(`${srv.name} ${srv.nameEn}`);

              const serviceMatrix = !isFuelService
                ? getTechnicalServiceMatrix(port, srv)
                : null;
              const isExpanded = Boolean(expandedServiceIds[srv.id]);
              const isAddingDoc = addingDocForServiceId === srv.id;

              return (
                <div
                  key={srv.id}
                  className={`flex items-start gap-3.5 pb-5 border-b border-[#e5e5ea] last:border-b-0 ${
                    isFuelService ? 'md:col-span-2' : ''
                  } ${!srv.available ? 'opacity-80' : ''}`}
                >
                  {srv.available ? (
                    <CheckCircle2 className="w-5 h-5 text-[#15803d] shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-[#b91c1c] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-display text-[15px] font-semibold text-[#1d1d1f]">
                          {isEs ? srv.name : srv.nameEn}
                        </span>
                        <span className="text-[11.5px] font-medium text-[#0066cc]">
                          · {isEs ? srv.category : srv.categoryEn}
                        </span>
                      </div>
                      {!disableDownloads && onAddServiceDocument && (
                        <button
                          type="button"
                          onClick={() => openAddDocForm(srv.id)}
                          className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#0066cc] hover:underline whitespace-nowrap shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          {isEs ? 'Agregar archivo' : 'Add file'}
                        </button>
                      )}
                    </div>

                    <p className="mt-1 text-[13px] leading-relaxed text-[#424245]">
                      {isEs ? srv.detail : srv.detailEn}
                    </p>

                    {/* 1. Fuel Supply (Combustible) Full Bunkering & MARPOL Matrix */}
                    {isFuelService && (
                      <div className="mt-3.5 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#e2e8f0]">
                          <div className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#042447]">
                            <Fuel className="w-4 h-4 text-[#0066cc]" />
                            {isEs
                              ? `Matriz de Bunkering y Suministro · ${port.name.replace('Puerto de ', '')}`
                              : `Bunkering & Fuel Supply Matrix · ${port.name.replace('Puerto de ', '')}`}
                          </div>
                          <span className="font-mono text-[12px] font-semibold text-[#424245] tabular-nums">
                            {isEs ? 'Aviso mínimo:' : 'Min. notice:'}{' '}
                            {bunkeringProfile.bunkerLeadTimeHours} h
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-[12.5px]">
                          <div>
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73]">
                              {isEs ? 'Modalidades autorizadas' : 'Delivery Methods'}
                            </div>
                            <div className="mt-1 font-medium text-[#1d1d1f]">
                              {bunkeringProfile.bunkerMethods
                                .map((m) => formatDeliveryMethod(m, lang))
                                .join(' · ')}
                            </div>
                          </div>

                          <div>
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73]">
                              {isEs ? 'Grados de combustible' : 'Fuel Grades'}
                            </div>
                            <div className="mt-1 font-medium text-[#1d1d1f]">
                              {bunkeringProfile.fuelGrades.join(' · ')}
                            </div>
                          </div>

                          <div>
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73]">
                              {isEs ? 'Agua dulce / Potable' : 'Fresh / Potable Water'}
                            </div>
                            <div className="mt-1 font-medium text-[#1d1d1f]">
                              {bunkeringProfile.freshWaterMethods
                                .map((m) => formatDeliveryMethod(m, lang))
                                .join(' · ')}
                            </div>
                          </div>
                        </div>

                        <p className="text-[12.5px] text-[#424245] leading-relaxed">
                          <span className="font-semibold text-[#1d1d1f]">
                            {isEs ? 'Reglas locales de bunkering: ' : 'Local bunkering rules: '}
                          </span>
                          {isEs ? bunkeringProfile.bunkerNotesEs : bunkeringProfile.bunkerNotesEn}
                        </p>

                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => setShowFullBunkeringMatrix((v) => !v)}
                            aria-expanded={showFullBunkeringMatrix}
                            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0066cc] hover:underline"
                          >
                            {showFullBunkeringMatrix ? (
                              <>
                                <ChevronUp className="w-3.5 h-3.5" />
                                {isEs
                                  ? 'Ocultar matriz MARPOL y trabajos especiales'
                                  : 'Hide MARPOL & special works matrix'}
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-3.5 h-3.5" />
                                {isEs
                                  ? 'Ver matriz MARPOL (Anexos I/II/IV/V), agua dulce y permisos de trabajos especiales'
                                  : 'View MARPOL matrix (Annex I/II/IV/V), fresh water & special work permits'}
                              </>
                            )}
                          </button>
                        </div>

                        {showFullBunkeringMatrix && (
                          <div className="pt-3 border-t border-[#e2e8f0] space-y-4">
                            <div className="overflow-x-auto">
                              <table className="w-full text-left border-collapse text-[12.5px]">
                                <thead>
                                  <tr className="border-b border-[#d2d2d7] text-[11px] uppercase tracking-wider text-[#6e6e73]">
                                    <th className="py-1.5 pr-3 font-semibold">
                                      {isEs ? 'Anexo MARPOL' : 'MARPOL Annex'}
                                    </th>
                                    <th className="py-1.5 px-2 font-semibold">
                                      {isEs ? 'Disp.' : 'Avail.'}
                                    </th>
                                    <th className="py-1.5 pl-2 font-semibold">
                                      {isEs ? 'Método / Condición' : 'Method / Condition'}
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-[#e5e5ea]">
                                  {bunkeringProfile.marpolAnnexes.map((row) => (
                                    <tr key={row.annex}>
                                      <td className="py-2 pr-3 font-medium text-[#1d1d1f] whitespace-nowrap">
                                        {row.annex}
                                      </td>
                                      <td className="py-2 px-2 whitespace-nowrap">
                                        <span
                                          className={`font-semibold ${
                                            row.available ? 'text-[#15803d]' : 'text-[#b91c1c]'
                                          }`}
                                        >
                                          {row.available
                                            ? isEs
                                              ? 'Sí'
                                              : 'Yes'
                                            : 'No'}
                                        </span>
                                      </td>
                                      <td className="py-2 pl-2 text-[#424245]">
                                        {isEs ? row.methodEs : row.methodEn}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#e5e5ea] text-[12px]">
                              <div>
                                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73]">
                                  {isEs ? 'Trabajos en Caliente (Hot Work)' : 'Hot Work / Welding'}
                                </div>
                                <p className="mt-1 text-[#424245]">
                                  {isEs
                                    ? bunkeringProfile.specialWorks.hotWorkEs
                                    : bunkeringProfile.specialWorks.hotWorkEn}
                                </p>
                              </div>
                              <div>
                                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73]">
                                  {isEs ? 'Buceo e Inspección Submarina' : 'Diving & Hull Inspection'}
                                </div>
                                <p className="mt-1 text-[#424245]">
                                  {isEs
                                    ? bunkeringProfile.specialWorks.divingInspectionEs
                                    : bunkeringProfile.specialWorks.divingInspectionEn}
                                </p>
                              </div>
                              <div>
                                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73]">
                                  {isEs ? 'Desgasificación y Lavado' : 'Degassing & Tank Cleaning'}
                                </div>
                                <p className="mt-1 text-[#424245]">
                                  {isEs
                                    ? bunkeringProfile.specialWorks.degassingCleaningEs
                                    : bunkeringProfile.specialWorks.degassingCleaningEn}
                                </p>
                              </div>
                            </div>

                            <p className="text-[12px] text-[#6e6e73]">
                              <span className="font-semibold text-[#1d1d1f]">
                                {isEs ? 'Agua dulce: ' : 'Fresh water: '}
                              </span>
                              {isEs
                                ? bunkeringProfile.freshWaterNotesEs
                                : bunkeringProfile.freshWaterNotesEn}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* 2. Technical & Operational Matrix for ALL Other Services */}
                    {serviceMatrix && (
                      <div className="mt-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl p-3.5 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#e2e8f0]">
                          <span className="text-[12px] font-semibold text-[#042447]">
                            {isEs ? serviceMatrix.matrixTitleEs : serviceMatrix.matrixTitleEn}
                          </span>
                          <span className="font-mono text-[11px] text-[#424245] tabular-nums">
                            {isEs ? serviceMatrix.leadTimeLabelEs : serviceMatrix.leadTimeLabelEn}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12px]">
                          {serviceMatrix.summaryColumns.map((col, idx) => (
                            <div key={idx}>
                              <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#6e6e73]">
                                {isEs ? col.labelEs : col.labelEn}
                              </div>
                              <div className="mt-0.5 font-medium text-[#1d1d1f] leading-snug">
                                {isEs ? col.valueEs : col.valueEn}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="pt-0.5">
                          <button
                            type="button"
                            onClick={() => toggleServiceMatrix(srv.id)}
                            aria-expanded={isExpanded}
                            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0066cc] hover:underline"
                          >
                            {isExpanded ? (
                              <>
                                <ChevronUp className="w-3.5 h-3.5" />
                                {isEs
                                  ? 'Ocultar matriz técnica y reglas locales'
                                  : 'Hide technical matrix & local rules'}
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-3.5 h-3.5" />
                                {isEs
                                  ? 'Ver matriz técnica y operativa completa'
                                  : 'View full technical & operational matrix'}
                              </>
                            )}
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="pt-2.5 border-t border-[#e2e8f0] space-y-3">
                            <p className="text-[12px] text-[#424245] leading-relaxed">
                              <span className="font-semibold text-[#1d1d1f]">
                                {isEs ? 'Criterio local: ' : 'Local rules: '}
                              </span>
                              {isEs ? serviceMatrix.localRulesEs : serviceMatrix.localRulesEn}
                            </p>

                            <div className="overflow-x-auto">
                              <table className="w-full text-left border-collapse text-[12px]">
                                <thead>
                                  <tr className="border-b border-[#d2d2d7] text-[10.5px] uppercase tracking-wider text-[#6e6e73]">
                                    <th className="py-1.5 pr-3 font-semibold">
                                      {isEs ? 'Parámetro / Concepto' : 'Parameter / Scope'}
                                    </th>
                                    <th className="py-1.5 pl-2 font-semibold">
                                      {isEs ? 'Especificación Operativa' : 'Operational Specification'}
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-[#e5e5ea]">
                                  {serviceMatrix.specRows.map((row, rIdx) => (
                                    <tr key={rIdx}>
                                      <td className="py-2 pr-3 font-medium text-[#1d1d1f] align-top whitespace-nowrap">
                                        {isEs ? row.parameterEs : row.parameterEn}
                                        {row.mandatory && (
                                          <span className="ml-1.5 text-[10.5px] font-semibold text-[#0066cc]">
                                            · {isEs ? 'Obligatorio' : 'Mandatory'}
                                          </span>
                                        )}
                                      </td>
                                      <td className="py-2 pl-2 text-[#424245] leading-relaxed">
                                        {isEs ? row.detailEs : row.detailEn}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>

                            <p className="text-[11.5px] text-[#6e6e73]">
                              <span className="font-semibold text-[#1d1d1f]">
                                {isEs ? 'Cumplimiento: ' : 'Compliance: '}
                              </span>
                              {isEs
                                ? serviceMatrix.complianceNoteEs
                                : serviceMatrix.complianceNoteEn}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Inline Add Downloadable File Form (per service) */}
                    {isAddingDoc && !disableDownloads && (
                      <div className="mt-3 p-3.5 rounded-xl bg-[#f5f5f7] border border-[#d2d2d7] space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-semibold text-[#1d1d1f]">
                            {isEs
                              ? `Adjuntar archivo descargable · ${srv.name}`
                              : `Attach downloadable file · ${srv.nameEn}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => setAddingDocForServiceId(null)}
                            className="text-[#6e6e73] hover:text-[#1d1d1f]"
                            aria-label={isEs ? 'Cerrar formulario' : 'Close form'}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {servicesDriveFiles.length > 0 && (
                          <div>
                            <label className="block text-[11px] font-medium text-[#6e6e73] mb-1">
                              {isEs
                                ? 'Seleccionar archivo sincronizado de Drive (opcional)'
                                : 'Pick from synced Drive folder (optional)'}
                            </label>
                            <select
                              value=""
                              onChange={(e) => {
                                const picked = servicesDriveFiles.find(
                                  (f) => f.id === e.target.value
                                );
                                if (picked) {
                                  setDocLabel(picked.name);
                                  setDocUrl(picked.webViewLink);
                                  setDocType(picked.docTypeLabel);
                                }
                              }}
                              className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                            >
                              <option value="">
                                {isEs
                                  ? '— Elegir archivo de la carpeta Drive conectada —'
                                  : '— Pick a file from connected Drive folder —'}
                              </option>
                              {servicesDriveFiles.map((f) => (
                                <option key={f.id} value={f.id}>
                                  {f.name} ({f.docTypeLabel})
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={docLabel}
                            onChange={(e) => setDocLabel(e.target.value)}
                            placeholder={
                              isEs ? 'Nombre (ej. Tarifario 2026)' : 'Title (e.g. Tariff 2026)'
                            }
                            aria-label={isEs ? 'Nombre del archivo' : 'File title'}
                            className="px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                          />
                          <input
                            type="url"
                            value={docUrl}
                            onChange={(e) => setDocUrl(e.target.value)}
                            placeholder="https://drive.google.com/file/d/..."
                            aria-label={isEs ? 'Enlace de archivo o Drive' : 'File or Drive URL'}
                            className="px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                          />
                          <input
                            type="text"
                            value={docType}
                            onChange={(e) => setDocType(e.target.value)}
                            placeholder={isEs ? 'Tipo (PDF / Excel)' : 'Type (PDF / Excel)'}
                            aria-label={isEs ? 'Tipo de documento' : 'Document type'}
                            className="px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
                          />
                        </div>

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setAddingDocForServiceId(null)}
                            className="px-3 py-1.5 text-[12px] font-medium text-[#424245] bg-white border border-[#d2d2d7] rounded-lg hover:bg-[#ebebef]"
                          >
                            {isEs ? 'Cancelar' : 'Cancel'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleConfirmAddDoc(srv.id)}
                            disabled={!docLabel.trim() || !docUrl.trim()}
                            className="px-3 py-1.5 text-[12px] font-medium text-white bg-[#0066cc] hover:bg-[#0052a3] disabled:opacity-50 rounded-lg"
                          >
                            {isEs ? 'Guardar archivo' : 'Save file'}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Authorities-style Download Links Row */}
                    {(visibleDocs.length > 0 ||
                      (!disableDownloads && srv.driveFolderUrl?.trim())) && (
                      <div className="mt-3 pt-2.5 border-t border-[#f0f0f3] flex flex-wrap gap-2">
                        {visibleDocs.map((lnk) => {
                          const resolved = resolveDocumentLinkUrl(lnk.url);
                          const labelText = isEs ? lnk.label : lnk.labelEn ?? lnk.label;
                          return (
                            <div
                              key={lnk.id}
                              className="inline-flex items-center bg-white border border-[#d2d2d7] hover:border-[#0066cc] rounded-lg transition-colors overflow-hidden"
                            >
                              <a
                                href={resolved.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                download={resolved.isDirectDownload ? true : undefined}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#0066cc]"
                              >
                                {resolved.isDirectDownload ? (
                                  <FileDown className="w-3.5 h-3.5 shrink-0" />
                                ) : resolved.isFolder ? (
                                  <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                                ) : (
                                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                                )}
                                <span>{labelText}</span>
                                {lnk.docType && lnk.docType.trim() && (
                                  <span className="text-[#6e6e73] font-normal">
                                    · {lnk.docType.trim()}
                                  </span>
                                )}
                              </a>
                              {!disableDownloads && onRemoveServiceDocument && (
                                <button
                                  type="button"
                                  onClick={() => onRemoveServiceDocument(srv.id, lnk.id)}
                                  className="px-2 py-1.5 border-l border-[#e5e5ea] text-[#6e6e73] hover:text-[#b91c1c] hover:bg-[#fef2f2]"
                                  aria-label={
                                    isEs ? `Eliminar ${labelText}` : `Delete ${labelText}`
                                  }
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          );
                        })}

                        {!disableDownloads && srv.driveFolderUrl?.trim() && (
                          <a
                            href={srv.driveFolderUrl.trim()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 bg-white border border-[#d2d2d7] hover:border-[#0066cc] rounded-lg px-3 py-1.5 text-[12px] font-medium text-[#1d1d1f] transition-colors"
                          >
                            <FolderOpen className="w-3.5 h-3.5 text-[#0066cc] shrink-0" />
                            <span>
                              {isEs ? `Carpeta Drive ${srv.name}` : `${srv.nameEn} Drive Folder`}
                            </span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
