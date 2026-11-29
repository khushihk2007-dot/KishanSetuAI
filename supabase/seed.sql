-- ==============================================================================
-- KisanSetu AI — Initial Verified Government Schemes (Seed Data)
-- ==============================================================================

INSERT INTO public.government_schemes (
    scheme_name,
    description,
    department,
    category,
    benefits,
    eligibility_criteria,
    required_documents,
    application_process,
    official_source_url,
    applicable_states,
    verification_status
) VALUES
(
    'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    'Direct income support of ₹6,000 per year to all landholding farmer families across India, payable in three equal four-monthly installments.',
    'Department of Agriculture & Farmers Welfare, Ministry of Agriculture',
    'Direct Income Support',
    '{
        "aid_type": "Direct Cash Benefit",
        "annual_amount_inr": 6000,
        "installments_count": 3,
        "installment_amount_inr": 2000,
        "disbursement_mode": "Direct Benefit Transfer (DBT) to Aadhaar-linked Bank Account"
    }'::jsonb,
    '{
        "land_ownership": "Small and marginal farmers owning cultivable land in rural/urban areas",
        "max_land_size_acres": null,
        "exclusions": [
            "Institutional landholders",
            "Constitutional post holders",
            "Serving/retired government employees",
            "Income tax payers from previous assessment year"
        ]
    }'::jsonb,
    '[
        {"name": "Aadhaar Card", "mandatory": true, "details": "Linked with active mobile number for e-KYC"},
        {"name": "Land Records (Pahani / RTC / Khata)", "mandatory": true, "details": "Proof of cultivable landholding"},
        {"name": "Bank Passbook", "mandatory": true, "details": "Aadhaar-seeded bank account with valid IFSC code"}
    ]'::jsonb,
    'Voice-guided application draft created via KisanSetu AI or submitted through pmkisan.gov.in / Common Service Centers (CSC).',
    'https://pmkisan.gov.in',
    '["All States"]'::jsonb,
    'Verified'
),
(
    'PMKSY — Per Drop More Crop (Drip & Sprinkler Subsidy)',
    'Financial subsidy for installing water-efficient micro-irrigation systems (drip and sprinkler), reducing water usage by up to 50% and improving crop yields.',
    'Department of Agriculture & Farmers Welfare',
    'Irrigation & Water',
    '{
        "aid_type": "Capital Subsidy",
        "small_marginal_subsidy_pct": 55,
        "other_farmers_subsidy_pct": 45,
        "description": "55% subsidy of system benchmark cost for small/marginal farmers (< 5 acres); 45% for other farmers."
    }'::jsonb,
    '{
        "eligible_irrigation_sources": ["Borewell", "Open Well", "Canal", "Farm Pond"],
        "min_land_size_acres": 0.5,
        "max_land_size_acres": 12.5,
        "required_water_source": "Assured water source available on the parcel"
    }'::jsonb,
    '[
        {"name": "Aadhaar Card", "mandatory": true},
        {"name": "Land Record (Pahani/RTC)", "mandatory": true},
        {"name": "Water Source Certificate / Electricity Bill", "mandatory": true},
        {"name": "Soil & Water Test Report", "mandatory": false}
    ]'::jsonb,
    'Field survey followed by quotation submission from empaneled micro-irrigation vendors.',
    'https://pmksy.gov.in',
    '["All States", "Karnataka", "Maharashtra", "Tamil Nadu", "Andhra Pradesh", "Telangana", "Gujarat", "Rajasthan"]'::jsonb,
    'Verified'
),
(
    'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    'Comprehensive crop insurance against unavoidable natural risks from pre-sowing to post-harvest, preventing crop loss distress.',
    'Ministry of Agriculture & Farmers Welfare',
    'Crop Insurance',
    '{
        "aid_type": "Insurance Coverage",
        "farmer_premium_kharif_pct": 2.0,
        "farmer_premium_rabi_pct": 1.5,
        "farmer_premium_horticulture_pct": 5.0,
        "description": "Farmers pay nominal premium (1.5% to 2%); remainder is subsidized equally by Central and State Governments."
    }'::jsonb,
    '{
        "eligible_crops": ["Paddy", "Wheat", "Maize", "Cotton", "Groundnut", "Pulses", "Tomato", "Onion"],
        "notified_areas": "Applicable in government-notified districts for notified crops"
    }'::jsonb,
    '[
        {"name": "Aadhaar Card", "mandatory": true},
        {"name": "Land Possession Certificate / Sowing Certificate", "mandatory": true},
        {"name": "Bank Passbook", "mandatory": true}
    ]'::jsonb,
    'Enrollment via bank branch, CSC, or voice assistant prior to seasonal cut-off date (July 31 for Kharif, Dec 31 for Rabi).',
    'https://pmfby.gov.in',
    '["All States"]'::jsonb,
    'Verified'
),
(
    'Sub-Mission on Agricultural Mechanization (SMAM)',
    'Subsidies up to 50% for procurement of modern agricultural machinery including power tillers, rotavators, tractors, and solar sprayers.',
    'Mechanization and Technology Division, Ministry of Agriculture',
    'Farm Mechanization',
    '{
        "aid_type": "Equipment Subsidy",
        "subsidy_percentage": 50,
        "max_subsidy_amount_inr": 150000,
        "description": "40% to 50% subsidy on purchase price of approved agricultural machinery."
    }'::jsonb,
    '{
        "eligible_applicants": ["Individual farmers", "Self Help Groups (SHGs)", "Farmer Producer Organizations (FPOs)"],
        "prior_benefit_gap_years": 3
    }'::jsonb,
    '[
        {"name": "Aadhaar Card", "mandatory": true},
        {"name": "Land Record (RTC/Pahani)", "mandatory": true},
        {"name": "Bank Account Details", "mandatory": true},
        {"name": "Quotation from Authorized Dealer", "mandatory": true}
    ]'::jsonb,
    'Online registration on SMAM portal (agrimachinery.nic.in) with dealer quotation and subsidy sanction approval.',
    'https://agrimachinery.nic.in',
    '["All States"]'::jsonb,
    'Verified'
);
