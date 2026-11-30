import express from 'express';
import { 
  startSimulatedCall, 
  processKeypadInput, 
  setOutboundConsent, 
  getOutboundConsent 
} from '../services/telephonyService.js';
import { supabase } from '../config/supabase.js';
import { calculateLedgerTotals } from '../controllers/financeController.js';

const router = express.Router();

/**
 * @route   POST /api/telephony/simulate-call
 * @desc    Simulate an inbound telephone call from a basic keypad phone
 */
router.post('/simulate-call', (req, res, next) => {
  try {
    const { farmerId, phone, language = 'en-IN' } = req.body;
    const session = startSimulatedCall({ farmerId, phone, language });
    return res.status(200).json({
      success: true,
      data: session,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/telephony/keypad-press
 * @desc    Handle simulated DTMF keypad press (1-4)
 */
router.post('/keypad-press', async (req, res, next) => {
  try {
    const { key, language = 'en-IN', farmerId } = req.body;

    // Fetch ledger totals for key 2 if available
    let ledgerTotals = null;
    try {
      const { data: txs } = await supabase.from('farm_transactions').select('*');
      if (txs) {
        ledgerTotals = calculateLedgerTotals(txs);
      }
    } catch (e) {
      console.warn('Could not load ledger for telephony:', e.message);
    }

    const result = await processKeypadInput({ key, language, ledgerTotals });
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/telephony/consent
 * @desc    Get outbound call consent
 */
router.get('/consent', (req, res) => {
  const { farmerId } = req.query;
  const consent = getOutboundConsent(farmerId);
  return res.status(200).json({
    success: true,
    data: consent,
  });
});

/**
 * @route   POST /api/telephony/consent
 * @desc    Toggle outbound call consent
 */
router.post('/consent', (req, res) => {
  const { farmerId, consent } = req.body;
  const result = setOutboundConsent(farmerId, consent);
  return res.status(200).json({
    success: true,
    data: result,
  });
});

export default router;
