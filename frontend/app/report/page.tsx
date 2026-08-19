'use client';
import { useState, useRef, useEffect } from 'react';
import { useLang } from '../context/LanguageContext';

const WP_BOUNDS = {
  minLat: 6.32, maxLat: 7.33,
  minLng: 79.81, maxLng: 80.39,
};

const isInWesternProvince = (lat: number, lng: number) =>
  lat >= WP_BOUNDS.minLat && lat <= WP_BOUNDS.maxLat &&
  lng >= WP_BOUNDS.minLng && lng <= WP_BOUNDS.maxLng;

const reportTranslations = {
  EN: {
    title: 'Report a Breeding Site',
    subtitle: 'Help protect Western Province from dengue',
    backHome: '← Home', viewMap: '🗺️ View Map',
    step1Title: 'What did you find?', step1Sub: 'Select the type of dengue breeding site you spotted.',
    step2Title: 'Where is it located?', step2Sub: 'Must be within Western Province.',
    step3Title: 'Add details', step3Sub: 'The more detail you add, the faster authorities can respond.',
    step4Title: 'Report Submitted!', step4Sub: 'Thank you for helping protect Western Province.',
    district: 'District *', locationMethod: 'Location Method *',
    useGPS: '📡 Use My GPS', pickMap: '🗺️ Pick on Map',
    getLocation: '📡 Get My Location', gpsSuccess: 'Location captured!',
    gpsError: 'GPS unavailable or outside Western Province',
    outsideWP: '⚠️ Location is outside Western Province. Please pick a location within Colombo, Gampaha or Kalutara.',
    clickMap: '🖱️ Click inside Western Province to drop a pin',
    description: 'Description *',
    descPlaceholder: "Describe what you see — e.g. 'Large container of stagnant water with visible mosquito larvae'",
    photos: 'Photos (Up to 5 — Recommended)',
    addPhoto: '📷 Add Photo',
    photoSub: 'JPG, PNG or WebP · Max 5MB each · Up to 5 photos',
    optionalContact: 'Optional — Contact Details',
    yourName: 'Your Name', namePlaceholder: 'Anonymous',
    contact: 'Phone / Email', contactPlaceholder: 'Optional',
    privacyNote: '🔒 Your details are never shared publicly. Reports can be submitted anonymously.',
    back: '← Back', next: 'Next →',
    submit: '📍 Submit Report', submitting: '⏳ Submitting...',
    reportId: 'Report ID', status: 'Status', underReview: 'Under Review',
    type: 'Type', nextStep: 'Next step', notified: 'Authority notified',
    seeMap: '🗺️ See on Live Map', submitAnother: '📍 Submit Another',
    refresh: '🔄 Refresh', switchToMap: 'Switch to Map',
    steps: ['Type', 'Location', 'Details', 'Done'],
    districts: ['Colombo', 'Gampaha', 'Kalutara'],
    reportTypes: [
      { value: 'standing_water', label: 'Standing Water', icon: '💧', desc: 'Stagnant water in containers, pits or puddles' },
      { value: 'blocked_drain', label: 'Blocked Drain', icon: '🚧', desc: 'Clogged drains or gutters with water buildup' },
      { value: 'garbage_dump', label: 'Garbage Dump', icon: '🗑️', desc: 'Uncollected waste collecting rainwater' },
      { value: 'construction_site', label: 'Construction Site', icon: '🏗️', desc: 'Building sites with water-holding containers' },
      { value: 'abandoned_building', label: 'Abandoned Building', icon: '🏚️', desc: 'Unused structures with water accumulation' },
      { value: 'other', label: 'Other', icon: '📌', desc: 'Any other dengue breeding site' },
    ],
  },
  සි: {
    title: 'බෝවන ස්ථානයක් වාර්තා කරන්න',
    subtitle: 'බස්නාහිර පළාත ඩෙංගු රෝගයෙන් ආරක්ෂා කිරීමට උදව් කරන්න',
    backHome: '← මුල් පිටුව', viewMap: '🗺️ සිතියම බලන්න',
    step1Title: 'ඔබ හමු වූ දේ කුමක්ද?', step1Sub: 'ඔබ දුටු ඩෙංගු බෝවන ස්ථානයේ වර්ගය තෝරන්න.',
    step2Title: 'එය කොහේද?', step2Sub: 'බස්නාහිර පළාත තුළ ස්ථානය සලකන්න.',
    step3Title: 'විස්තර එකතු කරන්න', step3Sub: 'ඔබ දෙන විස්තරය වැඩි වන තරමට, බලධාරීන්ට ඉක්මනින් ක්‍රියා කළ හැකිය.',
    step4Title: 'වාර්තාව ඉදිරිපත් කරන ලදී!', step4Sub: 'බස්නාහිර පළාත ආරක්ෂා කිරීමට සහය දැක්වූ ඔබට ස්තූතියි.',
    district: 'දිස්ත්‍රික්කය *', locationMethod: 'ස්ථාන ක්‍රමය *',
    useGPS: '📡 GPS භාවිතා කරන්න', pickMap: '🗺️ සිතියමේ සලකන්න',
    getLocation: '📡 මගේ ස්ථානය ලබා ගන්න', gpsSuccess: 'ස්ථානය ලබා ගන්නා ලදී!',
    gpsError: 'GPS නොමැත හෝ බස්නාහිර පළාතෙන් පිටත',
    outsideWP: '⚠️ ස්ථානය බස්නාහිර පළාතෙන් පිටත ය.',
    clickMap: '🖱️ බස්නාහිර පළාත තුළ ක්ලික් කරන්න',
    description: 'විස්තරය *',
    descPlaceholder: 'ඔබ දකින දේ විස්තර කරන්න',
    photos: 'ඡායාරූප (උපරිම 5 — නිර්දේශිත)',
    addPhoto: '📷 ඡායාරූපයක් එකතු කරන්න',
    photoSub: 'JPG, PNG හෝ WebP · උපරිම 5MB · ඡායාරූප 5ක් දක්වා',
    optionalContact: 'විකල්ප — සම්බන්ධතා විස්තර',
    yourName: 'ඔබේ නම', namePlaceholder: 'නාමරහිත',
    contact: 'දුරකථන / ඊමේල්', contactPlaceholder: 'විකල්ප',
    privacyNote: '🔒 ඔබේ තොරතුරු කිසිවිටෙකත් ප්‍රසිද්ධ නොකෙරේ.',
    back: '← ආපසු', next: 'ඊළඟ →',
    submit: '📍 වාර්තාව ඉදිරිපත් කරන්න', submitting: '⏳ ඉදිරිපත් කරමින්...',
    reportId: 'වාර්තා ID', status: 'තත්ත්වය', underReview: 'සමාලෝචනය යටතේ',
    type: 'වර්ගය', nextStep: 'ඊළඟ පියවර', notified: 'බලධාරීන්ට දැනුම් දෙන ලදී',
    seeMap: '🗺️ සිතියමේ බලන්න', submitAnother: '📍 තවත් වාර්තාවක් ඉදිරිපත් කරන්න',
    refresh: '🔄 යළිත් ලබා ගන්න', switchToMap: 'සිතියමට මාරු වන්න',
    steps: ['වර්ගය', 'ස්ථානය', 'විස්තර', 'සම්පූර්ණ'],
    districts: ['කොළඹ', 'ගම්පහ', 'කළුතර'],
    reportTypes: [
      { value: 'standing_water', label: 'සිරවී ඇති ජලය', icon: '💧', desc: 'බහාලුම්, වළ හෝ ජලාශවල සිරවූ ජලය' },
      { value: 'blocked_drain', label: 'අවහිර ජලනාලිකා', icon: '🚧', desc: 'ජලය රැස්වූ අවහිර ජලනාලිකා' },
      { value: 'garbage_dump', label: 'කසළ බිම', icon: '🗑️', desc: 'වැසි ජලය රැස්වෙන නොකඩවූ කසළ' },
      { value: 'construction_site', label: 'ඉදිකිරීම් ස්ථානය', icon: '🏗️', desc: 'ජලය රැස්වෙන බහාලුම් සහිත ගොඩනැගිලි ස්ථාන' },
      { value: 'abandoned_building', label: 'අතහැරි ගොඩනැගිල්ල', icon: '🏚️', desc: 'ජලය රැස්වෙන භාවිතා නොකළ ව්‍යුහයන්' },
      { value: 'other', label: 'වෙනත්', icon: '📌', desc: 'වෙනත් ඕනෑම ඩෙංගු බෝවන ස්ථානයක්' },
    ],
  },
  த: {
    title: 'இனப்பெருக்க தளத்தை புகாரளியுங்கள்',
    subtitle: 'மேல் மாகாணத்தை டெங்குவிலிருந்து பாதுகாக்க உதவுங்கள்',
    backHome: '← முகப்பு', viewMap: '🗺️ வரைபடம் காண்க',
    step1Title: 'நீங்கள் என்ன கண்டீர்கள்?', step1Sub: 'நீங்கள் கண்ட டெங்கு இனப்பெருக்க தளத்தின் வகையை தேர்ந்தெடுக்கவும்.',
    step2Title: 'அது எங்கே உள்ளது?', step2Sub: 'மேல் மாகாணத்தில் இருப்பிடம் குறிப்பிடவும்.',
    step3Title: 'விவரங்களை சேர்க்கவும்', step3Sub: 'நீங்கள் சேர்க்கும் விவரங்கள் அதிகமாக இருந்தால், அதிகாரிகள் வேகமாக செயல்படலாம்.',
    step4Title: 'அறிக்கை சமர்ப்பிக்கப்பட்டது!', step4Sub: 'மேல் மாகாணத்தை பாதுகாக்க உதவியதற்கு நன்றி.',
    district: 'மாவட்டம் *', locationMethod: 'இருப்பிட முறை *',
    useGPS: '📡 GPS பயன்படுத்து', pickMap: '🗺️ வரைபடத்தில் தேர்ந்தெடு',
    getLocation: '📡 என் இருப்பிடம் பெறு', gpsSuccess: 'இருப்பிடம் கண்டறியப்பட்டது!',
    gpsError: 'GPS இல்லை அல்லது மேல் மாகாணத்திற்கு வெளியே',
    outsideWP: '⚠️ இருப்பிடம் மேல் மாகாணத்திற்கு வெளியே உள்ளது.',
    clickMap: '🖱️ மேல் மாகாணத்தில் கிளிக் செய்யுங்கள்',
    description: 'விவரம் *',
    descPlaceholder: 'நீங்கள் பார்ப்பதை விவரிக்கவும்',
    photos: 'புகைப்படங்கள் (5 வரை — பரிந்துரைக்கப்படுகிறது)',
    addPhoto: '📷 புகைப்படம் சேர்க்கவும்',
    photoSub: 'JPG, PNG அல்லது WebP · அதிகபட்சம் 5MB · 5 புகைப்படங்கள் வரை',
    optionalContact: 'விருப்பமான — தொடர்பு விவரங்கள்',
    yourName: 'உங்கள் பெயர்', namePlaceholder: 'அநாமதேயம்',
    contact: 'தொலைபேசி / மின்னஞ்சல்', contactPlaceholder: 'விருப்பமான',
    privacyNote: '🔒 உங்கள் விவரங்கள் பொதுவில் பகிரப்படுவதில்லை.',
    back: '← பின்னால்', next: 'அடுத்து →',
    submit: '📍 அறிக்கை சமர்ப்பி', submitting: '⏳ சமர்ப்பிக்கிறது...',
    reportId: 'அறிக்கை ID', status: 'நிலை', underReview: 'மதிப்பாய்வில்',
    type: 'வகை', nextStep: 'அடுத்த படி', notified: 'அதிகாரிகளுக்கு தெரிவிக்கப்பட்டது',
    seeMap: '🗺️ வரைபடத்தில் காண்க', submitAnother: '📍 மற்றொரு அறிக்கை சமர்ப்பி',
    refresh: '🔄 புதுப்பி', switchToMap: 'வரைபடத்திற்கு மாறு',
    steps: ['வகை', 'இருப்பிடம்', 'விவரங்கள்', 'முடிந்தது'],
    districts: ['கொழும்பு', 'கம்பஹா', 'களுத்துறை'],
    reportTypes: [
      { value: 'standing_water', label: 'தேங்கி நிற்கும் நீர்', icon: '💧', desc: 'கொள்கலன்கள், குழிகள் அல்லது குட்டைகளில் தேங்கிய நீர்' },
      { value: 'blocked_drain', label: 'அடைபட்ட வடிகால்', icon: '🚧', desc: 'நீர் தேங்கிய அடைபட்ட வடிகால்கள்' },
      { value: 'garbage_dump', label: 'குப்பை கிடங்கு', icon: '🗑️', desc: 'மழை நீர் தேங்கும் சேகரிக்கப்படாத கழிவு' },
      { value: 'construction_site', label: 'கட்டுமான தளம்', icon: '🏗️', desc: 'நீர் பிடிக்கும் கொள்கலன்களுடன் கட்டிட தளங்கள்' },
      { value: 'abandoned_building', label: 'கைவிடப்பட்ட கட்டிடம்', icon: '🏚️', desc: 'நீர் தேக்கத்துடன் பயன்படுத்தப்படாத கட்டமைப்புகள்' },
      { value: 'other', label: 'மற்றவை', icon: '📌', desc: 'வேறு எந்த டெங்கு இனப்பெருக்க தளமும்' },
    ],
  },
};

interface PhotoItem {
  file: File;
  preview: string;
  id: string;
}

type Step = 1 | 2 | 3 | 4;

export default function ReportPage() {
  const { lang } = useLang();
  const tr = reportTranslations[lang];

  const [step, setStep] = useState<Step>(1);
  const [formData, setFormData] = useState({
    report_type: '', description: '', district: '',
    latitude: '', longitude: '', reporter_name: '', reporter_contact: '',
  });
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [locationMethod, setLocationMethod] = useState<'gps' | 'manual'>('gps');
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [outsideWP, setOutsideWP] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [reportId, setReportId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markerRef = useRef<any>(null);

  // Mini map for manual location
  useEffect(() => {
    if (step !== 2 || locationMethod !== 'manual' || !mapRef.current || mapInstance.current) return;
    import('leaflet').then((L) => {
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      });
      const map = L.map(mapRef.current!, {
        center: [6.85, 80.05], zoom: 10,
        maxBounds: [[WP_BOUNDS.minLat - 0.05, WP_BOUNDS.minLng - 0.05], [WP_BOUNDS.maxLat + 0.05, WP_BOUNDS.maxLng + 0.05]],
        maxBoundsViscosity: 1.0, minZoom: 9,
      });
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO'
      }).addTo(map);
      L.rectangle([[WP_BOUNDS.minLat, WP_BOUNDS.minLng], [WP_BOUNDS.maxLat, WP_BOUNDS.maxLng]], {
        color: '#dc2626', weight: 2, fill: false, dashArray: '6 4', opacity: 0.6
      }).addTo(map);
      map.on('click', (e: any) => {
        const { lat, lng } = e.latlng;
        if (!isInWesternProvince(lat, lng)) { setOutsideWP(true); return; }
        setOutsideWP(false);
        setFormData(prev => ({ ...prev, latitude: lat.toFixed(6), longitude: lng.toFixed(6) }));
        if (markerRef.current) map.removeLayer(markerRef.current);
        const redIcon = L.divIcon({
          html: `<div style="width:24px;height:24px;background:#dc2626;border:3px solid white;border-radius:50%;box-shadow:0 0 10px rgba(220,38,38,0.6);"></div>`,
          iconSize: [24, 24], iconAnchor: [12, 12],
        });
        markerRef.current = L.marker([lat, lng], { icon: redIcon }).addTo(map);
        markerRef.current.bindPopup(`<b>📍 Selected</b><br/>${lat.toFixed(5)}, ${lng.toFixed(5)}`).openPopup();
      });
      mapInstance.current = { map, L };
    });
    return () => {
      if (mapInstance.current?.map) { mapInstance.current.map.remove(); mapInstance.current = null; markerRef.current = null; }
    };
  }, [step, locationMethod]);

const getGPS = () => {
  // Clear any previous location data first
  setFormData(prev => ({ ...prev, latitude: '', longitude: '' }));
  setOutsideWP(false);
  setGpsStatus('loading');

  if (!navigator.geolocation) {
    setGpsStatus('error');
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = Number(pos.coords.latitude.toFixed(6));
      const lng = Number(pos.coords.longitude.toFixed(6));

      console.log(`GPS received: ${lat}, ${lng}`);
      console.log(`WP bounds: lat ${WP_BOUNDS.minLat}–${WP_BOUNDS.maxLat}, lng ${WP_BOUNDS.minLng}–${WP_BOUNDS.maxLng}`);

      // Strict Western Province boundary check
      const latOk = lat >= WP_BOUNDS.minLat && lat <= WP_BOUNDS.maxLat;
      const lngOk = lng >= WP_BOUNDS.minLng && lng <= WP_BOUNDS.maxLng;

      if (!latOk || !lngOk) {
        console.log(`BLOCKED: ${lat},${lng} is outside Western Province`);
        setGpsStatus('error');
        setOutsideWP(true);
        // Explicitly do NOT save coordinates
        setFormData(prev => ({ ...prev, latitude: '', longitude: '', district: '' }));
        return;
      }

      // Auto-detect district from latitude
      let autoDistrict = '';
      if (lat >= 6.32 && lat < 6.70) autoDistrict = 'Kalutara';
      else if (lat >= 6.70 && lat < 7.05) autoDistrict = 'Colombo';
      else if (lat >= 7.05 && lat <= 7.33) autoDistrict = 'Gampaha';

      console.log(`ACCEPTED: ${lat},${lng} → ${autoDistrict}`);

      setFormData(prev => ({
        ...prev,
        latitude: lat.toString(),
        longitude: lng.toString(),
        district: autoDistrict || prev.district,
      }));
      setGpsStatus('success');
      setOutsideWP(false);
    },
    (err) => {
      console.error('GPS error code:', err.code, err.message);
      setGpsStatus('error');
      setFormData(prev => ({ ...prev, latitude: '', longitude: '' }));
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0, // Always get fresh location, no cached result
    }
  );
};
  // Multiple photo handling
  const handleAddPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remaining = 5 - photos.length;
    const toAdd = files.slice(0, remaining);
    toAdd.forEach((file) => {
      if (file.size > 5 * 1024 * 1024) return;
      const reader = new FileReader();
      reader.onload = () => {
        setPhotos(prev => [...prev, {
          file,
          preview: reader.result as string,
          id: `${Date.now()}-${Math.random()}`,
        }]);
      };
      reader.readAsDataURL(file);
    });
    // Reset input so same file can be re-added after removal
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removePhoto = (id: string) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
  };

const validateStep = (s: Step) => {
  const errs: Record<string, string> = {};
  if (s === 1 && !formData.report_type) {
    errs.report_type = 'Please select a report type';
  }
  if (s === 2) {
    if (!formData.latitude || !formData.longitude) {
      errs.location = 'Please provide a location within Western Province';
    } else {
      // Double-check coordinates are within WP before allowing next step
      const lat = parseFloat(formData.latitude);
      const lng = parseFloat(formData.longitude);
      if (!isInWesternProvince(lat, lng)) {
        errs.location = 'Location must be within Western Province (Colombo, Gampaha or Kalutara)';
        // Clear the invalid coordinates
        setFormData(prev => ({ ...prev, latitude: '', longitude: '' }));
        setGpsStatus('idle');
      }
    }
    if (!formData.district) {
      errs.district = 'Please select a district';
    }
  }
  if (s === 3 && !formData.description) {
    errs.description = 'Please add a description';
  }
  setErrors(errs);
  return Object.keys(errs).length === 0;
};

  const nextStep = () => { if (validateStep(step)) setStep(p => (p + 1) as Step); };
  const prevStep = () => setStep(p => (p - 1) as Step);

  const handleSubmit = async () => {
    if (!validateStep(3)) return;
    setSubmitting(true);
    setErrors({});
    try {
      const fd = new FormData();
      fd.append('report_type', formData.report_type);
      fd.append('description', formData.description);
      fd.append('district', formData.district);
      fd.append('latitude', formData.latitude);
      fd.append('longitude', formData.longitude);
      fd.append('reporter_name', formData.reporter_name);
      fd.append('reporter_contact', formData.reporter_contact);
      // Append all photos
      photos.forEach((p, i) => fd.append(`image_${i}`, p.file));
      fd.append('photo_count', photos.length.toString());

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/api/reports`, {
        method: 'POST',
        body: fd,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Server error ${res.status}`);
      }

      const data = await res.json();
      setReportId(data.report_id?.toString() || 'N/A');
      setSubmitted(true);
      setStep(4);
    } catch (err: any) {
      if (err.message?.includes('fetch') || err.message?.includes('Failed to fetch') || err.name === 'TypeError') {
        setErrors({ submit: 'Cannot connect to server. Make sure your backend is running on port 5000.' });
      } else {
        setErrors({ submit: err.message || 'Submission failed. Please try again.' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep(1); setSubmitted(false);
    setFormData({ report_type: '', description: '', district: '', latitude: '', longitude: '', reporter_name: '', reporter_contact: '' });
    setPhotos([]); setGpsStatus('idle'); setOutsideWP(false); setErrors({});
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', background: 'rgba(0,0,0,0.4)',
    border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px',
    padding: '0.75rem 1rem', color: 'white', fontSize: '0.9rem',
    outline: 'none', boxSizing: 'border-box', backdropFilter: 'blur(10px)',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)',
    fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase',
    marginBottom: '0.5rem', display: 'block',
  };

  const cardStyle: React.CSSProperties = {
    background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.12)', borderRadius: '16px', padding: '1.5rem',
  };

  return (
    <main style={{ minHeight: '100vh', color: 'white', fontFamily: "'Segoe UI', sans-serif", position: 'relative', overflowX: 'hidden' }}>

      {/* Background */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0,
        backgroundImage: `linear-gradient(135deg, rgba(12,10,10,0.82) 0%, rgba(30,8,8,0.78) 50%, rgba(12,10,10,0.88) 100%), url('/report-bg.png')`,
        backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed',
      }} />
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0,
        backgroundImage: `linear-gradient(rgba(220,38,38,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(220,38,38,0.04) 1px, transparent 1px)`,
        backgroundSize: '50px 50px',
      }} />

      {/* Header */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
        background: 'rgba(12,10,10,0.92)', backdropFilter: 'blur(24px)',
        borderBottom: '1px solid rgba(220,38,38,0.2)',
        padding: '0.85rem 2rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <a href="/" style={{ color: 'rgba(255,255,255,0.55)', textDecoration: 'none', fontSize: '0.82rem', border: '1px solid rgba(255,255,255,0.12)', padding: '5px 12px', borderRadius: '8px' }}>{tr.backHome}</a>
          <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.08)' }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>📍 {tr.title}</div>
            <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)' }}>{tr.subtitle}</div>
          </div>
        </div>
        <a href="/map" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.65)', padding: '6px 14px', borderRadius: '8px', textDecoration: 'none', fontSize: '0.8rem' }}>{tr.viewMap}</a>
      </header>

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 680, margin: '0 auto', padding: '6rem 1.5rem 4rem' }}>

        {/* Progress */}
        {!submitted && (
          <div style={{ marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              {tr.steps.map((label, idx) => {
                const n = idx + 1;
                return (
                  <div key={n} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px', flex: 1 }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: '50%',
                      background: step >= n ? 'linear-gradient(135deg, #dc2626, #991b1b)' : 'rgba(255,255,255,0.07)',
                      border: `2px solid ${step >= n ? '#ef4444' : 'rgba(255,255,255,0.12)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.82rem', fontWeight: 700,
                      color: step >= n ? 'white' : 'rgba(255,255,255,0.3)',
                      boxShadow: step >= n ? '0 0 14px rgba(220,38,38,0.45)' : 'none',
                      transition: 'all 0.35s',
                    }}>{step > n ? '✓' : n}</div>
                    <span style={{ fontSize: '0.62rem', color: step >= n ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.25)' }}>{label}</span>
                  </div>
                );
              })}
            </div>
            <div style={{ height: 3, background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${((step - 1) / 3) * 100}%`, background: 'linear-gradient(90deg, #7f1d1d, #ef4444)', transition: 'width 0.45s ease', borderRadius: '2px' }} />
            </div>
          </div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <div style={cardStyle}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.4rem' }}>{tr.step1Title}</h2>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>{tr.step1Sub}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              {tr.reportTypes.map((rt) => (
                <div key={rt.value} onClick={() => { setFormData(p => ({ ...p, report_type: rt.value })); setErrors({}); }}
                  style={{
                    padding: '1rem', borderRadius: '12px', cursor: 'pointer',
                    background: formData.report_type === rt.value ? 'rgba(220,38,38,0.15)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${formData.report_type === rt.value ? '#dc2626' : 'rgba(255,255,255,0.1)'}`,
                    boxShadow: formData.report_type === rt.value ? '0 0 18px rgba(220,38,38,0.25)' : 'none',
                    transition: 'all 0.2s',
                  }}>
                  <div style={{ fontSize: '1.6rem', marginBottom: '0.4rem' }}>{rt.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', color: formData.report_type === rt.value ? '#fca5a5' : 'white', marginBottom: '3px' }}>{rt.label}</div>
                  <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.35)', lineHeight: 1.4 }}>{rt.desc}</div>
                </div>
              ))}
            </div>
            {errors.report_type && <p style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.75rem' }}>⚠ {errors.report_type}</p>}
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div style={cardStyle}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.4rem' }}>{tr.step2Title}</h2>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>{tr.step2Sub}</p>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={labelStyle}>{tr.district}</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {tr.districts.map((d) => (
                  <button key={d} onClick={() => setFormData(p => ({ ...p, district: d }))} style={{
                    flex: 1, padding: '0.6rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600,
                    background: formData.district === d ? 'rgba(220,38,38,0.18)' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${formData.district === d ? '#dc2626' : 'rgba(255,255,255,0.12)'}`,
                    color: formData.district === d ? '#fca5a5' : 'rgba(255,255,255,0.6)', transition: 'all 0.2s',
                  }}>{d}</button>
                ))}
              </div>
              {errors.district && <p style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: '4px' }}>⚠ {errors.district}</p>}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>{tr.locationMethod}</label>
              <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: '10px', padding: '3px', gap: '3px' }}>
                {[{ key: 'gps', label: tr.useGPS }, { key: 'manual', label: tr.pickMap }].map((m) => (
                  <button key={m.key} onClick={() => { setLocationMethod(m.key as any); setOutsideWP(false); }} style={{
                    flex: 1, padding: '0.6rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600,
                    background: locationMethod === m.key ? 'rgba(220,38,38,0.2)' : 'transparent',
                    border: `1px solid ${locationMethod === m.key ? '#dc2626' : 'transparent'}`,
                    color: locationMethod === m.key ? '#fca5a5' : 'rgba(255,255,255,0.5)', transition: 'all 0.2s',
                  }}>{m.label}</button>
                ))}
              </div>
            </div>

            {locationMethod === 'gps' && (
              <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '1.5rem', textAlign: 'center' }}>
                {gpsStatus === 'idle' && (
                  <>
                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📡</div>
                    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', marginBottom: '1rem' }}>Get your GPS location — must be within Western Province</p>
                    <button onClick={getGPS} style={{ background: 'linear-gradient(135deg, #dc2626, #991b1b)', border: 'none', color: 'white', padding: '0.75rem 2rem', borderRadius: '10px', cursor: 'pointer', fontWeight: 700, boxShadow: '0 0 20px rgba(220,38,38,0.4)' }}>{tr.getLocation}</button>
                  </>
                )}
                {gpsStatus === 'loading' && <div style={{ color: 'rgba(255,255,255,0.5)' }}>⏳ Getting your location...</div>}
                {gpsStatus === 'success' && !outsideWP && formData.latitude && (
  <div>
    <div style={{ color: '#22c55e', fontSize: '1.5rem', marginBottom: '0.5rem' }}>✅</div>
    <div style={{ color: '#22c55e', fontWeight: 700, marginBottom: '4px' }}>{tr.gpsSuccess}</div>
    <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.8rem', marginBottom: '6px' }}>
      {parseFloat(formData.latitude).toFixed(5)}°N, {parseFloat(formData.longitude).toFixed(5)}°E
    </div>
    {formData.district && (
      <div style={{
        display: 'inline-block',
        background: 'rgba(34,197,94,0.12)',
        border: '1px solid rgba(34,197,94,0.3)',
        borderRadius: '8px', padding: '3px 10px',
        fontSize: '0.75rem', color: '#22c55e', fontWeight: 600
      }}>
        📍 Auto-detected: {formData.district} District
      </div>
    )}
    <div style={{ marginTop: '0.75rem' }}>
      <button onClick={getGPS} style={{
        background: 'transparent', border: '1px solid rgba(255,255,255,0.15)',
        color: 'rgba(255,255,255,0.5)', padding: '4px 12px',
        borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem'
      }}>{tr.refresh}</button>
    </div>
  </div>
)}
                {(gpsStatus === 'error' || outsideWP) && (
                  <div>
                    <div style={{ color: '#ef4444', fontWeight: 700, marginBottom: '0.5rem' }}>❌ {tr.gpsError}</div>
                    {outsideWP && <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', marginBottom: '0.75rem' }}>{tr.outsideWP}</p>}
                    <button onClick={() => setLocationMethod('manual')} style={{ background: 'rgba(220,38,38,0.15)', border: '1px solid rgba(220,38,38,0.3)', color: '#fca5a5', padding: '6px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem' }}>{tr.switchToMap}</button>
                  </div>
                )}
              </div>
            )}

            {locationMethod === 'manual' && (
              <div>
                <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>{tr.clickMap}</p>
                {outsideWP && (
                  <div style={{ background: 'rgba(220,38,38,0.12)', border: '1px solid rgba(220,38,38,0.3)', borderRadius: '8px', padding: '0.6rem 0.9rem', marginBottom: '0.5rem', fontSize: '0.78rem', color: '#fca5a5' }}>{tr.outsideWP}</div>
                )}
                <div ref={mapRef} style={{ height: 320, borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.12)' }} />
                {formData.latitude && !outsideWP && (
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#22c55e' }}>✅ {parseFloat(formData.latitude).toFixed(5)}°N, {parseFloat(formData.longitude).toFixed(5)}°E</div>
                )}
              </div>
            )}
            {errors.location && <p style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.75rem' }}>⚠ {errors.location}</p>}
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div style={cardStyle}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.4rem' }}>{tr.step3Title}</h2>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>{tr.step3Sub}</p>

            {/* Description */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={labelStyle}>{tr.description}</label>
              <textarea value={formData.description} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
                placeholder={tr.descPlaceholder} rows={4}
                style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }} />
              {errors.description && <p style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: '4px' }}>⚠ {errors.description}</p>}
            </div>

            {/* MULTI-PHOTO UPLOAD */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>{tr.photos}</label>
                <span style={{ fontSize: '0.7rem', color: photos.length >= 5 ? '#ef4444' : 'rgba(255,255,255,0.35)' }}>
                  {photos.length}/5
                </span>
              </div>

              {/* Photo grid */}
              {photos.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  {photos.map((photo) => (
                    <div key={photo.id} style={{ position: 'relative', borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(220,38,38,0.3)', aspectRatio: '1' }}>
                      <img src={photo.preview} alt="Upload preview" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      {/* Remove button */}
                      <button
                        onClick={() => removePhoto(photo.id)}
                        style={{
                          position: 'absolute', top: 6, right: 6,
                          width: 26, height: 26, borderRadius: '50%',
                          background: 'rgba(220,38,38,0.9)', border: '1.5px solid white',
                          color: 'white', cursor: 'pointer', fontSize: '14px',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 700, lineHeight: 1, transition: 'all 0.2s',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(220,38,38,1)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(220,38,38,0.9)')}
                        title="Remove photo"
                      >×</button>
                      {/* Photo number badge */}
                      <div style={{
                        position: 'absolute', bottom: 6, left: 6,
                        background: 'rgba(0,0,0,0.7)', borderRadius: '4px',
                        padding: '2px 6px', fontSize: '0.6rem', color: 'rgba(255,255,255,0.8)',
                      }}>
                        {photos.indexOf(photo) + 1}/{photos.length}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add photo button */}
              {photos.length < 5 && (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    border: '2px dashed rgba(255,255,255,0.15)', borderRadius: '12px',
                    padding: photos.length === 0 ? '2rem' : '1rem',
                    textAlign: 'center', cursor: 'pointer',
                    background: 'rgba(0,0,0,0.25)', backdropFilter: 'blur(10px)', transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(220,38,38,0.5)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)')}
                >
                  {photos.length === 0 ? (
                    <>
                      <div style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>📷</div>
                      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', margin: 0 }}>{tr.addPhoto}</p>
                      <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.72rem', marginTop: '4px' }}>{tr.photoSub}</p>
                    </>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>
                      <span>📷</span>
                      <span>{tr.addPhoto} ({5 - photos.length} more)</span>
                    </div>
                  )}
                </div>
              )}

              {photos.length >= 5 && (
                <div style={{ padding: '0.6rem 1rem', background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.25)', borderRadius: '8px', fontSize: '0.78rem', color: '#fca5a5' }}>
                  Maximum 5 photos reached. Remove a photo to add a different one.
                </div>
              )}

              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleAddPhotos} style={{ display: 'none' }} />
            </div>

            {/* Optional contact */}
            <div style={{ padding: '1rem', background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px' }}>
              <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.35)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>{tr.optionalContact}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={labelStyle}>{tr.yourName}</label>
                  <input type="text" placeholder={tr.namePlaceholder} value={formData.reporter_name} onChange={e => setFormData(p => ({ ...p, reporter_name: e.target.value }))} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>{tr.contact}</label>
                  <input type="text" placeholder={tr.contactPlaceholder} value={formData.reporter_contact} onChange={e => setFormData(p => ({ ...p, reporter_contact: e.target.value }))} style={inputStyle} />
                </div>
              </div>
              <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.68rem', marginTop: '0.5rem' }}>{tr.privacyNote}</p>
            </div>

            {/* Server error */}
            {errors.submit && (
              <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)', borderRadius: '10px', color: '#fca5a5', fontSize: '0.82rem' }}>
                ⚠️ {errors.submit}
                <div style={{ marginTop: '0.4rem', fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)' }}>
                  Make sure your backend is running: <code style={{ background: 'rgba(255,255,255,0.1)', padding: '1px 6px', borderRadius: '4px' }}>cd backend && node server.js</code>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 4 — Success */}
        {step === 4 && submitted && (
          <div style={{ ...cardStyle, textAlign: 'center', padding: '3rem 2rem' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', margin: '0 auto 1.5rem', background: 'rgba(34,197,94,0.15)', border: '2px solid #22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', boxShadow: '0 0 30px rgba(34,197,94,0.3)' }}>✅</div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.5rem', color: '#22c55e' }}>{tr.step4Title}</h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.95rem', marginBottom: '1rem' }}>{tr.step4Sub}</p>
            <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '0.5rem 1.2rem', marginBottom: '2rem' }}>
              <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)' }}>{tr.reportId}: </span>
              <span style={{ fontWeight: 700, color: '#fca5a5' }}>#{reportId}</span>
            </div>
            {photos.length > 0 && (
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                {photos.slice(0, 3).map((p) => (
                  <img key={p.id} src={p.preview} alt="" style={{ width: 60, height: 60, borderRadius: '8px', objectFit: 'cover', border: '1px solid rgba(34,197,94,0.3)' }} />
                ))}
                {photos.length > 3 && <div style={{ width: 60, height: 60, borderRadius: '8px', background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>+{photos.length - 3}</div>}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', maxWidth: 380, margin: '0 auto 2rem' }}>
              {[
                { icon: '⏳', label: tr.status, value: tr.underReview },
                { icon: '📋', label: tr.type, value: tr.reportTypes.find(r => r.value === formData.report_type)?.label || '' },
                { icon: '📍', label: 'District', value: formData.district },
                { icon: '🔔', label: tr.nextStep, value: tr.notified },
              ].map((s, i) => (
                <div key={i} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '0.75rem' }}>
                  <div style={{ fontSize: '1.1rem', marginBottom: '4px' }}>{s.icon}</div>
                  <div style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</div>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{s.value}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href="/map" style={{ background: 'linear-gradient(135deg, #dc2626, #991b1b)', color: 'white', padding: '0.8rem 1.8rem', borderRadius: '10px', textDecoration: 'none', fontWeight: 700, boxShadow: '0 0 20px rgba(220,38,38,0.4)' }}>{tr.seeMap}</a>
              <button onClick={resetForm} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)', padding: '0.8rem 1.8rem', borderRadius: '10px', cursor: 'pointer', fontWeight: 600 }}>{tr.submitAnother}</button>
            </div>
          </div>
        )}

        {/* Nav buttons */}
        {!submitted && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <button onClick={prevStep} disabled={step === 1} style={{
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              color: step === 1 ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.7)',
              padding: '0.75rem 1.5rem', borderRadius: '10px',
              cursor: step === 1 ? 'not-allowed' : 'pointer', fontWeight: 600, fontSize: '0.9rem',
            }}>{tr.back}</button>
            {step < 3 ? (
              <button onClick={nextStep} style={{ background: 'linear-gradient(135deg, #dc2626, #991b1b)', border: 'none', color: 'white', padding: '0.75rem 2rem', borderRadius: '10px', cursor: 'pointer', fontWeight: 700, boxShadow: '0 0 20px rgba(220,38,38,0.35)' }}>{tr.next}</button>
            ) : (
              <button onClick={handleSubmit} disabled={submitting} style={{
                background: submitting ? 'rgba(220,38,38,0.4)' : 'linear-gradient(135deg, #dc2626, #991b1b)',
                border: 'none', color: 'white', padding: '0.75rem 2rem', borderRadius: '10px',
                cursor: submitting ? 'not-allowed' : 'pointer', fontWeight: 700,
                boxShadow: submitting ? 'none' : '0 0 20px rgba(220,38,38,0.35)',
              }}>{submitting ? tr.submitting : tr.submit}</button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}