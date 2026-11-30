import { supabase, isConfigured } from '../config/supabase.js';
import { FALLBACK_FARMER } from '../config/mockFallbacks.js';

/**
 * GET /api/farmer/profile
 * Returns the latest registered farmer with their farm details
 */
export async function getFarmerProfile(req, res, next) {
  try {
    if (!isConfigured || !supabase) {
      return res.json({
        success: true,
        exists: true,
        data: FALLBACK_FARMER,
        source: 'demo-farmer-profile',
      });
    }

    const { phone, id } = req.query;

    let query = supabase.from('farmers').select('*, farms(*)');

    if (id) {
      query = query.eq('id', id);
    } else if (phone) {
      query = query.eq('phone', phone);
    } else {
      // Return the most recently updated/created farmer profile
      query = query.order('created_at', { ascending: false }).limit(1);
    }

    const { data: farmers, error } = await query;

    if (error) {
      throw error;
    }

    const farmer = farmers && farmers.length > 0 ? farmers[0] : null;

    if (!farmer) {
      return res.json({
        success: true,
        exists: false,
        data: null,
      });
    }

    res.json({
      success: true,
      exists: true,
      data: {
        ...farmer,
        farm: farmer.farms?.[0] || null,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/farmer/profile
 * Saves or updates farmer personal details and their primary farm
 */
export async function upsertFarmerProfile(req, res, next) {
  try {
    if (!isConfigured || !supabase) {
      return res.status(503).json({
        success: false,
        error: { message: 'Database service is currently unconfigured.' },
      });
    }

    const {
      id,
      fullName,
      phone,
      state,
      district,
      preferredLanguage = 'English',
      farmName = 'Primary Farm',
      location,
      landSize,
      landUnit = 'acres',
      crops = [],
      irrigationType = 'Borewell',
    } = req.body;

    if (!fullName || !phone || !state || !district) {
      return res.status(400).json({
        success: false,
        error: { message: 'Full name, phone, state, and district are required fields.' },
      });
    }

    // 1. Insert or update farmer
    let farmerRecord = null;

    if (id) {
      const { data, error } = await supabase
        .from('farmers')
        .update({
          full_name: fullName.trim(),
          phone: phone.trim(),
          state: state.trim(),
          district: district.trim(),
          preferred_language: preferredLanguage,
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      farmerRecord = data;
    } else {
      // Check if farmer with this phone already exists
      const { data: existing } = await supabase
        .from('farmers')
        .select('*')
        .eq('phone', phone.trim())
        .maybeSingle();

      if (existing) {
        const { data, error } = await supabase
          .from('farmers')
          .update({
            full_name: fullName.trim(),
            state: state.trim(),
            district: district.trim(),
            preferred_language: preferredLanguage,
          })
          .eq('id', existing.id)
          .select()
          .single();

        if (error) throw error;
        farmerRecord = data;
      } else {
        const { data, error } = await supabase
          .from('farmers')
          .insert({
            full_name: fullName.trim(),
            phone: phone.trim(),
            state: state.trim(),
            district: district.trim(),
            preferred_language: preferredLanguage,
          })
          .select()
          .single();

        if (error) throw error;
        farmerRecord = data;
      }
    }

    // 2. Insert or update farm
    let farmRecord = null;
    const cleanLandSize = parseFloat(landSize) || 2.5;
    const cleanCrops = Array.isArray(crops) ? crops : [{ name: 'Wheat', season: 'Rabi' }];

    const { data: existingFarms } = await supabase
      .from('farms')
      .select('*')
      .eq('farmer_id', farmerRecord.id)
      .limit(1);

    if (existingFarms && existingFarms.length > 0) {
      const farmId = existingFarms[0].id;
      const { data, error } = await supabase
        .from('farms')
        .update({
          farm_name: farmName.trim(),
          location: (location || `${district}, ${state}`).trim(),
          land_size: cleanLandSize,
          land_unit: landUnit,
          crops: cleanCrops,
          irrigation_type: irrigationType,
        })
        .eq('id', farmId)
        .select()
        .single();

      if (error) throw error;
      farmRecord = data;
    } else {
      const { data, error } = await supabase
        .from('farms')
        .insert({
          farmer_id: farmerRecord.id,
          farm_name: farmName.trim(),
          location: (location || `${district}, ${state}`).trim(),
          land_size: cleanLandSize,
          land_unit: landUnit,
          crops: cleanCrops,
          irrigation_type: irrigationType,
        })
        .select()
        .single();

      if (error) throw error;
      farmRecord = data;
    }

    res.json({
      success: true,
      message: 'Farmer profile and farm records saved successfully.',
      data: {
        ...farmerRecord,
        farm: farmRecord,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/farmer/demo
 * Creates or resets standard demo farmer "Ramesh Patil" for quick evaluation
 */
export async function createDemoFarmer(req, res, next) {
  try {
    if (!isConfigured || !supabase) {
      return res.json({
        success: true,
        message: 'Demo farmer profile active (fallback mode)',
        data: FALLBACK_FARMER,
      });
    }

    const demoData = {
      fullName: 'Ramesh Patil',
      phone: '9876543210',
      state: 'Karnataka',
      district: 'Belagavi',
      preferredLanguage: 'English',
      farmName: 'Sannidhi Krishi Farm',
      location: 'Hukkeri, Belagavi, Karnataka',
      landSize: 3.5,
      landUnit: 'acres',
      crops: [
        { name: 'Sugarcane', season: 'Annual', variety: 'Co 86032' },
        { name: 'Maize', season: 'Kharif', variety: 'Hybrid 42' },
        { name: 'Gram (Chana)', season: 'Rabi', variety: 'JG 11' },
      ],
      irrigationType: 'Borewell & Sprinkler',
    };

    // Use upsert logic
    req.body = demoData;
    return upsertFarmerProfile(req, res, next);
  } catch (error) {
    next(error);
  }
}
