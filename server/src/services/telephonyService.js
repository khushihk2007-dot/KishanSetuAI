/**
 * Telephone Accessibility & IVR Service
 * Prototype architecture for basic keypad phone voice accessibility.
 * Connects standard telephony DTMF / IVR menus to KisanSetu assistant services.
 */

// In-memory consent store for prototype demonstration
const outboundCallConsentStore = new Map();

export const IVR_MENU = {
  '1': {
    action: 'SCHEMES',
    labelEn: 'Press 1 for Government Scheme Subsidies (PM-KISAN, PMKSY, PMFBY)',
    labelKn: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ಮಾಹಿತಿಗಾಗಿ 1 ಒತ್ತಿ',
    labelHi: 'सरकारी योजनाओं की जानकारी के लिए 1 दबाएं',
  },
  '2': {
    action: 'FINANCE',
    labelEn: 'Press 2 to check Farm Income and Expenses',
    labelKn: 'ಕೃಷಿ ಖರ್ಚು ಮತ್ತು ಆದಾಯದ ವಿವರಗಳಿಗಾಗಿ 2 ಒತ್ತಿ',
    labelHi: 'कृषि खर्च और आय की जानकारी के लिए 2 दबाएं',
  },
  '3': {
    action: 'MANDI_WEATHER',
    labelEn: 'Press 3 for Today\'s Mandi Prices and Weather Advisory',
    labelKn: 'ಇಂದಿನ ಮಾರುಕಟ್ಟೆ ಧಾರಣೆ ಮತ್ತು ಹವಾಮಾನಕ್ಕಾಗಿ 3 ಒತ್ತಿ',
    labelHi: 'आज के मंडी भाव और मौसम के लिए 3 दबाएं',
  },
  '4': {
    action: 'HUMAN_SUPPORT',
    labelEn: 'Press 4 to connect with Kisan Call Centre (Toll-Free 1800-180-1551)',
    labelKn: 'ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್ ಸಂಪರ್ಕಕ್ಕಾಗಿ 4 ಒತ್ತಿ (ಉಚಿತ ಕರೆ 1800-180-1551)',
    labelHi: 'किसान कॉल सेंटर से बात करने के लिए 4 दबाएं (टोल-फ्री 1800-180-1551)',
  }
};

/**
 * Handle simulated inbound telephone call initiation
 */
export function startSimulatedCall({ farmerId, phone = '9876543210', language = 'en-IN' }) {
  const isKn = language === 'kn-IN' || language === 'kn';
  const isHi = language === 'hi-IN' || language === 'hi';

  const welcomePrompt = isKn
    ? 'ನಮಸ್ಕಾರ, ಕಿಸಾನ್‌ಸೇತು ಕೃಷಿ ಧ್ವನಿ ಸೇವೆಗೆ ಸ್ವಾಗತ. ಸರ್ಕಾರಿ ಯೋಜನೆಗಳಿಗೆ 1 ಒತ್ತಿ. ಕೃಷಿ ಲೆಕ್ಕಪತ್ರಕ್ಕೆ 2 ಒತ್ತಿ. ಮಂಡಿ ಮತ್ತು ಹವಾಮಾನಕ್ಕೆ 3 ಒತ್ತಿ. ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್‌ಗೆ 4 ಒತ್ತಿ.'
    : isHi
    ? 'नमस्ते, किसानसेतु कृषि ध्वनि सेवा में आपका स्वागत है। सरकारी योजनाओं के लिए 1 दबाएं। कृषि खर्च-आय के लिए 2 दबाएं। मंडी भाव और मौसम के लिए 3 दबाएं। किसान कॉल सेंटर के लिए 4 दबाएं।'
    : 'Welcome to KisanSetu Agricultural Voice Service. Press 1 for Government Schemes. Press 2 for Farm Finance. Press 3 for Mandi and Weather. Press 4 for Kisan Call Centre Support.';

  return {
    callId: `call-${Date.now()}`,
    status: 'IN_PROGRESS',
    simulatedCaller: phone,
    language,
    isPrototypeSimulation: true,
    audioPrompt: welcomePrompt,
    menu: IVR_MENU,
  };
}

/**
 * Process simulated DTMF keypad press on keypad phone
 */
export async function processKeypadInput({ key, language = 'en-IN', ledgerTotals = null }) {
  const isKn = language === 'kn-IN' || language === 'kn';
  const isHi = language === 'hi-IN' || language === 'hi';

  switch (String(key)) {
    case '1':
      return {
        key: '1',
        action: 'SCHEMES',
        responsePrompt: isKn
          ? 'ಪ್ರಧಾನಮಂತ್ರಿ ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ ಯೋಜನೆಯಡಿ ₹6,000 ವಾರ್ಷಿಕ ಸಹಾಯಧನ ಲಭ್ಯವಿದೆ. ಹನಿ ನೀರಾವರಿಗೆ ಶೇ. 55 ಸಹಾಯಧನ ಸಿಗುತ್ತದೆ. ಹೆಚ್ಚಿನ ವಿವರಗಳಿಗಾಗಿ ಕಿಸಾನ್‌ಸೇತು ಆ್ಯಪ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.'
          : isHi
          ? 'पीएम-किसान योजना के तहत सालाना ₹6,000 की सहायता और पीएमकेएसवाई में ड्रिप सिंचाई पर 55% सब्सिडी उपलब्ध है। अधिक जानकारी के लिए किसानसेतु पर आवेदन करें।'
          : 'Under PM-KISAN, ₹6,000 annual DBT is available. For drip irrigation under PMKSY, up to 55% subsidy is provided. You can apply directly through KisanSetu.',
        nextSteps: 'Navigate to Government Schemes',
      };

    case '2': {
      const inc = ledgerTotals?.totalIncome || 85000;
      const exp = ledgerTotals?.totalExpense || 38700;
      const net = inc - exp;
      return {
        key: '2',
        action: 'FINANCE',
        responsePrompt: isKn
          ? `ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಕೃಷಿ ಲೆಕ್ಕಪತ್ರ: ಒಟ್ಟು ಆದಾಯ ₹${inc.toLocaleString('en-IN')}, ಒಟ್ಟು ವೆಚ್ಚ ₹${exp.toLocaleString('en-IN')}, ನಿವ್ವಳ ಲಾಭ ₹${net.toLocaleString('en-IN')}.`
          : isHi
          ? `आपका वर्तमान कृषि बहीखाता: कुल आय ₹${inc.toLocaleString('en-IN')}, कुल खर्च ₹${exp.toLocaleString('en-IN')}, शुद्ध लाभ ₹${net.toLocaleString('en-IN')}.`
          : `According to your farm ledger: Total Income is ₹${inc.toLocaleString('en-IN')}, Total Expenses are ₹${exp.toLocaleString('en-IN')}, Net Profit is ₹${net.toLocaleString('en-IN')}.`,
        nextSteps: 'View Finance Ledger',
      };
    }

    case '3':
      return {
        key: '3',
        action: 'MANDI_WEATHER',
        responsePrompt: isKn
          ? 'ಇಂದಿನ ಬೆಳಗಾವಿ ಎಪಿಎಂಸಿ ದರ: ಟೊಮೆಟೊ ₹1,800 ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್, ಮೆಕ್ಕೆಜೋಳ ₹2,150. ಹವಾಮಾನ: ಗರಿಷ್ಠ 31 ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್, ಒಣ ಹವೆ, ಮಳೆಯ ಸಾಧ್ಯತೆ ಶೇ. 10.'
          : isHi
          ? 'आज का बेलगावी मंडी भाव: टमाटर ₹1,800 प्रति क्विंटल, मक्का ₹2,150। मौसम: 31 डिग्री अधिकतम, शुष्क आसमान, बारिश की संभावना 10%।'
          : 'Today\'s Belagavi Mandi rates: Tomato ₹1,800/quintal, Maize ₹2,150/quintal. Weather: High 31°C, clear sky, 10% precipitation chance.',
        nextSteps: 'Check Agri Intelligence',
      };

    case '4':
      return {
        key: '4',
        action: 'HUMAN_SUPPORT',
        responsePrompt: isKn
          ? 'ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್ (ಉಚಿತ ಸಹಾಯವಾಣಿ 1800-180-1551) ಸಂಪರ್ಕಿಸಲಾಗುತ್ತಿದೆ. ಕೃಷಿ ಅಧಿಕಾರಿಗಳ ಲಭ್ಯತೆಯ ಸಮಯ: ಬೆಳಗ್ಗೆ 6 ರಿಂದ ರಾತ್ರಿ 10 ರವರೆಗೆ.'
          : isHi
          ? 'किसान कॉल सेंटर (टोल-फ्री 1800-180-1551) से जोड़ा जा रहा है। कृषि विशेषज्ञों का समय: सुबह 6 से रात 10 बजे तक।'
          : 'Connecting to Kisan Call Centre (Toll-Free 1800-180-1551). Agricultural specialists are available from 6:00 AM to 10:00 PM.',
        nextSteps: 'Direct Dial 1800-180-1551',
      };

    default:
      return {
        key,
        action: 'UNKNOWN',
        responsePrompt: isKn 
          ? 'ತಪ್ಪಾದ ಕೀಲಿ. ದಯವಿಟ್ಟು 1, 2, 3 ಅಥವಾ 4 ಒತ್ತಿ.' 
          : isHi 
          ? 'अमान्य विकल्प। कृपया 1, 2, 3 या 4 दबाएं।' 
          : 'Invalid choice. Please press 1, 2, 3, or 4.',
      };
  }
}

/**
 * Update outbound notification consent
 */
export function setOutboundConsent(farmerId, consent) {
  outboundCallConsentStore.set(farmerId || 'default-farmer', Boolean(consent));
  return {
    farmerId: farmerId || 'default-farmer',
    outboundCallsConsent: Boolean(consent),
    updatedAt: new Date().toISOString(),
  };
}

export function getOutboundConsent(farmerId) {
  return {
    farmerId: farmerId || 'default-farmer',
    outboundCallsConsent: outboundCallConsentStore.get(farmerId || 'default-farmer') ?? true,
  };
}
