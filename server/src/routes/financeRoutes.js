import { Router } from 'express';
import { 
  getFinanceSummary, 
  getFinancialInsights,
  createTransaction, 
  updateTransaction,
  deleteTransaction,
  seedDemoTransactions 
} from '../controllers/financeController.js';
import { 
  handleTransactionProposal, 
  handleFinanceQueryResponse,
  isFinanceQuery,
  isRecordTransactionIntent
} from '../services/financeVoiceService.js';

const router = Router();

router.get('/summary', getFinanceSummary);
router.get('/insights', getFinancialInsights);
router.post('/transactions', createTransaction);
router.put('/transactions/:id', updateTransaction);
router.delete('/transactions/:id', deleteTransaction);
router.post('/seed-demo', seedDemoTransactions);

/**
 * Direct voice-intent parsing endpoint for farm ledger
 */
router.post('/voice-parse', async (req, res, next) => {
  try {
    const { message, language = 'en-IN', farmerId } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ success: false, error: { message: 'Message is required.' } });
    }

    if (isFinanceQuery(message)) {
      const reply = await handleFinanceQueryResponse(message, language, farmerId);
      return res.json({
        success: true,
        type: 'query',
        text: reply,
        transactionProposal: null,
      });
    }

    if (isRecordTransactionIntent(message)) {
      const result = await handleTransactionProposal(message, language);
      return res.json({
        success: true,
        type: 'record',
        text: result.replyText,
        transactionProposal: result.transactionProposal,
        needsClarification: result.needsClarification,
      });
    }

    return res.json({
      success: true,
      type: 'general',
      text: null,
      transactionProposal: null,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
