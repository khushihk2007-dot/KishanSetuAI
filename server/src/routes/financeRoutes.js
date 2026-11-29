import { Router } from 'express';
import { 
  getFinanceSummary, 
  createTransaction, 
  seedDemoTransactions 
} from '../controllers/financeController.js';

const router = Router();

router.get('/summary', getFinanceSummary);
router.post('/transactions', createTransaction);
router.post('/seed-demo', seedDemoTransactions);

export default router;
