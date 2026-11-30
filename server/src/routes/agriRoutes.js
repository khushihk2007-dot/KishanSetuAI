import express from 'express';
import { getLiveWeather, getMandiPrices, getRegisteredCropAdvisory } from '../services/agriService.js';
import { supabase } from '../config/supabase.js';

const router = express.Router();

/**
 * @route   GET /api/agri/weather
 * @desc    Get live district weather forecast
 */
router.get('/weather', async (req, res, next) => {
  try {
    const { district = 'belagavi' } = req.query;
    const weather = await getLiveWeather(district);
    return res.status(200).json({
      success: true,
      data: weather,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/agri/mandi
 * @desc    Get verified APMC Mandi prices
 */
router.get('/mandi', (req, res, next) => {
  try {
    const { crop } = req.query;
    const mandiPrices = getMandiPrices(crop);
    return res.status(200).json({
      success: true,
      count: mandiPrices.length,
      data: mandiPrices,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/agri/advisories
 * @desc    Get seasonal crop advisories based on farmer profile
 */
router.get('/advisories', async (req, res, next) => {
  try {
    const { farmerId, language = 'en-IN' } = req.query;

    let farmer = null;
    let query = supabase.from('farmers').select('*, farms(*)');
    if (farmerId) {
      query = query.eq('id', farmerId);
    } else {
      query = query.order('created_at', { ascending: false }).limit(1);
    }
    const { data: farmers } = await query;
    if (farmers && farmers.length > 0) {
      farmer = {
        ...farmers[0],
        farm: farmers[0].farms?.[0] || null,
      };
    }

    const advisories = getRegisteredCropAdvisory(farmer, language);
    return res.status(200).json({
      success: true,
      data: advisories,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
