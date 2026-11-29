import { Router } from 'express';
import { getFarmerProfile, upsertFarmerProfile, createDemoFarmer } from '../controllers/farmerController.js';

const router = Router();

router.get('/profile', getFarmerProfile);
router.post('/profile', upsertFarmerProfile);
router.post('/demo', createDemoFarmer);

export default router;
