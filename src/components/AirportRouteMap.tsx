import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Clock,
  ExternalLink,
  Layers,
  MapPin,
  Navigation,
  Plane,
  RotateCcw,
  Route,
} from 'lucide-react';
import type { Language, PortProfile } from '../types/port';
import {
  getPortAirportMapProfile,
  haversineKm,
  type PortAirportRouteTarget,
} from '../data/portAirportRoutes';

interface AirportRouteMapProps {
  port: PortProfile;
  lang: Language;
}

type OriginFilter = 'both' | 'asipona' | 'pemex';
type MapStyle = 'voyager' | 'osm';

interface TracedRoadRoute {
  coordinates: [number, number][]; // [lat, lng]
  distanceKm: number;
  durationMin: number;
  source: 'osrm' | 'corridor';
}

// Client-side session cache so repeated port/airport toggles are instant
const routeGeometryCache = new Map<string, TracedRoadRoute>();

// Known key road waypoints for Coatzacoalcos so even before/without live OSRM the polyline follows the real highway corridor
const KNOWN_CORRIDOR_WAYPOINTS: Record<string, [number, number][]> = {
  'mxcoa:asipona:MTT': [
    [18.146, -94.415],
    [18.1415, -94.432],
    [18.1365, -94.458],
    [18.1285, -94.486],
    [18.117, -94.525],
    [18.1055, -94.558],
    [18.1034, -94.5807],
  ],
  'mxcoa:pemex:MTT': [
    [18.1112, -94.3915],
    [18.118, -94.405],
    [18.126, -94.42],
    [18.131, -94.454],
    [18.126, -94.49],
    [18.115, -94.53],
    [18.1055, -94.56],
    [18.1034, -94.5807],
  ],
  'mxcoa:asipona:VSA': [
    [18.146, -94.415],
    [18.116, -94.382],
    [18.081, -94.25],
    [18.042, -94.04],
    [18.021, -93.75],
    [17.994, -93.37],
    [17.991, -92.94],
    [17.997, -92.8174],
  ],
  'mxcoa:pemex:VSA': [
    [18.1112, -94.3915],
    [18.095, -94.355],
    [18.081, -94.25],
    [18.042, -94.04],
    [18.021, -93.75],
    [17.994, -93.37],
    [17.991, -92.94],
    [17.997, -92.8174],
  ],
};

function buildFallbackCorridor(
  key: string,
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
  distanceKm: number,
  durationMin: number
): TracedRoadRoute {
  const known = KNOWN_CORRIDOR_WAYPOINTS[key];
  if (known && known.length >= 2) {
    return {
      coordinates: known,
      distanceKm,
      durationMin,
      source: 'corridor',
    };
  }
  return {
    coordinates: [
      [fromLat, fromLng],
      [toLat, toLng],
    ],
    distanceKm,
    durationMin,
    source: 'corridor',
  };
}

async function fetchOsrmRoadRoute(
  cacheKey: string,
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
  fallbackKm: number,
  fallbackMin: number,
  signal?: AbortSignal
): Promise<TracedRoadRoute> {
  const cached = routeGeometryCache.get(cacheKey);
  if (cached) return cached;

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`);
    const json = (await res.json()) as {
      code?: string;
      routes?: Array<{
        distance?: number;
        duration?: number;
        geometry?: { coordinates?: [number, number][] };
      }>;
    };
    const route = json.routes?.[0];
    const coords = route?.geometry?.coordinates;
    if (coords && coords.length >= 2) {
      const latLngs: [number, number][] = coords.map(([lng, lat]) => [lat, lng]);
      const traced: TracedRoadRoute = {
        coordinates: latLngs,
        distanceKm:
          typeof route.distance === 'number' && route.distance > 0
            ? Number((route.distance / 1000).toFixed(1))
            : fallbackKm,
        durationMin:
          typeof route.duration === 'number' && route.duration > 0
            ? Math.max(5, Math.round(route.duration / 60))
            : fallbackMin,
        source: 'osrm',
      };
      routeGeometryCache.set(cacheKey, traced);
      return traced;
    }
  } catch {
    // Graceful fallback to highway corridor waypoints
  }

  return buildFallbackCorridor(
    cacheKey,
    fromLat,
    fromLng,
    toLat,
    toLng,
    fallbackKm,
    fallbackMin
  );
}

function buildDirectionsUrl(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number
): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${fromLat},${fromLng}&destination=${toLat},${toLng}&travelmode=driving`;
}

function createPinIcon(label: string, colorHex: string, borderHex: string, badgePrefix?: string) {
  return L.divIcon({
    className: 'iss-airport-map-pin',
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);pointer-events:auto;">
        <div style="background:${colorHex};color:#ffffff;border:2px solid ${borderHex};border-radius:7px;padding:3px 8px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.3px;white-space:nowrap;box-shadow:0 4px 12px rgba(4,36,71,0.35);">
          ${badgePrefix ? `<span style="opacity:0.85;margin-right:3px;">${badgePrefix}</span>` : ''}${label}
        </div>
        <div style="width:2px;height:8px;background:${borderHex};"></div>
        <div style="width:12px;height:12px;border-radius:9999px;background:${colorHex};border:2.5px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export const AirportRouteMap: React.FC<AirportRouteMapProps> = ({ port, lang }) => {
  const isEs = lang === 'es';
  const profile = useMemo(() => getPortAirportMapProfile(port.id), [port.id]);

  const [selectedIata, setSelectedIata] = useState<string>(
    profile.airports[0]?.iata ?? ''
  );
  const [originFilter, setOriginFilter] = useState<OriginFilter>('both');
  const [mapStyle, setMapStyle] = useState<MapStyle>('voyager');
  const [asiponaRoute, setAsiponaRoute] = useState<TracedRoadRoute | null>(null);
  const [pemexRoute, setPemexRoute] = useState<TracedRoadRoute | null>(null);
  const [routingBusy, setRoutingBusy] = useState<boolean>(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const overlayLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    setSelectedIata(profile.airports[0]?.iata ?? '');
    setOriginFilter('both');
  }, [profile]);

  const activeAirport: PortAirportRouteTarget = useMemo(() => {
    return (
      profile.airports.find((a) => a.iata === selectedIata) ?? profile.airports[0]
    );
  }, [profile, selectedIata]);

  // Fetch real turn-by-turn road geometry from OSRM whenever port or airport changes
  useEffect(() => {
    if (!activeAirport) return;
    const controller = new AbortController();
    const keyAsipona = `${profile.portId}:asipona:${activeAirport.iata}`;
    const keyPemex = `${profile.portId}:pemex:${activeAirport.iata}`;

    // Paint immediate fallback corridor so map is never empty while OSRM fetches
    setAsiponaRoute(
      routeGeometryCache.get(keyAsipona) ??
        buildFallbackCorridor(
          keyAsipona,
          profile.asipona.lat,
          profile.asipona.lng,
          activeAirport.lat,
          activeAirport.lng,
          activeAirport.fromAsipona.distanceKm,
          activeAirport.fromAsipona.driveMinutes
        )
    );
    setPemexRoute(
      routeGeometryCache.get(keyPemex) ??
        buildFallbackCorridor(
          keyPemex,
          profile.pemex.lat,
          profile.pemex.lng,
          activeAirport.lat,
          activeAirport.lng,
          activeAirport.fromPemex.distanceKm,
          activeAirport.fromPemex.driveMinutes
        )
    );

    setRoutingBusy(true);
    Promise.all([
      fetchOsrmRoadRoute(
        keyAsipona,
        profile.asipona.lat,
        profile.asipona.lng,
        activeAirport.lat,
        activeAirport.lng,
        activeAirport.fromAsipona.distanceKm,
        activeAirport.fromAsipona.driveMinutes,
        controller.signal
      ),
      fetchOsrmRoadRoute(
        keyPemex,
        profile.pemex.lat,
        profile.pemex.lng,
        activeAirport.lat,
        activeAirport.lng,
        activeAirport.fromPemex.distanceKm,
        activeAirport.fromPemex.driveMinutes,
        controller.signal
      ),
    ])
      .then(([rAsipona, rPemex]) => {
        if (!controller.signal.aborted) {
          setAsiponaRoute(rAsipona);
          setPemexRoute(rPemex);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setRoutingBusy(false);
        }
      });

    return () => controller.abort();
  }, [profile, activeAirport]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [profile.asipona.lat, profile.asipona.lng],
      zoom: 11,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    const overlay = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    overlayLayerRef.current = overlay;

    // Ensure crisp sizing after flex/tab mount
    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      overlayLayerRef.current = null;
    };
  }, []);

  // Update cartographic basemap tiles (CartoDB Voyager / OpenStreetMap)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const tileUrl =
      mapStyle === 'voyager'
        ? 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'
        : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

    const attribution =
      mapStyle === 'voyager'
        ? '&copy; OpenStreetMap &copy; CARTO'
        : '&copy; OpenStreetMap contributors';

    const layer = L.tileLayer(tileUrl, {
      maxZoom: 18,
      attribution,
    }).addTo(map);

    tileLayerRef.current = layer;
  }, [mapStyle]);

  const showAsipona = originFilter === 'both' || originFilter === 'asipona';
  const showPemex = originFilter === 'both' || originFilter === 'pemex';

  const fitMapToActiveRoutes = () => {
    const map = mapInstanceRef.current;
    if (!map || !activeAirport) return;
    const pts: [number, number][] = [[activeAirport.lat, activeAirport.lng]];
    if (showAsipona) {
      pts.push([profile.asipona.lat, profile.asipona.lng]);
      if (asiponaRoute) pts.push(...asiponaRoute.coordinates);
    }
    if (showPemex) {
      pts.push([profile.pemex.lat, profile.pemex.lng]);
      if (pemexRoute) pts.push(...pemexRoute.coordinates);
    }
    const bounds = L.latLngBounds(pts);
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [44, 44], maxZoom: 13 });
    }
  };

  // Draw real road polylines & custom markers onto Leaflet overlay layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    const overlay = overlayLayerRef.current;
    if (!map || !overlay || !activeAirport) return;

    overlay.clearLayers();

    // Draw PEMEX TASP road route first (warm amber, dashed outline)
    if (showPemex && pemexRoute && pemexRoute.coordinates.length >= 2) {
      L.polyline(pemexRoute.coordinates, {
        color: '#ffffff',
        weight: 8,
        opacity: 0.85,
        lineJoin: 'round',
      }).addTo(overlay);

      const pemLine = L.polyline(pemexRoute.coordinates, {
        color: '#d97706',
        weight: 4.5,
        opacity: 0.95,
        dashArray: originFilter === 'both' ? '10 6' : undefined,
        lineJoin: 'round',
      }).addTo(overlay);

      pemLine.bindTooltip(
        `<strong>${isEs ? profile.pemex.shortLabelEs : profile.pemex.shortLabelEn} → ${
          activeAirport.iata
        }</strong><br/>${pemexRoute.distanceKm} km · ${pemexRoute.durationMin} min`,
        { sticky: true }
      );
    }

    // Draw ASIPONA road route (ISS Marine Blue, solid crisp route)
    if (showAsipona && asiponaRoute && asiponaRoute.coordinates.length >= 2) {
      L.polyline(asiponaRoute.coordinates, {
        color: '#ffffff',
        weight: 8,
        opacity: 0.9,
        lineJoin: 'round',
      }).addTo(overlay);

      const asiLine = L.polyline(asiponaRoute.coordinates, {
        color: '#0066cc',
        weight: 5,
        opacity: 0.96,
        lineJoin: 'round',
      }).addTo(overlay);

      asiLine.bindTooltip(
        `<strong>${isEs ? profile.asipona.shortLabelEs : profile.asipona.shortLabelEn} → ${
          activeAirport.iata
        }</strong><br/>${asiponaRoute.distanceKm} km · ${asiponaRoute.durationMin} min`,
        { sticky: true }
      );
    }

    // Origin 1 Marker: ASIPONA
    if (showAsipona) {
      L.marker([profile.asipona.lat, profile.asipona.lng], {
        icon: createPinIcon(
          isEs ? profile.asipona.shortLabelEs : profile.asipona.shortLabelEn,
          '#042447',
          '#38bdf8'
        ),
        zIndexOffset: 300,
      })
        .bindPopup(
          `<div style="font-size:12px;"><strong>${
            isEs ? profile.asipona.labelEs : profile.asipona.labelEn
          }</strong><br/>${asiponaRoute?.distanceKm ?? activeAirport.fromAsipona.distanceKm} km · ${
            asiponaRoute?.durationMin ?? activeAirport.fromAsipona.driveMinutes
          } min → ${activeAirport.iata}</div>`
        )
        .addTo(overlay);
    }

    // Origin 2 Marker: PEMEX TASP / Terminal PEMEX
    if (showPemex) {
      L.marker([profile.pemex.lat, profile.pemex.lng], {
        icon: createPinIcon(
          isEs ? profile.pemex.shortLabelEs : profile.pemex.shortLabelEn,
          '#b45309',
          '#fbbf24'
        ),
        zIndexOffset: 250,
      })
        .bindPopup(
          `<div style="font-size:12px;"><strong>${
            isEs ? profile.pemex.labelEs : profile.pemex.labelEn
          }</strong><br/>${pemexRoute?.distanceKm ?? activeAirport.fromPemex.distanceKm} km · ${
            pemexRoute?.durationMin ?? activeAirport.fromPemex.driveMinutes
          } min → ${activeAirport.iata}</div>`
        )
        .addTo(overlay);
    }

    // Destination Marker: Airport IATA
    L.marker([activeAirport.lat, activeAirport.lng], {
      icon: createPinIcon(activeAirport.iata, '#047857', '#34d399', '✈'),
      zIndexOffset: 400,
    })
      .bindPopup(
        `<div style="font-size:12px;"><strong>${activeAirport.iata} — ${
          activeAirport.name
        }</strong><br/>${activeAirport.lat.toFixed(4)}°N, ${Math.abs(
          activeAirport.lng
        ).toFixed(4)}°W</div>`
      )
      .addTo(overlay);

    fitMapToActiveRoutes();
  }, [profile, activeAirport, originFilter, asiponaRoute, pemexRoute, isEs]);

  if (!activeAirport) return null;

  const displayAsiponaKm =
    asiponaRoute?.source === 'osrm'
      ? asiponaRoute.distanceKm
      : activeAirport.fromAsipona.distanceKm;
  const displayAsiponaMin =
    asiponaRoute?.source === 'osrm'
      ? asiponaRoute.durationMin
      : activeAirport.fromAsipona.driveMinutes;
  const displayPemexKm =
    pemexRoute?.source === 'osrm'
      ? pemexRoute.distanceKm
      : activeAirport.fromPemex.distanceKm;
  const displayPemexMin =
    pemexRoute?.source === 'osrm'
      ? pemexRoute.durationMin
      : activeAirport.fromPemex.driveMinutes;

  const kmDelta = Number((displayPemexKm - displayAsiponaKm).toFixed(1));
  const minDelta = displayPemexMin - displayAsiponaMin;

  const airLineAsiponaKm = haversineKm(
    profile.asipona.lat,
    profile.asipona.lng,
    activeAirport.lat,
    activeAirport.lng
  );
  const airLinePemexKm = haversineKm(
    profile.pemex.lat,
    profile.pemex.lng,
    activeAirport.lat,
    activeAirport.lng
  );

  const isLiveRoadTraced =
    asiponaRoute?.source === 'osrm' || pemexRoute?.source === 'osrm';

  return (
    <div className="border border-[#e5e5ea] rounded-xl overflow-hidden bg-white">
      {/* Toolbar */}
      <div className="px-5 py-4 bg-[#f5f5f7] border-b border-[#e5e5ea] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold text-[#1d1d1f]">
            {isEs
              ? `Mapa Cartográfico de Rutas al Aeropuerto · ${port.name.replace('Puerto de ', '')}`
              : `Cartographic Airport Route Map · ${port.name.replace('Puerto de ', '')}`}
          </h3>
          <p className="text-[12.5px] text-[#6e6e73] mt-0.5">
            {isEs
              ? `Trazado vial sobre mapa real desde ${profile.asipona.shortLabelEs} y ${profile.pemex.shortLabelEs} hacia ${activeAirport.iata}.`
              : `Real road-following route over cartography from ${profile.asipona.shortLabelEn} and ${profile.pemex.shortLabelEn} to ${activeAirport.iata}.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Origin Switcher */}
          <div
            role="group"
            aria-label={isEs ? 'Origen de ruta' : 'Route origin'}
            className="inline-flex items-center p-0.5 bg-white border border-[#d2d2d7] rounded-lg"
          >
            {(
              [
                ['both', isEs ? 'Comparar ambos' : 'Compare both'],
                ['asipona', isEs ? profile.asipona.shortLabelEs : profile.asipona.shortLabelEn],
                ['pemex', isEs ? profile.pemex.shortLabelEs : profile.pemex.shortLabelEn],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setOriginFilter(key)}
                className={`px-2.5 py-1 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap ${
                  originFilter === key
                    ? 'bg-[#042447] text-white'
                    : 'text-[#424245] hover:text-[#1d1d1f]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Airport Switcher when multiple airports exist */}
          {profile.airports.length > 1 && (
            <div
              role="group"
              aria-label={isEs ? 'Seleccionar aeropuerto' : 'Select airport'}
              className="inline-flex items-center p-0.5 bg-white border border-[#d2d2d7] rounded-lg"
            >
              {profile.airports.map((ap) => (
                <button
                  key={ap.iata}
                  type="button"
                  onClick={() => setSelectedIata(ap.iata)}
                  className={`px-2.5 py-1 text-[12px] font-mono font-semibold rounded-md transition-colors whitespace-nowrap ${
                    activeAirport.iata === ap.iata
                      ? 'bg-[#0066cc] text-white'
                      : 'text-[#424245] hover:text-[#1d1d1f]'
                  }`}
                >
                  {ap.iata}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Real Cartography Canvas + Route Details Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Interactive Leaflet Map (7 cols) */}
        <div className="lg:col-span-7 relative bg-[#e9eff5] min-h-[430px] flex flex-col border-b lg:border-b-0 lg:border-r border-[#e5e5ea]">
          {/* Floating Map Controls Bar */}
          <div className="px-3.5 py-2 bg-white/95 border-b border-[#e5e5ea] flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#424245]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#1d1d1f]">
                <span className="w-3.5 h-1 rounded-full bg-[#0066cc] inline-block" />
                {isEs ? profile.asipona.shortLabelEs : profile.asipona.shortLabelEn}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#1d1d1f]">
                <span className="w-3.5 h-0.5 border-t-2 border-dashed border-[#d97706] inline-block" />
                {isEs ? profile.pemex.shortLabelEs : profile.pemex.shortLabelEn}
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-[#047857]">
                <Plane className="w-3.5 h-3.5" />
                {activeAirport.iata}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setMapStyle((prev) => (prev === 'voyager' ? 'osm' : 'voyager'))
                }
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-[#f5f5f7] hover:bg-[#e5e5ea] text-[#1d1d1f] rounded-md transition-colors"
                title={isEs ? 'Cambiar estilo cartográfico' : 'Switch map layer'}
              >
                <Layers className="w-3 h-3" />
                {mapStyle === 'voyager' ? 'Carto Voyager' : 'OpenStreetMap'}
              </button>
              <button
                type="button"
                onClick={fitMapToActiveRoutes}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-[#f5f5f7] hover:bg-[#e5e5ea] text-[#1d1d1f] rounded-md transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                {isEs ? 'Centrar' : 'Recenter'}
              </button>
            </div>
          </div>

          {/* Live Leaflet Container */}
          <div
            ref={mapContainerRef}
            className="w-full flex-1 min-h-[365px] z-0"
            aria-label={
              isEs
                ? `Mapa interactivo de rutas desde ${profile.asipona.shortLabelEs} y ${profile.pemex.shortLabelEs} hacia ${activeAirport.iata}`
                : `Interactive route map from ${profile.asipona.shortLabelEn} and ${profile.pemex.shortLabelEn} to ${activeAirport.iata}`
            }
          />

          {/* Bottom Cartographic Strip */}
          <div className="px-3.5 py-2 bg-[#f5f5f7] border-t border-[#e5e5ea] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6e6e73]">
            <span>
              {routingBusy
                ? isEs
                  ? 'Calculando trazado vial sobre red carretera...'
                  : 'Tracing road corridor...'
                : isLiveRoadTraced
                ? isEs
                  ? 'Trazado real sobre red carretera (OSRM / OpenStreetMap)'
                  : 'Real road-following geometry (OSRM / OpenStreetMap)'
                : isEs
                ? 'Corredor carretero referencial sobre cartografía real'
                : 'Reference highway corridor over real cartography'}
            </span>
            <span className="font-mono text-[#424245]">
              {isEs ? 'Línea recta:' : 'Air line:'}{' '}
              {profile.asipona.shortLabelEs} {airLineAsiponaKm} km ·{' '}
              {profile.pemex.shortLabelEs} {airLinePemexKm} km
            </span>
          </div>
        </div>

        {/* Route Comparison Inspector (5 cols) */}
        <div className="lg:col-span-5 p-5 flex flex-col justify-between gap-4 bg-white">
          <div className="space-y-4">
            {/* Origin 1: ASIPONA */}
            <div
              className={`rounded-xl border p-4 transition-colors ${
                showAsipona
                  ? 'border-[#bae6fd] bg-[#f8fbff]'
                  : 'border-[#e5e5ea] bg-[#fafafa] opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#0066cc]">
                    <MapPin className="w-3.5 h-3.5" />
                    {isEs ? 'Origen 1 · ASIPONA' : 'Origin 1 · ASIPONA'}
                  </div>
                  <div className="text-[13.5px] font-semibold text-[#1d1d1f] mt-1">
                    {isEs ? profile.asipona.labelEs : profile.asipona.labelEn}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[18px] font-mono font-semibold text-[#042447] leading-none">
                    {displayAsiponaKm} km
                  </div>
                  <div className="text-[12px] font-mono text-[#6e6e73] mt-1">
                    {displayAsiponaMin} min
                  </div>
                </div>
              </div>

              <div className="mt-2.5 text-[12px] text-[#424245] leading-relaxed">
                <span className="font-medium text-[#1d1d1f]">
                  {isEs ? 'Ruta sugerida: ' : 'Primary route: '}
                </span>
                {isEs
                  ? activeAirport.fromAsipona.corridorEs
                  : activeAirport.fromAsipona.corridorEn}
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 text-[11.5px] text-[#6e6e73]">
                <span className="font-mono">
                  {profile.asipona.lat.toFixed(4)}°N, {Math.abs(profile.asipona.lng).toFixed(4)}°W
                </span>
                <a
                  href={buildDirectionsUrl(
                    profile.asipona.lat,
                    profile.asipona.lng,
                    activeAirport.lat,
                    activeAirport.lng
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#0066cc] hover:underline"
                >
                  <Navigation className="w-3 h-3" />
                  {isEs ? 'Abrir ruta GPS' : 'Open GPS route'}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Origin 2: PEMEX TASP / PEMEX Local */}
            <div
              className={`rounded-xl border p-4 transition-colors ${
                showPemex
                  ? 'border-[#fde68a] bg-[#fffdf5]'
                  : 'border-[#e5e5ea] bg-[#fafafa] opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#b45309]">
                    <Route className="w-3.5 h-3.5" />
                    {isEs
                      ? `Origen 2 · ${profile.pemex.shortLabelEs}`
                      : `Origin 2 · ${profile.pemex.shortLabelEn}`}
                  </div>
                  <div className="text-[13.5px] font-semibold text-[#1d1d1f] mt-1">
                    {isEs ? profile.pemex.labelEs : profile.pemex.labelEn}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[18px] font-mono font-semibold text-[#92400e] leading-none">
                    {displayPemexKm} km
                  </div>
                  <div className="text-[12px] font-mono text-[#6e6e73] mt-1">
                    {displayPemexMin} min
                  </div>
                </div>
              </div>

              <div className="mt-2.5 text-[12px] text-[#424245] leading-relaxed">
                <span className="font-medium text-[#1d1d1f]">
                  {isEs ? 'Ruta sugerida: ' : 'Primary route: '}
                </span>
                {isEs
                  ? activeAirport.fromPemex.corridorEs
                  : activeAirport.fromPemex.corridorEn}
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 text-[11.5px] text-[#6e6e73]">
                <span className="font-mono">
                  {profile.pemex.lat.toFixed(4)}°N, {Math.abs(profile.pemex.lng).toFixed(4)}°W
                </span>
                <a
                  href={buildDirectionsUrl(
                    profile.pemex.lat,
                    profile.pemex.lng,
                    activeAirport.lat,
                    activeAirport.lng
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#b45309] hover:underline"
                >
                  <Navigation className="w-3 h-3" />
                  {isEs ? 'Abrir ruta GPS' : 'Open GPS route'}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Operational Delta Footer */}
          <div className="pt-3 border-t border-[#e5e5ea] flex items-start justify-between gap-3 text-[12px]">
            <div className="text-[#424245]">
              <div className="font-semibold text-[#1d1d1f] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#042447]" />
                {isEs ? 'Diferencia operativa hacia ' : 'Transfer delta to '}
                {activeAirport.iata}
              </div>
              <p className="mt-0.5 text-[#6e6e73]">
                {kmDelta === 0
                  ? isEs
                    ? 'Distancia equivalente desde ambos recintos portuarios.'
                    : 'Equivalent transfer distance from both port points.'
                  : kmDelta > 0
                  ? isEs
                    ? `Desde ${profile.pemex.shortLabelEs} toma +${kmDelta} km (${
                        minDelta >= 0 ? `+${minDelta}` : minDelta
                      } min) adicionales frente a ${profile.asipona.shortLabelEs}.`
                    : `From ${profile.pemex.shortLabelEn} adds +${kmDelta} km (${
                        minDelta >= 0 ? `+${minDelta}` : minDelta
                      } min) vs ${profile.asipona.shortLabelEn}.`
                  : isEs
                  ? `Desde ${profile.pemex.shortLabelEs} ahorra ${Math.abs(
                      kmDelta
                    )} km (${Math.abs(minDelta)} min) respecto a ${
                      profile.asipona.shortLabelEs
                    }.`
                  : `From ${profile.pemex.shortLabelEn} saves ${Math.abs(
                      kmDelta
                    )} km (${Math.abs(minDelta)} min) vs ${
                      profile.asipona.shortLabelEn
                    }.`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
