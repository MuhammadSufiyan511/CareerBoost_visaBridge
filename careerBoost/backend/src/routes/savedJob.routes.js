import { Router } from 'express';
const router = Router();
import { saveJob, getSavedJobs, unsaveJob, checkIfJobSaved } from '../controllers/savedJob.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

router.post('/', authenticate, authorize('job_seeker'), saveJob);
router.get('/', authenticate, authorize('job_seeker'), getSavedJobs);
router.get('/check/:id', authenticate, authorize('job_seeker'), checkIfJobSaved);
router.delete('/:id', authenticate, authorize('job_seeker'), unsaveJob);

export default router;