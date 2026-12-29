import React from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import type { Language } from '../types/port';

export interface WorkspaceConfirmRequest {
  title: string;
  description: string;
  details: string[];
  confirmLabel: string;
  tone?: 'primary' | 'danger';
  onConfirm: () => Promise<void> | void;
}

export const GoogleSignInButton: React.FC<{
  onClick: () => void;
  loading?: boolean;
  label?: string;
}> = ({ onClick, loading = false, label = 'Sign in with Google' }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={loading}
    className="inline-flex items-center gap-2.5 px-3.5 py-2 text-[13px] font-medium text-[#1f1f1f] bg-white hover:bg-[#f8f9fa] active:bg-[#f1f3f4] disabled:opacity-60 border border-[#747775]/40 rounded-lg shadow-xs transition-colors cursor-pointer"
  >
    <svg
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className="w-4 h-4 shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
      <path fill="none" d="M0 0h48v48H0z" />
    </svg>
    <span>{loading ? '...' : label}</span>
  </button>
);

export const WorkspaceConfirmModal: React.FC<{
  request: WorkspaceConfirmRequest | null;
  lang: Language;
  busy?: boolean;
  onClose: () => void;
}> = ({ request, lang, busy = false, onClose }) => {
  if (!request) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="workspace-confirm-title"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl border border-[#e5e5ea] max-w-lg w-full overflow-hidden shadow-2xl">
        <div className="px-5 py-4 bg-[#042447] text-white flex items-center justify-between border-b-2 border-[#f5b400]">
          <div className="flex items-center gap-2.5">
            {request.tone === 'danger' ? (
              <AlertTriangle className="w-4 h-4 text-[#f5b400]" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#93c5fd]" />
            )}
            <h4
              id="workspace-confirm-title"
              className="font-display text-[15.5px] font-semibold"
            >
              {request.title}
            </h4>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label={lang === 'es' ? 'Cerrar' : 'Close'}
            className="p-1 text-white/80 hover:text-white rounded-lg disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3.5 text-[13px] text-[#1d1d1f]">
          <p className="text-[#424245] leading-relaxed">{request.description}</p>
          {request.details.length > 0 && (
            <ul className="p-3.5 rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] space-y-1.5 text-[12px] text-[#1d1d1f]">
              {request.details.map((line, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-[#0066cc] font-bold">•</span>
                  <span className="break-words">{line}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="px-5 py-3.5 bg-[#f5f5f7] border-t border-[#e5e5ea] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="px-4 py-2 text-[12.5px] font-medium text-[#424245] bg-white hover:bg-[#e5e5ea] border border-[#d2d2d7] rounded-xl disabled:opacity-40 transition-colors"
          >
            {lang === 'es' ? 'Cancelar' : 'Cancel'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              void request.onConfirm();
            }}
            className={`px-4 py-2 text-[12.5px] font-medium text-white rounded-xl disabled:opacity-50 transition-colors ${
              request.tone === 'danger'
                ? 'bg-[#dc2626] hover:bg-[#b91c1c]'
                : 'bg-[#0066cc] hover:bg-[#0052a3]'
            }`}
          >
            {busy
              ? lang === 'es'
                ? 'Procesando...'
                : 'Processing...'
              : request.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
