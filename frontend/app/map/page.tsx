'use client';

import { useEffect, useRef, useState } from 'react';
import { useLang } from '../context/LanguageContext';

const WMS_URL = 'http://localhost:8080/geoserver/dengue_postgis/wms';
const WP_BOUNDS: [[number, number], [number, number]] = [
  [6.32, 79.81],
  [7.33, 80.39],
];
const WP_CENTER: [number, number] = [6.85, 80.05];
const API =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const mapTranslations = {
  EN: {
    title: 'Live Risk Map',
    sub: 'Western Province · Colombo · Gampaha · Kalutara',
    home: '← Home',
    reportBtn: '📍 Report a Site',
    resetView: '⊕ Reset View',
    mapLayers: 'Map Layers',
    riskZones: 'Risk Zones',
    riskZonesSub: 'NDCU district risk (WMS)',
    dsdBounds: 'DSD Boundaries',
    dsdBoundsSub: 'Admin divisions (WMS)',
    communityRep: 'Verified Reports',
    communityRepSub: 'Admin-approved only',
    riskLevels: 'Risk Levels',
    veryHigh: 'Very High — Colombo, Gampaha',
    high: 'High — Kalutara',
    low: 'Low risk areas',
    reportTypes: 'Verified Report Markers',
    verifiedSite: 'Confirmed breeding site',
    attribution:
      'Boundaries: Survey Dept. Sri Lanka · Risk: NDCU 2026 · Tiles: CARTO',
    dsd: 'DSD Divisions',
    districts: 'Districts',
    activeReports: 'Verified Sites',
    geoConnected: 'GeoServer connected',
    geoError: 'GeoServer offline',
    geoConnecting: 'Connecting...',
    noVerified: 'No verified reports yet',
  },

  සි: {
    title: 'සජීවී අවදානම් සිතියම',
    sub: 'බස්නාහිර පළාත · කොළඹ · ගම්පහ · කළුතර',
    home: '← මුල් පිටුව',
    reportBtn: '📍 ස්ථානයක් වාර්තා කරන්න',
    resetView: '⊕ යළිත් සකසන්න',
    mapLayers: 'සිතියම් ස්තර',
    riskZones: 'අවදානම් කලාප',
    riskZonesSub: 'NDCU දිස්ත්‍රික් අවදානම (WMS)',
    dsdBounds: 'DSD සීමා',
    dsdBoundsSub: 'පරිපාලන කොට්ඨාස (WMS)',
    communityRep: 'තහවුරු වාර්තා',
    communityRepSub: 'පරිපාලක අනුමත පමණි',
    riskLevels: 'අවදානම් මට්ටම්',
    veryHigh: 'ඉතා ඉහළ — කොළඹ, ගම්පහ',
    high: 'ඉහළ — කළුතර',
    low: 'අඩු අවදානම් ප්‍රදේශ',
    reportTypes: 'තහවුරු වාර්තා සලකුණු',
    verifiedSite: 'තහවුරු කළ බෝවන ස්ථානය',
    attribution:
      'සීමා: මිනින්දෝරු දෙපාර්තමේන්තුව · අවදානම: NDCU 2026',
    dsd: 'DSD කොට්ඨාස',
    districts: 'දිස්ත්‍රික්',
    activeReports: 'තහවුරු ස්ථාන',
    geoConnected: 'GeoServer සම්බන්ධ',
    geoError: 'GeoServer නොමැත',
    geoConnecting: 'සම්බන්ධ වෙමින්...',
    noVerified: 'තහවුරු වාර්තා නොමැත',
  },

  த: {
    title: 'நேரடி ஆபத்து வரைபடம்',
    sub: 'மேல் மாகாணம் · கொழும்பு · கம்பஹா · களுத்துறை',
    home: '← முகப்பு',
    reportBtn: '📍 தளத்தை புகாரளி',
    resetView: '⊕ காட்சியை மீட்டமை',
    mapLayers: 'வரைபட அடுக்குகள்',
    riskZones: 'ஆபத்து மண்டலங்கள்',
    riskZonesSub: 'NDCU மாவட்ட ஆபத்து (WMS)',
    dsdBounds: 'DSD எல்லைகள்',
    dsdBoundsSub: 'நிர்வாக பிரிவுகள் (WMS)',
    communityRep: 'சரிபார்க்கப்பட்ட அறிக்கைகள்',
    communityRepSub: 'நிர்வாகி அனுமதித்தவை மட்டும்',
    riskLevels: 'ஆபத்து நிலைகள்',
    veryHigh: 'மிக அதிக — கொழும்பு, கம்பஹா',
    high: 'அதிக — களுத்துறை',
    low: 'குறைந்த ஆபத்து பகுதிகள்',
    reportTypes: 'சரிபார்க்கப்பட்ட அறிக்கை குறிப்பான்கள்',
    verifiedSite: 'உறுதிப்படுத்தப்பட்ட இனப்பெருக்க தளம்',
    attribution:
      'எல்லைகள்: அளவீட்டு திணைக்களம் · ஆபத்து: NDCU 2026',
    dsd: 'DSD பிரிவுகள்',
    districts: 'மாவட்டங்கள்',
    activeReports: 'சரிபார்க்கப்பட்ட தளங்கள்',
    geoConnected: 'GeoServer இணைக்கப்பட்டது',
    geoError: 'GeoServer இல்லை',
    geoConnecting: 'இணைக்கிறது...',
    noVerified: 'சரிபார்க்கப்பட்ட அறிக்கைகள் இல்லை',
  },
};

export default function MapPage() {
  const { lang } = useLang();
  const tr = mapTranslations[lang];

  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const layerRefs = useRef<any>({});
  const reportGroupRef = useRef<any>(null);
  const refreshTimerRef =
    useRef<ReturnType<typeof setInterval> | null>(null);

  const [legendOpen, setLegendOpen] = useState(true);

  const [layerState, setLayerState] = useState({
    risk: true,
    boundaries: true,
    reports: true,
  });

  const [wmsStatus, setWmsStatus] =
    useState<'loading' | 'ok' | 'error'>('loading');

  const [reportCount, setReportCount] = useState(0);

  // ─────────────────────────────────────────────
  // Fetch ONLY verified reports
  // ─────────────────────────────────────────────
  const fetchAndPlotReports = async (L: any) => {
    try {
      const res = await fetch(`${API}/api/reports`);

      if (!res.ok) return;

      const allReports: any[] = await res.json();

      // Only show verified reports
      const verified = allReports.filter(
        (r) => r.status === 'verified'
      );

      setReportCount(verified.length);

      if (!reportGroupRef.current) return;

      reportGroupRef.current.clearLayers();

      verified.forEach((r: any) => {
        const lat = parseFloat(r.lat);
        const lng = parseFloat(r.lng);

        if (isNaN(lat) || isNaN(lng)) return;

        const circle = L.circleMarker([lat, lng], {
          radius: 10,
          fillColor: '#16a34a',
          color: '#ffffff',
          weight: 2.5,
          fillOpacity: 0.9,
        });

        const typeLabel = (r.report_type || 'unknown')
          .replace(/_/g, ' ')
          .replace(/\b\w/g, (c: string) =>
            c.toUpperCase()
          );

        const desc = r.description
          ? r.description.length > 100
            ? r.description.slice(0, 100) + '…'
            : r.description
          : '';

        circle.bindPopup(
          `
          <div style="font-family:'Segoe UI',sans-serif;min-width:190px;padding:4px;">
            
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;">
              <span style="
                width:8px;
                height:8px;
                border-radius:50%;
                background:#16a34a;
                display:inline-block;
                flex-shrink:0;
              "></span>

              <span style="
                font-weight:700;
                font-size:13px;
                color:#111;
              ">
                ✅ Verified Breeding Site
              </span>
            </div>

            <div style="
              font-size:12px;
              color:#333;
              font-weight:600;
              margin-bottom:3px;
            ">
              📍 ${r.district || 'Unknown'}
            </div>

            <div style="
              font-size:11px;
              color:#666;
              margin-bottom:${desc ? '6px' : '0'};
            ">
              ${typeLabel}
            </div>

            ${
              desc
                ? `
                  <div style="
                    font-size:11px;
                    color:#777;
                    line-height:1.4;
                    border-top:1px solid #eee;
                    padding-top:6px;
                  ">
                    ${desc}
                  </div>
                `
                : ''
            }

            <div style="
              font-size:10px;
              color:#bbb;
              margin-top:6px;
            ">
              Report #${r.report_id}
            </div>

          </div>
          `,
          {
            maxWidth: 240,
          }
        );

        circle.addTo(reportGroupRef.current);
      });
    } catch (e) {
      console.warn('Could not fetch reports:', e);
    }
  };

  // ─────────────────────────────────────────────
  // Initialise Leaflet map
  // ─────────────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    import('leaflet').then((L) => {
      // Fix marker icon paths
      delete (L.Icon.Default.prototype as any)._getIconUrl;

      L.Icon.Default.mergeOptions({
        iconRetinaUrl:
          'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',

        iconUrl:
          'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',

        shadowUrl:
          'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      });

      // ─────────────────────────────────────────
      // Create map
      // ─────────────────────────────────────────
      const map = L.map(mapRef.current!, {
        center: WP_CENTER,
        zoom: 10,
        zoomControl: false,

        maxBounds: [
          [6.1, 79.6],
          [7.6, 80.7],
        ],

        maxBoundsViscosity: 0.85,
        minZoom: 9,
        maxZoom: 17,
      });

      // ─────────────────────────────────────────
      // Base map
      // ─────────────────────────────────────────
      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
        {
          attribution: '&copy; OpenStreetMap &copy; CARTO',
          maxZoom: 19,
        }
      ).addTo(map);

      // Zoom control
      L.control
        .zoom({
          position: 'bottomright',
        })
        .addTo(map);

      map.fitBounds(WP_BOUNDS);

      // ─────────────────────────────────────────
      // WMS — Risk layer
      // ─────────────────────────────────────────
      const riskLayer = (L as any).tileLayer.wms(
        WMS_URL,
        {
          layers: 'dengue_postgis:district_risk',
          format: 'image/png',
          transparent: true,
          version: '1.1.0',
          opacity: 0.72,
        }
      );

      riskLayer.on('tileload', () =>
        setWmsStatus('ok')
      );

      riskLayer.on('tileerror', () =>
        setWmsStatus('error')
      );

      riskLayer.addTo(map);

      layerRefs.current.risk = riskLayer;

      // ─────────────────────────────────────────
      // WMS — DSD boundaries
      // ─────────────────────────────────────────
      const boundaryLayer = (L as any).tileLayer.wms(
        WMS_URL,
        {
          layers: 'dengue_postgis:gn_divisions',
          format: 'image/png',
          transparent: true,
          version: '1.1.0',
          opacity: 0.5,
        }
      );

      boundaryLayer.addTo(map);

      layerRefs.current.boundaries =
        boundaryLayer;

      // ─────────────────────────────────────────
      // Western Province bounding box
      // ─────────────────────────────────────────
      L.rectangle(WP_BOUNDS, {
        color: '#ef4444',
        weight: 1.5,
        fill: false,
        dashArray: '4 4',
        opacity: 0.35,
      }).addTo(map);

      // ─────────────────────────────────────────
      // Verified reports
      // ─────────────────────────────────────────
      const reportGroup =
        L.layerGroup().addTo(map);

      reportGroupRef.current = reportGroup;

      layerRefs.current.reports = reportGroup;

      // Store map instance
      mapInstance.current = {
        map,
        L,
      };

      // Initial report fetch
      fetchAndPlotReports(L);

      // Refresh every 30 seconds
      refreshTimerRef.current =
        setInterval(() => {
          fetchAndPlotReports(L);
        }, 30000);
    });

    // ─────────────────────────────────────────
    // Cleanup
    // ─────────────────────────────────────────
    return () => {
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current);
      }

      if (mapInstance.current?.map) {
        mapInstance.current.map.remove();

        mapInstance.current = null;
        layerRefs.current = {};
        reportGroupRef.current = null;
      }
    };
  }, []);

  // ─────────────────────────────────────────────
  // Toggle map layers
  // ─────────────────────────────────────────────
  const toggleLayer = (
    key: 'risk' | 'boundaries' | 'reports'
  ) => {
    if (!mapInstance.current?.map) return;

    const { map } = mapInstance.current;
    const layer = layerRefs.current[key];

    if (!layer) return;

    setLayerState((prev) => {
      const next = {
        ...prev,
        [key]: !prev[key],
      };

      if (next[key]) {
        map.addLayer(layer);
      } else {
        map.removeLayer(layer);
      }

      return next;
    });
  };

  // ─────────────────────────────────────────────
  // Reset map view
  // ─────────────────────────────────────────────
  const resetView = () => {
    mapInstance.current?.map?.fitBounds(
      WP_BOUNDS
    );
  };

  return (
    <main
      className="map-main"
      style={{
        background: '#0c0a0a',
        height: '100vh',
        maxHeight: '100vh',
        overflow: 'hidden',
        position: 'relative',
        fontFamily: "'Segoe UI', sans-serif",
      }}
    >

      {/* ─────────────────────────────────────── */}
      {/* MAP CSS */}
      {/* ─────────────────────────────────────── */}

      <style>{`
        .leaflet-container {
          width: 100% !important;
          height: 100% !important;
          background: #e8e4df !important;
        }

        /* Fix iOS Safari 100vh */
        @supports (-webkit-touch-callout: none) {
          .map-main {
            height: -webkit-fill-available !important;
          }
        }

        /* Map controls on mobile */
        @media (max-width: 600px) {
          .leaflet-control-zoom {
            transform: scale(1.2);
            transform-origin: bottom right;
          }
        }

        .leaflet-popup-content-wrapper {
          border-radius: 12px !important;
          box-shadow: 0 8px 32px rgba(0,0,0,0.3) !important;
          max-width: 220px !important;
        }

        .leaflet-control-zoom {
          border: 1px solid rgba(255,255,255,0.15) !important;
          border-radius: 10px !important;
          overflow: hidden;
        }

        .leaflet-control-zoom a {
          background: rgba(12,10,10,0.9) !important;
          color: white !important;
          border-bottom: 1px solid rgba(255,255,255,0.1) !important;
        }

        .leaflet-control-zoom a:hover {
          background: rgba(220,38,38,0.3) !important;
        }

        .leaflet-attribution-flag {
          display: none !important;
        }
      `}</style>

      {/* ─────────────────────────────────────── */}
      {/* TOP BAR */}
      {/* ─────────────────────────────────────── */}

      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          background: 'rgba(12,10,10,0.93)',
          backdropFilter: 'blur(20px)',
          borderBottom:
            '1px solid rgba(220,38,38,0.15)',
          padding: '0.8rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >

        {/* Left — home + title */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <a
            href="/"
            style={{
              color: 'rgba(255,255,255,0.6)',
              textDecoration: 'none',
              fontSize: '0.82rem',
              border:
                '1px solid rgba(255,255,255,0.12)',
              padding: '5px 12px',
              borderRadius: '8px',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.borderColor =
                'rgba(220,38,38,0.4)')
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.borderColor =
                'rgba(255,255,255,0.12)')
            }
          >
            {tr.home}
          </a>

          <div
            style={{
              width: 1,
              height: 24,
              background:
                'rgba(255,255,255,0.08)',
            }}
          />

          <div>
            <div
              style={{
                fontWeight: 700,
                fontSize: '0.95rem',
                color: 'white',
              }}
            >
              🗺️ {tr.title}
            </div>

            <div
              style={{
                fontSize: '0.68rem',
                color: 'rgba(255,255,255,0.3)',
              }}
            >
              {tr.sub}
            </div>
          </div>
        </div>

        {/* Centre — GeoServer status */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <div
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background:
                wmsStatus === 'ok'
                  ? '#22c55e'
                  : wmsStatus === 'error'
                    ? '#dc2626'
                    : '#d97706',
              boxShadow:
                `0 0 8px ${
                  wmsStatus === 'ok'
                    ? '#22c55e'
                    : wmsStatus === 'error'
                      ? '#dc2626'
                      : '#d97706'
                }`,
            }}
          />

          <span
            style={{
              fontSize: '0.7rem',
              color: 'rgba(255,255,255,0.35)',
            }}
          >
            {wmsStatus === 'ok'
              ? tr.geoConnected
              : wmsStatus === 'error'
                ? tr.geoError
                : tr.geoConnecting}
          </span>
        </div>

        {/* Right — buttons */}
        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
            alignItems: 'center',
          }}
        >
          <button
            onClick={resetView}
            style={{
              background:
                'rgba(255,255,255,0.05)',
              border:
                '1px solid rgba(255,255,255,0.12)',
              color: 'rgba(255,255,255,0.6)',
              padding: '6px 12px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '0.78rem',
            }}
          >
            {tr.resetView}
          </button>

          <a
            href="/report"
            style={{
              background:
                'linear-gradient(135deg,#dc2626,#991b1b)',
              color: 'white',
              padding: '6px 16px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '0.82rem',
              boxShadow:
                '0 0 20px rgba(220,38,38,0.4)',
            }}
          >
            {tr.reportBtn}
          </a>
        </div>
      </div>

      {/* ─────────────────────────────────────── */}
      {/* MAP */}
      {/* ─────────────────────────────────────── */}

      <div
        ref={mapRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 1,
        }}
      />

      {/* ─────────────────────────────────────── */}
      {/* LAYER PANEL */}
      {/* ─────────────────────────────────────── */}

      <div
        style={{
          position: 'fixed',
          top: 76,
          left: 16,
          zIndex: 999,
          width: legendOpen ? 258 : 46,
          background:
            'rgba(12,10,10,0.93)',
          backdropFilter: 'blur(20px)',
          border:
            '1px solid rgba(255,255,255,0.1)',
          borderRadius: '14px',
          overflow: 'hidden',
          transition: 'width 0.25s ease',
        }}
      >

        {/* Panel header */}
        <div
          onClick={() =>
            setLegendOpen((p) => !p)
          }
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent:
              'space-between',
            padding: '0.75rem 0.9rem',
            cursor: 'pointer',
            borderBottom: legendOpen
              ? '1px solid rgba(255,255,255,0.07)'
              : 'none',
          }}
        >
          {legendOpen && (
            <span
              style={{
                fontSize: '0.82rem',
                fontWeight: 700,
                color: 'white',
                whiteSpace: 'nowrap',
              }}
            >
              {tr.mapLayers}
            </span>
          )}

          <span
            style={{
              color: '#ef4444',
              fontSize: '0.8rem',
              marginLeft: legendOpen
                ? 0
                : 'auto',
              marginRight: legendOpen
                ? 0
                : 'auto',
            }}
          >
            {legendOpen ? '◀' : '▶'}
          </span>
        </div>

        {legendOpen && (
          <div
            style={{
              padding: '0.75rem',
            }}
          >

            {/* Layer toggles */}
            {(
              [
                {
                  key: 'risk',
                  label: tr.riskZones,
                  icon: '🔴',
                  desc: tr.riskZonesSub,
                },
                {
                  key: 'boundaries',
                  label: tr.dsdBounds,
                  icon: '🗺️',
                  desc: tr.dsdBoundsSub,
                },
                {
                  key: 'reports',
                  label: tr.communityRep,
                  icon: '✅',
                  desc: tr.communityRepSub,
                },
              ] as const
            ).map((l) => {
              const active =
                layerState[l.key];

              return (
                <div
                  key={l.key}
                  onClick={() =>
                    toggleLayer(l.key)
                  }
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                    padding: '0.55rem 0.6rem',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    marginBottom: '3px',
                    background: active
                      ? 'rgba(220,38,38,0.1)'
                      : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${
                      active
                        ? 'rgba(220,38,38,0.25)'
                        : 'rgba(255,255,255,0.06)'
                    }`,
                    transition:
                      'all 0.2s',
                    userSelect: 'none',
                  }}
                >
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: '3px',
                      flexShrink: 0,
                      background: active
                        ? '#dc2626'
                        : 'rgba(255,255,255,0.15)',
                      border: `1px solid ${
                        active
                          ? '#ef4444'
                          : 'rgba(255,255,255,0.2)'
                      }`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent:
                        'center',
                    }}
                  >
                    {active && (
                      <span
                        style={{
                          color: 'white',
                          fontSize: '9px',
                        }}
                      >
                        ✓
                      </span>
                    )}
                  </div>

                  <span
                    style={{
                      fontSize: '0.95rem',
                    }}
                  >
                    {l.icon}
                  </span>

                  <div>
                    <div
                      style={{
                        fontSize: '0.78rem',
                        color: active
                          ? 'white'
                          : 'rgba(255,255,255,0.5)',
                        fontWeight: 600,
                      }}
                    >
                      {l.label}
                    </div>

                    <div
                      style={{
                        fontSize: '0.62rem',
                        color:
                          'rgba(255,255,255,0.28)',
                      }}
                    >
                      {l.desc}
                    </div>
                  </div>
                </div>
              );
            })}

            <div
              style={{
                height: 1,
                background:
                  'rgba(255,255,255,0.07)',
                margin: '0.75rem 0',
              }}
            />

            {/* Risk level legend */}
            <div
              style={{
                fontSize: '0.62rem',
                color:
                  'rgba(255,255,255,0.35)',
                marginBottom: '0.5rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              {tr.riskLevels}
            </div>

            {[
              {
                dot: '#dc2626',
                label: tr.veryHigh,
              },
              {
                dot: '#d97706',
                label: tr.high,
              },
              {
                dot: '#16a34a',
                label: tr.low,
              },
            ].map((r, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  marginBottom: '5px',
                }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '2px',
                    background: r.dot,
                    flexShrink: 0,
                    boxShadow:
                      `0 0 4px ${r.dot}80`,
                  }}
                />

                <span
                  style={{
                    fontSize: '0.68rem',
                    color:
                      'rgba(255,255,255,0.45)',
                  }}
                >
                  {r.label}
                </span>
              </div>
            ))}

            <div
              style={{
                height: 1,
                background:
                  'rgba(255,255,255,0.07)',
                margin: '0.75rem 0',
              }}
            />

            {/* Verified report legend */}
            <div
              style={{
                fontSize: '0.62rem',
                color:
                  'rgba(255,255,255,0.35)',
                marginBottom: '0.5rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              {tr.reportTypes}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                marginBottom: '5px',
              }}
            >
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: '#16a34a',
                  flexShrink: 0,
                  boxShadow:
                    '0 0 4px #16a34a80',
                }}
              />

              <span
                style={{
                  fontSize: '0.68rem',
                  color:
                    'rgba(255,255,255,0.45)',
                }}
              >
                {tr.verifiedSite}
              </span>
            </div>

            {/* Pending report note */}
            <div
              style={{
                marginTop: '0.75rem',
                padding: '0.5rem 0.75rem',
                background:
                  'rgba(217,119,6,0.08)',
                border:
                  '1px solid rgba(217,119,6,0.2)',
                borderRadius: '8px',
                fontSize: '0.62rem',
                color:
                  'rgba(255,255,255,0.35)',
                lineHeight: 1.4,
              }}
            >
              ℹ️ Only admin-approved reports
              appear on this map
            </div>
          </div>
        )}
      </div>

      {/* ─────────────────────────────────────── */}
      {/* BOTTOM STATS BAR */}
      {/* ─────────────────────────────────────── */}

      <div
        style={{
          position: 'fixed',
          bottom: 12,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 999,
          display: 'flex',
          gap: '0.5rem',
        }}
      >
        {[
          {
            val: '40',
            label: tr.dsd,
          },
          {
            val: '3',
            label: tr.districts,
          },
          {
            val: reportCount.toString(),
            label: tr.activeReports,
          },
        ].map((s, i) => (
          <div
            key={i}
            style={{
              background:
                'rgba(12,10,10,0.9)',
              backdropFilter: 'blur(10px)',
              border:
                '1px solid rgba(255,255,255,0.1)',
              borderRadius: '10px',
              padding: '0.4rem 1rem',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontWeight: 700,
                fontSize: '0.9rem',
                color: '#ef4444',
              }}
            >
              {s.val}
            </div>

            <div
              style={{
                fontSize: '0.62rem',
                color:
                  'rgba(255,255,255,0.3)',
              }}
            >
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* ─────────────────────────────────────── */}
      {/* ATTRIBUTION */}
      {/* ─────────────────────────────────────── */}

      <div
        style={{
          position: 'fixed',
          bottom: 12,
          right: 60,
          zIndex: 999,
          background:
            'rgba(12,10,10,0.8)',
          backdropFilter: 'blur(10px)',
          border:
            '1px solid rgba(255,255,255,0.07)',
          borderRadius: '8px',
          padding: '4px 10px',
          fontSize: '0.6rem',
          color:
            'rgba(255,255,255,0.25)',
        }}
      >
        {tr.attribution}
      </div>

    </main>
  );
}