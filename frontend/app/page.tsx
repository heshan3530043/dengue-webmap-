'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useLang } from './context/LanguageContext';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// ── Real NDCU 2026 district risk data ──────────────────────────────────────
const DISTRICT_RISK = {
  Gampaha:  { level: 4, pct: 100, color: '#dc2626', label: 'Very High', cases: 13322 },
  Colombo:  { level: 4, pct: 85,  color: '#dc2626', label: 'Very High', cases: 11347 },
  Kalutara: { level: 3, pct: 40,  color: '#d97706', label: 'High',      cases: 4354  },
};

const TYPE_ICONS: Record<string, string> = {
  standing_water: '💧', blocked_drain: '🚧', garbage_dump: '🗑️',
  construction_site: '🏗️', abandoned_building: '🏚️', other: '📌',
};
const TYPE_LABELS: Record<string, string> = {
  standing_water: 'Standing Water', blocked_drain: 'Blocked Drain',
  garbage_dump: 'Garbage Dump', construction_site: 'Construction Site',
  abandoned_building: 'Abandoned Building', other: 'Other',
};

const translations = {
  EN: {
    nav: ['Home','Map','Report','Dashboard','Awareness','Contact'],
    badge: 'Live monitoring · Western Province, Sri Lanka',
    h1: 'Protect Your Community', h2: 'from Dengue',
    sub: 'Report breeding sites, track hotspots in real time, and help keep Western Province safe.',
    btn1: '🗺️ View Live Map', btn2: '📍 Report Breeding Site',
    stats: ['Total Reports','Verified Sites','Active Hotspots','High Risk Zones'],
    alertsTag: 'Real-time · Verified by Admin',
    alertsTitle: 'Latest Verified Reports',
    viewAll: 'View all →',
    noAlerts: 'No verified reports yet. Be the first to report a breeding site!',
    reportNow: '📍 Report Now',
    featTag: 'Platform',
    featTitle: 'Everything you need to fight dengue',
    features: [
      { title: 'Live Hotspot Map', desc: 'Real-time dengue risk zones across Colombo, Gampaha and Kalutara.' },
      { title: 'Community Reporting', desc: 'Report breeding sites anonymously with GPS and photo evidence.' },
      { title: 'Risk Dashboard', desc: 'Track trends and statistics with NDCU data and community reports.' },
      { title: 'Area Alerts', desc: 'See verified breeding sites near your location before it spreads.' },
      { title: 'Hospital Locator', desc: 'Find nearest hospitals and MOH offices instantly on the map.' },
      { title: 'Multilingual', desc: 'Full support for English, Sinhala and Tamil — for every community.' },
    ],
    galleryTitle: 'Dengue Breeding Sites in Western Province',
    gallerySub: 'Click arrows to browse · Click image to expand',
    galleryLabels: ['Abandoned Tires','Blocked Drains','Construction Sites','Flooded Streets','Abandoned Buildings','Garbage Dumps'],
    riskTag: 'NDCU Official Data · July 2026',
    riskTitle: 'Current Risk Level — Western Province',
    riskAlert: 'July 2026 Active Outbreak — 65,034 island-wide cases. Western Province: 34,268 (52.7%). SW Monsoon at peak.',
    riskLegend: ['High Risk','Very High Risk'],
    ctaTag: 'Take Action',
    ctaTitle: 'Your Report Can Save Lives',
    ctaSub: 'Every breeding site you report helps authorities act faster. Anonymous, free, takes less than 60 seconds.',
    ctaStep1: 'Spot a breeding site',
    ctaStep2: 'Report with photo + GPS',
    ctaStep3: 'Authorities take action',
    ctaBtn: "📍 Report Now — It's Free",
    ctaBtn2: '🗺️ View Live Map',
    footerCopy: '© 2026 DengueWatch Western Province. Built for community safety.',
  },
  සි: {
    nav: ['මුල් පිටුව','සිතියම','වාර්තා','උපකරණ','දැනුවත්','සම්බන්ධ'],
    badge: 'සජීවී නිරීක්ෂණය · බස්නාහිර පළාත',
    h1: 'ඔබේ ප්‍රජාව ආරක්ෂා කරන්න', h2: 'ඩෙංගු වෙතින්',
    sub: 'බෝවන ස්ථාන වාර්තා කරන්න, හොට්ස්පොට් නිරීක්ෂණය කරන්න.',
    btn1: '🗺️ සිතියම බලන්න', btn2: '📍 ස්ථානයක් වාර්තා කරන්න',
    stats: ['මුළු වාර්තා','තහවුරු ස්ථාන','ක්‍රියාකාරී හොට්ස්පොට්','ඉහළ අවදානම් කලාප'],
    alertsTag: 'සජීවී · තහවුරු', alertsTitle: 'නවතම තහවුරු වාර්තා',
    viewAll: 'සියල්ල →', noAlerts: 'තහවුරු වාර්තා නොමැත.',
    reportNow: '📍 දැන් වාර්තා කරන්න',
    featTag: 'වේදිකාව', featTitle: 'ඩෙංගු සමග සටන් කිරීමට සියල්ල',
    features: [
      { title: 'සජීවී හොට්ස්පොට් සිතියම', desc: 'කොළඹ, ගම්පහ සහ කළුතරේ ඩෙංගු අවදානම් කලාප.' },
      { title: 'ප්‍රජා වාර්තාකරණය', desc: 'GPS ස්ථානය සමඟ නාමිකව බෝවන ස්ථාන වාර්තා කරන්න.' },
      { title: 'අවදානම් උපකරණ', desc: 'NDCU දත්ත සහ ප්‍රජා වාර්තා සමඟ ප්‍රවණතා.' },
      { title: 'කලාප ඇඟවීම්', desc: 'ඔබේ ස්ථානයට ආසන්නව බෝවන ස්ථාන.' },
      { title: 'රෝහල් සොයන්න', desc: 'ආසන්නතම රෝහල් සහ MOH කාර්යාල.' },
      { title: 'බහු භාෂා', desc: 'සිංහල, ඉංග්‍රීසි සහ දෙමළ.' },
    ],
    galleryTitle: 'බස්නාහිර පළාතේ ඩෙංගු බෝවන ස්ථාන',
    gallerySub: 'ඊතල ක්ලික් කරන්න · රූපය ක්ලික් කරන්න',
    galleryLabels: ['අතහැර ටයර්','අවහිර ජලනාල','ඉදිකිරීම්','ගංවතුර','හිස් ගොඩනැගිලි','කසළ'],
    riskTag: 'NDCU නිල දත්ත · ජූලි 2026', riskTitle: 'වර්තමාන අවදානම් මට්ටම',
    riskAlert: 'ජූලි 2026 ක්‍රියාකාරී රෝගාබාධය — දිවයිනේ 65,034 සිද්ධීන්. WP: 34,268 (52.7%).',
    riskLegend: ['ඉහළ','ඉතා ඉහළ'],
    ctaTag: 'ක්‍රියාත්මක වන්න', ctaTitle: 'ඔබේ වාර්තාව ජීවිත බේරා ගත හැකිය',
    ctaSub: 'ඔබ වාර්තා කරන සෑම ස්ථානයක්ම බලධාරීන්ට ඉක්මනින් ක්‍රියා කිරීමට උදව් කරයි.',
    ctaStep1: 'බෝවන ස්ථානයක් සොයාගන්න', ctaStep2: 'ඡායාරූප + GPS සමඟ', ctaStep3: 'බලධාරීන් ක්‍රියාත්මක',
    ctaBtn: '📍 දැන් වාර්තා කරන්න', ctaBtn2: '🗺️ සිතියම',
    footerCopy: '© 2026 DengueWatch බස්නාහිර පළාත.',
  },
  த: {
    nav: ['முகப்பு','வரைபடம்','அறிக்கை','டாஷ்போர்டு','விழிப்பு','தொடர்பு'],
    badge: 'நேரடி கண்காணிப்பு · மேல் மாகாணம்',
    h1: 'உங்கள் சமூகத்தை பாதுகாக்கவும்', h2: 'டெங்குவிலிருந்து',
    sub: 'இனப்பெருக்க தளங்களை புகாரளிக்கவும், ஹாட்ஸ்பாட்களை கண்காணிக்கவும்.',
    btn1: '🗺️ வரைபடம் காண்க', btn2: '📍 இனப்பெருக்க தளம் புகாரளி',
    stats: ['மொத்த அறிக்கைகள்','சரிபார்க்கப்பட்ட தளங்கள்','செயலில் ஹாட்ஸ்பாட்','அதிக ஆபத்து மண்டலங்கள்'],
    alertsTag: 'நேரடி · சரிபார்க்கப்பட்டது', alertsTitle: 'சமீபத்திய சரிபார்க்கப்பட்ட அறிக்கைகள்',
    viewAll: 'அனைத்தும் →', noAlerts: 'சரிபார்க்கப்பட்ட அறிக்கைகள் இல்லை.',
    reportNow: '📍 இப்போதே புகாரளி',
    featTag: 'தளம்', featTitle: 'டெங்குவை எதிர்த்துப் போராட தேவையான அனைத்தும்',
    features: [
      { title: 'நேரடி ஹாட்ஸ்பாட் வரைபடம்', desc: 'கொழும்பு, கம்பஹா மற்றும் களுத்துறையில் டெங்கு ஆபத்து மண்டலங்கள்.' },
      { title: 'சமூக புகாரளிப்பு', desc: 'GPS இருப்பிடம் மற்றும் புகைப்பட சான்றுகளுடன் அனாமதேயமாக புகாரளிக்கவும்.' },
      { title: 'ஆபத்து டாஷ்போர்டு', desc: 'NDCU தரவு மற்றும் சமூக அறிக்கைகளுடன் போக்குகளை கண்காணிக்கவும்.' },
      { title: 'பகுதி எச்சரிக்கைகள்', desc: 'உங்கள் இருப்பிடத்திற்கு அருகில் உள்ள சரிபார்க்கப்பட்ட இடங்கள்.' },
      { title: 'மருத்துவமனை கண்டுபிடிப்பாளர்', desc: 'வரைபடத்தில் அருகில் உள்ள மருத்துவமனைகளைக் கண்டறியவும்.' },
      { title: 'பன்மொழி', desc: 'சிங்களம், ஆங்கிலம் மற்றும் தமிழ் — ஒவ்வொரு சமூகத்திற்கும்.' },
    ],
    galleryTitle: 'மேல் மாகாணத்தில் டெங்கு இனப்பெருக்க தளங்கள்',
    gallerySub: 'அம்புகளை கிளிக் செய்யுங்கள் · படத்தை கிளிக் செய்யுங்கள்',
    galleryLabels: ['கைவிடப்பட்ட டயர்கள்','அடைபட்ட வடிகால்','கட்டுமான தளம்','வெள்ளமடைந்த தெரு','கைவிடப்பட்ட கட்டிடம்','குப்பை கிடங்கு'],
    riskTag: 'NDCU அதிகாரப்பூர்வ தரவு · ஜூலை 2026', riskTitle: 'தற்போதைய ஆபத்து நிலை',
    riskAlert: 'ஜூலை 2026 செயலில் உள்ள வெடிப்பு — 65,034 தீவு வழக்குகள். WP: 34,268 (52.7%).',
    riskLegend: ['அதிக ஆபத்து','மிக அதிக ஆபத்து'],
    ctaTag: 'நடவடிக்கை எடுங்கள்', ctaTitle: 'உங்கள் அறிக்கை உயிர்களை காப்பாற்றலாம்',
    ctaSub: 'நீங்கள் புகாரளிக்கும் ஒவ்வொரு இடமும் அதிகாரிகளுக்கு வேகமாக செயல்பட உதவுகிறது.',
    ctaStep1: 'இனப்பெருக்க தளத்தை கண்டறியுங்கள்', ctaStep2: 'புகைப்படம் + GPS உடன்', ctaStep3: 'அதிகாரிகள் நடவடிக்கை',
    ctaBtn: '📍 இப்போதே புகாரளியுங்கள்', ctaBtn2: '🗺️ வரைபடம்',
    footerCopy: '© 2026 DengueWatch மேல் மாகாணம்.',
  },
};

const navHrefs = ['/', '/map', '/report', '/dashboard', '/awareness', '/contact'];
const navIcons = ['🏠','🗺️','📍','📊','💡','✉️'];
const navColors = ['#dc2626','#0f766e','#d97706','#7c3aed','#0369a1','#be185d'];
const featureIcons = ['🗺️','📍','📊','🔔','🏥','🌐'];
const featureColors = [
  { bg:'rgba(220,38,38,0.12)', border:'rgba(220,38,38,0.2)' },
  { bg:'rgba(15,118,110,0.12)', border:'rgba(15,118,110,0.2)' },
  { bg:'rgba(124,58,237,0.12)', border:'rgba(124,58,237,0.2)' },
  { bg:'rgba(217,119,6,0.12)', border:'rgba(217,119,6,0.2)' },
  { bg:'rgba(3,105,161,0.12)', border:'rgba(3,105,161,0.2)' },
  { bg:'rgba(190,24,93,0.12)', border:'rgba(190,24,93,0.2)' },
];

// ── Card-flip Gallery ──────────────────────────────────────────────────────
function Gallery({ labels }: { labels: string[] }) {
  const [cur, setCur] = useState(0);
  const [flipping, setFlipping] = useState(false);
  const [dir, setDir] = useState<'l'|'r'>('r');
  const [modal, setModal] = useState<string|null>(null);
  const imgs = ['/gallery-4.png','/gallery-5.png','/gallery-2.png','/gallery-3.png','/gallery-6.png','/gallery-1.png'];
  const N = imgs.length;

  const go = (d: 'l'|'r') => {
    if (flipping) return;
    setDir(d); setFlipping(true);
    setTimeout(() => { setCur(p => d==='r'?(p+1)%N:(p-1+N)%N); setFlipping(false); }, 370);
  };

  const cls = (i: number) => {
    const diff = (i - cur + N) % N;
    if (diff===0) return 'gc-active';
    if (diff===1) return 'gc-right';
    if (diff===N-1) return 'gc-left';
    return 'gc-hidden';
  };

  return (
    <>
      <style>{`
        .gc-stage{position:relative;width:100%;height:400px;perspective:1100px;display:flex;align-items:center;justify-content:center;}
        .gc-card{position:absolute;width:285px;height:365px;border-radius:16px;overflow:hidden;cursor:pointer;
          border:1px solid rgba(220,38,38,0.25);box-shadow:0 20px 50px rgba(0,0,0,0.55);
          transition:all 0.37s cubic-bezier(0.4,0,0.2,1);transform-style:preserve-3d;}
        .gc-card img{width:100%;height:84%;object-fit:cover;display:block;pointer-events:none;}
        .gc-lbl{height:16%;display:flex;align-items:center;padding:0 12px;
          background:rgba(0,0,0,0.78);border-top:1px solid rgba(220,38,38,0.15);
          font-size:0.7rem;color:rgba(255,255,255,0.65);}
        .gc-active{transform:translateX(0) scale(1) rotateY(0deg);z-index:10;opacity:1;
          box-shadow:0 28px 70px rgba(220,38,38,0.22),0 0 0 1px rgba(220,38,38,0.28);}
        .gc-right{transform:translateX(230px) scale(0.83) rotateY(-17deg);z-index:5;opacity:0.58;}
        .gc-left{transform:translateX(-230px) scale(0.83) rotateY(17deg);z-index:5;opacity:0.58;}
        .gc-hidden{transform:translateX(0) scale(0.45);z-index:1;opacity:0;pointer-events:none;}
        .fl-r .gc-active{transform:translateX(-230px) scale(0.83) rotateY(17deg);opacity:0.35;}
        .fl-r .gc-right{transform:translateX(0) scale(1) rotateY(0deg);opacity:1;z-index:10;}
        .fl-l .gc-active{transform:translateX(230px) scale(0.83) rotateY(-17deg);opacity:0.35;}
        .fl-l .gc-left{transform:translateX(0) scale(1) rotateY(0deg);opacity:1;z-index:10;}
        .gc-btn{background:rgba(220,38,38,0.15);border:1px solid rgba(220,38,38,0.35);color:#ef4444;
          width:42px;height:42px;border-radius:50%;cursor:pointer;font-size:1rem;
          display:flex;align-items:center;justify-content:center;transition:all 0.2s;flex-shrink:0;}
        .gc-btn:hover{background:rgba(220,38,38,0.3);transform:scale(1.1);}
        .gc-dots{display:flex;gap:6px;justify-content:center;margin-top:1rem;}
        .gc-dot{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,0.18);transition:all 0.28s;cursor:pointer;}
        .gc-dot.on{background:#ef4444;transform:scale(1.45);box-shadow:0 0 8px #ef4444;}
      `}</style>
      <div style={{ display:'flex', alignItems:'center', gap:'1.5rem', justifyContent:'center', maxWidth:780, margin:'0 auto' }}>
        <button className="gc-btn" onClick={() => go('l')}>◀</button>
        <div className={`gc-stage${flipping?(dir==='r'?' fl-r':' fl-l'):''}`}>
          {imgs.map((src, i) => (
            <div key={i} className={`gc-card ${cls(i)}`}
              onClick={() => !flipping && cls(i)==='gc-active' && setModal(src)}>
              <img src={src} alt={labels[i]}
                onError={e => { (e.currentTarget as HTMLImageElement).src = `https://picsum.photos/seed/dengue${i+1}/400/600`; }} />
              <div className="gc-lbl">⚠️ {labels[i]}</div>
            </div>
          ))}
        </div>
        <button className="gc-btn" onClick={() => go('r')}>▶</button>
      </div>
      <div className="gc-dots">
        {imgs.map((_,i)=>(
          <div key={i} className={`gc-dot${i===cur?' on':''}`}
            onClick={() => { if(!flipping){setDir(i>cur?'r':'l');setFlipping(true);setTimeout(()=>{setCur(i);setFlipping(false);},370);}}} />
        ))}
      </div>
      {modal && (
        <div onClick={() => setModal(null)} style={{ position:'fixed',inset:0,zIndex:9999,background:'rgba(0,0,0,0.94)',display:'flex',alignItems:'center',justifyContent:'center',backdropFilter:'blur(16px)' }}>
          <button onClick={() => setModal(null)} style={{ position:'absolute',top:24,right:32,background:'rgba(220,38,38,0.2)',border:'1px solid rgba(220,38,38,0.5)',color:'white',width:44,height:44,borderRadius:'50%',fontSize:'1.4rem',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center' }}>×</button>
          <img src={modal} alt="full" onClick={e=>e.stopPropagation()} style={{ maxWidth:'88vw',maxHeight:'88vh',borderRadius:'16px',objectFit:'contain',border:'1px solid rgba(220,38,38,0.3)' }} />
        </div>
      )}
    </>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────
export default function Home() {
  const { lang, setLang } = useLang();
  const t = translations[lang];

  const [menuOpen,     setMenuOpen]     = useState(false);
  const [scrolled,     setScrolled]     = useState(false);
  const [liveReports,  setLiveReports]  = useState<any[]>([]);
  const [liveStats,    setLiveStats]    = useState({ total:0, verified:0, hotspots:0, highRisk:3 });
  const [counts,       setCounts]       = useState([0,0,0,0]);
  const [statsVisible, setStatsVisible] = useState(false);
  const statsRef  = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // ── Fetch real backend data ──
  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/reports`);
      if (!res.ok) return;
      const all: any[] = await res.json();
      const verified = all.filter(r => r.status === 'verified');
      setLiveReports(verified.slice(0, 4));
      setLiveStats({
        total:    all.length,
        verified: verified.length,
        hotspots: verified.length,
        highRisk: 3,
      });
    } catch { /* backend offline — keep zeros */ }
  }, []);

  useEffect(() => { fetchData(); const id = setInterval(fetchData, 30000); return () => clearInterval(id); }, [fetchData]);

  // ── Animate counters when stats scroll into view ──
  useEffect(() => {
    if (!statsVisible) return;
    const targets = [liveStats.total, liveStats.verified, liveStats.hotspots, liveStats.highRisk];
    let step = 0; const steps = 60;
    const timer = setInterval(() => {
      step++;
      const ease = 1 - Math.pow(1 - step/steps, 3);
      setCounts(targets.map(v => Math.floor(v * ease)));
      if (step >= steps) { setCounts(targets); clearInterval(timer); }
    }, 25);
    return () => clearInterval(timer);
  }, [statsVisible, liveStats]);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStatsVisible(true); }, { threshold: 0.3 });
    if (statsRef.current) obs.observe(statsRef.current);
    return () => obs.disconnect();
  }, []);

  // ── Scroll-aware header ──
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  // ── 3D star-field canvas ──
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const pts: { x:number;y:number;z:number;vz:number }[] = [];
    for (let i = 0; i < 90; i++) pts.push({ x:Math.random()*canvas.width, y:Math.random()*canvas.height, z:Math.random()*800, vz:Math.random()*0.45+0.12 });
    let id: number;
    const draw = () => {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      const cx=canvas.width/2, cy=canvas.height/2;
      pts.forEach(p => {
        p.z -= p.vz; if(p.z<=0) p.z=800;
        const sc=800/p.z, sx=(p.x-cx)*sc+cx, sy=(p.y-cy)*sc+cy;
        const a=Math.min(1,(800-p.z)/800);
        ctx.beginPath(); ctx.arc(sx,sy,Math.max(0.2,sc*0.9),0,Math.PI*2);
        ctx.fillStyle=`rgba(220,38,38,${a*0.45})`; ctx.fill();
      });
      id = requestAnimationFrame(draw);
    };
    draw();
    const onResize = () => { canvas.width=window.innerWidth; canvas.height=window.innerHeight; };
    window.addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', onResize); };
  }, []);

  const timeAgo = (d: string) => {
    const m = Math.floor((Date.now()-new Date(d).getTime())/60000);
    if (m<60) return `${m}m ago`;
    if (m<1440) return `${Math.floor(m/60)}h ago`;
    return `${Math.floor(m/1440)}d ago`;
  };

  const distColor = (dist: string) =>
    (dist==='Colombo'||dist==='Gampaha') ? '#dc2626' : '#d97706';

  return (
    <main style={{ background:'#0c0a0a', color:'white', minHeight:'100vh', overflowX:'hidden', fontFamily:"'Segoe UI',sans-serif" }}>

      {/* ── Global styles ── */}
      <style>{`
        @keyframes pulse-red{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,0.45)}70%{box-shadow:0 0 0 8px rgba(239,68,68,0)}}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        @keyframes rise{from{opacity:0;transform:translateY(0) scale(0)}to{opacity:1;transform:translateY(-55px) scale(1)}}

        /* Bubble nav */
        .bnav{display:flex;gap:12px;align-items:center;}
        .bnav a{position:relative;width:44px;height:44px;border-radius:50px;background:rgba(255,255,255,0.07);
          text-decoration:none;overflow:hidden;display:flex;align-items:center;justify-content:center;
          color:#fff;transition:0.42s cubic-bezier(0.4,0,0.2,1);border:1px solid rgba(255,255,255,0.09);
          backdrop-filter:blur(8px);flex-shrink:0;}
        .bnav a:hover{width:142px;}
        .bicon{position:absolute;left:50%;transform:translateX(-50%);font-size:17px;transition:0.42s;z-index:2;}
        .bnav a:hover .bicon{left:14px;transform:none;}
        .btext{position:absolute;left:42px;opacity:0;transform:translateX(14px);
          transition:0.32s;transition-delay:0.14s;font-size:0.78rem;font-weight:600;white-space:nowrap;}
        .bnav a:hover .btext{opacity:1;transform:translateX(0);}
        .bb{position:absolute;border-radius:50%;background:rgba(255,255,255,0.32);opacity:0;}
        .b1{width:7px;height:7px;left:9px;bottom:7px;}
        .b2{width:11px;height:11px;left:18px;bottom:11px;}
        .b3{width:14px;height:14px;left:30px;bottom:8px;}
        .bnav a:hover .b1{animation:rise 0.85s ease forwards;}
        .bnav a:hover .b2{animation:rise 0.85s ease 0.11s forwards;}
        .bnav a:hover .b3{animation:rise 0.85s ease 0.24s forwards;}
        .n0:hover{background:#dc2626;border-color:#ef4444;box-shadow:0 0 18px rgba(220,38,38,0.45);}
        .n1:hover{background:#0f766e;border-color:#14b8a6;box-shadow:0 0 18px rgba(20,184,166,0.4);}
        .n2:hover{background:#d97706;border-color:#f59e0b;box-shadow:0 0 18px rgba(245,158,11,0.4);}
        .n3:hover{background:#7c3aed;border-color:#8b5cf6;box-shadow:0 0 18px rgba(139,92,246,0.4);}
        .n4:hover{background:#0369a1;border-color:#38bdf8;box-shadow:0 0 18px rgba(56,189,248,0.4);}
        .n5:hover{background:#be185d;border-color:#ec4899;box-shadow:0 0 18px rgba(236,72,153,0.4);}

        /* Feature cards */
        .fcard{background:rgba(255,255,255,0.025);border:1px solid rgba(255,255,255,0.07);
          border-radius:14px;padding:1.25rem;transition:all 0.25s;}
        .fcard:hover{transform:translateY(-4px);box-shadow:0 12px 32px rgba(0,0,0,0.35);}

        /* Alert rows */
        .arow{display:flex;justify-content:space-between;align-items:center;
          padding:1rem 1.4rem;margin-bottom:0.65rem;
          background:rgba(255,255,255,0.025);border:1px solid rgba(255,255,255,0.07);
          border-radius:13px;cursor:default;transition:all 0.22s;position:relative;overflow:hidden;}
        .arow:hover{transform:translateX(5px);}

        /* Hamburger */
        .hbg{display:none;flex-direction:column;gap:5px;background:transparent;border:none;cursor:pointer;padding:4px;}
        .hbg span{display:block;width:22px;height:2px;background:rgba(255,255,255,0.7);border-radius:2px;transition:all 0.28s;}
        .mmenu{display:none;position:fixed;top:64px;left:0;right:0;
          background:rgba(12,10,10,0.97);backdrop-filter:blur(20px);
          border-bottom:1px solid rgba(220,38,38,0.2);
          padding:1rem 2rem;flex-direction:column;gap:0.5rem;z-index:999;}
        .mmenu.open{display:flex;}
        .mmenu a{color:rgba(255,255,255,0.7);text-decoration:none;padding:0.6rem 0;
          border-bottom:1px solid rgba(255,255,255,0.06);font-size:0.95rem;}
        @media(max-width:900px){.bnav{display:none!important}.hbg{display:flex!important}}
        @media(max-width:768px){.lsw{display:none!important}}
      `}</style>

      {/* ── HEADER ── */}
      <header style={{ position:'fixed', top:0, left:0, right:0, zIndex:1000,
        background: scrolled?'rgba(12,10,10,0.95)':'rgba(12,10,10,0.55)',
        backdropFilter:'blur(24px)',
        borderBottom:`1px solid ${scrolled?'rgba(220,38,38,0.2)':'rgba(220,38,38,0.08)'}`,
        padding:'0.8rem 2.5rem', display:'flex', alignItems:'center', justifyContent:'space-between',
        transition:'all 0.3s', boxShadow:scrolled?'0 4px 28px rgba(0,0,0,0.5)':'none' }}>

        {/* Logo */}
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          <div style={{ width:36, height:36, borderRadius:'9px', background:'linear-gradient(135deg,#dc2626,#7f1d1d)',
            display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.1rem',
            boxShadow:'0 0 18px rgba(220,38,38,0.4)', animation:'float 3.5s ease-in-out infinite' }}>🦟</div>
          <span style={{ fontWeight:700, fontSize:'1.05rem' }}>DengueWatch <span style={{ color:'#ef4444' }}>WP</span></span>
        </div>

        {/* Bubble nav */}
        <nav className="bnav">
          {navIcons.map((icon, i) => (
            <a key={i} href={navHrefs[i]} className={`n${i}`}>
              <div className="bb b1" /><div className="bb b2" /><div className="bb b3" />
              <div className="bicon">{icon}</div>
              <div className="btext">{t.nav[i]}</div>
            </a>
          ))}
        </nav>

        {/* Right */}
        <div style={{ display:'flex', alignItems:'center', gap:'0.6rem' }}>
          <div className="lsw" style={{ display:'flex', gap:'0.35rem' }}>
            {(['EN','සි','த'] as const).map(l => (
              <button key={l} onClick={() => setLang(l)} style={{
                background: lang===l?'rgba(220,38,38,0.15)':'transparent',
                border:`1px solid ${lang===l?'#dc2626':'rgba(255,255,255,0.12)'}`,
                color: lang===l?'#ef4444':'rgba(255,255,255,0.45)',
                padding:'5px 12px', borderRadius:'6px', cursor:'pointer',
                fontSize:'0.78rem', fontWeight:600, transition:'all 0.2s',
              }}>{l}</button>
            ))}
          </div>
          <button className="hbg" onClick={() => setMenuOpen(!menuOpen)} aria-label="menu">
            <span style={{ transform:menuOpen?'rotate(45deg) translate(5px,5px)':'none' }} />
            <span style={{ opacity:menuOpen?0:1 }} />
            <span style={{ transform:menuOpen?'rotate(-45deg) translate(5px,-5px)':'none' }} />
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      <div className={`mmenu ${menuOpen?'open':''}`}>
        {t.nav.map((item, i) => (
          <a key={i} href={navHrefs[i]} onClick={() => setMenuOpen(false)}>{navIcons[i]} {item}</a>
        ))}
        <div style={{ display:'flex', gap:'0.5rem', paddingTop:'0.5rem' }}>
          {(['EN','සි','த'] as const).map(l => (
            <button key={l} onClick={() => { setLang(l); setMenuOpen(false); }} style={{
              background:lang===l?'rgba(220,38,38,0.15)':'transparent',
              border:`1px solid ${lang===l?'#dc2626':'rgba(255,255,255,0.12)'}`,
              color:lang===l?'#ef4444':'rgba(255,255,255,0.5)',
              padding:'5px 12px', borderRadius:'6px', cursor:'pointer', fontSize:'0.82rem', fontWeight:600,
            }}>{l}</button>
          ))}
        </div>
      </div>

      {/* 3D canvas */}
      <canvas ref={canvasRef} style={{ position:'fixed', inset:0, width:'100%', height:'100%', pointerEvents:'none', zIndex:0, opacity:0.55 }} />

      {/* ── HERO ── */}
      <section style={{
        minHeight:'100vh', position:'relative', zIndex:1,
        display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
        textAlign:'center', padding:'8rem 2rem 5rem',
        backgroundImage:`linear-gradient(to bottom,rgba(12,10,10,0.3) 0%,rgba(12,10,10,0.58) 40%,rgba(12,10,10,0.9) 80%,rgba(12,10,10,1) 100%),url('/hero-bg.jpg')`,
        backgroundSize:'cover', backgroundPosition:'center top',
        backgroundRepeat:'no-repeat', backgroundAttachment:'fixed',
      }}>
        <div style={{ position:'absolute', top:'40%', left:'50%', transform:'translate(-50%,-50%)',
          width:800, height:800, pointerEvents:'none',
          background:'radial-gradient(circle,rgba(220,38,38,0.09) 0%,transparent 65%)' }} />

        {/* Badge */}
        <div style={{ display:'inline-flex', alignItems:'center', gap:'8px',
          background:'rgba(220,38,38,0.1)', border:'1px solid rgba(220,38,38,0.3)',
          borderRadius:'100px', padding:'5px 18px', fontSize:'0.76rem', color:'#fca5a5',
          marginBottom:'1.8rem', fontWeight:500, backdropFilter:'blur(10px)' }}>
          <span style={{ width:7, height:7, borderRadius:'50%', background:'#ef4444', display:'inline-block',
            boxShadow:'0 0 10px #ef4444', animation:'pulse-red 2s infinite' }} />
          {t.badge}
        </div>

        {/* Title */}
        <h1 style={{ fontSize:'clamp(2.6rem,6vw,4.8rem)', fontWeight:800, lineHeight:1.07,
          marginBottom:'1.4rem', letterSpacing:'-2px', maxWidth:820,
          textShadow:'0 4px 40px rgba(0,0,0,0.85)' }}>
          {t.h1}<br />
          <span style={{ background:'linear-gradient(135deg,#ef4444 0%,#f87171 50%,#fca5a5 100%)',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>{t.h2}</span>
        </h1>

        <p style={{ fontSize:'1.05rem', color:'rgba(255,255,255,0.58)', maxWidth:490,
          lineHeight:1.75, marginBottom:'2.4rem', textShadow:'0 2px 12px rgba(0,0,0,0.8)' }}>{t.sub}</p>

        <div style={{ display:'flex', gap:'1rem', flexWrap:'wrap', justifyContent:'center' }}>
          <a href="/map" style={{ background:'linear-gradient(135deg,#dc2626,#991b1b)', color:'white',
            padding:'0.88rem 2.1rem', borderRadius:'12px', textDecoration:'none',
            fontWeight:700, fontSize:'0.93rem', boxShadow:'0 0 36px rgba(220,38,38,0.45)',
            border:'1px solid rgba(239,68,68,0.5)' }}>{t.btn1}</a>
          <a href="/report" style={{ background:'rgba(255,255,255,0.06)',
            border:'1px solid rgba(255,255,255,0.15)', color:'white',
            padding:'0.88rem 2.1rem', borderRadius:'12px', textDecoration:'none',
            fontWeight:600, fontSize:'0.93rem', backdropFilter:'blur(10px)' }}>{t.btn2}</a>
        </div>

        {/* Stats — live from backend */}
        <div ref={statsRef} style={{ display:'flex', gap:'3.5rem', marginTop:'4.5rem',
          borderTop:'1px solid rgba(220,38,38,0.15)', paddingTop:'2.8rem',
          flexWrap:'wrap', justifyContent:'center' }}>
          {counts.map((v, i) => (
            <div key={i} style={{ textAlign:'center' }}>
              <div style={{ fontSize:'2rem', fontWeight:800, letterSpacing:'-1px',
                color:'#ef4444', textShadow:'0 0 24px rgba(220,38,38,0.55)' }}>
                {i===0 ? v.toLocaleString() : v}
              </div>
              <div style={{ fontSize:'0.76rem', color:'rgba(255,255,255,0.35)', marginTop:'4px' }}>{t.stats[i]}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── LATEST VERIFIED ALERTS — real data ── */}
      <section style={{ padding:'4rem 2.5rem', maxWidth:880, margin:'0 auto', position:'relative', zIndex:1,
        backgroundImage:`linear-gradient(rgba(12,10,10,0.94),rgba(12,10,10,0.94)),url('/hero-bg.jpg')`,
        backgroundSize:'cover', backgroundAttachment:'fixed' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:'1.75rem' }}>
          <div>
            <div style={{ fontSize:'0.7rem', fontWeight:600, letterSpacing:'0.12em', color:'#ef4444',
              textTransform:'uppercase', marginBottom:'0.4rem' }}>{t.alertsTag}</div>
            <h2 style={{ fontSize:'1.7rem', fontWeight:800, letterSpacing:'-0.5px', margin:0 }}>{t.alertsTitle}</h2>
          </div>
          <a href="/dashboard" style={{ color:'#ef4444', fontSize:'0.82rem', textDecoration:'none',
            border:'1px solid rgba(220,38,38,0.3)', padding:'5px 13px', borderRadius:'18px' }}>{t.viewAll}</a>
        </div>

        {liveReports.length === 0 ? (
          <div style={{ textAlign:'center', padding:'3rem 2rem', background:'rgba(255,255,255,0.02)',
            border:'1px solid rgba(255,255,255,0.07)', borderRadius:'14px', color:'rgba(255,255,255,0.35)' }}>
            <div style={{ fontSize:'2rem', marginBottom:'0.5rem' }}>📭</div>
            <div style={{ marginBottom:'0.75rem', fontSize:'0.9rem' }}>{t.noAlerts}</div>
            <a href="/report" style={{ color:'#ef4444', fontSize:'0.82rem', textDecoration:'none' }}>{t.reportNow} →</a>
          </div>
        ) : (
          liveReports.map((r, i) => {
            const dc = distColor(r.district);
            const icon = TYPE_ICONS[r.report_type] || '📌';
            const typeLabel = TYPE_LABELS[r.report_type] || r.report_type?.replace(/_/g,' ') || 'Site';
            const risk = DISTRICT_RISK[r.district as keyof typeof DISTRICT_RISK];
            return (
              <div key={r.report_id||i} className="arow" style={{ borderLeft:`3px solid ${dc}` }}
                onMouseEnter={e => { const el=e.currentTarget as HTMLElement; el.style.background=`${dc}12`; el.style.borderColor=`${dc}55`; el.style.boxShadow=`0 6px 24px ${dc}18`; }}
                onMouseLeave={e => { const el=e.currentTarget as HTMLElement; el.style.background='rgba(255,255,255,0.025)'; el.style.borderColor='rgba(255,255,255,0.07)'; el.style.boxShadow='none'; }}
              >
                <div style={{ display:'flex', alignItems:'center', gap:'0.9rem' }}>
                  <div style={{ width:38, height:38, borderRadius:'9px', background:`${dc}18`,
                    border:`1px solid ${dc}30`, display:'flex', alignItems:'center',
                    justifyContent:'center', fontSize:'1rem', flexShrink:0 }}>{icon}</div>
                  <div>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.55rem', marginBottom:'2px' }}>
                      <span style={{ fontWeight:700, fontSize:'0.92rem' }}>{r.district || 'Unknown'}</span>
                      <span style={{ color:'rgba(255,255,255,0.28)', fontSize:'0.72rem' }}>•</span>
                      <span style={{ color:'rgba(255,255,255,0.45)', fontSize:'0.8rem' }}>{typeLabel}</span>
                    </div>
                    <div style={{ fontSize:'0.68rem', color:'rgba(255,255,255,0.25)' }}>
                      {timeAgo(r.submitted_date)} · #{r.report_id}
                    </div>
                  </div>
                </div>
                <span style={{ background:`${dc}1a`, color:dc, padding:'3px 13px',
                  borderRadius:'20px', fontSize:'0.7rem', fontWeight:700,
                  border:`1px solid ${dc}38`, flexShrink:0 }}>
                  {risk?.label || 'Verified'}
                </span>
              </div>
            );
          })
        )}
      </section>

      {/* divider */}
      <div style={{ maxWidth:880, margin:'0 auto', padding:'0 2.5rem', zIndex:1, position:'relative' }}>
        <div style={{ height:1, background:'linear-gradient(90deg,transparent,rgba(220,38,38,0.3),transparent)' }} />
      </div>

      {/* ── FEATURES ── */}
      <section style={{ padding:'4rem 2.5rem', maxWidth:1100, margin:'0 auto', position:'relative', zIndex:1,
        backgroundImage:`linear-gradient(rgba(12,10,10,0.93),rgba(12,10,10,0.93)),url('/hero 1 - bg.png')`,
        backgroundSize:'cover', backgroundAttachment:'fixed' }}>
        <div style={{ textAlign:'center', marginBottom:'2.8rem' }}>
          <div style={{ fontSize:'0.7rem', fontWeight:600, letterSpacing:'0.12em', color:'#ef4444',
            textTransform:'uppercase', marginBottom:'0.5rem' }}>{t.featTag}</div>
          <h2 style={{ fontSize:'1.9rem', fontWeight:800, letterSpacing:'-0.5px', margin:0 }}>{t.featTitle}</h2>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(295px,1fr))', gap:'0.9rem' }}>
          {t.features.map((f, i) => (
            <div key={i} className="fcard" style={{ background:featureColors[i].bg, border:`1px solid ${featureColors[i].border}` }}>
              <div style={{ display:'flex', gap:'0.9rem', alignItems:'flex-start' }}>
                <div style={{ width:46, height:46, borderRadius:'11px',
                  background:'rgba(255,255,255,0.06)', display:'flex',
                  alignItems:'center', justifyContent:'center', fontSize:'1.35rem', flexShrink:0 }}>{featureIcons[i]}</div>
                <div>
                  <div style={{ fontWeight:700, fontSize:'0.93rem', marginBottom:'0.35rem' }}>{f.title}</div>
                  <div style={{ color:'rgba(255,255,255,0.4)', fontSize:'0.8rem', lineHeight:1.6 }}>{f.desc}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* divider */}
      <div style={{ maxWidth:880, margin:'0 auto', padding:'0 2.5rem', zIndex:1, position:'relative' }}>
        <div style={{ height:1, background:'linear-gradient(90deg,transparent,rgba(220,38,38,0.3),transparent)' }} />
      </div>

      {/* ── GALLERY ── */}
      <section style={{ padding:'4rem 0 2rem', position:'relative', zIndex:1,
        backgroundImage:`linear-gradient(rgba(12,10,10,0.9),rgba(12,10,10,0.9)),url('/hero 2 - bg.png')`,
        backgroundSize:'cover', backgroundAttachment:'fixed' }}>
        <div style={{ textAlign:'center', marginBottom:'2.8rem', padding:'0 2rem' }}>
          <div style={{ fontSize:'0.7rem', fontWeight:600, letterSpacing:'0.12em', color:'#ef4444',
            textTransform:'uppercase', marginBottom:'0.5rem' }}>Field Evidence</div>
          <h2 style={{ fontSize:'1.9rem', fontWeight:800, letterSpacing:'-0.5px', margin:'0 0 0.5rem' }}>{t.galleryTitle}</h2>
          <p style={{ color:'rgba(255,255,255,0.25)', fontSize:'0.8rem' }}>{t.gallerySub}</p>
        </div>
        <Gallery labels={t.galleryLabels} />
      </section>

      {/* divider */}
      <div style={{ maxWidth:880, margin:'0 auto', padding:'0 2.5rem', zIndex:1, position:'relative' }}>
        <div style={{ height:1, background:'linear-gradient(90deg,transparent,rgba(220,38,38,0.3),transparent)' }} />
      </div>

      {/* ── RISK LEVEL — real NDCU data ── */}
      <section style={{ padding:'4rem 2.5rem', maxWidth:880, margin:'0 auto', position:'relative', zIndex:1,
        backgroundImage:`linear-gradient(rgba(12,10,10,0.93),rgba(12,10,10,0.93)),url('/hero-bg.jpg')`,
        backgroundSize:'cover', backgroundAttachment:'fixed' }}>
        {/* Alert banner */}
        <div style={{ background:'rgba(220,38,38,0.09)', border:'1px solid rgba(220,38,38,0.28)',
          borderRadius:'10px', padding:'0.75rem 1.1rem', marginBottom:'1.5rem',
          display:'flex', alignItems:'center', gap:'8px' }}>
          <span style={{ width:6, height:6, borderRadius:'50%', background:'#ef4444', flexShrink:0,
            animation:'pulse-red 2s infinite', display:'inline-block' }} />
          <span style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.55)', lineHeight:1.5 }}>
            <strong style={{ color:'#fca5a5' }}>Active Outbreak</strong> — {t.riskAlert}
          </span>
        </div>

        <div style={{ fontSize:'0.7rem', fontWeight:600, letterSpacing:'0.12em', color:'#ef4444',
          textTransform:'uppercase', marginBottom:'0.5rem' }}>{t.riskTag}</div>
        <h2 style={{ fontSize:'1.7rem', fontWeight:800, letterSpacing:'-0.5px', marginBottom:'1.5rem' }}>{t.riskTitle}</h2>

        <div style={{ background:'rgba(255,255,255,0.025)', border:'1px solid rgba(255,255,255,0.07)',
          borderRadius:'18px', padding:'1.75rem', backdropFilter:'blur(16px)' }}>
          <div style={{ display:'flex', flexDirection:'column', gap:'1.1rem', marginBottom:'1.4rem' }}>
            {(Object.entries(DISTRICT_RISK) as [string, typeof DISTRICT_RISK[keyof typeof DISTRICT_RISK]][]).map(([name, d]) => (
              <div key={name}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'6px' }}>
                  <span style={{ fontSize:'0.84rem', color:'rgba(255,255,255,0.72)', fontWeight:600 }}>{name}</span>
                  <div style={{ display:'flex', gap:'8px', alignItems:'center' }}>
                    <span style={{ fontSize:'0.7rem', color:'rgba(255,255,255,0.38)' }}>{d.cases.toLocaleString()} cases</span>
                    <span style={{ fontSize:'0.65rem', color:d.color, fontWeight:700,
                      background:`${d.color}18`, padding:'1px 7px', borderRadius:'8px' }}>{d.label}</span>
                  </div>
                </div>
                <div style={{ height:9, background:'rgba(255,255,255,0.07)', borderRadius:'5px', overflow:'hidden' }}>
                  <div style={{ height:'100%', width:`${d.pct}%`,
                    background:`linear-gradient(90deg,${d.color}75,${d.color})`,
                    borderRadius:'5px', boxShadow:`0 0 10px ${d.color}70`, transition:'width 1.5s ease' }} />
                </div>
                <div style={{ fontSize:'0.62rem', color:'rgba(255,255,255,0.22)', marginTop:'3px' }}>
                  {((d.cases/34268)*100).toFixed(1)}% of Western Province total · Source: NDCU July 9, 2026
                </div>
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:'1.5rem', flexWrap:'wrap', paddingTop:'1rem',
            borderTop:'1px solid rgba(255,255,255,0.06)' }}>
            {[{dot:'#d97706',label:t.riskLegend[0]},{dot:'#dc2626',label:t.riskLegend[1]}].map((l,i)=>(
              <div key={i} style={{ display:'flex', alignItems:'center', gap:'6px' }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:l.dot, boxShadow:`0 0 6px ${l.dot}` }} />
                <span style={{ fontSize:'0.74rem', color:'rgba(255,255,255,0.35)' }}>{l.label}</span>
              </div>
            ))}
            <span style={{ marginLeft:'auto', fontSize:'0.65rem', color:'rgba(255,255,255,0.2)' }}>
              Island total: 65,034 · Deaths: 45 · Source: NDCU
            </span>
          </div>
        </div>
      </section>

      {/* divider */}
      <div style={{ maxWidth:880, margin:'0 auto', padding:'0 2.5rem', zIndex:1, position:'relative' }}>
        <div style={{ height:1, background:'linear-gradient(90deg,transparent,rgba(220,38,38,0.3),transparent)' }} />
      </div>

      {/* ── CTA ── */}
      <section style={{ margin:'3rem auto 4rem', maxWidth:900, padding:'0 2.5rem', position:'relative', zIndex:1,
        backgroundImage:`linear-gradient(rgba(12,10,10,0.93),rgba(12,10,10,0.93)),url('/gallery-1.png')`,
        backgroundSize:'cover', backgroundAttachment:'fixed' }}>
        <div style={{ background:'linear-gradient(135deg,rgba(25,6,6,0.95),rgba(40,10,10,0.97))',
          border:'1px solid rgba(220,38,38,0.28)', borderRadius:'22px', overflow:'hidden',
          boxShadow:'0 18px 70px rgba(220,38,38,0.1)' }}>
          <div style={{ height:3, background:'linear-gradient(90deg,#7f1d1d,#dc2626,#ef4444,#dc2626,#7f1d1d)' }} />
          <div style={{ padding:'2.8rem', position:'relative' }}>
            <div style={{ display:'inline-flex', alignItems:'center', gap:'6px',
              background:'rgba(220,38,38,0.12)', border:'1px solid rgba(220,38,38,0.3)',
              borderRadius:'100px', padding:'4px 14px', fontSize:'0.7rem', color:'#fca5a5',
              fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase', marginBottom:'1.4rem' }}>
              <span style={{ width:6, height:6, borderRadius:'50%', background:'#ef4444', display:'inline-block',
                animation:'pulse-red 2s infinite' }} />
              {t.ctaTag}
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'2.5rem', alignItems:'center' }}>
              <div>
                <h2 style={{ fontSize:'2rem', fontWeight:800, letterSpacing:'-1px', marginBottom:'0.9rem', lineHeight:1.12 }}>{t.ctaTitle}</h2>
                <p style={{ color:'rgba(255,255,255,0.42)', fontSize:'0.9rem', lineHeight:1.7, marginBottom:'1.8rem' }}>{t.ctaSub}</p>
                <div style={{ display:'flex', gap:'0.85rem', flexWrap:'wrap' }}>
                  <a href="/report" style={{ background:'linear-gradient(135deg,#dc2626,#991b1b)',
                    color:'white', padding:'0.78rem 1.7rem', borderRadius:'11px',
                    textDecoration:'none', fontWeight:700, fontSize:'0.88rem',
                    boxShadow:'0 0 22px rgba(220,38,38,0.4)' }}>{t.ctaBtn}</a>
                  <a href="/map" style={{ background:'rgba(255,255,255,0.05)',
                    border:'1px solid rgba(255,255,255,0.14)', color:'white',
                    padding:'0.78rem 1.7rem', borderRadius:'11px',
                    textDecoration:'none', fontWeight:600, fontSize:'0.88rem' }}>{t.ctaBtn2}</a>
                </div>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'0.85rem' }}>
                {[{num:'01',text:t.ctaStep1,icon:'👁️'},{num:'02',text:t.ctaStep2,icon:'📸'},{num:'03',text:t.ctaStep3,icon:'✅'}].map((s,i)=>(
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:'0.9rem',
                    padding:'0.9rem 1.1rem', background:'rgba(255,255,255,0.03)',
                    border:'1px solid rgba(255,255,255,0.06)', borderRadius:'11px', transition:'all 0.2s' }}
                    onMouseEnter={e=>{const el=e.currentTarget as HTMLElement;el.style.background='rgba(220,38,38,0.07)';el.style.borderColor='rgba(220,38,38,0.22)';el.style.transform='translateX(4px)';}}
                    onMouseLeave={e=>{const el=e.currentTarget as HTMLElement;el.style.background='rgba(255,255,255,0.03)';el.style.borderColor='rgba(255,255,255,0.06)';el.style.transform='translateX(0)';}}
                  >
                    <div style={{ width:38, height:38, borderRadius:'9px',
                      background:'rgba(220,38,38,0.1)', border:'1px solid rgba(220,38,38,0.2)',
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontSize:'1.05rem', flexShrink:0 }}>{s.icon}</div>
                    <div>
                      <div style={{ fontSize:'0.62rem', color:'#ef4444', fontWeight:700,
                        letterSpacing:'0.1em', marginBottom:'2px' }}>STEP {s.num}</div>
                      <div style={{ fontSize:'0.84rem', color:'rgba(255,255,255,0.7)', fontWeight:500 }}>{s.text}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop:'1px solid rgba(255,255,255,0.05)', padding:'2.2rem 2.5rem',
        position:'relative', zIndex:1, background:'rgba(0,0,0,0.38)', backdropFilter:'blur(10px)' }}>
        <div style={{ maxWidth:1100, margin:'0 auto', display:'flex',
          justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'1.2rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'9px' }}>
            <div style={{ width:30, height:30, borderRadius:'7px',
              background:'linear-gradient(135deg,#dc2626,#7f1d1d)',
              display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.95rem' }}>🦟</div>
            <div>
              <div style={{ fontWeight:700, fontSize:'0.88rem' }}>DengueWatch <span style={{ color:'#ef4444' }}>WP</span></div>
              <div style={{ fontSize:'0.68rem', color:'rgba(255,255,255,0.22)' }}>Western Province, Sri Lanka</div>
            </div>
          </div>
          <div style={{ display:'flex', gap:'1.8rem' }}>
            {t.nav.slice(0,4).map((item,i)=>(
              <a key={i} href={navHrefs[i]} style={{ color:'rgba(255,255,255,0.22)', fontSize:'0.8rem', textDecoration:'none', transition:'color 0.2s' }}
                onMouseEnter={e=>(e.currentTarget as HTMLElement).style.color='#ef4444'}
                onMouseLeave={e=>(e.currentTarget as HTMLElement).style.color='rgba(255,255,255,0.22)'}
              >{item}</a>
            ))}
          </div>
          <span style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.15)' }}>{t.footerCopy}</span>
        </div>
      </footer>

    </main>
  );
}