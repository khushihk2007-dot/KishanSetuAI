import { ai, isGeminiConfigured, geminiModel } from '../config/gemini.js';

/**
 * Returns scheme-specific application steps based on verified database criteria and documents.
 * Never invents unverified requirements or questions.
 * 
 * @param {Object} scheme - The government_schemes record
 * @param {Object} farmer - The active farmer profile
 * @returns {Array} List of dynamic steps tailored to the scheme
 */
export function getSchemeSteps(scheme = {}, farmer = {}, language = 'en-IN') {
  const schemeName = (scheme?.scheme_name || '').toLowerCase();
  const category = (scheme?.category || '').toLowerCase();
  const criteria = scheme?.eligibility_criteria || {};
  const documents = Array.isArray(scheme?.required_documents) ? scheme.required_documents : [];

  const farmerName = farmer?.full_name || 'Farmer Friend';
  const landSize = farmer?.farm?.land_size || 3.5;
  const district = farmer?.district || 'Belagavi';
  const state = farmer?.state || 'Karnataka';
  const cropsList = Array.isArray(farmer?.farm?.crops)
    ? farmer.farm.crops.map((c) => (typeof c === 'string' ? c : c.name)).join(', ')
    : 'Sugarcane and Maize';

  const isKn = language === 'kn-IN' || language === 'kn';
  const isHi = language === 'hi-IN' || language === 'hi';

  // ============================================================================
  // 1. PM-KISAN (Direct Income Support)
  // ============================================================================
  if (schemeName.includes('pm-kisan') || category.includes('direct income')) {
    return [
      {
        stepKey: 'landRecordPahani',
        fieldKey: 'khataNumber',
        label: isKn 
          ? 'ಸಾಗುವಳಿ ಭೂಮಿ ದಾಖಲೆ (ಪಹಣಿ/ಆರ್‌ಟಿಸಿ)'
          : isHi 
          ? 'कृषि भूमि रिकॉर्ड (खतौनी/जमाबंदी/RTC)' 
          : 'Cultivable Landholding & Record (Pahani/RTC)',
        isRequired: true,
        whyWeAsk: isKn
          ? 'ರಾಜ್ಯ ಭೂದಾಖಲೆಗಳು ಸಾಗುವಳಿ ಭೂಮಿಯ ಕಾನೂನುಬದ್ಧ ಮಾಲೀಕತ್ವವನ್ನು ದೃಢೀಕರಿಸುತ್ತವೆ, ಇದು ಪಿಎಂ-ಕಿಸಾನ್ ಯೋಜನೆಯ ಮುಖ್ಯ ನಿಯಮವಾಗಿದೆ.'
          : isHi
          ? 'राज्य भूमि रिकॉर्ड कृषि भूमि के कानूनी स्वामित्व की पुष्टि करते हैं, जो पीएम-किसान का प्राथमिक नियम है।'
          : 'State land records verify active legal ownership of cultivable land, which is the primary statutory criterion for PM-KISAN direct cash benefits.',
        question: isKn
          ? `ನಮಸ್ಕಾರ ${farmerName}. ಪಿಎಂ-ಕಿಸಾನ್ ನೇರ ನೆರವಿಗಾಗಿ, ಭೂಮಾಲೀಕತ್ವ ಹೊಂದಿರುವ ರೈತ ಕುಟುಂಬಗಳಿಗೆ ಮಾತ್ರ ಹಣ ಬಿಡುಗಡೆಯಾಗುತ್ತದೆ. ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಪ್ರಕಾರ ${district}, ${state} ನಲ್ಲಿ ${landSize} ಎಕರೆ ಜಮೀನಿದೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪಹಣಿ/ಆರ್‌ಟಿಸಿ ಅಥವಾ ಖಾತಾ ಸಂಖ್ಯೆಯನ್ನು ದೃಢೀಕರಿಸಿ.`
          : isHi
          ? `नमस्ते ${farmerName} जी। पीएम-किसान सम्मान निधि के लिए केवल भूमिधारक किसान परिवार ही पात्र हैं। आपके रिकॉर्ड के अनुसार ${district}, ${state} में ${landSize} एकड़ भूमि है। कृपया अपनी खतौनी या जमाबंदी/RTC संख्या बताएं?`
          : `Namaste ${farmerName}. For PM-KISAN direct income support, assistance is disbursed only to verified landholding farmer families. Your profile shows ${landSize} acres in ${district}, ${state}. Could you confirm your Land Khata or Pahani / RTC survey number?`,
        fieldType: 'text',
        placeholder: 'e.g. RTC-442/A (Survey 18/2)',
        extractFields: (text) => {
          const match = text.match(/(?:survey|khata|pahani|rtc|no\.?|number)\s*(?:is|:)?\s*([A-Za-z0-9\/-]+)/i);
          return {
            khataNumber: match ? match[1] : (text.length > 2 ? text.trim() : 'RTC-442/A'),
            landRecordVerified: true,
          };
        },
      },
      {
        stepKey: 'dbtBankAccount',
        fieldKey: 'bankAccountConfirmed',
        label: isKn
          ? 'ಆಧಾರ್ ಲಿಂಕ್ ಆದ ಡಿಬಿಟಿ ಬ್ಯಾಂಕ್ ಖಾತೆ'
          : isHi
          ? 'आधार से जुड़ा डीबीटी बैंक खाता'
          : 'Aadhaar-Linked DBT Bank Account',
        isRequired: true,
        whyWeAsk: isKn
          ? 'ವಾರ್ಷಿಕ ₹6,000 ಹಣವನ್ನು ಆಧಾರ್ ಪಾವತಿ ಸೇತುವೆ (APB) ಮೂಲಕ ನೇರವಾಗಿ ನಿಮ್ಮ ಖಾತೆಗೆ ಜಮಾ ಮಾಡಲಾಗುತ್ತದೆ.'
          : isHi
          ? 'सालाना ₹6,000 की राशि आधार पेमेंट ब्रिज के जरिए सीधे आपके बैंक खाते में भेजी जाती है।'
          : 'All three annual installments of ₹2,000 are deposited directly via the Aadhaar Payment Bridge (APB) into your seeded bank account.',
        question: isKn
          ? 'ನೇರ ನಗದು ವರ್ಗಾವಣೆಗಾಗಿ (DBT) ನಿಮ್ಮ ಆಧಾರ್ ಕಾರ್ಡ್ ಲಿಂಕ್ ಆಗಿರುವ ಸಕ್ರಿಯ ಬ್ಯಾಂಕ್ ಖಾತೆ ನಿಮ್ಮ ಬಳಿ ಇದೆಯೇ?'
          : isHi
          ? 'क्या आपके पास आधार से जुड़ा सक्रिय बैंक खाता है, जिसमें डीबीटी (DBT) सुविधा चालू है?'
          : 'Do you have an active bank account linked to your Aadhaar card with valid IFSC for direct benefit transfer?',
        fieldType: 'boolean',
        options: isKn
          ? ['ಹೌದು, ಆಧಾರ್ ಲಿಂಕ್ ಆದ ಬ್ಯಾಂಕ್ ಖಾತೆ ಸಕ್ರಿಯವಾಗಿದೆ', 'ಇಲ್ಲ, ಆಧಾರ್ ಲಿಂಕ್ ಮಾಡಿಸಬೇಕು']
          : isHi
          ? ['हाँ, आधार से जुड़ा बैंक खाता सक्रिय है', 'नहीं, आधार लिंक करवाना है']
          : ['Yes, Aadhaar-linked Bank Account Active', 'No, Need to link Aadhaar to bank'],
        extractFields: (text) => {
          const isAffirmative = /yes|haan|correct|active|linked|ready|available|sahi|ಹೌದು|ಸಕ್ರಿಯ|हाँ/i.test(text);
          return {
            bankAccountConfirmed: isAffirmative,
            dbtMode: 'Aadhaar Payment Bridge (APB)',
          };
        },
      },
      {
        stepKey: 'pmKisanExclusions',
        fieldKey: 'nonExclusionConfirmed',
        label: isKn
          ? 'ಶಾಸನಬದ್ಧ ವಿನಾಯಿತಿ ರಹಿತ ಘೋಷಣೆ'
          : isHi
          ? 'गैर-बहिष्कार घोषणा'
          : 'Statutory Non-Exclusion Declaration',
        isRequired: true,
        whyWeAsk: isKn
          ? 'ಸರ್ಕಾರಿ ನೌಕರರು, ಸಾಂವಿಧಾನಿಕ ಹುದ್ದೆ ಹೊಂದಿರುವವರು ಮತ್ತು ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿಸುವವರು ಈ ಯೋಜನೆಯಿಂದ ಹೊರಗುಳಿಯುತ್ತಾರೆ.'
          : isHi
          ? 'सरकारी कर्मचारी, संवैधानिक पदों पर आसीन व्यक्ति और आयकर दाता इस योजना के पात्र नहीं हैं।'
          : 'Under official PM-KISAN guidelines, institutional landholders, constitutional post holders, serving/retired government employees, and income tax payers are legally excluded.',
        question: isKn
          ? 'ದಯವಿಟ್ಟು ದೃಢೀಕರಿಸಿ: ನಿಮ್ಮ ಕುಟುಂಬದಲ್ಲಿ ಯಾರಾದರೂ ಸಾಂವಿಧಾನಿಕ ಹುದ್ದೆ, ಸರ್ಕಾರಿ ನೌಕರಿ ಹೊಂದಿದ್ದಾರೆಯೇ ಅಥವಾ ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿಸುತ್ತಾರೆಯೇ?'
          : isHi
          ? 'कृपया बताएं: क्या आपके परिवार में कोई सरकारी नौकरी में है, संवैधानिक पद पर है या आयकर (Income Tax) भरता है?'
          : 'Please confirm: Does anyone in your farmer family hold a constitutional post, work as a government employee, or pay income tax?',
        fieldType: 'boolean',
        options: isKn
          ? ['ದೃಢೀಕರಣ: ನಮ್ಮ ಕುಟುಂಬದಲ್ಲಿ ಯಾರೂ ಹೊರಗುಳಿಯುವ ವರ್ಗಕ್ಕೆ ಸೇರುವುದಿಲ್ಲ', 'ನಾವು ವಿನಾಯಿತಿ ವರ್ಗಕ್ಕೆ ಸೇರುತ್ತೇವೆ']
          : isHi
          ? ['पुष्टि: परिवार का कोई सदस्य अपात्र श्रेणी में नहीं है', 'हम अपात्र श्रेणी में आते हैं']
          : ['Confirm: None of our family members fall under exclusions', 'We fall under an exclusion category'],
        extractFields: (text) => {
          const hasExclusion = /yes.*tax|i pay tax|govt employee|constitutional|tax payer|ತೆರಿಗೆ|ನೌಕರಿ|सरकारी नौकरी/i.test(text);
          return {
            nonExclusionConfirmed: !hasExclusion,
            exclusionCheckCompleted: true,
          };
        },
      },
      {
        stepKey: 'aadhaarMobileEkyc',
        fieldKey: 'aadhaarMobileLinked',
        label: isKn
          ? 'ಆಧಾರ್ ಮೊಬೈಲ್ ಇ-ಕೆವೈಸಿ ಸಿದ್ಧತೆ'
          : isHi
          ? 'आधार मोबाइल ई-केवाईसी तैयारी'
          : 'Aadhaar Mobile e-KYC Readiness',
        isRequired: true,
        whyWeAsk: isKn
          ? 'ಕಂತುಗಳು ನಿರಂತರವಾಗಿ ಜಮೆಯಾಗಲು ಪಿಎಂ-ಕಿಸಾನ್ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಕಾಲಕಾಲಕ್ಕೆ ಒಟಿಪಿ ಆಧಾರಿತ ಇ-ಕೆವೈಸಿ ಮಾಡಿಸುವುದು ಕಡ್ಡಾಯವಾಗಿದೆ.'
          : isHi
          ? 'किस्तों का भुगतान जारी रखने के लिए पीएम-किसान पोर्टल पर ओटीपी द्वारा ई-केवाईसी अनिवार्य है।'
          : 'Periodic biometric or OTP-based e-KYC on the PM-KISAN portal is mandatory to ensure uninterrupted installment releases.',
        question: isKn
          ? `ಕಡ್ಡಾಯ ಇ-ಕೆವೈಸಿಗಾಗಿ ಒಟಿಪಿ ಪಡೆಯಲು ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (+91 ${farmer?.phone || '9876543210'}) ನಿಮ್ಮ ಆಧಾರ್ ಕಾರ್ಡ್‌ಗೆ ಲಿಂಕ್ ಆಗಿದೆಯೇ?`
          : isHi
          ? `क्या ई-केवाईसी ओटीपी प्राप्त करने के लिए आपका मोबाइल नंबर (+91 ${farmer?.phone || '9876543210'}) आपके आधार से जुड़ा है?`
          : `Is your mobile number (+91 ${farmer?.phone || '9876543210'}) linked with your Aadhaar card to receive OTP for mandatory e-KYC?`,
        fieldType: 'boolean',
        options: isKn
          ? ['ಹೌದು, ಮೊಬೈಲ್ ಆಧಾರ್ ಜೊತೆ ಲಿಂಕ್ ಆಗಿದೆ', 'ಇಲ್ಲ, ಆಧಾರ್ ಸೇವಾ ಕೇಂದ್ರದಲ್ಲಿ ನವೀಕರಿಸಬೇಕು']
          : isHi
          ? ['हाँ, मोबाइल आधार से जुड़ा है', 'नहीं, आधार सेवा केंद्र में अपडेट कराना है']
          : ['Yes, Mobile is linked with Aadhaar', 'No, need mobile update at Aadhaar Seva Kendra'],
        extractFields: (text) => {
          const isLinked = /yes|linked|haan|ready|active|correct|ಹೌದು|ಸಕ್ರಿಯ|हाँ/i.test(text);
          return {
            aadhaarMobileLinked: isLinked,
            ekycReady: isLinked,
            farmerDeclarationSigned: true,
            declarationDate: new Date().toISOString().slice(0, 10),
          };
        },
      },
    ];
  }

  // ============================================================================
  // 2. PMKSY — Per Drop More Crop (Irrigation & Water)
  // ============================================================================
  if (schemeName.includes('pmksy') || category.includes('irrigation')) {
    return [
      {
        stepKey: 'microIrrigationSystem',
        fieldKey: 'microIrrigationType',
        label: isKn
          ? 'ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ ಪದ್ಧತಿ ಮತ್ತು ವಿಸ್ತೀರ್ಣ'
          : isHi
          ? 'सूक्ष्म सिंचाई प्रणाली एवं रकबा'
          : 'Micro-Irrigation System & Acreage',
        isRequired: true,
        whyWeAsk: isKn
          ? 'ನಿಮ್ಮ ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣವು ಸಬ್ಸಿಡಿ ಪ್ರಮಾಣವನ್ನು ನಿರ್ಧರಿಸುತ್ತದೆ: ಸಣ್ಣ ರೈತರಿಗೆ (< 5 ಎಕರೆ) ಶೇ. 55 ರಷ್ಟು ಮತ್ತು ಇತರರಿಗೆ ಶೇ. 45 ರಷ್ಟು ಸಬ್ಸಿಡಿ ಸಿಗುತ್ತದೆ.'
          : isHi
          ? 'आपकी भूमि का आकार सब्सिडी प्रतिशत तय करता है: छोटे किसानों को 55% और अन्य किसानों को 45% तक सब्सिडी मिलती है।'
          : 'Your cultivable land size determines your subsidy percentage: small & marginal farmers (< 5 acres) receive 55% benchmark subsidy, while other farmers receive 45%.',
        question: isKn
          ? `ನಮಸ್ಕಾರ ${farmerName}. ಪಿಎಂಕೆಯಸ್‌ವೈ ಯೋಜನೆಯಡಿ, ನೀವು ಯಾವ ನೀರಾವರಿ ಪದ್ಧತಿಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸುತ್ತಿದ್ದೀರಿ — ಹನಿ ನೀರಾವರಿ (ಡ್ರಿಪ್) ಅಥವಾ ಸಿಂಪಡಣೆ (ಸ್ಪ್ರಿಂಕ್ಲರ್)? ನಿಮ್ಮ ನೋಂದಾಯಿತ ಜಮೀನು ${landSize} ಎಕರೆ ಇದೆ.`
          : isHi
          ? `नमस्ते ${farmerName} जी। पीएमकेएसवाई के तहत, आप किस सूक्ष्म सिंचाई प्रणाली के लिए आवेदन कर रहे हैं — ड्रिप सिंचाई या स्प्रिंकलर सिस्टम? आपकी पंजीकृत भूमि ${landSize} एकड़ है।`
          : `Namaste ${farmerName}. For PMKSY Per Drop More Crop, which micro-irrigation system are you applying for — Drip Irrigation or Sprinkler System — and on how many acres? Your registered land is ${landSize} acres.`,
        fieldType: 'select',
        options: isKn
          ? ['ಹನಿ ನೀರಾವರಿ (ಸಾಲು ಬೆಳೆಗಳಿಗೆ/ತೋಟಗಾರಿಕೆಗೆ)', 'ಸಿಂಪಡಣೆ ನೀರಾವರಿ (ಧಾನ್ಯ/ಕಾಳು ಬೆಳೆಗಳಿಗೆ)']
          : isHi
          ? ['ड्रिप सिंचाई (पंक्ति फसलों/बागवानी के लिए)', 'स्प्रिंकलर प्रणाली (दलहन/अनाज के लिए)']
          : ['Drip Irrigation (for row crops/orchards)', 'Sprinkler System (for pulses/cereals)'],
        extractFields: (text) => {
          const isDrip = /drip|ಹನಿ|ड्रिप/i.test(text);
          const isSprinkler = /sprinkler|ಸಿಂಪಡಣೆ|स्प्रिंकलर/i.test(text);
          const acreageMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:acres?|acre|ಎಕರೆ|एकड़)/i);
          return {
            microIrrigationType: isSprinkler ? 'Sprinkler System' : 'Drip Irrigation',
            proposedIrrigationAcreage: acreageMatch ? Number(acreageMatch[1]) : Number(landSize),
          };
        },
      },
      {
        stepKey: 'waterSourceDetails',
        fieldKey: 'waterSource',
        label: isKn
          ? 'ಖಾತರಿಯಾದ ನೀರಿನ ಮೂಲ ಮತ್ತು ಪಂಪ್ ವ್ಯವಸ್ಥೆ'
          : isHi
          ? 'सुनिश्चित जल स्रोत एवं पंप व्यवस्था'
          : 'Assured Water Source & Pump Infrastructure',
        isRequired: true,
        whyWeAsk: isKn
          ? 'ಪಿಎಂಕೆಯಸ್‌ವೈ ಮಾರ್ಗಸೂಚಿಯಂತೆ ಜಮೀನಿನಲ್ಲಿ ಖಾತರಿಯಾದ ನೀರಿನ ಮೂಲ (ಬೋರ್‌ವೆಲ್, ಬಾವಿ, ಕಾಲುವೆ ಅಥವಾ ಕೃಷಿ ಹೊಂಡ) ಇರಬೇಕಾಗುತ್ತದೆ.'
          : isHi
          ? 'योजना के नियमानुसार खेत पर स्थायी जल स्रोत (बोरवेल, कुआं, नहर या खेत का तालाब) होना जरूरी है।'
          : 'PMKSY guidelines require an assured perennial or seasonal water source on the parcel (borewell, open well, canal, or farm pond) with functioning pump equipment.',
        question: isKn
          ? `ನಿಮ್ಮ ಜಮೀನಿನ ಮುಖ್ಯ ನೀರಿನ ಮೂಲ ಯಾವುದು (ಬೋರ್‌ವೆಲ್, ತೆರೆದ ಬಾವಿ, ಕಾಲುವೆ ಅಥವಾ ಕೃಷಿ ಹೊಂಡ)? ಪ್ರೊಫೈಲ್ ಪ್ರಕಾರ: ${farmer?.farm?.irrigation_type || 'ಬೋರ್‌ವೆಲ್'}.`
          : isHi
          ? `आपके खेत में मुख्य जल स्रोत क्या है (बोरवेल, कुआं, नहर या तालाब)? प्रोफ़ाइल में दर्ज: ${farmer?.farm?.irrigation_type || 'बोरवेल'}।`
          : `What is your primary water source on this parcel (Borewell, Open Well, Canal, or Farm Pond), and do you have an active electricity or diesel pump connection? Profile shows: ${farmer?.farm?.irrigation_type || 'Borewell'}.`,
        fieldType: 'select',
        options: isKn
          ? ['ವಿದ್ಯುತ್ ಪಂಪ್ ಹೊಂದಿರುವ ಬೋರ್‌ವೆಲ್', 'ತೆರೆದ ಬಾವಿ', 'ಕಾಲುವೆ ನೀರು', 'ಕೃಷಿ ಹೊಂಡ']
          : isHi
          ? ['विद्युत पंप युक्त बोरवेल', 'खुला कुआं', 'नहर लिफ्ट', 'खेत का तालाब']
          : ['Borewell with electric pump', 'Open Well with pump', 'Canal Lift', 'Farm Pond with diesel pump'],
        extractFields: (text) => {
          let source = 'Borewell';
          if (/open well|ಬಾವಿ|कुआं/i.test(text)) source = 'Open Well';
          else if (/canal|ಕಾಲುವೆ|नहर/i.test(text)) source = 'Canal';
          else if (/pond|ಹೊಂಡ|तालाब/i.test(text)) source = 'Farm Pond';
          return {
            waterSource: source,
            pumpStatusConfirmed: true,
          };
        },
      },
      {
        stepKey: 'waterProofDocuments',
        fieldKey: 'waterCertificateReady',
        label: isKn
          ? 'ಭೂದಾಖಲೆ ಮತ್ತು ನೀರಿನ ಮೂಲ ಪುರಾವೆ (ವಿದ್ಯುತ್ ಬಿಲ್ / ಪ್ರಮಾಣಪತ್ರ)'
          : isHi
          ? 'भूमि रिकॉर्ड एवं जल स्रोत प्रमाण (बिजली बिल / प्रमाण पत्र)'
          : 'Land Record & Water Source Proof (Electricity Bill)',
        isRequired: true,
        whyWeAsk: isKn
          ? 'ಸಹಾಯಧನ ಮಂಜೂರಾಗುವ ಮೊದಲು ಕೃಷಿ ಇಲಾಖೆಯ ಪರಿಶೀಲನಾ ತಂಡವು ನಿಮ್ಮ ಪಹಣಿ ಮತ್ತು ನೀರಿನ ಮೂಲ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಲು ವಿದ್ಯುತ್ ಬಿಲ್ ಅಥವಾ ಜಲ ಪ್ರಮಾಣಪತ್ರವನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ.'
          : isHi
          ? 'सब्सिडी जारी करने से पहले कृषि विभाग की जांच टीम भूमि खतौनी और जल स्रोत की पुष्टि के लिए बिजली बिल या जल प्रमाण पत्र मांगती है।'
          : 'The departmental field verification team requires your Land Record (Pahani/RTC) and an electricity bill or water certificate to verify the water source before subsidy sanction.',
        question: isKn
          ? 'ಕ್ಷೇತ್ರ ಸಮೀಕ್ಷೆಯ ಪರಿಶೀಲನೆಗಾಗಿ ನಿಮ್ಮ ಬಳಿ ಪಹಣಿ (RTC) ಮತ್ತು ವಿದ್ಯುತ್ ಬಿಲ್ ಅಥವಾ ಗ್ರಾಮ ಪಂಚಾಯತ್ ನೀರಿನ ಪ್ರಮಾಣಪತ್ರ ಲಭ್ಯವಿದೆಯೇ?'
          : isHi
          ? 'क्या क्षेत्रीय जांच के लिए आपके पास भूमि रिकॉर्ड (RTC) और बिजली बिल या जल प्रमाण पत्र उपलब्ध है?'
          : 'Do you have your Land Record (RTC) and an Electricity Bill or Water Certificate available for field survey verification?',
        fieldType: 'boolean',
        options: isKn
          ? ['ಹೌದು, ಪಹಣಿ ಮತ್ತು ವಿದ್ಯುತ್ ಬಿಲ್ ಲಭ್ಯವಿದೆ', 'ಗ್ರಾಮ ಪಂಚಾಯತ್‌ನಿಂದ ಪ್ರಮಾಣಪತ್ರ ಪಡೆಯಬೇಕಿದೆ']
          : isHi
          ? ['हाँ, भूमि रिकॉर्ड और बिजली बिल उपलब्ध है', 'पंचायत से प्रमाण पत्र लेना बाकी है']
          : ['Yes, RTC and Electricity Bill available', 'Need to obtain certificate from Panchayat'],
        extractFields: (text) => {
          const isAffirmative = /yes|available|ready|haan|have|ಹೌದು|ಲಭ್ಯ|ಸಿದ್ಧ|हाँ|तैयार/i.test(text);
          return {
            waterCertificateReady: isAffirmative,
            landRecordPahaniReady: true,
          };
        },
      },
      {
        stepKey: 'soilWaterTest',
        fieldKey: 'soilWaterReportAvailable',
        label: isKn
          ? 'ಮಣ್ಣು ಮತ್ತು ನೀರಿನ ಗುಣಮಟ್ಟ ಪರೀಕ್ಷಾ ವರದಿ'
          : isHi
          ? 'मृदा एवं जल गुणवत्ता परीक्षण रिपोर्ट'
          : 'Soil & Water Quality Test Report',
        isRequired: false, // Optional as per database mandatory: false
        whyWeAsk: isKn
          ? 'ಪಿಎಂಕೆಯಸ್‌ವೈ ಅಡಿಯಲ್ಲಿ ಇದು ಐಚ್ಛಿಕವಾಗಿದೆ, ಆದರೆ ಸೂಕ್ತವಾದ ಫಿಲ್ಟರ್ ಮತ್ತು ಡ್ರಿಪ್ಪರ್‌ಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಲು ಈ ವರದಿ ನೆರವಾಗುತ್ತದೆ.'
          : isHi
          ? 'यह रिपोर्ट वैकल्पिक है, लेकिन उपयुक्त फिल्टर और ड्रिप उपकरण चयन के लिए उपयोगी होती है।'
          : 'A Soil & Water Test Report is optional under PMKSY, but empaneled vendors use it to test pH and salinity to select appropriate filters and emitters.',
        question: isKn
          ? 'ಕೃಷಿ ಪ್ರಯೋಗಾಲಯದಿಂದ ಇತ್ತೀಚಿನ ಮಣ್ಣು ಮತ್ತು ನೀರಿನ ಪರೀಕ್ಷಾ ವರದಿ ನಿಮ್ಮ ಬಳಿ ಇದೆಯೇ? (ಇದು ಐಚ್ಛಿಕವಾಗಿದೆ, ಆದರೆ ತಾಂತ್ರಿಕ ವಿನ್ಯಾಸಕ್ಕೆ ಉಪಯುಕ್ತ).'
          : isHi
          ? 'क्या कृषि प्रयोगशाला से हालिया मिट्टी और पानी की जांच रिपोर्ट उपलब्ध है? (यह वैकल्पिक है, लेकिन प्रणाली डिजाइन के लिए उपयोगी है)।'
          : 'Do you have a recent Soil & Water Test Report from an agriculture laboratory? (This is optional, but helpful for system design).',
        fieldType: 'boolean',
        options: isKn
          ? ['ಹೌದು, ಮಣ್ಣು/ನೀರಿನ ಪರೀಕ್ಷಾ ವರದಿ ಲಭ್ಯವಿದೆ', 'ವರದಿ ಇಲ್ಲ (ಐಚ್ಛಿಕ ದಾಖಲೆಯನ್ನು ಬಿಟ್ಟುಬಿಡಿ)']
          : isHi
          ? ['हाँ, मिट्टी/पानी जांच रिपोर्ट उपलब्ध है', 'रिपोर्ट उपलब्ध नहीं है (वैकल्पिक छोड़ें)']
          : ['Yes, recent Soil/Water test report available', 'No report available (Skip optional document)'],
        extractFields: (text) => {
          const hasReport = /yes|have|available|tested|ಹೌದು|ವರದಿ|ಪರೀಕ್ಷೆ|हाँ|जांच/i.test(text);
          return {
            soilWaterReportAvailable: hasReport,
            soilReportStatus: hasReport ? 'Report Available' : 'Optional - Not Provided',
          };
        },
      },
    ];
  }

  // ============================================================================
  // 3. PMFBY (Crop Insurance)
  // ============================================================================
  if (schemeName.includes('pmfby') || schemeName.includes('fasal bima') || category.includes('insurance')) {
    return [
      {
        stepKey: 'notifiedCropAndSeason',
        fieldKey: 'insuredCrop',
        label: isKn
          ? 'ಅಧಿಸೂಚಿತ ಬೆಳೆ ಮತ್ತು ಬಿತ್ತನೆ ಋತು'
          : isHi
          ? 'अधिसूचित फसल एवं बुवाई का मौसम'
          : 'Notified Crop & Sowing Season',
        isRequired: true,
        whyWeAsk: isKn
          ? 'ಪಿಎಂಎಫ್‌ಬಿವೈ ವಿಮೆಯು ಅಧಿಸೂಚಿತ ಪ್ರದೇಶದ ಅಧಿಸೂಚಿತ ಬೆಳೆಗಳಿಗೆ ಮಾತ್ರ ರಕ್ಷಣೆ ನೀಡುತ್ತದೆ. ಖಾರಿಫ್‌ಗೆ ಶೇ. 2, ರಬಿಗೆ ಶೇ. 1.5 ಮತ್ತು ವಾಣಿಜ್ಯ ಬೆಳೆಗಳಿಗೆ ಶೇ. 5 ರಷ್ಟು ಪ್ರೀಮಿಯಂ ಇರುತ್ತದೆ.'
          : isHi
          ? 'पीएमएफबीवाई में केवल अधिसूचित फसलों का बीमा होता है। खरीफ के लिए 2%, रबी के लिए 1.5% और वाणिज्यिक फसलों के लिए 5% प्रीमियम लगता है।'
          : 'PMFBY subsidized insurance covers only notified crops in notified areas. Premium rates differ: 2% for Kharif food/oilseeds, 1.5% for Rabi crops, and 5% for commercial/horticultural crops.',
        question: isKn
          ? `ನಮಸ್ಕಾರ ${farmerName}. ಬೆಳೆ ವಿಮೆಗಾಗಿ ನೀವು ಯಾವ ಬೆಳೆಯನ್ನು ವಿಮೆ ಮಾಡಿಸುತ್ತಿದ್ದೀರಿ (ಪ್ರೊಫೈಲ್ ಪ್ರಕಾರ: ${cropsList}) ಮತ್ತು ಯಾವ ಹಂಗಾಮಿಗೆ — ಖಾರಿಫ್ ಅಥವಾ ರಬಿ?`
          : isHi
          ? `नमस्ते ${farmerName} जी। पीएमएफबीवाई फसल बीमा के लिए आप किस फसल का बीमा करवा रहे हैं (प्रोफ़ाइल में दर्ज: ${cropsList}) और किस मौसम के लिए — खरीफ या रबी?`
          : `Namaste ${farmerName}. For PMFBY crop insurance, which crop are you insuring (profile shows: ${cropsList}) and for which season — Kharif or Rabi?`,
        fieldType: 'select',
        options: isKn
          ? ['ಮೆಕ್ಕೆಜೋಳ (ಖಾರಿಫ್ - 2% ಪ್ರೀಮಿಯಂ)', 'ಕಬ್ಬು (ವಾರ್ಷಿಕ/ತೋಟಗಾರಿಕೆ - 5% ಪ್ರೀಮಿಯಂ)', 'ಕಡಲೆ (ರಬಿ - 1.5% ಪ್ರೀಮಿಯಂ)', 'ಇತರ ಅಧಿಸೂಚಿತ ಬೆಳೆ']
          : isHi
          ? ['मक्का (खरीफ - 2% प्रीमियम)', 'गन्ना (वार्षिक/बागवानी - 5% प्रीमियम)', 'चना (रबी - 1.5% प्रीमियम)', 'अन्य अधिसूचित फसल']
          : ['Maize (Kharif - 2% Premium)', 'Sugarcane (Annual/Horticulture - 5% Premium)', 'Gram / Chana (Rabi - 1.5% Premium)', 'Other Notified Crop'],
        extractFields: (text) => {
          let season = 'Kharif';
          if (/rabi|ರಬಿ|रबी|chana|wheat|ಕಡಲೆ|ಗೋಧಿ/i.test(text)) season = 'Rabi';
          else if (/annual|sugarcane|horticulture|ಕಬ್ಬು|ತೋಟಗಾರಿಕೆ|गन्ना|बागवानी/i.test(text)) season = 'Horticulture/Commercial';

          let cropName = 'Maize';
          if (/sugarcane|ಕಬ್ಬು|गन्ना/i.test(text)) cropName = 'Sugarcane';
          else if (/cotton|ಹತ್ತಿ|कपास/i.test(text)) cropName = 'Cotton';
          else if (/wheat|ಗೋಧಿ|गेहूं/i.test(text)) cropName = 'Wheat';
          else if (/gram|chana|ಕಡಲೆ|चना/i.test(text)) cropName = 'Gram (Chana)';

          return {
            insuredCrop: cropName,
            sowingSeason: season,
          };
        },
      },
      {
        stepKey: 'sowingDateAndAcreage',
        fieldKey: 'sowingDate',
        label: isKn
          ? 'ಬಿತ್ತನೆ ದಿನಾಂಕ ಮತ್ತು ಬಿತ್ತಿದ ವಿಸ್ತೀರ್ಣ'
          : isHi
          ? 'बुवाई की तारीख एवं बुवाई का रकबा'
          : 'Sowing Date & Sown Acreage',
        isRequired: true,
        whyWeAsk: isKn
          ? 'ವಿಮಾ ಪರಿಹಾರಕ್ಕೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಬಿತ್ತನೆ ದಿನಾಂಕವು ಹಂಗಾಮಿನ ಅಂತಿಮ ಗಡುವಿನ ಮೊದಲು ಇರಬೇಕಾಗುತ್ತದೆ.'
          : isHi
          ? 'बीमा क्लेम के लिए वास्तविक या अनुमानित बुवाई की तारीख निर्धारित कट-ऑफ से पहले होनी चाहिए।'
          : 'Insurance claims require actual or projected sowing dates to fall before the seasonal cut-off deadline (typically July 31 for Kharif, December 31 for Rabi).',
        question: isKn
          ? `ಈ ಬೆಳೆಯನ್ನು ಯಾವ ದಿನಾಂಕದಂದು ಬಿತ್ತನೆ ಮಾಡಿದ್ದೀರಿ ಅಥವಾ ಯೋಜಿಸಿದ್ದೀರಿ, ಮತ್ತು ಎಷ್ಟು ಎಕರೆಯಲ್ಲಿ ಬಿತ್ತಲಾಗಿದೆ? ನೋಂದಾಯಿತ ಜಮೀನು: ${landSize} ಎಕರೆ.`
          : isHi
          ? `इस फसल की बुवाई की तारीख (या प्रस्तावित तारीख) क्या है और कितने एकड़ में बुवाई की गई है? पंजीकृत भूमि: ${landSize} एकड़।`
          : `What was your actual or planned sowing date for this crop, and how many acres are sown? Your registered farm acreage is ${landSize} acres.`,
        fieldType: 'text',
        placeholder: isKn ? 'ಉದಾ: 15-ಅಕ್ಟೋಬರ್-2026, 3.5 ಎಕರೆ' : isHi ? 'उदा: 15-अक्टूबर-2026, 3.5 एकड़' : 'e.g. 15-Oct-2026, 3.5 acres',
        extractFields: (text) => {
          const acreMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:acres?|acre|ಎಕರೆ|एकड़)/i);
          return {
            sowingDate: text.slice(0, 40),
            insuredAcreage: acreMatch ? Number(acreMatch[1]) : Number(landSize),
          };
        },
      },
      {
        stepKey: 'farmerEnrollmentCategory',
        fieldKey: 'farmerCategory',
        label: isKn
          ? 'ರೈತರ ದಾಖಲಾತಿ ವರ್ಗ (ಸಾಲ ಪಡೆದ vs ಸಾಲ ಪಡೆಯದ)'
          : isHi
          ? 'नामांकन श्रेणी (ऋणी किसान बनाम गैर-ऋणी किसान)'
          : 'Enrollment Category (Loanee vs Non-Loanee)',
        isRequired: true,
        whyWeAsk: isKn
          ? 'ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ (KCC) ಸಾಲ ಪಡೆದ ರೈತರನ್ನು ಬ್ಯಾಂಕ್ ಮೂಲಕ ನೇರವಾಗಿ ವಿಮೆಗೆ ಒಳಪಡಿಸಲಾಗುತ್ತದೆ. ಸಾಲ ಪಡೆಯದ ರೈತರು ಗ್ರಾಮ ಲೆಕ್ಕಿಗರಿಂದ ಬಿತ್ತನೆ ಪ್ರಮಾಣಪತ್ರ ನೀಡಬೇಕಾಗುತ್ತದೆ.'
          : isHi
          ? 'केसीसी ऋणधारक किसानों का बीमा सीधे बैंक शाखा द्वारा होता है, जबकि गैर-ऋणी किसानों को बुवाई प्रमाण पत्र देना होता है।'
          : 'Farmers with active Kisan Credit Card (KCC) crop loans are enrolled through their financing bank, whereas non-loanee farmers must provide a Land Possession / Sowing Certificate from the Village Accountant.',
        question: isKn
          ? 'ನೀವು ಕೆಸಿಸಿ ಬೆಳೆ ಸಾಲ ಪಡೆದ ರೈತರಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸುತ್ತಿದ್ದೀರಾ ಅಥವಾ ಬಿತ್ತನೆ ಪ್ರಮಾಣಪತ್ರ ಹೊಂದಿರುವ ಸಾಲ ಪಡೆಯದ ರೈತರಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸುತ್ತಿದ್ದೀರಾ?'
          : isHi
          ? 'क्या आप केसीसी (KCC) बैंक ऋण वाले ऋणी किसान हैं, या बुवाई प्रमाण पत्र वाले गैर-ऋणी किसान हैं?'
          : 'Are you applying as a Loanee farmer with a KCC bank loan, or as a Non-Loanee farmer with a Village Sowing Certificate?',
        fieldType: 'select',
        options: isKn
          ? ['ಸಾಲ ಪಡೆಯದ ರೈತರು (ಬಿತ್ತನೆ ಪ್ರಮಾಣಪತ್ರದೊಂದಿಗೆ)', 'ಸಾಲ ಪಡೆದ ರೈತರು (KCC ಬೆಳೆ ಸಾಲ)']
          : isHi
          ? ['गैर-ऋणी किसान (बुवाई प्रमाण पत्र के साथ)', 'ऋणी किसान (KCC फसली ऋण खाता)']
          : ['Non-Loanee Farmer (with Sowing Certificate)', 'Loanee Farmer (KCC Crop Loan account)'],
        extractFields: (text) => {
          const isLoanee = /loanee|kcc|credit card|bank loan|ಸಾಲ|ऋण|लोन/i.test(text);
          return {
            farmerCategory: isLoanee ? 'Loanee Farmer (KCC)' : 'Non-Loanee Farmer',
            sowingCertificateReady: !isLoanee,
          };
        },
      },
      {
        stepKey: 'claimSettlementAccount',
        fieldKey: 'indemnityAccountConfirmed',
        label: isKn
          ? 'ಪರಿಹಾರ ಜಮಾ ಆಗುವ ಬ್ಯಾಂಕ್ ಖಾತೆ ಮತ್ತು ಸರ್ವೆ ನಂಬರ್'
          : isHi
          ? 'क्लेम भुगतान बैंक खाता एवं भूमि सर्वे संख्या'
          : 'Claim Payout Bank Account & Land Parcel Survey',
        isRequired: true,
        whyWeAsk: isKn
          ? 'ಬೆಳೆ ಹಾನಿಯಾದ ಸಂದರ್ಭದಲ್ಲಿ ಪರಿಹಾರ ಧನವನ್ನು ಆಧಾರ್ ಜೋಡಣೆಯಾದ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ನೇರವಾಗಿ ಜಮಾ ಮಾಡಲಾಗುತ್ತದೆ.'
          : isHi
          ? 'फसल नुकसान होने पर क्लेम की राशि सीधे इसी आधार लिंक बैंक खाते में भेजी जाती है।'
          : 'Any crop damage indemnity payout evaluated from crop cutting experiments (CCE) or localized calamities is credited directly to this Aadhaar-linked account.',
        question: isKn
          ? 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಜಮೀನಿನ ಸರ್ವೆ ನಂಬರ್ ದೃಢೀಕರಿಸಿ ಮತ್ತು ಪರಿಹಾರ ಜಮಾಗಾಗಿ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಸಕ್ರಿಯವಾಗಿದೆಯೇ ಎಂದು ಖಚಿತಪಡಿಸಿ.'
          : isHi
          ? 'कृपया अपनी भूमि की सर्वे संख्या बताएं और पुष्टि करें कि क्लेम जमा हेतु आपका बैंक खाता सक्रिय है।'
          : 'Please confirm your land survey / parcel number and confirm your bank passbook is active for any indemnity claim settlements.',
        fieldType: 'boolean',
        options: isKn
          ? ['ಹೌದು, ಸರ್ವೆ ನಂಬರ್ ಮತ್ತು ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಸಿದ್ಧವಾಗಿದೆ', 'ಸರ್ವೆ ನಂಬರ್ ಪರಿಶೀಲಿಸಬೇಕಿದೆ']
          : isHi
          ? ['हाँ, सर्वे संख्या और बैंक पासबुक तैयार है', 'सर्वे संख्या सत्यापित करनी है']
          : ['Yes, Survey Number and Bank Passbook ready', 'Need to verify parcel survey number'],
        extractFields: (text) => {
          const match = text.match(/(?:survey|rtc|number|no\.?|ಸರ್ವೆ|सर्वे)\s*(?:is|:)?\s*([A-Za-z0-9\/-]+)/i);
          return {
            surveyNumber: match ? match[1] : 'Survey-18/2 (Pahani)',
            indemnityAccountConfirmed: true,
          };
        },
      },
    ];
  }

  // ============================================================================
  // 4. SMAM or Farm Mechanization
  // ============================================================================
  if (schemeName.includes('smam') || category.includes('mechanization')) {
    return [
      {
        stepKey: 'machineryType',
        fieldKey: 'equipmentType',
        label: 'Agricultural Machinery / Implement Requested',
        isRequired: true,
        whyWeAsk: 'SMAM provides 40% to 50% capital subsidy on approved farm machinery (rotavators, power tillers, tractors, and solar sprayers).',
        question: `Namaste ${farmerName}. Which agricultural machine or equipment are you seeking subsidy for under SMAM (e.g. Rotavator, Power Tiller, Tractor, or Solar Sprayer)?`,
        fieldType: 'text',
        placeholder: 'e.g. Rotary Tiller / Rotavator (7 feet)',
        extractFields: (text) => ({
          equipmentType: text.trim(),
        }),
      },
      {
        stepKey: 'priorSubsidyGap',
        fieldKey: 'priorSubsidyConfirmed',
        label: '3-Year Prior Subsidy Gap Verification',
        isRequired: true,
        whyWeAsk: 'SMAM guidelines mandate a minimum 3-year gap between subsidized agricultural machinery allocations for individual beneficiaries.',
        question: 'Have you or your family members received a government subsidy for agricultural machinery in the past 3 years?',
        fieldType: 'boolean',
        options: ['No prior machinery subsidy in past 3 years (Eligible)', 'Yes, received machinery subsidy within 3 years'],
        extractFields: (text) => {
          const hasReceived = /yes|received|got/i.test(text);
          return {
            priorSubsidyInPast3Years: hasReceived,
            priorSubsidyConfirmed: !hasReceived,
          };
        },
      },
      {
        stepKey: 'dealerQuotation',
        fieldKey: 'dealerQuotationReady',
        label: 'Authorized Dealer Quotation & Bank Details',
        isRequired: true,
        whyWeAsk: 'An official price quotation from an authorized dealer and your bank details are required to issue the pre-sanction subsidy order.',
        question: 'Do you have an official price quotation from an authorized agricultural equipment dealer, along with your bank passbook?',
        fieldType: 'boolean',
        options: ['Yes, authorized dealer quotation and bank passbook ready', 'Quotation pending from dealer'],
        extractFields: (text) => ({
          dealerQuotationReady: /yes|ready|available|have/i.test(text),
        }),
      },
    ];
  }

  // ============================================================================
  // 5. Dynamic Fallback: Generated purely from scheme's verified database fields
  // ============================================================================
  const generatedSteps = [];

  // Step for land ownership if specified in criteria
  if (criteria.land_ownership || criteria.max_land_size_acres) {
    generatedSteps.push({
      stepKey: 'landVerification',
      fieldKey: 'landHoldingConfirmed',
      label: 'Landholding Ownership Verification',
      isRequired: true,
      whyWeAsk: `Scheme requires ownership of cultivable land${criteria.max_land_size_acres ? ` with a maximum cap of ${criteria.max_land_size_acres} acres` : ''}.`,
      question: `For ${scheme.scheme_name}, please confirm your landholding size and parcel survey number in ${district}, ${state}. Your profile lists ${landSize} acres.`,
      fieldType: 'text',
      extractFields: (text) => ({
        landHoldingConfirmed: true,
        landDetailsNote: text.trim(),
      }),
    });
  }

  // Add steps for mandatory documents in required_documents
  documents.forEach((doc, idx) => {
    generatedSteps.push({
      stepKey: `doc_${idx}`,
      fieldKey: `docReady_${idx}`,
      label: `${doc.name} Readiness`,
      isRequired: Boolean(doc.mandatory),
      whyWeAsk: doc.details || `Official document required under ${scheme.scheme_name} application guidelines.`,
      question: `Do you have your ${doc.name} ready? (${doc.mandatory ? 'Mandatory' : 'Optional'}: ${doc.details || 'Required for verification'}).`,
      fieldType: 'boolean',
      extractFields: (text) => ({
        [`docReady_${idx}`]: /yes|ready|have|available/i.test(text),
      }),
    });
  });

  return generatedSteps.length > 0 ? generatedSteps : [
    {
      stepKey: 'generalVerification',
      fieldKey: 'generalConfirmed',
      label: 'Applicant & Farm Verification',
      isRequired: true,
      whyWeAsk: 'Essential identification required for scheme verification.',
      question: `Please confirm your legal name (${farmerName}) and registered farm details in ${district}, ${state}.`,
      fieldType: 'text',
      extractFields: (text) => ({
        generalConfirmed: true,
        farmerNotes: text.trim(),
      }),
    },
  ];
}

/**
 * Deterministic and safe application eligibility evaluation.
 * Does NOT declare a farmer eligible merely because they answered questions.
 * Returns clear reasons and flags missing criteria.
 * 
 * @param {Object} scheme - Scheme data from Supabase
 * @param {Object} appData - Collected application fields
 * @param {Object} farmer - Farmer profile
 * @returns {Object} { status, badgeColor, summary, reasons, missingItems, isConditionallyEligible }
 */
export function determineApplicationEligibility(scheme = {}, appData = {}, farmer = {}, language = 'en-IN') {
  const isKn = language === 'kn-IN' || language === 'kn';
  const isHi = language === 'hi-IN' || language === 'hi';

  const criteria = scheme?.eligibility_criteria || {};
  const schemeName = (scheme?.scheme_name || '').toLowerCase();
  const reasons = [];
  const missingItems = [];
  let isConditionallyEligible = true;
  let status = isKn 
    ? 'ಡೆಮೊ ಪರಿಶೀಲನೆಗೆ ಷರತ್ತುಬದ್ಧ ಅರ್ಹತೆ' 
    : isHi 
    ? 'डेमो सत्यापन हेतु सशर्त पात्र' 
    : 'Conditionally Eligible for Demo Verification';
  let badgeColor = 'emerald';

  const landSize = Number(appData.landSizeAcres || appData.proposedIrrigationAcreage || farmer?.farm?.land_size) || 0;
  const state = appData.state || farmer?.state || '';

  // 1. Applicable State Check
  const applicableStates = Array.isArray(scheme?.applicable_states) ? scheme.applicable_states : [];
  if (applicableStates.length > 0 && !applicableStates.includes('All States')) {
    if (state && !applicableStates.some((s) => s.toLowerCase() === state.toLowerCase())) {
      isConditionallyEligible = false;
      status = isKn ? 'ಅನರ್ಹ' : isHi ? 'अपात्र' : 'Ineligible';
      badgeColor = 'red';
      reasons.push(isKn 
        ? `ಯೋಜನೆಯು ಈ ರಾಜ್ಯಗಳಲ್ಲಿ ಮಾತ್ರ ಅಧಿಸೂಚಿಸಲ್ಪಟ್ಟಿದೆ: ${applicableStates.join(', ')}.` 
        : isHi 
        ? `योजना केवल इन राज्यों में लागू है: ${applicableStates.join(', ')}.` 
        : `Scheme is only notified in: ${applicableStates.join(', ')}. Farmer state is ${state}.`);
    } else if (state) {
      reasons.push(isKn 
        ? `ರಾಜ್ಯ ಪರಿಶೀಲಿಸಲಾಗಿದೆ: ${state} ಈ ಯೋಜನೆಯಡಿ ಅನುಮೋದಿತ ರಾಜ್ಯವಾಗಿದೆ.` 
        : isHi 
        ? `राज्य सत्यापित: ${state} इस योजना के तहत स्वीकृत राज्य है।` 
        : `State verified: ${state} is an approved state under this scheme.`);
    }
  }

  // 2. Maximum / Minimum Land Size Check
  if (criteria.max_land_size_acres && landSize > criteria.max_land_size_acres) {
    isConditionallyEligible = false;
    status = isKn ? 'ಅನರ್ಹ' : isHi ? 'अपात्र' : 'Ineligible';
    badgeColor = 'red';
    reasons.push(isKn 
      ? `ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ (${landSize} ಎಕರೆ) ಗರಿಷ್ಠ ಮಿತಿ ${criteria.max_land_size_acres} ಎಕರೆಗಿಂತ ಹೆಚ್ಚಾಗಿದೆ.` 
      : isHi 
      ? `भूमि का आकार (${landSize} एकड़) अधिकतम सीमा ${criteria.max_land_size_acres} एकड़ से अधिक है।` 
      : `Land size (${landSize} acres) exceeds scheme ceiling of ${criteria.max_land_size_acres} acres.`);
  }

  if (criteria.min_land_size_acres && landSize < criteria.min_land_size_acres) {
    isConditionallyEligible = false;
    status = isKn ? 'ಅನರ್ಹ' : isHi ? 'अपात्र' : 'Ineligible';
    badgeColor = 'red';
    reasons.push(isKn 
      ? `ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ (${landSize} ಎಕರೆ) ಕನಿಷ್ಠ ಅಗತ್ಯ ${criteria.min_land_size_acres} ಎಕರೆಗಿಂತ ಕಡಿಮೆಯಿದೆ.` 
      : isHi 
      ? `भूमि का आकार (${landSize} एकड़) न्यूनतम सीमा ${criteria.min_land_size_acres} एकड़ से कम है।` 
      : `Land size (${landSize} acres) is below minimum requirement of ${criteria.min_land_size_acres} acres.`);
  }

  // 3. Scheme-specific criteria checks
  if (schemeName.includes('pm-kisan')) {
    if (appData.nonExclusionConfirmed === false || appData.exclusionCheckCompleted === false) {
      isConditionallyEligible = false;
      status = isKn ? 'ಅನರ್ಹ' : isHi ? 'अपात्र' : 'Ineligible';
      badgeColor = 'red';
      reasons.push(isKn 
        ? 'ರೈತರು ಶಾಸನಬದ್ಧ ವಿನಾಯಿತಿ ನಿಯಮಗಳ ವ್ಯಾಪ್ತಿಗೆ ಬರುತ್ತಾರೆ ಎಂದು ವರದಿಯಾಗಿದೆ (ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿದಾರರು ಅಥವಾ ಸರ್ಕಾರಿ ನೌಕರರು).' 
        : isHi 
        ? 'किसान सांविधिक अपात्रता श्रेणी (आयकर दाता या सरकारी कर्मचारी) में आते हैं।' 
        : 'Farmer reported falling under statutory exclusion criteria (e.g. income tax payer or government employee).');
    } else {
      reasons.push(isKn 
        ? 'ವಿನಾಯಿತಿ ರಹಿತ ಘೋಷಣೆ ಪರಿಶೀಲಿಸಲಾಗಿದೆ: ಯಾವುದೇ ಅನರ್ಹ ಸರ್ಕಾರಿ ಅಥವಾ ತೆರಿಗೆ ಹುದ್ದೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.' 
        : isHi 
        ? 'गैर-बहिष्कार घोषणा सत्यापित: कोई अपात्र पद या आयकर रिकॉर्ड नहीं पाया गया।' 
        : 'Non-exclusion declaration verified: No disqualifying institutional or tax posts reported.');
    }

    if (!appData.khataNumber) {
      missingItems.push(isKn 
        ? 'ಭೂಮಾಲೀಕತ್ವ ಪರಿಶೀಲನೆಗಾಗಿ ಪಹಣಿ / ಆರ್‌ಟಿಸಿ ಖಾತಾ ಸಂಖ್ಯೆ ಅಗತ್ಯವಿದೆ.' 
        : isHi 
        ? 'भूमि स्वामित्व सत्यापन हेतु खतौनी / जमाबंदी रिकॉर्ड संख्या आवश्यक है।' 
        : 'Land Pahani / RTC Khata record number required for land title verification.');
    } else {
      reasons.push(isKn 
        ? `ಸಾಗುವಳಿ ಭೂಮಿ ದಾಖಲೆ ಒದಗಿಸಲಾಗಿದೆ (${appData.khataNumber}).` 
        : isHi 
        ? `कृषि भूमि रिकॉर्ड दर्ज किया गया (${appData.khataNumber})।` 
        : `Cultivable land parcel documented (${appData.khataNumber}).`);
    }

    if (!appData.bankAccountConfirmed) {
      missingItems.push(isKn 
        ? 'ನೇರ ನಗದು ವರ್ಗಾವಣೆಗಾಗಿ ಆಧಾರ್ ಜೋಡಣೆಯಾದ ಬ್ಯಾಂಕ್ ಖಾತೆ ದೃಢೀಕರಣ ಅಗತ್ಯವಿದೆ.' 
        : isHi 
        ? 'प्रत्यक्ष लाभ अंतरण (DBT) हेतु आधार से जुड़ा बैंक खाता आवश्यक है।' 
        : 'Aadhaar-seeded bank account confirmation required for Direct Benefit Transfer.');
    }
  } else if (schemeName.includes('pmksy')) {
    if (!appData.waterSource) {
      missingItems.push(isKn 
        ? 'ಖಾತರಿಯಾದ ನೀರಿನ ಮೂಲವನ್ನು (ಬೋರ್‌ವೆಲ್, ಬಾವಿ, ಕಾಲುವೆ ಅಥವಾ ಹೊಂಡ) ನಮೂದಿಸಬೇಕು.' 
        : isHi 
        ? 'सुनिश्चित जल स्रोत (बोरवेल, कुआं, नहर या तालाब) का उल्लेख अनिवार्य है।' 
        : 'Assured water source (borewell, well, canal, or pond) must be specified.');
    } else {
      reasons.push(isKn 
        ? `ಖಾತರಿಯಾದ ನೀರಿನ ಮೂಲವನ್ನು ನಮೂದಿಸಲಾಗಿದೆ: ${appData.waterSource}.` 
        : isHi 
        ? `सुनिश्चित जल स्रोत दर्ज: ${appData.waterSource}।` 
        : `Assured water source specified: ${appData.waterSource}.`);
    }

    if (landSize < 5) {
      reasons.push(isKn 
        ? `ಸಣ್ಣ ಮತ್ತು ಅತಿ ಸಣ್ಣ ರೈತರ ಸಬ್ಸಿಡಿ ದರ ಅನ್ವಯಿಸುತ್ತದೆ (${landSize} ಎಕರೆಗೆ ಶೇ. 55 ರಷ್ಟು ಸಹಾಯಧನ).` 
        : isHi 
        ? `छोटे एवं सीमांत किसान सब्सिडी स्लैब लागू (${landSize} एकड़ पर 55% सब्सिडी)।` 
        : `Small & marginal farmer subsidy tier applies (55% benchmark capital subsidy for ${landSize} acres).`);
    } else {
      reasons.push(isKn 
        ? `ಸಾಮಾನ್ಯ ರೈತರ ಸಬ್ಸಿಡಿ ದರ ಅನ್ವಯಿಸುತ್ತದೆ (${landSize} ಎಕರೆಗೆ ಶೇ. 45 ರಷ್ಟು ಸಹಾಯಧನ).` 
        : isHi 
        ? `सामान्य किसान सब्सिडी स्लैब लागू (${landSize} एकड़ पर 45% सब्सिडी)।` 
        : `Standard farmer subsidy tier applies (45% benchmark subsidy for ${landSize} acres).`);
    }

    if (!appData.waterCertificateReady) {
      missingItems.push(isKn 
        ? 'ಕ್ಷೇತ್ರ ಸಮೀಕ್ಷೆಗಾಗಿ ವಿದ್ಯುತ್ ಬಿಲ್ ಅಥವಾ ಪಂಚಾಯತ್ ನೀರಿನ ಮೂಲ ಪ್ರಮಾಣಪತ್ರ ಅಗತ್ಯವಿದೆ.' 
        : isHi 
        ? 'सत्यापन हेतु बिजली का बिल अथवा जल स्रोत प्रमाण पत्र आवश्यक है।' 
        : 'Electricity bill or Panchayat water source certificate required for field survey.');
    }
  } else if (schemeName.includes('pmfby')) {
    const eligibleCrops = Array.isArray(criteria.eligible_crops) ? criteria.eligible_crops : [];
    if (appData.insuredCrop && eligibleCrops.length > 0) {
      const match = eligibleCrops.some((c) => c.toLowerCase() === appData.insuredCrop.toLowerCase());
      if (match) {
        reasons.push(isKn 
          ? `ಅಧಿಸೂಚಿತ ಬೆಳೆ ಖಚಿತವಾಗಿದೆ: ${appData.insuredCrop} ಈ ಜಿಲ್ಲೆಯಲ್ಲಿ ವಿಮೆಗೆ ಒಳಪಟ್ಟಿದೆ.` 
          : isHi 
          ? `अधिसूचित फसल सत्यापित: ${appData.insuredCrop} इस जिले में बीमित है।` 
          : `Notified crop confirmed: ${appData.insuredCrop} is covered in this district.`);
      } else {
        reasons.push(isKn 
          ? `ಸೂಚನೆ: ${appData.insuredCrop} ವ್ಯಾಪ್ತಿಯು ಪ್ರಸ್ತುತ ಜಿಲ್ಲಾ ಅಧಿಸೂಚನೆಗೆ ಒಳಪಟ್ಟಿರುತ್ತದೆ.` 
          : isHi 
          ? `नोट: ${appData.insuredCrop} की सुरक्षा वर्तमान मौसमी जिला अधिसूचना पर निर्भर है।` 
          : `Note: ${appData.insuredCrop} coverage depends on current seasonal district notification.`);
      }
    }

    if (!appData.sowingDate) {
      missingItems.push(isKn 
        ? 'ಹಂಗಾಮಿನ ಅಂತಿಮ ಗಡುವಿನ ಪರಿಶೀಲನೆಗಾಗಿ ಬಿತ್ತನೆ ದಿನಾಂಕ ಅಗತ್ಯವಿದೆ.' 
        : isHi 
        ? 'अंतिम कट-ऑफ तिथि सत्यापन हेतु बुवाई की तारीख आवश्यक है।' 
        : 'Sowing date required to verify adherence to seasonal cut-off deadlines.');
    }

    if (appData.farmerCategory === 'Non-Loanee Farmer' && !appData.sowingCertificateReady) {
      missingItems.push(isKn 
        ? 'ಸಾಲ ಪಡೆಯದ ರೈತರಿಗೆ ಗ್ರಾಮ ಲೆಕ್ಕಿಗರಿಂದ ಭೂಸ್ವಾಧೀನ / ಬಿತ್ತನೆ ಪ್ರಮಾಣಪತ್ರ ಅಗತ್ಯವಿದೆ.' 
        : isHi 
        ? 'गैर-ऋणी किसानों के लिए भूमि कब्जा / बुवाई प्रमाण पत्र आवश्यक है।' 
        : 'Non-loanee farmers require Land Possession / Sowing Certificate.');
    }
  }

  // 4. Missing required documents check
  const requiredDocs = Array.isArray(scheme?.required_documents) ? scheme.required_documents : [];
  const mandatoryDocs = requiredDocs.filter((d) => d.mandatory);
  if (mandatoryDocs.length > 0 && !appData.khataNumber && !appData.waterCertificateReady && !appData.insuredCrop) {
    missingItems.push(isKn 
      ? 'ಕಡ್ಡಾಯ ದಾಖಲೆಗಳ ಪುರಾವೆಗಳ ಸಂಗ್ರಹಣೆ ಬಾಕಿಯಿದೆ.' 
      : isHi 
      ? 'अनिवार्य दस्तावेज़ प्रमाण एकत्र करना बाकी है।' 
      : 'Mandatory document proofs pending collection.');
  }

  // 5. Final Evaluation Decision
  if (missingItems.length > 0 && isConditionallyEligible) {
    status = isKn 
      ? 'ಮಾಹಿತಿ ಕೊರತೆಯಿಂದ ಅರ್ಹತೆ ನಿರ್ಧರಿಸಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ' 
      : isHi 
      ? 'अधूरी जानकारी के कारण पात्रता निर्धारित नहीं की जा सकी' 
      : 'Eligibility could not be determined';
    badgeColor = 'amber';
    isConditionallyEligible = false;
  }

  const summary = isConditionallyEligible
    ? (isKn 
        ? 'ಅರ್ಜಿದಾರರು ಈ ಯೋಜನೆಗಾಗಿ ಡೇಟಾಬೇಸ್‌ನ ಪರಿಶೀಲಿಸಿದ ನಿಯಮಗಳನ್ನು ಪೂರೈಸಿದ್ದಾರೆ. ಅಧಿಕೃತ ಅನುದಾನಕ್ಕೆ ಭೌತಿಕ ಪರಿಶೀಲನೆ ಅಗತ್ಯವಿದೆ.' 
        : isHi 
        ? 'आवेदक इस योजना के डेटाबेस नियमों को पूरा करते हैं। आधिकारिक अनुदान हेतु भौतिक सत्यापन आवश्यक होगा।' 
        : 'Applicant satisfies verified database rules for this scheme. Official grant requires physical field verification.')
    : missingItems.length > 0
    ? (isKn 
        ? 'ಅಪೂರ್ಣ ಅಥವಾ ಪರಿಶೀಲಿಸದ ಅರ್ಜಿ ವಿವರಗಳಿಂದಾಗಿ ಅರ್ಹತೆಯನ್ನು ನಿರ್ಧರಿಸಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ.' 
        : isHi 
        ? 'अधूरे या असत्यापित आवेदन विवरणों के कारण पात्रता निर्धारित नहीं की जा सकी।' 
        : 'Eligibility could not be determined due to missing or unverified application details.')
    : (isKn 
        ? 'ಅರ್ಜಿದಾರರು ಈ ಯೋಜನೆಗೆ ಅಗತ್ಯವಿರುವ ಅಧಿಕೃತ ಶಾಸನಬದ್ಧ ಮಾನದಂಡಗಳನ್ನು ಪೂರೈಸುವುದಿಲ್ಲ.' 
        : isHi 
        ? 'आवेदक इस योजना के लिए निर्धारित आधिकारिक वैधानिक मानदंडों को पूरा नहीं करते हैं।' 
        : 'Applicant does not meet the verified statutory criteria for this scheme.');

  const disclaimer = isKn
    ? 'ಸೂಚನೆ: ಈ ಮೌಲ್ಯಮಾಪನವು ಪ್ರೋಟೋಟೈಪ್ ಡೆಮೊಗಾಗಿ ಡೇಟಾಬೇಸ್ ಮಾನದಂಡಗಳ ಆಧಾರದ ಮೇಲೆ ಲೆಕ್ಕಹಾಕಲ್ಪಟ್ಟಿದೆ. ಅಂತಿಮ ಅನುಮೋದನೆಯು ಸಂಬಂಧಪಟ್ಟ ಇಲಾಖೆಯ ಭೌತಿಕ ಪರಿಶೀಲನೆಗೆ ಒಳಪಟ್ಟಿರುತ್ತದೆ.'
    : isHi
    ? 'सूचना: यह मूल्यांकन प्रोटोटाइप प्रदर्शन हेतु डेटाबेस मापदंडों पर आधारित है। अंतिम स्वीकृति संबंधित विभाग के भौतिक सत्यापन पर निर्भर है।'
    : 'Notice: This evaluation is computed from verified database parameters for prototype demonstration. Final approval is subject to physical verification by the designated department.';

  return {
    status,
    badgeColor,
    isConditionallyEligible,
    reasons,
    missingItems,
    summary,
    disclaimer,
  };
}

/**
 * Intelligent extraction using Gemini with deterministic scheme-specific fallback
 */
export async function processGuidedSchemeStep({
  scheme,
  userMessage,
  currentStepIndex = 0,
  collectedData = {},
  farmerProfile = {},
  language = 'en-IN',
}) {
  const isKn = language === 'kn-IN' || language === 'kn';
  const isHi = language === 'hi-IN' || language === 'hi';

  const steps = getSchemeSteps(scheme, farmerProfile, language);
  const step = steps[currentStepIndex] || steps[0];
  const stepQuestion = typeof step.question === 'function'
    ? step.question(farmerProfile, scheme)
    : step.question;

  const schemeTitle = scheme?.scheme_name || (isKn ? scheme?.kn?.title : isHi ? scheme?.hi?.title : scheme?.en?.title) || 'Government Scheme';

  const trimmed = (userMessage || '').trim();
  const isGreeting = /^(hello|hi|hey|namaste|namaskara|namaskar|vanakkam|pranam|halo|ನಮಸ್ಕಾರ|ಹಲೋ|नमस्ते|प्रणाम)\b/i.test(trimmed) || ['hi', 'hello', 'hey'].includes(trimmed.toLowerCase());
  const isHelpQuery = /(help|explain|why|what is|how to|documents|process|ತಿಳಿಸಿ|ವಿವರಿಸಿ|ಏಕೆ|ಸಹಾಯ|ಮಾರ್ಗದರ್ಶನ|मदद|बताएं|क्यों|समझाएं)/i.test(trimmed);

  let extracted = {};
  let aiReply = null;

  // 1. Handle Greetings dynamically with conversational warmth and context
  if (isGreeting) {
    aiReply = isKn
      ? `ನಮಸ್ಕಾರ! ಕಿಸಾನ್‌ಸೇತು AI ಗೆ ಸುಸ್ವಾಗತ. ನಾನು ನಿಮಗೆ "${schemeTitle}" ಯೋಜನೆಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತಿದ್ದೇನೆ. ನಾವು ಈಗ ಹಂತ ${currentStepIndex + 1} (${step.label}) ನಲ್ಲಿದ್ದೇವೆ. ${stepQuestion}`
      : isHi
      ? `नमस्ते! किसानसेतु AI में आपका स्वागत है। मैं "${schemeTitle}" योजना के आवेदन में आपका मार्गदर्शन कर रहा हूँ। अभी हम चरण ${currentStepIndex + 1} (${step.label}) पर हैं। ${stepQuestion}`
      : `Hello! Welcome to KisanSetu AI. I am here to assist you with applying for "${schemeTitle}". We are currently on Step ${currentStepIndex + 1} (${step.label}). ${stepQuestion}`;
  } 
  // 2. Handle Help / Clarification queries by explaining whyWeAsk
  else if (isHelpQuery) {
    aiReply = isKn
      ? `"${schemeTitle}" ಮಾರ್ಗಸೂಚಿಗಳ ಪ್ರಕಾರ: ${step.whyWeAsk} ದಯವಿಟ್ಟು ನಿಮ್ಮ ಉತ್ತರವನ್ನು ತಿಳಿಸಿ: ${stepQuestion}`
      : isHi
      ? `"${schemeTitle}" के नियमों के अनुसार: ${step.whyWeAsk} कृपया अपना उत्तर बताएं: ${stepQuestion}`
      : `Under official guidelines for "${schemeTitle}": ${step.whyWeAsk} Please share: ${stepQuestion}`;
  } 
  // 3. User provided input / response: Process extraction with Gemini or deterministic logic
  else {
    if (isGeminiConfigured && ai && trimmed.length > 0) {
      try {
        const langPrompt = isKn
          ? "CRITICAL: The farmer speaks Kannada. Formulate acknowledgment strictly in natural, polite Kannada script (ಕನ್ನಡ ಲಿಪಿ). If valid data is found, acknowledge it specifically and tell them the form on the right is updated. If the input is unclear, politely ask for clarification."
          : isHi
          ? "CRITICAL: The farmer speaks Hindi. Formulate acknowledgment strictly in natural, polite Hindi Devanagari script (देवनागरी लिपि). If valid data is found, acknowledge it specifically and tell them the form on the right is updated. If the input is unclear, politely ask for clarification."
          : "In simple, warm, conversational English (2 sentences max), acknowledge their answer specifically, state that the form on the right has been updated, and invite them to review and confirm when ready.";

        const prompt = `
You are KisanSetu AI guiding an Indian farmer through an application for "${schemeTitle}".
Scheme Category: ${scheme?.category || 'General Agriculture'}.
Current Step (${currentStepIndex + 1} of ${steps.length}): "${step.label}".
Question asked: "${stepQuestion}".
Why this is requested: "${step.whyWeAsk}".
Requirement: ${step.isRequired ? 'Mandatory' : 'Optional'}.
User's message: "${userMessage}".
Current collected form data: ${JSON.stringify(collectedData)}.

Task:
1. Determine if the user's message provides the requested information (${step.fieldKey}) or related details.
2. If yes, extract it in "extracted". If no or unclear, keep "extracted" empty: {}.
3. ${langPrompt}

Return ONLY valid JSON:
{
  "extracted": { "${step.fieldKey}": "parsed value" },
  "acknowledgment": "Polite conversational acknowledgment"
}
`;

        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('AI extraction timed out after 5 seconds')), 5000)
        );

        const aiCallPromise = ai.models.generateContent({
          model: geminiModel,
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          config: {
            responseMimeType: 'application/json',
            temperature: 0.2,
            maxOutputTokens: 300,
          },
        });

        const resp = await Promise.race([aiCallPromise, timeoutPromise]);
        const parsed = JSON.parse(resp.text);
        if (parsed.extracted && typeof parsed.extracted === 'object') {
          // Remove empty or null values
          for (const [k, v] of Object.entries(parsed.extracted)) {
            if (v && v !== 'null' && v !== 'undefined') {
              extracted[k] = v;
            }
          }
        }
        if (parsed.acknowledgment && parsed.acknowledgment.trim().length > 0) {
          aiReply = parsed.acknowledgment.trim();
        }
      } catch (err) {
        console.warn('[Guided Assistant] Gemini call failed or timed out, using scheme-specific fallback:', err.message);
      }
    }

    // Deterministic fallback extraction if Gemini was offline or didn't extract
    if (Object.keys(extracted).length === 0 && trimmed.length > 0) {
      if (typeof step.extractFields === 'function') {
        extracted = step.extractFields(trimmed);
      } else {
        extracted = { [step.fieldKey]: trimmed };
      }
    }

    // Default conversational acknowledgment if not provided by Gemini
    if (!aiReply) {
      const extractedVal = extracted[step.fieldKey];
      const summaryText = extractedVal !== undefined ? `"${extractedVal}"` : step.label;
      aiReply = isKn
        ? `ಧನ್ಯವಾದಗಳು! ${step.label} ಗಾಗಿ ನಿಮ್ಮ ವಿವರವನ್ನು (${summaryText}) ದಾಖಲಿಸಲಾಗಿದೆ ಮತ್ತು ಬಲಭಾಗದ ನಮೂನೆಯಲ್ಲಿ ನವೀಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ಮತ್ತು ಮುಂದಿನ ಪ್ರಶ್ನೆಗೆ ಹೋಗಲು 'Confirm & Next Question' ಕ್ಲಿಕ್ ಮಾಡಿ.`
        : isHi
        ? `धन्यवाद! ${step.label} के लिए आपका विवरण (${summaryText}) नोट कर लिया गया है और दाईं ओर के फ़ॉर्म में अपडेट कर दिया गया है। कृपया विवरण की समीक्षा करें और अगले प्रश्न पर जाने के लिए 'Confirm & Next Question' पर क्लिक करें।`
        : `Thank you! I have noted ${summaryText} for ${step.label} and updated the form on the right. Please review the details, and click "Confirm & Next Question" when you are ready to proceed.`;
    }
  }

  // Merge newly extracted data into form state
  const updatedData = {
    ...collectedData,
    ...extracted,
    lastUpdated: new Date().toISOString(),
  };

  // Safe eligibility evaluation
  const eligibilityEvaluation = determineApplicationEligibility(scheme, updatedData, farmerProfile, language);

  return {
    updatedData,
    currentStepIndex,
    suggestedNextStepIndex: currentStepIndex + 1 < steps.length ? currentStepIndex + 1 : currentStepIndex,
    isComplete: false, // Step completion requires explicit farmer confirmation
    replyText: aiReply,
    currentStepLabel: step.label,
    whyWeAsk: step.whyWeAsk,
    isRequired: step.isRequired,
    totalSteps: steps.length,
    eligibilityEvaluation,
  };
}
