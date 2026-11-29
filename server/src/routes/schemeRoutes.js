import { Router } from 'express';
import { getSchemes, getSchemeById, checkEligibility } from '../controllers/schemeController.js';

const router = Router();

router.get('/', getSchemes);
router.get('/:id', getSchemeById);
router.post('/:id/check-eligibility', checkEligibility);

export default router;
