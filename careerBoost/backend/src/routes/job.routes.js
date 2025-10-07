import { Router } from 'express';
const router = Router();
import { createJob, getAllJobs, getJobById, updateJob, deleteJob, getEmployerJobs } from '../controllers/job.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { createJobValidator, updateJobValidator, jobQueryValidator } from '../middleware/validators.js';

router.post('/', authenticate, authorize('employer'), createJobValidator, createJob);
router.get('/', jobQueryValidator, getAllJobs);
router.get('/my-jobs', authenticate, authorize('employer'), getEmployerJobs);
router.get('/:id', getJobById);
router.put('/:id', authenticate, authorize('employer'), updateJobValidator, updateJob);
router.delete('/:id', authenticate, authorize('employer'), deleteJob);

export default router;