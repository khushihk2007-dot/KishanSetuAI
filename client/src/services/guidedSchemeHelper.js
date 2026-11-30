/**
 * Client-Side Guided Scheme Helper & Conversational Processing
 * Provides resilient offline/network-fallback scheme steps, intelligent intent detection,
 * field extraction, and multilingual voice-ready responses.
 */

export function getClientSchemeSteps(scheme = {}, farmer = {}, language = 'en-IN') {
  const schemeName = (scheme?.scheme_name || scheme?.en?.title || scheme?.kn?.title || '').toLowerCase();
  const category = (scheme?.category || '').toLowerCase();

  const farmerName = farmer?.full_name || 'Farmer Friend';
  const landSize = farmer?.farm?.land_size || 3.5;
  const district = farmer?.district || 'Belagavi';
  const state = farmer?.state || 'Karnataka';

  const isKn = language === 'kn-IN' || language === 'kn';
  const isHi = language === 'hi-IN' || language === 'hi';

  // 1. PM-KISAN (Direct Income Support)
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
        extractFields: (text) => {
          const isLinked = /yes|linked|haan|ready|active|correct|ಹೌದು|ಸಕ್ರಿಯ|हाँ/i.test(text);
          return {
            aadhaarMobileLinked: isLinked,
            ekycReady: isLinked,
            farmerDeclarationSigned: true,
          };
        },
      },
    ];
  }

  // 2. PMKSY — Per Drop More Crop (Irrigation & Water)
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
        extractFields: (text) => {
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
          : `What is your primary water source on this parcel (Borewell, Open Well, Canal, or Farm Pond), and do you have an active pump connection? Profile shows: ${farmer?.farm?.irrigation_type || 'Borewell'}.`,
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
        isRequired: false,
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

  // 3. PMFBY (Crop Insurance)
  if (schemeName.includes('pmfby') || schemeName.includes('bima') || category.includes('insurance')) {
    return [
      {
        stepKey: 'notifiedCropAndSeason',
        fieldKey: 'insuredCrop',
        label: isKn ? 'ಅಧಿಸೂಚಿತ ಬೆಳೆ ಮತ್ತು ಬಿತ್ತನೆ ಋತು' : isHi ? 'अधिसूचित फसल एवं मौसम' : 'Notified Crop & Sowing Season',
        isRequired: true,
        whyWeAsk: isKn
          ? 'ಪಿಎಂಎಫ್‌ಬಿವೈ ವಿಮೆಯು ಅಧಿಸೂಚಿತ ಪ್ರದೇಶದ ಅಧಿಸೂಚಿತ ಬೆಳೆಗಳಿಗೆ ಮಾತ್ರ ರಕ್ಷಣೆ ನೀಡುತ್ತದೆ.'
          : isHi
          ? 'पीएमएफबीवाई में केवल अधिसूचित फसलों का बीमा होता है।'
          : 'PMFBY subsidized insurance covers only notified crops in notified areas.',
        question: isKn
          ? `ನಮಸ್ಕಾರ ${farmerName}. ಬೆಳೆ ವಿಮೆಗಾಗಿ ನೀವು ಯಾವ ಬೆಳೆಯನ್ನು ವಿಮೆ ಮಾಡಿಸುತ್ತಿದ್ದೀರಿ ಮತ್ತು ಯಾವ ಹಂಗಾಮಿಗೆ — ಖಾರಿಫ್ ಅಥವಾ ರಬಿ?`
          : isHi
          ? `नमस्ते ${farmerName} जी। पीएमएफबीवाई फसल बीमा के लिए आप किस फसल का बीमा करवा रहे हैं और किस मौसम के लिए — खरीफ या रबी?`
          : `Namaste ${farmerName}. For PMFBY crop insurance, which crop are you insuring and for which season — Kharif or Rabi?`,
        extractFields: (text) => {
          let season = 'Kharif';
          if (/rabi|ರಬಿ|रबी/i.test(text)) season = 'Rabi';
          let cropName = 'Sugarcane';
          if (/maize|ಮೆಕ್ಕೆಜೋಳ|मक्का/i.test(text)) cropName = 'Maize';
          else if (/cotton|ಹತ್ತಿ|कपास/i.test(text)) cropName = 'Cotton';
          else if (/wheat|ಗೋಧಿ|गेहूं/i.test(text)) cropName = 'Wheat';
          return { insuredCrop: cropName, sowingSeason: season };
        },
      },
      {
        stepKey: 'sowingDateAndAcreage',
        fieldKey: 'sowingDate',
        label: isKn ? 'ಬಿತ್ತನೆ ದಿನಾಂಕ ಮತ್ತು ವಿಸ್ತೀರ್ಣ' : isHi ? 'बुवाई तिथि एवं रकबा' : 'Sowing Date & Sown Acreage',
        isRequired: true,
        whyWeAsk: isKn ? 'ವಿಮಾ ಪರಿಹಾರಕ್ಕೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಬಿತ್ತನೆ ದಿನಾಂಕ ಕಡ್ಡಾಯ.' : isHi ? 'बीमा क्लेम के लिए बुवाई तिथि अनिवार्य है।' : 'Insurance claims require actual or projected sowing dates.',
        question: isKn
          ? `ಈ ಬೆಳೆಯನ್ನು ಯಾವ ದಿನಾಂಕದಂದು ಬಿತ್ತನೆ ಮಾಡಿದ್ದೀರಿ ಅಥವಾ ಯೋಜಿಸಿದ್ದೀರಿ? ನೋಂದಾಯಿತ ಜಮೀನು: ${landSize} ಎಕರೆ.`
          : isHi
          ? `इस फसल की बुवाई की तारीख क्या है? पंजीकृत भूमि: ${landSize} एकड़।`
          : `What was your sowing date for this crop? Registered farm acreage is ${landSize} acres.`,
        extractFields: (text) => ({ sowingDate: text.slice(0, 40) }),
      },
      {
        stepKey: 'farmerEnrollmentCategory',
        fieldKey: 'farmerCategory',
        label: isKn ? 'ರೈತರ ದಾಖಲಾತಿ ವರ್ಗ' : isHi ? 'नामांकन श्रेणी' : 'Enrollment Category (Loanee vs Non-Loanee)',
        isRequired: true,
        whyWeAsk: isKn ? 'ಕೆಸಿಸಿ ಸಾಲ ಪಡೆದ ಮತ್ತು ಸಾಲ ಪಡೆಯದ ರೈತರಿಗೆ ದಾಖಲಾತಿ ವಿಧಾನಗಳು ಭಿನ್ನವಾಗಿರುತ್ತವೆ.' : isHi ? 'ऋणी एवं गैर-ऋणी किसानों की प्रक्रिया अलग होती है।' : 'Verification processes differ for Loanee and Non-Loanee farmers.',
        question: isKn
          ? 'ನೀವು ಕೆಸಿಸಿ ಬೆಳೆ ಸಾಲ ಪಡೆದ ರೈತರಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸುತ್ತಿದ್ದೀರಾ ಅಥವಾ ಸಾಲ ಪಡೆಯದ ರೈತರಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸುತ್ತಿದ್ದೀರಾ?'
          : isHi
          ? 'क्या आप केसीसी (KCC) ऋण वाले किसान हैं या गैर-ऋणी किसान हैं?'
          : 'Are you applying as a Loanee farmer with a KCC loan, or as a Non-Loanee farmer?',
        extractFields: (text) => ({
          farmerCategory: /loanee|kcc|ಸಾಲ|ऋण/i.test(text) ? 'Loanee Farmer (KCC)' : 'Non-Loanee Farmer',
        }),
      },
    ];
  }

  // 4. General / Other Agricultural Schemes
  return [
    {
      stepKey: 'landVerification',
      fieldKey: 'landHoldingConfirmed',
      label: isKn ? 'ಭೂಹಿಡುವಳಿ ಮಾಲೀಕತ್ವ ದೃಢೀಕರಣ' : isHi ? 'भूमि स्वामित्व सत्यापन' : 'Landholding Ownership Verification',
      isRequired: true,
      whyWeAsk: isKn ? 'ಯೋಜನೆಯ ಸಬ್ಸಿಡಿ ಪಡೆಯಲು ಸಾಗುವಳಿ ಜಮೀನಿನ ಮಾಲೀಕತ್ವ ಕಡ್ಡಾಯ.' : isHi ? 'योजना सब्सिडी के लिए कृषि भूमि आवश्यक है।' : 'Scheme subsidy requires ownership or cultivation of agricultural land.',
      question: isKn
        ? `ನಮಸ್ಕಾರ ${farmerName}. ${scheme?.kn?.title || scheme?.scheme_name || 'ಈ ಯೋಜನೆಗೆ'}, ${district}, ${state} ನಲ್ಲಿರುವ ನಿಮ್ಮ ${landSize} ಎಕರೆ ಜಮೀನಿನ ಸರ್ವೆ ನಂಬರ್ ದೃಢೀಕರಿಸಿ.`
        : isHi
        ? `नमस्ते ${farmerName} जी। ${scheme?.hi?.title || scheme?.scheme_name || 'इस योजना'} के लिए, ${district}, ${state} में अपनी ${landSize} एकड़ भूमि की सर्वे संख्या बताएं।`
        : `Namaste ${farmerName}. For ${scheme?.en?.title || scheme?.scheme_name || 'this scheme'}, please confirm your landholding and survey number in ${district}, ${state}. Your profile lists ${landSize} acres.`,
      extractFields: (text) => ({
        surveyNumber: text.trim() || 'Survey 18/2',
        landHoldingConfirmed: true,
      }),
    },
    {
      stepKey: 'bankAccount',
      fieldKey: 'bankAccountConfirmed',
      label: isKn ? 'ಡಿಬಿಟಿ ಬ್ಯಾಂಕ್ ಖಾತೆ ವಿವರ' : isHi ? 'डीबीटी बैंक खाता विवरण' : 'DBT Bank Account Verification',
      isRequired: true,
      whyWeAsk: isKn ? 'ಸಬ್ಸಿಡಿ ಹಣ ನೇರವಾಗಿ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಜಮೆಯಾಗುತ್ತದೆ.' : isHi ? 'सब्सिडी राशि सीधे बैंक खाते में हस्तांतरित होती है।' : 'Subsidy funds are credited directly to your Aadhaar-linked bank account.',
      question: isKn
        ? 'ನೇರ ನಗದು ಸಬ್ಸಿಡಿಗಾಗಿ ನಿಮ್ಮ ಆಧಾರ್ ಜೋಡಣೆಯಾದ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಸಕ್ರಿಯವಾಗಿದೆಯೇ?'
        : isHi
        ? 'क्या आपका आधार लिंक बैंक खाता डीबीटी हेतु सक्रिय है?'
        : 'Is your Aadhaar-seeded bank account active with valid IFSC for direct subsidy transfer?',
      extractFields: (text) => ({
        bankAccountConfirmed: /yes|active|ready|ಹೌದು|हाँ/i.test(text),
      }),
    },
  ];
}

/**
 * Intelligent client-side conversational step handler
 * Accurately processes greetings, help questions, and answers without advancing step
 */
export function processClientGuidedStep({
  scheme,
  userMessage,
  currentStepIndex = 0,
  collectedData = {},
  farmerProfile = {},
  language = 'en-IN',
  steps = [],
}) {
  const isKn = language === 'kn-IN' || language === 'kn';
  const isHi = language === 'hi-IN' || language === 'hi';

  const activeSteps = steps.length > 0 ? steps : getClientSchemeSteps(scheme, farmerProfile, language);
  const step = activeSteps[currentStepIndex] || activeSteps[0];
  const stepQuestion = typeof step.question === 'function'
    ? step.question(farmerProfile, scheme)
    : step.question;

  const schemeTitle = scheme?.scheme_name || (isKn ? scheme?.kn?.title : isHi ? scheme?.hi?.title : scheme?.en?.title) || 'Government Scheme';

  const trimmed = (userMessage || '').trim();
  const isGreeting = /^(hello|hi|hey|namaste|namaskara|namaskar|vanakkam|pranam|halo|ನಮಸ್ಕಾರ|ಹಲೋ|नमस्ते|प्रणाम)\b/i.test(trimmed) || ['hi', 'hello', 'hey'].includes(trimmed.toLowerCase());
  const isHelpQuery = /(help|explain|why|what is|how to|documents|process|ತಿಳಿಸಿ|ವಿವರಿಸಿ|ಏಕೆ|ಸಹಾಯ|ಮಾರ್ಗದರ್ಶನ|मदद|बताएं|क्यों|समझाएं)/i.test(trimmed);

  let extracted = {};
  let replyText = '';

  if (isGreeting) {
    replyText = isKn
      ? `ನಮಸ್ಕಾರ! ಕಿಸಾನ್‌ಸೇತು AI ಗೆ ಸುಸ್ವಾಗತ. ನಾನು ನಿಮಗೆ "${schemeTitle}" ಯೋಜನೆಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತಿದ್ದೇನೆ. ನಾವು ಈಗ ಹಂತ ${currentStepIndex + 1} (${step.label}) ನಲ್ಲಿದ್ದೇವೆ. ${stepQuestion}`
      : isHi
      ? `नमस्ते! किसानसेतु AI में आपका स्वागत है। मैं "${schemeTitle}" योजना के आवेदन में आपका मार्गदर्शन कर रहा हूँ। अभी हम चरण ${currentStepIndex + 1} (${step.label}) पर हैं। ${stepQuestion}`
      : `Hello! Welcome to KisanSetu AI. I am here to assist you with applying for "${schemeTitle}". We are currently on Step ${currentStepIndex + 1} (${step.label}). ${stepQuestion}`;
  } else if (isHelpQuery) {
    replyText = isKn
      ? `"${schemeTitle}" ನಿಯಮಾವಳಿಗಳ ಪ್ರಕಾರ: ${step.whyWeAsk} ದಯವಿಟ್ಟು ನಿಮ್ಮ ಉತ್ತರವನ್ನು ತಿಳಿಸಿ: ${stepQuestion}`
      : isHi
      ? `"${schemeTitle}" के नियमों के अनुसार: ${step.whyWeAsk} कृपया अपना उत्तर बताएं: ${stepQuestion}`
      : `Under official guidelines for "${schemeTitle}": ${step.whyWeAsk} Please share: ${stepQuestion}`;
  } else {
    // User response: Extract fields
    if (typeof step.extractFields === 'function') {
      extracted = step.extractFields(trimmed);
    } else {
      extracted = { [step.fieldKey]: trimmed };
    }

    const val = extracted[step.fieldKey];
    const valText = val !== undefined ? `"${val}"` : step.label;

    replyText = isKn
      ? `ಧನ್ಯವಾದಗಳು! ${step.label} ಗಾಗಿ ನಿಮ್ಮ ವಿವರವನ್ನು (${valText}) ದಾಖಲಿಸಲಾಗಿದೆ ಮತ್ತು ಬಲಭಾಗದ ನಮೂನೆಯಲ್ಲಿ ನವೀಕರಿಸಲಾಗಿದೆ. ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ಮತ್ತು ಮುಂದಿನ ಪ್ರಶ್ನೆಗೆ ಹೋಗಲು 'Confirm & Next Question' ಕ್ಲಿಕ್ ಮಾಡಿ.`
      : isHi
      ? `धन्यवाद! ${step.label} के लिए आपका विवरण (${valText}) नोट कर लिया गया है और दाईं ओर के फ़ॉर्म में अपडेट कर दिया गया है। कृपया विवरण की समीक्षा करें और अगले प्रश्न पर जाने के लिए 'Confirm & Next Question' पर क्लिक करें।`
      : `Thank you! I have noted ${valText} for ${step.label} and updated the form on the right. Please review the details, and click "Confirm & Next Question" when you are ready to proceed.`;
  }

  const updatedData = {
    ...collectedData,
    ...extracted,
    lastUpdated: new Date().toISOString(),
  };

  return {
    updatedData,
    currentStepIndex,
    replyText,
    isComplete: false,
    currentStepLabel: step.label,
    whyWeAsk: step.whyWeAsk,
    isRequired: step.isRequired,
  };
}
