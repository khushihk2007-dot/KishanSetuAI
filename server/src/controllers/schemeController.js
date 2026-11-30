import { supabase, isConfigured } from '../config/supabase.js';
import { FALLBACK_SCHEMES } from '../config/mockFallbacks.js';

/**
 * Deterministically checks eligibility of a farmer against scheme rules
 * @param {Object} scheme - Scheme record
 * @param {Object} farmer - Farmer profile with farm data
 * @returns {{ isEligible: boolean, score: number, reasons: string[], warnings: string[] }}
 */
export function evaluateSchemeEligibility(scheme, farmer = {}) {
  const reasons = [];
  const warnings = [];
  let isEligible = true;

  if (!farmer || Object.keys(farmer).length === 0) {
    return {
      isEligible: null,
      score: 0,
      reasons: ['No farmer profile provided for evaluation'],
      warnings: [],
    };
  }

  const { state, landSize, crops = [], irrigationType } = farmer;

  // 1. State Check
  const applicableStates = Array.isArray(scheme.applicable_states) 
    ? scheme.applicable_states 
    : [];
  
  if (applicableStates.length > 0 && !applicableStates.includes('All States')) {
    if (state && !applicableStates.some((s) => s.toLowerCase() === state.toLowerCase())) {
      isEligible = false;
      reasons.push(`Scheme is only applicable in: ${applicableStates.join(', ')} (Farmer state: ${state})`);
    } else if (state) {
      reasons.push(`Applicable in your state: ${state}`);
    }
  } else {
    reasons.push('Open to all Indian states and Union Territories');
  }

  // 2. Land Size Check
  const criteria = scheme.eligibility_criteria || {};
  const numLandSize = Number(landSize);

  if (!isNaN(numLandSize) && numLandSize > 0) {
    if (criteria.max_land_size_acres && numLandSize > criteria.max_land_size_acres) {
      isEligible = false;
      reasons.push(`Land size (${numLandSize} acres) exceeds scheme maximum of ${criteria.max_land_size_acres} acres`);
    } else if (criteria.max_land_size_acres) {
      reasons.push(`Land size (${numLandSize} acres) qualifies under the ${criteria.max_land_size_acres} acre cap`);
    }

    if (criteria.min_land_size_acres && numLandSize < criteria.min_land_size_acres) {
      isEligible = false;
      reasons.push(`Land size (${numLandSize} acres) is below minimum of ${criteria.min_land_size_acres} acres`);
    }
  }

  // 3. Category-specific rules
  if (scheme.category === 'Irrigation & Water') {
    if (irrigationType && irrigationType.toLowerCase().includes('drip')) {
      warnings.push('Farm already uses drip irrigation; subsidy may apply to system expansion or upgrades.');
    } else {
      reasons.push('Farm qualifies for micro-irrigation capital subsidies');
    }
  }

  if (scheme.category === 'Crop Insurance') {
    if (crops && crops.length > 0) {
      reasons.push(`Notified crops (${crops.map(c => typeof c === 'string' ? c : c.name).join(', ')}) eligible for premium subsidy.`);
    } else {
      warnings.push('Ensure crop sowing details are registered for the current season.');
    }
  }

  return {
    isEligible,
    score: isEligible ? 95 : 30,
    reasons,
    warnings,
  };
}

/**
 * GET /api/schemes
 * Fetches all schemes with optional filtering and farmer eligibility evaluation
 */
export async function getSchemes(req, res, next) {
  try {
    const { category, search, farmer_id } = req.query;

    if (!isConfigured || !supabase) {
      let filtered = [...FALLBACK_SCHEMES];
      if (category && category !== 'All Categories') {
        filtered = filtered.filter(s => s.category?.toLowerCase().includes(category.toLowerCase()));
      }
      if (search && search.trim() !== '') {
        const q = search.toLowerCase();
        filtered = filtered.filter(s => s.scheme_name?.toLowerCase().includes(q) || s.description?.toLowerCase().includes(q));
      }
      return res.json({
        success: true,
        count: filtered.length,
        data: filtered,
        source: 'verified-domain-knowledge',
      });
    }

    let query = supabase
      .from('government_schemes')
      .select('*')
      .order('scheme_name', { ascending: true });

    if (category && category !== 'All Categories') {
      query = query.ilike('category', `%${category}%`);
    }

    if (search && search.trim() !== '') {
      const term = `%${search.trim()}%`;
      query = query.or(`scheme_name.ilike.${term},description.ilike.${term},department.ilike.${term}`);
    }

    const { data: schemes, error } = await query;

    if (error) {
      throw error;
    }

    // Optional: If farmer_id is provided, evaluate eligibility for each scheme
    let farmerProfile = null;
    if (farmer_id) {
      const { data: farmer } = await supabase
        .from('farmers')
        .select('*, farms(*)')
        .eq('id', farmer_id)
        .maybeSingle();

      if (farmer) {
        const primaryFarm = farmer.farms?.[0] || {};
        farmerProfile = {
          state: farmer.state,
          landSize: primaryFarm.land_size,
          crops: primaryFarm.crops,
          irrigationType: primaryFarm.irrigation_type,
        };
      }
    }

    const enrichedSchemes = (schemes || []).map((scheme) => {
      const eligibility = farmerProfile 
        ? evaluateSchemeEligibility(scheme, farmerProfile)
        : null;

      return {
        ...scheme,
        eligibility,
      };
    });

    res.json({
      success: true,
      count: enrichedSchemes.length,
      data: enrichedSchemes,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/schemes/:id
 * Fetches a single scheme by UUID
 */
export async function getSchemeById(req, res, next) {
  try {
    const { id } = req.params;

    if (!isConfigured || !supabase) {
      const scheme = FALLBACK_SCHEMES.find(s => s.id === id || s.scheme_name.toLowerCase().includes(id.toLowerCase())) || FALLBACK_SCHEMES[0];
      return res.json({
        success: true,
        data: scheme,
      });
    }

    const { data: scheme, error } = await supabase
      .from('government_schemes')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !scheme) {
      return res.status(404).json({
        success: false,
        error: { message: `Scheme with ID '${id}' not found.` },
      });
    }

    res.json({
      success: true,
      data: scheme,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/schemes/:id/check-eligibility
 * Evaluates farmer details against a specific scheme
 */
export async function checkEligibility(req, res, next) {
  try {
    if (!isConfigured || !supabase) {
      return res.status(503).json({
        success: false,
        error: { message: 'Database service is currently unconfigured.' },
      });
    }

    const { id } = req.params;
    const { state, landSize, crops, irrigationType } = req.body;

    const { data: scheme, error } = await supabase
      .from('government_schemes')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !scheme) {
      return res.status(404).json({
        success: false,
        error: { message: `Scheme with ID '${id}' not found.` },
      });
    }

    const result = evaluateSchemeEligibility(scheme, {
      state,
      landSize,
      crops,
      irrigationType,
    });

    res.json({
      success: true,
      schemeId: id,
      schemeName: scheme.scheme_name,
      evaluation: result,
    });
  } catch (error) {
    next(error);
  }
}
