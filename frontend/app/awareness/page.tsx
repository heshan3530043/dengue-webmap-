'use client';
import { useState } from 'react';
import { useLang } from '../context/LanguageContext';

const awarenessContent = {
  EN: {
    title: 'Dengue Awareness', sub: 'Know the signs. Stop the spread. Protect your community.',
    backHome: '← Home', reportBtn: '📍 Report a Site',
    symptoms: {
      tag: 'Know the Signs', title: 'Dengue Symptoms & Warning Signs',
      sub: 'Dengue symptoms appear 4–10 days after an infected mosquito bite. Act fast if you notice these.',
      mild: 'Typical Symptoms (Days 1–3)',
      mildList: [
        { icon: '🌡️', title: 'Sudden High Fever', desc: '38–40°C, appearing suddenly. Often the first sign.' },
        { icon: '🤕', title: 'Severe Headache', desc: 'Intense pain, especially behind the eyes when moving them.' },
        { icon: '💪', title: 'Body & Joint Pain', desc: 'Severe muscle and joint aches — dengue is called "breakbone fever".' },
        { icon: '🤢', title: 'Nausea & Vomiting', desc: 'Loss of appetite, nausea, and vomiting are common.' },
        { icon: '🔴', title: 'Skin Rash', desc: 'Red rash appearing 2–5 days after fever begins.' },
        { icon: '😴', title: 'Fatigue', desc: 'Extreme tiredness that can last weeks after recovery.' },
      ],
      warning: '⚠️ Warning Signs — Go to Hospital Immediately',
      warningList: [
        'Severe abdominal pain or tenderness',
        'Persistent vomiting (3+ times in 24 hours)',
        'Bleeding from nose, gums or in vomit/stool',
        'Rapid breathing or difficulty breathing',
        'Fatigue, restlessness or irritability',
        'Blood in urine or black tarry stools',
        'Cold or clammy skin, pale appearance',
        'No urination for 6+ hours',
      ],
      warningNote: 'These symptoms indicate severe dengue which can be fatal without immediate medical treatment.',
    },
    prevention: {
      tag: 'Prevention', title: 'How to Stop Dengue Breeding',
      sub: 'Aedes aegypti mosquitoes breed in clean, stagnant water. Eliminating breeding sites is the single most effective prevention.',
      tips: [
        { icon: '🛢️', title: 'Cover water containers', desc: 'Tightly cover all water storage containers — tanks, barrels, drums, buckets. Mosquitoes only need 5ml of water to breed.' },
        { icon: '🔄', title: 'Change water weekly', desc: 'Change water in flower vases, bird baths, pet water bowls, and refrigerator trays at least once a week.' },
        { icon: '🔧', title: 'Fix drains and gutters', desc: 'Clear blocked drains and gutters. Standing water in drains is a major breeding hotspot in Colombo and Gampaha.' },
        { icon: '🏚️', title: 'Check unused items', desc: 'Discard or turn upside down tyres, pots, containers, and any item that can hold rainwater.' },
        { icon: '🌿', title: 'Clear overgrown areas', desc: 'Cut grass and remove overgrown vegetation. Aedes mosquitoes rest in cool, shaded, humid areas.' },
        { icon: '🏗️', title: 'Construction sites', desc: 'Cover all containers at construction sites. Report uncovered water storage to your local public health inspector.' },
      ],
      mosquitoFacts: 'Aedes aegypti Facts',
      facts: [
        { fact: 'Biting hours', detail: 'Bites mostly during daytime — peak hours are 2 hours after sunrise and before sunset.' },
        { fact: 'Breeding water', detail: 'Prefers clean, still water. Even a teaspoon is enough for eggs.' },
        { fact: 'Flight range', detail: 'Typically flies within 100–400 metres of its breeding site.' },
        { fact: 'Lifespan', detail: 'Adults live 2–4 weeks. Eggs can survive months in dried state.' },
        { fact: 'Identification', detail: 'Black and white striped legs and body. Smaller than common house mosquitoes.' },
      ],
    },
    treatment: {
      tag: 'Treatment', title: 'What to Do If You Get Dengue',
      sub: 'There is no specific medication for dengue. Treatment focuses on managing symptoms and preventing complications.',
      dos: "DO's",
      doList: [
        { icon: '💧', title: 'Stay hydrated', desc: 'Drink plenty of fluids — water, coconut water, ORS (oral rehydration solution), and fresh juices. Dehydration is a major risk.' },
        { icon: '🏥', title: 'Seek medical care immediately', desc: 'Go to a government hospital or MOH clinic as soon as symptoms appear. Early diagnosis is critical.' },
        { icon: '🛏️', title: 'Rest completely', desc: 'Get complete bed rest. Avoid physical activity which can worsen bleeding risk.' },
        { icon: '🌡️', title: 'Monitor your temperature', desc: 'Track your fever. If it suddenly drops after 3–4 days this can be a warning sign of severe dengue.' },
        { icon: '🩺', title: 'Follow doctor advice', desc: 'Only take medicines prescribed by your doctor. Get platelet count tested as recommended.' },
      ],
      donts: "DON'Ts",
      dontList: [
        { icon: '💊', title: 'Do NOT take aspirin or ibuprofen', desc: 'These increase bleeding risk. Take paracetamol only for fever and pain relief.' },
        { icon: '🏃', title: 'Do NOT self-medicate', desc: 'Antibiotics do not work against dengue virus. Do not take them without a doctor\'s prescription.' },
        { icon: '🍺', title: 'Avoid alcohol', desc: 'Alcohol causes dehydration and can worsen dengue complications.' },
        { icon: '✈️', title: 'Do NOT travel', desc: 'Avoid travel if you have dengue symptoms — it can spread infection and delays medical access.' },
      ],
      hospitalNote: 'Free dengue treatment is available at all government hospitals in Sri Lanka. Show your National Health Card.',
      hospitals: 'Nearest Hospitals in Western Province',
      hospitalList: [
        { name: 'National Hospital Colombo', dist: 'Colombo', tel: '011-2691111', emergency: true },
        { name: 'Lady Ridgeway Hospital', dist: 'Colombo', tel: '011-2635364', emergency: true },
        { name: 'Kalubowila Teaching Hospital', dist: 'Colombo', tel: '011-2535343', emergency: true },
        { name: 'Gampaha District General Hospital', dist: 'Gampaha', tel: '033-2222261', emergency: true },
        { name: 'Kalutara General Hospital', dist: 'Kalutara', tel: '034-2222261', emergency: true },
      ],
    },
    faq: 'Frequently Asked Questions',
    faqItems: [
      { q: 'Can I get dengue more than once?', a: 'Yes. There are 4 dengue serotypes. A second infection with a different type is often more severe. This is called secondary dengue infection.' },
      { q: 'How long does dengue last?', a: 'Most cases recover within 1–2 weeks. The critical phase is days 3–7 when fever may drop but complications can occur. Fatigue can last weeks.' },
      { q: 'Is dengue contagious between people?', a: 'No. Dengue spreads only through infected Aedes mosquito bites — not person-to-person contact, coughing, or touching.' },
      { q: 'What should I eat during dengue?', a: 'Focus on hydration. Papaya leaf juice is traditionally used in Sri Lanka but consult your doctor. Avoid spicy or oily foods.' },
      { q: 'Is there a dengue vaccine in Sri Lanka?', a: 'As of 2026, there is no government dengue vaccination program in Sri Lanka. Prevention through eliminating breeding sites remains the most effective strategy.' },
    ],
    hotline: '1600', hotlineLabel: 'National Dengue Hotline (24hr)', hotlineSub: 'Ministry of Health Sri Lanka',
  },
  සි: {
    title: 'ඩෙංගු දැනුවත් කිරීම', sub: 'රෝග ලක්ෂණ දැනගන්න. ව්‍යාප්තිය නතර කරන්න. ඔබේ ප්‍රජාව ආරක්ෂා කරන්න.',
    backHome: '← මුල් පිටුව', reportBtn: '📍 ස්ථානයක් වාර්තා කරන්න',
    symptoms: {
      tag: 'රෝග ලක්ෂණ', title: 'ඩෙංගු රෝග ලක්ෂණ සහ අනතුරු ඇඟවීම්',
      sub: 'ආසාදිත මදුරු දෂ්ටයෙන් දින 4-10 ක් ඇතුළත රෝග ලක්ෂණ දිස් වේ.',
      mild: 'සාමාන්‍ය රෝග ලක්ෂණ (දින 1-3)',
      mildList: [
        { icon: '🌡️', title: 'හදිසි ඉහළ උෂ්ණත්වය', desc: '38–40°C, හදිසියේ දිස් වේ.' },
        { icon: '🤕', title: 'දරුණු හිසරදය', desc: 'ඇස් ගිය විට දරුණු වේදනාව.' },
        { icon: '💪', title: 'ශරීර සහ සන්ධි වේදනාව', desc: 'දරුණු මාංශ පේශී සහ සන්ධි වේදනාව.' },
        { icon: '🤢', title: 'ඔක්කාරය සහ වමනය', desc: 'රුචිය නැතිවීම, ඔක්කාරය.' },
        { icon: '🔴', title: 'සම මතු රෑනය', desc: 'උණ ආරම්භ වී දින 2-5 ක් ඇතුළත රෑනය.' },
        { icon: '😴', title: 'දුර්වලතාවය', desc: 'සුවය ලැබීමෙන් සති ගණනක් රැඳෙන දරුණු දුර්වලතාවය.' },
      ],
      warning: '⚠️ අනතුරු ඇඟවීමේ ලකුණු — වහාම රෝහලට යන්න',
      warningList: [
        'දරුණු උදර වේදනාව', 'අඛණ්ඩ වමනය', 'නාසයෙන් හෝ විකාරයෙන් රුධිරය',
        'ශ්වාස ගැනීමේ අපහසුව', 'නොසන්සුන් හැඟීම', 'මුත්‍රයේ රුධිරය',
        'සීතල සෙමෙන් සම', 'පැය 6ක් මුත්‍ර නොකිරීම',
      ],
      warningNote: 'මෙම රෝග ලක්ෂණ දරුණු ඩෙංගු රෝගය දක්වයි.',
    },
    prevention: {
      tag: 'වැළැක්වීම', title: 'ඩෙංගු බෝවීම නතර කරන ආකාරය',
      sub: 'Aedes aegypti මදුරුවන් පිරිසිදු, සිරවූ ජලයේ බෝ වේ.',
      tips: [
        { icon: '🛢️', title: 'ජල බහාලුම් ආවරණය කරන්න', desc: 'ටැංකි, බොක්ක, බකට් ආදිය ම්ල ලෙස ආවරණය කරන්න.' },
        { icon: '🔄', title: 'සතිපතා ජලය මාරු කරන්න', desc: 'මල් කලශ, කෝ ගහ ජලය සතිපතා මාරු කරන්න.' },
        { icon: '🔧', title: 'ජලනාලිකා හදන්න', desc: 'අවහිර ජලනාලිකා හා ගිලනාල පිරිසිදු කරන්න.' },
        { icon: '🏚️', title: 'නොයොදා ඇති භාජන පරීක්ෂා කරන්න', desc: 'රබර් රෝද, මැටි බඳුන් ආදිය ඉවත ලන්න.' },
        { icon: '🌿', title: 'තෙත් ස්ථාන පිරිසිදු කරන්න', desc: 'දිලිෙජ ගිය ශාකස්ථ ඉවත් කරන්න.' },
        { icon: '🏗️', title: 'ඉදිකිරීම් ස්ථාන', desc: 'ඉදිකිරීම් ස්ථානවල ජල බහාලුම් ආවරණය කරන්න.' },
      ],
      mosquitoFacts: 'Aedes aegypti ගැන කරුණු',
      facts: [
        { fact: 'දෂ්ට කිරීමේ වේලාව', detail: 'දිවා කාලයේ, ශීතල් වූ ඇති විශේෂයෙන් සිල්ලර.' },
        { fact: 'බෝ වීමේ ජලය', detail: 'පිරිසිදු, සිරවූ ජලය. තේ හැන්දක් ප්‍රමාණවත්.' },
        { fact: 'ගමන් පරාසය', detail: 'සාමාන්‍යයෙන් මීටර් 100-400 තුළ.' },
        { fact: 'ජීවිත කාලය', detail: 'වැඩිහිටියන් සති 2-4 ජීවත් වේ.' },
        { fact: 'හඳුනාගැනීම', detail: 'කළු-සුදු 줄무늬 කකුල් සහ ශරීරය.' },
      ],
    },
    treatment: {
      tag: 'ප්‍රතිකාර', title: 'ඩෙංගු හැදුණොත් කළ යුත්තේ කුමක්ද',
      sub: 'ඩෙංගු රෝගයට විශේෂ ඖෂධ නොමැත. රෝග ලක්ෂණ කළමනාකරණය ප්‍රතිකාරයේ අරමුණ.',
      dos: 'කළ යුතු දේ',
      doList: [
        { icon: '💧', title: 'ජලය බොන්න', desc: 'ජලය, පොල් ජලය, ORS දිනපතා ප්‍රමාණවත් ලෙස.' },
        { icon: '🏥', title: 'වහාම රෝහලට යන්න', desc: 'රෝග ලක්ෂණ දිස් වූ වහාම රෝහලට යන්න.' },
        { icon: '🛏️', title: 'සම්පූර්ණ විවේකය', desc: 'නිදා ගන්න. ශාරීරික ක්‍රියාකාරකම් වළකින්න.' },
        { icon: '🌡️', title: 'උෂ්ණත්වය නිරීක්ෂණය', desc: 'දිනකට කිහිප වතාවක් උෂ්ණත්වය මනින්න.' },
        { icon: '🩺', title: 'වෛද්‍ය උපදෙස් අනුගමනය', desc: 'නිර්දේශිත ලෙස රුධිර පරීක්ෂාව කරන්න.' },
      ],
      donts: 'නොකළ යුතු දේ',
      dontList: [
        { icon: '💊', title: 'ඇස්ප්‍රින් හෝ ibuprofen නොගන්න', desc: 'රුධිර ගලාහැරීමේ අවදානම වැඩි කරයි.' },
        { icon: '🏃', title: 'ස්වයං ඖෂධ නොකරන්න', desc: 'ප්‍රතිජෛවීය ඩෙංගු රෝගය සඳහා ක්‍රියා නොකරයි.' },
        { icon: '🍺', title: 'මත්පැන් ගෙ ළගින් ඉන්න', desc: 'මත්පැන් ජලය නැති කරයි.' },
        { icon: '✈️', title: 'ගමන් නොකරන්න', desc: 'රෝග ලක්ෂණ ඇතිනම් ගමන් වළකින්න.' },
      ],
      hospitalNote: 'ශ්‍රී ලංකාවේ සියලු රජයේ රෝහල්වල නොමිලේ ඩෙංගු ප්‍රතිකාර ලබා ගත හැකිය.',
      hospitals: 'බස්නාහිර පළාතේ ආසන්නතම රෝහල්',
      hospitalList: [
        { name: 'ජාතික රෝහල කොළඹ', dist: 'කොළඹ', tel: '011-2691111', emergency: true },
        { name: 'ළේඩි රිජ්වේ රෝහල', dist: 'කොළඹ', tel: '011-2635364', emergency: true },
        { name: 'කළුබෝවිල ශික්ෂණ රෝහල', dist: 'කොළඹ', tel: '011-2535343', emergency: true },
        { name: 'ගම්පහ දිස්ත්‍රික් රෝහල', dist: 'ගම්පහ', tel: '033-2222261', emergency: true },
        { name: 'කළුතර රෝහල', dist: 'කළුතර', tel: '034-2222261', emergency: true },
      ],
    },
    faq: 'නිතර අසන ප්‍රශ්න',
    faqItems: [
      { q: 'ඩෙංගු රෝගය දෙවරක් හැදෙන්නට ද?', a: 'ඔව්. ඩෙංගු වර්ග 4ක් ඇත. දෙවන ආසාදනය බොහෝ විට දරුණු ය.' },
      { q: 'ඩෙංගු රෝගය කොපමණ කාලයක් පවතිනවාද?', a: 'බොහෝ රෝගීන් සති 1-2 ඇතුළත සුව වේ. දරුණු ඩෙංගු රෝගය ශ්‍රේණිගත කිරීම දින 3-7 ය.' },
      { q: 'ඩෙංගු රෝගය එකිනෙකාට බෝ වෙනවාද?', a: 'නැහැ. ඩෙංගු රෝගය ආසාදිත Aedes මදුරු දෂ්ටය හරහා පමණක් ව්‍යාප්ත වේ.' },
      { q: 'ඩෙංගු රෝගය ගත් විට කන්නේ කුමක්ද?', a: 'ජල ගැනීම ප්‍රමුඛ ය. ශ්‍රී ලංකාවේ ගස් ලබු දළු යුෂ ජනප්‍රිය ය.' },
      { q: 'ශ්‍රී ලංකාවේ ඩෙංගු එන්නතක් තිබේද?', a: '2026 වන විට ශ්‍රී ලංකාවේ රජයේ ඩෙංගු එන්නත් වැඩසටහනක් නොමැත.' },
    ],
    hotline: '1600', hotlineLabel: 'ජාතික ඩෙංගු ඇමතුම් මාර්ගය (24ආ)', hotlineSub: 'ශ්‍රී ලංකා සෞඛ්‍ය අමාත්‍යාංශය',
  },
  த: {
    title: 'டெங்கு விழிப்புணர்வு', sub: 'அறிகுறிகளை அறிந்து கொள்ளுங்கள். பரவலை நிறுத்துங்கள். உங்கள் சமூகத்தை பாதுகாக்கவும்.',
    backHome: '← முகப்பு', reportBtn: '📍 தளத்தை புகாரளி',
    symptoms: {
      tag: 'அறிகுறிகள்', title: 'டெங்கு அறிகுறிகள் மற்றும் எச்சரிக்கை அறிகுறிகள்',
      sub: 'கொசு கடித்த 4-10 நாட்களுக்கு பிறகு அறிகுறிகள் தோன்றும்.',
      mild: 'பொதுவான அறிகுறிகள் (நாள் 1-3)',
      mildList: [
        { icon: '🌡️', title: 'திடீர் அதிக காய்ச்சல்', desc: '38–40°C, திடீரென தோன்றும்.' },
        { icon: '🤕', title: 'கடுமையான தலைவலி', desc: 'கண்களை நகர்த்தும்போது கடுமையான வலி.' },
        { icon: '💪', title: 'உடல் மற்றும் மூட்டு வலி', desc: 'கடுமையான தசை மற்றும் மூட்டு வலி.' },
        { icon: '🤢', title: 'குமட்டல் மற்றும் வாந்தி', desc: 'பசியின்மை, குமட்டல்.' },
        { icon: '🔴', title: 'தோல் வெடிப்பு', desc: 'காய்ச்சல் தொடங்கிய 2-5 நாட்களில் சிவப்பு வெடிப்பு.' },
        { icon: '😴', title: 'சோர்வு', desc: 'குணமடைந்த பிறகும் வாரங்களுக்கு நீடிக்கும் சோர்வு.' },
      ],
      warning: '⚠️ எச்சரிக்கை அறிகுறிகள் — உடனே மருத்துவமனைக்கு செல்லுங்கள்',
      warningList: [
        'கடுமையான வயிற்று வலி', 'தொடர்ந்த வாந்தி', 'மூக்கு அல்லது ஈறுகளில் இரத்தம்',
        'மூச்சு திணறல்', 'அமைதியின்மை', 'சிறுநீரில் இரத்தம்',
        'குளிர்ச்சியான சருமம்', '6 மணி நேரத்திற்கும் மேல் சிறுநீர் இல்லாமல்',
      ],
      warningNote: 'இந்த அறிகுறிகள் கடுமையான டெங்குவை குறிக்கின்றன.',
    },
    prevention: {
      tag: 'தடுப்பு', title: 'டெங்கு இனப்பெருக்கத்தை எவ்வாறு நிறுத்துவது',
      sub: 'Aedes aegypti கொசுக்கள் சுத்தமான, தேங்கி நிற்கும் நீரில் இனப்பெருக்கம் செய்கின்றன.',
      tips: [
        { icon: '🛢️', title: 'நீர் கொள்கலன்களை மூடவும்', desc: 'தொட்டிகள், குடங்கள், வாளிகளை இறுக்கமாக மூடவும்.' },
        { icon: '🔄', title: 'வாரந்தோறும் நீர் மாற்றவும்', desc: 'பூச்செண்டு, பறவை நீர் கொள்கலன்கள் வாரந்தோறும் மாற்றவும்.' },
        { icon: '🔧', title: 'வடிகால்களை சரிசெய்யவும்', desc: 'அடைபட்ட வடிகால்கள் மற்றும் கழிவுநீர் குழாய்களை சுத்தப்படுத்தவும்.' },
        { icon: '🏚️', title: 'பயன்படுத்தாத பொருட்களை சரிபாருங்கள்', desc: 'டயர்கள், பாத்திரங்கள் ஆகியவற்றை தூக்கி எறியவும்.' },
        { icon: '🌿', title: 'அதிகமாக வளர்ந்த பகுதிகளை சுத்தம் செய்யவும்', desc: 'புல் மற்றும் அடர்ந்த தாவரங்களை வெட்டவும்.' },
        { icon: '🏗️', title: 'கட்டுமான தளங்கள்', desc: 'கட்டுமான தளங்களில் நீர் பிடிக்கும் கொள்கலன்களை மூடவும்.' },
      ],
      mosquitoFacts: 'Aedes aegypti உண்மைகள்',
      facts: [
        { fact: 'கடிக்கும் நேரம்', detail: 'பகல் நேரத்தில் கடிக்கும் — காலை மற்றும் மாலை நேரங்களில்.' },
        { fact: 'இனப்பெருக்க நீர்', detail: 'சுத்தமான, அசையாத நீரை விரும்புகிறது. ஒரு தேக்கரண்டி போதும்.' },
        { fact: 'பறக்கும் தூரம்', detail: 'பொதுவாக 100-400 மீட்டர் உள்ளே பறக்கும்.' },
        { fact: 'ஆயுட்காலம்', detail: 'பெரியவர்கள் 2-4 வாரங்கள் வாழ்கிறார்கள்.' },
        { fact: 'அடையாளம்', detail: 'கருப்பு மற்றும் வெள்ளை கோடுகள் கொண்ட கால்கள்.' },
      ],
    },
    treatment: {
      tag: 'சிகிச்சை', title: 'டெங்கு வந்தால் என்ன செய்வது',
      sub: 'டெங்குக்கு குறிப்பிட்ட மருந்து இல்லை. அறிகுறிகளை நிர்வகிப்பதே சிகிச்சை.',
      dos: 'செய்ய வேண்டியவை',
      doList: [
        { icon: '💧', title: 'நீர்ச்சத்தை பராமரிக்கவும்', desc: 'தண்ணீர், தேங்காய் நீர், ORS நிறைய குடிக்கவும்.' },
        { icon: '🏥', title: 'உடனே மருத்துவ உதவி பெறவும்', desc: 'அறிகுறிகள் தோன்றியவுடன் அரசு மருத்துவமனை அல்லது MOH கிளினிக்கிற்கு செல்லவும்.' },
        { icon: '🛏️', title: 'முழுமையாக ஓய்வெடுக்கவும்', desc: 'படுக்கை ஓய்வு எடுக்கவும். உடல் செயல்பாடுகளை தவிர்க்கவும்.' },
        { icon: '🌡️', title: 'வெப்பநிலையை கண்காணிக்கவும்', desc: 'காய்ச்சலை தொடர்ந்து கண்காணிக்கவும்.' },
        { icon: '🩺', title: 'மருத்துவர் ஆலோசனையை பின்பற்றவும்', desc: 'பரிந்துரைக்கப்பட்டபடி இரத்த பரிசோதனை செய்யவும்.' },
      ],
      donts: 'செய்யக்கூடாதவை',
      dontList: [
        { icon: '💊', title: 'ஆஸ்பிரின் அல்லது ibuprofen வேண்டாம்', desc: 'இரத்தப்போக்கு அபாயத்தை அதிகரிக்கும்.' },
        { icon: '🏃', title: 'சுய மருத்துவம் வேண்டாம்', desc: 'நுண்ணுயிர் எதிர்ப்பிகள் டெங்குவிற்கு வேலை செய்யாது.' },
        { icon: '🍺', title: 'மது அருந்தாதீர்கள்', desc: 'மது நீர்ச்சத்தை குறைக்கும்.' },
        { icon: '✈️', title: 'பயணிக்காதீர்கள்', desc: 'அறிகுறிகள் இருந்தால் பயணிக்காதீர்கள்.' },
      ],
      hospitalNote: 'இலங்கையில் அனைத்து அரசு மருத்துவமனைகளிலும் இலவச டெங்கு சிகிச்சை கிடைக்கும்.',
      hospitals: 'மேல் மாகாணத்தில் அருகில் உள்ள மருத்துவமனைகள்',
      hospitalList: [
        { name: 'தேசிய மருத்துவமனை கொழும்பு', dist: 'கொழும்பு', tel: '011-2691111', emergency: true },
        { name: 'லேடி ரிட்ஜ்வே மருத்துவமனை', dist: 'கொழும்பு', tel: '011-2635364', emergency: true },
        { name: 'களுபொவில கற்பித்தல் மருத்துவமனை', dist: 'கொழும்பு', tel: '011-2535343', emergency: true },
        { name: 'கம்பஹா மாவட்ட பொது மருத்துவமனை', dist: 'கம்பஹா', tel: '033-2222261', emergency: true },
        { name: 'களுத்துறை பொது மருத்துவமனை', dist: 'களுத்துறை', tel: '034-2222261', emergency: true },
      ],
    },
    faq: 'அடிக்கடி கேட்கப்படும் கேள்விகள்',
    faqItems: [
      { q: 'டெங்கு ஒன்றுக்கும் மேற்பட்ட முறை வரலாமா?', a: 'ஆம். 4 டெங்கு வகைகள் உள்ளன. இரண்டாவது தொற்று பெரும்பாலும் மிகவும் கடுமையாக இருக்கும்.' },
      { q: 'டெங்கு எவ்வளவு காலம் நீடிக்கும்?', a: 'பெரும்பாலான நோயாளிகள் 1-2 வாரங்களில் குணமடைவார்கள்.' },
      { q: 'டெங்கு நேரடி தொடர்பால் பரவுமா?', a: 'இல்லை. டெங்கு தொற்றுள்ள Aedes கொசு கடிப்பதன் மூலம் மட்டுமே பரவுகிறது.' },
      { q: 'டெங்கு நேரத்தில் என்ன சாப்பிட வேண்டும்?', a: 'நீர்ச்சத்தில் கவனம் செலுத்துங்கள். பப்பாளி இலை சாறு இலங்கையில் பாரம்பரியமாக பயன்படுத்தப்படுகிறது.' },
      { q: 'இலங்கையில் டெங்கு தடுப்பூசி உள்ளதா?', a: '2026 நிலவரப்படி, இலங்கையில் அரசு டெங்கு தடுப்பூசி திட்டம் இல்லை.' },
    ],
    hotline: '1600', hotlineLabel: 'தேசிய டெங்கு ஹாட்லைன் (24 மணி)', hotlineSub: 'இலங்கை சுகாதார அமைச்சு',
  },
};

export default function AwarenessPage() {
  const { lang } = useLang();
  const c = awarenessContent[lang];
  const [activeSection, setActiveSection] = useState<'symptoms' | 'prevention' | 'treatment'>('symptoms');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const sectionKeys = ['symptoms', 'prevention', 'treatment'] as const;
  const sectionIcons = { symptoms: '🩺', prevention: '🛡️', treatment: '💊' };

  return (
    <main style={{ minHeight: '100vh', color: 'white', fontFamily: "'Segoe UI', sans-serif", position: 'relative' }}>

      {/* Background */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0,
        backgroundImage: `
          linear-gradient(135deg, rgba(12,10,10,0.88) 0%, rgba(20,6,6,0.85) 50%, rgba(12,10,10,0.9) 100%),
          url('/Awareness-bg.png')
        `,
        backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed',
      }} />
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
        backgroundImage: `linear-gradient(rgba(220,38,38,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(220,38,38,0.04) 1px, transparent 1px)`,
        backgroundSize: '55px 55px',
      }} />

      {/* Header */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(12,10,10,0.93)', backdropFilter: 'blur(24px)',
        borderBottom: '1px solid rgba(220,38,38,0.18)',
        padding: '0.85rem 2rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <a href="/" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '0.82rem', border: '1px solid rgba(255,255,255,0.12)', padding: '5px 12px', borderRadius: '8px' }}>{c.backHome}</a>
          <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.08)' }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>💡 {c.title}</div>
            <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.35)' }}>{c.sub}</div>
          </div>
        </div>
        <a href="/report" style={{
          background: 'linear-gradient(135deg,#dc2626,#991b1b)', color: 'white',
          padding: '6px 16px', borderRadius: '8px', textDecoration: 'none',
          fontWeight: 700, fontSize: '0.82rem', boxShadow: '0 0 16px rgba(220,38,38,0.35)',
        }}>{c.reportBtn}</a>
      </header>

      {/* Hotline banner */}
      <div style={{
        position: 'relative', zIndex: 1,
        background: 'linear-gradient(135deg, rgba(220,38,38,0.15), rgba(127,29,29,0.1))',
        borderBottom: '1px solid rgba(220,38,38,0.2)', padding: '0.75rem 2rem',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.3rem' }}>📞</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#ef4444' }}>{c.hotline}</div>
            <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)' }}>{c.hotlineLabel}</div>
          </div>
        </div>
        <div style={{ width: 1, height: 32, background: 'rgba(255,255,255,0.1)' }} />
        <span style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)' }}>{c.hotlineSub}</span>
      </div>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1000, margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>

        {/* Section tabs */}
        <div style={{
          display: 'flex', gap: '0.5rem', marginBottom: '2rem',
          background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(16px)',
          borderRadius: '14px', padding: '4px', border: '1px solid rgba(255,255,255,0.07)',
        }}>
          {sectionKeys.map((key) => (
            <button key={key} onClick={() => setActiveSection(key)} style={{
              flex: 1, padding: '0.75rem', borderRadius: '10px', cursor: 'pointer',
              fontWeight: 600, fontSize: '0.88rem', transition: 'all 0.2s',
              background: activeSection === key ? 'rgba(220,38,38,0.2)' : 'transparent',
              border: `1px solid ${activeSection === key ? '#dc2626' : 'transparent'}`,
              color: activeSection === key ? '#fca5a5' : 'rgba(255,255,255,0.45)',
              boxShadow: activeSection === key ? '0 0 20px rgba(220,38,38,0.15)' : 'none',
            }}>
              {sectionIcons[key]} {c[key].tag}
            </button>
          ))}
        </div>

        {/* ── SYMPTOMS ── */}
        {activeSection === 'symptoms' && (
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white', marginBottom: '4px' }}>{c.symptoms.title}</h2>
              <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.4)' }}>{c.symptoms.sub}</p>
            </div>

            <div style={{ marginBottom: '0.5rem', fontSize: '0.72rem', color: '#ef4444', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{c.symptoms.mild}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '0.85rem', marginBottom: '2rem' }}>
              {c.symptoms.mildList.map((s, i) => (
                <div key={i} style={{
                  background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '1rem',
                  display: 'flex', gap: '0.85rem', alignItems: 'flex-start',
                  transition: 'all 0.2s',
                }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(220,38,38,0.25)'; (e.currentTarget as HTMLElement).style.background = 'rgba(220,38,38,0.06)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.08)'; (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0.45)'; }}
                >
                  <div style={{ fontSize: '1.6rem', flexShrink: 0, marginTop: '2px' }}>{s.icon}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'white', marginBottom: '3px' }}>{s.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)', lineHeight: 1.5 }}>{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Warning signs */}
            <div style={{
              background: 'rgba(220,38,38,0.1)', backdropFilter: 'blur(16px)',
              border: '1px solid rgba(220,38,38,0.3)', borderRadius: '14px', padding: '1.5rem',
            }}>
              <div style={{ fontWeight: 800, fontSize: '1rem', color: '#ef4444', marginBottom: '1rem' }}>{c.symptoms.warning}</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.5rem', marginBottom: '1rem' }}>
                {c.symptoms.warningList.map((w, i) => (
                  <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', padding: '0.5rem 0.75rem', background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.15)', borderRadius: '8px' }}>
                    <span style={{ color: '#ef4444', flexShrink: 0, fontWeight: 700 }}>!</span>
                    <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.4 }}>{w}</span>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)', borderTop: '1px solid rgba(220,38,38,0.2)', paddingTop: '0.75rem' }}>
                ⚠️ {c.symptoms.warningNote}
              </div>
            </div>
          </div>
        )}

        {/* ── PREVENTION ── */}
        {activeSection === 'prevention' && (
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white', marginBottom: '4px' }}>{c.prevention.title}</h2>
              <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.4)' }}>{c.prevention.sub}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '0.85rem', marginBottom: '2rem' }}>
              {c.prevention.tips.map((tip, i) => (
                <div key={i} style={{
                  background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '1.1rem',
                  transition: 'all 0.2s',
                }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(34,197,94,0.25)'; (e.currentTarget as HTMLElement).style.background = 'rgba(34,197,94,0.05)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.08)'; (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0.45)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}
                >
                  <div style={{ fontSize: '1.8rem', marginBottom: '0.6rem' }}>{tip.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'white', marginBottom: '4px' }}>{tip.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)', lineHeight: 1.5 }}>{tip.desc}</div>
                </div>
              ))}
            </div>

            {/* Mosquito facts */}
            <div style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '1.5rem' }}>
              <div style={{ fontSize: '0.72rem', color: '#ef4444', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>Facts</div>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: 'white', marginBottom: '1rem' }}>{c.prevention.mosquitoFacts}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {c.prevention.facts.map((f, i) => (
                  <div key={i} style={{ display: 'flex', gap: '1rem', padding: '0.65rem 1rem', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px' }}>
                    <div style={{ minWidth: 120, fontSize: '0.78rem', color: '#ef4444', fontWeight: 700 }}>{f.fact}</div>
                    <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.55)', lineHeight: 1.5 }}>{f.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── TREATMENT ── */}
        {activeSection === 'treatment' && (
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white', marginBottom: '4px' }}>{c.treatment.title}</h2>
              <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.4)' }}>{c.treatment.sub}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              {/* DOs */}
              <div style={{ background: 'rgba(22,163,74,0.08)', backdropFilter: 'blur(16px)', border: '1px solid rgba(22,163,74,0.2)', borderRadius: '14px', padding: '1.25rem' }}>
                <div style={{ fontWeight: 800, fontSize: '1rem', color: '#16a34a', marginBottom: '1rem' }}>✅ {c.treatment.dos}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {c.treatment.doList.map((d, i) => (
                    <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '1.2rem', flexShrink: 0 }}>{d.icon}</span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'white', marginBottom: '2px' }}>{d.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)', lineHeight: 1.5 }}>{d.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* DON'Ts */}
              <div style={{ background: 'rgba(220,38,38,0.08)', backdropFilter: 'blur(16px)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: '14px', padding: '1.25rem' }}>
                <div style={{ fontWeight: 800, fontSize: '1rem', color: '#ef4444', marginBottom: '1rem' }}>❌ {c.treatment.donts}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {c.treatment.dontList.map((d, i) => (
                    <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '1.2rem', flexShrink: 0 }}>{d.icon}</span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'white', marginBottom: '2px' }}>{d.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)', lineHeight: 1.5 }}>{d.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Hospital note */}
            <div style={{ background: 'rgba(3,105,161,0.1)', border: '1px solid rgba(3,105,161,0.25)', borderRadius: '10px', padding: '0.85rem 1rem', marginBottom: '1.5rem', fontSize: '0.82rem', color: 'rgba(255,255,255,0.6)' }}>
              🏥 {c.treatment.hospitalNote}
            </div>

            {/* Hospital list */}
            <div style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '1.25rem' }}>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'white', marginBottom: '1rem' }}>🏥 {c.treatment.hospitals}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {c.treatment.hospitalList.map((h, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '10px' }}>
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'white' }}>{h.name}</div>
                      <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>{h.dist}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      {h.emergency && <span style={{ fontSize: '0.6rem', color: '#dc2626', fontWeight: 700, background: 'rgba(220,38,38,0.12)', border: '1px solid rgba(220,38,38,0.25)', padding: '2px 7px', borderRadius: '6px' }}>24HR</span>}
                      <a href={`tel:${h.tel}`} style={{ color: '#38bdf8', fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none' }}>📞 {h.tel}</a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* FAQ */}
        <div style={{ marginTop: '2.5rem' }}>
          <div style={{ fontSize: '0.72rem', color: '#ef4444', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>FAQ</div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'white', marginBottom: '1rem' }}>{c.faq}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {c.faqItems.map((item, i) => (
              <div key={i} style={{
                background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(16px)',
                border: `1px solid ${openFaq === i ? 'rgba(220,38,38,0.3)' : 'rgba(255,255,255,0.07)'}`,
                borderRadius: '12px', overflow: 'hidden', transition: 'border-color 0.2s',
              }}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  style={{
                    width: '100%', padding: '1rem 1.25rem',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    background: 'transparent', border: 'none', color: 'white', cursor: 'pointer',
                    fontSize: '0.88rem', fontWeight: 600, textAlign: 'left',
                  }}
                >
                  <span>{item.q}</span>
                  <span style={{ color: '#ef4444', fontSize: '1rem', flexShrink: 0, marginLeft: '1rem', transition: 'transform 0.2s', transform: openFaq === i ? 'rotate(45deg)' : 'none' }}>+</span>
                </button>
                {openFaq === i && (
                  <div style={{ padding: '0 1.25rem 1rem', fontSize: '0.82rem', color: 'rgba(255,255,255,0.55)', lineHeight: 1.65, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ paddingTop: '0.75rem' }}>{item.a}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div style={{
          marginTop: '2.5rem', textAlign: 'center', padding: '2.5rem',
          background: 'linear-gradient(135deg, rgba(220,38,38,0.1), rgba(127,29,29,0.08))',
          border: '1px solid rgba(220,38,38,0.2)', borderRadius: '20px',
          backdropFilter: 'blur(16px)',
        }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>📍</div>
          <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'white', marginBottom: '0.5rem' }}>
            {lang === 'EN' ? 'See a breeding site? Report it now.' : lang === 'සි' ? 'බෝවන ස්ථානයක් දකිනවාද? දැන්ම වාර්තා කරන්න.' : 'இனப்பெருக்க தளம் கண்டீர்களா? இப்போதே புகாரளியுங்கள்.'}
          </h3>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            {lang === 'EN' ? 'Anonymous, free and takes less than 60 seconds.' : lang === 'සි' ? 'නාමික, නොමිලේ, තත්පර 60කට අඩු.' : 'அனாமதேயம், இலவசம், 60 வினாடிகளுக்கும் குறைவு.'}
          </p>
          <a href="/report" style={{
            background: 'linear-gradient(135deg,#dc2626,#991b1b)', color: 'white',
            padding: '0.9rem 2.5rem', borderRadius: '12px', textDecoration: 'none',
            fontWeight: 700, fontSize: '0.95rem', display: 'inline-block',
            boxShadow: '0 0 30px rgba(220,38,38,0.4)',
          }}>{c.reportBtn}</a>
        </div>

      </div>
    </main>
  );
}