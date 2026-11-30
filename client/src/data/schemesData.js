/**
 * Comprehensive Government Schemes Catalog with Full English & Kannada Multilingual Support
 * Verified Central & Karnataka State Schemes with Real-Time Audio Instructions
 */

export const SCHEMES_CATALOG = [
  {
    id: "pm_kisan",
    category: "Central Schemes",
    eligibilityGroup: "Landholding Farmers",
    icon: "💰",
    officialUrl: "https://pmkisan.gov.in",
    en: {
      title: "PM-KISAN Samman Nidhi",
      benefit: "₹6,000 / year direct income support",
      eligibility: "Small and marginal farmers with cultivable landholdings",
      description: "Direct financial assistance of ₹6,000 per year provided in three equal installments of ₹2,000 directly to Aadhaar-seeded bank accounts.",
      tag: "Central Scheme",
      icon: "💰",
      steps: [
        "1. Complete e-KYC using Aadhaar OTP or biometric at CSC centers.",
        "2. Submit land ownership record (Pahani / RTC / Khata).",
        "3. Provide Aadhaar-linked bank account number with IFSC.",
        "4. Verify self-exclusion declaration on pmkisan.gov.in."
      ],
      documents: ["Aadhaar Card", "Land Record (RTC / Pahani)", "Bank Passbook"],
      voicePrompt: "ಪಿಎಂ-ಕಿಸಾನ್ ಯೋಜನೆಯಡಿ ವರ್ಷಕ್ಕೆ ₹6,000 ನೇರ ಆದಾಯ ಬೆಂಬಲ ಸಿಗುತ್ತದೆ. ಇದು ಮೂರು ಕಂತುಗಳಲ್ಲಿ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಜಮೆಯಾಗುತ್ತದೆ. ಆಧಾರ್ ಕಾರ್ಡ್ ಮತ್ತು ಪಹಣಿ ದಾಖಲೆಗಳು ಬೇಕಾಗುತ್ತವೆ."
    },
    kn: {
      title: "ಪಿಎಂ-ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ",
      benefit: "₹6,000 / ವರ್ಷ ನೇರ ಆದಾಯ ಬೆಂಬಲ",
      eligibility: "ಸಣ್ಣ ಮತ್ತು ಅತಿ ಸಣ್ಣ ಭೂಹಿಡುವಳಿ ಹೊಂದಿರುವ ರೈತರು",
      description: "ರೈತರ ಬ್ಯಾಂಕ್ ಖಾತೆಗಳಿಗೆ ನೇರವಾಗಿ ಮೂರು ಕಂತುಗಳಲ್ಲಿ (ತಲಾ ₹2,000) ಹಣಕಾಸಿನ ನೆರವು ನೀಡಲಾಗುತ್ತದೆ.",
      tag: "ಕೇಂದ್ರ ಸರ್ಕಾರ",
      icon: "💰",
      steps: [
        "1. ಆಧಾರ್ ಒಟಿಪಿ ಅಥವಾ ಸಿಎಸ್‌ಸಿ ಕೇಂದ್ರದಲ್ಲಿ ಬಯೋಮೆಟ್ರಿಕ್ ಮೂಲಕ ಇ-ಕೆವೈಸಿ ಪೂರ್ಣಗೊಳಿಸಿ.",
        "2. ಕೃಷಿ ಭೂಮಿಯ ಪಹಣಿ (RTC) ದಾಖಲೆಯನ್ನು ಸಲ್ಲಿಸಿ.",
        "3. ಆಧಾರ್ ಲಿಂಕ್ ಆಗಿರುವ ಬ್ಯಾಂಕ್ ಖಾತೆ ಮತ್ತು ಐಎಫ್‌ಎಸ್‌ಸಿ ಕೋಡ್ ಒದಗಿಸಿ.",
        "4. ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಸ್ವಯಂ-ಘೋಷಣೆಯನ್ನು ದೃಢೀಕರಿಸಿ."
      ],
      documents: ["ಆಧಾರ್ ಕಾರ್ಡ್", "ಭೂ ದಾಖಲೆ (RTC / ಪಹಣಿ)", "ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್"],
      voicePrompt: "ಪಿಎಂ-ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ ಯೋಜನೆಯಡಿ ಪ್ರತಿಯೊಬ್ಬ ಅರ್ಹ ರೈತರಿಗೆ ವರ್ಷಕ್ಕೆ 6 ಸಾವಿರ ರೂಪಾಯಿಗಳ ನೇರ ಆರ್ಥಿಕ ನೆರವು ಸಿಗುತ್ತದೆ. ನಿಮ್ಮ ಆಧಾರ್ ಮತ್ತು ಪಹಣಿ ನೀಡಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ."
    }
  },
  {
    id: "fruits_karnataka",
    category: "State Govt",
    eligibilityGroup: "Farmers in Karnataka (FID)",
    icon: "📑",
    officialUrl: "https://fruits.karnataka.gov.in",
    en: {
      title: "FRUITS Karnataka",
      benefit: "Single window for all Agri-subsidies",
      eligibility: "Farmers registered in Karnataka with valid FID",
      description: "Farmer Registration & Unified Beneficiary Information System for seamless, one-stop access to agriculture, horticulture, and sericulture subsidies.",
      tag: "State Govt",
      icon: "📑",
      steps: [
        "1. Register on FRUITS portal or at Raitha Samparka Kendra (RSK).",
        "2. Link Aadhaar, mobile number, and land RTC (Pahani).",
        "3. Generate unique Farmer Identification (FID) number.",
        "4. Avail all department subsidies automatically using the FID."
      ],
      documents: ["Aadhaar Card", "RTC / Pahani", "Bank Account Details", "Caste Certificate (if applicable)"],
      voicePrompt: "FRUITS Karnataka is a unified portal for all Karnataka farmer subsidies. Using your FID, you can claim all state agricultural benefits."
    },
    kn: {
      title: "ಫ್ರೂಟ್ಸ್ (FRUITS) ಕರ್ನಾಟಕ",
      "benefit": "ಎಲ್ಲಾ ಕೃಷಿ ಸಹಾಯಧನಗಳಿಗೆ ಏಕಗವಾಕ್ಷಿ",
      eligibility: "FID ಹೊಂದಿರುವ ಕರ್ನಾಟಕದ ನೋಂದಾಯಿತ ರೈತರು",
      description: "ಯೋಜನೆಗಳ ಸುಲಭ ಪ್ರವೇಶಕ್ಕಾಗಿ ರೈತ ನೋಂದಣಿ ಮತ್ತು ಏಕೀಕೃತ ಫಲಾನುಭವಿ ಮಾಹಿತಿ ವ್ಯವಸ್ಥೆ.",
      tag: "ರಾಜ್ಯ ಸರ್ಕಾರ",
      icon: "📑",
      steps: [
        "1. ಫ್ರೂಟ್ಸ್ ಪೋರ್ಟಲ್ ಅಥವಾ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದಲ್ಲಿ ನೋಂದಣಿ ಮಾಡಿಕೊಳ್ಳಿ.",
        "2. ಆಧಾರ್, ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ಜಮೀನಿನ ಪಹಣಿ ಜೋಡಿಸಿ.",
        "3. ನಿಮ್ಮ ಅನನ್ಯ ರೈತ ಗುರುತಿನ ಸಂಖ್ಯೆ (FID) ಪಡೆಯಿರಿ.",
        "4. FID ಬಳಸಿ ಎಲ್ಲಾ ಇಲಾಖೆಗಳ ಸಹಾಯಧನಗಳನ್ನು ಸುಲಭವಾಗಿ ಪಡೆಯಿರಿ."
      ],
      documents: ["ಆಧಾರ್ ಕಾರ್ಡ್", "ಪಹಣಿ / RTC", "ಬ್ಯಾಂಕ್ ಖಾತೆ ವಿವರ", "ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ (ಅನ್ವಯಿಸಿದರೆ)"],
      voicePrompt: "ಫ್ರೂಟ್ಸ್ ಕರ್ನಾಟಕ ಪೋರ್ಟಲ್ ಮೂಲಕ ಎಲ್ಲಾ ರಾಜ್ಯ ಕೃಷಿ ಸೌಲಭ್ಯಗಳನ್ನು ಏಕಗವಾಕ್ಷಿ ಮೂಲಕ ಪಡೆಯಬಹುದು. ನಿಮ್ಮ ಎಫ್‌ಐಡಿ ಸಂಖ್ಯೆ ಇದ್ದರೆ ಸಾಕು."
    }
  },
  {
    id: "pm_fby",
    category: "Crop Insurance",
    eligibilityGroup: "Notified Crops",
    icon: "🛡️",
    officialUrl: "https://pmfby.gov.in",
    en: {
      title: "PM Fasal Bima Yojana (PMFBY)",
      benefit: "Crop insurance against natural calamities",
      eligibility: "All farmers growing notified crops in notified areas",
      description: "Comprehensive low-premium insurance covering crop yield losses due to non-preventable natural risks, drought, floods, and pest infestations.",
      tag: "Insurance",
      icon: "🛡️",
      steps: [
        "1. Register sown crop details before the seasonal cut-off date.",
        "2. Pay nominal premium (2% for Kharif, 1.5% for Rabi crops).",
        "3. Provide sowing certificate and land RTC.",
        "4. Track settlement status directly via Samrakshane portal."
      ],
      documents: ["Land RTC / Lease Deed", "Sowing Certificate", "Aadhaar Card", "Bank Passbook"],
      voicePrompt: "PM Fasal Bima Yojana covers crop damages from drought, excessive rain, or pest attacks with lowest farmer premium."
    },
    kn: {
      title: "ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ",
      benefit: "ನೈಸರ್ಗಿಕ ವಿಕೋಪಗಳ ವಿರುದ್ಧ ಬೆಳೆ ವಿಮೆ",
      eligibility: "ಅಧಿಸೂಚಿತ ಪ್ರದೇಶಗಳಲ್ಲಿ ಅಧಿಸೂಚಿತ ಬೆಳೆ ಬೆಳೆಯುವ ಎಲ್ಲಾ ರೈತರು",
      description: "ಕೀಟಗಳು, ಬರ ಅಥವಾ ಹವಾಮಾನದಿಂದ ಉಂಟಾಗುವ ಇಳುವರಿ ನಷ್ಟವನ್ನು ಸರಿದೂಗಿಸುವ ಅತಿ ಕಡಿಮೆ ಪ್ರೀಮಿಯಂ ಸಮಗ್ರ ಬೆಳೆ ವಿಮೆ.",
      tag: "ಬೆಳೆ ವಿಮೆ",
      icon: "🛡️",
      steps: [
        "1. ಹಂಗಾಮಿನ ಕೊನೆಯ ದಿನಾಂಕಕ್ಕೆ ಮುಂಚಿತವಾಗಿ ಬಿತ್ತನೆ ಮಾಡಿದ ಬೆಳೆ ವಿವರ ನೋಂದಾಯಿಸಿ.",
        "2. ಕನಿಷ್ಠ ಪ್ರೀಮಿಯಂ (ಖಾರಿಫ್‌ಗೆ 2%, ರಬಿಗೆ 1.5%) ಪಾವತಿಸಿ.",
        "3. ಬಿತ್ತನೆ ದೃಢೀಕರಣ ಪತ್ರ ಮತ್ತು ಪಹಣಿ ಸಲ್ಲಿಸಿ.",
        "4. ಸಂರಕ್ಷಣೆ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ವಿಮಾ ಪರಿಹಾರದ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ."
      ],
      documents: ["ಪಹಣಿ (RTC)", "ಬಿತ್ತನೆ ಪ್ರಮಾಣಪತ್ರ", "ಆಧಾರ್ ಕಾರ್ಡ್", "ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್"],
      voicePrompt: "ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆಯಿಂದ ಬೆಳೆ ನಷ್ಟ ಉಂಟಾದಾಗ ಸಂಪೂರ್ಣ ಪರಿಹಾರ ಸಿಗುತ್ತದೆ. ಸಂರಕ್ಷಣೆ ಪೋರ್ಟಲ್ ಮೂಲಕ ಸುಲಭವಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ."
    }
  },
  {
    id: "kusum_scheme",
    category: "Subsidies & Energy",
    eligibilityGroup: "Borewell / Water Source",
    icon: "☀️",
    officialUrl: "https://pmkusum.mnre.gov.in",
    en: {
      title: "PM-KUSUM (Solar Pumps)",
      benefit: "60% to 90% subsidy on Solar Pump sets",
      eligibility: "Farmers with valid water source or borewell",
      description: "Financial assistance to install off-grid solar agriculture pumps, replacing diesel generators and ensuring reliable daytime irrigation.",
      tag: "Subsidy",
      icon: "☀️",
      steps: [
        "1. Apply online via state renewable energy development agency (KREDL).",
        "2. Submit borewell water yield and electricity connection NOC.",
        "3. Pay 10% to 20% farmer beneficiary share.",
        "4. Approved agency installs solar panels and controller on farm."
      ],
      documents: ["Aadhaar Card", "Land RTC", "Water Source Certificate", "Bank Account Details"],
      voicePrompt: "PM-KUSUM provides up to 90% subsidy for installing solar pumps, ending dependency on grid electricity and diesel."
    },
    kn: {
      title: "ಪಿಎಂ-ಕುಸುಮ್ (ಸೌರ ಪಂಪ್ಗಳು)",
      benefit: "ಸೌರ ಪಂಪ್ ಸೆಟ್ಗಳ ಮೇಲೆ 60% ರಿಂದ 90% ಸಹಾಯಧನ",
      eligibility: "ಬೋರೆವೆಲ್ ಅಥವಾ ನೀರಿನ ಮೂಲ ಹೊಂದಿರುವ ರೈತರು",
      description: "ಸೌರಶಕ್ತಿ ಚಾಲಿತ ನೀರಾವರಿ ಪಂಪ್ಗಳನ್ನು ಅಳವಡಿಸುವ ಮೂಲಕ ಕೃಷಿ ವಲಯದ ಆಧುನೀಕರಣ ಮತ್ತು ಹಗಲಿನ ವಿದ್ಯುತ್ ಭದ್ರತೆ.",
      tag: "ಸಹಾಯಧನ",
      icon: "☀️",
      steps: [
        "1. ಕ್ರೆಡಲ್ (KREDL) ಅಥವಾ ಇಂಧನ ಇಲಾಖೆಯ ಪೋರ್ಟಲ್ ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
        "2. ಬೋರೆವೆಲ್ ಅಥವಾ ನೀರಿನ ಮೂಲದ ಪ್ರಮಾಣಪತ್ರ ಸಲ್ಲಿಸಿ.",
        "3. ಕೇವಲ 10% ರಿಂದ 20% ರಷ್ಟು ರೈತರ ವಂತಿಗೆ ಪಾವತಿಸಿ.",
        "4. ಸರ್ಕಾರಿ ಅನುಮೋದಿತ ಸಂಸ್ಥೆಯು ನಿಮ್ಮ ಹೊಲದಲ್ಲಿ ಸೋಲಾರ್ ಪಂಪ್ ಅಳವಡಿಸುತ್ತದೆ."
      ],
      documents: ["ಆಧಾರ್ ಕಾರ್ಡ್", "ಪಹಣಿ", "ನೀರಿನ ಮೂಲ ದೃಢೀಕರಣ", "ಬ್ಯಾಂಕ್ ಖಾತೆ"],
      voicePrompt: "ಪಿಎಂ ಕುಸುಮ್ ಯೋಜನೆಯಡಿ ಸೋಲಾರ್ ಪಂಪ್‌ಸೆಟ್‌ಗಳಿಗೆ ಶೇಕಡಾ 90 ರವರೆಗೆ ಸಹಾಯಧನ ಸಿಗುತ್ತದೆ. ದಿನದ ವೇಳೆಯಲ್ಲಿ ಉಚಿತ ವಿದ್ಯುತ್‌ನಲ್ಲಿ ನೀರಾವರಿ ಮಾಡಬಹುದು."
    }
  },
  {
    id: "krishi_yantra_dhare",
    category: "Machinery & Equipment",
    eligibilityGroup: "Small & Marginal Farmers",
    icon: "🚜",
    officialUrl: "https://raitamitra.karnataka.gov.in",
    en: {
      title: "Krishi Yantra Dhare",
      benefit: "Farm machinery on low-cost rental",
      eligibility: "Small and marginal farmers across Karnataka",
      description: "Custom Hire Service Centers (CHCs) in every hobli providing tractors, tillers, rotavators, and harvesters at heavily subsidized rental tariffs.",
      tag: "Machinery",
      icon: "🚜",
      steps: [
        "1. Visit the nearest Hobli Custom Hiring Center (CHC).",
        "2. Present Farmer ID (FID) or Aadhaar card.",
        "3. Book required farm machinery for sowing, ploughing, or harvest.",
        "4. Pay nominal hourly or daily rental tariff."
      ],
      documents: ["Aadhaar Card", "Farmer FID / RTC", "Mobile Number"],
      voicePrompt: "Krishi Yantra Dhare provides tractors and farm implements on low hourly rental so small farmers avoid huge machinery debts."
    },
    kn: {
      title: "ಕೃಷಿ ಯಂತ್ರಧಾರೆ",
      benefit: "ಕಡಿಮೆ ವೆಚ್ಚದಲ್ಲಿ ಕೃಷಿ ಯಂತ್ರೋಪಕರಣಗಳ ಬಾಡಿಗೆ",
      eligibility: "ಸಣ್ಣ ಮತ್ತು ಅತಿ ಸಣ್ಣ ರೈತರು",
      description: "ಹೋಬಳಿ ಮಟ್ಟದಲ್ಲಿ ಟ್ರಾಕ್ಟರ್ ಮತ್ತು ಟಿಲ್ಲರ್ಗಳನ್ನು ಅತ್ಯಂತ ಕಡಿಮೆ ದರದಲ್ಲಿ ಬಾಡಿಗೆಗೆ ನೀಡುವ ಕೃಷಿ ಯಂತ್ರಧಾರೆ ಕೇಂದ್ರಗಳು.",
      tag: "ಯಂತ್ರೋಪಕರಣ",
      icon: "🚜",
      steps: [
        "1. ನಿಮ್ಮ ಸಮೀಪದ ಹೋಬಳಿ ಕೃಷಿ ಯಂತ್ರಧಾರೆ ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡಿ.",
        "2. ನಿಮ್ಮ ಎಫ್‌ಐಡಿ (FID) ಅಥವಾ ಆಧಾರ್ ಕಾರ್ಡ್ ತೋರಿಸಿ.",
        "3. ಉಳುಮೆ ಅಥವಾ ಕೊಯ್ಲು ಯಂತ್ರಗಳನ್ನು ಮುಂಗಡವಾಗಿ ಬುಕ್ ಮಾಡಿ.",
        "4. ರಿಯಾಯಿತಿ ಬಾಡಿಗೆ ದರವನ್ನು ಪಾವತಿಸಿ ಯಂತ್ರ ಬಳಸಿ."
      ],
      documents: ["ಆಧಾರ್ ಕಾರ್ಡ್", "ರೈತ FID / ಪಹಣಿ", "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ"],
      voicePrompt: "ಕೃಷಿ ಯಂತ್ರಧಾರೆ ಮೂಲಕ ಕಡಿಮೆ ಬಾಡಿಗೆಗೆ ಟ್ರಾಕ್ಟರ್ ಮತ್ತು ಆಧುನಿಕ ಉಪಕರಣಗಳು ಸಿಗುತ್ತವೆ. ಸ್ವಂತ ಯಂತ್ರ ಖರೀದಿಸುವ ಹೊರೆ ತಪ್ಪಿಸಬಹುದು."
    }
  },
  {
    id: "raitha_vidya_nidhi",
    category: "Education & Welfare",
    eligibilityGroup: "Farmers' Children",
    icon: "🎓",
    officialUrl: "https://ssp.postmatric.karnataka.gov.in",
    en: {
      title: "Raitha Vidya Nidhi 2026",
      benefit: "Scholarships up to ₹11,000 for children",
      eligibility: "Children of registered farmers in Karnataka",
      description: "Direct annual financial scholarships for farmers' sons and daughters pursuing PUC, ITI, Diploma, Degree, Nursing, or PG courses.",
      tag: "Education",
      icon: "🎓",
      steps: [
        "1. Apply on the State Scholarship Portal (SSP Karnataka).",
        "2. Enter student's Aadhaar and parent's Farmer FID.",
        "3. Provide college admission registration number.",
        "4. Scholarship amount is transferred via DBT to student's account."
      ],
      documents: ["Student Aadhaar Card", "Parent FID / Land RTC", "College Fee Receipt", "Study Certificate"],
      voicePrompt: "Raitha Vidya Nidhi grants up to 11,000 rupees scholarship directly to farmers' children pursuing college degrees and technical education."
    },
    kn: {
      title: "ರೈತ ವಿದ್ಯಾ ನಿಧಿ 2026",
      benefit: "ಮಕ್ಕಳಿಗೆ ₹11,000 ವರೆಗೆ ವಿದ್ಯಾರ್ಥಿವೇತನ",
      eligibility: "ಕರ್ನಾಟಕದ ನೋಂದಾಯಿತ ರೈತರ ಮಕ್ಕಳು",
      description: "ಪಿಯುಸಿ, ಐಟಿಐ, ಡಿಪ್ಲೋಮಾ, ಪದವಿ ವ್ಯಾಸಂಗ ಮಾಡುತ್ತಿರುವ ರೈತರ ಮಕ್ಕಳಿಗೆ ವಾರ್ಷಿಕ ಆರ್ಥಿಕ ವಿದ್ಯಾರ್ಥಿವೇತನ.",
      tag: "ಶಿಕ್ಷಣ",
      icon: "🎓",
      steps: [
        "1. ಕರ್ನಾಟಕ ಸ್ಟೇಟ್ ಸ್ಕಾಲರ್‌ಶಿಪ್ ಪೋರ್ಟಲ್ (SSP) ಮೂಲಕ ಆನ್‌ಲೈನ್ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
        "2. ವಿದ್ಯಾರ್ಥಿಯ ಆಧಾರ್ ಮತ್ತು ಪೋಷಕರ ರೈತ FID ನಮೂದಿಸಿ.",
        "3. ಕಾಲೇಜು ಪ್ರವೇಶ ಸಂಖ್ಯೆ ಮತ್ತು ದಾಖಲಾತಿ ವಿವರ ನೀಡಿ.",
        "4. ವಿದ್ಯಾರ್ಥಿವೇತನ ಹಣವು ವಿದ್ಯಾರ್ಥಿಯ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ನೇರವಾಗಿ ಜಮೆಯಾಗುತ್ತದೆ."
      ],
      documents: ["ವಿದ್ಯಾರ್ಥಿಯ ಆಧಾರ್ ಕಾರ್ಡ್", "ಪೋಷಕರ FID / ಪಹಣಿ", "ಕಾಲೇಜು ಶುಲ್ಕ ರಸೀದಿ", "ಅಧ್ಯಯನ ಪ್ರಮಾಣಪತ್ರ"],
      voicePrompt: "ರೈತ ವಿದ್ಯಾ ನಿಧಿ ಯೋಜನೆಯಡಿ ರೈತರ ಮಕ್ಕಳಿಗೆ ಕಾಲೇಜು ವ್ಯಾಸಂಗಕ್ಕಾಗಿ 11 ಸಾವಿರದವರೆಗೆ ನೇರ ವಿದ್ಯಾರ್ಥಿವೇತನ ಸಿಗುತ್ತದೆ."
    }
  },
  {
    id: "krishi_vistara",
    category: "Subsidies & Energy",
    eligibilityGroup: "Small & Marginal Farmers",
    icon: "🏭",
    officialUrl: "https://raitamitra.karnataka.gov.in",
    en: {
      title: "Krishi Vistara Scheme",
      benefit: "Processing & Market Linkage Support",
      eligibility: "Small farmers, FPOs, and Agri-entrepreneurs",
      description: "Special initiative supporting post-harvest storage, food processing units, value addition, and agricultural biomass recycling.",
      tag: "New Budget",
      icon: "🏭",
      steps: [
        "1. Submit value addition or processing proposal to District Joint Director of Agriculture.",
        "2. Verification of farm produce capacity.",
        "3. Grant approval and capital subsidy disbursement.",
        "4. Linkage with Karnataka state agri-marketing networks."
      ],
      documents: ["Project Report", "Land Records", "FPO / Farmer Registration", "Bank Account Details"],
      voicePrompt: "Krishi Vistara supports processing and value-addition units to increase farmers' income from farm harvest."
    },
    kn: {
      title: "ಕೃಷಿ ವಿಸ್ತಾರ ಯೋಜನೆ",
      benefit: "ಸಂಸ್ಕರಣೆ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಸಂಪರ್ಕ ಬೆಂಬಲ",
      eligibility: "ಸಣ್ಣ ರೈತರು, FPO ಗಳು ಮತ್ತು ಕೃಷಿ ಉದ್ಯಮಿಗಳು",
      description: "ಕೊಯ್ಲಿನ ನಂತರದ ಸಂಸ್ಕರಣೆ, ಮೌಲ್ಯವರ್ಧನೆ ಮತ್ತು ಕೃಷಿ ತ್ಯಾಜ್ಯ ಮರುಬಳಕೆಯ ಮೇಲೆ ಕೇಂದ್ರೀಕರಿಸುವ ವಿಶೇಷ ಬಜೆಟ್ ಯೋಜನೆ.",
      tag: "ಹೊಸ ಬಜೆಟ್",
      icon: "🏭",
      steps: [
        "1. ಜಿಲ್ಲಾ ಜಂಟಿ ಕೃಷಿ ನಿರ್ದೇಶಕರಿಗೆ ಮೌಲ್ಯವರ್ಧನಾ ಯೋಜನಾ ವರದಿ ಸಲ್ಲಿಸಿ.",
        "2. ಕೃಷಿ ಉತ್ಪನ್ನ ಮತ್ತು ತಾಂತ್ರಿಕ ಕಾರ್ಯಸಾಧ್ಯತೆ ಪರಿಶೀಲನೆ.",
        "3. ಯೋಜನಾ ಅನುಮೋದನೆ ಮತ್ತು ಬಂಡವಾಳ ಸಹಾಯಧನ ಬಿಡುಗಡೆ.",
        "4. ಕೃಷಿ ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಮಳಿಗೆಗಳ ಸಂಪರ್ಕ ಕಲ್ಪಿಸುವುದು."
      ],
      documents: ["ಯೋಜನಾ ವರದಿ", "ಭೂ ದಾಖಲೆಗಳು", "FID ವಿವರ", "ಬ್ಯಾಂಕ್ ಖಾತೆ ವಿವರ"],
      voicePrompt: "ಕೃಷಿ ವಿಸ್ತಾರ ಯೋಜನೆಯು ಬೆಳೆಗಳ ಮೌಲ್ಯವರ್ಧನೆ ಮತ್ತು ಸಂಸ್ಕರಣೆಗೆ ಆರ್ಥಿಕ ನೆರವು ನೀಡಿ ರೈತರ ಆದಾಯ ಹೆಚ್ಚಿಸಲು ನೆರವಾಗುತ್ತದೆ."
    }
  },
  {
    id: "krishi_bhagya_2026",
    category: "Irrigation & Water",
    eligibilityGroup: "Borewell / Water Source",
    icon: "💧",
    officialUrl: "https://raitamitra.karnataka.gov.in",
    en: {
      title: "Krishi Bhagya (Reintroduced)",
      benefit: "90% Subsidy for Rainwater Harvesting",
      eligibility: "Dry-land farmers in 131 rain-fed taluks",
      description: "Financial grants for constructing on-farm ponds ('Krishi Honda'), polyhouse, and micro-irrigation systems to secure critical harvest irrigation.",
      tag: "Water Management",
      icon: "💧",
      steps: [
        "1. Apply at nearest Raitha Samparka Kendra (RSK).",
        "2. Field engineer surveys farm coordinates for farm pond site.",
        "3. Construction of farm pond (Krishi Honda) with polythene lining.",
        "4. Verification and 90% subsidy direct credit."
      ],
      documents: ["Aadhaar Card", "RTC (Minimum 1 acre rainfed land)", "Bank Passbook", "FID"],
      voicePrompt: "Krishi Bhagya provides 90% subsidy for building farm ponds, protecting rain-dependent crops during dry spells."
    },
    kn: {
      title: "ಕೃಷಿ ಭಾಗ್ಯ (ಮರುಜಾರಿ)",
      benefit: "ಮಳೆನೀರು ಕೊಯ್ಲಿಗೆ 90% ಸಹಾಯಧನ",
      eligibility: "131 ಮಳೆ ಆಧಾರಿತ ತಾಲೂಕುಗಳ ಒಣಭೂಮಿ ರೈತರು",
      description: "ನೀರಾವರಿ ಭದ್ರತೆಗಾಗಿ 'ಕೃಷಿ ಹೊಂಡ' ನಿರ್ಮಾಣ, ಪಾಲಿಥೀನ್ ಹೊದಿಕೆ ಮತ್ತು ಡೀಸೆಲ್ ಪಂಪ್ ಖರೀದಿಗೆ 90% ವರೆಗೆ ಅನುದಾನ.",
      tag: "ನೀರಿನ ನಿರ್ವಹಣೆ",
      icon: "💧",
      steps: [
        "1. ನಿಮ್ಮ ಹತ್ತಿರದ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
        "2. ಕೃಷಿ ಅಧಿಕಾರಿಗಳಿಂದ ಸ್ಥಳ ಪರಿಶೀಲನೆ ಮತ್ತು ಹೊಂಡದ ಅಳತೆ ನಿಗದಿ.",
        "3. ಕೃಷಿ ಹೊಂಡ ನಿರ್ಮಾಣ ಮತ್ತು ಪಾಲಿಥಿನ್ ಹಾಳೆ ಅಳವಡಿಕೆ.",
        "4. ಜಿಪಿಎಸ್ ಪರಿಶೀಲನೆಯ ನಂತರ 90% ಸಹಾಯಧನ ಖಾತೆಗೆ ಜಮೆ."
      ],
      documents: ["ಆಧಾರ್ ಕಾರ್ಡ್", "ಒಣಭೂಮಿ ಪಹಣಿ (RTC)", "ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್", "FID"],
      voicePrompt: "ಕೃಷಿ ಭಾಗ್ಯ ಯೋಜನೆಯಡಿ ಕೃಷಿ ಹೊಂಡ ನಿರ್ಮಾಣಕ್ಕೆ ಶೇಕಡಾ 90 ರಷ್ಟು ಸಹಾಯಧನ ಸಿಗುತ್ತದೆ. ಮಳೆನೀರನ್ನು ಸಂಗ್ರಹಿಸಿ ಬೆಳೆಗೆ ನೀಡಬಹುದು."
    }
  },
  {
    id: "sasya_sanjeevini",
    category: "Plant & Soil Health",
    eligibilityGroup: "All Farmers",
    icon: "🌿",
    officialUrl: "https://raitamitra.karnataka.gov.in",
    en: {
      title: "Sasya Sanjeevini",
      benefit: "Early Pest & Disease Identification",
      eligibility: "All Farmers in Karnataka",
      description: "Equipped mobile plant health clinics that visit villages to detect crop pests and soil deficiencies, providing on-the-spot remedy prescriptions.",
      tag: "Plant Health",
      icon: "🌿",
      steps: [
        "1. Call village agriculture assistant or toll-free Krishi helpline.",
        "2. Mobile clinic visits village cluster with diagnostic equipment.",
        "3. Instant laboratory testing of affected plant and leaf samples.",
        "4. Free advisory prescription for treatment."
      ],
      documents: ["Affected crop sample", "Farmer name and contact number"],
      voicePrompt: "Sasya Sanjeevini provides free plant health mobile clinics right in your village to diagnose crop diseases early."
    },
    kn: {
      title: "ಸಸ್ಯ ಸಂಜೀವಿನಿ",
      benefit: "ಕೀಟ ಮತ್ತು ರೋಗಗಳ ಆರಂಭಿಕ ಪತ್ತೆ",
      eligibility: "ಕರ್ನಾಟಕದ ಎಲ್ಲಾ ರೈತರು",
      description: "ಬೆಳೆ ಕೀಟಗಳು ಮತ್ತು ರೋಗಗಳನ್ನು ಶೀಘ್ರವಾಗಿ ಪತ್ತೆಹಚ್ಚಿ ಪರಿಹಾರ ಒದಗಿಸಲು ಸಂಚಾರಿ ಸಸ್ಯ ಆರೋಗ್ಯ ಚಿಕಿತ್ಸಾಲಯಗಳು.",
      tag: "ಸಸ್ಯ ಆರೋಗ್ಯ",
      icon: "🌿",
      steps: [
        "1. ಗ್ರಾಮ ಕೃಷಿ ಸಹಾಯಕರನ್ನು ಸಂಪರ್ಕಿಸಿ ಅಥವಾ ಕೃಷಿ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ.",
        "2. ಸಂಚಾರಿ ಪ್ರಯೋಗಾಲಯವು ನಿಮ್ಮ ಗ್ರಾಮಕ್ಕೆ ಭೇಟಿ ನೀಡುತ್ತದೆ.",
        "3. ಪೀಡಿತ ಬೆಳೆಯ ಎಲೆ ಅಥವಾ ಕಾಂಡದ ಮಾದರಿಯನ್ನು ತಕ್ಷಣ ಪರೀಕ್ಷಿಸಲಾಗುತ್ತದೆ.",
        "4. ಸೂಕ್ತ ಔಷಧ ಸಿಂಪಡಣೆ ಮತ್ತು ನಿಯಂತ್ರಣ ಸಲಹೆಗಳನ್ನು ಉಚಿತವಾಗಿ ಪಡೆಯಿರಿ."
      ],
      documents: ["ರೋಗ ಬಾಧಿತ ಬೆಳೆಯ ಮಾದರಿ", "ರೈತರ ಹೆಸರು ಮತ್ತು ಮೊಬೈಲ್ ಸಂಖ್ಯೆ"],
      voicePrompt: "ಸಸ್ಯ ಸಂಜೀವಿನಿ ಸಂಚಾರಿ ವಾಹನಗಳ ಮೂಲಕ ನಿಮ್ಮ ಹೊಲದಲ್ಲೇ ಬೆಳೆ ರೋಗಗಳನ್ನು ಉಚಿತವಾಗಿ ಪರೀಕ್ಷಿಸಿ ಸರಿಯಾದ ಔಷಧ ಶಿಫಾರಸು ಪಡೆಯಿರಿ."
    }
  },
  {
    id: "ksheera_siri",
    category: "Dairy & Livestock",
    eligibilityGroup: "Dairy Farmers (KMF)",
    icon: "🥛",
    officialUrl: "https://www.kmfnandini.coop",
    en: {
      title: "Ksheera Siri",
      benefit: "₹5 per litre incentive for milk",
      eligibility: "Dairy farmers registered with KMF Milk Cooperatives",
      description: "Direct cash incentive of ₹5 per litre credited directly into dairy farmers' bank accounts for milk supplied to village milk dairy societies.",
      tag: "Dairy",
      icon: "🥛",
      steps: [
        "1. Register as a member of local Milk Producers Cooperative Society (MPCS).",
        "2. Supply cow or buffalo milk daily to the cooperative center.",
        "3. Monthly litres authenticated via automated milk testing machine.",
        "4. State incentive of ₹5/litre deposited via DBT directly."
      ],
      documents: ["Milk Society Membership Card", "Aadhaar Card", "Bank Account Details"],
      voicePrompt: "Ksheera Siri credits ₹5 direct cash incentive for every litre of milk supplied to KMF cooperative societies."
    },
    kn: {
      title: "ಕ್ಷೀರ ಸಿರಿ",
      benefit: "ಹಾಲಿಗೆ ಪ್ರತಿ ಲೀಟರ್ಗೆ ₹5 ಪ್ರೋತ್ಸಾಹಧನ",
      eligibility: "KMF ಹಾಲು ಒಕ್ಕೂಟಗಳಲ್ಲಿ ನೋಂದಾಯಿತ ಹೈನುಗಾರಿಕೆ ರೈತರು",
      description: "ಗ್ರಾಮ ಹಾಲು ಉತ್ಪಾದಕರ ಸಹಕಾರ ಸಂಘಗಳಿಗೆ ಸರಬರಾಜು ಮಾಡುವ ಹಾಲಿಗೆ ಪ್ರತಿ ಲೀಟರ್‌ಗೆ ₹5 ನೇರ ಆರ್ಥಿಕ ಪ್ರೋತ್ಸಾಹಧನ.",
      tag: "ಹೈನುಗಾರಿಕೆ",
      icon: "🥛",
      steps: [
        "1. ನಿಮ್ಮ ಗ್ರಾಮದ ಹಾಲು ಉತ್ಪಾದಕರ ಸಹಕಾರ ಸಂಘದ (MPCS) ಸದಸ್ಯರಾಗಿ.",
        "2. ಪ್ರತಿದಿನ ಸಂಘಕ್ಕೆ ಹಾಲು ಸರಬರಾಜು ಮಾಡಿ ತೂಕ ಮತ್ತು ಫ್ಯಾಟ್ ದಾಖಲಿಸಿ.",
        "3. ಮಾಸಿಕ ಸರಬರಾಜು ಮಾಡಿದ ಒಟ್ಟು ಹಾಲಿನ ಪ್ರಮಾಣ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ದಾಖಲಾಗುತ್ತದೆ.",
        "4. ಪ್ರತಿ ಲೀಟರ್‌ಗೆ ₹5 ರಂತೆ ಪ್ರೋತ್ಸಾಹಧನವು ನೇರವಾಗಿ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಜಮೆಯಾಗುತ್ತದೆ."
      ],
      documents: ["ಹಾಲು ಸಂಘದ ಸದಸ್ಯತ್ವ ಪಾಸ್‌ಬುಕ್", "ಆಧಾರ್ ಕಾರ್ಡ್", "ಬ್ಯಾಂಕ್ ಖಾತೆ"],
      voicePrompt: "ಕ್ಷೀರ ಸಿರಿ ಯೋಜನೆಯಡಿ ಹಾಲು ಸರಬರಾಜು ಮಾಡುವ ಪ್ರತಿಯೊಬ್ಬ ಹೈನುಗಾರರಿಗೆ ಲೀಟರ್‌ಗೆ 5 ರೂಪಾಯಿ ನೇರ ಸಹಾಯಧನ ಸಿಗುತ್ತದೆ."
    }
  },
  {
    id: "pm_kmy_pension",
    category: "Central Schemes",
    eligibilityGroup: "Small & Marginal Farmers",
    icon: "👴",
    officialUrl: "https://maandhan.in",
    en: {
      title: "PM Kisan MaanDhan (Pension)",
      benefit: "₹3,000 Monthly Pension after 60",
      eligibility: "Small and marginal farmers aged 18 to 40",
      description: "Voluntary contributory pension scheme ensuring ₹3,000 monthly pension after attaining 60 years with matching central government contribution.",
      tag: "Pension",
      icon: "👴",
      steps: [
        "1. Visit Common Service Center (CSC) with Aadhaar and bank passbook.",
        "2. Pay modest monthly contribution (₹55 to ₹200 based on entry age).",
        "3. Central government deposits equal matching contribution.",
        "4. Guaranteed ₹3,000 monthly pension starts automatically at age 60."
      ],
      documents: ["Aadhaar Card", "Savings Bank Account", "Cultivable Land Record"],
      voicePrompt: "PM Kisan MaanDhan gives small farmers 3,000 rupees monthly pension after age 60 with central government matching contributions."
    },
    kn: {
      title: "ಪಿಎಂ ಕಿಸಾನ್ ಮಾಂಧನ್ (ಪಿಂಚಣಿ)",
      benefit: "60 ವರ್ಷದ ನಂತರ ₹3,000 ಮಾಸಿಕ ಪಿಂಚಣಿ",
      eligibility: "18 ರಿಂದ 40 ವರ್ಷ ವಯಸ್ಸಿನ ಸಣ್ಣ ಮತ್ತು ಅತಿ ಸಣ್ಣ ರೈತರು",
      description: "ರೈತರಿಗಾಗಿ ವೃದ್ಧಾಪ್ಯ ಸಾಮಾಜಿಕ ಭದ್ರತಾ ಪಿಂಚಣಿ ಯೋಜನೆ. ಕೇಂದ್ರ ಸರ್ಕಾರದ ಸಮಾನ ವಂತಿಗೆಯೊಂದಿಗೆ ವೃದ್ಧಾಪ್ಯದಲ್ಲಿ ಖಾತರಿ ಮಾಸಿಕ ಪಿಂಚಣಿ.",
      tag: "ಪಿಂಚಣಿ",
      icon: "👴",
      steps: [
        "1. ಹತ್ತಿರದ ಸಿಎಸ್‌ಸಿ (CSC) ಕೇಂದ್ರಕ್ಕೆ ಆಧಾರ್ ಮತ್ತು ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್‌ನೊಂದಿಗೆ ಭೇಟಿ ನೀಡಿ.",
        "2. ವಯಸ್ಸಿಗೆ ಅನುಗುಣವಾಗಿ ಮಾಸಿಕ ₹55 ರಿಂದ ₹200 ವರೆಗೆ ವಂತಿಗೆ ಪಾವತಿಸಿ.",
        "3. ಕೇಂದ್ರ ಸರ್ಕಾರವು ಅಷ್ಟೇ ಮೊತ್ತದ ಸಮಾನ ವಂತಿಗೆಯನ್ನು ಜಮೆ ಮಾಡುತ್ತದೆ.",
        "4. 60 ವರ್ಷ ತುಂಬಿದ ನಂತರ ಜೀವಿತಾವಧಿಯವರೆಗೆ ಪ್ರತಿ ತಿಂಗಳು ₹3,000 ಪಿಂಚಣಿ ಸಿಗುತ್ತದೆ."
      ],
      documents: ["ಆಧಾರ್ ಕಾರ್ಡ್", "ಉಳಿತಾಯ ಬ್ಯಾಂಕ್ ಖಾತೆ", "ಪಹಣಿ ದಾಖಲೆ"],
      voicePrompt: "ಪಿಎಂ ಕಿಸಾನ್ ಮಾಂಧನ್ ಯೋಜನೆಯಿಂದ 60 ವರ್ಷದ ನಂತರ ಪ್ರತಿ ತಿಂಗಳು 3 ಸಾವಿರ ರೂಪಾಯಿ ಪಿಂಚಣಿ ಖಾತರಿಯಾಗಿ ಸಿಗುತ್ತದೆ."
    }
  },
  {
    id: "namo_drone_didi",
    category: "Machinery & Equipment",
    eligibilityGroup: "Women SHGs",
    icon: "🚁",
    officialUrl: "https://agricoop.nic.in",
    en: {
      title: "Namo Drone Didi",
      benefit: "80% Subsidy on Agri-Drones",
      eligibility: "Women Self Help Groups (SHGs)",
      description: "Empowering rural women SHGs with heavy agricultural drones and pilot training to offer fertilizer and pesticide spraying services to local farmers.",
      tag: "Modern Tech",
      icon: "🚁",
      steps: [
        "1. Application through NRLM / State Rural Livelihood Mission.",
        "2. SHG receives 80% subsidy (up to ₹8 Lakh) on drone purchase.",
        "3. 15-day certified drone pilot training for women members.",
        "4. Rent spraying services to village farmers for income generation."
      ],
      documents: ["SHG Registration Certificate", "Member Aadhaar Cards", "Bank Account Details"],
      voicePrompt: "Namo Drone Didi provides 80% subsidy to Women Self Help Groups to purchase agricultural spraying drones."
    },
    kn: {
      title: "ನಮೋ ಡ್ರೋನ್ ದೀದಿ",
      benefit: "ಕೃಷಿ ಡ್ರೋನ್ಗಳ ಮೇಲೆ 80% ಸಹಾಯಧನ",
      eligibility: "ಮಹಿಳಾ ಸ್ವಸಹಾಯ ಸಂಘಗಳು (SHGs)",
      description: "ಗೊಬ್ಬರ ಮತ್ತು ಕೀಟನಾಶಕ ಸಿಂಪಡಣೆಗೆ ರೈತರಿಗೆ ಬಾಡಿಗೆ ಸೇವೆ ನೀಡಲು ಮಹಿಳಾ ಸಂಘಗಳಿಗೆ ಡ್ರೋನ್ ಮತ್ತು ಪೈಲಟ್ ತರಬೇತಿ.",
      tag: "ಆಧುನಿಕ ತಂತ್ರಜ್ಞಾನ",
      icon: "🚁",
      steps: [
        "1. ರಾಜ್ಯ ಗ್ರಾಮೀಣ ಜೀವನೋಪಾಯ ಅಭಿಯಾನ (NRLM) ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
        "2. ಸ್ವಸಹಾಯ ಸಂಘಕ್ಕೆ ₹8 ಲಕ್ಷದವರೆಗೆ ಶೇಕಡಾ 80 ರಷ್ಟು ಡ್ರೋನ್ ಸಹಾಯಧನ.",
        "3. ಮಹಿಳಾ ಸದಸ್ಯರಿಗೆ 15 ದಿನಗಳ ಅಧಿಕೃತ ಡ್ರೋನ್ ಪೈಲಟ್ ತರಬೇತಿ.",
        "4. ಗ್ರಾಮದ ರೈತರ ಹೊಲಗಳಲ್ಲಿ ಕೀಟನಾಶಕ ಸಿಂಪಡಿಸಿ ಬಾಡಿಗೆ ಆದಾಯ ಪಡೆಯಿರಿ."
      ],
      documents: ["ಸ್ವಸಹಾಯ ಸಂಘದ ನೋಂದಣಿ ಪ್ರಮಾಣಪತ್ರ", "ಆಧಾರ್ ಕಾರ್ಡ್", "ಬ್ಯಾಂಕ್ ಖಾತೆ ವಿವರ"],
      voicePrompt: "ನಮೋ ಡ್ರೋನ್ ದೀದಿ ಯೋಜನೆಯಡಿ ಮಹಿಳಾ ಸಂಘಗಳಿಗೆ ಕೃಷಿ ಡ್ರೋನ್ ಖರೀದಿಸಲು ಶೇಕಡಾ 80 ರಷ್ಟು ಸಹಾಯಧನ ಮತ್ತು ಪೈಲಟ್ ತರಬೇತಿ ಸಿಗುತ್ತದೆ."
    }
  },
  {
    id: "miss_loan",
    category: "Credit & Loans",
    eligibilityGroup: "All Farmers",
    icon: "🏦",
    officialUrl: "https://www.nabard.org",
    en: {
      title: "Modified Interest Subvention (MISS)",
      benefit: "Short term crop loans at 4% effective interest",
      eligibility: "Farmers availing Kisan Credit Card (KCC) loans",
      description: "Interest subvention scheme providing crop loans up to ₹3 Lakh at an effective annual interest rate of just 4% upon prompt repayment.",
      tag: "Credit",
      icon: "🏦",
      steps: [
        "1. Apply for Kisan Credit Card (KCC) at nearest bank branch or PAC.",
        "2. Submit crop cultivation area and land RTC.",
        "3. Draw crop cultivation expenses at 7% baseline rate.",
        "4. Repay on or before due date to receive 3% instant rebate, resulting in 4% rate."
      ],
      documents: ["Aadhaar Card", "Land RTC / Pahani", "No-Dues Certificate", "KCC Application"],
      voicePrompt: "Modified Interest Subvention allows farmers to access bank crop loans up to 3 Lakh rupees at just 4 percent interest rate."
    },
    kn: {
      title: "ಬಡ್ಡಿ ಸಹಾಯಧನ ಯೋಜನೆ (MISS)",
      benefit: "4% ರಿಯಾಯಿತಿ ಬಡ್ಡಿಯಲ್ಲಿ ಕಿಸಾನ್ ಬೆಳೆ ಸಾಲ",
      eligibility: "ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ (KCC) ಹೊಂದಿರುವ ರೈತರು",
      description: "ಸಕಾಲದಲ್ಲಿ ಮರುಪಾವತಿ ಮಾಡಿದರೆ ₹3 ಲಕ್ಷದವರೆಗಿನ ಅಲ್ಪಾವಧಿ ಬೆಳೆ ಸಾಲಗಳಿಗೆ ಕೇವಲ 4% ಬಡ್ಡಿದರ.",
      tag: "ಸಾಲ",
      icon: "🏦",
      steps: [
        "1. ಸಮೀಪದ ಬ್ಯಾಂಕ್ ಅಥವಾ ಪ್ರಾಥಮಿಕ ಕೃಷಿ ಪತ್ತಿನ ಸಂಘದಲ್ಲಿ (PACS) ಕೆಸಿಸಿ ಸಾಲಕ್ಕೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
        "2. ಬೆಳೆ ವಿವರ ಮತ್ತು ಪಹಣಿ ದಾಖಲೆಗಳನ್ನು ಒದಗಿಸಿ.",
        "3. ಸಾಮಾನ್ಯ 7% ಬಡ್ಡಿದರದಲ್ಲಿ ಬೆಳೆ ಸಾಲ ಪಡೆಯಿರಿ.",
        "4. ನಿಯಮಿತವಾಗಿ ಸಾಲ ಮರುಪಾವತಿ ಮಾಡಿ 3% ಬಡ್ಡಿ ರಿಯಾಯಿತಿ ಪಡೆದು ಕೇವಲ 4% ಬಡ್ಡಿ ನೀಡಿ."
      ],
      documents: ["ಆಧಾರ್ ಕಾರ್ಡ್", "ಪಹಣಿ", "ಬಾಕಿ ಇಲ್ಲದ ಪ್ರಮಾಣಪತ್ರ", "ಕೆಸಿಸಿ ಅರ್ಜಿ"],
      voicePrompt: "ಬಡ್ಡಿ ಸಹಾಯಧನ ಯೋಜನೆಯಿಂದ 3 ಲಕ್ಷದವರೆಗಿನ ಬೆಳೆ ಸಾಲವನ್ನು ಕೇವಲ ಶೇಕಡಾ 4 ರಷ್ಟು ಬಡ್ಡಿಯಲ್ಲಿ ಪಡೆಯಬಹುದು."
    }
  },
  {
    id: "pdmc",
    category: "Irrigation & Water",
    eligibilityGroup: "Borewell / Water Source",
    icon: "💧",
    officialUrl: "https://pmksy.gov.in",
    en: {
      title: "Per Drop More Crop (PDMC)",
      benefit: "55% Drip & Sprinkler Capital Subsidy",
      eligibility: "Small and marginal farmers with assured water",
      description: "Direct capital subsidy for installing precision micro-irrigation systems, reducing water consumption by 50% while boosting crop yield.",
      tag: "Water",
      icon: "💧",
      steps: [
        "1. Apply on state horticulture portal.",
        "2. Select certified drip or sprinkler irrigation vendor.",
        "3. Inspection by horticulture field officers.",
        "4. Subsidy directly credited to vendor or beneficiary account."
      ],
      documents: ["Aadhaar Card", "Land Record", "Water Source Proof", "Vendor Quotation"],
      voicePrompt: "Per Drop More Crop gives 55% subsidy for installing modern drip and sprinkler irrigation systems."
    },
    kn: {
      title: "ಪ್ರತಿ ಹನಿ ಹೆಚ್ಚು ಬೆಳೆ (PDMC)",
      benefit: "55% ಹನಿ ಮತ್ತು ತುಂತುರು ನೀರಾವರಿ ಸಹಾಯಧನ",
      eligibility: "ನೀರಿನ ಮೂಲ ಹೊಂದಿರುವ ಸಣ್ಣ ಮತ್ತು ಅತಿ ಸಣ್ಣ ರೈತರು",
      description: "ಹನಿ ಮತ್ತು ತುಂತುರು ನೀರಾವರಿ ಅಳವಡಿಕೆಗೆ 55% ಸಹಾಯಧನ ನೀಡಿ ನೀರಿನ ಬಳಕೆಯನ್ನು ಅರ್ಧದಷ್ಟು ಉಳಿಸುವ ಯೋಜನೆ.",
      tag: "ನೀರು",
      icon: "💧",
      steps: [
        "1. ತೋಟಗಾರಿಕೆ ಅಥವಾ ಕೃಷಿ ಇಲಾಖೆಯ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
        "2. ಸರ್ಕಾರಿ ಮಾನ್ಯತೆ ಪಡೆದ ಹನಿ ನೀರಾವರಿ ಕಂಪನಿಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.",
        "3. ಅಧಿಕಾರಿಗಳಿಂದ ಜಮೀನಿನ ಅಳತೆ ಮತ್ತು ಉಪಕರಣಗಳ ಪರಿಶೀಲನೆ.",
        "4. ಸಹಾಯಧನ ಮೊತ್ತವು ನೇರವಾಗಿ ಬಿಡುಗಡೆಯಾಗುತ್ತದೆ."
      ],
      documents: ["ಆಧಾರ್ ಕಾರ್ಡ್", "ಪಹಣಿ (RTC)", "ನೀರಿನ ಮೂಲ ಪ್ರಮಾಣಪತ್ರ", "ಉಪಕರಣ ಕೊಟೇಶನ್"],
      voicePrompt: "ಪ್ರತಿ ಹನಿ ಹೆಚ್ಚು ಬೆಳೆ ಯೋಜನೆಯಡಿ ಹನಿ ನೀರಾವರಿಗೆ ಶೇಕಡಾ 55 ರಷ್ಟು ಸಹಾಯಧನ ಸಿಗುತ್ತದೆ."
    }
  },
  {
    id: "smam",
    category: "Machinery & Equipment",
    eligibilityGroup: "Small & Marginal Farmers",
    icon: "🚜",
    officialUrl: "https://agrimachinery.nic.in",
    en: {
      title: "Agri Mechanization (SMAM)",
      benefit: "Up to 50% Subsidy on Farm Machinery",
      eligibility: "Small, marginal, SC/ST, and women farmers",
      description: "Capital subsidies for individual purchase of tractors, power tillers, rotavators, and setting up Custom Hiring Centers.",
      tag: "Machinery",
      icon: "🚜",
      steps: [
        "1. Register on agrimachinery.nic.in portal.",
        "2. Choose machinery category and authorized dealer.",
        "3. Upload land records and caste credentials.",
        "4. Receive subsidy grant upon physical delivery inspection."
      ],
      documents: ["Aadhaar Card", "Land RTC", "Bank Account Details", "Dealer Quotation"],
      voicePrompt: "Sub-Mission on Agricultural Mechanization provides up to 50% subsidy for purchasing tractors, tillers, and farm machinery."
    },
    kn: {
      title: "ಕೃಷಿ ಯಾಂತ್ರೀಕರಣ (SMAM)",
      benefit: "ಕೃಷಿ ಯಂತ್ರೋಪಕರಣಗಳ ಮೇಲೆ 50% ಸಹಾಯಧನ",
      eligibility: "ಸಣ್ಣ, ಅತಿ ಸಣ್ಣ ಮತ್ತು ಮಹಿಳಾ ರೈತರು",
      description: "ಟ್ರಾಕ್ಟರ್, ಪವರ್ ಟಿಲ್ಲರ್, ರೋಟಾವೇಟರ್ ಖರೀದಿ ಮತ್ತು ಬಾಡಿಗೆ ಕೇಂದ್ರಗಳ ಸ್ಥಾಪನೆಗೆ 50% ರವರೆಗೆ ಸಹಾಯಧನ.",
      tag: "ಯಂತ್ರೋಪಕರಣ",
      icon: "🚜",
      steps: [
        "1. ಅಗ್ರಿ ಮೆಷಿನರಿ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಆನ್‌ಲೈನ್ ನೋಂದಣಿ ಮಾಡಿಕೊಳ್ಳಿ.",
        "2. ಬೇಕಾದ ಉಪಕರಣ ಮತ್ತು ಅಧಿಕೃತ ಡೀಲರ್ ಆಯ್ಕೆ ಮಾಡಿ.",
        "3. ಪಹಣಿ ಮತ್ತು ರೈತ ದಾಖಲೆಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
        "4. ಉಪಕರಣ ವಿತರಣೆ ಮತ್ತು ಪರಿಶೀಲನೆ ನಂತರ ಸಹಾಯಧನ ಪಡೆಯಿರಿ."
      ],
      documents: ["ಆಧಾರ್ ಕಾರ್ಡ್", "ಪಹಣಿ", "ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್", "ಡೀಲರ್ ಕೊಟೇಶನ್"],
      voicePrompt: "ಕೃಷಿ ಯಾಂತ್ರೀಕರಣ ಯೋಜನೆಯಿಂದ ಟ್ರಾಕ್ಟರ್ ಮತ್ತು ಆಧುನಿಕ ಯಂತ್ರಗಳ ಖರೀದಿಗೆ ಶೇಕಡಾ 50 ರಷ್ಟು ಸಹಾಯಧನ ಸಿಗುತ್ತದೆ."
    }
  },
  {
    id: "shc",
    category: "Plant & Soil Health",
    eligibilityGroup: "All Farmers",
    icon: "🌱",
    officialUrl: "https://soilhealth.dac.gov.in",
    en: {
      title: "Soil Health Card (SHC)",
      benefit: "Free Soil Testing & Nutrient Advisory",
      eligibility: "All farmers across all states",
      description: "Periodic comprehensive testing of 12 chemical and physical soil parameters, providing customized fertilizer dose recommendations to cut cultivation costs.",
      tag: "Soil Health",
      icon: "🌱",
      steps: [
        "1. Soil sample collected from field by village agriculture assistant.",
        "2. Laboratory analysis of N, P, K, pH, and micronutrients.",
        "3. Printed Soil Health Card delivered to farmer.",
        "4. Apply recommended fertilizer doses to prevent soil degradation."
      ],
      documents: ["Land Survey Number", "Farmer Name and Contact"],
      voicePrompt: "Soil Health Card offers free laboratory testing of your farm soil and gives exact fertilizer guidance to cut input costs."
    },
    kn: {
      title: "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ (SHC)",
      benefit: "ಉಚಿತ ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮತ್ತು ರಸಗೊಬ್ಬರ ಶಿಫಾರಸು",
      eligibility: "ಎಲ್ಲಾ ರೈತರು",
      description: "ಮಣ್ಣಿನ 12 ಪೋಷಕಾಂಶಗಳ ಉಚಿತ ಪ್ರಯೋಗಾಲಯ ಪರೀಕ್ಷೆ ಮತ್ತು ಖರ್ಚು ಉಳಿಸುವ ವೈಜ್ಞಾನಿಕ ಗೊಬ್ಬರ ಶಿಫಾರಸು ವರದಿ.",
      tag: "ಮಣ್ಣಿನ ಆರೋಗ್ಯ",
      icon: "🌱",
      steps: [
        "1. ಕೃಷಿ ಸಹಾಯಕರಿಂದ ನಿಮ್ಮ ಹೊಲದ ಮಣ್ಣಿನ ಮಾದರಿ ಸಂಗ್ರಹ.",
        "2. ಜಿಲ್ಲಾ ಪ್ರಯೋಗಾಲಯದಲ್ಲಿ ಮಣ್ಣಿನ ಫಲವತ್ತತೆಯ ಸಮಗ್ರ ಪರೀಕ್ಷೆ.",
        "3. ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಅನ್ನು ನೇರವಾಗಿ ರೈತರಿಗೆ ವಿತರಣೆ.",
        "4. ಶಿಫಾರಸು ಮಾಡಲಾದ ನಿಖರ ಗೊಬ್ಬರ ಬಳಸಿ ಖರ್ಚು ಉಳಿಸಿ."
      ],
      documents: ["ಸರ್ವೆ ನಂಬರ್ / ಪಹಣಿ", "ರೈತರ ಹೆಸರು ಮತ್ತು ಮೊಬೈಲ್"],
      voicePrompt: "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಮೂಲಕ ಉಚಿತ ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ, ಅನಗತ್ಯ ಗೊಬ್ಬರ ಖರ್ಚು ಕಡಿಮೆ ಮಾಡಿ ಹೆಚ್ಚಿನ ಇಳುವರಿ ಪಡೆಯಿರಿ."
    }
  },
  {
    id: "enam",
    category: "Marketing",
    eligibilityGroup: "All Farmers",
    icon: "📱",
    officialUrl: "https://enam.gov.in",
    en: {
      title: "National Agriculture Market (e-NAM)",
      benefit: "Online Pan-India Mandi Trading Access",
      eligibility: "All farmers selling farm produce at APMCs",
      description: "Unified electronic portal connecting farmers directly with traders across 1,300+ markets nationally for competitive price discovery and online payment.",
      tag: "Marketing",
      icon: "📱",
      steps: [
        "1. Register on enam.gov.in or at e-NAM mandi gate.",
        "2. Assay produce sample for scientific quality grading.",
        "3. Electronic transparent bidding by national traders.",
        "4. Direct payment credited online to farmer's bank account."
      ],
      documents: ["Aadhaar Card", "Bank Passbook", "Mandi Entry Gate Pass"],
      voicePrompt: "e-NAM connects you to 1,300 mandis across India to get maximum auction prices for your agricultural produce."
    },
    kn: {
      title: "ಇ-ನ್ಯಾಮ್ (e-NAM) ರಾಷ್ಟ್ರೀಯ ಮಾರುಕಟ್ಟೆ",
      benefit: "ದೇಶವ್ಯಾಪಿ ಆನ್‌ಲೈನ್ ಮಂಡಿ ಹರಾಜು ಪ್ರವೇಶ",
      eligibility: "ಕೃಷಿ ಉತ್ಪನ್ನ ಮಾರಾಟ ಮಾಡುವ ಎಲ್ಲಾ ರೈತರು",
      description: "ಉತ್ತಮ ಬೆಲೆ ಪಡೆಯಲು ದೇಶದ 1,300ಕ್ಕೂ ಹೆಚ್ಚು ಮಂಡಿಗಳೊಂದಿಗೆ ರೈತರನ್ನು ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸುವ ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಪೋರ್ಟಲ್.",
      tag: "ಮಾರುಕಟ್ಟೆ",
      icon: "📱",
      steps: [
        "1. ಎಪಿಎಂಸಿ ಮಂಡಿ ಪ್ರವೇಶದ್ವಾರದಲ್ಲಿ ಅಥವಾ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ನೋಂದಣಿ ಮಾಡಿ.",
        "2. ಕೃಷಿ ಉತ್ಪನ್ನದ ಗುಣಮಟ್ಟ ಪರೀಕ್ಷೆ ಮತ್ತು ಗ್ರೇಡಿಂಗ್ ನಡೆಸಿ.",
        "3. ದೇಶದ ಎಲ್ಲಾ ವ್ಯಾಪಾರಿಗಳಿಂದ ಪಾರದರ್ಶಕ ಆನ್‌ಲೈನ್ ಬಿಡ್ಡಿಂಗ್.",
        "4. ಗರಿಷ್ಠ ಬೆಲೆಗೆ ಒಪ್ಪಿಗೆ ನೀಡಿ ತಕ್ಷಣವೇ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಹಣ ಪಡೆಯಿರಿ."
      ],
      documents: ["ಆಧಾರ್ ಕಾರ್ಡ್", "ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್", "ಮಂಡಿ ಗೇಟ್ ಪಾಸ್"],
      voicePrompt: "ಇ-ನ್ಯಾಮ್ ಮೂಲಕ ನಿಮ್ಮ ಕೃಷಿ ಬೆಳೆಯನ್ನು ದೇಶದ ಯಾವುದೇ ಮಂಡಿಯ ವ್ಯಾಪಾರಿಗಳಿಗೆ ಉತ್ತಮ ಬೆಲೆಗೆ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಮಾರಾಟ ಮಾಡಬಹುದು."
    }
  },
  {
    id: "fpo_promotion",
    category: "Central Schemes",
    eligibilityGroup: "Groups of Farmers",
    icon: "🤝",
    officialUrl: "https://sfacindia.com",
    en: {
      title: "10,000 FPOs Formation Scheme",
      benefit: "₹18 Lakh financial aid per Farmer Producer Group",
      eligibility: "Groups of 300+ farmers forming registered companies",
      description: "Comprehensive financial and operational support to form Farmer Producer Organizations, helping farmers buy inputs cheaply and sell collectively.",
      tag: "Group Farming",
      icon: "🤝",
      steps: [
        "1. Mobilize cluster of farmers in a block.",
        "2. Register as Farmer Producer Company.",
        "3. Apply for matching equity grant up to ₹15 Lakh.",
        "4. Direct collective procurement and marketing."
      ],
      documents: ["FPO Registration", "Farmer Members List", "Bank Account Details"],
      voicePrompt: "Formation of FPOs provides up to 18 Lakh rupees aid to farmer producer groups for collective buying and selling."
    },
    kn: {
      title: "10,000 ಎಫ್‌ಪಿಒ (FPO) ರಚನೆ ಯೋಜನೆ",
      benefit: "ಪ್ರತಿ ರೈತ ಉತ್ಪಾದಕ ಸಂಘಕ್ಕೆ ₹18 ಲಕ್ಷ ಆರ್ಥಿಕ ನೆರವು",
      eligibility: "ರೈತ ಗುಂಪುಗಳು ಮತ್ತು ಕಂಪನಿಗಳು",
      description: "ರೈತರು ಒಗ್ಗೂಡಿ ಕಡಿಮೆ ದರದಲ್ಲಿ ಬಿತ್ತನೆ ಬೀಜ, ಗೊಬ್ಬರ ಖರೀದಿಸಲು ಮತ್ತು ಒಟ್ಟಾಗಿ ಬೆಳೆ ಮಾರಾಟ ಮಾಡಲು ಎಫ್‌ಪಿಒ ರಚನೆ ನೆರವು.",
      tag: "ಗುಂಪು ಕೃಷಿ",
      icon: "🤝",
      steps: [
        "1. ಸ್ಥಳೀಯ ರೈತರನ್ನು ಒಗ್ಗೂಡಿಸಿ ಗುಂಪು ರಚಿಸಿ.",
        "2. ರೈತ ಉತ್ಪಾದಕ ಕಂಪನಿಯಾಗಿ ಅಧಿಕೃತ ನೋಂದಣಿ ಮಾಡಿಕೊಳ್ಳಿ.",
        "3. ₹15 ಲಕ್ಷದವರೆಗೆ ಈಕ್ವಿಟಿ ಅನುದಾನಕ್ಕಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.",
        "4. ಒಟ್ಟಾಗಿ ಮಾರುಕಟ್ಟೆ ಮಳಿಗೆ ಮತ್ತು ಶೇಖರಣಾ ಸೌಲಭ್ಯ ಸ್ಥಾಪಿಸಿ."
      ],
      documents: ["ಕಂಪನಿ ನೋಂದಣಿ ಪತ್ರ", "ಸದಸ್ಯ ರೈತರ ಪಟ್ಟಿ", "ಬ್ಯಾಂಕ್ ಖಾತೆ"],
      voicePrompt: "ರೈತ ಉತ್ಪಾದಕ ಸಂಸ್ಥೆಗಳನ್ನು ರಚಿಸಲು ಸರ್ಕಾರವು 18 ಲಕ್ಷದವರೆಗೆ ಆರ್ಥಿಕ ನೆರವು ನೀಡುತ್ತದೆ. ಗುಂಪು ಕೃಷಿಯಿಂದ ಹೆಚ್ಚಿನ ಲಾಭ ಗಳಿಸಿ."
    }
  }
];

export const SCHEME_CATEGORIES = [
  "All Categories",
  "Central Schemes",
  "State Govt",
  "Crop Insurance",
  "Subsidies & Energy",
  "Machinery & Equipment",
  "Credit & Loans",
  "Irrigation & Water",
  "Education & Welfare",
  "Dairy & Livestock",
  "Plant & Soil Health",
  "Marketing"
];

export const ELIGIBILITY_FILTERS = [
  "All Eligibilities",
  "Landholding Farmers",
  "Small & Marginal Farmers",
  "Farmers in Karnataka (FID)",
  "Borewell / Water Source",
  "Notified Crops",
  "Women SHGs",
  "Farmers' Children",
  "Dairy Farmers (KMF)",
  "All Farmers"
];
