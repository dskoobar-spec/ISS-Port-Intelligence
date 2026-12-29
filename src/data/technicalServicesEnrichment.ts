import type {
  ClsDocumentItem,
  DowJonesCompanyRecord,
  PortProfile,
  PortServiceItem,
} from '../types/port';
import { getPortOperationalSupplement } from './portOperationsEnrichment';

export interface TechnicalServiceSpecRow {
  parameterEs: string;
  parameterEn: string;
  detailEs: string;
  detailEn: string;
  mandatory?: boolean;
}

export interface TechnicalServiceMatrix {
  serviceKey: string;
  matrixTitleEs: string;
  matrixTitleEn: string;
  leadTimeLabelEs: string;
  leadTimeLabelEn: string;
  summaryColumns: [
    { labelEs: string; labelEn: string; valueEs: string; valueEn: string },
    { labelEs: string; labelEn: string; valueEs: string; valueEn: string },
    { labelEs: string; labelEn: string; valueEs: string; valueEn: string },
  ];
  localRulesEs: string;
  localRulesEn: string;
  specRows: TechnicalServiceSpecRow[];
  complianceNoteEs: string;
  complianceNoteEn: string;
}

export function classifyTechnicalServiceKey(srv: PortServiceItem): string {
  const haystack = `${srv.id} ${srv.name} ${srv.nameEn}`.toLowerCase();
  if (/bunker|combustible|fuel/.test(haystack)) return 'bunker';
  if (/pilot|practicaje/.test(haystack)) return 'pilot';
  if (/tow|remolque/.test(haystack)) return 'tow';
  if (/moor|amarre|cabos|line handling/.test(haystack)) return 'moor';
  if (/launch|lancha|boat/.test(haystack)) return 'launch';
  if (/chandl|avituallamiento/.test(haystack)) return 'chandling';
  if (/water|agua potable/.test(haystack)) return 'water';
  if (/slop|sentina|peligroso|wastewater|hazardous/.test(haystack)) return 'slops';
  if (/marpol|basura|garbage/.test(haystack)) return 'marpol';
  if (/stevedor|estiba|b[áa]scula|weighbridge/.test(haystack)) return 'stevedoring';
  if (/fumig|peritaje|survey/.test(haystack)) return 'fumigation';
  if (/medical|crew|tripulaci|buceo|diving|comedor/.test(haystack)) return 'medical';
  return 'general';
}

export function getTechnicalServiceMatrix(
  port: PortProfile,
  srv: PortServiceItem
): TechnicalServiceMatrix {
  const key = classifyTechnicalServiceKey(srv);
  const shortName = port.name.replace(/^Puerto de\s+/i, '');
  const supplement = getPortOperationalSupplement(port.id);
  const nearestAirport = supplement.intermodal.airports[0];
  const nearestHospital = supplement.intermodal.hospitals[0];
  const isCruiseEco = port.id === 'mxczm' || port.id === 'mxcun' || port.id === 'mxpva';
  const isHydrocarbonHub =
    port.id === 'mxcoa' ||
    port.id === 'mxdob' ||
    port.id === 'mxtux' ||
    port.id === 'mxscz' ||
    port.id === 'mxrst' ||
    port.id === 'mxtam';

  switch (key) {
    case 'pilot':
      return {
        serviceKey: 'pilot',
        matrixTitleEs: `Matriz Operativa de Practicaje · ${shortName}`,
        matrixTitleEn: `Pilotage Operational Matrix · ${shortName}`,
        leadTimeLabelEs: 'Aviso mínimo: 24 h / Confirmación 4 h',
        leadTimeLabelEn: 'Min. notice: 24 h / Confirm 4 h',
        summaryColumns: [
          {
            labelEs: 'Cobertura y obligatoriedad',
            labelEn: 'Coverage & Mandate',
            valueEs: '24/7 · Obligatorio > 500 UAB',
            valueEn: '24/7 · Mandatory > 500 GT',
          },
          {
            labelEs: 'Comunicación VHF',
            labelEn: 'VHF Channels',
            valueEs: port.vhfChannel || 'CH 16 / CH 12',
            valueEn: port.vhfChannel || 'CH 16 / CH 12',
          },
          {
            labelEs: 'Estación / Referencia',
            labelEn: 'Boarding Area',
            valueEs:
              port.id === 'mxcoa'
                ? '2.0 MN al N de Escolleras'
                : 'Zona de Prácticos (Boyas de recala)',
            valueEn:
              port.id === 'mxcoa'
                ? '2.0 NM N of Breakwaters'
                : 'Pilot Boarding Ground (Sea Buoy)',
          },
        ],
        localRulesEs:
          port.id === 'mxcoa'
            ? 'Velocidad máxima en río 5.0 kt; preferencia absoluta al buque saliente. Restricción reforzada de calado > 8.54 m (28 ft) y evaluación de corriente fluvial en época de crecida.'
            : `Sujeto a estatus de puerto abierto por Capitanía de Puerto ${shortName}, visibilidad en bocana y límites de viento/oleaje de Reglas de Operación.`,
        localRulesEn:
          port.id === 'mxcoa'
            ? 'Max river speed 5.0 kt; outbound vessel holds strict right of way. Enhanced draft review > 8.54 m (28 ft) and river current check during flood season.'
            : `Subject to open-port status by ${shortName} Harbor Master, channel visibility, and local wind/swell operating thresholds.`,
        specRows: [
          {
            parameterEs: 'Solicitud oficial de servicio',
            parameterEn: 'Service booking request',
            detailEs: 'Vía Sindicato Nacional de Pilotos de Puerto + Aviso VUMCE con ETA confirmado.',
            detailEn: 'Booked via National Pilots Union + VUMCE pre-arrival notice with firm ETA.',
            mandatory: true,
          },
          {
            parameterEs: 'Escala de práctico (SOLAS)',
            parameterEn: 'Pilot ladder (SOLAS Reg. V/23)',
            detailEs: 'Combinación certificada cuando francobordo > 9.0 m; iluminación y oficial de guardia en cubierta.',
            detailEn: 'Certified combination ladder when freeboard > 9.0 m; deck illumination & duty officer required.',
            mandatory: true,
          },
          {
            parameterEs: 'Operación nocturna / Restricciones',
            parameterEn: 'Night navigation / Limits',
            detailEs: isHydrocarbonHub
              ? 'Operación 24 h salvo terminales gaseras/monoboyas o calados críticos que requieran luz de día.'
              : 'Operación 24/7 con balizamiento activo; buques sobredimensionados sujetos a ventana diurna.',
            detailEn: isHydrocarbonHub
              ? '24 h operation except gas/SPM terminals or max-draft calls restricted to daylight.'
              : '24/7 with active aids to navigation; oversized hulls subject to daylight approval.',
          },
          {
            parameterEs: 'Cancelación / Demora (Waiting Time)',
            parameterEn: 'Cancellation / Waiting Time',
            detailEs: 'Avisar cambios con ≥ 2 h antes de POB para evitar cargos por cancelación o espera.',
            detailEn: 'Notify schedule revisions ≥ 2 h prior to POB to avoid cancellation or detention charges.',
          },
        ],
        complianceNoteEs:
          'Tarifa regulada por SEMAR / SCT conforme a UAB del buque y recargos nocturnos o festivos.',
        complianceNoteEn:
          'Regulated tariff by SEMAR / Maritime Authority per vessel GT plus night/holiday surcharges.',
      };

    case 'tow':
      return {
        serviceKey: 'tow',
        matrixTitleEs: `Matriz de Remolque Portuario (Towage) · ${shortName}`,
        matrixTitleEn: `Harbor Towage Matrix · ${shortName}`,
        leadTimeLabelEs: 'Aviso mínimo: 12–24 h · Confirmación 3 h',
        leadTimeLabelEn: 'Min. notice: 12–24 h · Confirm 3 h',
        summaryColumns: [
          {
            labelEs: 'Potencia de flota',
            labelEn: 'Fleet Bollard Pull',
            valueEs: isCruiseEco ? '40 – 55 T BP (bajo orden)' : '50 – 70 T BP Azimutales',
            valueEn: isCruiseEco ? '40 – 55 T BP (on request)' : '50 – 70 T BP Azimuth',
          },
          {
            labelEs: 'Unidades estándar',
            labelEn: 'Standard Allocation',
            valueEs: isHydrocarbonHub ? '2 remolcadores (hasta 3 en gas/crudo)' : '1 a 2 según LOA y calado',
            valueEn: isHydrocarbonHub ? '2 tugs (up to 3 for gas/crude)' : '1–2 per LOA & draft',
          },
          {
            labelEs: 'Capacidad FiFi',
            labelEn: 'FiFi Escort',
            valueEs: isHydrocarbonHub ? 'FiFi-1 disponible (PEMEX / Químicos)' : 'Asistencia contraincendio en flota',
            valueEn: isHydrocarbonHub ? 'FiFi-1 available (PEMEX / Chem)' : 'Fire-fighting support in fleet',
          },
        ],
        localRulesEs:
          'El número definitivo de remolcadores lo determina el Piloto de Puerto conforme a eslora, presencia de bow thruster operativo, corriente/viento y mercancía IMO.',
        localRulesEn:
          'Final tug count is determined by the Harbor Pilot based on LOA, working bow thruster, wind/current conditions, and IMO cargo class.',
        specRows: [
          {
            parameterEs: 'Buques < 130 m LOA (con Bow Thruster)',
            parameterEn: 'Vessels < 130 m LOA (w/ Bow Thruster)',
            detailEs: '1 remolcador estándar en atraque y desatraque (sujeto a criterio del piloto).',
            detailEn: '1 standard tug for berthing/unberthing (subject to pilot discretion).',
          },
          {
            parameterEs: 'Buques 130–200 m / Químicos / Tanqueros',
            parameterEn: 'Vessels 130–200 m / Tankers & Chem',
            detailEs: '2 remolcadores obligatorios con líneas de remolque propias certificadas.',
            detailEn: '2 mandatory azimuth tugs with certified tug-supplied towlines.',
            mandatory: true,
          },
          {
            parameterEs: 'Gaseros (LPG/NH3/LNG) o sin propulsión',
            parameterEn: 'Gas Carriers or Dead-Ship',
            detailEs: '2 a 3 remolcadores con escolta activa en canal y capacidad contraincendio FiFi.',
            detailEn: '2–3 tugs with active channel escort and FiFi fire-fighting capability.',
            mandatory: true,
          },
          {
            parameterEs: 'Base de facturación',
            parameterEn: 'Billing Basis',
            detailEs: 'Por hora o fracción desde salida de base hasta regreso (mínimo 1 h por maniobra).',
            detailEn: 'Charged per hour or fraction from station departure to return (1 h minimum per move).',
          },
        ],
        complianceNoteEs:
          'Prestadores con contrato de cesión parcial / permiso vigente ante ASIPONA y certificados de tracción a punto fijo.',
        complianceNoteEn:
          'Authorized contractors holding active ASIPONA permits and certified Bollard Pull certificates.',
      };

    case 'moor':
      return {
        serviceKey: 'moor',
        matrixTitleEs: `Matriz de Amarre y Desamarre de Cabos · ${shortName}`,
        matrixTitleEn: `Mooring & Unmooring Matrix · ${shortName}`,
        leadTimeLabelEs: 'Aviso mínimo: 6–12 h antes de maniobra',
        leadTimeLabelEn: 'Min. notice: 6–12 h prior to move',
        summaryColumns: [
          {
            labelEs: 'Cobertura',
            labelEn: 'Coverage',
            valueEs: '24/7 · 3 turnos SHINC',
            valueEn: '24/7 · 3 shifts SHINC',
          },
          {
            labelEs: 'Lancha de cabos',
            labelEn: 'Mooring Boat',
            valueEs: isHydrocarbonHub ? 'Obligatoria en duques de alba / TASP' : 'Disponible bajo requerimiento',
            valueEn: isHydrocarbonHub ? 'Mandatory on dolphins / TASP' : 'Available on request',
          },
          {
            labelEs: 'Seguridad PBIP / EPP',
            labelEn: 'ISPS & PPE',
            valueEs: 'Cuadrillas certificadas con chaleco y VHF',
            valueEn: 'Certified gangs w/ lifejackets & VHF',
          },
        ],
        localRulesEs:
          'Servicio obligatorio en todas las posiciones comerciales e industriales. En caso de enmienda o reforzamiento por evento de Norte/marejada se solicita cuadrilla extraordinaria.',
        localRulesEn:
          'Mandatory across all commercial and industrial berths. Extra gang can be mobilized for shifting or heavy-weather mooring line reinforcement.',
        specRows: [
          {
            parameterEs: 'Maniobra de atraque / desatraque',
            parameterEn: 'Berthing & Unberthing',
            detailEs: 'Recepción de guías, encapillado en bitas y confirmación de All Fast por VHF.',
            detailEn: 'Heaving-line pickup, bollard securing, and VHF All Fast confirmation.',
            mandatory: true,
          },
          {
            parameterEs: 'Duques de alba / Monoboyas',
            parameterEn: 'Dolphins / Offshore Berths',
            detailEs: 'Apoyo con lancha amarradora certificada para tendido de cabos largos.',
            detailEn: 'Certified mooring boat support for long-line deployment on dolphins.',
          },
          {
            parameterEs: 'Enmiendas y refuerzo por clima',
            parameterEn: 'Shifting & Weather Standby',
            detailEs: 'Tendido de cabos adicionales o retiro preventivo ante ráfagas > 28 kt.',
            detailEn: 'Additional breast/spring lines or standby gang during > 28 kt gusts.',
          },
        ],
        complianceNoteEs:
          'Cumplimiento estricto de zona libre de "snap-back" y protocolos de seguridad de terminal.',
        complianceNoteEn:
          'Strict snap-back zone discipline and terminal HSE compliance during every maneuver.',
      };

    case 'launch':
      return {
        serviceKey: 'launch',
        matrixTitleEs: `Matriz de Servicio de Lancha (Launch Boat) · ${shortName}`,
        matrixTitleEn: `Launch Boat Service Matrix · ${shortName}`,
        leadTimeLabelEs: 'Aviso mínimo: 4–6 h · 24/7 sujeto a oleaje',
        leadTimeLabelEn: 'Min. notice: 4–6 h · 24/7 weather permitting',
        summaryColumns: [
          {
            labelEs: 'Alcance operativo',
            labelEn: 'Operating Zone',
            valueEs: 'Fondeadero A/B/C · Muelle · Prácticos',
            valueEn: 'Anchorage A/B/C · Inner Berth · Pilot',
          },
          {
            labelEs: 'Capacidad típica',
            labelEn: 'Typical Capacity',
            valueEs: '8–12 pasajeros · hasta 1.5 MT cubierta',
            valueEn: '8–12 pax · up to 1.5 MT deck cargo',
          },
          {
            labelEs: 'Límite meteorológico',
            labelEn: 'Weather Cutoff',
            valueEs: 'Oleaje > 2.0–2.5 m o cierre a menores',
            valueEn: 'Swell > 2.0–2.5 m or small-craft closure',
          },
        ],
        localRulesEs:
          'Todo embarque de tripulación, inspectores o refacciones hacia fondeadero requiere despacho de Capitanía, manifiesto de pasajeros y autorización Aduana/INM.',
        localRulesEn:
          'All crew, surveyor, or spare-parts transfers to anchorage require Harbor Master clearance, passenger list, and Customs/INM authorization.',
        specRows: [
          {
            parameterEs: 'Traslado de autoridades / Libre Plática',
            parameterEn: 'Authorities & Free Pratique',
            detailEs: 'Visita conjunta Capitanía, INM, Sanidad y Aduana en fondeo cuando aplica.',
            detailEn: 'Joint clearance boarding for Harbor Master, INM, Health, and Customs at anchorage.',
            mandatory: true,
          },
          {
            parameterEs: 'Relevo de tripulación y peritos',
            parameterEn: 'Crew Change & Surveyors',
            detailEs: 'Embarque por muelle autorizado PBIP con chalecos SOLAS y bitácora de salida.',
            detailEn: 'Boarding from ISPS-cleared pier with SOLAS lifejackets and departure log.',
          },
          {
            parameterEs: 'Refacciones urgentes y avituallamiento ligero',
            parameterEn: 'Urgent Spares & Light Stores',
            detailEs: 'Entrega al costado en fondeadero sujeta a pedimento/permiso aduanal vigente.',
            detailEn: 'Alongside anchorage delivery subject to valid Customs release permit.',
          },
        ],
        complianceNoteEs:
          'Embarcaciones con Certificado Nacional de Seguridad Marítima vigente y seguro P&I / responsabilidad civil.',
        complianceNoteEn:
          'Boats carry valid National Maritime Safety Certificate and passenger liability insurance.',
      };

    case 'chandling':
      return {
        serviceKey: 'chandling',
        matrixTitleEs: `Matriz de Avituallamiento Naval (Ship Chandling) · ${shortName}`,
        matrixTitleEn: `Ship Chandling & Stores Matrix · ${shortName}`,
        leadTimeLabelEs: 'Aviso mínimo: 48–72 h (Bonded / Aduana)',
        leadTimeLabelEn: 'Min. notice: 48–72 h (Bonded / Customs)',
        summaryColumns: [
          {
            labelEs: 'Rubros cubiertos',
            labelEn: 'Supply Scope',
            valueEs: 'Víveres · Cubierta/Máquina · Bonded',
            valueEn: 'Provisions · Deck/Engine · Bonded',
          },
          {
            labelEs: 'Control aduanal',
            labelEn: 'Customs Control',
            valueEs: 'Aviso ANAM + Lista de Rancho / Factura',
            valueEn: 'ANAM Notice + Stores List / Invoice',
          },
          {
            labelEs: 'Acceso a muelle',
            labelEn: 'Berth Gate Access',
            valueEs: 'Padrón ASIPONA + Unidades refrigeradas',
            valueEn: 'ASIPONA Registry + Reefer Vans',
          },
        ],
        localRulesEs:
          'El proveedor debe contar con registro activo ante ASIPONA y alta de choferes/unidades 24 h antes del ingreso. Mercancía cárnica/agrícola requiere sello fitosanitario SENASICA.',
        localRulesEn:
          'Chandler must hold active ASIPONA registration with vehicle/driver pre-clearance 24 h prior. Meat/produce supplies require SENASICA sanitary seals.',
        specRows: [
          {
            parameterEs: 'Víveres frescos, secos y congelados',
            parameterEn: 'Fresh, Dry & Frozen Provisions',
            detailEs: 'Cadena de frío controlada, empaque marino y entrega directa al costado del buque.',
            detailEn: 'Controlled cold-chain delivery direct to vessel gangway/crane.',
          },
          {
            parameterEs: 'Consumibles técnicos (IMPA / ISSA)',
            parameterEn: 'Technical Stores (IMPA / ISSA)',
            detailEs: 'Pinturas marinas, herramientas, químicos de máquina, EPP y lubricantes en tambor.',
            detailEn: 'Marine paints, tools, engine chemicals, PPE, and drummed lubricants.',
          },
          {
            parameterEs: 'Refacciones en tránsito (Ship Spares)',
            parameterEn: 'Ship Spares in Transit',
            detailEs: 'Coordinación con agente aduanal para despacho libre de impuestos "In Transit".',
            detailEn: 'Coordinated with Customs broker for duty-free "Vessel Spares in Transit" release.',
            mandatory: true,
          },
        ],
        complianceNoteEs:
          'Acceso restringido durante operaciones de carga/descarga de hidrocarburos o gas licuado (coordinar ventana con Terminal).',
        complianceNoteEn:
          'Truck access restricted during hydrocarbon/gas cargo transfer (coordinate berth window with Terminal).',
      };

    case 'water':
      return {
        serviceKey: 'water',
        matrixTitleEs: `Matriz de Suministro de Agua Potable · ${shortName}`,
        matrixTitleEn: `Potable Water Supply Matrix · ${shortName}`,
        leadTimeLabelEs: 'Aviso mínimo: 24 h · Confirmación de caudal',
        leadTimeLabelEn: 'Min. notice: 24 h · Flow rate confirm',
        summaryColumns: [
          {
            labelEs: 'Modalidades',
            labelEn: 'Delivery Methods',
            valueEs: supplement.bunkeringMarpol.freshWaterMethods
              .map((m) => (m === 'ex-pipe' ? 'Toma directa muelle' : m === 'truck' ? 'Pipa certificada' : m === 'barge' ? 'Barcaza' : 'N/D'))
              .join(' · '),
            valueEn: supplement.bunkeringMarpol.freshWaterMethods.join(' · '),
          },
          {
            labelEs: 'Caudal estimado',
            labelEn: 'Estimated Flow Rate',
            valueEs: '15–35 MT/hr (toma) · 10–20 MT/pipa',
            valueEn: '15–35 MT/hr (shore) · 10–20 MT/truck',
          },
          {
            labelEs: 'Calidad y análisis',
            labelEn: 'Water Quality',
            valueEs: 'Certificado físico-químico y cloro residual',
            valueEn: 'Potability & residual chlorine cert.',
          },
        ],
        localRulesEs: supplement.bunkeringMarpol.freshWaterNotesEs,
        localRulesEn: supplement.bunkeringMarpol.freshWaterNotesEn,
        specRows: [
          {
            parameterEs: 'Conexión estándar en muelle',
            parameterEn: 'Shore Connection Specs',
            detailEs: 'Manguera grado alimenticio 2.5" con acople Storz / Camlock y medidor volumétrico.',
            detailEn: '2.5" food-grade hose with Storz/Camlock coupling and calibrated flow meter.',
            mandatory: true,
          },
          {
            parameterEs: 'Verificación de lectura inicial y final',
            parameterEn: 'Opening & Closing Meter Readings',
            detailEs: 'Lectura conjunta oficial de guardia + proveedor firmada en recibo de entrega (BDN/Water Receipt).',
            detailEn: 'Joint opening/closing meter reading signed by Chief Officer and supplier.',
            mandatory: true,
          },
          {
            parameterEs: 'Análisis de potabilidad',
            parameterEn: 'Potability Analysis',
            detailEs: 'Se entrega certificado de análisis bacteriológico y cloro libre conforme a NOM-127-SSA1.',
            detailEn: 'Bacteriological and free-chlorine certificate provided per NOM-127-SSA1 standard.',
          },
        ],
        complianceNoteEs:
          'Coordinar con terminal privada cuando la toma directa no esté habilitada en muelle petrolero/petroquímico.',
        complianceNoteEn:
          'Coordinate truck permit with private terminals where shore potable hydrants are not fitted.',
      };

    case 'marpol':
      return {
        serviceKey: 'marpol',
        matrixTitleEs: `Matriz de Recolección de Basura MARPOL Anexo V · ${shortName}`,
        matrixTitleEn: `MARPOL Annex V Garbage Disposal Matrix · ${shortName}`,
        leadTimeLabelEs: 'Aviso mínimo: 24 h (Declaración Pre-Arribo)',
        leadTimeLabelEn: 'Min. notice: 24 h (Pre-Arrival Decl.)',
        summaryColumns: [
          {
            labelEs: 'Cobertura',
            labelEn: 'Coverage',
            valueEs: 'Anexo V (Orgánica, Plásticos, Doméstica)',
            valueEn: 'Annex V (Food, Plastics, Domestic)',
          },
          {
            labelEs: 'Certificación',
            labelEn: 'Certification',
            valueEs: 'Manifiesto Oficial MARPOL / SEMARNAT',
            valueEn: 'Official MARPOL / SEMARNAT Receipt',
          },
          {
            labelEs: 'Retiro obligatorio',
            labelEn: 'Collection Mode',
            valueEs: 'Camión cerrado autorizado en muelle',
            valueEn: 'Licensed closed truck alongside berth',
          },
        ],
        localRulesEs:
          'Obligatorio declarar volúmenes estimados (m³) 24 h antes de arribo. Desechos de cocina de origen internacional requieren tratamiento térmico/incineración controlada por SENASICA.',
        localRulesEn:
          'Estimated volume (m³) must be declared 24 h pre-arrival. International galley food waste requires SENASICA-controlled thermal disposal/incineration.',
        specRows: [
          {
            parameterEs: 'Segregación a bordo (Categorías A–I)',
            parameterEn: 'Onboard Segregation (Cat. A–I)',
            detailEs: 'Entregar en bolsas selladas y rotuladas: plásticos, restos de comida, cartón/papel y cenizas.',
            detailEn: 'Deliver sealed labeled bags: plastics, food waste, domestic/paper, and incinerator ash.',
            mandatory: true,
          },
          {
            parameterEs: 'Manifiesto de Recepción Portuaria',
            parameterEn: 'Port Reception Facility Receipt',
            detailEs: 'Se emite Certificado de Recepción MARPOL firmado para bitácora del buque (Garbage Record Book).',
            detailEn: 'Signed MARPOL Reception Receipt issued immediately for the vessel Garbage Record Book.',
            mandatory: true,
          },
          {
            parameterEs: 'Restricción fitosanitaria SENASICA',
            parameterEn: 'SENASICA Phytosanitary Rule',
            detailEs: 'Residuos cárnicos/agrícolas de puertos extranjeros no pueden mezclarse con basura municipal.',
            detailEn: 'Foreign galley meat/produce waste must be segregated from municipal waste streams.',
          },
        ],
        complianceNoteEs:
          'Prohibida estrictamente cualquier descarga o quema en aguas portuarias y fondeadero.',
        complianceNoteEn:
          'Any overboard discharge or onboard incineration inside port limits is strictly prohibited.',
      };

    case 'slops':
      return {
        serviceKey: 'slops',
        matrixTitleEs: `Matriz de Slops, Sentinas y Materiales Peligrosos · ${shortName}`,
        matrixTitleEn: `Slops, Bilge & HazMat Disposal Matrix · ${shortName}`,
        leadTimeLabelEs: 'Aviso mínimo: 48 h · Análisis previo',
        leadTimeLabelEn: 'Min. notice: 48 h · Pre-sampling',
        summaryColumns: [
          {
            labelEs: 'Anexos cubiertos',
            labelEn: 'Covered Annexes',
            valueEs: 'MARPOL Anexos I, II (NLS) y IV',
            valueEn: 'MARPOL Annex I, II (NLS) & IV',
          },
          {
            labelEs: 'Equipo autorizado',
            labelEn: 'Equipment',
            valueEs: 'Unidades Vac-Con / Autotanques SEMARNAT',
            valueEn: 'SEMARNAT-licensed Vacuum Tankers',
          },
          {
            labelEs: 'Documentación',
            labelEn: 'Documentation',
            valueEs: 'Manifiesto SEMARNAT / ASEA + Certificado',
            valueEn: 'SEMARNAT / ASEA Manifest + Cert.',
          },
        ],
        localRulesEs:
          'Requiere ficha técnica o composición estimada del residuo (% agua/aceite o químico) antes de autorizar ingreso de pipa de vacío al recinto portuario.',
        localRulesEn:
          'Requires waste composition summary (% water/oil or chemical grade) prior to clearing vacuum truck entry into the port facility.',
        specRows: supplement.bunkeringMarpol.marpolAnnexes.map((row) => ({
          parameterEs: row.annex,
          parameterEn: row.annex,
          detailEs: `${row.available ? 'Disponible' : 'Restringido'} — ${row.methodEs}`,
          detailEn: `${row.available ? 'Available' : 'Restricted'} — ${row.methodEn}`,
          mandatory: row.available,
        })),
        complianceNoteEs:
          'El buque debe proveer bomba propia o brida internacional de descarga (MARPOL Standard Discharge Connection).',
        complianceNoteEn:
          'Vessel must supply transfer pump or standard MARPOL international discharge flange connection.',
      };

    case 'stevedoring':
      return {
        serviceKey: 'stevedoring',
        matrixTitleEs: `Matriz de Estiba, Maniobras y Báscula Fiscal · ${shortName}`,
        matrixTitleEn: `Stevedoring, Lashing & Weighbridge Matrix · ${shortName}`,
        leadTimeLabelEs: 'Aviso mínimo: 48 h · Plan de Estiba',
        leadTimeLabelEn: 'Min. notice: 48 h · Stowage Plan',
        summaryColumns: [
          {
            labelEs: 'Turnos operativos',
            labelEn: 'Operating Shifts',
            valueEs: '24/7 SHINC · 3 turnos (08/16/00 hrs)',
            valueEn: '24/7 SHINC · 3 shifts (08/16/00)',
          },
          {
            labelEs: 'Equipamiento',
            labelEn: 'Gear & Machinery',
            valueEs: 'Grúas móviles, almejas, tolvas, montacargas',
            valueEn: 'Mobile cranes, grabs, hoppers, forklifts',
          },
          {
            labelEs: 'Pesaje fiscal',
            labelEn: 'Fiscal Weighing',
            valueEs: 'Báscula certificada PROFECO en recinto',
            valueEn: 'PROFECO-certified port weighbridge',
          },
        ],
        localRulesEs:
          'Se requiere plano de estiba, manifiesto de carga y certificados vigentes de grúas de a bordo (Register of Lifting Appliances) 48 h previo al atraque.',
        localRulesEn:
          'Stowage plan, cargo manifest, and valid ship crane certificates (Register of Lifting Appliances) required 48 h prior to berthing.',
        specRows: [
          {
            parameterEs: 'Cuadrillas de estiba / desestiba',
            parameterEn: 'Stevedoring Gangs',
            detailEs: 'Personal certificado con credencial PBIP, EPP completo y supervisor de seguridad.',
            detailEn: 'ISPS-badged stevedores with full PPE and dedicated terminal safety supervisor.',
            mandatory: true,
          },
          {
            parameterEs: 'Trincado / Destrincado (Lashing)',
            parameterEn: 'Lashing & Unlashing',
            detailEs: 'Suministro de madera certificada NIMF-15, eslingas, tensores y certificado de trinca.',
            detailEn: 'ISPM-15 certified dunnage, lashing wire/turnbuckles, and lashing certificate.',
          },
          {
            parameterEs: 'Báscula fiscal y tarja electrónica',
            parameterEn: 'Fiscal Weighbridge & Tally',
            detailEs: 'Tickets foliados de entrada/salida y conciliación diaria contra Draft Survey.',
            detailEn: 'Serialized gate weight tickets and daily reconciliation against Draft Survey.',
          },
        ],
        complianceNoteEs:
          'Las tarifas de maniobra varían según naturaleza de carga (granel, acero, contenedor o sobredimensionada).',
        complianceNoteEn:
          'Stevedoring tariffs depend on commodity class (bulk, steel, containerized, or project/heavy-lift).',
      };

    case 'fumigation':
      return {
        serviceKey: 'fumigation',
        matrixTitleEs: `Matriz de Fumigación Certificada y Peritajes · ${shortName}`,
        matrixTitleEn: `Certified Fumigation & Marine Surveys Matrix · ${shortName}`,
        leadTimeLabelEs: 'Aviso mínimo: 24–48 h · Permiso SENASICA',
        leadTimeLabelEn: 'Min. notice: 24–48 h · SENASICA Permit',
        summaryColumns: [
          {
            labelEs: 'Fumigación autorizada',
            labelEn: 'Authorized Fumigation',
            valueEs: 'Fosfuro de Aluminio / Bromuro (SENASICA)',
            valueEn: 'Aluminum Phosphide / Methyl Bromide',
          },
          {
            labelEs: 'Peritajes independientes',
            labelEn: 'Independent Surveys',
            valueEs: 'Draft · Ullage · Hold Cleanliness · On/Off-Hire',
            valueEn: 'Draft · Ullage · Hold Cleanliness · On/Off-Hire',
          },
          {
            labelEs: 'Certificación',
            labelEn: 'Certification',
            valueEs: 'Certificado Fitosanitario + Gas Free',
            valueEn: 'Phytosanitary + Gas-Free Certificate',
          },
        ],
        localRulesEs:
          'Para graneles agrícolas importados, SENASICA inspecciona bodegas a la apertura; en caso de detección se aplica tratamiento cuarentenario supervisado antes de continuar descarga.',
        localRulesEn:
          'For imported agricultural bulk, SENASICA inspects holds upon hatch opening; quarantine fumigation applies if pests are detected prior to resuming discharge.',
        specRows: [
          {
            parameterEs: 'Inspección de limpieza de bodegas (HCS)',
            parameterEn: 'Hold Cleanliness Inspection',
            detailEs: 'Certificado previo a carga (libre de óxido suelto, olor o residuos de carga anterior).',
            detailEn: 'Pre-loading inspection certifying holds free of loose rust, odor, or prior cargo residue.',
            mandatory: true,
          },
          {
            parameterEs: 'Draft Survey / Ullage & Sampling',
            parameterEn: 'Draft Survey / Ullage & Sampling',
            detailEs: 'Peritos independientes acreditados (SGS, Intertek, Inspectorate, locales) 24/7.',
            detailEn: 'Accredited independent surveyors (SGS, Intertek, Inspectorate, local) 24/7.',
          },
          {
            parameterEs: 'Desgasificación y certificado Gas Free',
            parameterEn: 'Ventilation & Gas-Free Cert.',
            detailEs: 'Medición certificada de PH₃ / LEL / O₂ obligatoria antes del ingreso de cuadrillas.',
            detailEn: 'Certified PH₃ / LEL / O₂ gas readings mandatory prior to stevedore entry.',
            mandatory: true,
          },
        ],
        complianceNoteEs:
          'Contratistas registrados ante COFEPRIS y SENASICA con equipo de respiración autónoma y detectores calibrados.',
        complianceNoteEn:
          'Contractors licensed by COFEPRIS & SENASICA with SCBA gear and calibrated gas detectors.',
      };

    case 'medical':
      return {
        serviceKey: 'medical',
        matrixTitleEs: `Matriz de Tripulación, Asistencia Médica y Buceo · ${shortName}`,
        matrixTitleEn: `Crew Change, Medical & Diving Matrix · ${shortName}`,
        leadTimeLabelEs: 'Aviso mínimo: 72 h (INM) · Urgencias 24/7',
        leadTimeLabelEn: 'Min. notice: 72 h (INM) · Emergency 24/7',
        summaryColumns: [
          {
            labelEs: 'Aeropuerto de enlace',
            labelEn: 'Nearest Airport',
            valueEs: nearestAirport
              ? `${nearestAirport.iata} (${nearestAirport.distanceKm} km · ${nearestAirport.driveMinutes} min)`
              : 'Aeropuerto regional',
            valueEn: nearestAirport
              ? `${nearestAirport.iata} (${nearestAirport.distanceKm} km · ${nearestAirport.driveMinutes} min)`
              : 'Regional airport',
          },
          {
            labelEs: 'Hospital Medevac',
            labelEn: 'Medevac Hospital',
            valueEs: nearestHospital
              ? `${nearestHospital.name.slice(0, 34)}${nearestHospital.name.length > 34 ? '…' : ''} (${nearestHospital.driveMinutes} min)`
              : 'Urgencias 24/7 local',
            valueEn: nearestHospital
              ? `${nearestHospital.name.slice(0, 34)}${nearestHospital.name.length > 34 ? '…' : ''} (${nearestHospital.driveMinutes} min)`
              : 'Local 24/7 ER',
          },
          {
            labelEs: 'Buceo / Trabajos especiales',
            labelEn: 'Diving / Special Works',
            valueEs: 'Permiso Capitanía + ASIPONA + Terminal',
            valueEn: 'Harbor Master + ASIPONA + Terminal Permit',
          },
        ],
        localRulesEs: supplement.intermodal.crewLogisticsNoteEs,
        localRulesEn: supplement.intermodal.crewLogisticsNoteEn,
        specRows: [
          {
            parameterEs: 'Cambio de tripulación (Sign-On / Sign-Off)',
            parameterEn: 'Crew Change (Sign-On / Off)',
            detailEs: 'Trámite ante INM con pasaporte, libreta de mar, OK-to-Board y carta garantía de ISS.',
            detailEn: 'INM clearance with passport, seaman book, OK-to-Board, and ISS letter of guarantee.',
            mandatory: true,
          },
          {
            parameterEs: 'Atención médica y Medevac 24/7',
            parameterEn: '24/7 Medical & Medevac',
            detailEs: nearestHospital
              ? `${nearestHospital.name} (${nearestHospital.distanceKm} km) — ${nearestHospital.capabilityEs}`
              : 'Ambulancia autorizada con acceso PBIP a muelle y acompañamiento ISS.',
            detailEn: nearestHospital
              ? `${nearestHospital.name} (${nearestHospital.distanceKm} km) — ${nearestHospital.capabilityEn}`
              : 'ISPS-cleared ambulance directly to berth with ISS boarding escort.',
          },
          {
            parameterEs: 'Buceo comercial / Inspección UWILD',
            parameterEn: 'Commercial Diving / UWILD',
            detailEs: supplement.bunkeringMarpol.specialWorks.divingInspectionEs,
            detailEn: supplement.bunkeringMarpol.specialWorks.divingInspectionEn,
          },
          {
            parameterEs: 'Trabajos en caliente (Hot Work)',
            parameterEn: 'Hot Work / Welding',
            detailEs: supplement.bunkeringMarpol.specialWorks.hotWorkEs,
            detailEn: supplement.bunkeringMarpol.specialWorks.hotWorkEn,
          },
        ],
        complianceNoteEs:
          'Coordinar visado consular mexicano con ≥ 72 h para nacionalidades no exentas antes del vuelo de embarque.',
        complianceNoteEn:
          'Verify Mexican visa exemption ≥ 72 h ahead for restricted nationalities prior to flight booking.',
      };

    default:
      return {
        serviceKey: 'general',
        matrixTitleEs: `Matriz Técnica Operativa · ${shortName}`,
        matrixTitleEn: `Technical Operational Matrix · ${shortName}`,
        leadTimeLabelEs: 'Aviso mínimo: 24 h antes de arribo',
        leadTimeLabelEn: 'Min. notice: 24 h pre-arrival',
        summaryColumns: [
          {
            labelEs: 'Disponibilidad',
            labelEn: 'Availability',
            valueEs: srv.available ? 'Habilitado 24/7' : 'Restringido / Bajo permiso',
            valueEn: srv.available ? 'Available 24/7' : 'Restricted / Permit required',
          },
          {
            labelEs: 'Autoridad competente',
            labelEn: 'Oversight Authority',
            valueEs: `${port.authority} · Capitanía`,
            valueEn: `${port.authority} · Harbor Master`,
          },
          {
            labelEs: 'Control de acceso',
            labelEn: 'Facility Access',
            valueEs: 'Registro PBIP / ISPS Nivel 1',
            valueEn: 'ISPS Level 1 Clearance',
          },
        ],
        localRulesEs: srv.detail,
        localRulesEn: srv.detailEn,
        specRows: [
          {
            parameterEs: 'Coordinación y nominación',
            parameterEn: 'Coordination & Booking',
            detailEs: 'Gestionado por Mesa de Operaciones ISS con proveedores certificados del recinto.',
            detailEn: 'Managed by ISS Operations Desk via port-certified contractors.',
            mandatory: true,
          },
          {
            parameterEs: 'Documentación de respaldo',
            parameterEn: 'Supporting Documentation',
            detailEs: 'Orden de servicio, permisos de ingreso a muelle y constancia firmada por el Capitán.',
            detailEn: 'Service order, berth access permits, and Master-signed completion receipt.',
          },
        ],
        complianceNoteEs:
          'Sujeto a Reglas de Operación vigentes y disponibilidad de ventana de muelle.',
        complianceNoteEn:
          'Subject to current Port Operating Rules and berth operational window.',
      };
  }
}

export function createSeededDowJonesRecords(): DowJonesCompanyRecord[] {
  return [
    {
      id: 'dwj-kanakia-01',
      companyName: 'KANAKIA SHIPPING AS.',
      validationType: 'Validación comercial',
      validationTypeEn: 'Commercial validation',
      riskStatus: 'NO RISK',
      validationDate: '01 sep 26',
      validityPeriod: 'SEP 2026 - 2027',
      observation: '—',
      countryOrImo: 'Noruega · Charterer / Principal',
      documentLabel: 'DowJones_KANAKIA_SHIPPING_2026.pdf',
      documentUrl: '',
      updatedAt: '2026-09-01',
    },
    {
      id: 'dwj-stolt-02',
      companyName: 'STOLT TANKERS B.V.',
      validationType: 'Validación armador / operador',
      validationTypeEn: 'Owner / Operator screening',
      riskStatus: 'NO RISK',
      validationDate: '14 ago 26',
      validityPeriod: 'AGO 2026 - 2027',
      observation: 'Aprobado para escalas químicos líquidos en Coatzacoalcos y Altamira.',
      countryOrImo: 'Países Bajos · Chemical Tanker Operator',
      documentLabel: 'DowJones_STOLT_TANKERS_2026.pdf',
      documentUrl: '',
      updatedAt: '2026-08-14',
    },
    {
      id: 'dwj-traxion-03',
      companyName: 'INTEROCEANIC BULK CARRIERS LTD.',
      validationType: 'Validación comercial',
      validationTypeEn: 'Commercial validation',
      riskStatus: 'LOW RISK',
      validationDate: '22 oct 26',
      validityPeriod: 'OCT 2026 - 2027',
      observation: 'Validación KYC vigente; confirmar beneficiario final en cada PDA > USD 50k.',
      countryOrImo: 'Singapur · Dry Bulk Charterer',
      documentLabel: 'DowJones_INTEROCEANIC_BULK_2026.pdf',
      documentUrl: '',
      updatedAt: '2026-10-22',
    },
    {
      id: 'dwj-petrochem-04',
      companyName: 'GULF PETROCHEM TRADING LLC',
      validationType: 'Debida diligencia reforzada (EDD)',
      validationTypeEn: 'Enhanced Due Diligence (EDD)',
      riskStatus: 'MEDIUM RISK',
      validationDate: '05 nov 26',
      validityPeriod: 'NOV 2026 - MAY 2027',
      observation: 'Requiere validación previa de CLS / Compliance antes de recibir fondos.',
      countryOrImo: 'UAE · Hydrocarbon Trader',
      documentLabel: 'DowJones_GULF_PETROCHEM_EDD.pdf',
      documentUrl: '',
      updatedAt: '2026-11-05',
    },
  ];
}

export function createSeededClsDocuments(): ClsDocumentItem[] {
  return [
    {
      id: 'cls-doc-1',
      label: 'Protocolo de Nominaciones & Estándar PDA/FDA CLS Americas',
      labelEn: 'CLS Americas Nomination & PDA/FDA Standard Protocol',
      category: 'Protocolo CLS',
      docType: 'PDF / Guía',
      url: '',
      notes: 'Conecta tu carpeta de Google Drive CLS para cargar y descargar tus archivos reales.',
      addedAt: '2026-11-15',
    },
  ];
}
