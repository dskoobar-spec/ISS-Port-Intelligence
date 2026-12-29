import type { ExecutiveTerminalDossier } from '../types/port';

const ASIPONA_COA_COMMON_TARIFFS_2026 = [
  {
    concept: 'Tarifa de Puerto (Cuota Fija)',
    conceptEn: 'Port Dues (Fixed Fee)',
    rate: '$29,996.92 MXN',
    unitAndPayment: 'Por buque / arribo en navegación de altura. Pago a 3 días hábiles.',
    unitAndPaymentEn: 'Per vessel / ocean-going call. Payment due within 3 business days.',
  },
  {
    concept: 'Tarifa de Puerto (Cuota Variable)',
    conceptEn: 'Port Dues (Variable Fee)',
    rate: '$5.40 MXN / UAB',
    unitAndPayment: 'Por Unidad de Arqueo Bruto (UAB / GT) del buque.',
    unitAndPaymentEn: 'Per Gross Tonnage (GT / UAB) unit of the vessel.',
  },
  {
    concept: 'Tarifa de Puerto (Cuota Diaria)',
    conceptEn: 'Port Dues (Daily Fee)',
    rate: '$155.51 MXN / día',
    unitAndPayment: 'Por día de estadía o fracción en recinto portuario.',
    unitAndPaymentEn: 'Per day of stay or fraction inside the port enclosure.',
  },
  {
    concept: 'Tarifa de Atraque',
    conceptEn: 'Berth / Dockage Tariff',
    rate: '$9.99 MXN / m-hr',
    unitAndPayment: 'Por metro de eslora por hora o fracción en muelle (50% en operación abarloada).',
    unitAndPaymentEn: 'Per meter of LOA per hour or fraction alongside (50% if double-banked).',
  },
  {
    concept: 'Suministro de Agua Potable',
    conceptEn: 'Fresh Water Supply',
    rate: '$78.70 / $84.53 MXN',
    unitAndPayment: 'Por TM ($78.70 MXN en rango 0–100 TM; $84.53 MXN en rango 101–200 TM).',
    unitAndPaymentEn: 'Per MT ($78.70 MXN for 0–100 MT; $84.53 MXN for 101–200 MT).',
  },
];

export const COATZACOALCOS_VERIFIED_EXECUTIVE_DOSSIERS: Record<
  string,
  ExecutiveTerminalDossier
> = {
  'conc-vopak': {
    documentBadge: 'Presentación Ejecutiva de Terminal · Verificada PDF',
    documentBadgeEn: 'Executive Terminal Presentation · Verified PDF',
    title: 'Vopak México, S.A. de C.V. (ASIPONA Coatzacoalcos)',
    titleEn: 'Vopak México, S.A. de C.V. (ASIPONA Coatzacoalcos)',
    subtitle: 'Terminal Especializada de Almacenamiento y Trasiego de Productos Químicos y Aceites',
    subtitleEn: 'Specialized Liquid Chemical & Oils Storage and Marine Transfer Terminal',
    verifiedFromPdf: true,
    metadata: [
      {
        label: 'Razón Social',
        labelEn: 'Legal Entity',
        value: 'Vopak México, S.A. de C.V. (Royal Vopak — 100%)',
      },
      {
        label: 'Contrato Cesión',
        labelEn: 'Concession Contract',
        value: 'APICOA01-004/95 (Clave C004 / Área 4PaE)',
      },
      {
        label: 'Figura Operativa',
        labelEn: 'Operating Role',
        value: 'Cesionario — Terminal Especializada de Fluidos Químicos y Aceites',
        valueEn: 'Concessionaire — Specialized Liquid Chemicals & Oils Terminal',
      },
      {
        label: 'Vigencia Contrato',
        labelEn: 'Contract Term',
        value: '16 de octubre de 1994 al 15 de octubre de 2034',
        valueEn: 'October 16, 1994 to October 15, 2034',
      },
      {
        label: 'Ubicación',
        labelEn: 'Location',
        value: 'Recinto Fiscal Autorizado, Frente a Muelle No. 5, C.P. 96400',
        valueEn: 'Authorized Bonded Enclosure, Opposite Berth No. 5, ZIP 96400',
      },
      {
        label: 'Capacidad Total',
        labelEn: 'Total Capacity',
        value: '25,900 m³ (cbm) — Tanques de 500 a 4,200 m³',
        valueEn: '25,900 m³ (cbm) — Tanks ranging 500 to 4,200 m³',
      },
      {
        label: 'Certificaciones',
        labelEn: 'Certifications',
        value: 'ISO 9001 (Calidad) e ISO 14001 (Ambiental)',
        valueEn: 'ISO 9001 (Quality) & ISO 14001 (Environmental)',
      },
      {
        label: 'Contacto Terminal',
        labelEn: 'Terminal Contact',
        value: '+52 921 212 4292 | ricardo.sandoval@vopak.com',
      },
    ],
    executiveSummary:
      'Vopak México, S.A. de C.V. (filial 100% de Royal Vopak, líder global en almacenamiento independiente de líquidos a granel) opera la terminal especializada de productos químicos, petroquímicos y aceites vegetales dentro del Recinto Fiscal Autorizado de ASIPONA Coatzacoalcos, ubicada estratégicamente frente al Muelle No. 5 (Área 4PaE). Con 25,900 m³ de capacidad en tanques de acero inoxidable, recubierto y acero al carbón, sistemas dedicados sin contaminación cruzada, calentamiento controlado e inertización con nitrógeno, es el nodo de mayor confiabilidad del Golfo Sur para buques quimiqueros (Parcel Tankers).',
    executiveSummaryEn:
      'Vopak México, S.A. de C.V. (100% subsidiary of Royal Vopak) operates the premier independent liquid chemical, petrochemical and vegetable oil terminal inside ASIPONA Coatzacoalcos Authorized Bonded Enclosure, directly opposite Berth No. 5 (Area 4PaE). With 25,900 m³ across stainless steel, coated and mild steel tanks, dedicated lines, controlled heating and nitrogen blanketing, it anchors Gulf Coast chemical parcel tanker calls.',
    portPositioning:
      'Vopak Coatzacoalcos se posiciona como el enlace marítimo-terrestre de estándar mundial del clúster petroquímico del sur de Veracruz y del Corredor Interoceánico del Istmo de Tehuantepec (CIIT). Su régimen de Recinto Fiscal Autorizado y cesión vigente hasta 2034 (APICOA01-004/95) permite a importadores y exportadores almacenar y trasvasar químicos de alta pureza, solventes, corrosivos y oleoquímicos bajo protocolos internacionales ISGOTT, CDI-T e ISO 9001/14001.',
    portPositioningEn:
      'Vopak Coatzacoalcos serves as the world-class marine-to-land interface for Southern Veracruz petrochemicals and the CIIT corridor. Its Bonded Enclosure status and concession running through 2034 (APICOA01-004/95) enable high-purity chemical, corrosive and oleochemical handling under ISGOTT, CDI-T and ISO 9001/14001 governance.',
    maritimeChainSolutions: [
      {
        actor: 'Armadores y Fletadores Quimiqueros',
        actorEn: 'Chemical Tanker Owners & Charterers',
        solution:
          'Atención ágil a buques quimiqueros tipo Parcel Tankers frente al Muelle No. 5 con puente elevado de tuberías dedicadas que elimina riesgos de contaminación cruzada y agiliza conexiones multi-grado.',
        solutionEn:
          'Rapid turnaround for chemical Parcel Tankers at Berth No. 5 via dedicated elevated pipe-rack headers eliminating cross-contamination and accelerating multi-grade hookups.',
      },
      {
        actor: 'Industria Química, Petroquímica y Alimentaria',
        actorEn: 'Chemical, Petrochemical & Food Industries',
        solution:
          'Almacenamiento diferenciado en acero inoxidable, acero recubierto (coated) y acero al carbón, con servicios de calentamiento controlado, control de temperatura y colchón de nitrógeno (Nitrogen Blanketing).',
        solutionEn:
          'Segregated storage in stainless steel, coated and mild steel tanks with controlled heating, temperature management and nitrogen blanketing.',
      },
      {
        actor: 'Comercializadores y Distribuidores Terrestres',
        actorEn: 'Land Traders & Distributors',
        solution:
          'Estaciones modernas de carga y descarga de autotanques (pipas) dentro de recinto fiscal con trazabilidad de báscula certificada hacia mercados del Golfo, Istmo y Centro del país.',
        solutionEn:
          'Modern bonded tank-truck loading/unloading bays with certified weighbridge traceability distributing across the Gulf, Isthmus and Central Mexico.',
      },
      {
        actor: 'Agencias Navieras (ISS Marine Services)',
        actorEn: 'Shipping Agencies (ISS Marine Services)',
        solution:
          'Integración operativa con Comité de Operaciones ASIPONA, cumplimiento estricto de ISGOTT / SSSCL, CDI-T, código PBIP e ISO 14001 para ventanas de atraque predecibles y cero incidentes.',
        solutionEn:
          'Seamless alignment with ASIPONA Operations Committee, strict ISGOTT/SSSCL, CDI-T, ISPS and ISO 14001 protocols delivering predictable berthing windows and zero incidents.',
      },
    ],
    capacityAndSpecializations: [
      {
        component: 'Capacidad de Almacenamiento',
        componentEn: 'Storage Capacity',
        specification: '25,900 m³ (cbm) totales en tanques verticales de 500 a 4,200 m³',
        specificationEn: '25,900 m³ (cbm) total across vertical tanks from 500 to 4,200 m³',
        advantage:
          'Flexibilidad para lotes parciales (parcels) de químicos de alto valor y consolidación de embarques.',
        advantageEn:
          'Flexible sizing for high-value chemical parcels and export batch consolidation.',
      },
      {
        component: 'Metalurgia Especializada',
        componentEn: 'Specialized Tank Metallurgy',
        specification: 'Acero Inoxidable (Stainless), Acero Recubierto (Coated) y Acero al Carbón (Mild Steel)',
        specificationEn: 'Stainless Steel, Coated Carbon Steel & Mild Steel',
        advantage:
          'Compatibilidad química total para solventes inflamables, monómeros inhibidos, sosa cáustica y aceites grado alimenticio.',
        advantageEn:
          'Full chemical compatibility across flammable solvents, inhibited monomers, caustic soda and food-grade oils.',
      },
      {
        component: 'Servicios de Valor Agregado',
        componentEn: 'Value-Added Services',
        specification: 'Calentamiento (Heating), Control de Temperatura, Sistemas Dedicados y Nitrogen Blanketing',
        specificationEn: 'Controlled Heating, Temperature Control, Dedicated Systems & Nitrogen Blanketing',
        advantage:
          'Preserva pureza, evita polimerización/cristalización y suprime atmósferas explosivas en tanques y líneas.',
        advantageEn:
          'Preserves purity, prevents polymerization/crystallization and eliminates explosive vapor spaces.',
      },
      {
        component: 'Gestión, Calidad y Recinto',
        componentEn: 'Certifications & Customs',
        specification: 'Certificaciones ISO 9001 e ISO 14001 · Recinto Fiscal Autorizado (Área 4PaE)',
        specificationEn: 'ISO 9001 & ISO 14001 Certified · Authorized Bonded Enclosure (Area 4PaE)',
        advantage:
          'Estándar corporativo Royal Vopak con auditorías CDI-T y custodia fiscal directa en muelle.',
        advantageEn:
          'Global Royal Vopak safety standard with CDI-T readiness and bonded fiscal custody.',
      },
    ],
    ownInfrastructure:
      'Cesión parcial de derechos APICOA01-004/95 (Área 4PaE, frente al Muelle No. 5): parque de tanques verticales de 25,900 m³ (500 a 4,200 m³ en acero inoxidable, recubierto y carbón), puente elevado de tuberías dedicadas hacia Muelle No. 5, casa de bombas centrífugas y de desplazamiento positivo, sistemas de calentamiento (vapor/aceite térmico) e inertización con nitrógeno (N₂), islas de carga/descarga de autotanques con báscula certificada, diques de contención secundaria, red contra incendio con espuma AR-AFFF y laboratorio de control de calidad.',
    ownInfrastructureEn:
      'Concession Area 4PaE opposite Berth No. 5 (APICOA01-004/95): 25,900 m³ vertical tank farm (500–4,200 m³ stainless, coated & mild steel), dedicated overhead pipe bridge to Berth 5, centrifugal & PD pump house, heating & N₂ blanketing skids, tank-truck loading racks with certified weighbridge, secondary containment bunds, AR-AFFF fire foam network and QC lab.',
    sharedInfrastructure:
      'Muelle público No. 5 (y enlaces operativos en zona líquida de ASIPONA Coatzacoalcos), canal de acceso del río Coatzacoalcos, dársena de ciaboga, defensas y bitas de atraque administradas por ASIPONA Coatzacoalcos, así como accesos viales federales y aduana marítima ANAM.',
    sharedInfrastructureEn:
      'Public Berth No. 5 (and liquid quay apron), Coatzacoalcos river access channel, turning basin, fenders and bollards managed by ASIPONA Coatzacoalcos, plus federal gate accesses and ANAM maritime customs.',
    cargoFlowPhases: [
      {
        phase: 'Fase 1: Atraque y Seguridad Pre-Transferencia',
        phaseEn: 'Phase 1: Berthing & Pre-Transfer Safety',
        description:
          'Atraque del quimiquero en Muelle No. 5, junta de seguridad buque-tierra, firma del ISGOTT Ship/Shore Safety Checklist (SSSCL), verificación de puesta a tierra, prueba de paro ESD y toma de muestra de pie de tanque (First Foot Sample).',
        descriptionEn:
          'Chemical tanker berthing at Berth 5, ship-shore safety meeting, ISGOTT SSSCL sign-off, earthing check, ESD test and First Foot Sample approval.',
        control: 'ISGOTT / SSSCL · First Foot Sample · Inspector Independiente',
        controlEn: 'ISGOTT / SSSCL · First Foot Sample · Independent Surveyor',
      },
      {
        phase: 'Fase 2: Conexión y Prueba de Hermeticidad',
        phaseEn: 'Phase 2: Hookup & Leak-Tightness Test',
        description:
          'Conexión de mangueras compuestas/inoxidables certificadas EN 13765 / IBC en bridas ANSI 150# (4", 6" y 8") con bridas aislantes, verificación de empaques compatibles y purga con nitrógeno seco (N₂) cuando el producto lo exige.',
        descriptionEn:
          'Hookup of EN 13765 / IBC certified hoses to 4"/6"/8" ANSI 150# flanges with insulating flanges, gasket compatibility check and dry N₂ purging.',
        control: 'Prueba de presión / hermeticidad · Purga N₂ · Punto de rocío',
        controlEn: 'Pressure/leak test · N₂ purge · Dew-point verification',
      },
      {
        phase: 'Fase 3: Bombeo Controlado (Importación / Exportación)',
        phaseEn: 'Phase 3: Controlled Pumping (Import / Export)',
        description:
          'En importación: arranque lento (≤1 m/s por electricidad estática) usando bombas sumergidas (deepwell pumps) del buque hasta confirmar calidad y presión. En exportación: bombeo desde casa de bombas Vopak (centrífugas / desplazamiento positivo) hacia tanques del buque.',
        descriptionEn:
          'Import: controlled ≤1 m/s start using vessel deepwell pumps until first-foot approval. Export: shore pumping via Vopak centrifugal/PD pumps to vessel tanks.',
        control: 'Monitoreo continuo de presión, temperatura, nivel y enlace ESD',
        controlEn: 'Continuous pressure, temperature, tank level & ESD monitoring',
      },
      {
        phase: 'Fase 4: Cierre de Línea, Medición y Despacho Terrestre',
        phaseEn: 'Phase 4: Line Clearing, Gauging & Land Dispatch',
        description:
          'Barrido de línea (line clearing / pigging con N₂ o aire seco según HDS), medición oficial en tanques de tierra (Shore Tank Gauging) y Ullage del buque, liberación fiscal ANAM y despacho en autotanques (pipas) mediante báscula certificada.',
        descriptionEn:
          'Line clearing/pigging (N₂ or dry air per SDS), official Shore Tank Gauging & vessel Ullage reconciliation, ANAM customs release and weighed tank-truck dispatch.',
        control: 'Shore Tank Gauging · Ullage · Pedimento ANAM · Báscula',
        controlEn: 'Shore Tank Gauging · Ullage · ANAM Release · Weighbridge',
      },
    ],
    transferMethods: [
      {
        title: 'Descarga desde Buque Quimiquero (Importación)',
        titleEn: 'Chemical Tanker Discharge (Import)',
        detail:
          'El buque impulsa el producto mediante sus bombas sumergidas (deepwell pumps) a través de mangueras certificadas EN 13765 conectadas al puente elevado de líneas dedicadas de Vopak frente al Muelle 5, manteniendo circuito cerrado y control de velocidad inicial ≤1 m/s.',
        detailEn:
          'Vessel deepwell pumps transfer cargo via EN 13765 certified hoses into Vopak’s dedicated elevated Berth 5 pipe rack under closed-loop operation and ≤1 m/s initial velocity limit.',
      },
      {
        title: 'Carga hacia Buque Quimiquero (Exportación) y Despacho Terrestre',
        titleEn: 'Export Vessel Loading & Road Tanker Dispatch',
        detail:
          'Desde el parque de tanques (25,900 m³) mediante casa de bombas centrífugas y de desplazamiento positivo hacia Muelle 5 para embarques de exportación, o hacia islas de carga de autotanques con control gravimétrico y recinto fiscal.',
        detailEn:
          'Shore centrifugal and PD pumps load export parcels to Berth 5 or feed bonded road tanker loading bays with certified weighbridge control.',
      },
    ],
    equipmentTable: [
      {
        system: 'Puente Elevado de Tuberías (Muelle 5)',
        systemEn: 'Overhead Pipe Bridge (Berth 5)',
        specs: 'Líneas dedicadas acero inoxidable y carbón; bridas ANSI 150# de 4", 6" y 8" con bridas aislantes; mangueras EN 13765 / IBC',
        specsEn: 'Dedicated stainless & carbon-steel lines; 4"/6"/8" ANSI 150# insulating flanges; EN 13765 / IBC hoses',
        functionDesc: 'Trasiego buque-tanque segregado por producto sin contaminación cruzada.',
        functionDescEn: 'Product-segregated ship-to-tank transfer preventing cross-contamination.',
        ownership: 'Vopak México (sobre muelle público ASIPONA)',
        ownershipEn: 'Vopak México (over ASIPONA public quay)',
      },
      {
        system: 'Parque de Tanques Verticales',
        systemEn: 'Vertical Tank Farm',
        specs: 'Capacidad total 25,900 m³ (tanques de 500 a 4,200 m³) en acero inoxidable, recubierto y acero al carbón',
        specsEn: '25,900 m³ total (500–4,200 m³ tanks) in stainless, coated & mild steel',
        functionDesc: 'Almacenamiento fiscal segregado de químicos, petroquímicos, corrosivos y aceites vegetales.',
        functionDescEn: 'Bonded segregated storage for chemicals, corrosives and vegetable oils.',
        ownership: 'Vopak México (Área 4PaE)',
        ownershipEn: 'Vopak México (Area 4PaE)',
      },
      {
        system: 'Calentamiento e Inertización (N₂)',
        systemEn: 'Heating & Nitrogen Blanketing',
        specs: 'Serpentines de calentamiento controlado, sensores de temperatura y red de colchón/purga de Nitrógeno seco',
        specsEn: 'Controlled heating coils, temperature telemetry & dry Nitrogen blanketing/purge grid',
        functionDesc: 'Previene cristalización de sosa/oleoquímicos y elimina oxígeno en solventes inflamables y monómeros.',
        functionDescEn: 'Prevents caustic/oil crystallization and removes oxygen on flammable solvents/monomers.',
        ownership: 'Vopak México',
        ownershipEn: 'Vopak México',
      },
      {
        system: 'Islas de Autotanques y Báscula',
        systemEn: 'Tank-Truck Bays & Weighbridge',
        specs: 'Bahías de carga/descarga de pipas con brazos articulados, tierra física y báscula camionera calibrada',
        specsEn: 'Road tanker loading/unloading bays with loading arms, grounding interlock & certified weighbridge',
        functionDesc: 'Distribución y recepción terrestre dentro de Recinto Fiscal Autorizado.',
        functionDescEn: 'Bonded inland road tanker loading and reception.',
        ownership: 'Vopak México',
        ownershipEn: 'Vopak México',
      },
      {
        system: 'Seguridad Química, ESD y Contraincendio',
        systemEn: 'Chemical Safety, ESD & Fire Protection',
        specs: 'Paro de emergencia (ESD), diques de contención secundaria, red contra incendio con espuma resistente al alcohol (AR-AFFF)',
        specsEn: 'ESD interlock, secondary containment bunds & Alcohol-Resistant AFFF (AR-AFFF) foam fire system',
        functionDesc: 'Protección integral frente a incendios de solventes polares, derrames corrosivos y emergencias químicas.',
        functionDescEn: 'Full fire/spill protection for polar solvents, corrosives and chemical incidents.',
        ownership: 'Vopak México / CUMAR',
        ownershipEn: 'Vopak México / CUMAR',
      },
    ],
    productFichas: [
      {
        name: '3.1 Metanol a Granel (CH₃OH · UN 1230 · CAS 67-56-1)',
        nameEn: '3.1 Bulk Methanol (CH₃OH · UN 1230 · CAS 67-56-1)',
        identityAndDescription:
          'Alcohol metílico líquido incoloro de alta pureza (≥99.85%, grado químico). Densidad: 0.792 g/cm³ @ 20 °C; punto de ebullición: 64.7 °C; punto de inflamación: 11 °C (copa cerrada); viscosidad: ~0.59 cP. Clasificación SGA (HDS PEMEX/PMV): Líquido inflamable Cat. 2 (llama azul casi invisible a plena luz del día), Toxicidad Aguda Cat. 3 (ingestión/inhalación/dérmica) y Toxicidad Específica en Órganos Diana (STOT Cat. 1: nervio óptico y sistema nervioso central).',
        identityAndDescriptionEn:
          'Colorless high-purity methyl alcohol (≥99.85%). Density 0.792 g/cm³ @ 20 °C; boiling point 64.7 °C; flash point 11 °C (closed cup); viscosity ~0.59 cP. GHS (PEMEX/PMV SDS): Flammable Liquid Cat. 2 (nearly invisible blue flame), Acute Toxicity Cat. 3, STOT Cat. 1 (optic nerve & CNS).',
        maritimeAndLandHandling:
          'Transferencia en circuito 100% cerrado bajo colchón de nitrógeno (Nitrogen Blanketing), equipo eléctrico a prueba de explosión (Ex), puesta a tierra certificada, arranque inicial ≤1 m/s y mangueras EN 13765 / bridas ANSI 150#. Despacho terrestre exclusivo en autotanques dedicados y purgados.',
        maritimeAndLandHandlingEn:
          '100% closed-loop transfer with nitrogen blanketing, Ex-rated electrical gear, certified earthing, ≤1 m/s startup velocity and EN 13765 hoses / ANSI 150# flanges. Dedicated purged tank trucks only.',
        qualityRestrictionsAndRisks:
          'Control estricto de humedad/agua, permanganato y acidez en First Foot Sample. Riesgo severo de incendio con llama invisible (exige espuma resistente al alcohol AR-AFFF) y toxicidad sistémica por vapores o contacto cutáneo.',
        qualityRestrictionsAndRisksEn:
          'Strict moisture, permanganate time & acidity checks on First Foot Sample. High invisible-flame fire hazard (requires AR-AFFF alcohol-resistant foam) and severe vapor/dermal toxicity.',
        regulatoryBacking:
          'Código IBC (Buque Quimiquero Tipo 3), MARPOL Anexo II Categoría Y, Código IMDG (UN 1230 Clase 3 / 6.1), HDS PEMEX/PMV, ISGOTT y NOM-018-STPS.',
        regulatoryBackingEn:
          'IBC Code (Ship Type 3), MARPOL Annex II Cat. Y, IMDG Code (UN 1230 Class 3 / 6.1), PEMEX/PMV SDS, ISGOTT & NOM-018-STPS.',
      },
      {
        name: '3.2 Estireno Monómero Inhibido (C₈H₈ · UN 2055 · CAS 100-42-5)',
        nameEn: '3.2 Inhibited Styrene Monomer (C₈H₈ · UN 2055 · CAS 100-42-5)',
        identityAndDescription:
          'Hidrocarburo aromático vinílico líquido incoloro a amarillento con inhibidor TBC (4-terc-butilcatecol) de 10 a 15 ppm. Densidad: 0.906 g/cm³ @ 20 °C; punto de ebullición: 145 °C; punto de inflamación: 31 °C; viscosidad: ~0.76 cP. Acumulador estático y reactivo exotérmico si pierde inhibidor o se sobrecalienta.',
        identityAndDescriptionEn:
          'Colorless-to-pale aromatic vinyl monomer stabilized with 10–15 ppm TBC inhibitor. Density 0.906 g/cm³ @ 20 °C; boiling point 145 °C; flash point 31 °C; viscosity ~0.76 cP. Static accumulator with exothermic polymerization risk.',
        maritimeAndLandHandling:
          'Almacenamiento y bombeo en líneas dedicadas de acero al carbón o inoxidable libres de cobre y sus aleaciones. Mantener temperatura por debajo de 25–30 °C, monitoreo diario de oxígeno disuelto y nivel de inhibidor TBC. Prohibido el uso de cobre, latón o bronce en válvulas, empaques o instrumentación.',
        maritimeAndLandHandlingEn:
          'Dedicated copper-free carbon/stainless steel lines and tanks. Maintain temperature <25–30 °C with routine dissolved oxygen and TBC inhibitor monitoring. Copper, brass and bronze strictly prohibited.',
        qualityRestrictionsAndRisks:
          'Riesgo crítico de polimerización exotérmica violenta (runaway) con sobrepresión de tanques si disminuye el TBC (<10 ppm) o sube la temperatura. Requiere Certificado de Inhibidor vigente antes de autorizar descarga/carga.',
        qualityRestrictionsAndRisksEn:
          'Critical exothermic runaway polymerization hazard if TBC drops (<10 ppm) or temperature rises. Valid Inhibitor Certificate mandatory prior to transfer.',
        regulatoryBacking:
          'Código IBC (Buque Tipo 3 con certificado de inhibidor obligatorio), MARPOL Anexo II Categoría Y, Código IMDG (UN 2055 Clase 3), HDS PEMEX/PMV.',
        regulatoryBackingEn:
          'IBC Code (Ship Type 3, mandatory Inhibitor Certificate), MARPOL Annex II Cat. Y, IMDG UN 2055 Class 3, PEMEX/PMV SDS.',
      },
      {
        name: '3.3 Sosa Cáustica Líquida al 50% (NaOH · UN 1824 · CAS 1310-73-2)',
        nameEn: '3.3 Caustic Soda Solution 50% (NaOH · UN 1824 · CAS 1310-73-2)',
        identityAndDescription:
          'Solución acuosa de hidróxido de sodio al 50% (grado membrana o diafragma). Densidad: 1.52–1.53 g/cm³ @ 20 °C; temperatura de congelación/cristalización: 12–14 °C; pH ~14. Clasificación SGA: Corrosivo cutáneo y ocular Categoría 1A (quemaduras químicas severas inmediatas).',
        identityAndDescriptionEn:
          '50% aqueous sodium hydroxide (membrane/diaphragm grade). Density 1.52–1.53 g/cm³ @ 20 °C; crystallization/freezing point 12–14 °C; pH ~14. GHS Skin/Eye Corrosion Cat. 1A.',
        maritimeAndLandHandling:
          'Tanques recubiertos o acero inoxidable/níquel con calentamiento controlado (heating 25–40 °C) para evitar cristalización en ductos y válvulas (nunca sobrecalentar por encima de 55 °C para evitar corrosión bajo tensión). Prohibido contacto con aluminio, zinc o estaño (generan gas hidrógeno H₂ altamente inflamable) y ácidos fuertes.',
        maritimeAndLandHandlingEn:
          'Coated or stainless/nickel-alloy tanks with controlled heating (25–40 °C) to prevent crystallization without inducing stress corrosion. Prohibit aluminum, zinc or tin contact (generates explosive H₂ gas) and strong acids.',
        qualityRestrictionsAndRisks:
          'Control de concentración NaOH, cloruros, hierro (Fe) y carbonatos. Exige traje químico completo, careta facial, guantes de neopreno/butilo y regaderas/lavaojos operativos al 100% en manifold antes de conectar.',
        qualityRestrictionsAndRisksEn:
          'Control NaOH assay, chlorides, iron (Fe) and carbonates. Full chemical suit, face shield, butyl/neoprene gloves and operational safety showers/eyewash required at manifold.',
        regulatoryBacking:
          'Código IBC (Buque Tipo 3), MARPOL Anexo II Categoría Y, Código IMDG (UN 1824 Clase 8 Corrosivo), HDS PEMEX/PMV.',
        regulatoryBackingEn:
          'IBC Code (Ship Type 3), MARPOL Annex II Cat. Y, IMDG UN 1824 Class 8 Corrosive, PEMEX/PMV SDS.',
      },
      {
        name: '3.4 Aceites Vegetales y Oleoquímicos (Palma, Soya, Canola, Sebo, Glicerina)',
        nameEn: '3.4 Vegetable Oils & Oleochemicals (Palm, Soy, Canola, Tallow, Glycerin)',
        identityAndDescription:
          'Aceites vegetales crudos y refinados (palma, soya, canola, sebo industrial), ácidos grasos, alcoholes grasos y glicerina. Densidad típica: 0.88–0.93 g/cm³ (glicerina ~1.26 g/cm³). Regulados bajo contratos FOSFA y NIOP.',
        identityAndDescriptionEn:
          'Crude & refined vegetable oils (palm, soybean, canola, tallow), fatty acids, fatty alcohols and glycerin. Typical density 0.88–0.93 g/cm³ (glycerin ~1.26 g/cm³). Governed by FOSFA/NIOP rules.',
        maritimeAndLandHandling:
          'Calentamiento controlado entre 35 y 55 °C (según punto de fusión y perfil de calentamiento del fletador) para asegurar bombeabilidad sin degradar color ni ácidos grasos libres. Mangueras y líneas dedicadas grado alimenticio / oleoquímico.',
        maritimeAndLandHandlingEn:
          'Controlled heating at 35–55 °C per charterer heating instructions to maintain pumpability without scorching color or raising FFA. Dedicated food/oleochemical hoses and headers.',
        qualityRestrictionsAndRisks:
          'Verificación obligatoria de últimas 3 cargas previas (FOSFA / NIOP Banned & Acceptable Previous Cargo Lists), control de FFA (ácidos grasos libres), humedad, índice de peróxidos y color Lovibond. Productos flotantes persistentes requieren prelavado obligatorio MARPOL.',
        qualityRestrictionsAndRisksEn:
          'Mandatory 3-previous-cargoes audit (FOSFA/NIOP lists), FFA, moisture, peroxide value and color controls. Persistent floaters require mandatory MARPOL prewash.',
        regulatoryBacking:
          'MARPOL Anexo II Categoría Y (flotantes persistentes con prelavado), Normas FOSFA / NIOP, SENASICA y COFEPRIS (grado alimenticio).',
        regulatoryBackingEn:
          'MARPOL Annex II Cat. Y (persistent floaters prewash), FOSFA/NIOP rules, SENASICA & COFEPRIS.',
      },
    ],
    nauticalParameters:
      'Operación principal en Muelle No. 5 de ASIPONA Coatzacoalcos (250 m de longitud de muelle, eslora máx. de diseño 200 m, manga 32.3 m, calado de diseño estructural 32 ft / 9.75 m y canal de acceso principal 37 ft / 11.28 m). Los calados oficiales autorizados se confirman mensualmente por Capitanía de Puerto y Comité de Operaciones ASIPONA considerando el azolve estacional del río Coatzacoalcos.',
    nauticalParametersEn:
      'Primary marine interface at ASIPONA Coatzacoalcos Berth No. 5 (250 m quay length, 200 m max LOA, 32.3 m beam, 32 ft / 9.75 m structural berth draft and 37 ft / 11.28 m river access channel). Official allowable drafts are reconfirmed monthly by the Harbor Master and ASIPONA Operations Committee.',
    nauticalHighlights: [
      'Atraque prioritario para buques quimiqueros (Parcel Tankers) frente a Área 4PaE (Muelle No. 5).',
      'Velocidad máxima de navegación en río Coatzacoalcos: 5.0 nudos; preferencia absoluta al buque saliente.',
      'Revisión obligatoria de certificados IBC, COI, SIRE / CDI y vigencia de pruebas hidrostáticas de mangueras antes de autorizar atraque.',
    ],
    nauticalHighlightsEn: [
      'Dedicated chemical Parcel Tanker berthing opposite Area 4PaE (Berth No. 5).',
      'Max river speed 5.0 knots; strict outbound right-of-way.',
      'Mandatory IBC, COI, SIRE/CDI and hose hydrostatic test verification prior to berthing.',
    ],
    ratesIntro:
      'Rendimientos operativos de referencia en transferencia buque-tanque a través del puente elevado de tuberías de Vopak en Muelle No. 5 (sujetos a contrapresión, viscosidad, arranque antiestático ≤1 m/s y número de líneas simultáneas):',
    ratesIntroEn:
      'Reference ship-shore transfer rates through Vopak’s dedicated Berth 5 pipe rack (subject to backpressure, viscosity, ≤1 m/s static start and concurrent lines):',
    operationalRates: [
      {
        product: 'Químicos Ligeros (Metanol, Estireno, Solventes)',
        productEn: 'Light Chemicals (Methanol, Styrene, Solvents)',
        densityOrStowage: '0.79 – 0.91 g/cm³',
        rateRange: '150 – 350 TM/hr',
        dailyReference: '3,600 – 8,000 TM/día',
        dailyReferenceEn: '3,600 – 8,000 MT/day',
        determinants: 'Arranque inicial ≤1 m/s (control estático), presión de manifold, tamaño de línea (4"/6"/8") y pruebas First Foot.',
        determinantsEn: '≤1 m/s static-control startup, manifold backpressure, line diameter (4"/6"/8") & First Foot clearance.',
      },
      {
        product: 'Álcalis y Corrosivos (Sosa Cáustica 50%)',
        productEn: 'Alkalis & Corrosives (Caustic Soda 50%)',
        densityOrStowage: '1.52 – 1.53 g/cm³',
        rateRange: '200 – 450 TM/hr',
        dailyReference: '4,800 – 10,000 TM/día',
        dailyReferenceEn: '4,800 – 10,000 MT/day',
        determinants: 'Alta densidad específica, temperatura controlada (25–40 °C) para evitar viscosidad excesiva o cristalización.',
        determinantsEn: 'High specific gravity and controlled heating (25–40 °C) preventing viscosity spikes or crystallization.',
      },
      {
        product: 'Aceites Vegetales y Oleoquímicos',
        productEn: 'Vegetable Oils & Oleochemicals',
        densityOrStowage: '0.88 – 1.26 g/cm³',
        rateRange: '150 – 300 TM/hr',
        dailyReference: '3,600 – 7,000 TM/día',
        dailyReferenceEn: '3,600 – 7,000 MT/day',
        determinants: 'Temperatura de calentamiento (35–55 °C), viscosidad, barrido de tanques (squeegeeing) y prelavado MARPOL.',
        determinantsEn: 'Heating profile (35–55 °C), viscosity, tank squeegeeing and MARPOL prewash.',
      },
    ],
    turnaroundOptimizationFactors: [
      'Pre-aprobación documental 48–72 horas antes del arribo (MSDS/HDS, Certificado de Inhibidor en estireno, listas FOSFA/NIOP de cargas previas y plan de bombeo).',
      'Agilización del muestreo First Foot Sample mediante laboratorio en sitio e inspector independiente coordinado desde el atraque.',
      'Planeación de conexiones multi-línea en quimiqueros multi-grado y disponibilidad oportuna de nitrógeno para purga y barrido final.',
      'Coordinación temprana con Comité de Operaciones ASIPONA y Capitanía de Puerto para ventanas fuera de cierres por eventos de Norte.',
    ],
    turnaroundOptimizationFactorsEn: [
      '48–72h pre-arrival submission of SDS, styrene Inhibitor Certificate, FOSFA/NIOP 3-previous-cargoes and pumping plan.',
      'Fast-track First Foot Sample release via on-site lab and pre-positioned independent surveyor.',
      'Multi-line hookup planning for multi-parcel chemical tankers and pre-staged nitrogen for line clearing.',
      'Proactive ASIPONA Operations Committee coordination ahead of seasonal Norte cold fronts.',
    ],
    schedules: [
      {
        concept: 'Operación Marítima (Buque-Tierra)',
        conceptEn: 'Marine Operations (Ship-Shore)',
        regime: '24 horas / 365 días en 3 turnos continuos: 00:00–08:00, 08:00–16:00 y 16:00–24:00 hrs (SHINC).',
        regimeEn: '24/365 across 3 continuous shifts: 00:00–08:00, 08:00–16:00 & 16:00–24:00 hrs (SHINC).',
      },
      {
        concept: 'Turnos Nocturnos, Fines de Semana y Festivos',
        conceptEn: 'Night, Weekend & Holiday Shifts',
        regime: 'Operación marítima continua sin interrupción; recargos de maniobras o inspección externa sujetos a tarifa contratada.',
        regimeEn: 'Continuous marine transfer; overtime surcharges for surveyors or special services per contract.',
      },
      {
        concept: 'Horario Administrativo y Comercial',
        conceptEn: 'Administrative & Commercial Hours',
        regime: 'Lunes a viernes de 08:30 a 17:30 hrs (guardia operativa 24/7 para buques en muelle).',
        regimeEn: 'Monday–Friday 08:30–17:30 hrs (24/7 operational duty desk for berthed vessels).',
      },
      {
        concept: 'Despacho y Recepción Terrestre (Autotanques)',
        conceptEn: 'Road Tanker Dispatch & Reception',
        regime: 'Ventanas programadas en Recinto Fiscal Autorizado sujetas a horario aduanal ANAM y citas de báscula.',
        regimeEn: 'Scheduled bonded enclosure slots aligned with ANAM customs hours and weighbridge appointments.',
      },
      {
        concept: 'Programación y Comité de Operaciones',
        conceptEn: 'Berth Scheduling & Operations Committee',
        regime: 'Asignación de ventana de atraque en Muelle 5 vía Comité de Operaciones ASIPONA (avisos VUMCE 48 h previas).',
        regimeEn: 'Berth 5 window allocation through ASIPONA Operations Committee (48h VUMCE notice).',
      },
    ],
    pbipAndSecurity: {
      pbipLevel: 'Código PBIP / ISPS Nivel 1 activo (UN/LOCODE: MXCOA · Recinto Fiscal Autorizado ASIPONA Coatzacoalcos).',
      pbipLevelEn: 'ISPS / PBIP Security Level 1 active (UN/LOCODE: MXCOA · ASIPONA Coatzacoalcos Bonded Enclosure).',
      accessAndInduction:
        'Alta previa en Plataforma de Identificación y Seguridad (PIS) de ASIPONA, Gafete Único ANAM, vigencia IMSS/SUA, credencial vigente e inducción obligatoria "Vopak Fundamentals on Safety" para todo personal y tripulación que transite por el área.',
      accessAndInductionEn:
        'Prior registration in ASIPONA PIS platform, ANAM Unified Badge, active IMSS coverage and mandatory "Vopak Fundamentals on Safety" induction for all personnel.',
      ppeAndControls:
        'Ropa retardante al fuego (FR) y antiestática obligatoria, casco con barbiquejo, lentes de seguridad, botas dieléctricas con casquillo y respirador con cartuchos para vapores orgánicos / traje químico en conexión de sosa cáustica. Prohibidos celulares no intrínsecamente seguros y fuentes de ignición.',
      ppeAndControlsEn:
        'Mandatory flame-retardant (FR) anti-static clothing, hard hat with chinstrap, safety glasses, steel-toe dielectric boots, organic vapor respirator / chemical suit for caustic hookups. Non-Ex phones and ignition sources banned.',
      weatherRestrictions:
        'Suspensión inmediata de transferencias químicas ante tormenta eléctrica en cercanía, vientos fuertes o cierre de puerto por eventos de Norte (Capitanía de Puerto) que afecten estabilidad de amarras y mangueras.',
      weatherRestrictionsEn:
        'Immediate transfer suspension during lightning storms, high gusts or Harbor Master Norte closures affecting mooring and hose integrity.',
      emergencyProcedures:
        'Activación inmediata de paro de emergencia buque-tierra (ESD), red fija contra incendio con espuma AR-AFFF, diques de contención secundaria y activación del plan HAZMAT coordinado con CUMAR y Unidad de Protección Civil ASIPONA.',
      emergencyProceduresEn:
        'Immediate Ship-Shore ESD trip, fixed AR-AFFF foam fire network, secondary containment bunds and HAZMAT response coordinated with CUMAR and ASIPONA Emergency Command.',
    },
    tariffIntro:
      'Estructura de referencia para estimación de PDA en escala química en Vopak México (ASIPONA Coatzacoalcos, ejercicio 2026, importes públicos ASIPONA más IVA):',
    tariffIntroEn:
      'Reference PDA tariff structure for chemical tanker calls at Vopak México (ASIPONA Coatzacoalcos, 2026 schedule, public ASIPONA dues plus VAT):',
    portTariffs: [
      ...ASIPONA_COA_COMMON_TARIFFS_2026,
      {
        concept: 'Muellaje Fluidos (Químicos / Aceites)',
        conceptEn: 'Wharfage — Fluids (Chemicals / Oils)',
        rate: '$11.37 MXN / TM',
        unitAndPayment: 'Por tonelada métrica operada por muelle público. Pago a 3 días hábiles.',
        unitAndPaymentEn: 'Per metric ton handled across public quay. Payment due within 3 business days.',
      },
      {
        concept: 'Almacenaje, Bombeo, Calentamiento y N₂ (Vopak)',
        conceptEn: 'Storage, Pumping, Heating & N₂ (Vopak)',
        rate: 'Cotización Directa',
        unitAndPayment: 'Tarifa contractual privada con Vopak México (+52 921 212 4292 | ricardo.sandoval@vopak.com).',
        unitAndPaymentEn: 'Private commercial contract directly with Vopak México (+52 921 212 4292 | ricardo.sandoval@vopak.com).',
      },
    ],
    quotationChecklist: [
      {
        title: '1. Ficha del Buque y Cumplimiento Quimiquero',
        titleEn: '1. Vessel Particulars & Chemical Compliance',
        detail: 'Confirmar Q88, Certificado IBC (Tipo 2/3), SIRE/CDI vigente, eslora (≤200 m), calado de arribo (≤32 ft en Muelle 5) y configuración de manifold (bridas ANSI 150# 4"/6"/8").',
        detailEn: 'Confirm Q88, IBC Certificate (Type 2/3), valid SIRE/CDI, LOA (≤200 m), arrival draft (≤32 ft at Berth 5) and manifold layout (4"/6"/8" ANSI 150#).',
      },
      {
        title: '2. Especificación del Producto y Seguridad Química',
        titleEn: '2. Cargo Specification & Chemical Safety',
        detail: 'Enviar HDS/MSDS actualizada, Certificado de Inhibidor (en monómeros como estireno), requerimientos de temperatura/calentamiento, colchón de N₂ y listas de cargas previas FOSFA/NIOP.',
        detailEn: 'Submit updated SDS, Inhibitor Certificate (monomers like styrene), heating/N₂ blanketing requirements and FOSFA/NIOP previous cargo lists.',
      },
      {
        title: '3. Plan de Bombeo, Muestreo y Prelavado',
        titleEn: '3. Pumping Plan, Sampling & Prewash',
        detail: 'Definir secuencia de lotes (parcels), inspector independiente para First Foot Sample / Shore Tank Gauging y confirmar si aplica prelavado obligatorio MARPOL Anexo II.',
        detailEn: 'Confirm parcel sequence, independent surveyor for First Foot / Shore Tank Gauging and any mandatory MARPOL Annex II prewash.',
      },
      {
        title: '4. Alcance Comercial y Pagador de Cargos',
        titleEn: '4. Commercial Scope & Payer Split',
        detail: 'Clarificar responsabilidad de pago en PDA (armador vs fletador/consignatario) para derechos ASIPONA (Puerto, Atraque, Muellaje $11.37 MXN/TM), practicaje, remolcadores y servicios Vopak.',
        detailEn: 'Clarify PDA payer allocation (Owner vs Charterer/Receiver) across ASIPONA dues (Port, Dockage, Wharfage $11.37 MXN/MT), pilotage, towage and Vopak fees.',
      },
    ],
  },

  'conc-cemex': {
    documentBadge: 'Presentación Ejecutiva de Terminal · Verificada PDF',
    documentBadgeEn: 'Executive Terminal Presentation · Verified PDF',
    title: 'CEMEX México, S.A. de C.V. (ASIPONA Coatzacoalcos)',
    titleEn: 'CEMEX México, S.A. de C.V. (ASIPONA Coatzacoalcos)',
    subtitle: 'Terminal Especializada de Cemento a Granel, Clínker y Granel Mineral',
    subtitleEn: 'Specialized Bulk Cement, Clinker & Mineral Bulk Marine Terminal',
    verifiedFromPdf: true,
    metadata: [
      {
        label: 'Razón Social',
        labelEn: 'Legal Entity',
        value: 'CEMEX México, S.A. de C.V. (Grupo CEMEX, S.A.B. de C.V.)',
      },
      {
        label: 'Contrato Cesión',
        labelEn: 'Concession Contract',
        value: 'APICOA01-002/95 (Clave C002)',
      },
      {
        label: 'Figura Operativa',
        labelEn: 'Operating Role',
        value: 'Cesionario — Terminal Especializada de Cemento y Granel Mineral',
        valueEn: 'Concessionaire — Specialized Cement & Mineral Bulk Terminal',
      },
      {
        label: 'Vigencia Contrato',
        labelEn: 'Contract Term',
        value: '01 de septiembre de 1994 al 01 de septiembre de 2034',
        valueEn: 'September 1, 1994 to September 1, 2034',
      },
      {
        label: 'Recinto Portuario',
        labelEn: 'Port Enclosure',
        value: 'ASIPONA Coatzacoalcos, Veracruz, México (Área 2PaE)',
      },
      {
        label: 'Capacidad Dinámica',
        labelEn: 'Dynamic Capacity',
        value: '1,616,160 TM/año (PMDP ASIPONA 2025)',
        valueEn: '1,616,160 MT/year (ASIPONA PMDP 2025)',
      },
      {
        label: 'Segmento',
        labelEn: 'Cargo Segment',
        value: 'Granel Mineral (Cemento a granel, Clínker y adiciones)',
        valueEn: 'Mineral Bulk (Bulk Cement, Clinker & Cementitious Additions)',
      },
      {
        label: 'Vigencia Tarifaria',
        labelEn: 'Tariff Schedule',
        value: 'Ejercicio 2026 (Muellaje Granel Mineral vigente desde 27 mayo 2026)',
        valueEn: '2026 Schedule (Mineral Bulk Wharfage effective May 27, 2026)',
      },
    ],
    executiveSummary:
      'CEMEX México, S.A. de C.V. (Grupo CEMEX, S.A.B. de C.V.) opera una de las terminales cementeras marítimas de mayor capacidad del Golfo de México dentro del Área 2PaE de ASIPONA Coatzacoalcos (contrato APICOA01-002/95, vigente hasta el 01 de septiembre de 2034). Reconocida en la Modificación del PMDP ASIPONA 2025 con una capacidad dinámica de 1,616,160 TM/año, integra silos verticales herméticos, sistemas de bombeo neumático cerrado libres de polvo, recepción mecánica de clínker/adiciones y planta de envase con despacho a pipas presurizadas y tolvas ferroviarias.',
    executiveSummaryEn:
      'CEMEX México, S.A. de C.V. operates a premier Gulf Coast marine cement terminal in Area 2PaE of ASIPONA Coatzacoalcos under concession APICOA01-002/95 (valid through September 1, 2034). Rated at 1,616,160 MT/year dynamic capacity in ASIPONA’s 2025 PMDP modification, it combines hermetic vertical silos, zero-dust closed pneumatic piping, mechanical clinker handling and an integrated bagging, pressurized-tanker and rail-hopper dispatch plant.',
    portPositioning:
      'La terminal marítima Cemex en Coatzacoalcos actúa como centro estratégico de exportación, cabotaje e importación de cemento Portland, clínker y adiciones minerales para el Sureste mexicano, la Península de Yucatán, el Corredor Interoceánico (CIIT) y rutas internacionales del Golfo y Caribe. Su infraestructura de transferencia neumática cerrada y programas POA 2025–2026 garantizan operaciones de alto rendimiento y cumplimiento ambiental estricto.',
    portPositioningEn:
      'The Cemex Coatzacoalcos marine terminal anchors cement, clinker and mineral additive trade across Southeast Mexico, the Yucatán Peninsula, the CIIT corridor and Gulf/Caribbean routes, combining closed pneumatic transfer with POA 2025–2026 automation investments.',
    maritimeChainSolutions: [
      {
        actor: 'Armadores y Operadores de Buques Cementeros y Graneleros',
        actorEn: 'Cement Carrier & Bulk Carrier Owners',
        solution:
          'Atención especializada tanto a buques cementeros autodescargables neumáticos (250–500 TM/hr) como a graneleros geared Handysize/Supramax para clínker y adiciones minerales con almejas y tolvas antipolvo.',
        solutionEn:
          'Dedicated berthing for both pneumatic self-unloading cement carriers (250–500 MT/hr) and geared Handysize/Supramax bulkers handling clinker and mineral additions.',
      },
      {
        actor: 'Industria Constructora e Infraestructura del Sureste / CIIT',
        actorEn: 'Construction & CIIT Infrastructure Sector',
        solution:
          'Abasto continuo en múltiples presentaciones desde recinto portuario: granel en pipas presurizadas, tolvas ferroviarias, sacos y big bags mediante planta de envase integrada a los silos.',
        solutionEn:
          'Continuous supply directly from the port enclosure in pressurized bulk tankers, rail hoppers, bagged cement and big bags via the integrated packing plant.',
      },
      {
        actor: 'Operadores Terrestres y Ferroviarios',
        actorEn: 'Road & Rail Operators',
        solution:
          'Carga automatizada bajo silos con pesaje certificado y conexión directa a la red ferroviaria del recinto y carreteras federales del Golfo-Istmo.',
        solutionEn:
          'Automated under-silo loading with certified weighing and direct port rail spur and federal highway connectivity.',
      },
      {
        actor: 'Agencias Navieras (ISS Marine Services)',
        actorEn: 'Shipping Agencies (ISS Marine Services)',
        solution:
          'Coordinación predictiva de ventanas en Muelle 4 / posiciones asignadas ASIPONA, control de Draft Survey en clínker y cumplimiento puntual de estándares de seguridad CEMEX y PBIP.',
        solutionEn:
          'Predictable Berth 4 / ASIPONA quay window coordination, verified Draft Survey control on clinker and full CEMEX HSE & ISPS compliance.',
      },
    ],
    capacityAndSpecializations: [
      {
        component: 'Contrato y Superficie Cesionada',
        componentEn: 'Concession & Allocated Area',
        specification: 'Contrato APICOA01-002/95 (Clave C002) · Área 2PaE · Vigencia 1994–2034',
        specificationEn: 'Contract APICOA01-002/95 (Key C002) · Area 2PaE · Term 1994–2034',
        advantage: 'Estabilidad jurídica de largo plazo dentro del Recinto Fiscal ASIPONA Coatzacoalcos.',
        advantageEn: 'Long-term legal tenure inside ASIPONA Coatzacoalcos Bonded Enclosure.',
      },
      {
        component: 'Capacidad Dinámica Autorizada',
        componentEn: 'Authorized Dynamic Capacity',
        specification: '1,616,160 TM/año (Modificación PMDP ASIPONA 2025)',
        specificationEn: '1,616,160 MT/year (ASIPONA PMDP 2025 Modification)',
        advantage: 'Escala industrial líder en el Golfo de México para granel mineral y cemento.',
        advantageEn: 'Leading Gulf Coast throughput capacity for cement and mineral bulk.',
      },
      {
        component: 'Programas de Inversión POA 2025–2026',
        componentEn: 'POA 2025–2026 Investment Programs',
        specification: 'Automatización operativa, optimización de bombeo neumático y sistemas de captación de polvo',
        specificationEn: 'Process automation, pneumatic pumping upgrades & dust suppression collectors',
        advantage: 'Reduce tiempos de estadía en muelle y asegura operación ambientalmente limpia.',
        advantageEn: 'Shortens vessel turnaround times and guarantees clean environmental performance.',
      },
      {
        component: 'Integración Silos + Envase + Multimodal',
        componentEn: 'Silo, Bagging & Multimodal Integration',
        specification: 'Silos verticales herméticos aireados, planta de envase (saco y big bag), pipas presurizadas y tolvas ferroviarias',
        specificationEn: 'Aerated hermetic vertical silos, bagging plant (bags & big bags), pressurized tankers & rail hoppers',
        advantage: 'Evacuación flexible y continua que previene saturación de silos durante descargas de gran volumen.',
        advantageEn: 'Flexible, continuous evacuation preventing silo bottlenecking during high-volume calls.',
      },
    ],
    ownInfrastructure:
      'Instalación especializada en el Área 2PaE (APICOA01-002/95): silos verticales herméticos con sistemas de fluidización/aireación, líneas neumáticas cerradas (bridas ANSI/DIN de 8" a 12") y mangas telescópicas, colectores de polvo tipo baghouse de alta eficiencia, planta de envase (sacos y big bags), estaciones de carga de pipas presurizadas y tolvas ferroviarias, básculas certificadas y sistemas de alivio de sobrepresión.',
    ownInfrastructureEn:
      'Specialized Area 2PaE facility (APICOA01-002/95): aerated hermetic vertical silos, closed pneumatic transfer lines (8"–12" ANSI/DIN flanges) with telescopic loading spouts, high-efficiency baghouse dust collectors, bagging plant (sacks & big bags), pressurized tanker and rail hopper loading bays, certified weighbridges and overpressure relief systems.',
    sharedInfrastructure:
      'Muelle No. 4 (Muelle Cementero, 126 m / 9.75 m calado) y posiciones públicas asignadas por ASIPONA Coatzacoalcos para buques graneleros de clínker/adiciones, canal de acceso fluvial, dársena de ciaboga, red ferroviaria del recinto y accesos fiscales ANAM.',
    sharedInfrastructureEn:
      'Berth No. 4 (Cement Quay, 126 m / 9.75 m draft) and ASIPONA-assigned public berths for clinker/additive bulk carriers, river access channel, turning basin, port rail network and ANAM customs gates.',
    cargoFlowPhases: [
      {
        phase: 'Fase 1: Atraque, Seguridad y Medición Inicial (Draft Survey)',
        phaseEn: 'Phase 1: Berthing, Safety & Initial Draft Survey',
        description:
          'Atraque en Muelle 4 o posición asignada ASIPONA, verificación de limpieza y sequedad de líneas/bodegas, revisión de filtros baghouse y lectura de Draft Survey inicial (en clínker/adiciones) o calibración de flujo neumático.',
        descriptionEn:
          'Berthing at Berth 4 or assigned ASIPONA quay, dry-line/hold inspection, baghouse readiness check and initial Draft Survey (clinker/additions) or pneumatic line check.',
        control: 'Draft Survey inicial · Inspección de humedad y filtros baghouse',
        controlEn: 'Initial Draft Survey · Moisture & baghouse verification',
      },
      {
        phase: 'Fase 2: Transferencia Neumática Cerrada o Mecánica',
        phaseEn: 'Phase 2: Closed Pneumatic or Mechanical Transfer',
        description:
          'Para cemento a granel: bombeo neumático hermético desde buque cementero autodescargable (bridas 8"–12") con cero emisiones. Para clínker y adiciones: descarga mecánica mediante grúas del buque con almejas (clamshell grabs) hacia tolvas con faldones antipolvo.',
        descriptionEn:
          'Bulk cement: closed zero-dust pneumatic pumping (8"–12" flanges) from self-unloading cement carriers. Clinker/additions: vessel cranes with clamshell grabs feeding dust-skirted hoppers.',
        control: 'Presión neumática equilibrada · Supresión de polvo · Trimming',
        controlEn: 'Balanced pneumatic pressure · Dust suppression · Hold trimming',
      },
      {
        phase: 'Fase 3: Almacenamiento en Silos Verticales Herméticos',
        phaseEn: 'Phase 3: Hermetic Vertical Silo Storage',
        description:
          'Recepción en silos verticales aireados con fluidización de fondo para mantener fluidez del cemento y proteger contra humedad ambiental del trópico húmedo, o acopio segregado para clínker y adiciones.',
        descriptionEn:
          'Storage inside bottom-fluidized hermetic silos protecting cement against tropical humidity, or segregated storage for clinker and mineral additions.',
        control: 'Nivel de silo · Válvulas de alivio · Control de humedad (<0.5%)',
        controlEn: 'Silo ullage · Overpressure relief · Moisture control (<0.5%)',
      },
      {
        phase: 'Fase 4: Envase y Evacuación Multimodal',
        phaseEn: 'Phase 4: Packing & Multimodal Dispatch',
        description:
          'Despacho directo a pipas presurizadas (autotanques cementeros), carga a tolvas ferroviarias o transferencia hacia planta de envase para despacho en sacos y big bags con báscula y liberación aduanal.',
        descriptionEn:
          'Direct dispatch to pressurized bulk tankers, rail hopper cars or integrated packing plant for bagged/big-bag distribution with weighbridge and customs release.',
        control: 'Báscula certificada · Draft Survey final · Liberación ANAM',
        controlEn: 'Certified weighbridge · Final Draft Survey · ANAM release',
      },
    ],
    transferMethods: [
      {
        title: 'Método 1: Bombeo Neumático Cerrado (Cemento Portland)',
        titleEn: 'Method 1: Closed Pneumatic Transfer (Portland Cement)',
        detail:
          'Operación hermética con buques cementeros autodescargables equipados con aerodeslizadores (airslides), bombas de tornillo o flujo denso conectados a bridas ANSI/DIN de 8" a 12" y mangas telescópicas con filtración baghouse en el tope del silo.',
        detailEn:
          'Hermetic operation with self-unloading cement carriers using airslides, screw or dense-phase pumps tied into 8"–12" ANSI/DIN shore flanges and baghouse-filtered silos.',
      },
      {
        title: 'Método 2: Descarga Mecánica con Grúas y Almejas (Clínker y Adiciones)',
        titleEn: 'Method 2: Mechanical Crane & Grab Discharge (Clinker & Additions)',
        detail:
          'Atención a buques graneleros geared (Handysize/Supramax) utilizando 3 a 4 grúas con almejas descargando en tolvas ecológicas con faldones antipolvo y equipo de apoyo (payloader/minicargador) para barrido y trimming final en bodegas.',
        detailEn:
          'Geared Handysize/Supramax bulkers operating 3–4 cranes with grabs into dust-skirted hoppers plus payloader/skid-steer hold trimming.',
      },
    ],
    equipmentTable: [
      {
        system: 'Conexiones y Líneas Neumáticas',
        systemEn: 'Pneumatic Pipelines & Flanges',
        specs: 'Tuberías herméticas de acero con bridas ANSI/DIN de 8" a 12", válvulas de desvío y mangas telescópicas',
        specsEn: 'Hermetic steel pipelines with 8"–12" ANSI/DIN flanges, diverter valves & telescopic spouts',
        functionDesc: 'Trasiego cerrado buque-silo de cemento a granel sin emisiones de polvo.',
        functionDescEn: 'Zero-dust ship-to-silo bulk cement transfer.',
        ownership: 'CEMEX México (Área 2PaE)',
        ownershipEn: 'CEMEX México (Area 2PaE)',
      },
      {
        system: 'Silos Verticales y Fluidización',
        systemEn: 'Vertical Silos & Fluidization',
        specs: 'Silos herméticos de gran capacidad con sistemas de aireación/fluidización de fondo y sensores de nivel',
        specsEn: 'High-capacity hermetic silos with bottom aeration/fluidization pads & level telemetry',
        functionDesc: 'Almacenamiento libre de humedad con extracción continua hacia despacho y envase.',
        functionDescEn: 'Moisture-free storage with continuous extraction to bulk/bag dispatch.',
        ownership: 'CEMEX México',
        ownershipEn: 'CEMEX México',
      },
      {
        system: 'Colectores de Polvo (Baghouses)',
        systemEn: 'Baghouse Dust Collectors',
        specs: 'Filtros de mangas de limpieza por pulsos de aire en tope de silos y puntos de transferencia',
        specsEn: 'Pulse-jet baghouse dust collectors atop silos and transfer points',
        functionDesc: 'Neutralizan presión de aire del bombeo neumático y garantizan cero emisiones fugitivas.',
        functionDescEn: 'Vent pneumatic carrier air while guaranteeing zero fugitive dust.',
        ownership: 'CEMEX México',
        ownershipEn: 'CEMEX México',
      },
      {
        system: 'Grúas, Almejas y Tolvas Antipolvo',
        systemEn: 'Cranes, Grabs & Dust-Skirted Hoppers',
        specs: 'Grúas de buque (3–4 simultáneas), almejas graneleras y tolvas receptoras con faldones supresores',
        specsEn: 'Ship cranes (3–4 gangs), clamshell grabs & dust-skirted receiving hoppers',
        functionDesc: 'Descarga/carga mecánica de clínker y adiciones cementantes.',
        functionDescEn: 'Mechanical discharge/loading of clinker and cementitious additions.',
        ownership: 'Buque / Maniobrista / CEMEX',
        ownershipEn: 'Vessel / Stevedore / CEMEX',
      },
      {
        system: 'Equipo de Patio y Trimming en Bodega',
        systemEn: 'Yard & Hold Trimming Equipment',
        specs: 'Cargadores frontales (payloaders), minicargadores y volteos de acarreo interno',
        specsEn: 'Wheel loaders, skid-steers and internal haulage dump trucks',
        functionDesc: 'Barrido final de bodegas (trimming) y alimentación entre muelle y áreas de acopio.',
        functionDescEn: 'Final hold trimming/sweeping and quay-to-yard haulage.',
        ownership: 'CEMEX / Operador Maniobrista',
        ownershipEn: 'CEMEX / Stevedore',
      },
      {
        system: 'Despacho Terrestre, Ferroviario y Envase',
        systemEn: 'Road, Rail & Bagging Dispatch',
        specs: 'Planta de envase (saco y big bag), bocas de carga a pipas presurizadas, espuela tolvas ferroviarias y básculas',
        specsEn: 'Bagging plant (bags & big bags), pressurized tanker bays, rail hopper spur & weighbridges',
        functionDesc: 'Evacuación multimodal y comercialización hacia Sureste, Istmo y mercado nacional.',
        functionDescEn: 'Multimodal evacuation across Southeast Mexico, CIIT and national markets.',
        ownership: 'CEMEX México',
        ownershipEn: 'CEMEX México',
      },
      {
        system: 'Seguridad y Alivio de Sobrepresión',
        systemEn: 'Overpressure & Safety Controls',
        specs: 'Válvulas de alivio de sobrepresión en silos, manómetros de línea, sensores de aire seco y paro rápido',
        specsEn: 'Silo pressure relief valves, line pressure gauges, dry-air monitors & emergency shutoff',
        functionDesc: 'Prevención de sobrepresurización de silos y taponamiento de líneas neumáticas.',
        functionDescEn: 'Prevents silo overpressurization and pneumatic line plugging.',
        ownership: 'CEMEX México',
        ownershipEn: 'CEMEX México',
      },
    ],
    productFichas: [
      {
        name: '3.1 Cemento Portland a Granel (OPC · CPC 30R / CPO 40 / ASTM C150)',
        nameEn: '3.1 Bulk Portland Cement (OPC · CPC 30R / CPO 40 / ASTM C150)',
        identityAndDescription:
          'Polvo mineral hidráulico ultrafino (<45 micras) en grados CPC 30R, CPO 40 y ASTM C150 Tipos I, II y V. Densidad suelta: 1.10–1.30 TM/m³; densidad compactada: 1.45–1.50 TM/m³; factor de estiba: 0.67–0.85 m³/TM; humedad máxima admisible: <0.5%.',
        identityAndDescriptionEn:
          'Ultra-fine hydraulic mineral powder (<45 microns) in CPC 30R, CPO 40 & ASTM C150 Types I/II/V. Loose density 1.10–1.30 MT/m³; compacted 1.45–1.50 MT/m³; stowage factor 0.67–0.85 m³/MT; moisture <0.5%.',
        maritimeAndLandHandling:
          'Trasiego 100% neumático cerrado en buques cementeros autodescargables hacia silos verticales herméticos aireados, con aire comprimido estrictamente seco y filtración baghouse. Despacho en pipas presurizadas, tolvas ferroviarias, sacos y big bags.',
        maritimeAndLandHandlingEn:
          '100% closed pneumatic transfer from self-unloading cement carriers into aerated hermetic silos using strictly dry air and baghouse filtration. Dispatched via pressurized tankers, rail hoppers and bags.',
        qualityRestrictionsAndRisks:
          'Altamente higroscópico: cualquier ingreso de agua o condensado provoca hidratación, terrones y taponamiento severo de ductos. Control de finura Blaine, tiempos de fraguado y resistencia a la compresión. Polvo alcalino irritante para ojos y vías respiratorias.',
        qualityRestrictionsAndRisksEn:
          'Highly hygroscopic: moisture causes hydration, lumps and severe pipeline plugging. Controlled for Blaine fineness, setting times and compressive strength. Alkaline dust irritates eyes/airways.',
        regulatoryBacking:
          'Código IMSBC Grupo C (no propenso a licuefacción ni riesgo químico peligroso; requiere protección contra humedad), Normas NMX-C-414-ONNCCE y ASTM C150.',
        regulatoryBackingEn:
          'IMSBC Code Group C (neither liquefies nor poses chemical hazard; strict moisture protection), NMX-C-414-ONNCCE & ASTM C150.',
      },
      {
        name: '3.2 Clínker de Cemento a Granel',
        nameEn: '3.2 Bulk Cement Clinker',
        identityAndDescription:
          'Nódulos minerales sinterizados de 5 a 40 mm, abrasivos, movilizados en buques graneleros Handysize y Supramax. Densidad aparente: 1.30–1.55 TM/m³; factor de estiba: 0.65–0.77 m³/TM; humedad máxima: <1.0%; ángulo de reposo: 32°–38°.',
        identityAndDescriptionEn:
          'Abrasive sintered mineral nodules (5–40 mm) shipped in Handysize/Supramax bulkers. Bulk density 1.30–1.55 MT/m³; stowage factor 0.65–0.77 m³/MT; moisture <1.0%; angle of repose 32°–38°.',
        maritimeAndLandHandling:
          'Descarga/carga mecánica con 3–4 grúas de buque equipadas con almejas hacia tolvas con faldones antipolvo y camiones/bandas hacia acopio. Determinación de tonelaje oficial mediante Draft Survey inicial y final.',
        maritimeAndLandHandlingEn:
          'Mechanical discharge/loading via 3–4 ship cranes with grabs into dust-skirted hoppers and haulage to storage. Official quantity determined via initial/final Draft Survey.',
        qualityRestrictionsAndRisks:
          'Prohibido cargar clínker caliente (riesgo de daño estructural a pintura y mamparos del buque). Segregación absoluta respecto a azúcares, granos agrícolas, carbón o azufre (la contaminación con azúcar inhibe el fraguado del cemento). Control de óxidos (CaO, SiO₂, Al₂O₃) y cal libre.',
        qualityRestrictionsAndRisksEn:
          'Never load hot clinker (risk to hold coatings/bulkheads). Strict segregation from sugars, grains, coal or sulfur (trace sugar destroys cement setting). Control Ca/Si/Al oxides and free lime.',
        regulatoryBacking:
          'Código IMSBC Grupo C (Cement Clinker), protocolos de limpieza de bodegas (Hospital / Grain-clean según carga previa) y control ambiental de emisiones de polvo.',
        regulatoryBackingEn:
          'IMSBC Code Group C (Cement Clinker), hold cleanliness protocols and fugitive dust compliance.',
      },
      {
        name: '3.3 Adiciones Cementantes (Yeso / Escoria GGBS / Puzolana)',
        nameEn: '3.3 Cementitious Additions (Gypsum / GGBS Slag / Pozzolana)',
        identityAndDescription:
          'Materiales minerales triturados (granulometría 0–50 mm) utilizados como adiciones en molienda de cemento: yeso natural/sintético, escoria granulada de alto horno (GGBS) y puzolanas. Densidad: 1.15–1.50 TM/m³; factor de estiba: 0.67–0.87 m³/TM; humedad típica: 2%–10%.',
        identityAndDescriptionEn:
          'Crushed mineral additions (0–50 mm): natural/synthetic gypsum, granulated blast furnace slag (GGBS) and pozzolana. Density 1.15–1.50 MT/m³; stowage factor 0.67–0.87 m³/MT; moisture 2%–10%.',
        maritimeAndLandHandling:
          'Descarga mecánica mediante almejas, tolvas receptoras y equipo de patio con control de granulometría y segregación por tipo de adición.',
        maritimeAndLandHandlingEn:
          'Mechanical grab discharge via receiving hoppers and yard haulage maintaining segregation per mineral grade.',
        qualityRestrictionsAndRisks:
          'Evaluar límite de humedad transportable (TML) en materiales con alta proporción de finos; verificar pureza de sulfato de calcio (en yeso) e índice de actividad puzolánica/hidráulica (en escoria y puzolana).',
        qualityRestrictionsAndRisksEn:
          'Verify TML where fines content is high; check calcium sulfate purity (gypsum) and pozzolanic/hydraulic activity index (GGBS/pozzolana).',
        regulatoryBacking:
          'Código IMSBC Grupo C (y verificación Grupo A si finos exceden humedad crítica), Draft Survey oficial y normatividad ambiental SEMARNAT.',
        regulatoryBackingEn:
          'IMSBC Code Group C (plus Group A TML verification on high-fines lots), official Draft Survey & SEMARNAT dust compliance.',
      },
    ],
    nauticalParameters:
      'Operación neumática principal en Muelle No. 4 (Muelle Cementero: 126 m de frente de atraque, eslora máx. operativa 148 m, calado de diseño 32 ft / 9.75 m) y operación de graneleros Handysize/Supramax de clínker y adiciones en posiciones públicas asignadas por ASIPONA Coatzacoalcos (canal de acceso 37 ft / 11.28 m). Calados sujetos a verificación mensual de Capitanía de Puerto.',
    nauticalParametersEn:
      'Primary pneumatic berth at Berth No. 4 (Cement Quay: 126 m quay, 148 m max LOA, 32 ft / 9.75 m design draft) and Handysize/Supramax bulkers for clinker/additions at assigned ASIPONA public berths (37 ft / 11.28 m channel). Drafts reconfirmed monthly by Harbor Master.',
    nauticalHighlights: [
      'Cero emisiones de polvo al río Coatzacoalcos exigidas por ASIPONA y Reglas de Operación.',
      'Aire comprimido seco y presión controlada (≤2.5 bar) obligatorios durante bombeo neumático en Muelle 4.',
      'Inspección obligatoria de limpieza y sequedad de bodegas previa a embarque de clínker o cemento.',
    ],
    nauticalHighlightsEn: [
      'Zero fugitive dust emissions into the Coatzacoalcos River enforced by ASIPONA.',
      'Strictly dry compressed air and ≤2.5 bar controlled pressure mandatory during Berth 4 pneumatic discharge.',
      'Mandatory dry & clean hold inspection before clinker or cement loading.',
    ],
    ratesIntro:
      'Rendimientos operativos de referencia en la terminal CEMEX México (ASIPONA Coatzacoalcos) según método de transferencia y producto:',
    ratesIntroEn:
      'Reference operational handling rates at CEMEX México (ASIPONA Coatzacoalcos) by transfer system and commodity:',
    operationalRates: [
      {
        product: 'Cemento Portland a Granel (Neumático Cerrado)',
        productEn: 'Bulk Portland Cement (Closed Pneumatic)',
        densityOrStowage: '1.10–1.50 TM/m³ (0.67–0.85 m³/TM)',
        rateRange: '250 – 500 TM/hr',
        dailyReference: '6,000 – 10,000 TM/día',
        dailyReferenceEn: '6,000 – 10,000 MT/day',
        determinants: 'Capacidad de sopladores/bombas del buque cementero, contrapresión de línea 8"–12" y filtración baghouse.',
        determinantsEn: 'Ship pneumatic blower/pump capacity, 8"–12" line backpressure and silo baghouse venting.',
      },
      {
        product: 'Clínker de Cemento (3–4 Grúas con Almejas)',
        productEn: 'Cement Clinker (3–4 Ship Cranes & Grabs)',
        densityOrStowage: '1.30–1.55 TM/m³ (0.65–0.77 m³/TM)',
        rateRange: '200 – 350 TM/hr',
        dailyReference: '4,500 – 7,500 TM/día',
        dailyReferenceEn: '4,500 – 7,500 MT/day',
        determinants: 'Capacidad SWL de grúas y almejas, continuidad de tolvas/camiones, lluvia intensa y tiempo de trimming final.',
        determinantsEn: 'Crane SWL & grab size, hopper/truck cycle, heavy rain stops and final hold trimming.',
      },
      {
        product: 'Adiciones Minerales (Yeso / Escoria / Puzolana)',
        productEn: 'Mineral Additions (Gypsum / GGBS / Pozzolana)',
        densityOrStowage: '1.15–1.50 TM/m³ (0.67–0.87 m³/TM)',
        rateRange: '180 – 320 TM/hr',
        dailyReference: '4,000 – 6,800 TM/día',
        dailyReferenceEn: '4,000 – 6,800 MT/day',
        determinants: 'Humedad del material, fluidez en tolvas, disponibilidad de volteos y cambios de bodega.',
        determinantsEn: 'Material moisture, hopper flowability, haulage truck turnarounds and hold shifts.',
      },
    ],
    turnaroundOptimizationFactors: [
      'Confirmar compatibilidad exacta de bridas neumáticas (ANSI vs DIN, 8"–12") y altura de manifold antes del arribo del buque cementero.',
      'Mantener nivel disponible suficiente en silos (ullage) coordinando evacuación paralela en pipas, tren y planta de envase.',
      'En clínker y adiciones, asegurar disponibilidad completa de almejas certificadas, tolvas antipolvo y ciclo continuo de camiones para eliminar tiempos muertos de gancho.',
      'Programar el Draft Survey inicial y final inmediatamente a la libre plática y término de trimming.',
    ],
    turnaroundOptimizationFactorsEn: [
      'Pre-verify pneumatic flange compatibility (ANSI vs DIN, 8"–12") and manifold elevation before cement carrier arrival.',
      'Maintain sufficient silo ullage via concurrent pressurized tanker, rail and bagging evacuation.',
      'For clinker/additions, ensure certified grabs, dust-skirted hoppers and uninterrupted haulage fleet to avoid crane idling.',
      'Execute initial/final Draft Survey promptly upon free pratique and hold trimming completion.',
    ],
    schedules: [
      {
        concept: 'Operación Marítima (Buque-Tierra)',
        conceptEn: 'Marine Operations (Ship-Shore)',
        regime: '24 horas / 365 días en 3 turnos continuos: 00:00–08:00, 08:00–16:00 y 16:00–24:00 hrs.',
        regimeEn: '24/365 across 3 continuous shifts: 00:00–08:00, 08:00–16:00 & 16:00–24:00 hrs.',
      },
      {
        concept: 'Nocturna, Fines de Semana y Festivos',
        conceptEn: 'Night, Weekend & Holiday Operations',
        regime: 'Operación continua SHINC en bombeo neumático y maniobras de granel mineral según ventana programada.',
        regimeEn: 'Continuous SHINC pneumatic pumping and mineral bulk stevedoring per berth schedule.',
      },
      {
        concept: 'Horario Administrativo y Comercial',
        conceptEn: 'Administrative & Commercial Hours',
        regime: 'Lunes a viernes 08:00–17:30 hrs (supervisión operativa CEMEX 24/7 con buque en muelle).',
        regimeEn: 'Monday–Friday 08:00–17:30 hrs (24/7 CEMEX operational supervision during vessel calls).',
      },
      {
        concept: 'Despacho Terrestre, Envase y Ferrocarril',
        conceptEn: 'Road, Bagging & Rail Dispatch',
        regime: 'Ventanas extendidas de carga a pipas presurizadas y tolvas ferroviarias sujetas a liberación ANAM.',
        regimeEn: 'Extended loading windows for pressurized road tankers and rail hoppers per ANAM gate schedule.',
      },
      {
        concept: 'Asignación de Muelle (Comité ASIPONA)',
        conceptEn: 'Berth Window (ASIPONA Committee)',
        regime: 'Programación diaria en Comité de Operaciones ASIPONA con aviso previo VUMCE 48 h.',
        regimeEn: 'Daily scheduling at ASIPONA Operations Committee with 48h VUMCE notice.',
      },
    ],
    pbipAndSecurity: {
      pbipLevel: 'Código PBIP / ISPS Nivel 1 activo (UN/LOCODE: MXCOA · ASIPONA Coatzacoalcos Área 2PaE).',
      pbipLevelEn: 'ISPS / PBIP Level 1 active (UN/LOCODE: MXCOA · ASIPONA Coatzacoalcos Area 2PaE).',
      accessAndInduction:
        'Registro obligatorio en plataforma PIS de ASIPONA, Gafete Único ANAM, afiliación vigente IMSS y cumplimiento estricto de estándares corporativos de seguridad industrial CEMEX ("Cero Lesiones" / inducción previa).',
      accessAndInductionEn:
        'Mandatory ASIPONA PIS registration, ANAM Unified Badge, active IMSS coverage and strict CEMEX corporate HSE induction ("Zero4Life").',
      ppeAndControls:
        'Casco con barbiquejo, chaleco de alta visibilidad, botas con casquillo, goggles cerrados (protección contra polvo alcalino) y respirador N95 / P100 obligatorio en zona de manifold, tolvas y silos.',
      ppeAndControlsEn:
        'Hard hat with chinstrap, hi-vis vest, steel-toe boots, sealed goggles (alkaline dust protection) and mandatory N95/P100 respirator around manifolds, hoppers and silos.',
      weatherRestrictions:
        'El bombeo neumático cerrado de cemento resiste lluvia ligera sin contaminar carga; sin embargo, la descarga mecánica de clínker y adiciones suspende de inmediato ante lluvia intensa. Toda operación suspende ante tormenta eléctrica y vientos de Norte que comprometan amarre o grúas.',
      weatherRestrictionsEn:
        'Closed pneumatic cement transfer tolerates light rain; mechanical clinker/addition discharge suspends immediately in heavy rain. All operations halt during lightning storms and Norte gales.',
    emergencyProcedures:
        'Válvulas de alivio de sobrepresión en silos, paro rápido de sopladores/bombas, contención de derrames minerales en muelle (limpieza en seco sin lavado al río) y enlace directo con CUMAR y Protección Civil ASIPONA.',
      emergencyProceduresEn:
        'Silo overpressure relief valves, rapid blower/pump emergency stop, dry containment/sweeping of mineral spills (zero river washdown) and direct CUMAR / ASIPONA Emergency link.',
    },
    tariffIntro:
      'Estructura tarifaria portuaria ASIPONA Coatzacoalcos ejercicio 2026 para escalas de cemento a granel, clínker y adiciones minerales (importes públicos más IVA):',
    tariffIntroEn:
      'ASIPONA Coatzacoalcos 2026 port tariff reference for bulk cement, clinker and mineral additions calls (public dues plus VAT):',
    portTariffs: [
      ...ASIPONA_COA_COMMON_TARIFFS_2026,
      {
        concept: 'Muellaje Graneles Minerales (Cemento / Clínker)',
        conceptEn: 'Wharfage — Mineral Bulk (Cement / Clinker)',
        rate: '$10.62 MXN / TM',
        unitAndPayment: 'Vigente a partir del 27 de mayo de 2026, más IVA. Pago a 3 días hábiles.',
        unitAndPaymentEn: 'Effective May 27, 2026, plus VAT. Payment due within 3 business days.',
      },
      {
        concept: 'Maniobras, Silos, Bombeo y Envase (CEMEX)',
        conceptEn: 'Stevedoring, Silos, Pumping & Bagging (CEMEX)',
        rate: 'Cotización Directa',
        unitAndPayment: 'Acuerdo comercial directo con CEMEX México / operador maniobrista asignado.',
        unitAndPaymentEn: 'Direct commercial agreement with CEMEX México / designated stevedore.',
      },
    ],
    quotationChecklist: [
      {
        title: '1. Tipo de Buque y Sistema de Descarga',
        titleEn: '1. Vessel Type & Discharge System',
        detail: 'Confirmar si se trata de buque cementero autodescargable neumático (especificar diámetro/estándar de bridas 8"–12" ANSI/DIN y presión de aire) o granelero geared para clínker/adiciones (número y SWL de grúas y almejas).',
        detailEn: 'Confirm whether pneumatic self-unloading cement carrier (8"–12" ANSI/DIN flanges & air pressure) or geared bulker for clinker/additions (crane count/SWL & grabs).',
      },
      {
        title: '2. Restricciones Náuticas y Muelle Asignado',
        titleEn: '2. Nautical Restrictions & Assigned Berth',
        detail: 'Validar eslora (Muelle 4: 126 m muelle / 148 m eslora máx.), manga y calado de arribo/zarpe contra el boletín mensual de calados de Capitanía de Puerto.',
        detailEn: 'Validate LOA (Berth 4: 126 m quay / 148 m max LOA), beam and arrival/sailing draft against the monthly Harbor Master bulletin.',
      },
      {
        title: '3. Control de Calidad, Humedad y Limpieza de Bodegas',
        titleEn: '3. Quality, Moisture & Hold Cleanliness',
        detail: 'Confirmar ausencia total de residuos de azúcar/granos/azufre en bodegas, temperatura segura de clínker, certificado de calidad y coordinación de Draft Survey oficial.',
        detailEn: 'Verify holds are 100% free of sugar/grain/sulfur residues, safe clinker temperature, quality certificates and official Draft Survey appointment.',
      },
      {
        title: '4. Alcance PDA y Responsable de Muellaje 2026',
        titleEn: '4. PDA Scope & 2026 Wharfage Payer',
        detail: 'Definir asignación de cargos en PDA (FIOST / Liner / Cabotaje) para derechos ASIPONA (Puerto, Atraque y Muellaje Granel Mineral $10.62 MXN/TM vigente desde 27 mayo 2026), practicaje, remolque y lanchaje.',
        detailEn: 'Confirm PDA cost allocation (FIOST/Coastal) across ASIPONA dues (Port, Dockage & Mineral Bulk Wharfage $10.62 MXN/MT eff. May 27, 2026), pilotage, towage and launch.',
      },
    ],
  },

  'conc-edfman': {
    documentBadge: 'Presentación Ejecutiva de Terminal · Verificada PDF',
    documentBadgeEn: 'Executive Terminal Presentation · Verified PDF',
    title: 'ED&F Man Liquid Products México, S.A. de C.V. (ASIPONA Coatzacoalcos)',
    titleEn: 'ED&F Man Liquid Products México, S.A. de C.V. (ASIPONA Coatzacoalcos)',
    subtitle: 'Instalación Especializada de Almacenamiento y Embarque de Melaza de Caña y Líquidos',
    subtitleEn: 'Specialized Cane Molasses & Agro-Industrial Liquids Storage and Export Terminal',
    verifiedFromPdf: true,
    metadata: [
      {
        label: 'Razón Social',
        labelEn: 'Legal Entity',
        value: 'ED&F Man Liquid Products México, S.A. de C.V. (RFC: L9011282F5)',
      },
      {
        label: 'Contrato Cesión',
        labelEn: 'Concession Contract',
        value: 'APICOA01-009/96 (Clave C009)',
      },
      {
        label: 'Figura Operativa',
        labelEn: 'Operating Role',
        value: 'Cesionario — Instalación Especializada de Melaza y Líquidos',
        valueEn: 'Concessionaire — Specialized Molasses & Liquids Facility',
      },
      {
        label: 'Vigencia Contrato',
        labelEn: 'Contract Term',
        value: '30 de abril de 1996 al 31 de mayo de 2036',
        valueEn: 'April 30, 1996 to May 31, 2036',
      },
      {
        label: 'Recinto Portuario',
        labelEn: 'Port Enclosure',
        value: 'ASIPONA Coatzacoalcos, Veracruz, México (C.P. 96430)',
      },
      {
        label: 'Capacidad Estática',
        labelEn: 'Static Capacity',
        value: '24,000 TM (2 Tanques Verticales: No. 1 y No. 2)',
        valueEn: '24,000 MT (2 Vertical Tanks: No. 1 & No. 2)',
      },
      {
        label: 'Superficie Cesionada',
        labelEn: 'Concession Surface',
        value: '7,859.75 m² (Área 8PaE) / Ref. 11,702.40 m² (30PaE)',
      },
      {
        label: 'Vigencia Tarifaria',
        labelEn: 'Tariff Schedule',
        value: 'Ejercicio 2026 (Muellaje Fluidos $11.37 MXN/TM)',
        valueEn: '2026 Schedule (Fluids Wharfage $11.37 MXN/MT)',
      },
    ],
    executiveSummary:
      'ED&F Man Liquid Products México, S.A. de C.V. (RFC: L9011282F5) opera la terminal marítima especializada de melaza de caña y líquidos agroindustriales más consolidada del Golfo Sur dentro de ASIPONA Coatzacoalcos (contrato APICOA01-009/96, vigente hasta el 31 de mayo de 2036). Con 24,000 TM de capacidad estática en sus Tanques No. 1 y No. 2 sobre 7,859.75 m² (Área 8PaE / ref. 11,702.40 m² 30PaE) y un volumen histórico superior a 193,000 TM anuales de melaza exportada, consolida embarques de 10,000 a 15,000+ TM por buque tanque hacia Estados Unidos y mercados internacionales desde ingenios de Veracruz, Tabasco, Oaxaca y Chiapas.',
    executiveSummaryEn:
      'ED&F Man Liquid Products México, S.A. de C.V. (RFC: L9011282F5) operates the premier Gulf South cane molasses and agro-liquid export terminal inside ASIPONA Coatzacoalcos (contract APICOA01-009/96, valid through May 31, 2036). Featuring 24,000 MT static storage across Tanks No. 1 & No. 2 on 7,859.75 m² (Area 8PaE / ref. 11,702.40 m² 30PaE) and historical throughput exceeding 193,000 MT/year, it consolidates 10,000–15,000+ MT tanker parcels bound for the U.S. and global markets from sugar mills across Veracruz, Tabasco, Oaxaca and Chiapas.',
    portPositioning:
      'Actúa como hub de acopio, acondicionamiento y exportación de mieles incristalizables (melaza de caña) y suplementos líquidos pecuarios provenientes de la principal cuenca cañera del país. Su operación integrada con recepción en autotanques y carros tanque ferroviarios permite acumular lotes de exportación de gran escala (10,000 a 15,000+ TM) con alta rotación durante la zafra.',
    portPositioningEn:
      'Serves as the primary aggregation, conditioning and marine export hub for blackstrap molasses and liquid feed supplements sourced from Mexico’s core sugarcane basin, combining road and rail tank-car reception to build 10,000–15,000+ MT export tanker cargoes.',
    maritimeChainSolutions: [
      {
        actor: 'Armadores y Fletadores de Buques Tanque de Melaza',
        actorEn: 'Molasses Tanker Owners & Charterers',
        solution:
          'Embarques consolidados de 10,000 a 15,000+ TM mediante bombas de desplazamiento positivo de alto caudal (200–400 TM/hr) diseñadas para fluidos de alta viscosidad, reduciendo estadía y demoras.',
        solutionEn:
          'Consolidated 10,000–15,000+ MT tanker parcels loaded via high-capacity positive-displacement pumps (200–400 MT/hr) engineered for high-viscosity liquids.',
      },
      {
        actor: 'Ingenios Azucareros (Veracruz, Tabasco, Oaxaca y Chiapas)',
        actorEn: 'Sugar Mills (Veracruz, Tabasco, Oaxaca & Chiapas)',
        solution:
          'Salida marítima directa durante la zafra con capacidad estática de 24,000 TM y flujo histórico superior a 193,000 TM anuales hacia Estados Unidos y destinos internacionales.',
        solutionEn:
          'Direct seaborne outlet during harvest season backed by 24,000 MT static storage and >193,000 MT/year historical export volume to the U.S. and global markets.',
      },
      {
        actor: 'Operadores Terrestres y Ferroviarios',
        actorEn: 'Road Tanker & Rail Tank-Car Operators',
        solution:
          'Recepción y despacho bimodal en autotanques (pipas) y carros tanque ferroviarios con control de °Brix, temperatura y báscula en patio.',
        solutionEn:
          'Bimodal reception and dispatch via road tankers and rail tank cars with °Brix, temperature and weighbridge controls.',
      },
      {
        actor: 'Agencias Navieras (ISS Marine Services)',
        actorEn: 'Shipping Agencies (ISS Marine Services)',
        solution:
          'Coordinación ágil de ventanas de atraque en Muelle 3A / posiciones ASIPONA, inspección de tanques (Tank Inspection), Shore Tank Gauging / Ullage y certificados SENASICA/ANAM.',
        solutionEn:
          'Streamlined Berth 3A / ASIPONA berthing windows, Tank Inspection, Shore Tank Gauging/Ullage and SENASICA/ANAM export clearances.',
      },
    ],
    capacityAndSpecializations: [
      {
        component: 'Capacidad Estática de Almacenamiento',
        componentEn: 'Static Storage Capacity',
        specification: '24,000 TM en 2 Tanques Verticales de gran capacidad (Tanque No. 1 y Tanque No. 2)',
        specificationEn: '24,000 MT across 2 high-capacity vertical tanks (Tank No. 1 & Tank No. 2)',
        advantage: 'Permite acumular embarques completos de 10,000 a 15,000+ TM sin esperar llegada de pipas durante la carga.',
        advantageEn: 'Stages full 10,000–15,000+ MT export shipments ahead of vessel arrival.',
      },
      {
        component: 'Estabilidad Contractual y Superficie',
        componentEn: 'Contract Tenure & Area',
        specification: 'Contrato APICOA01-009/96 (Clave C009) · Vigencia 1996–2036 · 7,859.75 m² (8PaE) / Ref. 11,702.40 m² (30PaE)',
        specificationEn: 'Contract APICOA01-009/96 (C009) · Term 1996–2036 · 7,859.75 m² (8PaE) / Ref. 11,702.40 m² (30PaE)',
        advantage: 'Continuidad operativa garantizada por 40 años dentro de ASIPONA Coatzacoalcos.',
        advantageEn: '40-year concession continuity inside ASIPONA Coatzacoalcos.',
      },
      {
        component: 'Volumen Histórico Comprobado',
        componentEn: 'Proven Historical Throughput',
        specification: 'Superior a 193,000 TM anuales de melaza de caña exportada',
        specificationEn: 'Over 193,000 MT/year of exported cane molasses',
        advantage: 'Alta rotación de inventario y experiencia probada en picos de zafra cañera.',
        advantageEn: 'High inventory turnover and proven peak-harvest throughput.',
      },
      {
        component: 'Tecnología para Alta Viscosidad',
        componentEn: 'High-Viscosity Pumping Systems',
        specification: 'Bombas de desplazamiento positivo (engranes y tornillo), ductos hacia muelle y recirculación en tanque',
        specificationEn: 'Positive-displacement (gear & screw) pumps, shore pipelines and tank recirculation',
        advantage: 'Manejo eficiente de fluidos de 3,000 a 15,000 cP protegiendo °Brix y evitando fermentación o espuma.',
        advantageEn: 'Efficient handling of 3,000–15,000 cP fluids while safeguarding °Brix and preventing foaming.',
      },
    ],
    ownInfrastructure:
      'Cesión APICOA01-009/96 (Área 8PaE: 7,859.75 m² / ref. 30PaE: 11,702.40 m²): 2 tanques verticales de almacenamiento (No. 1 y No. 2) con capacidad conjunta de 24,000 TM, casa de bombas de desplazamiento positivo (engranes y tornillo), ductos dedicados hacia muelle ASIPONA con válvulas de cierre rápido, estaciones de recepción/despacho para autotanques y carros tanque ferroviarios, diques de contención secundaria y control de calidad (°Brix, densidad y temperatura).',
    ownInfrastructureEn:
      'Concession APICOA01-009/96 (Area 8PaE: 7,859.75 m² / ref. 30PaE: 11,702.40 m²): 2 vertical tanks (No. 1 & No. 2) totaling 24,000 MT, positive-displacement (gear/screw) pump house, shore pipelines to ASIPONA quay with quick-closing valves, road & rail tank-car bays, secondary containment bunds and °Brix/density/temperature QC.',
    sharedInfrastructure:
      'Posición de atraque asignada en ASIPONA Coatzacoalcos (Muelle 3A / Posición 6), canal de acceso fluvial, dársena de ciaboga, red ferroviaria interior y accesos viales/aduanales ANAM.',
    sharedInfrastructureEn:
      'Assigned ASIPONA Coatzacoalcos berth (Berth 3A / Berth 6), river access channel, turning basin, internal port rail tracks and ANAM customs gates.',
    cargoFlowPhases: [
      {
        phase: 'Fase 1: Recepción Terrestre y Ferroviaria (Control °Brix)',
        phaseEn: 'Phase 1: Road & Rail Reception (°Brix Control)',
        description:
          'Ingreso continuo de autotanques y carros tanque ferroviarios provenientes de ingenios de Veracruz, Tabasco, Oaxaca y Chiapas, con pesaje en báscula y muestreo inmediato de °Brix, azúcares totales (TSAI) y temperatura.',
        descriptionEn:
          'Continuous reception of road tankers and rail tank cars from regional sugar mills with weighbridge scaling and immediate °Brix, TSAI and temperature testing.',
        control: 'Grados °Brix (79.5°–85.0°) · Temperatura · Báscula',
        controlEn: '°Brix (79.5°–85.0°) · Temperature · Weighbridge',
      },
      {
        phase: 'Fase 2: Almacenamiento, Acondicionamiento y Control de Fermentación',
        phaseEn: 'Phase 2: Storage, Conditioning & Fermentation Control',
        description:
          'Consolidación en Tanques No. 1 y No. 2 (24,000 TM), monitoreo de temperatura (evitar superar 40–45 °C), prevención de ingreso de agua y recirculación controlada para homogeneidad y prevención de fermentación/CO₂.',
        descriptionEn:
          'Consolidation in Tanks No. 1 & No. 2 (24,000 MT), temperature monitoring (<40–45 °C), zero water ingress and recirculation for homogeneity and fermentation/CO₂ prevention.',
        control: 'Monitoreo térmico (<40–45 °C) · Control de espuma y CO₂',
        controlEn: 'Thermal watch (<40–45 °C) · Foam & CO₂ monitoring',
      },
      {
        phase: 'Fase 3: Atraque, Inspección de Tanques y Medición Inicial',
        phaseEn: 'Phase 3: Berthing, Tank Inspection & Initial Gauging',
        description:
          'Atraque del buque tanque, inspección de limpieza y sequedad de tanques del buque (Tank Inspection) por inspector independiente, firma de lista de seguridad buque-tierra y medición inicial (Shore Tank Gauging y Ullage).',
        descriptionEn:
          'Tanker berthing, independent Tank Inspection (clean & dry), Ship-Shore Safety Checklist sign-off and initial Shore Tank Gauging / Ullage.',
        control: 'Certificado Tank Inspection · Shore Tank Gauging · Ullage',
        controlEn: 'Tank Inspection Cert · Shore Tank Gauging · Ullage',
      },
      {
        phase: 'Fase 4: Bombeo de Exportación, Line Blowing y Cierre B/L',
        phaseEn: 'Phase 4: Export Pumping, Line Blowing & B/L Closure',
        description:
          'Bombeo mediante bombas de desplazamiento positivo a temperatura óptima (30–38 °C), barrido final de ducto con aire comprimido (Line Blowing), conciliación de mediciones finales y emisión de Conocimiento de Embarque (B/L) y despacho ANAM/SENASICA.',
        descriptionEn:
          'Positive-displacement export pumping at optimal 30–38 °C, final compressed-air Line Blowing, final gauging reconciliation, Bill of Lading issuance and ANAM/SENASICA clearance.',
        control: 'Line Blowing · Shore Tank Final · B/L · SENASICA / ANAM',
        controlEn: 'Line Blowing · Final Shore Gauging · B/L · SENASICA / ANAM',
      },
    ],
    transferMethods: [
      {
        title: 'Bombeo de Desplazamiento Positivo hacia Muelle',
        titleEn: 'Positive-Displacement Marine Pumping',
        detail:
          'Impulsión desde Tanques No. 1 y No. 2 mediante bombas de engranes y tornillo hacia conexiones de 8"–10" ANSI 150# en muelle, controlando la viscosidad (ideal 30–38 °C) para evitar cavitación, caramelización o espuma excesiva.',
        detailEn:
          'Gear and screw pumps transfer molasses from Tanks 1 & 2 through 8"–10" ANSI 150# shore headers at optimal 30–38 °C viscosity without cavitation, caramelization or excessive foaming.',
      },
      {
        title: 'Soplado Final de Línea (Line Blowing) y Recepción Bimodal',
        titleEn: 'Final Line Blowing & Bimodal Reception',
        detail:
          'Al finalizar la carga se ejecuta soplado controlado con aire comprimido para despejar remanentes viscosos del ducto; en tierra se opera recepción paralela de autotanques y carros tanque ferroviarios.',
        detailEn:
          'Controlled compressed-air line blowing clears viscous heel at completion; inland side operates parallel road tanker and rail tank-car offloading.',
      },
    ],
    equipmentTable: [
      {
        system: 'Tanques Verticales No. 1 y No. 2',
        systemEn: 'Vertical Tanks No. 1 & No. 2',
        specs: 'Capacidad estática combinada de 24,000 TM con sistemas de medición, venteo y recirculación',
        specsEn: '24,000 MT combined static capacity with gauging, venting and recirculation',
        functionDesc: 'Acopio y acondicionamiento de lotes de exportación (10,000–15,000+ TM) de melaza y derivados.',
        functionDescEn: 'Staging and conditioning of 10,000–15,000+ MT export molasses and liquid parcels.',
        ownership: 'ED&F Man Liquid Products México',
        ownershipEn: 'ED&F Man Liquid Products México',
      },
      {
        system: 'Casa de Bombas de Desplazamiento Positivo',
        systemEn: 'Positive-Displacement Pump House',
        specs: 'Bombas industriales de engranes y tornillo diseñadas para fluidos de 1,000 a 15,000 cP',
        specsEn: 'Industrial gear and screw pumps engineered for 1,000–15,000 cP viscous fluids',
        functionDesc: 'Transferencia de alto caudal (200–400 TM/hr) hacia buque tanque y recirculación interna.',
        functionDescEn: 'High-rate marine transfer (200–400 MT/hr) and internal tank recirculation.',
        ownership: 'ED&F Man Liquid Products México',
        ownershipEn: 'ED&F Man Liquid Products México',
      },
      {
        system: 'Tuberías y Manifold hacia Muelle ASIPONA',
        systemEn: 'Quay Pipelines & Manifold',
        specs: 'Ductos dedicados de 8"–10" ANSI 150# con válvulas de cierre rápido y toma de aire para line blowing',
        specsEn: 'Dedicated 8"–10" ANSI 150# headers with quick-closing valves & air line-blowing tie-in',
        functionDesc: 'Enlace directo entre tanques (Área 8PaE) y muelle público ASIPONA.',
        functionDescEn: 'Direct link between Area 8PaE tanks and ASIPONA public quay.',
        ownership: 'ED&F Man (sobre muelle público ASIPONA)',
        ownershipEn: 'ED&F Man (over ASIPONA public quay)',
      },
      {
        system: 'Islas de Recepción Autotanque y Ferrocarril',
        systemEn: 'Road & Rail Tank-Car Reception Bays',
        specs: 'Descargaderos de pipas y espuela para carros tanque ferroviarios con báscula y muestreo °Brix',
        specsEn: 'Road tanker bays & rail tank-car spur with weighbridge and °Brix sampling',
        functionDesc: 'Abastecimiento continuo desde ingenios de Veracruz, Tabasco, Oaxaca y Chiapas.',
        functionDescEn: 'Continuous feedstock reception from regional sugar mills.',
        ownership: 'ED&F Man / Red Ferroviaria ASIPONA',
        ownershipEn: 'ED&F Man / ASIPONA Rail Grid',
      },
      {
        system: 'Diques de Contención y Control Ambiental',
        systemEn: 'Secondary Containment & Environmental Safety',
        specs: 'Diques impermeables, válvulas de cierre rápido y brigada coordinada con CUMAR',
        specsEn: 'Impervious containment bunds, quick-closing valves & CUMAR emergency coordination',
        functionDesc: 'Previene derrames hacia drenajes o río Coatzacoalcos y atiende emergencias operativas.',
        functionDescEn: 'Prevents river/drainage contamination and manages operational incidents.',
        ownership: 'ED&F Man / ASIPONA',
        ownershipEn: 'ED&F Man / ASIPONA',
      },
    ],
    productFichas: [
      {
        name: '3.1 Melaza de Caña / Mieles Incristalizables (Cane / Blackstrap Molasses)',
        nameEn: '3.1 Cane / Blackstrap Molasses',
        identityAndDescription:
          'Subproducto líquido viscoso de color pardo oscuro obtenido de la cristalización del azúcar de caña. Especificaciones típicas: 79.5°–85.0° Brix; Azúcares Totales como Invertidos (TSAI): 46%–52%; gravedad específica: 1.38–1.43 g/cm³ @ 20 °C; viscosidad dinámica: 3,000–15,000 cP; humedad: 18%–24%.',
        identityAndDescriptionEn:
          'Dark viscous liquid co-product of cane sugar crystallization. Typical specs: 79.5°–85.0° Brix; Total Sugars as Invert (TSAI) 46%–52%; specific gravity 1.38–1.43 g/cm³ @ 20 °C; viscosity 3,000–15,000 cP; moisture 18%–24%.',
        maritimeAndLandHandling:
          'Bombeo exclusivo mediante bombas de desplazamiento positivo (engranes/tornillo) manteniendo temperatura ideal de transferencia entre 30 y 38 °C. Medición comercial oficial por Shore Tank Gauging combinado con Ullage a bordo del buque tanque y limpieza de ducto por line blowing.',
        maritimeAndLandHandlingEn:
          'Transferred exclusively via positive-displacement pumps at optimal 30–38 °C. Official custody transfer by Shore Tank Gauging reconciled with vessel Ullage plus compressed-air line blowing.',
        qualityRestrictionsAndRisks:
          'Riesgo crítico de fermentación espontánea, formación de espuma densa y generación de dióxido de carbono (CO₂) si supera 40–45 °C o entra en contacto con agua dulce/lluvia. Alto riesgo de asfixia por desplazamiento de oxígeno en espacios confinados (tanques y cuartos de bombas).',
        qualityRestrictionsAndRisksEn:
          'Critical risk of spontaneous fermentation, heavy foaming and CO₂ generation if heated >40–45 °C or exposed to water/rain. Severe asphyxiation hazard from oxygen displacement in confined tank/pump spaces.',
        regulatoryBacking:
          'MARPOL Anexo II / Código IBC (cuando aplique clasificación de mezcla), Aduana Marítima ANAM y certificaciones sanitarias/exportación SENASICA / SADER.',
        regulatoryBackingEn:
          'MARPOL Annex II / IBC Code, ANAM Maritime Customs and SENASICA / SADER export health certifications.',
      },
      {
        name: '3.2 Productos Líquidos Derivados de Mieles y Suplementos Líquidos Pecuarios',
        nameEn: '3.2 Molasses-Derived Liquid Products & Liquid Feed Supplements',
        identityAndDescription:
          'Mezclas líquidas formuladas a base de melaza (Liquid Feed Supplements / Molasses Blends) enriquecidas con urea líquida, proteínas solubles y minerales para nutrición animal. Densidad: 1.25–1.38 g/cm³; viscosidad: 1,000–6,000 cP.',
        identityAndDescriptionEn:
          'Formulated molasses-based liquid feed blends enriched with liquid urea, soluble proteins and minerals for livestock nutrition. Density 1.25–1.38 g/cm³; viscosity 1,000–6,000 cP.',
        maritimeAndLandHandling:
          'Requiere recirculación periódica en tanque para conservar homogeneidad de la suspensión/mezcla y evitar estratificación o sedimentación antes del bombeo a buque o autotanque.',
        maritimeAndLandHandlingEn:
          'Requires routine tank recirculation to maintain blend homogeneity and prevent stratification or settling prior to vessel or road-tanker pumping.',
        qualityRestrictionsAndRisks:
          'Control analítico estricto de proteína equivalente, °Brix, pH y densidad; evitar contaminación cruzada con químicos industriales o agua para preservar inocuidad pecuaria.',
        qualityRestrictionsAndRisksEn:
          'Strict analytical verification of protein equivalent, °Brix, pH and density; prevent cross-contamination with industrial chemicals or water to preserve feed safety.',
        regulatoryBacking:
          'Regulación zoosanitaria SENASICA (SADER) para nutrición animal y cumplimiento aduanal ANAM.',
        regulatoryBackingEn:
          'SENASICA (SADER) animal feed sanitary regulations and ANAM customs clearance.',
      },
    ],
    nauticalParameters:
      'Operación marítima vinculada a Muelle 3A (longitud 120 m, calado de diseño 32 ft / 9.75 m) y Posición 6 (250 m, calado 32 ft / 9.75 m) de ASIPONA Coatzacoalcos, con acceso por canal fluvial de 37 ft / 11.28 m. Los calados permisibles se confirman mensualmente mediante boletín oficial de Capitanía de Puerto.',
    nauticalParametersEn:
      'Marine loading linked to ASIPONA Coatzacoalcos Berth 3A (120 m quay, 32 ft / 9.75 m design draft) and Berth 6 (250 m, 32 ft / 9.75 m draft), accessed via the 37 ft / 11.28 m river channel. Allowable drafts verified monthly by Harbor Master.',
    nauticalHighlights: [
      'Atraque de buques tanque para embarques consolidados de 10,000 a 15,000+ TM.',
      'Revisión obligatoria de tanques de carga limpios y 100% libres de agua previa a conexión.',
      'Prohibido sobrecalentar serpientes de tanques del buque por encima de 40–45 °C.',
    ],
    nauticalHighlightsEn: [
      'Tanker berthing for consolidated 10,000–15,000+ MT molasses export stems.',
      'Mandatory clean & 100% water-free cargo tank inspection prior to hookup.',
      'Vessel tank heating coils must never exceed 40–45 °C.',
    ],
    ratesIntro:
      'Rendimientos de bombeo de referencia desde los Tanques No. 1 y No. 2 de ED&F Man (sujetos a temperatura del producto, °Brix, viscosidad real y contrapresión del buque):',
    ratesIntroEn:
      'Reference export pumping rates from ED&F Man Tanks No. 1 & No. 2 (dependent on cargo temperature, °Brix, actual viscosity and ship backpressure):',
    operationalRates: [
      {
        product: 'Melaza de Caña / Mieles Incristalizables',
        productEn: 'Cane / Blackstrap Molasses',
        densityOrStowage: '1.38–1.43 g/cm³ (3,000–15,000 cP)',
        rateRange: '200 – 350 TM/hr',
        dailyReference: '4,800 – 8,000 TM/día',
        dailyReferenceEn: '4,800 – 8,000 MT/day',
        determinants: 'Temperatura ideal 30–38 °C, grado °Brix (79.5°–85.0°), contrapresión en manifold y control de espuma.',
        determinantsEn: 'Optimal 30–38 °C cargo temperature, °Brix (79.5°–85.0°), manifold backpressure and foam management.',
      },
      {
        product: 'Derivados Líquidos y Mezclas Pecuarias',
        productEn: 'Liquid Derivatives & Feed Blends',
        densityOrStowage: '1.25–1.38 g/cm³ (1,000–6,000 cP)',
        rateRange: '250 – 400 TM/hr',
        dailyReference: '6,000 – 9,000 TM/día',
        dailyReferenceEn: '6,000 – 9,000 MT/day',
        determinants: 'Menor viscosidad relativa, homogeneización previa en tanque y capacidad de venteo del buque.',
        determinantsEn: 'Lower relative viscosity, pre-loading tank recirculation and ship tank venting capacity.',
      },
    ],
    turnaroundOptimizationFactors: [
      'Asegurar inspección y aprobación inmediata de tanques del buque (Tank Inspection) al momento de la libre plática para evitar retrasos de conexión.',
      'Confirmar temperatura óptima del lote (30–38 °C) en tanques de tierra antes del atraque para arrancar a caudal pleno sin elevar viscosidad.',
      'Planificar el volumen de espuma y venteo de tanques del buque para evitar reducciones bruscas de caudal en el último 15% de llenado.',
      'Coordinar con anticipación el soplado de línea (Line Blowing), mediciones conjuntas Shore Tank Gauging / Ullage y documentación SENASICA/ANAM.',
    ],
    turnaroundOptimizationFactorsEn: [
      'Complete independent Tank Inspection immediately upon free pratique to avoid hookup delays.',
      'Pre-condition shore tank parcel to 30–38 °C prior to berthing for immediate full-rate pumping.',
      'Manage vessel tank venting and foaming allowance during final 15% topping-off.',
      'Pre-coordinate compressed-air Line Blowing, joint Shore Tank/Ullage gauging and SENASICA/ANAM export docs.',
    ],
    schedules: [
      {
        concept: 'Operación Marítima (Buque-Tierra)',
        conceptEn: 'Marine Operations (Ship-Shore)',
        regime: '24 horas / 365 días en 3 turnos continuos: 00:00–08:00, 08:00–16:00 y 16:00–24:00 hrs.',
        regimeEn: '24/365 across 3 continuous shifts: 00:00–08:00, 08:00–16:00 & 16:00–24:00 hrs.',
      },
      {
        concept: 'Temporada de Zafra (Picos de Recepción)',
        conceptEn: 'Harvest Peak Season (Zafra)',
        regime: 'Ventanas extendidas de recepción terrestre y ferroviaria para soportar consolidación de embarques de exportación.',
        regimeEn: 'Extended road and rail reception windows supporting peak harvest export stems.',
      },
      {
        concept: 'Horario Administrativo y Documental',
        conceptEn: 'Administrative & Documentation Hours',
        regime: 'Lunes a viernes 08:30–17:30 hrs (operación marítima continua 24/7 durante escala de buque).',
        regimeEn: 'Monday–Friday 08:30–17:30 hrs (24/7 marine loading supervision during vessel calls).',
      },
      {
        concept: 'Recepción Autotanques y Ferrocarril',
        conceptEn: 'Road & Rail Tank-Car Reception',
        regime: 'Programación continua de pipas y carros tanque conforme a citas de patio, báscula y horario ANAM.',
        regimeEn: 'Scheduled road tanker and rail tank-car slots aligned with yard weighbridge and ANAM gates.',
      },
      {
        concept: 'Comité de Operaciones ASIPONA',
        conceptEn: 'ASIPONA Operations Committee',
        regime: 'Asignación de muelle y prioridad de atraque vía Comité de Operaciones con aviso VUMCE 48 h.',
        regimeEn: 'Berth allocation via ASIPONA Operations Committee with 48h VUMCE pre-arrival notice.',
      },
    ],
    pbipAndSecurity: {
      pbipLevel: 'Código PBIP / ISPS Nivel 1 activo (UN/LOCODE: MXCOA · ASIPONA Coatzacoalcos).',
      pbipLevelEn: 'ISPS / PBIP Level 1 active (UN/LOCODE: MXCOA · ASIPONA Coatzacoalcos).',
      accessAndInduction:
        'Acreditación previa en Plataforma de Identificación y Seguridad (PIS) de ASIPONA, Gafete Único ANAM, vigencia IMSS e inducción de seguridad en planta de ED&F Man.',
      accessAndInductionEn:
        'Prior ASIPONA PIS registration, ANAM Unified Badge, active IMSS coverage and ED&F Man facility safety induction.',
      ppeAndControls:
        'Casco con barbiquejo, lentes de seguridad, botas antiderrapantes con casquillo, chaleco de alta visibilidad y guantes impermeables obligatorios en zona de manifold y válvulas. Medición atmosférica (O₂/CO₂) estricta antes de entrar a cualquier espacio confinado.',
      ppeAndControlsEn:
        'Hard hat, safety glasses, slip-resistant steel-toe boots, hi-vis vest and waterproof gloves at manifolds. Strict O₂/CO₂ atmospheric testing prior to any confined-space entry.',
      weatherRestrictions:
        'El bombeo en circuito cerrado tolera lluvia ligera manteniendo escotillas/tapas herméticas; sin embargo, toda transferencia suspende de inmediato ante tormenta eléctrica y cierre portuario por vientos de Norte.',
      weatherRestrictionsEn:
        'Closed-loop pumping tolerates light rain with watertight tank hatches; all transfers halt immediately during lightning storms and Norte port closures.',
      emergencyProcedures:
        'Contención en diques impermeables, cierre inmediato mediante válvulas de cierre rápido en muelle y casa de bombas, control de derrame viscoso sin lavado al río y activación coordinada con CUMAR y ASIPONA.',
      emergencyProceduresEn:
        'Impervious bund containment, rapid shutoff via quick-closing manifold/pump valves, dry viscous spill recovery (no river washdown) and CUMAR / ASIPONA emergency coordination.',
    },
    tariffIntro:
      'Estructura tarifaria portuaria ASIPONA Coatzacoalcos ejercicio 2026 aplicable a escalas de melaza y líquidos agroindustriales en ED&F Man (cuotas públicas más IVA):',
    tariffIntroEn:
      'ASIPONA Coatzacoalcos 2026 port tariff reference for molasses & agro-liquid tanker calls at ED&F Man (public dues plus VAT):',
    portTariffs: [
      ...ASIPONA_COA_COMMON_TARIFFS_2026,
      {
        concept: 'Muellaje Fluidos (Melaza y Líquidos)',
        conceptEn: 'Wharfage — Fluids (Molasses & Liquids)',
        rate: '$11.37 MXN / TM',
        unitAndPayment: 'Por tonelada métrica embarcada/desembarcada por muelle público. Pago a 3 días hábiles.',
        unitAndPaymentEn: 'Per metric ton handled across public quay. Payment due within 3 business days.',
      },
      {
        concept: 'Bombeo, Conexión y Almacenaje (ED&F Man)',
        conceptEn: 'Pumping, Hookup & Storage (ED&F Man)',
        rate: 'Cotización Directa',
        unitAndPayment: 'Condiciones contractuales privadas directamente con ED&F Man Liquid Products México.',
        unitAndPaymentEn: 'Private commercial agreement directly with ED&F Man Liquid Products México.',
      },
    ],
    quotationChecklist: [
      {
        title: '1. Buque Tanque, Capacidad y Adecuación a Melaza',
        titleEn: '1. Tanker Suitability & Capacity',
        detail: 'Confirmar eslora, manga, calado (Muelle 3A 120 m / Posición 6 250 m; calado 32 ft), recubrimiento de tanques apto para melaza, conexiones 8"–10" ANSI 150# y capacidad de calentamiento controlada.',
        detailEn: 'Confirm LOA, beam, draft (Berth 3A 120 m / Berth 6 250 m; 32 ft draft), molasses-compatible tank coatings, 8"–10" ANSI 150# manifold and controlled heating coils.',
      },
      {
        title: '2. Especificación de Lote y Calidad (°Brix / TSAI)',
        titleEn: '2. Parcel Specification (°Brix / TSAI)',
        detail: 'Definir volumen de embarque (10,000–15,000+ TM), rango °Brix (79.5°–85.0°), densidad (1.38–1.43 g/cm³), temperatura de bombeo y nominación de inspector independiente.',
        detailEn: 'Define stem volume (10,000–15,000+ MT), °Brix range (79.5°–85.0°), density (1.38–1.43 g/cm³), pumping temperature and independent surveyor nomination.',
      },
      {
        title: '3. Protocolo de Medición y Permisos de Exportación',
        titleEn: '3. Gauging Protocol & Export Clearances',
        detail: 'Confirmar base contractual de cantidad (Shore Tank Gauging vs Ullage), soplado de línea (Line Blowing) y gestión oportuna de certificados SENASICA/SADER y pedimento ANAM.',
        detailEn: 'Confirm contractual quantity basis (Shore Tank vs Ullage), Line Blowing procedure and timely SENASICA/SADER & ANAM export documentation.',
      },
      {
        title: '4. Asignación de Costos en PDA 2026',
        titleEn: '4. 2026 PDA Cost Allocation',
        detail: 'Especificar pagador (armador vs fletador/embarcador) para derechos ASIPONA (Puerto, Atraque, Muellaje Fluidos $11.37 MXN/TM), practicaje, remolque, lanchaje y servicios de terminal ED&F Man.',
        detailEn: 'Clarify payer split (Owner vs Charterer/Shipper) for ASIPONA dues (Port, Dockage, Fluids Wharfage $11.37 MXN/MT), pilotage, towage, launch and ED&F Man terminal fees.',
      },
    ],
  },

  'conc-iamg': {
    documentBadge: 'Investigación Exhaustiva Naviera y Operativa · Verificada PDF',
    documentBadgeEn: 'Exhaustive Maritime & Operational Research · Verified PDF',
    title: 'Ingeniería Avanzada en Manejo de Graneles y Diseños Estructurales, S.A. de C.V. (ASIPONA Coatzacoalcos)',
    titleEn: 'Ingeniería Avanzada en Manejo de Graneles y Diseños Estructurales, S.A. de C.V. (ASIPONA Coatzacoalcos)',
    subtitle: 'Terminal Marítima Especializada de Almacenaje y Manejo Mecanizado de Granel Agrícola',
    subtitleEn: 'Specialized Maritime Storage & Mechanized Agricultural Bulk Handling Terminal',
    verifiedFromPdf: true,
    metadata: [
      {
        label: 'Razón Social Exacta',
        labelEn: 'Exact Legal Entity',
        value: 'Ingeniería Avanzada en Manejo de Graneles y Diseños Estructurales, S.A. de C.V.',
      },
      {
        label: 'Código OMI / GISIS',
        labelEn: 'IMO / GISIS Code',
        value: 'MXCOA-0084 (UN/LOCODE: MXCOA)',
      },
      {
        label: 'Figura Jurídica',
        labelEn: 'Legal Figure',
        value: 'Cesionario — Terminal marítima de almacenaje y manejo de granel agrícola',
        valueEn: 'Concessionaire — Maritime agricultural bulk storage & handling terminal',
      },
      {
        label: 'Coordenadas GISIS',
        labelEn: 'GISIS Coordinates',
        value: "18° 09' 30\" N, 094° 24' 30\" W",
      },
      {
        label: 'Teléfonos de Terminal',
        labelEn: 'Terminal Phones',
        value: '(921) 21 27211 / 27575 / 20164',
      },
      {
        label: 'Contacto en Comité',
        labelEn: 'Operations Committee Contact',
        value: 'Alejandro García (Comité de Operaciones ASIPONA)',
      },
      {
        label: 'Recinto Portuario',
        labelEn: 'Port Enclosure',
        value: 'ASIPONA Coatzacoalcos (352.01 ha)',
      },
      {
        label: 'Fecha de Emisión',
        labelEn: 'Issue Date',
        value: 'Noviembre de 2026 · Auditado SEMAR 1T 2025',
        valueEn: 'November 2026 · SEMAR Q1 2025 Audited',
      },
    ],
    executiveSummary:
      'Ingeniería Avanzada en Manejo de Graneles y Diseños Estructurales, S.A. de C.V. (código OMI/GISIS MXCOA-0084; listada en informes SEMAR 1T 2025 como "INGENIERIA AVANZADA") es un cesionario especializado en almacenaje y descarga mecanizada de granel agrícola dentro del Recinto Portuario de ASIPONA Coatzacoalcos (352.01 ha). Destaca por rendimientos oficiales auditados por SEMAR de 187.0 TM/h THBM y 208.0 TM/h THBO, su capacidad comprobada para descargar simultáneamente hasta 3 tipos distintos de granos desde un mismo buque hacia tráilers, furgones de ferrocarril y bodegas, y su plan de expansión 2025 con la Quinta Bodega de 5,000 m² / 9,500 TM (MIA 30VE2025ID004).',
    executiveSummaryEn:
      'Ingeniería Avanzada en Manejo de Graneles y Diseños Estructurales, S.A. de C.V. (IMO/GISIS MXCOA-0084; reported by SEMAR Q1 2025 as "INGENIERIA AVANZADA") is a specialized agricultural bulk concessionaire inside ASIPONA Coatzacoalcos (352.01 ha). It delivers SEMAR-audited throughput of 187.0 MT/h THBM and 208.0 MT/h THBO, proven simultaneous discharge of up to 3 distinct grain types from a single vessel to trucks, railcars and warehouses, and a 2025 expansion adding a Fifth Warehouse of 5,000 m² / 9,500 MT (MIA 30VE2025ID004).',
    verificationNotice:
      'Aviso de rigor documental: La empresa NO utiliza oficialmente la sigla "IAMG"; en registros SEMAR 1T 2025 figura como "INGENIERIA AVANZADA". Toda la ficha separa estrictamente los hechos verificados en fuentes primarias (OMI/GISIS, SEMAR, SEMARNAT, ASIPONA) de los parámetros técnicos privados que deben confirmarse directamente con el operador antes de emitir una cotización vinculante.',
    verificationNoticeEn:
      'Documentary accuracy notice: The company does NOT officially use the acronym "IAMG"; in SEMAR Q1 2025 statistics it appears as "INGENIERIA AVANZADA". This dossier strictly separates primary-source verified facts (IMO/GISIS, SEMAR, SEMARNAT, ASIPONA) from private technical specs requiring direct operator confirmation before binding quotes.',
    portPositioning:
      'Especialista en mecanización portuaria de granel agrícola en ASIPONA Coatzacoalcos, combinando infraestructura de bandas transportadoras directas a bodega (inauguradas en febrero de 2012 con el B/M Chios Wind de 31,000 TM) con evacuación simultánea hacia autotransporte y ferrocarril del recinto. Su expansión en trámite (Quinta Bodega 5,000 m² / 9,500 TM, Gaceta SEMARNAT enero 2025) consolida su competitividad en la recepción de granos y pastas oleaginosas en el Golfo Sur.',
    portPositioningEn:
      'Agricultural bulk mechanization specialist at ASIPONA Coatzacoalcos combining direct-to-warehouse conveyor infrastructure (commissioned Feb 2012 with MV Chios Wind, 31,000 MT) and concurrent truck/rail dispatch, strengthened by its 2025 Fifth Warehouse expansion (5,000 m² / 9,500 MT, SEMARNAT Gazette Jan 2025).',
    maritimeChainSolutions: [
      {
        actor: 'Armadores y Fletadores de Graneleros Agrícolas',
        actorEn: 'Agricultural Bulk Carrier Owners & Charterers',
        solution:
          'Descarga auditada por SEMAR 1T 2025 en 187.0 THBM / 208.0 THBO con capacidad comprobada de segregar y descargar simultáneamente hasta 3 tipos distintos de granos desde un mismo buque.',
        solutionEn:
          'SEMAR Q1 2025 audited performance at 187.0 THBM / 208.0 THBO with proven ability to discharge up to 3 separate grain grades simultaneously from one vessel.',
      },
      {
        actor: 'Importadores de Granos y Sector Pecuario / Alimentario',
        actorEn: 'Grain Importers & Feed / Agri-Food Sector',
        solution:
          'Red de bodegas cubiertas (Bodegas 1 a 4 confirmadas, incluyendo Bodega No. 3 de 3,836 m² / 10,500 TM y proyecto Quinta Bodega de 5,000 m² / 9,500 TM) para resguardo libre de humedad en clima tropical.',
        solutionEn:
          'Covered warehouse network (Warehouses 1–4 confirmed, including Warehouse 3 at 3,836 m² / 10,500 MT plus planned Fifth Warehouse 5,000 m² / 9,500 MT) protecting grain against tropical rainfall.',
      },
      {
        actor: 'Operadores Terrestres y Ferroviarios',
        actorEn: 'Road & Rail Operators',
        solution:
          'Flujo paralelo directo del muelle hacia tráilers, furgones de ferrocarril y bodegas cubiertas, minimizando dobles maniobras y acelerando el desalojo del recinto fiscal.',
        solutionEn:
          'Parallel quay-to-truck, railcar and covered warehouse dispatch reducing double-handling and expediting bonded yard clearance.',
      },
      {
        actor: 'Agencias Navieras (ISS Marine Services — OPA / Husbandry)',
        actorEn: 'Shipping Agencies (ISS Marine Services — OPA / Husbandry)',
        solution:
          'Base auditable para actuar como Owner’s Protecting Agent (OPA) en fletamentos FIOST, auditando el Statement of Facts (SOF) frente a los benchmarks oficiales 187–208 TM/h y coordinando Draft Survey y SENASICA.',
        solutionEn:
          'Auditable benchmark enabling Owner’s Protecting Agent (OPA) services under FIOST charters—auditing SOF against 187–208 MT/h official rates alongside Draft Survey and SENASICA.',
      },
    ],
    capacityAndSpecializations: [
      {
        component: 'Inversión Histórica — Banda a Bodega No. 3 (Feb 2012)',
        componentEn: 'Historical Investment — Warehouse 3 Conveyor (Feb 2012)',
        specification: '$10,000,000 MXN en sistema mecanizado de bandas directo a Bodega No. 3 (inaugurado con B/M Chios Wind, 31,000 TM)',
        specificationEn: '$10,000,000 MXN mechanized conveyor directly feeding Warehouse No. 3 (commissioned with MV Chios Wind, 31,000 MT)',
        advantage: 'Descarga directa buque-bodega reduciendo exposición a humedad y congestión vehicular en el delantal.',
        advantageEn: 'Direct vessel-to-warehouse transfer cutting moisture exposure and quay apron truck congestion.',
      },
      {
        component: 'Antecedente de Expansión AIEVAC',
        componentEn: 'AIEVAC Expansion Milestone',
        specification: '$19,000,000 MXN destinados a infraestructura de bodega adicional dentro del recinto',
        specificationEn: '$19,000,000 MXN invested in additional covered warehouse capacity inside the port',
        advantage: 'Incrementó la capacidad estática cubierta (Bodegas 1 a 4 confirmadas) para lotes multi-producto.',
        advantageEn: 'Expanded covered static capacity (Warehouses 1–4 confirmed) for multi-commodity parcels.',
      },
      {
        component: 'Proyecto Quinta Bodega 2025 (MIA 30VE2025ID004)',
        componentEn: '2025 Fifth Warehouse Project (MIA 30VE2025ID004)',
        specification: 'Gaceta SEMARNAT 28 enero 2025: Quinta Bodega de 5,000 m² / 9,500 TM + patio de maniobras, cobertizo y caseta',
        specificationEn: 'SEMARNAT Gazette Jan 28, 2025: Fifth Warehouse 5,000 m² / 9,500 MT + yard, canopy & gatehouse',
        advantage: 'Amplía la capacidad de almacenamiento cubierto y la fluidez de despacho en picos de importación agrícola.',
        advantageEn: 'Expands covered storage and dispatch fluidity during agricultural import peaks.',
      },
      {
        component: 'Capacidad Operativa Multi-Grano',
        componentEn: 'Multi-Grain Simultaneous Discharge',
        specification: 'Descarga simultánea comprobada de hasta 3 tipos distintos de granos hacia tráilers, ferrocarril y bodegas',
        specificationEn: 'Proven simultaneous discharge of up to 3 grain types to trucks, railcars and warehouses',
        advantage: 'Reduce estadía total en buques graneleros con múltiples lotes consignados a distintos receptores.',
        advantageEn: 'Cuts vessel stay on multi-parcel grain carriers consigned to different receivers.',
      },
    ],
    ownInfrastructure:
      'Bodegas cubiertas 1 a 4 confirmadas en operación —destacando Bodega No. 3 (3,836 m² en Reglas de Operación ASIPONA; 10,500 TM de capacidad histórica en PMDP para granel/pasta de soya)— más sistema mecanizado de bandas transportadoras directo a Bodega No. 3 y proyecto Quinta Bodega 2025 (5,000 m² / 9,500 TM, patio de maniobras, cobertizo y caseta bajo MIA 30VE2025ID004).',
    ownInfrastructureEn:
      'Confirmed Warehouses 1–4 in operation—featuring Warehouse No. 3 (3,836 m² in ASIPONA Operating Rules; 10,500 MT historical PMDP capacity for grain/soybean meal)—plus direct mechanized belt conveyor to Warehouse 3 and 2025 Fifth Warehouse project (5,000 m² / 9,500 MT, yard, canopy & gatehouse under MIA 30VE2025ID004).',
    sharedInfrastructure:
      'Muelle público compartido administrado por ASIPONA Coatzacoalcos (recinto total de 352.01 ha), canal de acceso y dársena de ciaboga, red ferroviaria interior y vialidades de acceso al recinto fiscal ANAM.',
    sharedInfrastructureEn:
      'Shared public quay administered by ASIPONA Coatzacoalcos (352.01 ha total enclosure), river access channel & turning basin, internal port rail spur and ANAM bonded road accesses.',
    verifiedPerimeterTable: [
      {
        parameter: 'Bodega No. 3 (Superficie y Capacidad)',
        parameterEn: 'Warehouse No. 3 (Area & Capacity)',
        evidence: '3,836 m² (Reglas de Operación ASIPONA) · 10,500 TM granel/pasta de soya (PMDP histórico)',
        evidenceEn: '3,836 m² (ASIPONA Operating Rules) · 10,500 MT grain/soybean meal (historical PMDP)',
        sourceStatus: 'Confirmado en fuentes oficiales',
        sourceStatusEn: 'Confirmed in official sources',
      },
      {
        parameter: 'Bodegas 1 a 4',
        parameterEn: 'Warehouses 1 to 4',
        evidence: 'Confirmadas en operación por el cesionario dentro del recinto ASIPONA',
        evidenceEn: 'Confirmed operational by concessionaire inside ASIPONA enclosure',
        sourceStatus: 'Confirmado',
        sourceStatusEn: 'Confirmed',
      },
      {
        parameter: 'Quinta Bodega (Proyecto 2025)',
        parameterEn: 'Fifth Warehouse (2025 Project)',
        evidence: '5,000 m² / 9,500 TM + patio de maniobras, cobertizo y caseta · MIA 30VE2025ID004 (Gaceta SEMARNAT 28 ene 2025)',
        evidenceEn: '5,000 m² / 9,500 MT + yard, canopy & gatehouse · MIA 30VE2025ID004 (SEMARNAT Gazette Jan 28, 2025)',
        sourceStatus: 'Confirmado (en trámite/desarrollo)',
        sourceStatusEn: 'Confirmed (filed/development)',
      },
      {
        parameter: 'Muelle y Carga Admisible del Delantal',
        parameterEn: 'Quay & Apron Bearing Load',
        evidence: 'Muelle público compartido ASIPONA; carga admisible estructural frente a Bodega 3 no publicada en fuentes abiertas',
        evidenceEn: 'Shared ASIPONA public berth; structural apron load rating opposite Warehouse 3 not publicly published',
        sourceStatus: 'Muelle confirmado / Carga por confirmar',
        sourceStatusEn: 'Quay confirmed / Load TBD',
      },
      {
        parameter: 'Ubicación y Protección PBIP (GISIS)',
        parameterEn: 'Location & ISPS Code (GISIS)',
        evidence: "Código OMI MXCOA-0084 · 18° 09' 30\" N, 094° 24' 30\" W · Práctica PBIP Nivel 3 acreditada el 24 oct 2023",
        evidenceEn: "IMO MXCOA-0084 · 18° 09' 30\" N, 094° 24' 30\" W · ISPS Level 3 drill accredited Oct 24, 2023",
        sourceStatus: 'Confirmado OMI / SEMAR',
        sourceStatusEn: 'Confirmed IMO / SEMAR',
      },
    ],
    cargoFlowPhases: [
      {
        phase: 'Etapa 1: Arribo, Libre Plática e Inspección Fitosanitaria',
        phaseEn: 'Stage 1: Arrival, Free Pratique & Phytosanitary Clearance',
        description:
          'Atraque en muelle público asignado ASIPONA, libre plática, inspección de bodegas y muestreo fitosanitario obligatorio SENASICA, más lectura de Draft Survey inicial.',
        descriptionEn:
          'Berthing at assigned ASIPONA public quay, free pratique, hold inspection & mandatory SENASICA phytosanitary sampling plus initial Draft Survey.',
        control: 'SENASICA · ANAM · Draft Survey inicial',
        controlEn: 'SENASICA · ANAM · Initial Draft Survey',
      },
      {
        phase: 'Etapa 2: Descarga Mecanizada Multi-Destino (Hasta 3 Granos)',
        phaseEn: 'Stage 2: Mechanized Multi-Destination Discharge (Up to 3 Grains)',
        description:
          'Extracción desde bodegas del buque hacia sistema mecanizado de bandas directo a Bodega No. 3 o tolvas de despacho directo a tráilers y furgones de ferrocarril, operando simultáneamente hasta 3 productos.',
        descriptionEn:
          'Discharge from vessel holds onto direct-to-Warehouse-3 belt conveyors or direct-delivery hoppers feeding trucks and railcars—supporting up to 3 simultaneous commodities.',
        control: 'Rendimiento auditado 187.0 THBM / 208.0 THBO · Cierre inmediato por lluvia',
        controlEn: 'Audited 187.0 THBM / 208.0 THBO · Immediate rain halt',
      },
      {
        phase: 'Etapa 3: Resguardo en Bodegas Cubiertas (1–4 + Proyecto 5ª)',
        phaseEn: 'Stage 3: Covered Warehouse Storage (W1–W4 + 5th Planned)',
        description:
          'Almacenaje segregado por grano/subproducto dentro de bodegas techadas con monitoreo de temperatura y humedad (crítico en DDGS y pasta de soya para prevenir autocalentamiento).',
        descriptionEn:
          'Segregated storage inside covered warehouses with temperature/moisture checks (critical on DDGS & soybean meal to prevent self-heating).',
        control: 'Control térmico · Segregación sanitaria · Inventario fiscal',
        controlEn: 'Thermal watch · Sanitary segregation · Bonded inventory',
      },
      {
        phase: 'Etapa 4: Limpieza Regla 100, Draft Survey Final y Evacuación',
        phaseEn: 'Stage 4: Rule 100 Cleanup, Final Draft Survey & Dispatch',
        description:
          'Cumplimiento obligatorio de Regla 100 ASIPONA (limpieza de muelle a lo largo de la eslora del buque y hasta 15 metros de ancho), cierre de Draft Survey final y despacho terrestre/ferroviario.',
        descriptionEn:
          'Mandatory ASIPONA Rule 100 quay sweeping (along full vessel LOA and 15 m apron width), final Draft Survey closure and road/rail dispatch.',
        control: 'Regla 100 (15 m) · Draft Survey final · Liberación ANAM',
        controlEn: 'Rule 100 (15 m) · Final Draft Survey · ANAM release',
      },
    ],
    equipmentTable: [
      {
        system: 'Sistema Mecanizado de Bandas Directo a Bodega No. 3',
        systemEn: 'Direct-to-Warehouse-3 Mechanized Conveyor',
        specs: 'Inversión $10,000,000 MXN (feb 2012), alimentación directa desde muelle hacia Bodega No. 3',
        specsEn: '$10,000,000 MXN system (Feb 2012) feeding directly from quay into Warehouse No. 3',
        functionDesc: 'Traslado continuo de granel agrícola reduciendo ciclos de camión en muelle.',
        functionDescEn: 'Continuous grain transfer reducing apron trucking cycles.',
        ownership: 'Ingeniería Avanzada (Confirmado)',
        ownershipEn: 'Ingeniería Avanzada (Confirmed)',
      },
      {
        system: 'Bodegas Cubiertas (No. 1 a 4 + Proyecto 5ª Bodega)',
        systemEn: 'Covered Warehouses (W1–W4 + Planned 5th)',
        specs: 'Bodega 3: 3,836 m² / 10,500 TM; Quinta Bodega 2025: 5,000 m² / 9,500 TM (MIA 30VE2025ID004)',
        specsEn: 'Warehouse 3: 3,836 m² / 10,500 MT; 2025 Fifth Warehouse: 5,000 m² / 9,500 MT (MIA 30VE2025ID004)',
        functionDesc: 'Almacenaje fiscal seco de maíz amarillo, sorgo, DDGS y pasta de soya.',
        functionDescEn: 'Dry bonded storage for yellow corn, sorghum, DDGS and soybean meal.',
        ownership: 'Ingeniería Avanzada (Cesionario)',
        ownershipEn: 'Ingeniería Avanzada (Concessionaire)',
      },
      {
        system: 'Grúas, Almejas y Tolvas de Descarga',
        systemEn: 'Cranes, Grabs & Discharge Hoppers',
        specs: 'Fabricante, modelo, capacidad en m³ y número exacto: No publicado en fuentes abiertas (confirmar con operador)',
        specsEn: 'Make, model, m³ grab capacity & exact count: Not published in open sources (confirm with operator)',
        functionDesc: 'Extracción desde bodegas de buque hacia bandas, tráilers y furgones ferroviarios.',
        functionDescEn: 'Vessel hold discharge into belts, trucks and railcars.',
        ownership: 'Buque / Operador (Especificación privada)',
        ownershipEn: 'Vessel / Operator (Private spec)',
      },
      {
        system: 'Básculas Camioneras / Ferroviarias',
        systemEn: 'Truck & Rail Weighbridges',
        specs: 'Capacidad nominal, marca y vigencia de calibración metrológica: No publicado en fuentes abiertas',
        specsEn: 'Rated capacity, make & calibration certificate: Not published in open sources',
        functionDesc: 'Pesaje fiscal de unidades de autotransporte y furgones de ferrocarril.',
        functionDescEn: 'Bonded weighing of road trucks and railcars.',
        ownership: 'Ingeniería Avanzada / Recinto ASIPONA',
        ownershipEn: 'Ingeniería Avanzada / ASIPONA Enclosure',
      },
      {
        system: 'Infraestructura de Muelle y Ferrocarril',
        systemEn: 'Public Quay & Rail Interface',
        specs: 'Muelle público ASIPONA (eslora diseño recinto hasta 295 m, manga 33 m; calados históricos 35\'–38\'00")',
        specsEn: 'Shared ASIPONA public berth (enclosure design up to 295 m LOA, 33 m beam; historical drafts 35\'–38\'00")',
        functionDesc: 'Posición de atraque compartida y enlace a red ferroviaria del puerto.',
        functionDescEn: 'Shared berthing position and port rail spur connection.',
        ownership: 'ASIPONA Coatzacoalcos (Pública)',
        ownershipEn: 'ASIPONA Coatzacoalcos (Public)',
      },
    ],
    productSeparationNote: {
      documented:
        'Productos documentados con buque comprobado (B/M Chios Wind, 31,000 TM) y registros operativos de la terminal: Maíz amarillo, Sorgo, DDG / DDGS y Pasta de soya.',
      documentedEn:
        'Commodities documented with verified vessel call (MV Chios Wind, 31,000 MT) and terminal records: Yellow corn, Sorghum, DDG / DDGS and Soybean meal.',
      declaredCategory:
        'Categoría oficial del cesionario: Terminal marítima de almacenaje y manejo de granel agrícola (OMI MXCOA-0084).',
      declaredCategoryEn:
        'Official concessionaire scope: Maritime agricultural bulk storage and handling terminal (IMO MXCOA-0084).',
      unverifiedPortProducts:
        'Productos operados en el puerto de Coatzacoalcos SIN vínculo documental comprobado con esta terminal (no atribuir sin confirmación): Trigo, frijol de soya entero, fertilizantes químicos (urea, DAP, MAP, sulfato de amonio), azufre sólido, roca fosfórica y coque de petróleo.',
      unverifiedPortProductsEn:
        'Other Coatzacoalcos port cargoes WITHOUT verified documentary link to this terminal (do not assume without operator confirmation): Wheat, whole soybeans, chemical fertilizers (urea/DAP/MAP/ammonium sulfate), solid sulfur, phosphate rock and petcoke.',
    },
    productFichas: [
      {
        name: '3.1 Maíz Amarillo a Granel (Documentado · B/M Chios Wind)',
        nameEn: '3.1 Bulk Yellow Corn (Documented · MV Chios Wind)',
        identityAndDescription:
          'A) Identidad y parámetros físicos: Grano cereal agrícola a granel. Densidad aparente típica: 0.72–0.76 TM/m³; factor de estiba: 1.31–1.39 m³/TM; humedad comercial de referencia: ≤14.0–14.5%. Propenso a corrimiento si no se nivela correctamente.',
        identityAndDescriptionEn:
          'A) Identity & physical specs: Bulk agricultural cereal grain. Typical bulk density 0.72–0.76 MT/m³; stowage factor 1.31–1.39 m³/MT; commercial moisture ≤14.0–14.5%. Shifting hazard if untrimmed.',
        maritimeAndLandHandling:
          'B) Manejo marítimo y terrestre: Descarga con grúas/almejas hacia banda mecanizada a Bodega No. 3 o despacho directo a tráilers y furgones de ferrocarril. Suspensión inmediata y cierre de escotillas al primer indicio de lluvia.',
        maritimeAndLandHandlingEn:
          'B) Maritime & land handling: Crane/grab discharge onto direct-to-Warehouse-3 belt or direct truck/railcar dispatch. Immediate stop and hatch closing upon rain onset.',
        qualityRestrictionsAndRisks:
          'C) Calidad, restricciones y riesgos: Control estricto de humedad, grano quebrado, plagas cuarentenarias, aflatoxinas y polvo orgánico combustible (riesgo de explosión de polvo en bandas/bodegas cerradas sin ventilación o limpieza).',
        qualityRestrictionsAndRisksEn:
          'C) Quality, restrictions & risks: Strict control of moisture, broken kernels, quarantine pests, aflatoxins and combustible organic grain dust.',
        regulatoryBacking:
          'D) Respaldo normativo: Código Internacional de Granos OMI (Res. MSC.23(59) / SOLAS Cap. VI Parte C), Certificación Fitosanitaria SENASICA y Reglas de Operación ASIPONA (Regla 100).',
        regulatoryBackingEn:
          'D) Regulatory backing: IMO International Grain Code (Res. MSC.23(59) / SOLAS Ch. VI Part C), SENASICA Phytosanitary Clearance & ASIPONA Rule 100.',
      },
      {
        name: '3.2 Sorgo a Granel (Documentado)',
        nameEn: '3.2 Bulk Sorghum (Documented)',
        identityAndDescription:
          'A) Identidad y parámetros físicos: Grano cereal de tamaño menor y alta fluidez. Densidad aparente: 0.70–0.75 TM/m³; factor de estiba: 1.33–1.43 m³/TM; humedad comercial: ≤14.0%. Genera alta nube de polvo fino durante la caída en tolvas.',
        identityAndDescriptionEn:
          'A) Identity & physical specs: Free-flowing small cereal grain. Bulk density 0.70–0.75 MT/m³; stowage factor 1.33–1.43 m³/MT; moisture ≤14.0%. High fine-dust generation during hopper discharge.',
        maritimeAndLandHandling:
          'B) Manejo marítimo y terrestre: Descarga mecanizada a bodega cubierta o despacho paralelo a tráilers/ferrocarril, utilizando almejas bien selladas para evitar derrame de grano menudo en el delantal del muelle.',
        maritimeAndLandHandlingEn:
          'B) Maritime & land handling: Mechanized discharge to covered warehouse or parallel truck/rail dispatch using tight-sealing grabs to prevent quay spillage.',
        qualityRestrictionsAndRisks:
          'C) Calidad, restricciones y riesgos: Sensible a humedad, infestación de gorgojos/plagas y pérdidas por derrame; exige estricto barrido de muelle (Regla 100 hasta 15 m) y respirador de partículas para cuadrillas.',
        qualityRestrictionsAndRisksEn:
          'C) Quality, restrictions & risks: Moisture/weevil sensitivity and spillage losses; requires strict Rule 100 (15 m) quay sweeping and dust respirators.',
        regulatoryBacking:
          'D) Respaldo normativo: Código Internacional de Granos OMI (MSC.23(59) / SOLAS Cap. VI Parte C), inspección SENASICA y Regla 100 ASIPONA.',
        regulatoryBackingEn:
          'D) Regulatory backing: IMO International Grain Code (MSC.23(59)), SENASICA inspection & ASIPONA Rule 100.',
      },
      {
        name: '3.3 DDG / DDGS (Granos Secos de Destilería con Solubles · Documentado)',
        nameEn: '3.3 DDG / DDGS (Distillers Dried Grains with Solubles · Documented)',
        identityAndDescription:
          'A) Identidad y parámetros físicos: Subproducto proteico seco de la destilación de maíz/etanol. Densidad aparente baja: 0.45–0.58 TM/m³; factor de estiba alto: 1.72–2.22 m³/TM; humedad crítica típica: 10%–12%. Tendencia marcada a compactarse y formar puentes (bridging) en tolvas.',
        identityAndDescriptionEn:
          'A) Identity & physical specs: Dried corn ethanol co-product. Low bulk density 0.45–0.58 MT/m³; high stowage factor 1.72–2.22 m³/MT; typical moisture 10%–12%. Prone to caking and hopper bridging.',
        maritimeAndLandHandling:
          'B) Manejo marítimo y terrestre: Requiere tolvas con vibradores o asistencia mecánica para evitar obstrucciones y rendimiento reducido respecto al maíz; almacenamiento estricto en bodega techada y monitoreo de temperatura.',
        maritimeAndLandHandlingEn:
          'B) Maritime & land handling: Requires vibrated hoppers/mechanical flow assistance (lower discharge rate than corn), strict covered storage and temperature monitoring.',
        qualityRestrictionsAndRisks:
          'C) Calidad, restricciones y riesgos: Riesgo de autocalentamiento y combustión espontánea si el contenido de humedad/aceite excede límites o se compacta prolongadamente; alta sensibilidad a lluvia y degradación proteica.',
        qualityRestrictionsAndRisksEn:
          'C) Quality, restrictions & risks: Self-heating/spontaneous combustion risk if moisture/oil exceeds limits or stored compacted; severe rain sensitivity.',
        regulatoryBacking:
          'D) Respaldo normativo: Código IMSBC (evaluación de clase/riesgo de autocalentamiento según ficha del embarcador), SENASICA / SADER y control térmico en bodega.',
        regulatoryBackingEn:
          'D) Regulatory backing: IMSBC Code (self-heating verification per shipper declaration), SENASICA / SADER and warehouse thermal monitoring.',
      },
      {
        name: '3.4 Pasta de Soya a Granel (Documentado · Bodega No. 3 PMDP)',
        nameEn: '3.4 Bulk Soybean Meal (Documented · Warehouse No. 3 PMDP)',
        identityAndDescription:
          'A) Identidad y parámetros físicos: Harina/pasta resultante de la extracción de aceite de soya (Seed Cake). Densidad aparente: 0.60–0.68 TM/m³; factor de estiba: 1.47–1.67 m³/TM; humedad de referencia: ≤12.0%. Producto confirmado históricamente en Bodega No. 3 (10,500 TM PMDP).',
        identityAndDescriptionEn:
          'A) Identity & physical specs: Oil-extracted soybean meal (Seed Cake). Bulk density 0.60–0.68 MT/m³; stowage factor 1.47–1.67 m³/MT; moisture ≤12.0%. Historically confirmed in Warehouse No. 3 (10,500 MT PMDP).',
        maritimeAndLandHandling:
          'B) Manejo marítimo y terrestre: Descarga mediante almejas hacia tolvas con vibradores/bandas cerradas a Bodega No. 3 o despacho directo a tráilers/ferrocarril. Control riguroso de polvo fino y cero exposición a lluvia.',
        maritimeAndLandHandlingEn:
          'B) Maritime & land handling: Grab discharge to vibrated hoppers/enclosed belts feeding Warehouse 3 or direct trucks/railcars with strict dust and zero-rain controls.',
        qualityRestrictionsAndRisks:
          'C) Calidad, restricciones y riesgos: Riesgo de autocalentamiento (Seed Cake UN 1386 / UN 2217 si aceite/humedad superan umbrales IMSBC) y apelmazamiento; exige certificado de contenido de aceite y humedad previo al embarque y monitoreo de temperatura en bodegas del buque.',
        qualityRestrictionsAndRisksEn:
          'C) Quality, restrictions & risks: Self-heating risk (Seed Cake UN 1386 / UN 2217 if oil/moisture exceed IMSBC thresholds) and caking; requires pre-shipment oil/moisture certificate and hold temperature logs.',
        regulatoryBacking:
          'D) Respaldo normativo: Código IMSBC (SEED CAKE UN 1386 / UN 2217 o exención certificada), SENASICA y Reglas de Operación ASIPONA.',
        regulatoryBackingEn:
          'D) Regulatory backing: IMSBC Code (SEED CAKE UN 1386 / UN 2217 or certified exemption), SENASICA & ASIPONA Operating Rules.',
      },
    ],
    nauticalParameters:
      'Opera dentro del Recinto Portuario ASIPONA Coatzacoalcos (352.01 ha), con parámetros de diseño portuario hasta 295 m de eslora y 33 m de manga, y calados históricos de referencia entre 35\' y 38\'00" (Muelle 1: 37\', Muelle 2: 35\', tramo marginal de 506 m: 38\'00"). El calado oficial autorizado es variable y emitido mensualmente por la Capitanía de Puerto (confirmado en Comité de Operaciones feb 2024).',
    nauticalParametersEn:
      'Operates inside ASIPONA Coatzacoalcos Port Enclosure (352.01 ha), with port design envelope up to 295 m LOA and 33 m beam, and historical reference drafts between 35\' and 38\'00" (Berth 1: 37\', Berth 2: 35\', 506 m marginal quay: 38\'00"). Official allowable draft is variable and issued monthly by the Harbor Master (Feb 2024 Operations Committee).',
    nauticalHighlights: [
      'Regla 100 ASIPONA: limpieza obligatoria del muelle a lo largo de toda la eslora del buque y hasta 15 metros de ancho sobre el delantal.',
      'Calado oficial variable mensual emitido por Capitanía de Puerto (verificar siempre previo a fijación de carga máxima).',
      'Carga admisible estructural del delantal frente a Bodega No. 3 no publicada en fuentes abiertas — confirmar con ASIPONA/operador para grúas móviles pesadas.',
    ],
    nauticalHighlightsEn: [
      'ASIPONA Rule 100: mandatory quay cleaning along the entire vessel LOA and up to 15 meters apron width.',
      'Variable monthly official draft issued by Harbor Master — always verify prior to fixing max cargo intake.',
      'Structural apron bearing capacity opposite Warehouse 3 not publicly published — verify with ASIPONA/operator before deploying heavy mobile cranes.',
    ],
    ratesIntro:
      'Rendimientos oficiales auditados por SEMAR (1er Trimestre 2025) bajo la razón "INGENIERIA AVANZADA" junto con metas POA 2025/2026 y referencia histórica:',
    ratesIntroEn:
      'Official throughput rates audited by SEMAR (Q1 2025) under "INGENIERIA AVANZADA" alongside 2025/2026 POA targets and historical benchmark:',
    operationalRates: [
      {
        product: 'Granel Agrícola — Rendimiento Oficial THBM (SEMAR 1T 2025)',
        productEn: 'Agricultural Bulk — Official THBM Rate (SEMAR Q1 2025)',
        densityOrStowage: '0.45–0.76 TM/m³ (Maíz/Sorgo/DDGS/Pasta)',
        rateRange: '187.0 TM/h (THBM)',
        dailyReference: '~4,488 TM/día bruto en muelle',
        dailyReferenceEn: '~4,488 MT/day gross berth time',
        determinants: 'Toneladas por Hora Buque en Muelle (incluye esperas de libre plática, SENASICA/ANAM, lluvia y cambios de bodega).',
        determinantsEn: 'Metric Tons per Vessel-Hour at Berth (includes free pratique, SENASICA/ANAM, rain & hold shift delays).',
      },
      {
        product: 'Granel Agrícola — Rendimiento Oficial THBO (SEMAR 1T 2025)',
        productEn: 'Agricultural Bulk — Official THBO Rate (SEMAR Q1 2025)',
        densityOrStowage: 'Operación efectiva en gancho/banda',
        rateRange: '208.0 TM/h (THBO)',
        dailyReference: '~4,992 TM/día efectivo operativo',
        dailyReferenceEn: '~4,992 MT/day net operating time',
        determinants: 'Toneladas por Hora Buque en Operación; registros complementarios observados: 318.0 / 106.0 TM/h según grano.',
        determinantsEn: 'Metric Tons per Vessel-Hour in Operation; complementary observed records: 318.0 / 106.0 MT/h by commodity.',
      },
      {
        product: 'Metas POA 2025 / 2026 y Referencia Histórica',
        productEn: 'POA 2025/2026 Targets & Historical Reference',
        densityOrStowage: 'Ref. B/M Chios Wind: 31,000 TM',
        rateRange: '230 / 240 / 320 THBO (Metas POA)',
        dailyReference: '5,520 – 7,680 TM/día meta',
        dailyReferenceEn: '5,520 – 7,680 MT/day target',
        determinants: 'Sujeto a disponibilidad de banda a Bodega 3, flujo continuo de tráilers/ferrocarril y operación multi-grano.',
        determinantsEn: 'Driven by Warehouse 3 belt uptime, uninterrupted truck/rail fleet and multi-grain dispatch.',
      },
    ],
    turnaroundOptimizationFactors: [
      'Análisis de brecha THBM vs THBO: existe una pérdida operativa de 21.0 TM/h (~10.1% entre 208.0 THBO y 187.0 THBM) causada principalmente por tiempos de libre plática, trámites SENASICA/ANAM, interrupciones por lluvia, cambios de bodega y disponibilidad de flota terrestre/ferroviaria.',
      'Pre-gestionar permisos SENASICA y despacho anticipado ANAM 48 h antes del arribo para eliminar demoras al inicio de la descarga.',
      'Aprovechar la capacidad de descarga simultánea de hasta 3 tipos de granos combinando banda directa a Bodega No. 3 con flujo paralelo de tráilers y furgones.',
      'Garantizar monitoreo estrecho del Statement of Facts (SOF) para separar claramente demoras climáticas/aduanales del desempeño efectivo de maniobras.',
    ],
    turnaroundOptimizationFactorsEn: [
      'THBM vs THBO gap analysis: 21.0 MT/h (~10.1% spread between 208.0 THBO and 187.0 THBM) driven by free pratique, SENASICA/ANAM clearance, rain delays, hold shifts and inland fleet availability.',
      'Pre-file SENASICA and ANAM advance clearances 48h pre-ETA to eliminate first-shift idle time.',
      'Leverage simultaneous 3-grain discharge combining Warehouse 3 belt feed with parallel truck and railcar loading.',
      'Audit the Statement of Facts (SOF) rigorously to separate weather/customs stoppages from stevedoring performance.',
    ],
    schedules: [
      {
        concept: 'Operación Portuaria ASIPONA',
        conceptEn: 'ASIPONA Port Operations',
        regime: 'Recinto operativo 24/365 en 3 turnos (08:00–16:00, 16:00–24:00 y 00:00–08:00 hrs).',
        regimeEn: 'Port enclosure active 24/365 across 3 shifts (08:00–16:00, 16:00–24:00 & 00:00–08:00 hrs).',
      },
      {
        concept: 'Horarios Internos y Recargos del Operador',
        conceptEn: 'Internal Operator Shifts & Overtime',
        regime: 'Horarios específicos de bodega, turnos extraordinarios y recargos nocturnos/festivos: por confirmar directamente con el operador.',
        regimeEn: 'Specific warehouse hours, extraordinary shifts & night/holiday surcharges: confirm directly with operator.',
      },
      {
        concept: 'Comité de Operaciones ASIPONA',
        conceptEn: 'ASIPONA Operations Committee',
        regime: 'Representación confirmada por Alejandro García; asignación diaria de muelle público y prioridades de atraque.',
        regimeEn: 'Confirmed representation by Alejandro García; daily public berth allocation and priorities.',
      },
      {
        concept: 'Ventanas de Inspección SENASICA / ANAM',
        conceptEn: 'SENASICA / ANAM Inspection Windows',
        regime: 'Coordinación obligatoria de muestreo fitosanitario y módulo fiscal previa a liberación de cada lote agrícola.',
        regimeEn: 'Mandatory phytosanitary sampling and customs gate coordination prior to releasing each agricultural lot.',
      },
    ],
    pbipAndSecurity: {
      pbipLevel: 'Código OMI / GISIS MXCOA-0084 · Protección Marítima PBIP Nivel 1 ordinario; Práctica de Protección Nivel 3 acreditada el 24 de octubre de 2023.',
      pbipLevelEn: 'IMO / GISIS MXCOA-0084 · Standard ISPS Level 1; ISPS Level 3 Security Drill officially accredited October 24, 2023.',
      accessAndInduction:
        'Alta previa obligatoria en Plataforma de Identificación y Seguridad (PIS) de ASIPONA, Gafete Único ANAM, vigencia IMSS/SUA y registro de ingreso en caseta de vigilancia del cesionario.',
      accessAndInductionEn:
        'Mandatory ASIPONA PIS platform registration, ANAM Unified Badge, active IMSS coverage and concessionaire gatehouse check-in.',
      ppeAndControls:
        'Casco con barbiquejo, chaleco reflejante, botas de seguridad con casquillo, lentes cerrados y respirador contra polvo orgánico (grano/pasta de soya). Prohibido fumar o realizar trabajos en caliente por riesgo de explosión de polvo agrícola.',
      ppeAndControlsEn:
        'Hard hat with chinstrap, hi-vis vest, steel-toe boots, sealed safety glasses and organic grain-dust respirator. Strict ban on smoking and hot work due to combustible dust hazard.',
      weatherRestrictions:
        'Suspensión inmediata de apertura de bodegas y descarga ante lluvia o humedad crítica para proteger el granel agrícola; interrupción total de grúas y maniobras durante tormentas eléctricas y cierres por vientos de Norte.',
      weatherRestrictionsEn:
        'Immediate hatch closure and discharge stop during rain or high humidity; full crane/stevedoring halt during lightning storms and Norte port closures.',
      emergencyProcedures:
        'Protocolo de protección PBIP (acreditado Nivel 3), control de incendios en polvo orgánico/bodegas (evitar chorros directos que suspendan nube de polvo), limpieza Regla 100 y coordinación directa con CUMAR y ASIPONA.',
      emergencyProceduresEn:
        'Accredited Level 3 ISPS protocol, combustible organic-dust fire response (avoiding direct streams that disperse dust clouds), Rule 100 spill cleanup and CUMAR/ASIPONA command.',
    },
    tariffIntro:
      'Tarifas portuarias públicas ASIPONA Coatzacoalcos ejercicio 2026 aplicables a buques graneleros agrícolas (cuotas públicas más IVA; maniobras privadas bajo cotización directa):',
    tariffIntroEn:
      'Public ASIPONA Coatzacoalcos 2026 port tariffs for agricultural bulk carriers (public dues plus VAT; private terminal handling by direct quote):',
    portTariffs: [
      ...ASIPONA_COA_COMMON_TARIFFS_2026,
      {
        concept: 'Muellaje Graneles Agrícolas',
        conceptEn: 'Wharfage — Agricultural Bulk',
        rate: '$12.12 MXN / TM',
        unitAndPayment: 'Por tonelada métrica operada en muelle público ASIPONA. Pago a 3 días hábiles.',
        unitAndPaymentEn: 'Per metric ton handled across public ASIPONA quay. Payment due within 3 business days.',
      },
      {
        concept: 'Maniobras, Bandas y Almacenaje (Ingeniería Avanzada)',
        conceptEn: 'Stevedoring, Belts & Storage (Ingeniería Avanzada)',
        rate: 'Cotización Privada',
        unitAndPayment: 'Cotización directa con Ingeniería Avanzada: Tel. (921) 21 27211 / 27575 / 20164.',
        unitAndPaymentEn: 'Direct private quote with Ingeniería Avanzada: Tel. (921) 21 27211 / 27575 / 20164.',
      },
    ],
    quotationChecklist: [
      {
        title: '1. Confirmar Calado Mensual y Muelle Público Asignado',
        titleEn: '1. Confirm Monthly Draft & Assigned Public Berth',
        detail: 'Verificar boletín mensual de calados de Capitanía de Puerto (histórico 35\'–38\'00") y posición asignada frente a Bodega No. 3 o muelle disponible en Comité ASIPONA.',
        detailEn: 'Verify monthly Harbor Master draft bulletin (historical 35\'–38\'00") and berth position assigned opposite Warehouse 3 via ASIPONA Committee.',
      },
      {
        title: '2. Producto Exacto y Requisitos SENASICA / IMSBC',
        titleEn: '2. Exact Commodity & SENASICA / IMSBC Rules',
        detail: 'Confirmar si se trata de maíz amarillo, sorgo, DDGS o pasta de soya (y verificar factibilidad si el cliente solicita trigo o soya entera no documentados), junto con permisos SENASICA y certificados Seed Cake (en pasta de soya).',
        detailEn: 'Confirm commodity (yellow corn, sorghum, DDGS, soybean meal—verify feasibility if undocumented wheat/soybeans), SENASICA permits and Seed Cake certs.',
      },
      {
        title: '3. Plan de Descarga (Banda vs Directo) y Meta de Ritmo',
        titleEn: '3. Discharge Plan (Belt vs Direct) & Rate Benchmark',
        detail: 'Estimar días de estadía usando el benchmark oficial SEMAR (187.0 THBM / 208.0 THBO), considerando brecha de ~10.1% por trámites/clima y cumplimiento obligatorio de limpieza Regla 100 (15 m).',
        detailEn: 'Estimate port stay using official SEMAR benchmarks (187.0 THBM / 208.0 THBO), ~10.1% weather/customs gap and mandatory Rule 100 (15 m) cleanup.',
      },
      {
        title: '4. Alcance FIOST / OPA y Tarifas Privadas del Operador',
        titleEn: '4. FIOST / OPA Scope & Private Operator Quotes',
        detail: 'Separar costos públicos ASIPONA 2026 (Puerto, Atraque y Muellaje Agrícola $12.12 MXN/TM) de tarifas privadas de descarga/almacenaje y confirmar oportunidad de servicios OPA / Husbandry de ISS.',
        detailEn: 'Separate 2026 public ASIPONA dues (Port, Dockage & Agri-Bulk Wharfage $12.12 MXN/MT) from private stevedoring/storage quotes and ISS OPA/Husbandry scope.',
      },
    ],
    issOpportunities:
      'Oportunidades comerciales prioritarias para ISS Marine Services: (1) Posicionamiento como Owner’s Protecting Agent (OPA) en fletamentos FIOST, auditando el Statement of Facts (SOF) frente a los rendimientos oficiales SEMAR (187.0 THBM / 208.0 THBO) y protegiendo al armador ante demoras de libre plática, lluvia o falta de transporte; (2) Servicios integrales de Husbandry, coordinación de Draft Survey oficial, gestión anticipada SENASICA/ANAM y verificación de limpieza de muelle Regla 100 (15 m).',
    issOpportunitiesEn:
      'Priority ISS Marine Services commercial opportunities: (1) Owner’s Protecting Agent (OPA) under FIOST charters auditing the Statement of Facts (SOF) against SEMAR benchmarks (187.0 THBM / 208.0 THBO) to protect owners from pratique, rain or fleet delays; (2) Full Husbandry, official Draft Survey coordination, advance SENASICA/ANAM clearance and Rule 100 (15 m) quay cleanup supervision.',
    statusMatrix: [
      {
        category: '1. Identidad Jurídica y PBIP / GISIS',
        categoryEn: '1. Legal Identity & ISPS / GISIS',
        status: 'Confirmado',
        statusEn: 'Confirmed',
        summary: 'Razón social exacta, sin sigla oficial IAMG; OMI MXCOA-0084; coordenadas 18°09\'30"N, 094°24\'30"W; Práctica PBIP Nivel 3 (24 oct 2023); teléfonos y contacto Alejandro García.',
        summaryEn: 'Exact legal name (no official IAMG acronym); IMO MXCOA-0084; coordinates 18°09\'30"N, 094°24\'30"W; ISPS Level 3 drill (Oct 24, 2023); phones & contact Alejandro García.',
      },
      {
        category: '2. Infraestructura y Productos Comprobados',
        categoryEn: '2. Verified Infrastructure & Products',
        status: 'Confirmado',
        statusEn: 'Confirmed',
        summary: 'Bodegas 1–4 (Bodega 3: 3,836 m² / 10,500 TM), banda mecanizada $10M MXN (2012), antecedente AIEVAC $19M MXN, Quinta Bodega 5,000 m² / 9,500 TM (MIA 30VE2025ID004); maíz amarillo, sorgo, DDGS y pasta de soya.',
        summaryEn: 'Warehouses 1–4 (W3: 3,836 m² / 10,500 MT), $10M MXN conveyor (2012), $19M MXN AIEVAC milestone, Fifth Warehouse 5,000 m² / 9,500 MT (MIA 30VE2025ID004); yellow corn, sorghum, DDGS & soybean meal.',
      },
      {
        category: '3. Rendimientos Oficiales y Tarifas 2026',
        categoryEn: '3. Official Rates & 2026 Tariffs',
        status: 'Confirmado',
        statusEn: 'Confirmed',
        summary: 'SEMAR 1T 2025: 187.0 THBM / 208.0 THBO (complementarios 318.0/106.0; metas POA 230/240/320); tarifas ASIPONA 2026 (Puerto, Atraque y Muellaje Granel Agrícola $12.12 MXN/TM).',
        summaryEn: 'SEMAR Q1 2025: 187.0 THBM / 208.0 THBO (complementary 318.0/106.0; POA targets 230/240/320); ASIPONA 2026 tariffs (Port, Dockage & Agri-Bulk Wharfage $12.12 MXN/MT).',
      },
      {
        category: '4. Especificaciones Técnicas Privadas',
        categoryEn: '4. Private Technical Specifications',
        status: 'Privado / Por confirmar',
        statusEn: 'Private / To confirm',
        summary: 'Fabricante/capacidad exacta de grúas, almejas, tolvas y básculas; carga admisible del delantal frente a Bodega 3; tarifas privadas de maniobra/almacenaje y recargos de turno.',
        summaryEn: 'Exact crane/grab/hopper/weighbridge specs; structural apron load opposite Warehouse 3; private handling/storage tariffs and shift overtime rules.',
      },
    ],
    operatorQuestions: [
      '¿Cuál es la disponibilidad actual de capacidad cubierta en Bodegas 1–4 y fecha estimada de puesta en marcha comercial de la Quinta Bodega (5,000 m² / 9,500 TM, MIA 30VE2025ID004)?',
      '¿Qué equipamiento exacto (número y capacidad en m³ de almejas, tolvas con vibradores para DDGS/pasta de soya y capacidad nominal de la banda directa a Bodega No. 3) se asignará a la descarga?',
      '¿Cuál es la tarifa privada vigente de descarga/recepción, almacenaje por TM/día, despacho a camión/ferrocarril, recargos nocturnos/festivos y costo de limpieza bajo Regla 100 (15 m)?',
      '¿Cuál es el calado operativo vigente confirmado para la posición de atraque frente a Bodega No. 3 y si la carga admisible del delantal permite operar grúas móviles de apoyo en caso de buque sin grúas (gearless)?',
    ],
    operatorQuestionsEn: [
      'What is the current available covered capacity in Warehouses 1–4 and target commercial start date for the Fifth Warehouse (5,000 m² / 9,500 MT, MIA 30VE2025ID004)?',
      'What exact equipment (grab count & m³ capacity, vibrated hoppers for DDGS/soybean meal and rated capacity of the Warehouse 3 direct belt) will be deployed?',
      'What are the current private rates for discharge, storage per MT/day, truck/rail dispatch, night/holiday overtime and Rule 100 (15 m) quay cleanup?',
      'What is the current confirmed draft opposite Warehouse 3 and does apron bearing capacity allow mobile shore cranes for gearless bulkers?',
    ],
    bibliography: [
      '1. OMI / GISIS (Global Integrated Shipping Information System) — Registro de Instalación Portuaria MXCOA-0084 (Ingeniería Avanzada en Manejo de Graneles y Diseños Estructurales, S.A. de C.V., 18°09\'30"N, 094°24\'30"W).',
      '2. SEMAR / Dirección General de Puertos — Informe Estadístico de Rendimientos Portuarios 1er Trimestre 2025 (registro "INGENIERIA AVANZADA": 187.0 THBM / 208.0 THBO).',
      '3. SEMARNAT — Gaceta Ecológica del 28 de enero de 2025, Proyecto MIA 30VE2025ID004 (Quinta Bodega 5,000 m² / 9,500 TM, patio de maniobras, cobertizo y caseta).',
      '4. ASIPONA Coatzacoalcos — Reglas de Operación del Puerto de Coatzacoalcos (Bodega No. 3: 3,836 m²; Regla 100 limpieza obligatoria a lo largo de la eslora y hasta 15 m).',
      '5. ASIPONA Coatzacoalcos — Programa Maestro de Desarrollo Portuario (PMDP) histórico y actualización 2025 (superficie recinto 352.01 ha; capacidad Bodega No. 3: 10,500 TM).',
      '6. ASIPONA Coatzacoalcos — Programa Operativo Anual (POA) 2025 y 2026 (metas de rendimiento granel agrícola 230 / 240 / 320 THBO).',
      '7. ASIPONA Coatzacoalcos — Tarifas de Puerto, Atraque, Muellaje y Agua Potable vigentes para el ejercicio 2026 (Muellaje Granel Agrícola $12.12 MXN/TM).',
      '8. ASIPONA Coatzacoalcos — Minutas del Comité de Operaciones (febrero 2024: confirmación de calados variables mensuales por Capitanía; representación de Alejandro García).',
      '9. ASIPONA Coatzacoalcos — Registro de Acreditación de Práctica de Protección PBIP Nivel 3 (24 de octubre de 2023).',
      '10. Comunicado oficial API/ASIPONA Coatzacoalcos (febrero 2012) — Inauguración de sistema mecanizado de bandas de $10,000,000 MXN directo a Bodega No. 3 con descarga del B/M Chios Wind (31,000 TM).',
      '11. AIEVAC (Asociación de Industriales del Estado de Veracruz, A.C.) — Antecedente de inversión de $19,000,000 MXN para infraestructura de bodega adicional.',
      '12. Capitanía de Puerto de Coatzacoalcos (SEMAR) — Boletines mensuales de calados oficiales permisibles (referencias históricas 35\'–38\'00" en Muelles 1, 2 y marginal 506 m).',
      '13. Directorio Oficial de Cesionarios y Prestadores de Servicios — ASIPONA Coatzacoalcos (teléfonos (921) 21 27211 / 27575 / 20164).',
      '14. OMI — Código Internacional para el Transporte Seguro de Grano a Granel (Resolución MSC.23(59) / Convenio SOLAS Capítulo VI Parte C).',
      '15. OMI — Código Marítimo Internacional de Cargas Sólidas a Granel (Código IMSBC: entradas SEED CAKE UN 1386 / UN 2217 y graneles agrícolas).',
      '16. SENASICA / SADER — Requisitos Fitosanitarios y Protocolos de Inspección para Importación de Maíz Amarillo, Sorgo, DDGS y Pasta de Soya.',
      '17. Agencia Nacional de Aduanas de México (ANAM) — Lineamientos de Acceso con Gafete Único y Despacho en Recinto Fiscal Coatzacoalcos.',
      '18. Plataforma de Identificación y Seguridad (PIS) — ASIPONA Coatzacoalcos (requisitos de acreditación y vigencia IMSS/SUA).',
      '19. Análisis Operativo ISS Marine Services México (Noviembre 2026) — Brecha THBM/THBO (~10.1%), Matriz de Estado de Información y Oportunidades Comerciales OPA/Husbandry.',
    ],
  },
};
