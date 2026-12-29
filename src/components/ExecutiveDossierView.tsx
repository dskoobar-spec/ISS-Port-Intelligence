import { useState } from 'react';
import {
  AlertTriangle,
  Anchor,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ClipboardCheck,
  DollarSign,
  Factory,
  Gauge,
  HelpCircle,
  Layers,
  Package,
  ShieldCheck,
} from 'lucide-react';
import type { ExecutiveTerminalDossier, Language } from '../types/port';

interface ExecutiveDossierViewProps {
  dossier: ExecutiveTerminalDossier;
  lang: Language;
  idPrefix?: string;
}

export function ExecutiveDossierView({
  dossier,
  lang,
  idPrefix = 'dossier',
}: ExecutiveDossierViewProps) {
  const isEs = lang === 'es';
  const [showAllBib, setShowAllBib] = useState(false);

  const pick = (esVal?: string, enVal?: string) =>
    isEs ? esVal ?? '' : enVal || esVal || '';

  const pickList = (esList?: string[], enList?: string[]) =>
    isEs ? esList ?? [] : enList && enList.length > 0 ? enList : esList ?? [];

  const scrollToSection = (sectionNum: number) => {
    const el = document.getElementById(`${idPrefix}-sec-${sectionNum}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const quickNavItems = [
    { num: 1, label: isEs ? '1. Perfil Comercial' : '1. Commercial Profile' },
    { num: 2, label: isEs ? '2. Infraestructura y Flujo' : '2. Infrastructure & Flow' },
    { num: 3, label: isEs ? '3. Productos' : '3. Products' },
    { num: 4, label: isEs ? '4–5. Náutica y Rates' : '4–5. Nautical & Rates' },
    { num: 6, label: isEs ? '6. Horarios y PBIP' : '6. Shifts & ISPS' },
    { num: 7, label: isEs ? '7. Tarifas 2026 y PDA' : '7. 2026 Tariffs & PDA' },
  ];

  const bibliography = dossier.bibliography ?? [];
  const visibleBib = showAllBib ? bibliography : bibliography.slice(0, 6);

  return (
    <div className="space-y-6" data-testid="executive-dossier-view">
      {/* Executive Header Block + Metadata Grid */}
      <div className="rounded-2xl border border-[#d2d2d7] bg-white overflow-hidden">
        <div className="bg-[#042447] text-white px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#93c5fd]">
              {pick(dossier.documentBadge, dossier.documentBadgeEn) ||
                (isEs ? 'Presentación Ejecutiva de Terminal' : 'Executive Terminal Dossier')}
            </span>
            {dossier.verifiedFromPdf && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-white/15 text-[11px] font-medium text-white">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#93c5fd]" />
                {isEs ? 'Ficha Oficial Integrada 100%' : '100% Integrated Official Dossier'}
              </span>
            )}
          </div>
          {dossier.title && (
            <h4 className="mt-1.5 font-display text-[19px] sm:text-[21px] font-semibold tracking-tight text-white">
              {pick(dossier.title, dossier.titleEn)}
            </h4>
          )}
          <p className="mt-1 text-[13px] text-white/85 leading-relaxed">
            {pick(dossier.subtitle, dossier.subtitleEn)}
          </p>
        </div>

        {/* Metadata Table Grid */}
        <div className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {dossier.metadata.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] p-3 flex flex-col justify-start"
              >
                <div className="text-[10.5px] font-semibold uppercase tracking-wide text-[#6e6e73]">
                  {pick(item.label, item.labelEn)}
                </div>
                <div className="mt-1 text-[12.5px] font-medium text-[#1d1d1f] leading-snug break-words">
                  {pick(item.value, item.valueEn)}
                </div>
              </div>
            ))}
          </div>

          {/* Executive Summary */}
          <div className="rounded-xl bg-[#f8fafc] border border-[#dbeafe] p-4 sm:p-5 space-y-1.5">
            <div className="text-[11.5px] font-semibold uppercase tracking-wide text-[#042447]">
              {isEs ? 'Resumen Ejecutivo' : 'Executive Summary'}
            </div>
            <p className="text-[13.5px] text-[#1d1d1f] leading-relaxed">
              {pick(dossier.executiveSummary, dossier.executiveSummaryEn)}
            </p>
          </div>

          {/* Optional Verification Notice */}
          {dossier.verificationNotice && (
            <div className="rounded-xl bg-[#fffbeb] border border-[#fde68a] p-4 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-[#b45309] shrink-0 mt-0.5" />
              <div className="text-[12.5px] text-[#78350f] leading-relaxed">
                {pick(dossier.verificationNotice, dossier.verificationNoticeEn)}
              </div>
            </div>
          )}

          {/* Section Jump Navigation */}
          <nav
            aria-label={isEs ? 'Secciones de la ficha ejecutiva' : 'Executive dossier sections'}
            className="flex flex-wrap gap-1.5 pt-1 border-t border-[#e5e5ea]"
          >
            {quickNavItems.map((nav) => (
              <button
                key={nav.num}
                type="button"
                onClick={() => scrollToSection(nav.num)}
                className="px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-[#042447] bg-[#f5f5f7] hover:bg-[#e8f0fe] hover:text-[#0066cc] border border-[#e5e5ea] transition-colors"
              >
                {nav.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* SECTION 1: Perfil Comercial y Propuesta de Valor Naviera */}
      <section
        id={`${idPrefix}-sec-1`}
        className="rounded-2xl border border-[#e5e5ea] bg-white p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#e5e5ea]">
          <div className="w-7 h-7 rounded-lg bg-[#042447] text-white flex items-center justify-center text-[13px] font-mono font-semibold shrink-0">
            1
          </div>
          <div>
            <h5 className="font-display text-[16px] font-semibold text-[#1d1d1f] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#0066cc]" />
              <span>
                {isEs
                  ? 'Perfil Comercial y Propuesta de Valor Naviera'
                  : 'Commercial Profile & Maritime Value Proposition'}
              </span>
            </h5>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-[12px] font-semibold text-[#042447]">
            {isEs ? '1.1 Posicionamiento en el Puerto' : '1.1 Port Positioning'}
          </div>
          <p className="text-[13.5px] text-[#424245] leading-relaxed">
            {pick(dossier.portPositioning, dossier.portPositioningEn)}
          </p>
        </div>

        {/* 1.2 Solutions across Maritime Chain */}
        <div className="space-y-2.5">
          <div className="text-[12px] font-semibold text-[#042447]">
            {isEs
              ? '1.2 Soluciones para la Cadena Marítima y Logística'
              : '1.2 Solutions Across the Maritime & Logistics Chain'}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dossier.maritimeChainSolutions.map((sol, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] p-4 space-y-1"
              >
                <div className="text-[12.5px] font-semibold text-[#0066cc]">
                  {pick(sol.actor, sol.actorEn)}
                </div>
                <p className="text-[12.5px] text-[#424245] leading-relaxed">
                  {pick(sol.solution, sol.solutionEn)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 1.3 Capacity & Specializations Table */}
        <div className="space-y-2.5">
          <div className="text-[12px] font-semibold text-[#042447]">
            {isEs
              ? '1.3 Capacidad, Inversiones y Especialización Técnica'
              : '1.3 Capacity, Investments & Technical Specialization'}
          </div>
          <div className="overflow-x-auto rounded-xl border border-[#e5e5ea]">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead>
                <tr className="bg-[#042447] text-white">
                  <th className="px-3.5 py-2.5 font-semibold w-[24%]">
                    {isEs ? 'Componente' : 'Component'}
                  </th>
                  <th className="px-3.5 py-2.5 font-semibold w-[38%]">
                    {isEs ? 'Especificación / Dato Clave' : 'Specification / Key Metric'}
                  </th>
                  <th className="px-3.5 py-2.5 font-semibold w-[38%]">
                    {isEs ? 'Ventaja Operativa y Comercial' : 'Operational & Commercial Advantage'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e5ea] bg-white">
                {dossier.capacityAndSpecializations.map((row, idx) => (
                  <tr key={idx} className="align-top hover:bg-[#f8fafc]">
                    <td className="px-3.5 py-2.5 font-semibold text-[#1d1d1f]">
                      {pick(row.component, row.componentEn)}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#1d1d1f]">
                      {pick(row.specification, row.specificationEn)}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#424245]">
                      {pick(row.advantage, row.advantageEn)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 2: Ubicación, Perímetro Operativo y Flujo de Mercancía */}
      <section
        id={`${idPrefix}-sec-2`}
        className="rounded-2xl border border-[#e5e5ea] bg-white p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#e5e5ea]">
          <div className="w-7 h-7 rounded-lg bg-[#042447] text-white flex items-center justify-center text-[13px] font-mono font-semibold shrink-0">
            2
          </div>
          <h5 className="font-display text-[16px] font-semibold text-[#1d1d1f] flex items-center gap-2">
            <Factory className="w-4 h-4 text-[#0066cc]" />
            <span>
              {isEs
                ? 'Ubicación, Perímetro Operativo y Flujo de Mercancía'
                : 'Location, Operating Perimeter & Cargo Flow'}
            </span>
          </h5>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] p-4 space-y-1.5">
            <div className="text-[12px] font-semibold text-[#042447]">
              {isEs ? '2.1 Infraestructura Propia / Cesionada' : '2.1 Own / Concessioned Infrastructure'}
            </div>
            <p className="text-[13px] text-[#424245] leading-relaxed">
              {pick(dossier.ownInfrastructure, dossier.ownInfrastructureEn)}
            </p>
          </div>
          <div className="rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] p-4 space-y-1.5">
            <div className="text-[12px] font-semibold text-[#0066cc]">
              {isEs ? 'Infraestructura Pública Compartida' : 'Shared Public Port Infrastructure'}
            </div>
            <p className="text-[13px] text-[#424245] leading-relaxed">
              {pick(dossier.sharedInfrastructure, dossier.sharedInfrastructureEn)}
            </p>
          </div>
        </div>

        {/* Optional Verified Perimeter Table */}
        {dossier.verifiedPerimeterTable && dossier.verifiedPerimeterTable.length > 0 && (
          <div className="space-y-2">
            <div className="text-[12px] font-semibold text-[#042447]">
              {isEs ? 'Perímetro Verificado en Fuentes Oficiales' : 'Officially Verified Perimeter'}
            </div>
            <div className="overflow-x-auto rounded-xl border border-[#e5e5ea]">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead>
                  <tr className="bg-[#f5f5f7] text-[#1d1d1f] border-b border-[#e5e5ea]">
                    <th className="px-3.5 py-2.5 font-semibold w-[26%]">
                      {isEs ? 'Parámetro' : 'Parameter'}
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold w-[50%]">
                      {isEs ? 'Evidencia Verificada' : 'Verified Evidence'}
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold w-[24%]">
                      {isEs ? 'Estado / Fuente' : 'Status / Source'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5ea] bg-white">
                  {dossier.verifiedPerimeterTable.map((row, idx) => (
                    <tr key={idx} className="align-top">
                      <td className="px-3.5 py-2.5 font-semibold text-[#1d1d1f]">
                        {pick(row.parameter, row.parameterEn)}
                      </td>
                      <td className="px-3.5 py-2.5 text-[#424245]">
                        {pick(row.evidence, row.evidenceEn)}
                      </td>
                      <td className="px-3.5 py-2.5 font-medium text-[#0066cc]">
                        {pick(row.sourceStatus, row.sourceStatusEn)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 2.2 4-Phase Cargo Flow */}
        <div className="space-y-2.5">
          <div className="text-[12px] font-semibold text-[#042447]">
            {isEs ? '2.2 Esquema Operativo del Flujo de Mercancía (4 Fases)' : '2.2 4-Phase Cargo Flow Scheme'}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dossier.cargoFlowPhases.map((step, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#e5e5ea] bg-[#fafafa] p-4 space-y-1.5"
              >
                <div className="text-[12.5px] font-semibold text-[#042447]">
                  {pick(step.phase, step.phaseEn)}
                </div>
                <p className="text-[12.5px] text-[#424245] leading-relaxed">
                  {pick(step.description, step.descriptionEn)}
                </p>
                <div className="pt-1.5 border-t border-[#e5e5ea] text-[11.5px] font-mono text-[#0066cc]">
                  {isEs ? 'Control: ' : 'Control: '}
                  {pick(step.control, step.controlEn)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2.3 Transfer Methods */}
        {dossier.transferMethods && dossier.transferMethods.length > 0 && (
          <div className="space-y-2">
            <div className="text-[12px] font-semibold text-[#042447]">
              {isEs ? '2.3 Métodos de Carga / Descarga' : '2.3 Loading / Discharge Methods'}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {dossier.transferMethods.map((m, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] p-4 space-y-1"
                >
                  <div className="text-[12.5px] font-semibold text-[#1d1d1f]">
                    {pick(m.title, m.titleEn)}
                  </div>
                  <p className="text-[12.5px] text-[#424245] leading-relaxed">
                    {pick(m.detail, m.detailEn)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Equipment & Connections Table */}
        <div className="space-y-2">
          <div className="text-[12px] font-semibold text-[#042447] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#0066cc]" />
            <span>
              {isEs ? 'Sistemas, Equipos y Conexiones Operativas' : 'Operating Systems, Equipment & Connections'}
            </span>
          </div>
          <div className="overflow-x-auto rounded-xl border border-[#e5e5ea]">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead>
                <tr className="bg-[#042447] text-white">
                  <th className="px-3.5 py-2.5 font-semibold w-[22%]">
                    {isEs ? 'Sistema / Equipo' : 'System / Equipment'}
                  </th>
                  <th className="px-3.5 py-2.5 font-semibold w-[33%]">
                    {isEs ? 'Especificaciones' : 'Specifications'}
                  </th>
                  <th className="px-3.5 py-2.5 font-semibold w-[27%]">
                    {isEs ? 'Función Operativa' : 'Operational Function'}
                  </th>
                  <th className="px-3.5 py-2.5 font-semibold w-[18%]">
                    {isEs ? 'Propiedad / Alcance' : 'Ownership'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e5ea] bg-white">
                {dossier.equipmentTable.map((eq, idx) => (
                  <tr key={idx} className="align-top hover:bg-[#f8fafc]">
                    <td className="px-3.5 py-2.5 font-semibold text-[#1d1d1f]">
                      {pick(eq.system, eq.systemEn)}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#424245]">
                      {pick(eq.specs, eq.specsEn)}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#424245]">
                      {pick(eq.functionDesc, eq.functionDescEn)}
                    </td>
                    <td className="px-3.5 py-2.5 font-medium text-[#042447]">
                      {pick(eq.ownership, eq.ownershipEn)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 3: Portafolio de Productos y Protocolos Técnicos de Manejo */}
      <section
        id={`${idPrefix}-sec-3`}
        className="rounded-2xl border border-[#e5e5ea] bg-white p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#e5e5ea]">
          <div className="w-7 h-7 rounded-lg bg-[#042447] text-white flex items-center justify-center text-[13px] font-mono font-semibold shrink-0">
            3
          </div>
          <h5 className="font-display text-[16px] font-semibold text-[#1d1d1f] flex items-center gap-2">
            <Package className="w-4 h-4 text-[#0066cc]" />
            <span>
              {isEs
                ? 'Portafolio de Productos y Protocolos Técnicos de Manejo'
                : 'Product Portfolio & Technical Handling Protocols'}
            </span>
          </h5>
        </div>

        {/* Optional Product Documentary Separation Note */}
        {dossier.productSeparationNote && (
          <div className="rounded-xl bg-[#f8fafc] border border-[#cbd5e1] p-4 space-y-2 text-[12.5px]">
            <div className="font-semibold text-[#042447]">
              {isEs
                ? 'Separación Documental de Productos Comprobados vs. Otros Productos del Puerto'
                : 'Documentary Separation: Verified vs. Unverified Port Commodities'}
            </div>
            <p className="text-[#1d1d1f] leading-relaxed">
              <strong className="text-[#0066cc]">{isEs ? 'Confirmados: ' : 'Verified: '}</strong>
              {pick(
                dossier.productSeparationNote.documented,
                dossier.productSeparationNote.documentedEn
              )}
            </p>
            <p className="text-[#424245] leading-relaxed">
              <strong>{isEs ? 'Categoría oficial: ' : 'Official category: '}</strong>
              {pick(
                dossier.productSeparationNote.declaredCategory,
                dossier.productSeparationNote.declaredCategoryEn
              )}
            </p>
            {dossier.productSeparationNote.unverifiedPortProducts && (
              <p className="text-[#991b1b] bg-[#fef2f2] border border-[#fecaca] rounded-lg px-3 py-2 leading-relaxed">
                {pick(
                  dossier.productSeparationNote.unverifiedPortProducts,
                  dossier.productSeparationNote.unverifiedPortProductsEn
                )}
              </p>
            )}
          </div>
        )}

        <div className="space-y-4">
          {dossier.productFichas.map((pf, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[#e5e5ea] bg-[#fafafa] overflow-hidden"
            >
              <div className="bg-[#eef6ff] border-b border-[#cde3ff] px-4 py-2.5">
                <h6 className="font-display text-[14px] font-semibold text-[#042447]">
                  {pick(pf.name, pf.nameEn)}
                </h6>
              </div>
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-[12.5px]">
                <div className="space-y-1">
                  <div className="font-semibold text-[#1d1d1f]">
                    {isEs ? 'Identidad y Propiedades Fisicoquímicas' : 'Identity & Physical Properties'}
                  </div>
                  <p className="text-[#424245] leading-relaxed">
                    {pick(pf.identityAndDescription, pf.identityAndDescriptionEn)}
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="font-semibold text-[#1d1d1f]">
                    {isEs ? 'Manejo Marítimo y Terrestre' : 'Maritime & Land Handling'}
                  </div>
                  <p className="text-[#424245] leading-relaxed">
                    {pick(pf.maritimeAndLandHandling, pf.maritimeAndLandHandlingEn)}
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="font-semibold text-[#991b1b]">
                    {isEs ? 'Calidad, Restricciones y Riesgos Críticos' : 'Quality, Restrictions & Critical Risks'}
                  </div>
                  <p className="text-[#424245] leading-relaxed">
                    {pick(pf.qualityRestrictionsAndRisks, pf.qualityRestrictionsAndRisksEn)}
                  </p>
                </div>
                {pf.regulatoryBacking && (
                  <div className="space-y-1">
                    <div className="font-semibold text-[#0066cc]">
                      {isEs ? 'Respaldo Normativo y Certificaciones' : 'Regulatory Backing & Codes'}
                    </div>
                    <p className="text-[#424245] leading-relaxed">
                      {pick(pf.regulatoryBacking, pf.regulatoryBackingEn)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4 & 5: Parámetros Náuticos, Muelles y Rendimientos Operativos (Rates) */}
      <section
        id={`${idPrefix}-sec-4`}
        className="rounded-2xl border border-[#e5e5ea] bg-white p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#e5e5ea]">
          <div className="w-7 h-7 rounded-lg bg-[#042447] text-white flex items-center justify-center text-[12px] font-mono font-semibold shrink-0">
            4–5
          </div>
          <h5 className="font-display text-[16px] font-semibold text-[#1d1d1f] flex items-center gap-2">
            <Gauge className="w-4 h-4 text-[#0066cc]" />
            <span>
              {isEs
                ? 'Parámetros Náuticos, Muelles y Rendimientos Operativos (Rates)'
                : 'Nautical Parameters, Berths & Operational Rates'}
            </span>
          </h5>
        </div>

        {/* 4. Nautical Parameters */}
        <div className="rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] p-4 space-y-2.5">
          <div className="text-[12px] font-semibold text-[#042447] flex items-center gap-1.5">
            <Anchor className="w-3.5 h-3.5 text-[#0066cc]" />
            <span>
              {isEs
                ? '4. Parámetros Náuticos, Muelles y Reglas de Operación'
                : '4. Nautical Parameters, Berths & Operating Rules'}
            </span>
          </div>
          <p className="text-[13px] text-[#424245] leading-relaxed">
            {pick(dossier.nauticalParameters, dossier.nauticalParametersEn)}
          </p>
          {pickList(dossier.nauticalHighlights, dossier.nauticalHighlightsEn).length > 0 && (
            <ul className="space-y-1 text-[12.5px] text-[#1d1d1f] list-disc pl-5 pt-1">
              {pickList(dossier.nauticalHighlights, dossier.nauticalHighlightsEn).map((hl, i) => (
                <li key={i}>{hl}</li>
              ))}
            </ul>
          )}
        </div>

        {/* 5. Operational Rates Table */}
        <div className="space-y-2.5">
          <div className="text-[12px] font-semibold text-[#042447]">
            {isEs ? '5. Rendimientos Operativos de Referencia (Rates)' : '5. Reference Operational Rates'}
          </div>
          {dossier.ratesIntro && (
            <p className="text-[12.5px] text-[#424245] leading-relaxed">
              {pick(dossier.ratesIntro, dossier.ratesIntroEn)}
            </p>
          )}
          <div className="overflow-x-auto rounded-xl border border-[#e5e5ea]">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead>
                <tr className="bg-[#042447] text-white">
                  <th className="px-3.5 py-2.5 font-semibold w-[22%]">
                    {isEs ? 'Producto / Operación' : 'Product / Operation'}
                  </th>
                  <th className="px-3.5 py-2.5 font-semibold w-[18%]">
                    {isEs ? 'Densidad / Estiba' : 'Density / Stowage'}
                  </th>
                  <th className="px-3.5 py-2.5 font-semibold w-[18%]">
                    {isEs ? 'Rendimiento / Hora' : 'Hourly Rate'}
                  </th>
                  <th className="px-3.5 py-2.5 font-semibold w-[17%]">
                    {isEs ? 'Referencia Diaria' : 'Daily Reference'}
                  </th>
                  <th className="px-3.5 py-2.5 font-semibold w-[25%]">
                    {isEs ? 'Factores Determinantes' : 'Key Determinants'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e5ea] bg-white">
                {dossier.operationalRates.map((rate, idx) => (
                  <tr key={idx} className="align-top hover:bg-[#f8fafc]">
                    <td className="px-3.5 py-2.5 font-semibold text-[#1d1d1f]">
                      {pick(rate.product, rate.productEn)}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-[12px] text-[#424245] tabular-nums">
                      {pick(rate.densityOrStowage, rate.densityOrStowageEn)}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono font-semibold text-[#0066cc] tabular-nums">
                      {pick(rate.rateRange, rate.rateRangeEn)}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-[12px] text-[#1d1d1f] tabular-nums">
                      {pick(rate.dailyReference, rate.dailyReferenceEn)}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#424245]">
                      {pick(rate.determinants, rate.determinantsEn)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Turnaround Optimization Factors */}
        {pickList(dossier.turnaroundOptimizationFactors, dossier.turnaroundOptimizationFactorsEn)
          .length > 0 && (
          <div className="rounded-xl bg-[#f8fafc] border border-[#dbeafe] p-4 space-y-2">
            <div className="text-[12px] font-semibold text-[#042447]">
              {isEs
                ? 'Factores Clave de Optimización de Estadía (Turnaround)'
                : 'Key Turnaround Optimization Factors'}
            </div>
            <ul className="space-y-1.5 text-[12.5px] text-[#424245] list-disc pl-5 leading-relaxed">
              {pickList(
                dossier.turnaroundOptimizationFactors,
                dossier.turnaroundOptimizationFactorsEn
              ).map((factor, idx) => (
                <li key={idx}>{factor}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* SECTION 6: Horarios, Protección Marítima (PBIP/ISPS), Seguridad y Emergencias */}
      <section
        id={`${idPrefix}-sec-6`}
        className="rounded-2xl border border-[#e5e5ea] bg-white p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#e5e5ea]">
          <div className="w-7 h-7 rounded-lg bg-[#042447] text-white flex items-center justify-center text-[13px] font-mono font-semibold shrink-0">
            6
          </div>
          <h5 className="font-display text-[16px] font-semibold text-[#1d1d1f] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0066cc]" />
            <span>
              {isEs
                ? 'Horarios, Protección Marítima (PBIP / ISPS), Seguridad y Emergencias'
                : 'Operating Hours, Maritime Security (ISPS / PBIP), HSE & Emergencies'}
            </span>
          </h5>
        </div>

        {/* 6.1 Schedules Table */}
        <div className="space-y-2">
          <div className="text-[12px] font-semibold text-[#042447] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#0066cc]" />
            <span>{isEs ? '6.1 Horarios y Régimen de Turnos' : '6.1 Shifts & Operating Hours'}</span>
          </div>
          <div className="overflow-x-auto rounded-xl border border-[#e5e5ea]">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead>
                <tr className="bg-[#f5f5f7] text-[#1d1d1f] border-b border-[#e5e5ea]">
                  <th className="px-3.5 py-2.5 font-semibold w-[32%]">
                    {isEs ? 'Concepto' : 'Concept'}
                  </th>
                  <th className="px-3.5 py-2.5 font-semibold w-[68%]">
                    {isEs ? 'Régimen y Ventanas Operativas' : 'Regime & Operating Windows'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e5ea] bg-white">
                {dossier.schedules.map((sch, idx) => (
                  <tr key={idx} className="align-top">
                    <td className="px-3.5 py-2.5 font-semibold text-[#1d1d1f]">
                      {pick(sch.concept, sch.conceptEn)}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#424245]">
                      {pick(sch.regime, sch.regimeEn)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 6.2 PBIP, Access, PPE, Weather & Emergency Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-[12.5px]">
          <div className="rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] p-4 space-y-1">
            <div className="font-semibold text-[#042447]">
              {isEs ? 'Nivel PBIP / ISPS' : 'ISPS / PBIP Security Level'}
            </div>
            <p className="text-[#424245] leading-relaxed">
              {pick(dossier.pbipAndSecurity.pbipLevel, dossier.pbipAndSecurity.pbipLevelEn)}
            </p>
          </div>
          <div className="rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] p-4 space-y-1">
            <div className="font-semibold text-[#042447]">
              {isEs ? 'Control de Accesos e Inducción' : 'Access Control & Safety Induction'}
            </div>
            <p className="text-[#424245] leading-relaxed">
              {pick(
                dossier.pbipAndSecurity.accessAndInduction,
                dossier.pbipAndSecurity.accessAndInductionEn
              )}
            </p>
          </div>
          <div className="rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] p-4 space-y-1">
            <div className="font-semibold text-[#1d1d1f]">
              {isEs ? 'EPP Obligatorio y Controles HSE' : 'Mandatory PPE & HSE Controls'}
            </div>
            <p className="text-[#424245] leading-relaxed">
              {pick(dossier.pbipAndSecurity.ppeAndControls, dossier.pbipAndSecurity.ppeAndControlsEn)}
            </p>
          </div>
          <div className="rounded-xl bg-[#fef2f2] border border-[#fecaca] p-4 space-y-1">
            <div className="font-semibold text-[#991b1b]">
              {isEs ? 'Restricciones Meteorológicas' : 'Weather Suspension Criteria'}
            </div>
            <p className="text-[#7f1d1d] leading-relaxed">
              {pick(
                dossier.pbipAndSecurity.weatherRestrictions,
                dossier.pbipAndSecurity.weatherRestrictionsEn
              )}
            </p>
          </div>
          <div className="md:col-span-2 rounded-xl bg-[#f8fafc] border border-[#cbd5e1] p-4 space-y-1">
            <div className="font-semibold text-[#042447]">
              {isEs ? 'Protocolos de Emergencia y CUMAR' : 'Emergency Response & CUMAR'}
            </div>
            <p className="text-[#424245] leading-relaxed">
              {pick(
                dossier.pbipAndSecurity.emergencyProcedures,
                dossier.pbipAndSecurity.emergencyProceduresEn
              )}
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 7: Estructura Tarifaria Portuaria 2026, Guía para PDA y Checklist */}
      <section
        id={`${idPrefix}-sec-7`}
        className="rounded-2xl border border-[#e5e5ea] bg-white p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#e5e5ea]">
          <div className="w-7 h-7 rounded-lg bg-[#042447] text-white flex items-center justify-center text-[13px] font-mono font-semibold shrink-0">
            7
          </div>
          <h5 className="font-display text-[16px] font-semibold text-[#1d1d1f] flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-[#0066cc]" />
            <span>
              {isEs
                ? 'Estructura Tarifaria Portuaria 2026, Guía para PDA y Checklist'
                : '2026 Port Tariff Structure, PDA Guide & Quoting Checklist'}
            </span>
          </h5>
        </div>

        {dossier.tariffIntro && (
          <p className="text-[12.5px] text-[#424245] leading-relaxed">
            {pick(dossier.tariffIntro, dossier.tariffIntroEn)}
          </p>
        )}

        <div className="overflow-x-auto rounded-xl border border-[#e5e5ea]">
          <table className="w-full text-left border-collapse text-[12.5px]">
            <thead>
              <tr className="bg-[#042447] text-white">
                <th className="px-3.5 py-2.5 font-semibold w-[34%]">
                  {isEs ? 'Concepto Tarifario' : 'Tariff Concept'}
                </th>
                <th className="px-3.5 py-2.5 font-semibold w-[22%]">
                  {isEs ? 'Cuota / Referencia 2026' : '2026 Rate / Ref.'}
                </th>
                <th className="px-3.5 py-2.5 font-semibold w-[44%]">
                  {isEs ? 'Unidad de Aplicación y Condiciones' : 'Application Unit & Terms'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e5ea] bg-white">
              {dossier.portTariffs.map((t, idx) => (
                <tr key={idx} className="align-top hover:bg-[#f8fafc]">
                  <td className="px-3.5 py-2.5 font-semibold text-[#1d1d1f]">
                    {pick(t.concept, t.conceptEn)}
                  </td>
                  <td className="px-3.5 py-2.5 font-mono font-semibold text-[#0066cc] tabular-nums">
                    {t.rate}
                  </td>
                  <td className="px-3.5 py-2.5 text-[#424245]">
                    {pick(t.unitAndPayment, t.unitAndPaymentEn)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 4-Point PDA Quotation Checklist */}
        <div className="space-y-2.5">
          <div className="text-[12px] font-semibold text-[#042447] flex items-center gap-1.5">
            <ClipboardCheck className="w-3.5 h-3.5 text-[#0066cc]" />
            <span>
              {isEs
                ? 'Checklist Obligatorio para Cotización de PDA y Nominación'
                : 'Mandatory PDA Quoting & Nomination Checklist'}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dossier.quotationChecklist.map((chk, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#f5f5f7] border border-[#e5e5ea] p-4 space-y-1"
              >
                <div className="text-[12.5px] font-semibold text-[#1d1d1f]">
                  {pick(chk.title, chk.titleEn)}
                </div>
                <p className="text-[12.5px] text-[#424245] leading-relaxed">
                  {pick(chk.detail, chk.detailEn)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Optional ISS Opportunities */}
        {dossier.issOpportunities && (
          <div className="rounded-xl bg-[#eef6ff] border border-[#cde3ff] p-4 space-y-1">
            <div className="text-[12px] font-semibold text-[#042447]">
              {isEs
                ? 'Oportunidades Comerciales ISS Marine Services (OPA / Husbandry)'
                : 'ISS Marine Services Commercial Opportunities (OPA / Husbandry)'}
            </div>
            <p className="text-[12.5px] text-[#1d1d1f] leading-relaxed">
              {pick(dossier.issOpportunities, dossier.issOpportunitiesEn)}
            </p>
          </div>
        )}
      </section>

      {/* OPTIONAL EXTENDED RESEARCH SECTIONS (Status Matrix, Operator Questions & Bibliography) */}
      {((dossier.statusMatrix && dossier.statusMatrix.length > 0) ||
        (dossier.operatorQuestions && dossier.operatorQuestions.length > 0) ||
        bibliography.length > 0) && (
        <section className="rounded-2xl border border-[#e5e5ea] bg-white p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#e5e5ea]">
            <BookOpen className="w-4 h-4 text-[#0066cc]" />
            <h5 className="font-display text-[15.5px] font-semibold text-[#1d1d1f]">
              {isEs
                ? 'Auditoría de Fuentes, Matriz de Estado y Preguntas al Operador'
                : 'Source Audit, Verification Matrix & Operator Questions'}
            </h5>
          </div>

          {dossier.statusMatrix && dossier.statusMatrix.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-[#e5e5ea]">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead>
                  <tr className="bg-[#f5f5f7] text-[#1d1d1f] border-b border-[#e5e5ea]">
                    <th className="px-3.5 py-2.5 font-semibold w-[26%]">
                      {isEs ? 'Bloque de Información' : 'Information Block'}
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold w-[20%]">
                      {isEs ? 'Estado' : 'Status'}
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold w-[54%]">
                      {isEs ? 'Resumen de Hallazgos' : 'Summary of Findings'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5ea] bg-white">
                  {dossier.statusMatrix.map((row, idx) => (
                    <tr key={idx} className="align-top">
                      <td className="px-3.5 py-2.5 font-semibold text-[#1d1d1f]">
                        {pick(row.category, row.categoryEn)}
                      </td>
                      <td className="px-3.5 py-2.5 font-medium text-[#0066cc]">
                        {pick(row.status, row.statusEn)}
                      </td>
                      <td className="px-3.5 py-2.5 text-[#424245]">
                        {pick(row.summary, row.summaryEn)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {pickList(dossier.operatorQuestions, dossier.operatorQuestionsEn).length > 0 && (
            <div className="rounded-xl bg-[#fffbeb] border border-[#fde68a] p-4 space-y-2">
              <div className="text-[12px] font-semibold text-[#92400e] flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>
                  {isEs
                    ? 'Preguntas Clave a Confirmar con el Operador Antes de Cotizar'
                    : 'Key Questions to Confirm With Operator Before Quoting'}
                </span>
              </div>
              <ol className="space-y-1.5 text-[12.5px] text-[#78350f] list-decimal pl-5 leading-relaxed">
                {pickList(dossier.operatorQuestions, dossier.operatorQuestionsEn).map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ol>
            </div>
          )}

          {bibliography.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[12px] font-semibold text-[#042447]">
                  {isEs
                    ? `Bibliografía y Fuentes Primarias Consultadas (${bibliography.length})`
                    : `Primary Sources & Bibliography (${bibliography.length})`}
                </div>
                {bibliography.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setShowAllBib((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0066cc] hover:underline"
                  >
                    <span>
                      {showAllBib
                        ? isEs
                          ? 'Mostrar menos'
                          : 'Show fewer'
                        : isEs
                        ? `Ver las ${bibliography.length} fuentes`
                        : `Show all ${bibliography.length} sources`}
                    </span>
                    {showAllBib ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </div>
              <ul className="space-y-1.5 text-[12px] text-[#424245] bg-[#f5f5f7] rounded-xl border border-[#e5e5ea] p-4 leading-relaxed">
                {visibleBib.map((ref, idx) => (
                  <li key={idx}>{ref}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
