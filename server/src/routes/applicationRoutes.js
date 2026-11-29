import { Router } from 'express';
import { 
  getApplications, 
  createApplicationDraft, 
  updateApplicationStatus,
  saveOrUpdateDraft,
  submitDemoApplication
} from '../controllers/applicationController.js';

const router = Router();

router.get('/', getApplications);
router.post('/', createApplicationDraft);
router.post('/save', saveOrUpdateDraft);
router.post('/submit-demo', submitDemoApplication);
router.patch('/:id/status', updateApplicationStatus);

export default router;
