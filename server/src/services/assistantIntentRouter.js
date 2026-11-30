/**
 * KisanSetu Central Assistant Intent Router
 * Deterministically routes farmer voice inquiries to specialized domain services:
 * 1. Financial Ledger & Calculations
 * 2. Financial Transaction Recording Proposals
 * 3. Mandi Market Prices
 * 4. Weather Forecasts & Rain Alerts
 * 5. Scheme Application Status & Tracking
 * 6. Government Scheme Discovery & Application Launch
 * 7. Human Support Handoff (Kisan Call Centre 1800-180-1551)
 */

import { getLiveWeather, getMandiPrices } from './agriService.js';
import { supabase } from '../config/supabase.js';

/**
 * Check if query is asking for Mandi / Market prices
 */
export function isMandiIntent(text = '') {
  const q = text.toLowerCase();
  const keywords = [
    'mandi', 'market price', 'crop price', 'rate', 'bhav', 'daara',
    'ಮಂಡಿ', 'ಮಾರುಕಟ್ಟೆ', 'ಬೆಲೆ', 'ಧಾರಣೆ', 'ದರ',
    'मंडी', 'भाव', 'दाम', 'कीमत', 'रेट'
  ];
  return keywords.some(k => q.includes(k));
}

/**
 * Extract crop name from query for Mandi price search
 */
export function extractCropForMandi(text = '') {
  const q = text.toLowerCase();
  const cropMap = [
    { key: 'tomato', aliases: ['tomato', 'tomatoes', 'ಟೊಮೆಟೊ', 'ಟೊಮ್ಯಾಟೊ', 'टमाटर'] },
    { key: 'maize', aliases: ['maize', 'corn', 'ಮೆಕ್ಕೆಜೋಳ', 'ಜೋಳ', 'मक्का', 'भुट्टा'] },
    { key: 'sugarcane', aliases: ['sugarcane', 'cane', 'sugar', 'ಕಬ್ಬು', 'गन्ना'] },
    { key: 'bengal gram / chana', aliases: ['chana', 'gram', 'bengal gram', 'ಕಡಲೆ', 'चना', 'छोले'] },
    { key: 'onion', aliases: ['onion', 'onions', 'ಈರುಳ್ಳಿ', 'ಉಳ್ಳಾಗಡ್ಡಿ', 'प्याज', 'कांदा'] },
    { key: 'cotton', aliases: ['cotton', 'ಹತ್ತಿ', 'कपास', 'रूई'] },
    { key: 'soybean', aliases: ['soybean', 'soya', 'ಸೋಯಾಬೀನ್', 'सोयाबीन'] },
  ];

  for (const item of cropMap) {
    if (item.aliases.some(a => q.includes(a))) {
      return item.key;
    }
  }
  return null;
}

/**
 * Handle Mandi Inquiry
 */
export function handleMandiResponse(text, language = 'en-IN') {
  const isKn = language === 'kn-IN' || language === 'kn';
  const isHi = language === 'hi-IN' || language === 'hi';

  const crop = extractCropForMandi(text);
  const items = getMandiPrices(crop);
  const item = items[0];

  if (!item) {
    return isKn
      ? 'ಕ್ಷಮಿಸಿ, ಈ ಬೆಳೆಯ ಅಧಿಕೃತ ಮಂಡಿ ಧಾರಣೆ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಟೊಮೆಟೊ, ಮೆಕ್ಕೆಜೋಳ, ಕಬ್ಬು ಅಥವಾ ಈರುಳ್ಳಿ ಬಗ್ಗೆ ಕೇಳಿ.'
      : isHi
      ? 'क्षमा करें, इस फसल का आधिकारिक मंडी भाव उपलब्ध नहीं है। कृपया टमाटर, मक्का, गन्ना या प्याज के बारे में पूछें।'
      : 'Sorry, verified mandi price data is not currently available for this crop. You can inquire about Tomato, Maize, Sugarcane, Bengal Gram, or Onion.';
  }

  const cropName = isKn ? item.cropKn : isHi ? item.cropHi : item.crop;
  const reply = isKn
    ? `ಇಂದು (${item.marketDate}) ${item.mandi}ಯಲ್ಲಿ ${cropName} ಮಾದರಿ ಧಾರಣೆ ₹${item.modalPrice.toLocaleString('en-IN')} ${item.unit} ಆಗಿದೆ (ಕನಿಷ್ಠ ₹${item.minPrice} - ಗರಿಷ್ಠ ₹${item.maxPrice}). ಮೂಲ: ${item.source}.`
    : isHi
    ? `आज (${item.marketDate}) ${item.mandi} में ${cropName} का मॉडल भाव ₹${item.modalPrice.toLocaleString('en-IN')} ${item.unit} है (न्यूनतम ₹${item.minPrice} - अधिकतम ₹${item.maxPrice})। स्रोत: ${item.source}।`
    : `Today (${item.marketDate}) at ${item.mandi}, the modal price for ${cropName} is ₹${item.modalPrice.toLocaleString('en-IN')} ${item.unit} (Range: ₹${item.minPrice} - ₹${item.maxPrice}). Source: ${item.source}.`;

  return {
    replyText: reply,
    mandiData: item,
  };
}

/**
 * Check if query is asking for Weather / Rain forecast
 */
export function isWeatherIntent(text = '') {
  const q = text.toLowerCase();
  const keywords = [
    'weather', 'rain', 'raining', 'forecast', 'temperature', 'climate', 'humidity',
    'ಮಳೆ', 'ಹವಾಮಾನ', 'ಮಳೆಯಾಗ', 'ತಾಪಮಾನ', 'ಬಿಸಿಲು',
    'मौसम', 'बारिश', 'वर्षा', 'तापमान', 'पानी गिरेगा'
  ];
  return keywords.some(k => q.includes(k));
}

/**
 * Handle Weather Inquiry
 */
export async function handleWeatherResponse(farmerDistrict = 'belagavi', language = 'en-IN') {
  const isKn = language === 'kn-IN' || language === 'kn';
  const isHi = language === 'hi-IN' || language === 'hi';

  const w = await getLiveWeather(farmerDistrict);

  const conditionText = isKn ? w.conditionKn : isHi ? w.conditionHi : w.condition;
  const sprayText = w.isSprayFavorable
    ? (isKn ? 'ಗೊಬ್ಬರ ಮತ್ತು ಕೀಟನಾಶಕ ಸಿಂಪಡಣೆಗೆ ವಾತಾವರಣ ಅನುಕೂಲಕರವಾಗಿದೆ.' : isHi ? 'उर्वरक और कीटनाशक छिड़काव के लिए मौसम अनुकूल है।' : 'Weather is favorable for fertilizer spraying and field operations.')
    : (isKn ? 'ಮಳೆಯ ಸಾಧ್ಯತೆಯಿರುವುದರಿಂದ ಕೀಟನಾಶಕ ಸಿಂಪಡಣೆ ಮಾಡಬೇಡಿ.' : isHi ? 'बारिश की संभावना के कारण कीटनाशक छिड़काव टालें।' : 'Postpone pesticide spraying due to rain possibility.');

  const reply = isKn
    ? `${w.location} ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ಇಂದಿನ ತಾಪಮಾನ ${w.temperature}°C (ಗರಿಷ್ಠ ${w.maxTemp}°C / ಕನಿಷ್ಠ ${w.minTemp}°C). ಹವಾಮಾನ: ${conditionText}. ಮಳೆಯ ಸಾಧ್ಯತೆ ಶೇ. ${w.rainProbabilityPct}. ${sprayText}`
    : isHi
    ? `${w.location} क्षेत्र में आज का तापमान ${w.temperature}°C (अधिकतम ${w.maxTemp}°C / न्यूनतम ${w.minTemp}°C) है। मौसम: ${conditionText}। बारिश की संभावना ${w.rainProbabilityPct}%। ${sprayText}`
    : `Current weather in ${w.location}: ${w.temperature}°C (High: ${w.maxTemp}°C / Low: ${w.minTemp}°C). Condition: ${conditionText}. Rain probability is ${w.rainProbabilityPct}%. ${sprayText}`;

  return {
    replyText: reply,
    weatherData: w,
  };
}

/**
 * Check if query is asking for Scheme Application Status
 */
export function isApplicationStatusIntent(text = '') {
  const q = text.toLowerCase();
  const keywords = [
    'status of my application', 'application status', 'check my application', 'my application',
    'track application', 'reference number', 'applied scheme',
    'ಅರ್ಜಿಯ ಸ್ಥಿತಿ', 'ಅರ್ಜಿ ಸ್ಟೇಟಸ್', 'ಅಪ್ಲಿಕೇಶನ್ ಸ್ಥಿತಿ', 'ನನ್ನ ಅರ್ಜಿ',
    'आवेदन की स्थिति', 'आवेदन स्टेटस', 'एप्लीकेशन स्टेटस', 'मेरा आवेदन'
  ];
  return keywords.some(k => q.includes(k));
}

/**
 * Handle Application Status Lookup from Supabase
 */
export async function handleApplicationStatusResponse(farmerId, language = 'en-IN') {
  const isKn = language === 'kn-IN' || language === 'kn';
  const isHi = language === 'hi-IN' || language === 'hi';

  try {
    let query = supabase.from('applications').select('*, government_schemes(scheme_name)').order('updated_at', { ascending: false });
    if (farmerId) {
      query = query.eq('farmer_id', farmerId);
    }
    const { data: apps, error } = await query;

    if (error || !apps || apps.length === 0) {
      const msg = isKn
        ? 'ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಸದ್ಯಕ್ಕೆ ಯಾವುದೇ ಯೋಜನೆಗಳ ಅರ್ಜಿಗಳು ದಾಖಲಾಗಿಲ್ಲ. ಹೊಸ ಯೋಜನೆಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ವಿಭಾಗಕ್ಕೆ ಭೇಟಿ ನೀಡಿ.'
        : isHi
        ? 'आपके खाते में वर्तमान में कोई योजना आवेदन दर्ज नहीं है। नई योजना के लिए आवेदन करने हेतु सरकारी योजनाएं अनुभाग में जाएं।'
        : 'You currently have no registered scheme applications. You can explore and apply for verified subsidies under the Government Schemes section.';
      return { replyText: msg, applications: [] };
    }

    const latest = apps[0];
    const schemeName = latest.government_schemes?.scheme_name || 'Government Scheme';
    const refNum = latest.demo_reference_number || 'Under Draft Review';
    const status = latest.application_status || 'Draft';

    const reply = isKn
      ? `ನಿಮ್ಮ ಇತ್ತೀಚಿನ ಅರ್ಜಿ: "${schemeName}". ಸ್ಥಿತಿ: ${status}. ಡೆಮೊ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ: ${refNum}. ನೀವು ಅರ್ಜಿಗಳ ಪುಟದಲ್ಲಿ ಸಂಪೂರ್ಣ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಬಹುದು.`
      : isHi
      ? `आपका हालिया आवेदन: "${schemeName}"। स्थिति: ${status}। डेमो संदर्भ संख्या: ${refNum}। आप आवेदन पृष्ठ पर पूर्ण विवरण देख सकते हैं।`
      : `Your most recent application is for "${schemeName}". Status: ${status}. Demo Reference: ${refNum}. You can view complete tracking details in the Applications section.`;

    return {
      replyText: reply,
      applications: apps,
      actionCard: {
        type: 'view_applications',
        url: '/applications',
        label: isKn ? 'ಅರ್ಜಿಗಳನ್ನು ವೀಕ್ಷಿಸಿ' : isHi ? 'आवेदन देखें' : 'View Applications',
      }
    };
  } catch (err) {
    console.warn('Status lookup error:', err.message);
    return {
      replyText: isKn ? 'ಅರ್ಜಿಯ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ.' : isHi ? 'आवेदन की स्थिति की जांच करने में असमर्थ।' : 'Unable to verify application status right now.',
      applications: [],
    };
  }
}

/**
 * Check if query is expressing intent to apply for a subsidy or scheme
 */
export function isApplySchemeIntent(text = '') {
  const q = text.toLowerCase();
  const applyKeywords = ['apply', 'subsidy', 'scheme', 'yojana', 'ಅರ್ಜಿ', 'ಸಹಾಯಧನ', 'ಯೋಜನೆ', 'आवेदन', 'सब्सिडी', 'योजना'];
  const hasApply = applyKeywords.some(k => q.includes(k));

  const targetKeywords = ['drip', 'irrigation', 'pmksy', 'pm-kisan', 'pmkisan', 'insurance', 'pmfby', 'ಸಾಲ', 'ನೀರಾವರಿ', 'ವಿಮೆ', 'सिंचाई', 'बीमा'];
  const hasTarget = targetKeywords.some(k => q.includes(k));

  return hasApply && hasTarget;
}

/**
 * Handle Apply Scheme Intent
 */
export async function handleApplySchemeResponse(text, language = 'en-IN') {
  const isKn = language === 'kn-IN' || language === 'kn';
  const isHi = language === 'hi-IN' || language === 'hi';
  const q = text.toLowerCase();

  let schemeSlug = 'PMKSY';
  if (q.includes('pm-kisan') || q.includes('pmkisan') || q.includes('6000') || q.includes('ಕಿಸಾನ್') || q.includes('किसान')) {
    schemeSlug = 'PM-KISAN';
  } else if (q.includes('insurance') || q.includes('pmfby') || q.includes('bima') || q.includes('ವಿಮೆ') || q.includes('बीमा')) {
    schemeSlug = 'PMFBY';
  }

  // Find scheme in Supabase
  let targetScheme = null;
  try {
    const { data: schemes } = await supabase.from('government_schemes').select('*');
    if (schemes && schemes.length > 0) {
      targetScheme = schemes.find(s => (s.scheme_code || s.scheme_name || '').toUpperCase().includes(schemeSlug)) || schemes[0];
    }
  } catch (e) {
    console.warn('Could not query schemes:', e.message);
  }

  const schemeName = targetScheme ? targetScheme.scheme_name : 'Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)';
  const schemeId = targetScheme ? targetScheme.id : null;

  const reply = isKn
    ? `ಖಂಡಿತ! ನೀವು "${schemeName}" ಯೋಜನೆಗೆ ಕಿಸಾನ್‌ಸೇತು ಧ್ವನಿ ಸಹಾಯಕದೊಂದಿಗೆ ನೇರವಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು. ಅರ್ಹತೆ ಮತ್ತು ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಪ್ರಾರಂಭಿಸಲು ಕೆಳಗಿನ ಬಟನ್ ಕ್ಲಿಕ್ ಮಾಡಿ.`
    : isHi
    ? `बिल्कुल! आप "${schemeName}" के लिए किसानसेतु वॉयस असिस्टेंट के साथ सीधे आवेदन कर सकते हैं। पात्रता और आवश्यक दस्तावेज जांचने के लिए नीचे क्लिक करें।`
    : `Certainly! You can apply for "${schemeName}" through KisanSetu's voice-guided application flow. Click below to start the conversational questions one at a time.`;

  return {
    replyText: reply,
    actionCard: {
      type: 'start_application',
      schemeId,
      schemeName,
      url: schemeId ? `/applications?schemeId=${schemeId}&schemeName=${encodeURIComponent(schemeName)}` : '/schemes',
      label: isKn ? 'ಕಿಸಾನ್‌ಸೇತು ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ' : isHi ? 'किसानसेतु से आवेदन करें' : 'Apply with KisanSetu',
    }
  };
}

/**
 * Check if query is requesting Human Assistance / Call Centre
 */
export function isHumanSupportIntent(text = '') {
  const q = text.toLowerCase();
  const keywords = [
    'human', 'agent', 'officer', 'talk to person', 'call center', 'call centre', 'expert',
    'support team', 'adhikari', 'helpdesk',
    'ಅಧಿಕಾರಿ', 'ಸಹಾಯವಾಣಿ', 'ಮಾನವ', 'ಕಾಲ್ ಸೆಂಟರ್',
    'अधिकारी', 'कॉल सेंटर', 'हेल्पलाइन', 'विशेषज्ञ से बात'
  ];
  return keywords.some(k => q.includes(k));
}

/**
 * Handle Human Support Request
 */
export function handleHumanSupportResponse(language = 'en-IN') {
  const isKn = language === 'kn-IN' || language === 'kn';
  const isHi = language === 'hi-IN' || language === 'hi';

  const reply = isKn
    ? 'ಕೃಷಿ ತಜ್ಞರ ನೇರ ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ಕೇಂದ್ರ ಸರ್ಕಾರದ ಉಚಿತ ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್ (KCC) ಸಹಾಯವಾಣಿ ಸಂಖ್ಯೆ 1800-180-1551 (ಬೆಳಗ್ಗೆ 6 ರಿಂದ ರಾತ್ರಿ 10). ಅಥವಾ ನಿಮ್ಮ ಸ್ಥಳೀಯ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK ಬೆಳಗಾವಿ) ಅಧಿಕಾರಿಯನ್ನು ಸಂಪರ್ಕಿಸಬಹುದು.'
    : isHi
    ? 'कृषि विशेषज्ञों से सीधे मार्गदर्शन के लिए भारत सरकार के टोल-फ्री किसान कॉल सेंटर (KCC) नंबर 1800-180-1551 पर कॉल करें (सुबह 6 से रात 10 बजे)। आप स्थानीय कृषि विज्ञान केंद्र (KVK) से भी संपर्क कर सकते हैं।'
    : 'For direct consultation with government agricultural extension officers, contact the Kisan Call Centre (Toll-Free 1800-180-1551, 6:00 AM to 10:00 PM). You can also connect with your district Krishi Vigyan Kendra (KVK Belagavi).';

  return {
    replyText: reply,
    supportCard: {
      type: 'kisan_call_centre',
      tollFree: '1800-180-1551',
      timings: '6:00 AM - 10:00 PM',
      localKvk: 'Krishi Vigyan Kendra, Mattikopp, Belagavi',
      disclaimer: isKn 
        ? 'ಗಮನಿಸಿ: ಇದು ಡೆಮೊ ಸಂಪರ್ಕ ಕಾರ್ಡ್ ಆಗಿದೆ. ಅಧಿಕೃತ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಲು ನಿಮ್ಮ ಫೋನ್ ಡಯಲರ್ ಬಳಸಿ.'
        : isHi 
        ? 'सूचना: यह प्रोटोटाइप सहायता कार्ड है। आधिकारिक सहायता के लिए अपने फोन डायलर का उपयोग करें।'
        : 'Prototype Note: Use your mobile phone dialer to reach the official toll-free Kisan Call Centre.',
    }
  };
}
