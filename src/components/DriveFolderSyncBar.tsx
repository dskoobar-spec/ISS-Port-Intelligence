import { useState } from 'react';
import {
  ExternalLink,
  FileDown,
  FolderOpen,
  Loader2,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  getGoogleWorkspaceAccessToken,
  signInWithGoogleWorkspace,
} from '../utils/googleWorkspaceAuth';
import {
  downloadDriveFileWithToken,
  listFilesInDriveFolder,
} from '../utils/googleWorkspaceApi';
import type { DriveSyncedFile, Language } from '../types/port';

interface DriveFolderSyncBarProps {
  title: string;
  subtitle?: string;
  folderUrl: string;
  syncedFiles: DriveSyncedFile[];
  lang: Language;
  disableDownloads?: boolean;
  onSaveFolderUrl: (url: string) => void;
  onSyncedFiles: (files: DriveSyncedFile[]) => void;
  onAttachFile?: (file: DriveSyncedFile) => void;
  attachActionLabel?: string;
  compact?: boolean;
}

export function DriveFolderSyncBar({
  title,
  subtitle,
  folderUrl,
  syncedFiles,
  lang,
  disableDownloads = false,
  onSaveFolderUrl,
  onSyncedFiles,
  onAttachFile,
  attachActionLabel,
  compact = false,
}: DriveFolderSyncBarProps) {
  const isEs = lang === 'es';
  const [urlDraft, setUrlDraft] = useState(folderUrl);
  const [syncing, setSyncing] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [fileFilter, setFileFilter] = useState('');

  // Keep draft aligned if parent folderUrl updates externally
  const activeUrl = urlDraft.trim() || folderUrl.trim();

  const handleSyncFromDrive = async () => {
    const targetUrl = urlDraft.trim();
    if (!targetUrl) {
      setFeedback({
        type: 'err',
        text: isEs
          ? 'Pega primero el enlace de tu carpeta de Google Drive.'
          : 'Paste your Google Drive folder URL first.',
      });
      return;
    }

    onSaveFolderUrl(targetUrl);
    setSyncing(true);
    setFeedback(null);

    try {
      let token = await getGoogleWorkspaceAccessToken();
      if (!token) {
        const authRes = await signInWithGoogleWorkspace();
        token = authRes.accessToken;
      }

      const res = await listFilesInDriveFolder({
        folderUrlOrId: targetUrl,
        accessToken: token,
      });

      onSyncedFiles(res.files);
      setFeedback({
        type: 'ok',
        text: isEs
          ? `${res.files.length} archivo(s) sincronizados desde Google Drive.`
          : `${res.files.length} file(s) synced from Google Drive.`,
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : isEs
          ? 'Error al conectar con la carpeta de Google Drive.'
          : 'Could not sync files from Google Drive folder.';
      setFeedback({ type: 'err', text: msg });
    } finally {
      setSyncing(false);
    }
  };

  const handleDownloadSyncedFile = async (file: DriveSyncedFile) => {
    if (disableDownloads) return;
    setDownloadingId(file.id);
    try {
      const token = await getGoogleWorkspaceAccessToken();
      if (token) {
        await downloadDriveFileWithToken({
          fileId: file.id,
          filename: file.name,
          mimeType: file.mimeType,
          accessToken: token,
        });
      } else {
        const a = document.createElement('a');
        a.href = file.downloadUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } catch {
      const a = document.createElement('a');
      a.href = file.downloadUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloadingId(null);
    }
  };

  const visibleFiles = syncedFiles.filter((f) => {
    if (!fileFilter.trim()) return true;
    const q = fileFilter.toLowerCase();
    return (
      f.name.toLowerCase().includes(q) || f.docTypeLabel.toLowerCase().includes(q)
    );
  });

  if (disableDownloads) return null;

  return (
    <div
      className={`rounded-xl bg-[#f8fafc] border border-[#e2e8f0] ${
        compact ? 'p-4' : 'p-5'
      } space-y-3.5`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[#042447]">
            <FolderOpen className="w-4 h-4 text-[#0066cc] shrink-0" />
            <span>{title}</span>
            {syncedFiles.length > 0 && (
              <span className="text-[12px] font-mono font-normal text-[#6e6e73] tabular-nums">
                · {syncedFiles.length} {isEs ? 'archivos' : 'files'}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="mt-0.5 text-[12.5px] text-[#424245]">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="url"
            value={urlDraft}
            onChange={(e) => {
              setUrlDraft(e.target.value);
              onSaveFolderUrl(e.target.value);
            }}
            placeholder="https://drive.google.com/drive/folders/..."
            aria-label={title}
            className="w-full sm:w-72 px-3 py-1.5 text-[12.5px] bg-white border border-[#d2d2d7] rounded-lg focus:outline-none focus:border-[#0066cc]"
          />
          <button
            type="button"
            onClick={handleSyncFromDrive}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12.5px] font-medium text-white bg-[#042447] hover:bg-[#083566] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {syncing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>
              {syncing
                ? isEs
                  ? 'Conectando...'
                  : 'Syncing...'
                : isEs
                ? 'Conectar y jalar Drive'
                : 'Sync Drive Folder'}
            </span>
          </button>
          {activeUrl && (
            <a
              href={activeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#1d1d1f] bg-white hover:bg-[#ebebef] border border-[#d2d2d7] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#0066cc]" />
              <span>{isEs ? 'Abrir carpeta' : 'Open folder'}</span>
            </a>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={`text-[12px] px-3 py-2 rounded-lg border ${
            feedback.type === 'ok'
              ? 'bg-[#f0fdf4] border-[#bbf7d0] text-[#166534]'
              : 'bg-[#fef2f2] border-[#fecaca] text-[#991b1b]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {syncedFiles.length > 0 && (
        <div className="pt-2.5 border-t border-[#e2e8f0] space-y-2.5">
          {syncedFiles.length > 6 && (
            <div className="relative max-w-xs">
              <Search className="w-3.5 h-3.5 text-[#6e6e73] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={fileFilter}
                onChange={(e) => setFileFilter(e.target.value)}
                placeholder={isEs ? 'Filtrar archivos de Drive...' : 'Filter Drive files...'}
                aria-label={isEs ? 'Filtrar archivos de Drive' : 'Filter Drive files'}
                className="w-full pl-8 pr-3 py-1 text-[12px] bg-white border border-[#d2d2d7] rounded-lg"
              />
            </div>
          )}

          {/* Authorities-style download buttons */}
          <div className="flex flex-wrap gap-2">
            {visibleFiles.map((file) => (
              <div
                key={file.id}
                className="inline-flex items-center bg-white border border-[#d2d2d7] hover:border-[#0066cc] rounded-lg transition-colors overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => handleDownloadSyncedFile(file)}
                  disabled={downloadingId === file.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#0066cc] hover:bg-[#f5f9ff] transition-colors"
                  title={
                    isEs
                      ? `Descargar ${file.name}`
                      : `Download ${file.name}`
                  }
                >
                  {downloadingId === file.id ? (
                    <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
                  ) : (
                    <FileDown className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span className="max-w-[260px] truncate">{file.name}</span>
                  <span className="text-[#6e6e73] font-normal whitespace-nowrap">
                    · {file.docTypeLabel}
                    {file.sizeLabel ? ` (${file.sizeLabel})` : ''}
                  </span>
                </button>

                {onAttachFile && (
                  <button
                    type="button"
                    onClick={() => onAttachFile(file)}
                    className="px-2 py-1.5 border-l border-[#e5e5ea] text-[11px] font-medium text-[#1d1d1f] hover:bg-[#f5f5f7] inline-flex items-center gap-1 whitespace-nowrap"
                    title={attachActionLabel || (isEs ? 'Vincular archivo' : 'Link file')}
                  >
                    <Plus className="w-3 h-3 text-[#0066cc]" />
                    <span>{attachActionLabel || (isEs ? 'Vincular' : 'Attach')}</span>
                  </button>
                )}

                <a
                  href={file.webViewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-1.5 border-l border-[#e5e5ea] text-[#6e6e73] hover:text-[#0066cc] hover:bg-[#f5f5f7]"
                  aria-label={isEs ? `Ver ${file.name} en Drive` : `View ${file.name} in Drive`}
                  title={isEs ? 'Abrir en Google Drive' : 'Open in Google Drive'}
                >
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
