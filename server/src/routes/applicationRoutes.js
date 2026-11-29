import { Router } from 'express';
import { 
  getApplications, 
  createApplicationDraft, 
  updateApplicationStatus 
} from '../controllers/applicationController.js';

const router = Router();

router.get('/', getApplications);
router.post('/', createApplicationDraft);
router.patch('/:id/status', updateApplicationStatus);

export default router;
