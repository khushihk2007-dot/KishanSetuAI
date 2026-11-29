-- ==============================================================================
-- KisanSetu AI — Simplified Hackathon Prototype Schema (5 Tables)
-- ==============================================================================
-- This schema consolidates the data model into 5 core tables using JSONB
-- for flexible, hackathon-ready prototyping without unnecessary join overhead.
-- ==============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. FARMERS (Shared Farmer Identity)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.farmers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    state TEXT NOT NULL,
    district TEXT NOT NULL,
    preferred_language TEXT DEFAULT 'en-IN',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Index for auth lookups
CREATE INDEX IF NOT EXISTS idx_farmers_auth_user ON public.farmers(auth_user_id);

-- ------------------------------------------------------------------------------
-- 2. FARMS (Landholdings & Parcels)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.farms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farmer_id UUID NOT NULL REFERENCES public.farmers(id) ON DELETE CASCADE,
    farm_name TEXT NOT NULL DEFAULT 'Main Farm',
    location TEXT NOT NULL,
    land_size NUMERIC(8,2) NOT NULL,
    land_unit TEXT NOT NULL DEFAULT 'acres',
    crops JSONB DEFAULT '[]'::jsonb, -- e.g. [{"name": "Wheat", "season": "Rabi", "variety": "Sharbati"}]
    irrigation_type TEXT NOT NULL,   -- e.g. 'Drip', 'Borewell', 'Canal', 'Rainfed'
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_farms_farmer_id ON public.farms(farmer_id);

-- ------------------------------------------------------------------------------
-- 3. GOVERNMENT_SCHEMES (Verified Catalog)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.government_schemes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scheme_name TEXT NOT NULL,
    description TEXT NOT NULL,
    department TEXT NOT NULL,
    category TEXT NOT NULL,          -- e.g. 'Direct Income Support', 'Irrigation & Water', 'Crop Insurance'
    benefits JSONB NOT NULL DEFAULT '{}'::jsonb,
    eligibility_criteria JSONB NOT NULL DEFAULT '{}'::jsonb,
    required_documents JSONB NOT NULL DEFAULT '[]'::jsonb,
    application_process TEXT NOT NULL,
    official_source_url TEXT NOT NULL,
    applicable_states JSONB NOT NULL DEFAULT '["All States"]'::jsonb,
    verification_status TEXT DEFAULT 'Verified',
    last_verified_at TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_schemes_category ON public.government_schemes(category);

-- ------------------------------------------------------------------------------
-- 4. APPLICATIONS (Voice-Drafted & Simulated Submissions)
-- ------------------------------------------------------------------------------
-- Valid prototype application statuses:
--   'Draft'
--   'Awaiting Farmer Approval'
--   'Approved for Demo Submission'
--   'Demo Submitted'
--   'Rejected'
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farmer_id UUID NOT NULL REFERENCES public.farmers(id) ON DELETE CASCADE,
    scheme_id UUID NOT NULL REFERENCES public.government_schemes(id) ON DELETE CASCADE,
    application_data JSONB NOT NULL DEFAULT '{}'::jsonb, -- Form fields captured via voice/text
    application_status TEXT NOT NULL DEFAULT 'Draft' CHECK (
        application_status IN (
            'Draft', 
            'Awaiting Farmer Approval', 
            'Approved for Demo Submission', 
            'Demo Submitted', 
            'Rejected'
        )
    ),
    reference_number TEXT UNIQUE NOT NULL, -- e.g. 'KS-SIM-20261129-8472'
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_applications_farmer_id ON public.applications(farmer_id);
CREATE INDEX IF NOT EXISTS idx_applications_scheme_id ON public.applications(scheme_id);
CREATE INDEX IF NOT EXISTS idx_applications_ref_num ON public.applications(reference_number);

-- ------------------------------------------------------------------------------
-- 5. FARM_TRANSACTIONS (Financial Ledger with Deterministic Arithmetic)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.farm_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farmer_id UUID NOT NULL REFERENCES public.farmers(id) ON DELETE CASCADE,
    farm_id UUID REFERENCES public.farms(id) ON DELETE SET NULL,
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('income', 'expense')),
    category TEXT NOT NULL,          -- e.g. 'Seeds', 'Fertilizer', 'Labor', 'Harvest Sale', 'Subsidy'
    amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
    description TEXT,
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transactions_farmer_id ON public.farm_transactions(farmer_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON public.farm_transactions(transaction_date);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all 5 tables
ALTER TABLE public.farmers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.government_schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farm_transactions ENABLE ROW LEVEL SECURITY;

-- 1. Schemes: Publicly readable by all users (authenticated & anon)
DROP POLICY IF EXISTS "Allow public read access to government schemes" ON public.government_schemes;
CREATE POLICY "Allow public read access to government schemes"
    ON public.government_schemes
    FOR SELECT
    USING (true);

-- 2. Farmers: Accessible by owner or during prototype onboarding
DROP POLICY IF EXISTS "Farmers access policy" ON public.farmers;
CREATE POLICY "Farmers access policy"
    ON public.farmers
    FOR ALL
    USING (auth_user_id IS NULL OR auth_user_id = auth.uid())
    WITH CHECK (auth_user_id IS NULL OR auth_user_id = auth.uid());

-- 3. Farms: Accessible by owning farmer
DROP POLICY IF EXISTS "Farms access policy" ON public.farms;
CREATE POLICY "Farms access policy"
    ON public.farms
    FOR ALL
    USING (farmer_id IN (SELECT id FROM public.farmers WHERE auth_user_id IS NULL OR auth_user_id = auth.uid()))
    WITH CHECK (farmer_id IN (SELECT id FROM public.farmers WHERE auth_user_id IS NULL OR auth_user_id = auth.uid()));

-- 4. Applications: Accessible by submitting farmer
DROP POLICY IF EXISTS "Applications access policy" ON public.applications;
CREATE POLICY "Applications access policy"
    ON public.applications
    FOR ALL
    USING (farmer_id IN (SELECT id FROM public.farmers WHERE auth_user_id IS NULL OR auth_user_id = auth.uid()))
    WITH CHECK (farmer_id IN (SELECT id FROM public.farmers WHERE auth_user_id IS NULL OR auth_user_id = auth.uid()));

-- 5. Transactions: Accessible by owning farmer
DROP POLICY IF EXISTS "Transactions access policy" ON public.farm_transactions;
CREATE POLICY "Transactions access policy"
    ON public.farm_transactions
    FOR ALL
    USING (farmer_id IN (SELECT id FROM public.farmers WHERE auth_user_id IS NULL OR auth_user_id = auth.uid()))
    WITH CHECK (farmer_id IN (SELECT id FROM public.farmers WHERE auth_user_id IS NULL OR auth_user_id = auth.uid()));
