import { useState } from 'react';
import {
  ExternalLink,
  FileDown,
  FolderOpen,
  Layers,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { resolveDocumentLinkUrl } from '../utils/driveLinks';
import { DriveFolderSyncBar } from './DriveFolderSyncBar';
import type { ClsDocumentItem, DriveSyncedFile, Language } from '../types/port';

interface ClsDocumentsPanelProps {
  documents: ClsDocumentItem[];
  driveFolderUrl: string;
  driveFiles: DriveSyncedFile[];
  lang: Language;
  disableDownloads?: boolean;
  onAddDocument: (doc: ClsDocumentItem) => void;
  onDeleteDocument: (id: string) => void;
  onSaveDriveFolderUrl: (url: string) => void;
  onUpdateDriveFiles: (files: DriveSyncedFile[]) => void;
}

const CLS_CATEGORIES = [
  'Protocolo CLS',
  'Tarifario / SLA',
  'Contrato Marco',
  'Plantilla PDA / FDA',
  'Manual Operativo',
  'Otro Documento',
];

export function ClsDocumentsPanel({
  documents,
  driveFolderUrl,
  driveFiles,
  lang,
  disableDownloads = false,
  onAddDocument,
  onDeleteDocument,
  onSaveDriveFolderUrl,
  onUpdateDriveFiles,
}: ClsDocumentsPanelProps) {
  const isEs = lang === 'es';
  const [formOpen, setFormOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState('Tarifario / SLA');
  const [docType, setDocType] = useState('PDF');
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !url.trim()) return;
    onAddDocument({
      id: `cls-doc-${Date.now().toString(36)}`,
      label: label.trim(),
      labelEn: label.trim(),
      category: category.trim() || 'Protocolo CLS',
      docType: docType.trim() || 'PDF',
      url: url.trim(),
      notes: notes.trim() || undefined,
      addedAt: new Date().toISOString().slice(0, 10),
    });
    setLabel('');
    setUrl('');
    setNotes('');
    setFormOpen(false);
  };

  const visibleDocs = documents.filter((d) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      d.label.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q) ||
      (d.docType ?? '').toLowerCase().includes(q) ||
      (d.notes ?? '').toLowerCase().includes(q)
    );
  });

  if (disableDownloads) return null;

  return (
    <div className="rounded-2xl bg-[#f5f5f7] border border-[#e5e5ea] p-6 sm:p-8 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#0066cc]">
            <Layers className="w-4 h-4 shrink-0" />
            <span>
              {isEs
                ? 'CLS / HUB · Biblioteca de Documentos y Carpeta Google Drive'
                : 'CLS / HUB · Document Library & Google Drive Folder'}
            </span>
          </div>
          <h3 className="mt-1 font-display text-[20px] font-semibold text-[#1d1d1f]">
            {isEs
              ? 'Documentos CLS descargables y sincronización directa desde Drive'
              : 'Downloadable CLS documents & live Google Drive folder sync'}
          </h3>
          <p className="mt-1 text-[13px] text-[#424245]">
            {isEs
              ? 'Conecta tu carpeta de Google Drive de CLS / HUB para jalar todos tus archivos (manuales, acuerdos, tarifarios y plantillas) o agrega enlaces individuales descargables.'
              : 'Connect your CLS / HUB Google Drive folder to pull all files automatically or link individual downloadable documents.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-white bg-[#042447] hover:bg-[#083566] rounded-lg transition-colors whitespace-nowrap self-start lg:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{isEs ? 'Agregar archivo CLS' : 'Add CLS file'}</span>
        </button>
      </div>

      {/* Live Google Drive Folder Connector for CLS / HUB */}
      <DriveFolderSyncBar
        title={
          isEs
            ? 'Carpeta Google Drive · Archivos CLS / HUB'
            : 'Google Drive Folder · CLS / HUB Files'
        }
        subtitle={
          isEs
            ? 'Pega el enlace de tu carpeta CLS en Google Drive y pulsa "Conectar y jalar Drive" para listar todos los documentos listos para descarga.'
            : 'Paste your CLS Google Drive folder URL and click "Sync Drive Folder" to list all files ready for 1-click download.'
        }
        folderUrl={driveFolderUrl}
        syncedFiles={driveFiles}
        lang={lang}
        disableDownloads={disableDownloads}
        onSaveFolderUrl={onSaveDriveFolderUrl}
        onSyncedFiles={onUpdateDriveFiles}
        compact
      />

      {/* Inline Add CLS File Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl bg-white border border-[#d2d2d7] p-5 space-y-3.5"
        >
          <div className="flex items-center justify-between pb-2 border-b border-[#e5e5ea]">
            <span className="font-display text-[14.5px] font-semibold text-[#1d1d1f]">
              {isEs ? 'Enlazar archivo individual CLS / HUB' : 'Link individual CLS / HUB file'}
            </span>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-[#6e6e73] hover:text-[#1d1d1f]"
              aria-label={isEs ? 'Cerrar formulario' : 'Close form'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="lg:col-span-2">
              <label
                htmlFor="cls-doc-title"
                className="block text-[11.5px] font-semibold text-[#424245] mb-1"
              >
                {isEs ? 'Nombre del documento *' : 'Document Title *'}
              </label>
              <input
                id="cls-doc-title"
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Ej. Tarifario Corporativo CLS 2026"
                className="w-full px-3 py-1.5 text-[13px] bg-[#f8fafc] border border-[#d2d2d7] rounded-lg"
              />
            </div>

            <div>
              <label
                htmlFor="cls-doc-cat"
                className="block text-[11.5px] font-semibold text-[#424245] mb-1"
              >
                {isEs ? 'Categoría' : 'Category'}
              </label>
              <select
                id="cls-doc-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-1.5 text-[13px] bg-[#f8fafc] border border-[#d2d2d7] rounded-lg"
              >
                {CLS_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="cls-doc-type"
                className="block text-[11.5px] font-semibold text-[#424245] mb-1"
              >
                {isEs ? 'Formato' : 'Format'}
              </label>
              <input
                id="cls-doc-type"
                type="text"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                placeholder="PDF / Excel / Word"
                className="w-full px-3 py-1.5 text-[13px] bg-[#f8fafc] border border-[#d2d2d7] rounded-lg"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="cls-doc-url"
                className="block text-[11.5px] font-semibold text-[#424245] mb-1"
              >
                {isEs ? 'Enlace Google Drive o Archivo *' : 'Google Drive or File URL *'}
              </label>
              <input
                id="cls-doc-url"
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://drive.google.com/file/d/..."
                className="w-full px-3 py-1.5 text-[13px] bg-[#f8fafc] border border-[#d2d2d7] rounded-lg"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="cls-doc-notes"
                className="block text-[11.5px] font-semibold text-[#424245] mb-1"
              >
                {isEs ? 'Descripción breve (opcional)' : 'Short note (optional)'}
              </label>
              <input
                id="cls-doc-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={isEs ? 'Alcance, cuenta o vigencia' : 'Scope, account or validity'}
                className="w-full px-3 py-1.5 text-[13px] bg-[#f8fafc] border border-[#d2d2d7] rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#e5e5ea]">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-3.5 py-1.5 text-[12.5px] font-medium text-[#424245] bg-white border border-[#d2d2d7] rounded-lg hover:bg-[#f5f5f7]"
            >
              {isEs ? 'Cancelar' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-[12.5px] font-medium text-white bg-[#0066cc] hover:bg-[#0052a3] rounded-lg"
            >
              {isEs ? 'Guardar documento' : 'Save document'}
            </button>
          </div>
        </form>
      )}

      {/* Linked CLS Documents List (Authorities-style Download Format) */}
      {documents.length > 0 && (
        <div className="rounded-xl bg-white border border-[#e5e5ea] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[12.5px] font-semibold text-[#1d1d1f]">
              {isEs ? 'Documentos CLS vinculados manualmente' : 'Manually linked CLS documents'} (
              {visibleDocs.length})
            </span>
            {documents.length > 4 && (
              <div className="relative w-60">
                <Search className="w-3.5 h-3.5 text-[#6e6e73] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={isEs ? 'Buscar archivo CLS...' : 'Search CLS document...'}
                  className="w-full pl-8 pr-3 py-1 text-[12px] bg-[#f8fafc] border border-[#d2d2d7] rounded-lg"
                />
              </div>
            )}
          </div>

          <div className="divide-y divide-[#e5e5ea]">
            {visibleDocs.map((doc) => {
              const hasUrl = Boolean(doc.url?.trim());
              const resolved = resolveDocumentLinkUrl(doc.url);
              return (
                <div
                  key={doc.id}
                  className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-[13.5px] font-semibold text-[#1d1d1f]">
                        {isEs ? doc.label : doc.labelEn ?? doc.label}
                      </span>
                      <span className="text-[11.5px] text-[#0066cc] font-medium">
                        · {doc.category}
                      </span>
                      {doc.addedAt && (
                        <span className="text-[11.5px] font-mono text-[#6e6e73] tabular-nums">
                          · {doc.addedAt}
                        </span>
                      )}
                    </div>
                    {doc.notes && (
                      <p className="mt-0.5 text-[12px] text-[#6e6e73]">{doc.notes}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {hasUrl ? (
                      <a
                        href={resolved.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={resolved.isDirectDownload ? true : undefined}
                        className="inline-flex items-center gap-1.5 bg-white border border-[#d2d2d7] hover:border-[#0066cc] rounded-lg px-3 py-1.5 text-[12px] font-medium text-[#0066cc] transition-colors whitespace-nowrap"
                      >
                        {resolved.isDirectDownload ? (
                          <FileDown className="w-3.5 h-3.5 shrink-0" />
                        ) : resolved.isFolder ? (
                          <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{isEs ? 'Descargar' : 'Download'}</span>
                        {doc.docType && (
                          <span className="text-[#6e6e73] font-normal">· {doc.docType}</span>
                        )}
                      </a>
                    ) : (
                      <span className="text-[11.5px] text-[#6e6e73] italic">
                        {isEs ? 'Sin enlace Drive aún' : 'No Drive link yet'}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => onDeleteDocument(doc.id)}
                      className="p-1.5 text-[#6e6e73] hover:text-[#b91c1c] hover:bg-[#fef2f2] rounded-lg transition-colors"
                      aria-label={isEs ? `Eliminar ${doc.label}` : `Delete ${doc.label}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
