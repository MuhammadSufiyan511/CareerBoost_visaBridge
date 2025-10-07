import { Router } from 'express';
const router = Router();
import { applyToJob, getMyApplications, getJobApplications, getApplicationById, updateApplicationStatus, withdrawApplication } from '../controllers/application.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { applyJobValidator, updateApplicationStatusValidator } from '../middleware/validators.js';

router.post('/apply/:id', authenticate, authorize('job_seeker'), applyJobValidator, applyToJob);
router.get('/my-applications', authenticate, authorize('job_seeker'), getMyApplications);
router.get('/job/:id', authenticate, authorize('employer'), getJobApplications);
router.get('/:id', authenticate, getApplicationById);
router.put('/:id/status', authenticate, authorize('employer'), updateApplicationStatusValidator, updateApplicationStatus);
router.delete('/:id', authenticate, authorize('job_seeker'), withdrawApplication);

export default router;