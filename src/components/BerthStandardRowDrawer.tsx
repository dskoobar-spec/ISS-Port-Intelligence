import { useEffect, useMemo, useState } from 'react';
import { Save, X } from 'lucide-react';
import type {
  BerthStandardColumnDef,
  DataSourceRow,
  Language,
  Terminal,
} from '../types/port';
import type { StandardSheetKey } from '../utils/berthStandardCatalog';

interface BerthStandardRowDrawerProps {
  open: boolean;
  sheetKey: Exclude<StandardSheetKey, 'profile'>;
  title: string;
  columns: BerthStandardColumnDef[];
  initialValues: Record<string, string>;
  isEditing: boolean;
  terminals: Terminal[];
  sources: DataSourceRow[];
  lang: Language;
  onSave: (values: Record<string, string>) => void;
  onClose: () => void;
}

export function BerthStandardRowDrawer({
  open,
  sheetKey,
  title,
  columns,
  initialValues,
  isEditing,
  terminals,
  sources,
  lang,
  onSave,
  onClose,
}: BerthStandardRowDrawerProps) {
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (open) {
      setValues({ ...initialValues });
      setErrorMsg('');
    }
  }, [open, initialValues]);

  const groupedColumns = useMemo(() => {
    const groups: { name: string; nameEs: string; cols: BerthStandardColumnDef[] }[] = [];
    const byName = new Map<string, { name: string; nameEs: string; cols: BerthStandardColumnDef[] }>();
    for (const col of columns) {
      let g = byName.get(col.group);
      if (!g) {
        g = { name: col.group, nameEs: col.groupEs, cols: [] };
        byName.set(col.group, g);
        groups.push(g);
      }
      g.cols.push(col);
    }
    return groups;
  }, [columns]);

  const selectedTerminal = useMemo(() => {
    const termName = (values.Terminal ?? '').trim().toLowerCase();
    if (!termName) return undefined;
    return terminals.find(
      (t) =>
        t.name.toLowerCase() === termName ||
        (t.nameEn && t.nameEn.toLowerCase() === termName)
    );
  }, [terminals, values.Terminal]);

  if (!open) return null;

  const setField = (key: string, val: string) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const idCol = columns.find((c) => c.isId);
    if (idCol && !(values[idCol.key] ?? '').trim()) {
      setErrorMsg(
        lang === 'es'
          ? `El campo obligatorio "${idCol.header}" no puede estar vacío.`
          : `Required field "${idCol.header}" cannot be empty.`
      );
      return;
    }
    const cleaned: Record<string, string> = {};
    for (const [k, v] of Object.entries(values)) {
      if (v !== undefined && v !== null) {
        cleaned[k] = String(v).trim();
      }
    }
    onSave(cleaned);
  };

  return (
    <div
      className="fixed inset-0 z-[140] bg-black/40 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-2xl bg-white h-full flex flex-col border-l border-[#d2d2d7] shadow-xl">
        <div className="px-5 py-4 border-b border-[#e5e5ea] flex items-center justify-between gap-3 bg-[#f5f5f7]">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0066cc]">
              {isEditing
                ? lang === 'es'
                  ? 'Editar Registro'
                  : 'Edit Record'
                : lang === 'es'
                ? 'Nuevo Registro'
                : 'New Record'}
            </div>
            <h3 className="text-[16px] font-semibold text-[#1d1d1f]">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'es' ? 'Cerrar panel de edición' : 'Close editor drawer'}
            className="w-8 h-8 rounded-lg bg-white border border-[#d2d2d7] hover:bg-[#e5e5ea] flex items-center justify-center text-[#1d1d1f]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {errorMsg && (
              <div className="px-3.5 py-2.5 rounded-lg bg-[#fef2f2] border border-[#fecaca] text-[12px] font-medium text-[#b91c1c]">
                {errorMsg}
              </div>
            )}

            {sheetKey !== 'sources' && terminals.length > 0 && (
              <div className="p-3.5 rounded-lg bg-[#f5f5f7] border border-[#e5e5ea] grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="drawer-quick-terminal"
                    className="block text-[11px] font-semibold text-[#424245] mb-1"
                  >
                    {lang === 'es' ? 'Asignar Terminal (catálogo)' : 'Quick-select Terminal'}
                  </label>
                  <select
                    id="drawer-quick-terminal"
                    value={selectedTerminal?.id ?? ''}
                    onChange={(e) => {
                      const t = terminals.find((item) => item.id === e.target.value);
                      if (t) {
                        setValues((prev) => ({
                          ...prev,
                          Terminal: t.nameEn || t.name,
                          ...(sheetKey === 'facilities' ? { 'Terminal ID': t.id.toUpperCase() } : {}),
                        }));
                      }
                    }}
                    className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-md text-[#1d1d1f]"
                  >
                    <option value="">
                      {lang === 'es' ? '— Seleccionar terminal —' : '— Select terminal —'}
                    </option>
                    {terminals.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nameEn || t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="drawer-quick-berth"
                    className="block text-[11px] font-semibold text-[#424245] mb-1"
                  >
                    {lang === 'es' ? 'Asignar Muelle (catálogo)' : 'Quick-select Berth'}
                  </label>
                  <select
                    id="drawer-quick-berth"
                    value=""
                    onChange={(e) => {
                      if (!e.target.value) return;
                      setField('Berth', e.target.value);
                    }}
                    disabled={!selectedTerminal}
                    className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-md text-[#1d1d1f] disabled:opacity-50"
                  >
                    <option value="">
                      {selectedTerminal
                        ? lang === 'es'
                          ? '— Elegir muelle —'
                          : '— Pick berth —'
                        : lang === 'es'
                        ? 'Elige primero la terminal'
                        : 'Pick terminal first'}
                    </option>
                    {(selectedTerminal?.berths ?? []).map((b) => (
                      <option key={b.id} value={b.nameEn || b.name}>
                        {b.nameEn || b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {groupedColumns.map((group) => (
              <div key={group.name} className="space-y-3">
                <div className="pb-1.5 border-b border-[#e5e5ea] flex items-center justify-between">
                  <h4 className="text-[12px] font-semibold uppercase tracking-wider text-[#042447]">
                    {lang === 'es' ? group.nameEs : group.name}
                  </h4>
                  <span className="text-[11px] text-[#6e6e73] font-mono tabular-nums">
                    {group.cols.length} {lang === 'es' ? 'campos' : 'fields'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {group.cols.map((col) => {
                    const inputId = `drawer-field-${col.key.replace(/[^a-zA-Z0-9]/g, '_')}`;
                    const val = values[col.key] ?? '';

                    if (col.isSourceRef && sources.length > 0) {
                      return (
                        <div key={col.key}>
                          <label
                            htmlFor={inputId}
                            className="block text-[11px] font-medium text-[#424245] mb-1"
                          >
                            {col.header}
                          </label>
                          <div className="flex gap-1.5">
                            <input
                              id={inputId}
                              type="text"
                              value={val}
                              onChange={(e) => setField(col.key, e.target.value)}
                              placeholder="SRC-..."
                              className="w-full px-2.5 py-1.5 text-[12px] font-mono bg-white border border-[#d2d2d7] rounded-md text-[#1d1d1f]"
                            />
                            <select
                              aria-label={`${col.header} selector`}
                              value={sources.some((s) => s.values['Source ID'] === val) ? val : ''}
                              onChange={(e) => {
                                if (e.target.value) setField(col.key, e.target.value);
                              }}
                              className="px-2 py-1.5 text-[11px] bg-[#f5f5f7] border border-[#d2d2d7] rounded-md text-[#1d1d1f] max-w-[130px]"
                            >
                              <option value="">{lang === 'es' ? 'Catálogo' : 'Catalog'}</option>
                              {sources.map((s) => (
                                <option key={s.id} value={s.values['Source ID'] ?? ''}>
                                  {s.values['Source ID']}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    }

                    if (col.inputType === 'choice' && col.choices) {
                      return (
                        <div key={col.key}>
                          <label
                            htmlFor={inputId}
                            className="block text-[11px] font-medium text-[#424245] mb-1"
                          >
                            {col.header}
                          </label>
                          <select
                            id={inputId}
                            value={val}
                            onChange={(e) => setField(col.key, e.target.value)}
                            className="w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-md text-[#1d1d1f]"
                          >
                            <option value="">—</option>
                            {col.choices.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                            {val && !col.choices.includes(val) && (
                              <option value={val}>{val}</option>
                            )}
                          </select>
                        </div>
                      );
                    }

                    return (
                      <div key={col.key}>
                        <label
                          htmlFor={inputId}
                          className="block text-[11px] font-medium text-[#424245] mb-1"
                        >
                          {col.header}
                          {col.isId && <span className="text-[#dc2626] ml-0.5">*</span>}
                        </label>
                        <input
                          id={inputId}
                          type={col.inputType === 'date' ? 'date' : 'text'}
                          value={val}
                          onChange={(e) => setField(col.key, e.target.value)}
                          placeholder={col.placeholder ?? ''}
                          className={`w-full px-2.5 py-1.5 text-[12px] bg-white border border-[#d2d2d7] rounded-md text-[#1d1d1f] ${
                            col.inputType === 'number' || col.isId || col.inputType === 'date'
                              ? 'font-mono tabular-nums'
                              : ''
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="px-5 py-3.5 border-t border-[#e5e5ea] bg-[#f5f5f7] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-[12px] font-medium text-[#424245] bg-white border border-[#d2d2d7] hover:bg-[#e5e5ea] rounded-lg transition-colors"
            >
              {lang === 'es' ? 'Cancelar' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[12px] font-medium text-white bg-[#042447] hover:bg-[#0b315d] rounded-lg transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              {lang === 'es' ? 'Guardar Registro' : 'Save Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
