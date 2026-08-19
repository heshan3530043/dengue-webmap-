'use client';
import { useState } from 'react';
import { useLang } from '../context/LanguageContext';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const contactTr = {
  EN: {
    title: 'Contact', sub: 'Get in touch or report an emergency',
    backHome: '← Home',
    emergencyTitle: 'Emergency Dengue Hotline',
    emergencyNote: 'If you have dengue symptoms, call the national hotline immediately — available 24 hours.',
    hotline: '1600',
    hotlineLabel: 'National Dengue Control Unit (NDCU)',
    hotlineSub: 'Ministry of Health Sri Lanka · Free · 24 hours',
    ndcuTitle: 'NDCU Official Contacts',
    ndcuNote: 'For official dengue data, outbreak reporting, and public health inquiries:',
    ndcuWeb: 'dengue.health.gov.lk',
    ndcuEmail: 'ndcu@health.gov.lk',
    ndcuAddress: 'National Dengue Control Unit\nNo. 231, De Saram Place\nColombo 10, Sri Lanka',
    projectTitle: 'About This Platform',
    projectNote: 'This is an academic research project developed as part of a GIS Web Mapping study at a Sri Lankan university. It is not an official government system.',
    projectPurpose: 'Purpose',
    projectPurposeText: 'To demonstrate community-based dengue surveillance using open-source GIS technologies including PostGIS, GeoServer, Next.js and Leaflet.',
    projectData: 'Data Sources',
    projectDataText: 'Case statistics are sourced from NDCU public bulletins. Community reports are submitted by users for academic demonstration only.',
    projectDisclaimer: 'Disclaimer',
    projectDisclaimerText: 'This platform is for academic purposes only. For official dengue information and emergency medical assistance, always contact the NDCU or your nearest government hospital.',
    formTitle: 'Send a Message',
    formSub: 'Questions about this platform? Leave a message and we will respond.',
    nameLabel: 'Your Name', namePlaceholder: 'Enter your name',
    emailLabel: 'Email Address', emailPlaceholder: 'your@email.com',
    subjectLabel: 'Subject', subjectPlaceholder: 'What is this about?',
    messageLabel: 'Message', messagePlaceholder: 'Write your message here...',
    sendBtn: 'Send Message',
    sending: 'Sending...',
    successTitle: 'Message Received!',
    successSub: 'Thank you for your message. We will get back to you soon.',
    sendAnother: 'Send another message',
    required: 'This field is required',
    validEmail: 'Please enter a valid email address',
    subjects: ['General Inquiry', 'Technical Issue', 'Report a Problem', 'Academic Collaboration', 'Data Request', 'Other'],
    districtOffices: 'District MOH Offices — Western Province',
    offices: [
      { district: 'Colombo', office: 'MOH Office Colombo', phone: '011-2691111', note: 'National Hospital Complex' },
      { district: 'Gampaha', office: 'MOH Office Gampaha', phone: '033-2222261', note: 'Gampaha District Hospital' },
      { district: 'Kalutara', office: 'MOH Office Kalutara', phone: '034-2222261', note: 'Kalutara Base Hospital' },
    ],
  },
  සි: {
    title: 'සම්බන්ධ වන්න', sub: 'සම්බන්ධ වන්න හෝ හදිසි ආරංචි දෙන්න',
    backHome: '← මුල් පිටුව',
    emergencyTitle: 'හදිසි ඩෙංගු ක්ෂණික ඇමතුම',
    emergencyNote: 'ඩෙංගු රෝග ලක්ෂණ ඇත්නම් ජාතික ක්ෂණික ඇමතුමට කතා කරන්න.',
    hotline: '1600',
    hotlineLabel: 'ජාතික ඩෙංගු පාලන ඒකකය (NDCU)',
    hotlineSub: 'ශ්‍රී ලංකා සෞඛ්‍ය අමාත්‍යාංශය · නොමිලේ · 24 ආ',
    ndcuTitle: 'NDCU නිල සම්බන්ධතා',
    ndcuNote: 'නිල ඩෙංගු දත්ත, රෝගාබාධ වාර්තාකරණය සඳහා:',
    ndcuWeb: 'dengue.health.gov.lk',
    ndcuEmail: 'ndcu@health.gov.lk',
    ndcuAddress: 'ජාතික ඩෙංගු පාලන ඒකකය\nඅංක 231, ද සාරාම් ස්ථානය\nකොළඹ 10, ශ්‍රී ලංකා',
    projectTitle: 'මෙම වේදිකාව ගැන',
    projectNote: 'මෙය ශ්‍රී ලාංකික විශ්ව විද්‍යාලයක GIS වෙබ් සිතියම් අධ්‍යයනයේ කොටසක් ලෙස සකස් කරන ලද අධ්‍යයන පර්යේෂණ ව්‍යාපෘතියකි.',
    projectPurpose: 'අරමුණ',
    projectPurposeText: 'PostGIS, GeoServer, Next.js සහ Leaflet භාවිතා කරමින් ප්‍රජා ඩෙංගු නිරීක්ෂණය ප්‍රදර්ශනය කිරීම.',
    projectData: 'දත්ත මූලාශ්‍ර',
    projectDataText: 'සිද්ධි සංඛ්‍යාලේඛන NDCU ප්‍රසිද්ධ නිවේදනවලින් ලබා ගනී.',
    projectDisclaimer: 'වගකීම් සීමාව',
    projectDisclaimerText: 'මෙම වේදිකාව අධ්‍යයන අරමුණු සඳහා පමණි. නිල ඩෙංගු තොරතුරු සඳහා NDCU හෝ ආසන්නතම රජයේ රෝහල සම්බන්ධ කර ගන්න.',
    formTitle: 'පණිවිඩයක් යවන්න',
    formSub: 'මෙම වේදිකාව ගැන ප්‍රශ්න? පණිවිඩයක් ලියන්න.',
    nameLabel: 'ඔබේ නම', namePlaceholder: 'ඔබේ නම ඇතුළු කරන්න',
    emailLabel: 'ඊමේල් ලිපිනය', emailPlaceholder: 'your@email.com',
    subjectLabel: 'විෂය', subjectPlaceholder: 'මෙය ගැන කුමක්ද?',
    messageLabel: 'පණිවිඩය', messagePlaceholder: 'ඔබේ පණිවිඩය මෙහි ලියන්න...',
    sendBtn: 'පණිවිඩය යවන්න',
    sending: 'යවමින්...',
    successTitle: 'පණිවිඩය ලැබිණ!',
    successSub: 'ඔබේ පණිවිඩය ගැන ස්තූතියි. ඉක්මනින් පිළිතුරු දෙන්නෙමු.',
    sendAnother: 'තවත් පණිවිඩයක් යවන්න',
    required: 'මෙම ක්ෂේත්‍රය අවශ්‍ය ය',
    validEmail: 'වලංගු ඊමේල් ලිපිනයක් ඇතුළු කරන්න',
    subjects: ['සාමාන්‍ය විමසීම', 'තාක්ෂණික ගැටලුව', 'ගැටලුවක් වාර්තා කරන්න', 'අධ්‍යයන සහයෝගිතාව', 'දත්ත ඉල්ලීම', 'වෙනත්'],
    districtOffices: 'දිස්ත්‍රික් MOH කාර්යාල — බස්නාහිර පළාත',
    offices: [
      { district: 'කොළඹ', office: 'MOH කාර්යාලය කොළඹ', phone: '011-2691111', note: 'ජාතික රෝහල සංකීර්ණය' },
      { district: 'ගම්පහ', office: 'MOH කාර්යාලය ගම්පහ', phone: '033-2222261', note: 'ගම්පහ දිස්ත්‍රික් රෝහල' },
      { district: 'කළුතර', office: 'MOH කාර්යාලය කළුතර', phone: '034-2222261', note: 'කළුතර මූලික රෝහල' },
    ],
  },
  த: {
    title: 'தொடர்பு', sub: 'தொடர்பு கொள்ளுங்கள் அல்லது அவசரகால புகாரளியுங்கள்',
    backHome: '← முகப்பு',
    emergencyTitle: 'அவசர டெங்கு ஹாட்லைன்',
    emergencyNote: 'டெங்கு அறிகுறிகள் இருந்தால் உடனே தேசிய ஹாட்லைனை அழைக்கவும்.',
    hotline: '1600',
    hotlineLabel: 'தேசிய டெங்கு கட்டுப்பாட்டு அலகு (NDCU)',
    hotlineSub: 'இலங்கை சுகாதார அமைச்சு · இலவசம் · 24 மணி நேரம்',
    ndcuTitle: 'NDCU அதிகாரப்பூர்வ தொடர்புகள்',
    ndcuNote: 'அதிகாரப்பூர்வ டெங்கு தரவு மற்றும் வெடிப்பு புகாரளிப்பு:',
    ndcuWeb: 'dengue.health.gov.lk',
    ndcuEmail: 'ndcu@health.gov.lk',
    ndcuAddress: 'தேசிய டெங்கு கட்டுப்பாட்டு அலகு\nஎண் 231, டி சாரம் இடம்\nகொழும்பு 10, இலங்கை',
    projectTitle: 'இந்த தளத்தைப் பற்றி',
    projectNote: 'இது ஒரு இலங்கை பல்கலைக்கழகத்தில் GIS வெப் மேப்பிங் ஆய்வின் ஒரு பகுதியாக உருவாக்கப்பட்ட கல்வி ஆராய்ச்சி திட்டமாகும்.',
    projectPurpose: 'நோக்கம்',
    projectPurposeText: 'PostGIS, GeoServer, Next.js மற்றும் Leaflet பயன்படுத்தி சமூக அடிப்படையிலான டெங்கு கண்காணிப்பை நிரூபிக்க.',
    projectData: 'தரவு ஆதாரங்கள்',
    projectDataText: 'வழக்கு புள்ளிவிவரங்கள் NDCU பொது அறிக்கைகளிலிருந்து பெறப்படுகின்றன.',
    projectDisclaimer: 'மறுப்பு',
    projectDisclaimerText: 'இந்த தளம் கல்வி நோக்கங்களுக்காக மட்டுமே. அதிகாரப்பூர்வ தகவலுக்கு NDCU அல்லது அருகிலுள்ள அரசு மருத்துவமனையை தொடர்பு கொள்ளவும்.',
    formTitle: 'செய்தி அனுப்புங்கள்',
    formSub: 'இந்த தளத்தைப் பற்றி கேள்விகள்? செய்தி விடுங்கள்.',
    nameLabel: 'உங்கள் பெயர்', namePlaceholder: 'உங்கள் பெயரை உள்ளிடவும்',
    emailLabel: 'மின்னஞ்சல் முகவரி', emailPlaceholder: 'your@email.com',
    subjectLabel: 'விஷயம்', subjectPlaceholder: 'என்ன பற்றி?',
    messageLabel: 'செய்தி', messagePlaceholder: 'உங்கள் செய்தியை இங்கே எழுதுங்கள்...',
    sendBtn: 'செய்தி அனுப்பு',
    sending: 'அனுப்புகிறது...',
    successTitle: 'செய்தி பெறப்பட்டது!',
    successSub: 'உங்கள் செய்திக்கு நன்றி. விரைவில் பதிலளிப்போம்.',
    sendAnother: 'மற்றொரு செய்தி அனுப்பவும்',
    required: 'இந்த புலம் தேவை',
    validEmail: 'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்',
    subjects: ['பொது விசாரணை', 'தொழில்நுட்ப சிக்கல்', 'சிக்கலை புகாரளி', 'கல்வி ஒத்துழைப்பு', 'தரவு கோரிக்கை', 'மற்றவை'],
    districtOffices: 'மாவட்ட MOH அலுவலகங்கள் — மேல் மாகாணம்',
    offices: [
      { district: 'கொழும்பு', office: 'MOH அலுவலகம் கொழும்பு', phone: '011-2691111', note: 'தேசிய மருத்துவமனை வளாகம்' },
      { district: 'கம்பஹா', office: 'MOH அலுவலகம் கம்பஹா', phone: '033-2222261', note: 'கம்பஹா மாவட்ட மருத்துவமனை' },
      { district: 'களுத்துறை', office: 'MOH அலுவலகம் களுத்துறை', phone: '034-2222261', note: 'களுத்துறை அடிப்படை மருத்துவமனை' },
    ],
  },
};

interface ContactForm {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export default function ContactPage() {
  const { lang } = useLang();
  const tr = contactTr[lang];

  const [form, setForm] = useState<ContactForm>({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState<Partial<ContactForm>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const validate = () => {
    const e: Partial<ContactForm> = {};
    if (!form.name.trim())    e.name    = tr.required;
    if (!form.email.trim())   e.email   = tr.required;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = tr.validEmail;
    if (!form.subject.trim()) e.subject = tr.required;
    if (!form.message.trim()) e.message = tr.required;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

const handleSubmit = async () => {
  if (!validate()) return;
  setSending(true);
  try {
    const res = await fetch(`${API}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setSent(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } else {
      const data = await res.json();
      setErrors({ message: data.error || 'Failed to send. Please try again.' });
    }
  } catch {
    setErrors({ message: 'Cannot connect to server. Please check your connection.' });
  } finally {
    setSending(false);
  }
};

  const inputStyle: React.CSSProperties = {
    width: '100%', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px',
    padding: '0.75rem 1rem', color: 'white', fontSize: '0.9rem',
    outline: 'none', boxSizing: 'border-box', fontFamily: "'Segoe UI',sans-serif",
    transition: 'border-color 0.2s',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '0.75rem', color: 'rgba(255,255,255,0.55)', fontWeight: 600,
    letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '0.4rem', display: 'block',
  };

  const cardStyle: React.CSSProperties = {
    background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem',
  };

  return (
    <main style={{ minHeight: '100vh', color: 'white', fontFamily: "'Segoe UI',sans-serif", position: 'relative' }}>

      {/* Background */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, backgroundImage: `linear-gradient(135deg,rgba(12,10,10,0.88) 0%,rgba(20,6,6,0.85) 50%,rgba(12,10,10,0.9) 100%),url('/contact-bg.png')`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed' }} />
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', backgroundImage: `linear-gradient(rgba(220,38,38,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(220,38,38,0.04) 1px,transparent 1px)`, backgroundSize: '55px 55px' }} />

      {/* Header */}
      <header style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(12,10,10,0.93)', backdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(220,38,38,0.18)', padding: '0.85rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <a href="/" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '0.82rem', border: '1px solid rgba(255,255,255,0.12)', padding: '5px 12px', borderRadius: '8px' }}>{tr.backHome}</a>
          <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.08)' }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>✉️ {tr.title}</div>
            <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.3)' }}>{tr.sub}</div>
          </div>
        </div>
        <a href="/report" style={{ background: 'linear-gradient(135deg,#dc2626,#991b1b)', color: 'white', padding: '6px 16px', borderRadius: '8px', textDecoration: 'none', fontWeight: 700, fontSize: '0.82rem', boxShadow: '0 0 16px rgba(220,38,38,0.35)' }}>📍 Report a Site</a>
      </header>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1000, margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>

        {/* Emergency hotline banner */}
        <div style={{ background: 'linear-gradient(135deg,rgba(220,38,38,0.18),rgba(127,29,29,0.12))', border: '1px solid rgba(220,38,38,0.35)', borderRadius: '16px', padding: '1.5rem 2rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 56, height: 56, borderRadius: '14px', background: 'rgba(220,38,38,0.2)', border: '1px solid rgba(220,38,38,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', flexShrink: 0 }}>📞</div>
            <div>
              <div style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '2px' }}>{tr.emergencyTitle}</div>
              <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#ef4444', lineHeight: 1, textShadow: '0 0 30px rgba(220,38,38,0.6)', letterSpacing: '-1px' }}>{tr.hotline}</div>
              <div style={{ fontSize: '0.78rem', color: 'white', fontWeight: 600 }}>{tr.hotlineLabel}</div>
              <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>{tr.hotlineSub}</div>
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 200, fontSize: '0.82rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6 }}>
            {tr.emergencyNote}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>

          {/* NDCU contacts */}
          <div style={cardStyle}>
            <div style={{ fontSize: '0.65rem', color: '#ef4444', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Official</div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'white', marginBottom: '0.75rem' }}>{tr.ndcuTitle}</h3>
            <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', marginBottom: '1rem', lineHeight: 1.5 }}>{tr.ndcuNote}</p>
            {[
              { icon: '🌐', label: 'Website', value: tr.ndcuWeb, href: `https://${tr.ndcuWeb}` },
              { icon: '📧', label: 'Email', value: tr.ndcuEmail, href: `mailto:${tr.ndcuEmail}` },
            ].map((c, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', padding: '0.6rem 0.8rem', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>{c.icon}</span>
                <div>
                  <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{c.label}</div>
                  <a href={c.href} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.82rem', color: '#38bdf8', textDecoration: 'none', fontWeight: 500 }}>{c.value}</a>
                </div>
              </div>
            ))}
            <div style={{ padding: '0.75rem 0.8rem', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', marginTop: '0.5rem' }}>
              <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>Address</div>
              <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.6, whiteSpace: 'pre-line' }}>{tr.ndcuAddress}</div>
            </div>
          </div>

          {/* About this project */}
          <div style={cardStyle}>
            <div style={{ fontSize: '0.65rem', color: '#d97706', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Academic Project</div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'white', marginBottom: '0.75rem' }}>{tr.projectTitle}</h3>
            <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)', marginBottom: '1rem', lineHeight: 1.55 }}>{tr.projectNote}</p>
            {[
              { label: tr.projectPurpose, text: tr.projectPurposeText, color: '#0369a1' },
              { label: tr.projectData,    text: tr.projectDataText,    color: '#16a34a' },
              { label: tr.projectDisclaimer, text: tr.projectDisclaimerText, color: '#d97706' },
            ].map((s, i) => (
              <div key={i} style={{ padding: '0.75rem 0.8rem', background: `${s.color}08`, border: `1px solid ${s.color}20`, borderLeft: `3px solid ${s.color}`, borderRadius: '0 8px 8px 0', marginBottom: '0.5rem' }}>
                <div style={{ fontSize: '0.65rem', color: s.color, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '3px' }}>{s.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>{s.text}</div>
              </div>
            ))}
          </div>
        </div>

        {/* MOH district offices */}
        <div style={{ ...cardStyle, marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.65rem', color: '#ef4444', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Public Health</div>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'white', marginBottom: '1rem' }}>{tr.districtOffices}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: '0.75rem' }}>
            {tr.offices.map((o, i) => (
              <div key={i} style={{ padding: '1rem', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '10px' }}>
                <div style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: 700, marginBottom: '4px' }}>{o.district}</div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'white', marginBottom: '3px' }}>{o.office}</div>
                <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.35)', marginBottom: '8px' }}>{o.note}</div>
                <a href={`tel:${o.phone}`} style={{ fontSize: '0.85rem', color: '#38bdf8', fontWeight: 600, textDecoration: 'none' }}>📞 {o.phone}</a>
              </div>
            ))}
          </div>
          <p style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.2)', marginTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.5rem' }}>
            ⚠️ These are publicly available contact numbers from the Ministry of Health Sri Lanka official directory.
          </p>
        </div>

        {/* Contact form */}
        <div style={cardStyle}>
          <div style={{ fontSize: '0.65rem', color: '#ef4444', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Get in Touch</div>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'white', marginBottom: '0.4rem' }}>{tr.formTitle}</h3>
          <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', marginBottom: '1.5rem', lineHeight: 1.5 }}>{tr.formSub}</p>

          {sent ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>✅</div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#22c55e', marginBottom: '0.5rem' }}>{tr.successTitle}</h4>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>{tr.successSub}</p>
              <button onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }); }} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)', padding: '0.7rem 1.5rem', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem' }}>
                {tr.sendAnother}
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>

              {/* Name */}
              <div>
                <label style={labelStyle}>{tr.nameLabel}</label>
                <input type="text" placeholder={tr.namePlaceholder} value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} style={{ ...inputStyle, borderColor: errors.name ? '#dc2626' : 'rgba(255,255,255,0.12)' }} onFocus={e => e.currentTarget.style.borderColor = '#dc2626'} onBlur={e => e.currentTarget.style.borderColor = errors.name ? '#dc2626' : 'rgba(255,255,255,0.12)'} />
                {errors.name && <p style={{ color: '#ef4444', fontSize: '0.7rem', marginTop: '3px' }}>⚠ {errors.name}</p>}
              </div>

              {/* Email */}
              <div>
                <label style={labelStyle}>{tr.emailLabel}</label>
                <input type="email" placeholder={tr.emailPlaceholder} value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} style={{ ...inputStyle, borderColor: errors.email ? '#dc2626' : 'rgba(255,255,255,0.12)' }} onFocus={e => e.currentTarget.style.borderColor = '#dc2626'} onBlur={e => e.currentTarget.style.borderColor = errors.email ? '#dc2626' : 'rgba(255,255,255,0.12)'} />
                {errors.email && <p style={{ color: '#ef4444', fontSize: '0.7rem', marginTop: '3px' }}>⚠ {errors.email}</p>}
              </div>

              {/* Subject — full width dropdown */}
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>{tr.subjectLabel}</label>
                <select value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} style={{ ...inputStyle, borderColor: errors.subject ? '#dc2626' : 'rgba(255,255,255,0.12)', cursor: 'pointer' }}>
                  <option value="" style={{ background: '#1a1a1a' }}>{tr.subjectPlaceholder}</option>
                  {tr.subjects.map(s => <option key={s} value={s} style={{ background: '#1a1a1a' }}>{s}</option>)}
                </select>
                {errors.subject && <p style={{ color: '#ef4444', fontSize: '0.7rem', marginTop: '3px' }}>⚠ {errors.subject}</p>}
              </div>

              {/* Message — full width */}
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>{tr.messageLabel}</label>
                <textarea rows={5} placeholder={tr.messagePlaceholder} value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} style={{ ...inputStyle, resize: 'vertical', borderColor: errors.message ? '#dc2626' : 'rgba(255,255,255,0.12)' }} onFocus={e => e.currentTarget.style.borderColor = '#dc2626'} onBlur={e => e.currentTarget.style.borderColor = errors.message ? '#dc2626' : 'rgba(255,255,255,0.12)'} />
                {errors.message && <p style={{ color: '#ef4444', fontSize: '0.7rem', marginTop: '3px' }}>⚠ {errors.message}</p>}
              </div>

              {/* Submit */}
              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={handleSubmit} disabled={sending} style={{ background: sending ? 'rgba(220,38,38,0.4)' : 'linear-gradient(135deg,#dc2626,#991b1b)', border: 'none', color: 'white', padding: '0.85rem 2.5rem', borderRadius: '12px', cursor: sending ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: '0.95rem', boxShadow: sending ? 'none' : '0 0 24px rgba(220,38,38,0.4)' }}>
                  {sending ? tr.sending : tr.sendBtn}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}