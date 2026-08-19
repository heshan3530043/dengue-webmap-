'use client';
import { useState, useEffect, useCallback } from 'react';
import { useLang } from '../context/LanguageContext';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const DISTRICT_COLORS: Record<string, string> = {
  Colombo: '#dc2626', Gampaha: '#ea580c', Kalutara: '#d97706', Unknown: '#6b7280',
};
const TYPE_COLORS = ['#dc2626', '#ea580c', '#d97706', '#16a34a', '#0369a1', '#7c3aed'];
const STATUS_COLORS: Record<string, string> = {
  pending: '#d97706', verified: '#16a34a', rejected: '#dc2626',
};

// ── REAL NDCU DATA — July 2026 ──
const GOV_DATA = {
  islandTotal: 65034,
  wpTotal: 34268,
  colombo: { cases: 11347, risk: 'Very High', color: '#dc2626', level: 85 },
  gampaha: { cases: 13322, risk: 'Very High', color: '#dc2626', level: 100 },
  kalutara: { cases: 4354, risk: 'High', color: '#d97706', level: 40 },
  deaths: 45,
  weeklyAvg: 2677,
  highRiskMOH: 175,
  monthlyTrend: [
    { month: 'Jan', cases: 7866, current: false },
    { month: 'Feb', cases: 5721, current: false },
    { month: 'Mar', cases: 6013, current: false },
    { month: 'Apr', cases: 5651, current: false },
    { month: 'May', cases: 8590, current: false },
    { month: 'Jun', cases: 21539, current: false },
    { month: 'Jul', cases: 9654, current: true },
  ],
  yearHistory: [
    { year: '2022', cases: 48801, deaths: 50, current: false },
    { year: '2023', cases: 73024, deaths: 61, current: false },
    { year: '2024', cases: 49877, deaths: 24, current: false },
    { year: '2026', cases: 65034, deaths: 45, current: true },
  ],
  riskFactors: [
    { factor: 'SW Monsoon Active', status: 'CRITICAL', color: '#7f1d1d', icon: '🌧️' },
    { factor: 'Temperature 28–34°C', status: 'FAVORABLE', color: '#ea580c', icon: '🌡️' },
    { factor: 'Humidity 80–90%', status: 'HIGH', color: '#dc2626', icon: '💧' },
    { factor: 'Urban Density (WP)', status: 'CRITICAL', color: '#7f1d1d', icon: '🏙️' },
    { factor: '175 High-Risk MOH Areas', status: 'ACTIVE', color: '#dc2626', icon: '⚠️' },
    { factor: 'Weekly avg 2,677 cases', status: 'RISING', color: '#ea580c', icon: '📈' },
  ],
};

const dashTr = {
  EN: {
    title: 'Dengue Dashboard', sub: 'Western Province — Real-time & Official Data',
    tab1: '🏛️ Government Data', tab2: '👥 Community Reports', tab3: '📊 Combined Overview',
    lastUpdated: 'Last updated', refresh: '🔄 Refresh', loading: 'Loading...', noData: 'No data yet',
    govTitle: 'NDCU Official Data — 2026',
    govSub: 'Source: National Dengue Control Unit, Ministry of Health Sri Lanka · As of July 9, 2026',
    islandTotal: 'Island-wide Cases', wpCases: 'Western Province', gampahaCases: 'Gampaha Cases',
    colomboCases: 'Colombo Cases', kalutaraCases: 'Kalutara Cases', deaths: 'Deaths',
    weeklyAvg: 'Weekly Average', highRisk: 'High-Risk MOH Zones',
    distRisk: 'District Risk Levels', monthlyTrend: 'Monthly Trend — 2026 (Jan–Jul)',
    riskFactors: 'Current Risk Factors', yearComp: 'Historical Comparison · Island-wide',
    commTitle: 'Community Reports — Live Data',
    commSub: 'Real-time data from public submissions · Auto-refreshes every 30 seconds',
    totalReports: 'Total Reports', verified: 'Verified', pending: 'Pending', rejected: 'Rejected',
    byDistrict: 'Reports by District', byType: 'Reports by Type',
    byStatus: 'Reports by Status', byMonth: 'Monthly Reports Trend',
    recentReports: 'Recent Submissions', noReports: 'No community reports yet. Be the first to report!',
    reportNow: '📍 Report Now',
    ovTitle: 'Combined Overview', ovSub: 'Government data + Community reports',
    activeHotspots: 'Active Hotspots', dataSource: 'Data Sources',
    wpShare: 'WP Share of Island',
  },
  සි: {
    title: 'ඩෙංගු උපකරණ', sub: 'බස්නාහිර පළාත — සජීවී සහ නිල දත්ත',
    tab1: '🏛️ රජයේ දත්ත', tab2: '👥 ප්‍රජා වාර්තා', tab3: '📊 සමස්ත දළ විශ්ලේෂණය',
    lastUpdated: 'අවසන් යාවත්කාලීන', refresh: '🔄 යළිත් පූරණය', loading: 'පූරණය...', noData: 'දත්ත නොමැත',
    govTitle: 'NDCU නිල දත්ත — 2026',
    govSub: 'මූලාශ්‍රය: ජාතික ඩෙංගු පාලන ඒකකය · 2026 ජූලි 9 දිනට',
    islandTotal: 'දිවයින් මුළු සිද්ධීන්', wpCases: 'බස්නාහිර පළාත', gampahaCases: 'ගම්පහ සිද්ධීන්',
    colomboCases: 'කොළඹ සිද්ධීන්', kalutaraCases: 'කළුතර සිද්ධීන්', deaths: 'මරණ',
    weeklyAvg: 'සතිපතා සාමාන්‍යය', highRisk: 'ඉහළ අවදානම් MOH කලාප',
    distRisk: 'දිස්ත්‍රික් අවදානම් මට්ටම්', monthlyTrend: 'මාසික ප්‍රවණතාව — 2026',
    riskFactors: 'වර්තමාන අවදානම් සාධක', yearComp: 'ඓතිහාසික සංසන්දනය',
    commTitle: 'ප්‍රජා වාර්තා — සජීවී දත්ත',
    commSub: 'ජනතා ඉදිරිපත් කිරීම් වලින් සජීවී දත්ත · සෑම තත්පර 30කට යාවත්කාලීන',
    totalReports: 'මුළු වාර්තා', verified: 'තහවුරු කළ', pending: 'සමාලෝචනය', rejected: 'ප්‍රතික්ෂේප',
    byDistrict: 'දිස්ත්‍රික් අනුව', byType: 'වර්ගය අනුව',
    byStatus: 'තත්ත්වය අනුව', byMonth: 'මාසික ප්‍රවණතාව',
    recentReports: 'මෑත ඉදිරිපත් කිරීම්', noReports: 'ප්‍රජා වාර්තා ඉදිරිපත් කර නැත. ප්‍රථමයා වන්න!',
    reportNow: '📍 දැන් වාර්තා කරන්න',
    ovTitle: 'සමස්ත දළ විශ්ලේෂණය', ovSub: 'රජයේ දත්ත + ප්‍රජා වාර්තා',
    activeHotspots: 'ක්‍රියාකාරී හොට්ස්පොට්', dataSource: 'දත්ත මූලාශ්‍ර',
    wpShare: 'දිවයිනේ WP කොටස',
  },
  த: {
    title: 'டெங்கு டாஷ்போர்டு', sub: 'மேல் மாகாணம் — நேரடி மற்றும் அதிகாரப்பூர்வ தரவு',
    tab1: '🏛️ அரசு தரவு', tab2: '👥 சமூக அறிக்கைகள்', tab3: '📊 ஒருங்கிணைந்த கண்ணோட்டம்',
    lastUpdated: 'கடைசியாக புதுப்பிக்கப்பட்டது', refresh: '🔄 புதுப்பி', loading: 'ஏற்றுகிறது...', noData: 'தரவு இல்லை',
    govTitle: 'NDCU அதிகாரப்பூர்வ தரவு — 2026',
    govSub: 'ஆதாரம்: தேசிய டெங்கு கட்டுப்பாட்டு அலகு · ஜூலை 9, 2026 வரை',
    islandTotal: 'தீவு முழு வழக்குகள்', wpCases: 'மேல் மாகாணம்', gampahaCases: 'கம்பஹா வழக்குகள்',
    colomboCases: 'கொழும்பு வழக்குகள்', kalutaraCases: 'களுத்துறை வழக்குகள்', deaths: 'இறப்புகள்',
    weeklyAvg: 'வாராந்திர சராசரி', highRisk: 'அதிக ஆபத்து MOH மண்டலங்கள்',
    distRisk: 'மாவட்ட ஆபத்து நிலைகள்', monthlyTrend: 'மாதாந்திர போக்கு — 2026',
    riskFactors: 'தற்போதைய ஆபத்து காரணிகள்', yearComp: 'வரலாற்று ஒப்பீடு',
    commTitle: 'சமூக அறிக்கைகள் — நேரடி தரவு',
    commSub: 'பொதுமக்கள் சமர்ப்பிப்புகளிலிருந்து நேரடி தரவு · ஒவ்வொரு 30 வினாடியும் புதுப்பிக்கப்படுகிறது',
    totalReports: 'மொத்த அறிக்கைகள்', verified: 'சரிபார்க்கப்பட்டது', pending: 'மதிப்பாய்வில்', rejected: 'நிராகரிக்கப்பட்டது',
    byDistrict: 'மாவட்டம் வாரியாக', byType: 'வகை வாரியாக',
    byStatus: 'நிலை வாரியாக', byMonth: 'மாதாந்திர போக்கு',
    recentReports: 'சமீபத்திய சமர்ப்பிப்புகள்', noReports: 'சமூக அறிக்கைகள் இல்லை. முதலில் புகாரளியுங்கள்!',
    reportNow: '📍 இப்போதே புகாரளி',
    ovTitle: 'ஒருங்கிணைந்த கண்ணோட்டம்', ovSub: 'அரசு தரவு + சமூக அறிக்கைகள்',
    activeHotspots: 'செயலில் உள்ள ஹாட்ஸ்பாட்', dataSource: 'தரவு ஆதாரங்கள்',
    wpShare: 'தீவு மொத்தத்தில் WP பங்கு',
  },
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'rgba(12,10,10,0.97)', border: '1px solid rgba(220,38,38,0.3)', borderRadius: '10px', padding: '10px 14px', fontSize: '0.8rem' }}>
      <p style={{ color: 'rgba(255,255,255,0.55)', marginBottom: '4px', fontWeight: 600 }}>{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color || '#ef4444', fontWeight: 700, margin: 0 }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}
        </p>
      ))}
    </div>
  );
};

function StatCard({ value, label, icon, color, sub }: { value: string | number; label: string; icon: string; color: string; sub?: string }) {
  return (
    <div style={{
      background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(16px)',
      border: `1px solid ${color}25`, borderTop: `3px solid ${color}`,
      borderRadius: '14px', padding: '1.2rem',
      transition: 'all 0.25s', cursor: 'default',
    }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = `${color}12`; (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'; (e.currentTarget as HTMLElement).style.boxShadow = `0 10px 30px ${color}20`; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0.45)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
    >
      <div style={{ fontSize: '1.4rem', marginBottom: '0.4rem' }}>{icon}</div>
      <div style={{ fontSize: '1.7rem', fontWeight: 800, color, letterSpacing: '-1px', textShadow: `0 0 20px ${color}50` }}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
      <div style={{ fontSize: '0.78rem', color: 'white', fontWeight: 600, marginTop: '3px' }}>{label}</div>
      {sub && <div style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.35)', marginTop: '2px' }}>{sub}</div>}
    </div>
  );
}

function ChartCard({ title, children, height = 240 }: { title: string; children: React.ReactNode; height?: number }) {
  return (
    <div style={{
      background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(16px)',
      border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '1.25rem',
    }}>
      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'rgba(255,255,255,0.55)', marginBottom: '1rem', letterSpacing: '0.03em' }}>{title}</div>
      <div style={{ height }}>{children}</div>
    </div>
  );
}

export default function DashboardPage() {
  const { lang } = useLang();
  const tr = dashTr[lang];

  const [activeTab, setActiveTab] = useState<'government' | 'community' | 'overview'>('government');
  const [commData, setCommData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('');

  const fetchCommunityData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/dashboard/community`);
      if (res.ok) {
        setCommData(await res.json());
        setLastUpdated(new Date().toLocaleTimeString());
      }
    } catch {
      setCommData({
        totals: { total_reports: 0, verified_reports: 0, pending_reports: 0, rejected_reports: 0 },
        byDistrict: [], byType: [], byMonth: [], recent: [],
      });
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchCommunityData(); }, [fetchCommunityData]);
  useEffect(() => {
    const interval = setInterval(fetchCommunityData, 30000);
    return () => clearInterval(interval);
  }, [fetchCommunityData]);

  const wpShare = Math.round((GOV_DATA.wpTotal / GOV_DATA.islandTotal) * 100);
  const totalComm = parseInt(commData?.totals?.total_reports || '0');
  const verifiedComm = parseInt(commData?.totals?.verified_reports || '0');
  const pendingComm = parseInt(commData?.totals?.pending_reports || '0');
  const rejectedComm = parseInt(commData?.totals?.rejected_reports || '0');

  const statusPieData = [
    { name: tr.verified, value: verifiedComm, color: '#16a34a' },
    { name: tr.pending, value: pendingComm, color: '#d97706' },
    { name: tr.rejected, value: rejectedComm, color: '#dc2626' },
  ].filter(d => d.value > 0);

  const typeData = (commData?.byType || []).map((t: any) => ({
    name: t.report_type?.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()),
    count: parseInt(t.count),
  }));

  const monthData = (commData?.byMonth || []).map((m: any) => ({
    month: m.month, reports: parseInt(m.count),
  }));

  const cardBg: React.CSSProperties = {
    background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '1.25rem',
  };

  return (
    <main style={{ minHeight: '100vh', color: 'white', fontFamily: "'Segoe UI', sans-serif", position: 'relative' }}>

      {/* ── BACKGROUND IMAGE ── */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0,
        backgroundImage: `
          linear-gradient(135deg,
            rgba(12,10,10,0.88) 0%,
            rgba(25,6,6,0.85) 40%,
            rgba(12,10,10,0.90) 100%
          ),
          url('/dashboard-bg.png')
        `,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }} />

      {/* Grid overlay */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
        backgroundImage: `
          linear-gradient(rgba(220,38,38,0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(220,38,38,0.04) 1px, transparent 1px)
        `,
        backgroundSize: '55px 55px',
      }} />

      {/* Red radial glow top-left */}
      <div style={{
        position: 'fixed', top: '-10%', left: '-5%', zIndex: 0, pointerEvents: 'none',
        width: 600, height: 600,
        background: 'radial-gradient(circle, rgba(220,38,38,0.08) 0%, transparent 65%)',
      }} />

      {/* Red radial glow bottom-right */}
      <div style={{
        position: 'fixed', bottom: '-10%', right: '-5%', zIndex: 0, pointerEvents: 'none',
        width: 500, height: 500,
        background: 'radial-gradient(circle, rgba(127,29,29,0.1) 0%, transparent 65%)',
      }} />

      {/* ── HEADER ── */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(12,10,10,0.92)', backdropFilter: 'blur(24px)',
        borderBottom: '1px solid rgba(220,38,38,0.18)',
        padding: '0.85rem 2rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <a href="/" style={{
            color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '0.82rem',
            border: '1px solid rgba(255,255,255,0.12)', padding: '5px 12px', borderRadius: '8px', transition: 'all 0.2s',
          }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(220,38,38,0.4)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')}
          >← Home</a>
          <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.08)' }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'white' }}>📊 {tr.title}</div>
            <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.3)' }}>{tr.sub}</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {lastUpdated && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block', boxShadow: '0 0 6px #22c55e' }} />
              <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.3)' }}>{tr.lastUpdated}: {lastUpdated}</span>
            </div>
          )}
          <button onClick={fetchCommunityData} disabled={loading} style={{
            background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.25)',
            color: '#ef4444', padding: '5px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.78rem',
          }}>{loading ? '⏳' : tr.refresh}</button>
          <a href="/map" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)', padding: '5px 12px', borderRadius: '8px', textDecoration: 'none', fontSize: '0.78rem' }}>🗺️ Map</a>
          <a href="/report" style={{ background: 'linear-gradient(135deg,#dc2626,#991b1b)', color: 'white', padding: '5px 12px', borderRadius: '8px', textDecoration: 'none', fontSize: '0.78rem', fontWeight: 600, boxShadow: '0 0 16px rgba(220,38,38,0.3)' }}>📍 Report</a>
        </div>
      </header>

      {/* ── CONTENT ── */}
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1200, margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>

        {/* TABS */}
        <div style={{
          display: 'flex', gap: '0.5rem', marginBottom: '2rem',
          background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(16px)',
          borderRadius: '14px', padding: '4px',
          border: '1px solid rgba(255,255,255,0.07)',
        }}>
          {([
            { key: 'government', label: tr.tab1 },
            { key: 'community', label: tr.tab2 },
            { key: 'overview', label: tr.tab3 },
          ] as const).map((tab) => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
              flex: 1, padding: '0.7rem 1rem', borderRadius: '10px', cursor: 'pointer',
              fontWeight: 600, fontSize: '0.85rem', transition: 'all 0.2s',
              background: activeTab === tab.key ? 'rgba(220,38,38,0.2)' : 'transparent',
              border: `1px solid ${activeTab === tab.key ? '#dc2626' : 'transparent'}`,
              color: activeTab === tab.key ? '#fca5a5' : 'rgba(255,255,255,0.45)',
              boxShadow: activeTab === tab.key ? '0 0 20px rgba(220,38,38,0.15)' : 'none',
            }}>{tab.label}</button>
          ))}
        </div>

        {/* ── TAB 1: GOVERNMENT ── */}
        {activeTab === 'government' && (
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'white', marginBottom: '3px' }}>{tr.govTitle}</h2>
              <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)' }}>{tr.govSub}</p>
              {/* Data freshness banner */}
              <div style={{
                marginTop: '0.75rem', padding: '0.6rem 1rem',
                background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)',
                borderRadius: '8px', backdropFilter: 'blur(10px)',
                display: 'flex', alignItems: 'center', gap: '8px',
              }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#ef4444', flexShrink: 0, boxShadow: '0 0 8px #ef4444' }} />
                <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)' }}>
                  Real NDCU data · <strong style={{ color: '#fca5a5' }}>July 9, 2026 (Week 27)</strong> · July figures partial (to Jul 8) ·
                  <a href="https://www.dengue.health.gov.lk" target="_blank" rel="noopener noreferrer" style={{ color: '#ef4444', marginLeft: '4px' }}>dengue.health.gov.lk</a>
                </span>
              </div>
            </div>

            {/* Stats grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(148px, 1fr))', gap: '0.85rem', marginBottom: '1.5rem' }}>
              <StatCard value={GOV_DATA.islandTotal.toLocaleString()} label={tr.islandTotal} icon="🇱🇰" color="#ef4444" sub="As of July 9, 2026" />
              <StatCard value={GOV_DATA.wpTotal.toLocaleString()} label={tr.wpCases} icon="📍" color="#dc2626" sub={`${wpShare}% of island`} />
              <StatCard value={GOV_DATA.gampaha.cases.toLocaleString()} label={tr.gampahaCases} icon="🔴" color="#dc2626" sub="Highest district" />
              <StatCard value={GOV_DATA.colombo.cases.toLocaleString()} label={tr.colomboCases} icon="🔴" color="#dc2626" sub="Very High Risk" />
              <StatCard value={GOV_DATA.kalutara.cases.toLocaleString()} label={tr.kalutaraCases} icon="🟠" color="#d97706" sub="High Risk" />
              <StatCard value={GOV_DATA.deaths} label={tr.deaths} icon="⚠️" color="#7f1d1d" sub="CFR 0.07%" />
              <StatCard value={GOV_DATA.weeklyAvg.toLocaleString()} label={tr.weeklyAvg} icon="📊" color="#ea580c" sub="Week 27 · 2026" />
              <StatCard value={GOV_DATA.highRiskMOH} label={tr.highRisk} icon="🏥" color="#dc2626" sub="Island-wide" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              {/* District risk bars */}
              <ChartCard title={tr.distRisk} height={210}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', paddingTop: '0.25rem' }}>
                  {[
                    { name: 'Gampaha', ...GOV_DATA.gampaha },
                    { name: 'Colombo', ...GOV_DATA.colombo },
                    { name: 'Kalutara', ...GOV_DATA.kalutara },
                  ].map((d) => (
                    <div key={d.name}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                        <span style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.75)', fontWeight: 600 }}>{d.name}</span>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)' }}>{d.cases.toLocaleString()}</span>
                          <span style={{ fontSize: '0.6rem', color: d.color, fontWeight: 700, background: `${d.color}18`, padding: '1px 7px', borderRadius: '8px' }}>{d.risk}</span>
                        </div>
                      </div>
                      <div style={{ height: 10, background: 'rgba(255,255,255,0.07)', borderRadius: '5px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${d.level}%`, background: `linear-gradient(90deg, ${d.color}80, ${d.color})`, borderRadius: '5px', boxShadow: `0 0 10px ${d.color}80` }} />
                      </div>
                      <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.22)', marginTop: '3px' }}>
                        {((d.cases / GOV_DATA.wpTotal) * 100).toFixed(1)}% of Western Province
                      </div>
                    </div>
                  ))}
                </div>
              </ChartCard>

              {/* Risk factors */}
              <ChartCard title={tr.riskFactors} height={210}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {GOV_DATA.riskFactors.map((f, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '0.45rem 0.75rem', background: `${f.color}10`,
                      border: `1px solid ${f.color}25`, borderRadius: '8px',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                        <span style={{ fontSize: '0.9rem' }}>{f.icon}</span>
                        <span style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.7)' }}>{f.factor}</span>
                      </div>
                      <span style={{ fontSize: '0.58rem', fontWeight: 700, color: f.color, background: `${f.color}20`, padding: '2px 7px', borderRadius: '6px', flexShrink: 0 }}>{f.status}</span>
                    </div>
                  ))}
                </div>
              </ChartCard>
            </div>

            {/* Monthly trend — Jan–Jul 2026 actual NDCU data */}
            <ChartCard title={`${tr.monthlyTrend} · NDCU Actual Data`} height={230}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={GOV_DATA.monthlyTrend} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="cases" name="Island Cases" radius={[4, 4, 0, 0]}>
                    {GOV_DATA.monthlyTrend.map((entry, i) => (
                      <Cell key={i} fill={
                        entry.current ? '#fbbf24' :
                        entry.cases > 15000 ? '#dc2626' :
                        entry.cases > 8000 ? '#ea580c' : '#d97706'
                      } />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', gap: '1.2rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
                {[
                  { dot: '#d97706', label: '< 8,000' },
                  { dot: '#ea580c', label: '8,000–15,000' },
                  { dot: '#dc2626', label: '> 15,000 (Peak)' },
                  { dot: '#fbbf24', label: 'Jul — partial (to Jul 8)' },
                ].map((l, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '2px', background: l.dot }} />
                    <span style={{ fontSize: '0.63rem', color: 'rgba(255,255,255,0.32)' }}>{l.label}</span>
                  </div>
                ))}
              </div>
            </ChartCard>

            {/* Historical comparison — 2026 is current */}
            <div style={{ ...cardBg, marginTop: '1rem' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'rgba(255,255,255,0.55)', marginBottom: '1rem' }}>
                {tr.yearComp}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                {GOV_DATA.yearHistory.map((y) => {
                  const color = y.cases > 60000 ? '#dc2626' : y.cases > 45000 ? '#ea580c' : '#d97706';
                  return (
                    <div key={y.year} style={{
                      padding: '1rem',
                      background: y.current ? 'rgba(220,38,38,0.12)' : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${y.current ? 'rgba(220,38,38,0.35)' : 'rgba(255,255,255,0.06)'}`,
                      borderRadius: '10px', position: 'relative',
                      boxShadow: y.current ? '0 0 20px rgba(220,38,38,0.12)' : 'none',
                    }}>
                      {y.current && (
                        <div style={{
                          position: 'absolute', top: 6, right: 8,
                          fontSize: '0.52rem', color: '#ef4444', fontWeight: 700,
                          background: 'rgba(220,38,38,0.15)', padding: '2px 6px', borderRadius: '4px'
                        }}>2026 YTD</div>
                      )}
                      <div style={{ fontSize: '1rem', fontWeight: 800, color }}>{y.year}</div>
                      <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'white', margin: '4px 0', letterSpacing: '-0.5px' }}>
                        {y.cases.toLocaleString()}
                      </div>
                      <div style={{ fontSize: '0.63rem', color: 'rgba(255,255,255,0.28)' }}>
                        {y.current ? 'cases (to Jul 9)' : 'cases (full year)'}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: '#ef4444', marginTop: '5px', fontWeight: 500 }}>
                        💀 {y.deaths} deaths
                      </div>
                      {y.current && (
                        <div style={{ fontSize: '0.6rem', color: '#fbbf24', marginTop: '3px' }}>30% ↑ vs 2025 same period</div>
                      )}
                    </div>
                  );
                })}
              </div>
              <p style={{ fontSize: '0.63rem', color: 'rgba(255,255,255,0.18)', marginTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.5rem' }}>
                Source: NDCU Sri Lanka · Newswire.lk July 9, 2026 · Xinhua July 6, 2026 · 2026 figures are year-to-date as of July 9
              </p>
            </div>
          </div>
        )}

        {/* ── TAB 2: COMMUNITY ── */}
        {activeTab === 'community' && (
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'white', marginBottom: '3px' }}>{tr.commTitle}</h2>
              <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)' }}>{tr.commSub}</p>
            </div>

            {/* Community totals */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(148px, 1fr))', gap: '0.85rem', marginBottom: '1.5rem' }}>
              <StatCard value={totalComm} label={tr.totalReports} icon="📋" color="#ef4444" />
              <StatCard value={verifiedComm} label={tr.verified} icon="✅" color="#16a34a" />
              <StatCard value={pendingComm} label={tr.pending} icon="⏳" color="#d97706" />
              <StatCard value={rejectedComm} label={tr.rejected} icon="❌" color="#6b7280" />
            </div>

            {totalComm === 0 ? (
              <div style={{
                textAlign: 'center', padding: '4rem 2rem',
                background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px',
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                <h3 style={{ fontWeight: 700, color: 'rgba(255,255,255,0.65)', marginBottom: '0.5rem' }}>{tr.noReports}</h3>
                <a href="/report" style={{
                  background: 'linear-gradient(135deg,#dc2626,#991b1b)', color: 'white',
                  padding: '0.75rem 2rem', borderRadius: '10px', textDecoration: 'none',
                  fontWeight: 700, display: 'inline-block', marginTop: '1rem',
                  boxShadow: '0 0 24px rgba(220,38,38,0.4)',
                }}>{tr.reportNow}</a>
              </div>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                  <ChartCard title={tr.byDistrict} height={220}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={(commData?.byDistrict || []).map((d: any) => ({ name: d.district || 'Unknown', count: parseInt(d.count) }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="count" name="Reports" radius={[4, 4, 0, 0]}>
                          {(commData?.byDistrict || []).map((d: any, i: number) => (
                            <Cell key={i} fill={DISTRICT_COLORS[d.district] || '#6b7280'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartCard>

                  <ChartCard title={tr.byStatus} height={220}>
                    {statusPieData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={statusPieData} cx="50%" cy="50%" outerRadius={80} dataKey="value"
                           label={(props: any) =>
  `${props.name ?? ''} ${(((props.percent ?? 0) * 100)).toFixed(0)}%`
}
                            labelLine={false}
                          >
                            {statusPieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                          </Pie>
                          <Tooltip content={<CustomTooltip />} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255,255,255,0.25)' }}>{tr.noData}</div>
                    )}
                  </ChartCard>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                  <ChartCard title={tr.byType} height={220}>
                    {typeData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={typeData} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                          <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} axisLine={false} tickLine={false} />
                          <YAxis type="category" dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 9 }} axisLine={false} tickLine={false} width={105} />
                          <Tooltip content={<CustomTooltip />} />
                          <Bar dataKey="count" name="Reports" radius={[0, 4, 4, 0]}>
                            {typeData.map((_: any, i: number) => <Cell key={i} fill={TYPE_COLORS[i % TYPE_COLORS.length]} />)}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255,255,255,0.25)' }}>{tr.noData}</div>
                    )}
                  </ChartCard>

                  <ChartCard title={tr.byMonth} height={220}>
                    {monthData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={monthData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                          <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                          <Tooltip content={<CustomTooltip />} />
                          <Line type="monotone" dataKey="reports" name="Reports" stroke="#dc2626" strokeWidth={2.5} dot={{ fill: '#dc2626', r: 4 }} activeDot={{ r: 6, fill: '#ef4444' }} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255,255,255,0.25)' }}>{tr.noData}</div>
                    )}
                  </ChartCard>
                </div>

                {/* Recent submissions table */}
                <div style={cardBg}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'rgba(255,255,255,0.55)', marginBottom: '1rem' }}>{tr.recentReports}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {(commData?.recent || []).map((r: any) => {
                      const sc = STATUS_COLORS[r.status] || '#6b7280';
                      return (
                        <div key={r.report_id} style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          padding: '0.75rem 1rem',
                          background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)',
                          borderRadius: '10px', transition: 'background 0.2s',
                        }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.025)'}
                        >
                          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                            <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'rgba(220,38,38,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', flexShrink: 0 }}>
                              {r.report_type === 'standing_water' ? '💧' : r.report_type === 'blocked_drain' ? '🚧' : r.report_type === 'garbage_dump' ? '🗑️' : r.report_type === 'construction_site' ? '🏗️' : r.report_type === 'abandoned_building' ? '🏚️' : '📌'}
                            </div>
                            <div>
                              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'white' }}>
                                {r.report_type?.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}
                                <span style={{ color: 'rgba(255,255,255,0.3)', fontWeight: 400, marginLeft: '6px' }}>• {r.district || 'Unknown'}</span>
                              </div>
                              <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.28)', marginTop: '2px' }}>
                                #{r.report_id} · {new Date(r.submitted_date).toLocaleDateString()} {new Date(r.submitted_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </div>
                          </div>
                          <span style={{ fontSize: '0.68rem', fontWeight: 700, color: sc, background: `${sc}18`, border: `1px solid ${sc}30`, padding: '3px 10px', borderRadius: '12px' }}>
                            {r.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── TAB 3: OVERVIEW ── */}
        {activeTab === 'overview' && (
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'white', marginBottom: '3px' }}>{tr.ovTitle}</h2>
              <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)' }}>{tr.ovSub}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(148px, 1fr))', gap: '0.85rem', marginBottom: '1.5rem' }}>
              <StatCard value={GOV_DATA.islandTotal.toLocaleString()} label="Island Cases (NDCU)" icon="🇱🇰" color="#ef4444" sub="As of July 9, 2026" />
              <StatCard value={GOV_DATA.wpTotal.toLocaleString()} label="WP Cases (Official)" icon="📍" color="#dc2626" sub={`${wpShare}% of island`} />
              <StatCard value={totalComm} label="Community Reports" icon="👥" color="#d97706" sub="Public submissions" />
              <StatCard value={verifiedComm} label="Verified Sites" icon="✅" color="#16a34a" sub="Confirmed breeding" />
              <StatCard value={GOV_DATA.weeklyAvg.toLocaleString()} label="Weekly Avg (NDCU)" icon="📈" color="#ea580c" sub="Week 27" />
              <StatCard value={GOV_DATA.deaths} label="Deaths 2026" icon="⚠️" color="#7f1d1d" sub="CFR 0.07%" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <ChartCard title="Official Cases by District (NDCU Jul 2026)" height={230}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { district: 'Gampaha', cases: GOV_DATA.gampaha.cases },
                    { district: 'Colombo', cases: GOV_DATA.colombo.cases },
                    { district: 'Kalutara', cases: GOV_DATA.kalutara.cases },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="district" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="cases" name="Cases" radius={[4, 4, 0, 0]}>
                      <Cell fill="#dc2626" /><Cell fill="#dc2626" /><Cell fill="#d97706" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Community Reports by District (Live)" height={230}>
                {(commData?.byDistrict?.length || 0) > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={commData.byDistrict.map((d: any) => ({ district: d.district || 'Unknown', reports: parseInt(d.count) }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="district" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="reports" name="Reports" radius={[4, 4, 0, 0]}>
                        {commData.byDistrict.map((d: any, i: number) => <Cell key={i} fill={DISTRICT_COLORS[d.district] || '#6b7280'} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '0.75rem' }}>
                    <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.85rem' }}>{tr.noData}</div>
                    <a href="/report" style={{ background: 'linear-gradient(135deg,#dc2626,#991b1b)', color: 'white', padding: '0.5rem 1rem', borderRadius: '8px', textDecoration: 'none', fontSize: '0.78rem', fontWeight: 600 }}>{tr.reportNow}</a>
                  </div>
                )}
              </ChartCard>
            </div>

            {/* Data sources */}
            <div style={cardBg}>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'rgba(255,255,255,0.55)', marginBottom: '1rem' }}>{tr.dataSource}</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                {[
                  { icon: '🏛️', title: 'NDCU — National Dengue Control Unit', desc: 'Official weekly case notifications. Updated from dengue.health.gov.lk', color: '#dc2626', status: 'OFFICIAL' },
                  { icon: '👥', title: 'Community Submissions', desc: 'Real-time reports from public via this platform. Auto-refreshes every 30s.', color: '#16a34a', status: 'LIVE' },
                  { icon: '🌧️', title: 'Open-Meteo API', desc: 'Live weather for Colombo — temperature, humidity, rainfall. Free, no key needed.', color: '#0369a1', status: 'LIVE' },
                  { icon: '🗺️', title: 'GeoServer WMS', desc: 'District boundaries and risk zone layers. Served from local GeoServer instance.', color: '#7c3aed', status: 'LOCAL' },
                ].map((s, i) => (
                  <div key={i} style={{ padding: '1rem', background: `${s.color}08`, border: `1px solid ${s.color}20`, borderRadius: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '1.2rem' }}>{s.icon}</span>
                      <span style={{ fontSize: '0.58rem', fontWeight: 700, color: s.color, background: `${s.color}18`, padding: '2px 7px', borderRadius: '6px' }}>{s.status}</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'white', marginBottom: '4px' }}>{s.title}</div>
                    <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)', lineHeight: 1.5 }}>{s.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}